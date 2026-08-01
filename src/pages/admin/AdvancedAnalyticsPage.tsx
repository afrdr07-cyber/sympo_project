import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import SectionTitle from '../../components/ui/section-title';
import Card from '../../components/ui/card';
import { loadDashboardKPIs, loadRegistrationTrend, loadRevenueTrend, loadEventPopularity, exportCsv } from '../../lib/analytics';
import { AreaChart, Area, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell, Legend } from 'recharts';
import Button from '../../components/ui/button';

const COLORS = ['#0ea5e9', '#22c55e', '#f97316', '#eab308', '#c026d3', '#ef4444'];

type DashboardKPIs = {
  totalParticipants: number;
  totalRegistrations: number;
  totalRevenue: number;
  totalPaymentsPending: number;
  totalPaymentsVerified: number;
  attendancePercentage: number;
  certificatesGenerated: number;
  winnersPublished: number;
  technicalEvents: number;
  nonTechnicalEvents: number;
  codingEvents: number;
  quizEvents: number;
  aiConversations: number;
  todaysRegistrations: number;
  todaysRevenue: number;
  totalEvents: number;
};

type RegTrendItem = { date: string; registrations: number };
type RevTrendItem = { date: string; revenue: number };
type EventPopItem = { eventId: string; title: string; registrations: number };

export default function AdvancedAnalyticsPage() {
  const [kpis, setKpis] = useState<DashboardKPIs | null>(null);
  const [regTrend, setRegTrend] = useState<RegTrendItem[]>([]);
  const [revTrend, setRevTrend] = useState<RevTrendItem[]>([]);
  const [eventPop, setEventPop] = useState<EventPopItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [k, rt, rpt, ep] = await Promise.all([
          loadDashboardKPIs(),
          loadRegistrationTrend(14),
          loadRevenueTrend(14),
          loadEventPopularity(),
        ]);
        setKpis(k);
        setRegTrend(rt.map((r: RegTrendItem) => ({ date: r.date, registrations: r.registrations })));
        setRevTrend(rpt.map((r: RevTrendItem) => ({ date: r.date, revenue: r.revenue })));
        setEventPop(ep as EventPopItem[]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading || !kpis) return (
    <AdminLayout>
      <section className="py-10">
        <SectionTitle title="Advanced Analytics" subtitle="Executive dashboard — registrations, revenue, attendance, and event insights" />
        <div className="py-20 text-center">Loading analytics…</div>
      </section>
    </AdminLayout>
  );

  return (
    <AdminLayout>
      <section className="py-8 space-y-8">
        <SectionTitle title="Advanced Analytics" subtitle="Executive dashboard — registrations, revenue, attendance, and event insights" />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="p-6">
            <div className="text-sm text-slate-500">Total participants</div>
            <div className="mt-2 text-2xl font-semibold">{kpis.totalParticipants}</div>
          </Card>

          <Card className="p-6">
            <div className="text-sm text-slate-500">Total registrations</div>
            <div className="mt-2 text-2xl font-semibold">{kpis.totalRegistrations}</div>
          </Card>

          <Card className="p-6">
            <div className="text-sm text-slate-500">Total revenue</div>
            <div className="mt-2 text-2xl font-semibold">₹{kpis.totalRevenue}</div>
          </Card>

          <Card className="p-6">
            <div className="text-sm text-slate-500">Attendance %</div>
            <div className="mt-2 text-2xl font-semibold">{kpis.attendancePercentage}%</div>
          </Card>

          <Card className="p-6">
            <div className="text-sm text-slate-500">Certificates generated</div>
            <div className="mt-2 text-2xl font-semibold">{kpis.certificatesGenerated}</div>
          </Card>

          <Card className="p-6">
            <div className="text-sm text-slate-500">Winners published</div>
            <div className="mt-2 text-2xl font-semibold">{kpis.winnersPublished}</div>
          </Card>

          <Card className="p-6">
            <div className="text-sm text-slate-500">AI conversations</div>
            <div className="mt-2 text-2xl font-semibold">{kpis.aiConversations}</div>
          </Card>

          <Card className="p-6">
            <div className="text-sm text-slate-500">Today&apos;s registrations</div>
            <div className="mt-2 text-2xl font-semibold">{kpis.todaysRegistrations}</div>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="p-6 lg:col-span-2">
            <h3 className="font-semibold">Registration trend (last 14 days)</h3>
            <div className="h-64 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={regTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip />
                  <Area type="monotone" dataKey="registrations" stroke="#0ea5e9" fill="#bae6fd" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex gap-2">
              <Button onClick={() => exportCsv('registration-trend.csv', ['date','registrations'], regTrend.map(r=>[r.date, String(r.registrations)]))}>Export CSV</Button>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold">Revenue trend (last 14 days)</h3>
            <div className="h-64 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip />
                  <Area type="monotone" dataKey="revenue" stroke="#22c55e" fill="#bbf7d0" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex gap-2">
              <Button onClick={() => exportCsv('revenue-trend.csv', ['date','revenue'], revTrend.map(r=>[r.date, String(r.revenue)]))}>Export CSV</Button>
            </div>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <h3 className="font-semibold">Event popularity</h3>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={eventPop} dataKey="registrations" nameKey="title" outerRadius={90} fill="#8884d8">
                    {eventPop.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4">
            <Button onClick={() => exportCsv('event-popularity.csv', ['eventId','title','registrations'], eventPop.map((e: EventPopItem) => [e.eventId, e.title, String(e.registrations)]))}>Export CSV</Button>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold">Top events</h3>
            <div className="mt-4 space-y-3">
            {[...eventPop].sort((a,b)=>b.registrations - a.registrations).slice(0,8).map((e: EventPopItem) => (
                <div key={e.eventId} className="flex items-center justify-between border-b py-2">
                  <div>
                    <div className="font-semibold">{e.title}</div>
                    <div className="text-sm text-slate-500">{e.registrations} registrations</div>
                  </div>
                  <div className="text-sm text-slate-700 dark:text-slate-200">Popularity</div>
                </div>
              ))}
            </div>
          </Card>
        </div>

      </section>
    </AdminLayout>
  );
}
