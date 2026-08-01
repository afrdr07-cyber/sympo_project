import { useState } from 'react';
import Button from '../ui/button';
import { LucideIcon, Sparkles, Trophy, Users, Play, X, ArrowRight } from 'lucide-react';
import Badge from '../ui/badge';
import { soundEngine } from '../../lib/soundEngine';

interface EventCardProps {
  title: string;
  description: string;
  prize: string;
  teamSize: string;
  icon: LucideIcon;
  category?: string;
  venue?: string;
  time?: string;
}

export default function EventCard({
  title,
  description,
  prize,
  teamSize,
  icon: Icon,
  category = 'Technical Track',
  venue = 'Main Lab Hub',
  time = '10:30 AM',
}: EventCardProps) {
  const [showModal, setShowModal] = useState(false);

  const handleOpen = () => {
    soundEngine.playClick();
    setShowModal(true);
  };

  const handleClose = () => {
    soundEngine.playClick();
    setShowModal(false);
  };

  return (
    <>
      <article
        onMouseEnter={() => soundEngine.playHover()}
        className="group relative overflow-hidden rounded-[2.2rem] border border-white/60 bg-white/70 p-6 backdrop-blur-xl shadow-glass transition-all duration-500 hover:-translate-y-2 hover:border-sky-400/60 hover:shadow-2xl hover:shadow-sky-500/20 dark:border-white/10 dark:bg-slate-900/80 dark:shadow-glass-dark dark:hover:border-sky-400/50 flex flex-col justify-between"
      >
        {/* Ambient Top Glow */}
        <div className="absolute -top-12 -right-12 h-32 w-32 rounded-full bg-gradient-to-br from-sky-400/20 to-purple-500/20 blur-2xl group-hover:scale-150 transition-transform pointer-events-none" />

        <div>
          <div className="flex items-center justify-between gap-4">
            <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-400/30 bg-gradient-to-tr from-sky-500/10 via-blue-500/20 to-purple-500/20 text-sky-600 shadow-inner backdrop-blur-md dark:text-sky-300 group-hover:rotate-6 group-hover:scale-110 transition-all duration-300">
              <Icon size={26} className="transition-transform duration-300" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">{category}</span>
              <Badge variant="success">Registration Open</Badge>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-sky-500 dark:group-hover:text-sky-400 transition-colors">
              {title}
            </h3>
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{description}</p>
          </div>

          {/* Key Stats grid */}
          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            <div className="flex items-center gap-2 rounded-2xl border border-white/40 bg-white/50 px-3.5 py-2.5 backdrop-blur-md dark:border-white/5 dark:bg-slate-950/60">
              <Trophy size={16} className="text-amber-500 shrink-0" />
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">Prize</span>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{prize}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-white/40 bg-white/50 px-3.5 py-2.5 backdrop-blur-md dark:border-white/5 dark:bg-slate-950/60">
              <Users size={16} className="text-sky-500 shrink-0" />
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">Team</span>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{teamSize}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Card Footer Actions */}
        <div className="mt-6 flex items-center gap-3">
          <Button variant="glass" className="flex-1 text-xs py-2.5" onClick={handleOpen}>
            <Play size={12} className="mr-1 text-sky-400 fill-sky-400" />
            Quick View
          </Button>
          <a href="/register" className="flex-1" onClick={() => soundEngine.playClick()}>
            <Button variant="primary" className="w-full text-xs py-2.5 flex items-center justify-center gap-1">
              <span>Register</span>
              <ArrowRight size={12} />
            </Button>
          </a>
        </div>
      </article>

      {/* Interactive Modal Detail */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-lg overflow-hidden rounded-[2.5rem] border border-sky-400/40 bg-slate-900/95 p-6 sm:p-8 text-white shadow-2xl shadow-sky-500/20">
            <button
              onClick={handleClose}
              className="absolute top-6 right-6 flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-400 border border-sky-400/40">
                <Icon size={24} />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-sky-400">{category}</span>
                <h3 className="text-2xl font-black text-white">{title}</h3>
              </div>
            </div>

            {/* Video preview container simulation */}
            <div className="mt-6 relative h-40 rounded-2xl border border-sky-500/30 bg-slate-950/80 overflow-hidden flex flex-col justify-center items-center text-center p-4">
              <div className="absolute inset-0 bg-gradient-to-tr from-sky-500/10 via-purple-500/10 to-transparent" />
              <Sparkles size={32} className="text-sky-400 animate-bounce mb-2" />
              <p className="text-xs font-bold text-sky-300">Live Video Preview Stream Active</p>
              <p className="text-[10px] text-slate-400 mt-1">Venue: {venue} • Time: {time}</p>
            </div>

            <p className="mt-6 text-sm text-slate-300 leading-relaxed">{description}</p>

            <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-slate-800/80 p-3 border border-white/5">
                <span className="text-slate-400">Cash Award</span>
                <p className="font-bold text-amber-400 text-sm mt-0.5">{prize}</p>
              </div>
              <div className="rounded-xl bg-slate-800/80 p-3 border border-white/5">
                <span className="text-slate-400">Team Size</span>
                <p className="font-bold text-sky-400 text-sm mt-0.5">{teamSize}</p>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <a href="/register" className="flex-1" onClick={() => soundEngine.playClick()}>
                <Button variant="primary" className="w-full py-3 text-sm">Proceed to Register</Button>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
