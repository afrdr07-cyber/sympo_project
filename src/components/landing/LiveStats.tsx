import { useEffect, useState } from 'react';
import { Users, GraduationCap, Trophy, QrCode } from 'lucide-react';
import { soundEngine } from '../../lib/soundEngine';

const statsData = [
  { label: 'Registered Attendees', target: 1250, prefix: '', suffix: '+', icon: Users, color: 'text-sky-500' },
  { label: 'Participating Colleges', target: 45, prefix: '', suffix: '+', icon: GraduationCap, color: 'text-purple-500' },
  { label: 'Total Cash Prizes', target: 150000, prefix: '₹', suffix: '+', icon: Trophy, color: 'text-amber-500' },
  { label: 'QR Passes Scanned', target: 3400, prefix: '', suffix: '+', icon: QrCode, color: 'text-emerald-500' },
];

export default function LiveStats() {
  const [counts, setCounts] = useState(statsData.map(() => 0));

  useEffect(() => {
    const timer = setInterval(() => {
      setCounts((prev) =>
        prev.map((val, idx) => {
          const target = statsData[idx].target;
          if (val < target) {
            const increment = Math.ceil(target / 40);
            return Math.min(val + increment, target);
          }
          return target;
        })
      );
    }, 40);

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="py-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statsData.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              onMouseEnter={() => soundEngine.playHover()}
              className="group relative overflow-hidden rounded-[2rem] border border-white/60 bg-white/70 p-6 backdrop-blur-2xl shadow-glass transition-transform hover:-translate-y-1 dark:border-white/10 dark:bg-slate-900/70"
            >
              <div className="flex items-center gap-4">
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900/10 dark:bg-slate-800 ${stat.color}`}>
                  <Icon size={24} className="group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <div className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                    {stat.prefix}
                    {counts[idx].toLocaleString()}
                    {stat.suffix}
                  </div>
                  <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-0.5">
                    {stat.label}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
