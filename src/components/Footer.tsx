import { Rocket, Globe, ShieldCheck } from 'lucide-react';
import { soundEngine } from '../lib/soundEngine';

export default function Footer() {
  const scrollToTop = () => {
    soundEngine.playRocketLaunch();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-20 pb-10 relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-[2.5rem] border border-sky-400/30 bg-slate-950 p-8 text-white backdrop-blur-2xl shadow-2xl shadow-sky-500/20">
          
          {/* Cosmos background radial light */}
          <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-gradient-to-bl from-sky-500/20 via-purple-500/10 to-transparent blur-3xl pointer-events-none" />

          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] items-center border-b border-white/10 pb-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-sky-500 to-purple-600 font-black text-sm text-white shadow-lg">
                  S
                </span>
                <span className="text-2xl font-black tracking-tight">
                  Sympo<span className="text-sky-500">.</span> Space Control
                </span>
              </div>
              <p className="text-xs text-slate-400 max-w-md leading-relaxed">
                Next-Gen AI & Tech Symposium Control Room Platform. Designed for event discovery, UPI QR verification, live coding battles, and instant 3D PDF certificates.
              </p>
            </div>

            {/* Galaxy Quick Links & Back to Top */}
            <div className="flex flex-wrap items-center justify-start lg:justify-end gap-4">
              <div className="flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-4 py-2 text-xs font-bold text-sky-400">
                <Globe size={14} className="animate-spin" />
                Live Visitors: #14,820
              </div>
              <button
                onClick={scrollToTop}
                onMouseEnter={() => soundEngine.playHover()}
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-sky-500/30 hover:scale-105 transition"
              >
                <Rocket size={16} className="-rotate-45" />
                <span>Launch to Top</span>
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between font-mono">
            <p className="flex items-center gap-2">
              <ShieldCheck size={14} className="text-emerald-400" />
              © 2026 Sympo Platform • Crafted with Glassmorphism & AI Engine
            </p>
            <p className="flex items-center gap-1 text-[11px]">
              Built for Next-Generation Tech Symposiums
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
