import { useCallback, useEffect, useMemo, useState } from 'react';
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '../../components/ui/button';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import Dialog from '../../components/ui/dialog';
import Input from '../../components/ui/input';
import Badge from '../../components/ui/badge';
import QRCodePreview from '../../components/QRCodePreview';
import { useAuthContext } from '../../lib/AuthProvider';
import { deleteRegistrationForUser, getAllEvents, getEventById, loadAllRegistrations, saveRegistrationForUser } from '../../lib/registration';
import { createNotificationId, saveNotification } from '../../lib/notifications';
import { logAdminAction } from '../../lib/audit';
import type { RegistrationRecord } from '../../lib/types';

const columnHelper = createColumnHelper<RegistrationRecord>();

const editSchema = z.object({
  participantName: z.string().min(2, 'Enter participant name'),
  email: z.string().email('Enter a valid email'),
  college: z.string().min(2, 'Enter college name'),
  department: z.string().min(2, 'Enter department'),
  year: z.string().min(1, 'Enter year of study'),
  phone: z.string().min(10, 'Enter a valid phone number'),
  gender: z.enum(['male', 'female', 'other']),
  emergencyContact: z.string().min(10, 'Enter emergency contact number'),
  selectedEventIds: z.array(z.string()).min(1, 'Select at least one event'),
  teamMembers: z.string().optional(),
  paymentStatus: z.enum(['pending', 'verified', 'rejected']),
  status: z.enum(['registered', 'confirmed', 'cancelled', 'suspended']),
});

type EditFormValues = z.infer<typeof editSchema>;

type DetailsMode = 'view' | 'edit';

export default function ParticipantManagerPage() {
  const { user } = useAuthContext();
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [eventFilter, setEventFilter] = useState('');
  const [collegeFilter, setCollegeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [detailRegistration, setDetailRegistration] = useState<RegistrationRecord | null>(null);
  const [detailMode, setDetailMode] = useState<DetailsMode>('view');
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const events = useMemo(() => getAllEvents(), []);
  const collegeOptions = useMemo(() => Array.from(new Set(registrations.map((registration) => registration.college).filter(Boolean))), [registrations]);
  const eventOptions = useMemo(() => Array.from(new Set(registrations.flatMap((registration) => registration.selectedEventIds))), [registrations]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<EditFormValues>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      participantName: '',
      email: '',
      college: '',
      department: '',
      year: '',
      phone: '',
      gender: 'male',
      emergencyContact: '',
      selectedEventIds: [],
      teamMembers: '',
      paymentStatus: 'pending',
      status: 'registered',
    },
  });

  const selectedEventIds = watch('selectedEventIds') ?? [];

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const registrationsData = await loadAllRegistrations();
      setRegistrations(registrationsData);
    } catch {
      setError('Unable to load participant records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredRegistrations = useMemo(() => {
    return registrations.filter((registration) => {
      const matchesSearch = [registration.participantName, registration.email, registration.registrationId]
        .some((value) => value.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesEvent = eventFilter ? registration.selectedEventIds.includes(eventFilter) : true;
      const matchesCollege = collegeFilter ? registration.college === collegeFilter : true;
      const matchesStatus = statusFilter ? registration.status === statusFilter : true;
      return matchesSearch && matchesEvent && matchesCollege && matchesStatus;
    });
  }, [registrations, searchTerm, eventFilter, collegeFilter, statusFilter]);

  const selectedAll = useMemo(() => filteredRegistrations.length > 0 && selectedIds.length === filteredRegistrations.length, [filteredRegistrations, selectedIds]);

  const toggleSelectAll = useCallback(() => {
    if (selectedAll) {
      setSelectedIds([]);
      return;
    }
    setSelectedIds(filteredRegistrations.map((registration) => registration.registrationId));
  }, [selectedAll, filteredRegistrations]);

  const toggleSelectRow = (registrationId: string) => {
    setSelectedIds((current) =>
      current.includes(registrationId) ? current.filter((id) => id !== registrationId) : [...current, registrationId],
    );
  };

  const openDetails = useCallback(
    (registration: RegistrationRecord, mode: DetailsMode = 'view') => {
      setDetailRegistration(registration);
      setDetailMode(mode);
      reset({
        participantName: registration.participantName,
        email: registration.email,
        college: registration.college,
        department: registration.department,
        year: registration.year,
        phone: registration.phone,
        gender: registration.gender as EditFormValues['gender'],
        emergencyContact: registration.emergencyContact,
        selectedEventIds: registration.selectedEventIds,
        teamMembers: registration.teamMembers ?? '',
        paymentStatus: registration.paymentStatus,
        status: registration.status,
      });
      setIsDetailOpen(true);
    },
    [reset],
  );

  const handleDelete = useCallback(
    async (registration: RegistrationRecord) => {
      const confirmed = window.confirm(`Delete registration ${registration.registrationId}?`);
      if (!confirmed) return;

      try {
        await deleteRegistrationForUser(registration.userId);
        await logAdminAction(user?.uid ?? 'unknown', 'Delete registration', { registrationId: registration.registrationId });
        await loadData();
        setActionMessage('Registration deleted successfully.');
      } catch {
        setError('Unable to delete registration.');
      }
    },
    [loadData, user?.uid],
  );

  const handleSuspend = useCallback(async (registration: RegistrationRecord) => {
    try {
      await saveRegistrationForUser(registration.userId, {
        ...registration,
        status: 'suspended',
        isSuspended: true,
        updatedAt: new Date(),
      });
      await logAdminAction(user?.uid ?? 'unknown', 'Suspend registration', { registrationId: registration.registrationId });
      await loadData();
      setActionMessage('Participant suspended successfully.');
    } catch {
      setError('Unable to suspend participant.');
    }
  }, [loadData, user]);

  const handleBulkApprove = async () => {
    if (!selectedIds.length) return;
    setSaving(true);
    setError('');

    try {
      await Promise.all(selectedIds.map(async (registrationId) => {
        const registration = registrations.find((entry) => entry.registrationId === registrationId);
        if (!registration) return;
        await saveRegistrationForUser(registration.userId, {
          ...registration,
          status: 'confirmed',
          updatedAt: new Date(),
        });
      }));
      await logAdminAction(user?.uid ?? 'unknown', 'Bulk approve participants', { registrationIds: selectedIds });
      await loadData();
      setSelectedIds([]);
      setActionMessage('Selected participants approved successfully.');
    } catch {
      setError('Unable to approve selected participants.');
    } finally {
      setSaving(false);
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedIds.length) return;
    const confirmed = window.confirm(`Delete ${selectedIds.length} selected registrations?`);
    if (!confirmed) return;
    setSaving(true);
    setError('');

    try {
      await Promise.all(selectedIds.map(async (registrationId) => {
        const registration = registrations.find((entry) => entry.registrationId === registrationId);
        if (!registration) return;
        await deleteRegistrationForUser(registration.userId);
      }));
      await logAdminAction(user?.uid ?? 'unknown', 'Bulk delete participants', { registrationIds: selectedIds });
      await loadData();
      setSelectedIds([]);
      setActionMessage('Selected registrations deleted successfully.');
    } catch {
      setError('Unable to delete selected registrations.');
    } finally {
      setSaving(false);
    }
  };

  const handleBulkEmail = async () => {
    if (!selectedIds.length) return;
    const message = window.prompt('Enter message to send to selected participants:');
    if (!message) return;
    setSaving(true);
    setError('');

    try {
      const notificationId = createNotificationId();
      await saveNotification({
        notificationId,
        title: 'Bulk message from admin',
        message,
        type: 'email',
        category: 'registration',
        target: 'all',
        createdAt: new Date(),
      });
      await logAdminAction(user?.uid ?? 'unknown', 'Bulk email participants', { registrationIds: selectedIds });
      setActionMessage('Bulk email queued for selected participants.');
    } catch {
      setError('Unable to queue bulk email.');
    } finally {
      setSaving(false);
    }
  };

  const onSaveRegistration = async (values: EditFormValues) => {
    if (!detailRegistration) return;
    setSaving(true);
    setError('');

    try {
      await saveRegistrationForUser(detailRegistration.userId, {
        ...detailRegistration,
        ...values,
        updatedAt: new Date(),
      });
      await logAdminAction(user?.uid ?? 'unknown', 'Edit registration', { registrationId: detailRegistration.registrationId });
      setIsDetailOpen(false);
      await loadData();
      setActionMessage('Registration updated successfully.');
    } catch {
      setError('Unable to save registration changes.');
    } finally {
      setSaving(false);
    }
  };

  const columns = useMemo(
    () => [
      columnHelper.display({
        id: 'select',
        header: () => (
          <input
            type="checkbox"
            checked={selectedAll}
            onChange={toggleSelectAll}
            className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            checked={selectedIds.includes(row.original.registrationId)}
            onChange={() => toggleSelectRow(row.original.registrationId)}
            className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
          />
        ),
      }),
      columnHelper.accessor('registrationId', {
        header: 'Registration',
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor('participantName', {
        header: 'Participant',
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor('college', {
        header: 'College',
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor('selectedEventIds', {
        header: 'Events',
        cell: (info) => info.getValue().map((id) => getEventById(id)?.title ?? id).join(', '),
      }),
      columnHelper.accessor('paymentStatus', {
        header: 'Payment',
        cell: (info) => {
          const value = info.getValue();
          const variant = value === 'verified' ? 'success' : value === 'rejected' ? 'danger' : 'default';
          return <Badge variant={variant}>{value}</Badge>;
        },
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: (info) => {
          const value = info.getValue();
          const variant = value === 'confirmed' ? 'success' : value === 'suspended' ? 'danger' : 'default';
          return <Badge variant={variant}>{value}</Badge>;
        },
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => {
          const registration = row.original;
          return (
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => openDetails(registration, 'view')}>View</Button>
              <Button variant="secondary" onClick={() => openDetails(registration, 'edit')}>Edit</Button>
              <Button className="bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-950 dark:text-rose-200 dark:hover:bg-rose-900" onClick={() => handleDelete(registration)}>Delete</Button>
              <Button variant="ghost" onClick={() => handleSuspend(registration)}>Suspend</Button>
            </div>
          );
        },
      }),
    ],
    [selectedAll, selectedIds, handleDelete, handleSuspend, openDetails, toggleSelectAll],
  );

  const table = useReactTable({
    data: filteredRegistrations,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const exportCsv = () => {
    const headers = ['Registration ID', 'Participant', 'Email', 'College', 'Events', 'Payment', 'Status', 'Created At'];
    const rows = registrations.map((registration) => [
      registration.registrationId,
      registration.participantName,
      registration.email,
      registration.college,
      registration.selectedEventIds.map((id) => getEventById(id)?.title ?? id).join('; '),
      registration.paymentStatus,
      registration.status,
      registration.createdAt ? String(registration.createdAt) : '',
    ]);
    const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'participants.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading participants…</div>;
  }

  return (
    <section className="space-y-10 py-10">
      <SectionTitle title="Participant management" subtitle="Search, filter, edit, and manage participant registrations with ERP-grade controls." />

      <Card className="space-y-6 p-6">
        <div className="grid gap-4 lg:grid-cols-3">
          <Input placeholder="Search by name, email, or ID" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
          <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20" value={eventFilter} onChange={(event) => setEventFilter(event.target.value)}>
            <option value="">All events</option>
            {eventOptions.map((eventId) => (
              <option key={eventId} value={eventId}>{getEventById(eventId)?.title ?? eventId}</option>
            ))}
          </select>
          <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20" value={collegeFilter} onChange={(event) => setCollegeFilter(event.target.value)}>
            <option value="">All colleges</option>
            {collegeOptions.map((college) => (
              <option key={college} value={college}>{college}</option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="">All statuses</option>
            <option value="registered">Registered</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
            <option value="suspended">Suspended</option>
          </select>
          <Button variant="secondary" onClick={exportCsv}>Export CSV</Button>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={handleBulkApprove} disabled={!selectedIds.length || saving}>{saving ? 'Approving...' : 'Bulk approve'}</Button>
            <Button className="bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-950 dark:text-rose-200 dark:hover:bg-rose-900" onClick={handleBulkDelete} disabled={!selectedIds.length || saving}>{saving ? 'Deleting...' : 'Bulk delete'}</Button>
            <Button variant="ghost" onClick={handleBulkEmail} disabled={!selectedIds.length || saving}>{saving ? 'Queueing...' : 'Bulk email'}</Button>
          </div>
        </div>

        {error ? <p className="text-sm text-rose-600">{error}</p> : null}
        {actionMessage ? <p className="text-sm text-emerald-700 dark:text-emerald-300">{actionMessage}</p> : null}
      </Card>

      <Card className="overflow-x-auto">
        <table className="min-w-full text-left text-sm text-slate-700 dark:text-slate-200">
          <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id} className="px-4 py-3 font-medium">
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/70">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-4 align-top">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Dialog
        open={isDetailOpen}
        onOpenChange={(open) => {
          if (!open) {
            setDetailRegistration(null);
            setDetailMode('view');
          }
          setIsDetailOpen(open);
        }}
        title={detailMode === 'edit' ? 'Edit participant registration' : 'Participant details'}
        description="Review or update the selected registration and payment information."
        trigger={<span className="hidden" />}
      >
        {detailRegistration ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-sky-600">Participant</p>
                <h2 className="mt-2 text-xl font-semibold text-slate-900 dark:text-white">{detailRegistration.participantName}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">{detailRegistration.email}</p>
              </div>
              <div className="space-y-2 rounded-3xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Registration ID</p>
                <p className="font-semibold text-slate-900 dark:text-white">{detailRegistration.registrationId}</p>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Payment status</p>
                <Badge variant={detailRegistration.paymentStatus === 'verified' ? 'success' : detailRegistration.paymentStatus === 'rejected' ? 'danger' : 'default'}>{detailRegistration.paymentStatus}</Badge>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Status</p>
                <Badge variant={detailRegistration.status === 'confirmed' ? 'success' : detailRegistration.status === 'suspended' ? 'danger' : 'default'}>{detailRegistration.status}</Badge>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="space-y-3 p-6">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Profile</p>
                <div className="grid gap-2 text-sm text-slate-700 dark:text-slate-200">
                  <p><strong>College:</strong> {detailRegistration.college}</p>
                  <p><strong>Department:</strong> {detailRegistration.department}</p>
                  <p><strong>Year:</strong> {detailRegistration.year}</p>
                  <p><strong>Phone:</strong> {detailRegistration.phone}</p>
                  <p><strong>Gender:</strong> {detailRegistration.gender}</p>
                  <p><strong>Emergency contact:</strong> {detailRegistration.emergencyContact}</p>
                </div>
              </Card>

              <Card className="space-y-4 p-6">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Registration details</p>
                <div className="grid gap-2 text-sm text-slate-700 dark:text-slate-200">
                  <p><strong>Events:</strong> {detailRegistration.selectedEventIds.map((id) => getEventById(id)?.title ?? id).join(', ')}</p>
                  <p><strong>Team members:</strong> {detailRegistration.teamMembers || 'None'}</p>
                  <p><strong>Notes:</strong> {detailRegistration.additionalNotes || 'None'}</p>
                </div>
                <div className="pt-4">
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-500">QR pass</p>
                  <div className="mt-4 flex justify-center">
                    <QRCodePreview value={detailRegistration.registrationId} size={160} />
                  </div>
                </div>
              </Card>
            </div>

            {detailMode === 'view' ? (
              <div className="flex flex-wrap gap-3">
                <Button variant="secondary" onClick={() => openDetails(detailRegistration, 'edit')}>Edit registration</Button>
                <Button variant="ghost" onClick={() => handleSuspend(detailRegistration)}>Suspend participant</Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSaveRegistration)} className="space-y-4">
                <div className="grid gap-4 lg:grid-cols-2">
                  <Input label="Participant name" error={errors.participantName?.message} {...register('participantName')} />
                  <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
                  <Input label="College" error={errors.college?.message} {...register('college')} />
                  <Input label="Department" error={errors.department?.message} {...register('department')} />
                  <Input label="Year" error={errors.year?.message} {...register('year')} />
                  <Input label="Phone" type="tel" error={errors.phone?.message} {...register('phone')} />
                  <Input label="Emergency contact" type="tel" error={errors.emergencyContact?.message} {...register('emergencyContact')} />
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                    <span>Gender</span>
                    <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20" {...register('gender')}>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </label>
                </div>
                <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                  <span>Events</span>
                  <div className="space-y-2 rounded-3xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                    {events.map((event) => (
                      <label key={event.id} className="flex items-center gap-3 text-sm text-slate-700 dark:text-slate-200">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                          checked={selectedEventIds.includes(event.id)}
                          onChange={() => {
                            const nextSelected = selectedEventIds.includes(event.id)
                              ? selectedEventIds.filter((id) => id !== event.id)
                              : [...selectedEventIds, event.id];
                            reset({ ...watch(), selectedEventIds: nextSelected } as EditFormValues);
                          }}
                        />
                        <span>{event.title}</span>
                      </label>
                    ))}
                  </div>
                  {errors.selectedEventIds ? <p className="text-xs text-rose-600">{errors.selectedEventIds.message}</p> : null}
                </label>
                <div className="grid gap-4 lg:grid-cols-2">
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                    <span>Payment status</span>
                    <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20" {...register('paymentStatus')}>
                      <option value="pending">Pending</option>
                      <option value="verified">Verified</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </label>
                  <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                    <span>Status</span>
                    <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20" {...register('status')}>
                      <option value="registered">Registered</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </label>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button type="button" variant="secondary" onClick={() => setIsDetailOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button>
                </div>
              </form>
            )}
          </div>
        ) : null}
      </Dialog>
    </section>
  );
}
