import SectionTitle from '../ui/section-title';
import { Code2, Database, Layers, Sparkles } from 'lucide-react';
import { soundEngine } from '../../lib/soundEngine';

const techStack = [
  {
    name: 'React 18 & Vite',
    role: 'Core Architecture',
    desc: 'Provides lightning-fast HMR, component reusability, and instant sub-100ms page transitions.',
    icon: Code2,
    color: 'from-sky-400 to-blue-600',
  },
  {
    name: 'Firebase & Firestore',
    role: 'Cloud Backend & Auth',
    desc: 'Real-time document databases, Google auth security, and automated rule validation.',
    icon: Database,
    color: 'from-amber-400 to-orange-600',
  },
  {
    name: 'Tailwind CSS & Glass UI',
    role: 'Design System',
    desc: 'Curated dark mode palette, backdrop-filter glassmorphism, and responsive layouts.',
    icon: Layers,
    color: 'from-cyan-400 to-teal-600',
  },
  {
    name: 'Framer Motion & Canvas',
    role: 'Animation Engine',
    desc: '60 FPS hardware accelerated scroll transitions, 3D Earth canvas, and particle effects.',
    icon: Sparkles,
    color: 'from-purple-400 to-indigo-600',
  },
];

export default function TechStackShowcase() {
  return (
    <section className="space-y-8 py-12">
      <SectionTitle
        title="Engineering Tech Stack Showcase"
        subtitle="Built with state-of-the-art frontend frameworks and cloud database infrastructure."
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {techStack.map((tech) => {
          const Icon = tech.icon;

          return (
            <div
              key={tech.name}
              onClick={() => soundEngine.playClick()}
              onMouseEnter={() => soundEngine.playHover()}
              className="cursor-pointer group relative h-48 rounded-[2rem] border border-white/60 bg-white/70 p-6 backdrop-blur-2xl shadow-glass transition-all duration-500 hover:-translate-y-1.5 dark:border-white/15 dark:bg-slate-900/80"
            >
              <div className="flex flex-col justify-between h-full">
                <div className="flex items-center justify-between">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr ${tech.color} text-white shadow-md`}>
                    <Icon size={22} />
                  </div>
                  <span className="text-[10px] font-mono font-bold text-sky-400 bg-sky-500/10 px-2.5 py-1 rounded-full border border-sky-400/20">
                    {tech.role}
                  </span>
                </div>

                <div>
                  <h4 className="text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-sky-500 transition-colors">
                    {tech.name}
                  </h4>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {tech.desc}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
