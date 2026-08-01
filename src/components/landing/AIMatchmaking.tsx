import { useState } from 'react';
import SectionTitle from '../ui/section-title';
import { Sparkles, UserPlus, CheckCircle2 } from 'lucide-react';
import Button from '../ui/button';
import { soundEngine } from '../../lib/soundEngine';

const attendeeMatches = [
  {
    name: 'Aarav Mehta',
    college: 'IIT Madras',
    role: 'AI / ML Developer',
    interests: ['Neural Networks', 'Python', 'Reverse Coding'],
    matchRate: '98% Match',
  },
  {
    name: 'Priya Sundaram',
    college: 'Anna University',
    role: 'UI/UX Designer',
    interests: ['Glassmorphism', 'Figma', 'Paper Presentation'],
    matchRate: '94% Match',
  },
  {
    name: 'Rohan Sharma',
    college: 'VIT Vellore',
    role: 'Competitive Programmer',
    interests: ['Data Structures', 'C++', 'Algorithmic Battles'],
    matchRate: '91% Match',
  },
];

export default function AIMatchmaking() {
  const [connectedIds, setConnectedIds] = useState<string[]>([]);

  const handleConnect = (name: string) => {
    soundEngine.playSuccess();
    if (!connectedIds.includes(name)) {
      setConnectedIds([...connectedIds, name]);
    }
  };

  return (
    <section className="space-y-8 py-12">
      <SectionTitle
        title="AI Attendee Matchmaking"
        subtitle="Connect with like-minded coders, researchers, and designers participating in the symposium."
      />

      <div className="rounded-[2.5rem] border border-white/60 bg-white/70 p-6 sm:p-8 backdrop-blur-2xl shadow-glass dark:border-white/15 dark:bg-slate-900/80 dark:shadow-glass-dark">
        <div className="flex items-center gap-2 mb-6 text-xs font-bold uppercase tracking-widest text-purple-600 dark:text-purple-400">
          <Sparkles size={16} className="animate-spin" />
          Recommended Connections Based On Your Track Profile
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {attendeeMatches.map((person) => {
            const isConnected = connectedIds.includes(person.name);
            return (
              <div
                key={person.name}
                onMouseEnter={() => soundEngine.playHover()}
                className="group relative overflow-hidden rounded-3xl border border-white/50 bg-white/60 p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-purple-400/50 hover:shadow-xl dark:border-white/5 dark:bg-slate-950/60 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-500 text-white font-bold text-lg shadow-md">
                      {person.name.charAt(0)}
                    </div>
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                      {person.matchRate}
                    </span>
                  </div>

                  <h4 className="mt-4 text-lg font-bold text-slate-900 dark:text-white group-hover:text-purple-400 transition-colors">
                    {person.name}
                  </h4>
                  <p className="text-xs font-semibold text-sky-500">{person.role} • {person.college}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {person.interests.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] bg-slate-200/80 text-slate-700 dark:bg-slate-800 dark:text-slate-300 px-2 py-0.5 rounded-full font-medium"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  <Button
                    variant={isConnected ? 'glass' : 'primary'}
                    onClick={() => handleConnect(person.name)}
                    className={`w-full py-2.5 text-xs flex items-center justify-center gap-1.5 ${
                      isConnected ? 'text-emerald-400 border-emerald-400/40' : 'bg-purple-600 hover:bg-purple-700'
                    }`}
                  >
                    {isConnected ? (
                      <>
                        <CheckCircle2 size={14} />
                        <span>Connected</span>
                      </>
                    ) : (
                      <>
                        <UserPlus size={14} />
                        <span>Connect & Chat</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
