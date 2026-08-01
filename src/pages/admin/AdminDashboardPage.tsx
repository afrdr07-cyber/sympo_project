import { useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import { loadAllEventsFromFirestore } from '../../lib/events';
import { loadAllRegistrations } from '../../lib/registration';
import { loadAllPayments } from '../../lib/payments';
import type { EventCard, PaymentRecord, RegistrationRecord } from '../../lib/types';

const chartColors = ['#22c55e', '#0284c7', '#fb923c', '#f97316', '#818cf8'];

function parseFirestoreDate(value: unknown): Date | null {
  if (!value) return null;
  if (typeof value === 'string') return new Date(value);
  if (value instanceof Date) return value;
  if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

export default function AdminDashboardPage() {
  const [events, setEvents] = useState<EventCard[]>([]);
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [eventRecords, registrationRecords, paymentRecords] = await Promise.all([
          loadAllEventsFromFirestore(),
          loadAllRegistrations(),
          loadAllPayments(),
        ]);
        setEvents(eventRecords);
        setRegistrations(registrationRecords);
        setPayments(paymentRecords);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const totalParticipants = registrations.length;
  const totalRevenue = payments.reduce((sum, payment) => sum + payment.amount, 0);
  const paymentPending = payments.filter((payment) => payment.status === 'pending').length;
  const paymentVerified = payments.filter((payment) => payment.status === 'verified').length;
  const technicalEvents = events.filter((event) => event.category === 'technical').length;
  const nonTechnicalEvents = events.filter((event) => event.category === 'non-technical').length;
  const today = new Date().toISOString().slice(0, 10);
  const todaysRegistrations = registrations.filter((registration) => {
    const date = parseFirestoreDate(registration.createdAt);
    return date ? date.toISOString().slice(0, 10) === today : false;
  }).length;
  const todaysRevenue = payments
    .filter((payment) => {
      const date = parseFirestoreDate(payment.createdAt);
      return date ? date.toISOString().slice(0, 10) === today : false;
    })
    .reduce((sum, payment) => sum + payment.amount, 0);

  const eventCountByRegistration = useMemo(() => {
    return registrations.reduce<Record<string, number>>((counts, registration) => {
      registration.selectedEventIds.forEach((eventId) => {
        counts[eventId] = (counts[eventId] ?? 0) + 1;
      });
      return counts;
    }, {});
  }, [registrations]);

  const eventPopularity = useMemo(
    () =>
      events
        .map((event) => ({
          name: event.title,
          registrations: eventCountByRegistration[event.id] ?? 0,
        }))
        .sort((a, b) => b.registrations - a.registrations)
        .slice(0, 5),
    [events, eventCountByRegistration],
  );

  const dailyTrends = useMemo(() => {
    const counts = registrations.reduce<Record<string, number>>((acc, registration) => {
      const date = parseFirestoreDate(registration.createdAt);
      if (!date) return acc;
      const day = date.toISOString().slice(0, 10);
      acc[day] = (acc[day] ?? 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([day, registrations]) => ({ day, registrations }));
  }, [registrations]);

  const paymentDistribution = useMemo(
    () => [
      { name: 'Verified', value: paymentVerified },
      { name: 'Pending', value: paymentPending },
      { name: 'Rejected', value: payments.filter((payment) => payment.status === 'rejected').length },
    ],
    [paymentPending, paymentVerified, payments],
  );

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="rounded-2xl border border-white/60 bg-white/60 px-6 py-4 backdrop-blur-xl shadow-glass dark:border-white/10 dark:bg-slate-900/60 font-semibold text-slate-700 dark:text-slate-200">
          Loading ERP metrics...
        </div>
      </div>
    );
  }

  return (
    <section className="space-y-8 py-4">
      <SectionTitle title="Admin Control Center" subtitle="Real-time analytics, revenue tracking, and registration telemetry in a high-grade glass interface." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card hoverEffect className="space-y-2 p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-slate-400 dark:text-slate-500">Total Participants</p>
          <p className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">{totalParticipants.toLocaleString()}</p>
        </Card>
        <Card hoverEffect className="space-y-2 p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-sky-600 dark:text-sky-400">Total Revenue</p>
          <p className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">₹{totalRevenue.toLocaleString()}</p>
        </Card>
        <Card hoverEffect className="space-y-2 p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-emerald-600 dark:text-emerald-400">Today&apos;s Registrations</p>
          <p className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">{todaysRegistrations}</p>
        </Card>
        <Card hoverEffect className="space-y-2 p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-purple-600 dark:text-purple-400">Today&apos;s Revenue</p>
          <p className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">₹{todaysRevenue.toLocaleString()}</p>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card hoverEffect className="space-y-2 p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-amber-600 dark:text-amber-400">Payments Pending</p>
          <p className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">{paymentPending}</p>
        </Card>
        <Card hoverEffect className="space-y-2 p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-emerald-600 dark:text-emerald-400">Payments Verified</p>
          <p className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">{paymentVerified}</p>
        </Card>
        <Card hoverEffect className="space-y-2 p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-slate-400 dark:text-slate-500">Technical Events</p>
          <p className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">{technicalEvents}</p>
        </Card>
        <Card hoverEffect className="space-y-2 p-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-slate-400 dark:text-slate-500">Non-Technical Events</p>
          <p className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">{nonTechnicalEvents}</p>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card hoverEffect className="p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">Daily Registration Trend</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Track enrollment trajectory over event lifespan.</p>
            </div>
          </div>
          <div className="mt-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyTrends} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(226, 232, 240, 0.3)" vertical={false} />
                <XAxis dataKey="day" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="registrations" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card hoverEffect className="p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">Payment Status Distribution</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Real-time status breakdown for payment verification.</p>
            </div>
          </div>
          <div className="mt-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={paymentDistribution} dataKey="value" nameKey="name" outerRadius={100} innerRadius={55} paddingAngle={5}>
                  {paymentDistribution.map((entry, index) => (
                    <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card hoverEffect className="p-6">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">Top Popular Events</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Events ranked by highest enrollment numbers.</p>
          <div className="mt-6 space-y-3">
            {eventPopularity.map((item, index) => (
              <div key={item.name} className="rounded-2xl border border-white/40 bg-white/50 p-4 backdrop-blur-md dark:border-white/5 dark:bg-slate-950/50">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{item.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{item.registrations} registrations enrolled</p>
                  </div>
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-sky-500/10 font-bold text-sky-600 dark:text-sky-400 text-xs border border-sky-500/20">
                    #{index + 1}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card hoverEffect className="p-6">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">Institution Breakdown</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Participant representation across colleges.</p>
          <div className="mt-6">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart
                data={Object.entries(
                  registrations.reduce<Record<string, number>>((acc, registration) => {
                    acc[registration.college] = (acc[registration.college] ?? 0) + 1;
                    return acc;
                  }, {}),
                ).map(([college, count]) => ({ college, count }))}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(226, 232, 240, 0.3)" vertical={false} />
                <XAxis dataKey="college" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </section>
  );
}

