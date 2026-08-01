import { useState, useEffect } from 'react';
import SectionTitle from '../ui/section-title';
import { Train, Clock, MapPin, Sparkles, CheckCircle2 } from 'lucide-react';
import { soundEngine } from '../../lib/soundEngine';

const stationNodes = [
  {
    station: 'Station 01',
    time: '08:30 AM',
    title: 'Registration & Welcome Pass',
    venue: 'Auditorium Foyer',
    desc: 'QR verification, badge kit distribution, and morning welcome coffee.',
  },
  {
    station: 'Station 02',
    time: '09:30 AM',
    title: 'Keynote & AI Opening',
    venue: 'Main Auditorium',
    desc: 'Keynote by industry lead on Next-Gen GenAI and Tech Symposium launch.',
  },
  {
    station: 'Station 03',
    time: '10:45 AM',
    title: 'Hackathon & Paper Track',
    venue: 'Lab Hub 1 & 2',
    desc: 'Algorithmic battles, Reverse Coding, and paper presentation tracks begin.',
  },
  {
    station: 'Station 04',
    time: '01:00 PM',
    title: 'Tech Lunch & AI Matchmaker',
    venue: 'Central Dining Court',
    desc: 'Gourmet buffet networking session and AI attendee matchmaking.',
  },
  {
    station: 'Station 05',
    time: '02:15 PM',
    title: 'E-Sports & Gaming Finals',
    venue: 'Arena 3',
    desc: 'Live high-stakes tournament finals for Valorant and FIFA.',
  },
  {
    station: 'Station 06',
    time: '04:30 PM',
    title: 'Award Ceremony & 3D Certificate',
    venue: 'Main Auditorium',
    desc: 'Cash prize distribution, trophy handover, and instant PDF certificate issuance.',
  },
];

export default function TimelineSection() {
  const [activeStation, setActiveStation] = useState(0);

  // Auto train station movement animation
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStation((prev) => (prev + 1) % stationNodes.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const handleSelectStation = (index: number) => {
    soundEngine.playClick();
    setActiveStation(index);
  };

  return (
    <section id="schedule" className="space-y-10 py-12 relative overflow-hidden">
      <SectionTitle
        title="Interactive Railway Schedule"
        subtitle="Track the symposium timeline station-by-station with real-time train movement."
      />

      {/* Railway Station Bar Container */}
      <div className="relative rounded-[2.5rem] border border-white/60 bg-white/70 p-6 sm:p-8 backdrop-blur-2xl shadow-glass dark:border-white/15 dark:bg-slate-900/80 dark:shadow-glass-dark">
        
        {/* Railway Track Line */}
        <div className="relative mb-12 hidden md:block">
          <div className="absolute top-1/2 left-0 right-0 h-2 -translate-y-1/2 bg-slate-200 dark:bg-slate-800 rounded-full" />
          
          {/* Animated Train Glow Track */}
          <div
            className="absolute top-1/2 left-0 h-2 -translate-y-1/2 bg-gradient-to-r from-sky-500 via-blue-500 to-purple-500 rounded-full transition-all duration-700 shadow-md shadow-sky-500/50"
            style={{ width: `${((activeStation + 1) / stationNodes.length) * 100}%` }}
          />

          {/* Moving Train Capsule */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -ml-6 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-sky-400 bg-slate-900 text-sky-400 shadow-xl shadow-sky-500/40 transition-all duration-700 z-20"
            style={{ left: `${(activeStation / (stationNodes.length - 1)) * 92 + 4}%` }}
          >
            <Train size={22} className="animate-pulse" />
          </div>

          {/* Station Stops Dots */}
          <div className="relative flex justify-between items-center z-10 px-4">
            {stationNodes.map((node, idx) => (
              <button
                key={node.station}
                onClick={() => handleSelectStation(idx)}
                onMouseEnter={() => soundEngine.playHover()}
                className={`group flex flex-col items-center gap-2 transition-transform ${
                  activeStation === idx ? 'scale-110' : 'hover:scale-105'
                }`}
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all ${
                    idx <= activeStation
                      ? 'border-sky-400 bg-sky-500 text-white shadow-lg shadow-sky-500/30'
                      : 'border-slate-300 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900'
                  }`}
                >
                  {idx < activeStation ? <CheckCircle2 size={18} /> : <span className="text-xs font-bold">{idx + 1}</span>}
                </div>
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 font-mono">{node.time}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Selected Station Card Details */}
        <div className="grid gap-6 md:grid-cols-2 items-center">
          <div className="space-y-4 rounded-3xl border border-sky-400/30 bg-sky-500/5 p-6 sm:p-8 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/70">
            <div className="flex items-center gap-2">
              <span className="flex h-3 w-3 rounded-full bg-sky-500 animate-ping" />
              <span className="text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400">
                Current Active Stop • {stationNodes[activeStation].station}
              </span>
            </div>

            <h3 className="text-2xl font-black text-slate-900 dark:text-white">
              {stationNodes[activeStation].title}
            </h3>

            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {stationNodes[activeStation].desc}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400 pt-2">
              <span className="flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-sky-600 dark:text-sky-300">
                <Clock size={14} />
                {stationNodes[activeStation].time}
              </span>
              <span className="flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/10 px-3 py-1 text-purple-600 dark:text-purple-300">
                <MapPin size={14} />
                {stationNodes[activeStation].venue}
              </span>
            </div>
          </div>

          {/* Quick List for Mobile / Desktop side view */}
          <div className="space-y-3">
            {stationNodes.map((node, idx) => (
              <div
                key={node.title}
                onClick={() => handleSelectStation(idx)}
                onMouseEnter={() => soundEngine.playHover()}
                className={`cursor-pointer flex items-center justify-between p-4 rounded-2xl border transition-all ${
                  activeStation === idx
                    ? 'border-sky-400 bg-sky-500/10 shadow-md dark:border-sky-400/50 dark:bg-slate-800/80'
                    : 'border-white/50 bg-white/40 hover:bg-white/70 dark:border-white/5 dark:bg-slate-900/40 dark:hover:bg-slate-900/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-sky-500">{node.time}</span>
                  <span className="text-sm font-bold text-slate-900 dark:text-white">{node.title}</span>
                </div>
                {activeStation === idx && <Sparkles size={16} className="text-sky-400 animate-spin" />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
