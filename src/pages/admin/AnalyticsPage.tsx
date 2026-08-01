import { AreaChart, Area, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';

const dataset = [
  { period: 'Week 1', registrations: 40, revenue: 8500 },
  { period: 'Week 2', registrations: 68, revenue: 12500 },
  { period: 'Week 3', registrations: 53, revenue: 10100 },
  { period: 'Week 4', registrations: 78, revenue: 15200 },
];

export default function AnalyticsPage() {
  return (
    <section className="space-y-10 py-10">
      <SectionTitle title="Analytics" subtitle="Track registration growth, payments, and event popularity with interactive charts." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Enrollment velocity</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">Monitor how participant signups grow each week and compare revenue trends.</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dataset} margin={{ top: 5, right: 15, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="period" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip />
                <Area type="monotone" dataKey="registrations" stroke="#0ea5e9" fill="#bae6fd" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Revenue trends</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">Use the same dashboard to compare payments and event revenue over time.</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dataset} margin={{ top: 5, right: 15, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="period" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stroke="#22c55e" fill="#bbf7d0" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </section>
  );
}
