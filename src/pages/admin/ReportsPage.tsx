import { useEffect, useMemo, useState } from 'react';
import Button from '../../components/ui/button';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import { loadAllEventsFromFirestore } from '../../lib/events';
import { loadAllRegistrations } from '../../lib/registration';
import { loadAllPayments } from '../../lib/payments';
import { loadAttendanceByEvent } from '../../lib/attendance';
import { createReportPdf } from '../../lib/reports';
import type { EventCard, PaymentRecord, RegistrationRecord } from '../../lib/types';

export default function ReportsPage() {
  const [events, setEvents] = useState<EventCard[]>([]);
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [attendance, setAttendance] = useState([] as { attendanceId: string; eventTitle: string; eventDate: string; participantCount: number }[]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        setEvents(await loadAllEventsFromFirestore());
        setRegistrations(await loadAllRegistrations());
        setPayments(await loadAllPayments());
      } catch {
        setError('Unable to load report data.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  useEffect(() => {
    const loadAttendance = async () => {
      if (!selectedEventId) {
        setAttendance([]);
        return;
      }
      try {
        const records = await loadAttendanceByEvent(selectedEventId);
        setAttendance(records.map((record) => ({
          attendanceId: record.attendanceId,
          eventTitle: record.eventTitle,
          eventDate: record.eventDate,
          participantCount: record.entries.length,
        })));
      } catch {
        setError('Unable to load attendance for selected event.');
      }
    };

    loadAttendance();
  }, [selectedEventId]);

  const registrationExport = () => {
    const headers = ['Registration ID', 'Participant', 'Email', 'College', 'Events', 'Status', 'Payment'];
    const rows = registrations.map((registration) => [
      registration.registrationId,
      registration.participantName,
      registration.email,
      registration.college,
      registration.selectedEventIds.join('; '),
      registration.status,
      registration.paymentStatus,
    ]);
    return exportCsv('registrations-report.csv', [headers, ...rows]);
  };

  const paymentExport = () => {
    const headers = ['Payment ID', 'Registration ID', 'Participant', 'Amount', 'Status', 'Transaction ID'];
    const rows = payments.map((payment) => [
      payment.paymentId,
      payment.registrationId,
      payment.participantName,
      `₹${payment.amount}`,
      payment.status,
      payment.transactionId,
    ]);
    return exportCsv('payments-report.csv', [headers, ...rows]);
  };

  const attendanceExport = () => {
    const headers = ['Attendance ID', 'Event', 'Date', 'Participants'];
    const rows = attendance.map((record) => [record.attendanceId, record.eventTitle, record.eventDate, String(record.participantCount)]);
    return exportCsv('attendance-report.csv', [headers, ...rows]);
  };

  const exportCsv = (filename: string, rows: string[][]) => {
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const generatePdfReport = async () => {
    setExporting(true);
    setError('');
    try {
      const rows = registrations.slice(0, 20).map((registration) => [
        registration.registrationId,
        registration.participantName,
        registration.college,
        registration.selectedEventIds.join('; '),
      ]);
      const pdf = await createReportPdf('Registration Report', [['Registration ID', 'Participant', 'College', 'Events'], ...rows]);
      const url = URL.createObjectURL(pdf);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'registration-report.pdf');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      setError('Unable to generate PDF report.');
    } finally {
      setExporting(false);
    }
  };

  const popularEvents = useMemo(() => {
    const counts = registrations.reduce<Record<string, number>>((acc, registration) => {
      registration.selectedEventIds.forEach((eventId) => {
        acc[eventId] = (acc[eventId] ?? 0) + 1;
      });
      return acc;
    }, {});
    return Object.entries(counts)
      .map(([eventId, count]) => ({ eventId, count, title: events.find((event) => event.id === eventId)?.title ?? eventId }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [registrations, events]);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading reports…</div>;
  }

  return (
    <section className="space-y-10 py-10">
      <SectionTitle title="Reports" subtitle="Generate registration, payment, attendance, and event performance exports." />

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="space-y-3 p-6">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Total registrations</p>
          <p className="text-3xl font-semibold text-slate-900 dark:text-white">{registrations.length}</p>
        </Card>
        <Card className="space-y-3 p-6">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Total payments</p>
          <p className="text-3xl font-semibold text-slate-900 dark:text-white">{payments.length}</p>
        </Card>
        <Card className="space-y-3 p-6">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">Events in system</p>
          <p className="text-3xl font-semibold text-slate-900 dark:text-white">{events.length}</p>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Button onClick={registrationExport}>Export registrations</Button>
        <Button onClick={paymentExport}>Export payments</Button>
        <Button onClick={attendanceExport} disabled={!selectedEventId}>Export attendance</Button>
      </div>

      <Card className="space-y-6 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Event performance</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">Most popular events based on registrations.</p>
          </div>
        </div>
        <div className="space-y-3">
          {popularEvents.map((item) => (
            <div key={item.eventId} className="rounded-3xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-4">
                <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{item.count} registrations</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="space-y-6 p-6">
        <div className="grid gap-4 lg:grid-cols-3">
          <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            <span>Select event for attendance</span>
            <select className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" value={selectedEventId} onChange={(event) => setSelectedEventId(event.target.value)}>
              <option value="">Choose event</option>
              {events.map((event) => (
                <option key={event.id} value={event.id}>{event.title}</option>
              ))}
            </select>
          </label>
          <Button variant="secondary" onClick={generatePdfReport} disabled={exporting}>{exporting ? 'Generating PDF…' : 'Download registration PDF'}</Button>
        </div>
        {error ? <p className="text-sm text-rose-600">{error}</p> : null}
        {attendance.length > 0 ? (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Attendance summaries</h3>
            {attendance.map((record) => (
              <div key={record.attendanceId} className="rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                <p className="font-medium text-slate-900 dark:text-white">{record.eventTitle}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">Date: {record.eventDate} • Participants marked: {record.participantCount}</p>
              </div>
            ))}
          </div>
        ) : null}
      </Card>
    </section>
  );
}
