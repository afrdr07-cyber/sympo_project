import { Sparkles, Trophy, Users } from 'lucide-react';
import SectionTitle from '../ui/section-title';

const benefits = [
  {
    icon: Sparkles,
    title: 'Premium experience',
    description: 'A polished platform that gives your symposium a SaaS-grade presentation at every touchpoint.',
  },
  {
    icon: Users,
    title: 'Participant empowerment',
    description: 'Participants get clear registration flows, real-time dashboards, and certificate tracking.',
  },
  {
    icon: Trophy,
    title: 'Organiser control',
    description: 'Admins manage events, winnings, and analytics across all symposium workflows.',
  },
];

export default function WhyParticipate() {
  return (
    <section className="space-y-8 py-16">
      <SectionTitle title="Why participate" subtitle="A premium platform built for modern symposiums and event ecosystems." />
      <div className="grid gap-6 lg:grid-cols-3">
        {benefits.map((item) => (
          <div key={item.title} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-soft transition hover:border-sky-300 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-sky-100 text-sky-700 dark:bg-sky-900/20 dark:text-sky-300">
              <item.icon size={24} />
            </div>
            <h3 className="mt-6 text-lg font-semibold text-slate-900 dark:text-white">{item.title}</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">{item.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
