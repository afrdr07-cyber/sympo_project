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
import Textarea from '../../components/ui/textarea';
import Badge from '../../components/ui/badge';
import { deleteRegistrationForUser, getAllEvents, getEventById, loadAllRegistrations, saveRegistrationForUser } from '../../lib/registration';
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

export default function RegistrationManagerPage() {
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEventId, setSelectedEventId] = useState('');
  const [selectedCollege, setSelectedCollege] = useState('');
  const [editingRegistration, setEditingRegistration] = useState<RegistrationRecord | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const events = useMemo(() => getAllEvents(), []);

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

  const loadRegistrations = useCallback(async () => {
    setLoading(true);
    try {
      const records = await loadAllRegistrations();
      setRegistrations(records);
    } catch {
      setError('Unable to load registrations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRegistrations();
  }, [loadRegistrations]);

  const eventFilterOptions = useMemo(
    () => Array.from(new Set(registrations.flatMap((registration) => registration.selectedEventIds))).map((eventId) => ({
      id: eventId,
      title: getEventById(eventId)?.title ?? eventId,
    })),
    [registrations],
  );

  const collegeOptions = useMemo(
    () => Array.from(new Set(registrations.map((registration) => registration.college).filter(Boolean))),
    [registrations],
  );

  const filteredRegistrations = useMemo(() => {
    return registrations.filter((registration) => {
      const matchesSearch = [registration.participantName, registration.email, registration.registrationId]
        .some((value) => value.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesEvent = selectedEventId ? registration.selectedEventIds.includes(selectedEventId) : true;
      const matchesCollege = selectedCollege ? registration.college === selectedCollege : true;
      return matchesSearch && matchesEvent && matchesCollege;
    });
  }, [registrations, searchTerm, selectedEventId, selectedCollege]);

  const eventCounts = useMemo(() => {
    return registrations.reduce<Record<string, number>>((counter, registration) => {
      registration.selectedEventIds.forEach((eventId) => {
        counter[eventId] = (counter[eventId] ?? 0) + 1;
      });
      return counter;
    }, {});
  }, [registrations]);

  const openEditDialog = useCallback(
    (registration: RegistrationRecord) => {
      setEditingRegistration(registration);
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
      setIsEditOpen(true);
    },
    [reset],
  );

  const handleDeleteRegistration = useCallback(
    async (registration: RegistrationRecord) => {
      const confirmed = window.confirm(`Delete registration ${registration.registrationId}?`);
      if (!confirmed) return;

      try {
        await deleteRegistrationForUser(registration.userId);
        await loadRegistrations();
      } catch {
        setError('Unable to delete registration.');
      }
    },
    [loadRegistrations],
  );

  const columns = useMemo(
    () => [
      columnHelper.accessor('registrationId', {
        header: 'Registration ID',
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor('participantName', {
        header: 'Participant',
        cell: (info) => info.getValue(),
      }),
      columnHelper.accessor('selectedEventIds', {
        header: 'Events',
        cell: (info) => info.getValue().map((id) => getEventById(id)?.title ?? id).join(', '),
      }),
      columnHelper.accessor('college', {
        header: 'College',
        cell: (info) => info.getValue(),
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
        cell: (info) => <Badge variant={info.getValue() === 'confirmed' ? 'success' : 'default'}>{info.getValue()}</Badge>,
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Actions',
        cell: (info) => {
          const registration = info.row.original;
          return (
            <div className="flex flex-wrap gap-2">
              <Button className="px-3 py-2 text-xs" variant="secondary" onClick={() => openEditDialog(registration)}>
                Edit
              </Button>
              <Button className="px-3 py-2 text-xs bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-950 dark:text-rose-200 dark:hover:bg-rose-900" onClick={() => handleDeleteRegistration(registration)}>
                Delete
              </Button>
            </div>
          );
        },
      }),
    ],
    [openEditDialog, handleDeleteRegistration],
  );

  const table = useReactTable({
    data: filteredRegistrations,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const onSaveRegistration = async (values: EditFormValues) => {
    if (!editingRegistration) return;
    setSaving(true);
    setError('');

    try {
      await saveRegistrationForUser(editingRegistration.userId, {
        ...editingRegistration,
        ...values,
        updatedAt: new Date(),
      });
      setIsEditOpen(false);
      setEditingRegistration(null);
      await loadRegistrations();
    } catch {
      setError('Unable to save changes.');
    } finally {
      setSaving(false);
    }
  };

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
    link.setAttribute('download', 'registrations.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading registrations…</div>;
  }

  return (
    <section className="space-y-10 py-10">
      <SectionTitle title="Registration manager" subtitle="Review participant registrations, event counts, and college filters." />

      <div className="grid gap-6 xl:grid-cols-3">
        {events.map((event) => (
          <Card key={event.id} className="space-y-3">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">{event.title}</p>
            <p className="text-3xl font-semibold text-slate-900 dark:text-white">{eventCounts[event.id] ?? 0}</p>
            <p className="text-sm text-slate-600 dark:text-slate-400">Participants registered</p>
          </Card>
        ))}
      </div>

      <Card className="space-y-6 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-[0.24em] text-sky-600">Registrations</p>
            <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">All participant submissions</h2>
          </div>
          <Button onClick={exportCsv}>Export Excel</Button>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Input
            placeholder="Search participants, email, or ID"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            <span>Event filter</span>
            <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
              value={selectedEventId}
              onChange={(event) => setSelectedEventId(event.target.value)}>
              <option value="">All events</option>
              {eventFilterOptions.map((event) => (
                <option key={event.id} value={event.id}>{event.title}</option>
              ))}
            </select>
          </label>
          <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            <span>College filter</span>
            <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
              value={selectedCollege}
              onChange={(event) => setSelectedCollege(event.target.value)}>
              <option value="">All colleges</option>
              {collegeOptions.map((college) => (
                <option key={college} value={college}>{college}</option>
              ))}
            </select>
          </label>
        </div>

        {error ? <p className="text-sm text-rose-600">{error}</p> : null}

        <div className="overflow-x-auto">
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
        </div>
      </Card>

      <Dialog
        open={isEditOpen}
        onOpenChange={(open) => {
          if (!open) setEditingRegistration(null);
          setIsEditOpen(open);
        }}
        title="Edit registration"
        description="Update registration fields and participant details."
        trigger={<span className="hidden" />}
      >
        {editingRegistration ? (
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
                <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                  {...register('gender')}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </label>
            </div>
            <Textarea label="Team members" error={errors.teamMembers?.message} {...register('teamMembers')} />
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
                <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                  {...register('paymentStatus')}>
                  <option value="pending">Pending</option>
                  <option value="verified">Verified</option>
                  <option value="rejected">Rejected</option>
                </select>
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                <span>Registration status</span>
                <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                  {...register('status')}>
                  <option value="registered">Registered</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="secondary" onClick={() => setIsEditOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </Button>
            </div>
          </form>
        ) : null}
      </Dialog>
    </section>
  );
}
