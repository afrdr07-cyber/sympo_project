import SectionTitle from '../ui/section-title';
import { soundEngine } from '../../lib/soundEngine';

const sponsors = [
  { name: 'SpaceX NextGen', tier: 'Title Partner' },
  { name: 'Vertex AI Cloud', tier: 'AI Platform Partner' },
  { name: 'Aurora Quantum', tier: 'Compute Partner' },
  { name: 'NeoGrid Systems', tier: 'Network Sponsor' },
  { name: 'Pulse Media', tier: 'Media Partner' },
  { name: 'Google Cloud', tier: 'Infrastructure Sponsor' },
];

export default function SponsorsSection() {
  return (
    <section className="space-y-8 py-12 overflow-hidden">
      <SectionTitle
        title="Official Industry & Tech Partners"
        subtitle="Backed by leading technology pioneers, AI labs, and academic sponsors."
      />

      <div className="relative rounded-[2.5rem] border border-white/60 bg-white/70 p-6 backdrop-blur-2xl shadow-glass dark:border-white/15 dark:bg-slate-900/80">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sponsors.map((item) => (
            <div
              key={item.name}
              onMouseEnter={() => soundEngine.playHover()}
              className="group relative overflow-hidden rounded-2xl border border-white/50 bg-white/60 p-5 text-center backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-sky-400/50 hover:shadow-xl dark:border-white/5 dark:bg-slate-950/60"
            >
              <span className="text-[10px] font-bold uppercase tracking-widest text-sky-500">{item.tier}</span>
              <h4 className="mt-1 text-lg font-black text-slate-900 dark:text-white group-hover:text-sky-400 transition-colors">
                {item.name}
              </h4>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
