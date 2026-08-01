import { useEffect, useMemo, useState } from 'react';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import Button from '../../components/ui/button';
import Input from '../../components/ui/input';
import { loadAllRegistrations } from '../../lib/registration';
import { loadAllEventsFromFirestore } from '../../lib/events';
import { createReportPdf } from '../../lib/reports';
import { saveAttendance } from '../../lib/attendance';
import { logAdminAction } from '../../lib/audit';
import type { AttendanceEntry, EventCard, RegistrationRecord } from '../../lib/types';

const attendanceStatuses = ['present', 'absent', 'late'] as const;

export default function AttendancePage() {
  const [events, setEvents] = useState<EventCard[]>([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [entries, setEntries] = useState<Record<string, AttendanceEntry>>({});
  const [scanValue, setScanValue] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [eventRecords, registrationRecords] = await Promise.all([loadAllEventsFromFirestore(), loadAllRegistrations()]);
        setEvents(eventRecords.length ? eventRecords : []);
        setRegistrations(registrationRecords);
      } catch {
        setError('Unable to load attendance data.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const selectedEvent = useMemo(() => events.find((event) => event.id === selectedEventId), [events, selectedEventId]);

  const eventParticipants = useMemo(
    () => registrations.filter((registration) => registration.selectedEventIds.includes(selectedEventId)),
    [registrations, selectedEventId],
  );

  const presentCount = useMemo(
    () => Object.values(entries).filter((entry) => entry.status === 'present').length,
    [entries],
  );
  const lateCount = useMemo(
    () => Object.values(entries).filter((entry) => entry.status === 'late').length,
    [entries],
  );
  const absentCount = useMemo(
    () => Object.values(entries).filter((entry) => entry.status === 'absent').length,
    [entries],
  );
  const totalCount = eventParticipants.length;
  const attendancePercent = totalCount ? Math.round(((presentCount + lateCount) / totalCount) * 100) : 0;

  const handleStatusChange = (registration: RegistrationRecord, status: AttendanceEntry['status']) => {
    setEntries((current) => ({
      ...current,
      [registration.registrationId]: {
        registrationId: registration.registrationId,
        userId: registration.userId,
        participantName: registration.participantName,
        status,
        updatedAt: new Date(),
      },
    }));
  };

  const handleScan = () => {
    const registration = eventParticipants.find((item) => item.registrationId === scanValue.trim());
    if (!registration) {
      setError('Registration ID not found for this event.');
      return;
    }
    setEntries((current) => ({
      ...current,
      [registration.registrationId]: {
        registrationId: registration.registrationId,
        userId: registration.userId,
        participantName: registration.participantName,
        status: 'present',
        updatedAt: new Date(),
      },
    }));
    setScanValue('');
    setError('');
  };

  const handleSaveAttendance = async () => {
    if (!selectedEventId) {
      setError('Select an event to save attendance.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const attendanceId = `attendance-${selectedEventId}-${selectedDate}`;
      await saveAttendance({
        attendanceId,
        eventId: selectedEventId,
        eventTitle: selectedEvent?.title ?? '',
        eventDate: selectedDate,
        entries: Object.values(entries),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      await logAdminAction('system', 'Save attendance', { eventId: selectedEventId, eventDate: selectedDate });
      setMessage('Attendance saved successfully.');
    } catch {
      setError('Unable to save attendance.');
    } finally {
      setSaving(false);
    }
  };

  const exportAttendanceCsv = () => {
    const headers = ['Registration ID', 'Participant', 'Status'];
    const rows = Object.values(entries).map((entry) => [entry.registrationId, entry.participantName, entry.status]);
    const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `attendance-${selectedEventId}-${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const downloadAttendancePdf = async () => {
    const rows = [['Registration ID', 'Participant', 'Status'], ...Object.values(entries).map((entry) => [entry.registrationId, entry.participantName, entry.status])];
    const pdf = await createReportPdf(`Attendance for ${selectedEvent?.title ?? 'Event'}`, rows);
    const url = URL.createObjectURL(pdf);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `attendance-${selectedEventId}-${selectedDate}.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading attendance manager…</div>;
  }

  return (
    <section className="space-y-10 py-10">
      <SectionTitle title="Attendance management" subtitle="Track presence, mark late arrivals, and export attendance reports for each event." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="space-y-4 p-6">
          <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            <span>Event</span>
            <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20" value={selectedEventId} onChange={(event) => setSelectedEventId(event.target.value)}>
              <option value="">Select event</option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>{event.title}</option>
              ))}
            </select>
          </label>

          <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            <span>Date</span>
            <input type="date" className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} />
          </label>

          <div className="space-y-3 rounded-[2rem] border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Attendance summary</p>
            <div className="grid gap-2 text-sm text-slate-700 dark:text-slate-200">
              <p>Total participants registered: {totalCount}</p>
              <p>Present: {presentCount}</p>
              <p>Late: {lateCount}</p>
              <p>Absent: {absentCount}</p>
              <p>Attendance rate: {attendancePercent}%</p>
            </div>
          </div>

          <div className="space-y-3 rounded-[2rem] border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">QR scan attendance</p>
            <div className="space-y-3">
              <Input label="Registration ID" value={scanValue} onChange={(event) => setScanValue(event.target.value)} />
              <Button onClick={handleScan}>Mark present</Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button onClick={handleSaveAttendance} disabled={saving || !selectedEventId}>{saving ? 'Saving…' : 'Save attendance'}</Button>
            <Button variant="secondary" onClick={exportAttendanceCsv} disabled={!selectedEventId}>Export CSV</Button>
            <Button variant="ghost" onClick={downloadAttendancePdf} disabled={!selectedEventId}>Export PDF</Button>
          </div>

          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          {message ? <p className="text-sm text-emerald-700 dark:text-emerald-300">{message}</p> : null}
        </Card>

        <Card className="lg:col-span-2 p-6">
          <div className="space-y-4">
            <p className="text-sm uppercase tracking-[0.24em] text-sky-600">Attendance sheet</p>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm text-slate-700 dark:text-slate-200">
                <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Participant</th>
                    <th className="px-4 py-3">College</th>
                    <th className="px-4 py-3">Registration</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {eventParticipants.map((registration) => {
                    const current = entries[registration.registrationId] ?? {
                      registrationId: registration.registrationId,
                      userId: registration.userId,
                      participantName: registration.participantName,
                      status: 'absent' as AttendanceEntry['status'],
                      updatedAt: new Date(),
                    };
                    return (
                      <tr key={registration.registrationId} className="hover:bg-slate-50 dark:hover:bg-slate-900/70">
                        <td className="px-4 py-4">{registration.participantName}</td>
                        <td className="px-4 py-4">{registration.college}</td>
                        <td className="px-4 py-4">{registration.registrationId}</td>
                        <td className="px-4 py-4">
                          <div className="flex flex-wrap gap-2">
                            {attendanceStatuses.map((status) => (
                              <Button key={status} variant={current.status === status ? 'secondary' : 'ghost'} onClick={() => handleStatusChange(registration, status)}>{status}</Button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}
