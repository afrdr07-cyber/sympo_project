import { useState } from 'react';
import SectionTitle from '../ui/section-title';
import { Flame } from 'lucide-react';
import { soundEngine } from '../../lib/soundEngine';

const leaderboardData = [
  { rank: 1, team: 'Neural Knights', college: 'IIT Madras', points: '2,950 pts', event: 'AI Hackathon', badge: '🥇 Gold' },
  { rank: 2, team: 'Cyber Synergy', college: 'NIT Trichy', points: '2,820 pts', event: 'Reverse Coding', badge: '🥈 Silver' },
  { rank: 3, team: 'Algo Alchemy', college: 'SSN College', points: '2,740 pts', event: 'Tech Quiz', badge: '🥉 Bronze' },
  { rank: 4, team: 'Code Matrix', college: 'Anna University', points: '2,610 pts', event: 'Paper Presentation', badge: 'Top 5' },
  { rank: 5, team: 'Quantum Coders', college: 'VIT Vellore', points: '2,550 pts', event: 'E-Sports', badge: 'Top 5' },
];

export default function LiveLeaderboard() {
  const [selectedTrack, setSelectedTrack] = useState('All Tracks');

  return (
    <section id="interactive" className="space-y-8 py-12">
      <SectionTitle
        title="Live Leaderboard & Rankings"
        subtitle="Real-time scoreboard for Hackathons, Reverse Coding, and Technical Quizzes."
      />

      <div className="rounded-[2.5rem] border border-white/60 bg-white/70 p-6 sm:p-8 backdrop-blur-2xl shadow-glass dark:border-white/15 dark:bg-slate-900/80 dark:shadow-glass-dark">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400">
            <Flame size={18} className="text-amber-500 animate-bounce" />
            Live Event Rankings • Updated Every 30s
          </div>

          <div className="flex gap-2">
            {['All Tracks', 'AI Hackathon', 'Reverse Coding', 'Tech Quiz'].map((track) => (
              <button
                key={track}
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedTrack(track);
                }}
                onMouseEnter={() => soundEngine.playHover()}
                className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${
                  selectedTrack === track
                    ? 'bg-sky-500 text-white shadow-md shadow-sky-500/30'
                    : 'bg-white/50 text-slate-600 hover:bg-white dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {track}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {leaderboardData.map((item) => (
            <div
              key={item.team}
              onMouseEnter={() => soundEngine.playHover()}
              className={`flex flex-wrap items-center justify-between p-4 rounded-2xl border transition-all ${
                item.rank === 1
                  ? 'border-amber-400/50 bg-amber-500/10 shadow-lg shadow-amber-500/10'
                  : 'border-white/40 bg-white/50 hover:bg-white/80 dark:border-white/5 dark:bg-slate-950/50 dark:hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl font-black text-sm ${
                    item.rank === 1
                      ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/40'
                      : item.rank === 2
                      ? 'bg-slate-300 text-slate-950'
                      : item.rank === 3
                      ? 'bg-amber-700 text-white'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  #{item.rank}
                </div>

                <div>
                  <h4 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    {item.team}
                    <span className="text-xs font-normal text-slate-400">({item.college})</span>
                  </h4>
                  <span className="text-xs text-sky-500 font-semibold">{item.event}</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-xs font-bold text-amber-500 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-400/20">
                  {item.badge}
                </span>
                <span className="font-mono text-base font-black text-slate-900 dark:text-white">{item.points}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
