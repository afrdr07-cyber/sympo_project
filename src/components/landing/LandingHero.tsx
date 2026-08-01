import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Sparkles, CalendarDays, ShieldCheck, Rocket, ChevronRight, Award, Zap } from 'lucide-react';
import Button from '../ui/button';
import { soundEngine } from '../../lib/soundEngine';

const targetDate = new Date('2026-08-12T10:00:00');

function formatTime(value: number) {
  return value.toString().padStart(2, '0');
}

export default function LandingHero() {
  const [timeRemaining, setTimeRemaining] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [confettiBurst, setConfettiBurst] = useState(false);

  // Typing animation state for Hero Title
  const [typedTitle, setTypedTitle] = useState('');
  const fullTitleText = 'Next-Gen Tech Symposium Platform';

  useEffect(() => {
    let index = 0;
    const timer = setInterval(() => {
      if (index <= fullTitleText.length) {
        setTypedTitle(fullTitleText.slice(0, index));
        index++;
      } else {
        clearInterval(timer);
      }
    }, 60);
    return () => clearInterval(timer);
  }, []);

  // Countdown timer logic
  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = new Date();
      const diff = Math.max(targetDate.getTime() - now.getTime(), 0);

      if (diff === 0 && !confettiBurst) {
        setConfettiBurst(true);
        soundEngine.playSuccess();
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeRemaining({ days, hours, minutes, seconds });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [confettiBurst]);

  const countdown = useMemo(
    () => [
      { label: 'Days', value: formatTime(timeRemaining.days), max: 30 },
      { label: 'Hours', value: formatTime(timeRemaining.hours), max: 24 },
      { label: 'Minutes', value: formatTime(timeRemaining.minutes), max: 60 },
      { label: 'Seconds', value: formatTime(timeRemaining.seconds), max: 60 },
    ],
    [timeRemaining],
  );

  // 3D Mouse tilt effect for hero container
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 20 });
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ['7deg', '-7deg']);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ['-7deg', '7deg']);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    x.set(mouseX / width - 0.5);
    y.set(mouseY / height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  // 3D Earth & Satellites Canvas
  const earthCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = earthCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let angle = 0;

    const satellites = [
      { label: '<AI>', color: '#38bdf8', distance: 90, speed: 0.02 },
      { label: '{Cloud}', color: '#a855f7', distance: 115, speed: -0.015 },
      { label: '[QR Pass]', color: '#10b981', distance: 135, speed: 0.012 },
      { label: '🏆 Certificate', color: '#f59e0b', distance: 155, speed: -0.01 },
    ];

    const renderEarth = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const radius = 55;

      angle += 0.008;

      // 1. Earth Atmosphere Glow
      const glowGrad = ctx.createRadialGradient(cx, cy, radius * 0.8, cx, cy, radius * 1.5);
      glowGrad.addColorStop(0, 'rgba(56, 189, 248, 0.4)');
      glowGrad.addColorStop(0.6, 'rgba(168, 85, 247, 0.15)');
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // 2. Central Earth Sphere
      const earthGrad = ctx.createRadialGradient(cx - 15, cy - 15, 5, cx, cy, radius);
      earthGrad.addColorStop(0, '#38bdf8');
      earthGrad.addColorStop(0.5, '#0284c7');
      earthGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = earthGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Latitude and Longitude Grid lines on Globe
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1;
      for (let i = -radius + 15; i < radius; i += 20) {
        const r = Math.sqrt(radius * radius - i * i);
        ctx.beginPath();
        ctx.ellipse(cx, cy + i * 0.4, r, r * 0.3, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3. Render Orbiting Satellites
      satellites.forEach((sat, index) => {
        const currentAngle = angle * sat.speed * 80 + (index * Math.PI) / 2;
        const sx = cx + Math.cos(currentAngle) * sat.distance;
        const sy = cy + Math.sin(currentAngle) * (sat.distance * 0.45);

        // Orbit Line
        ctx.beginPath();
        ctx.ellipse(cx, cy, sat.distance, sat.distance * 0.45, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Laser line to earth core
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(sx, sy);
        ctx.strokeStyle = `${sat.color}40`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Satellite Node Dot
        ctx.beginPath();
        ctx.arc(sx, sy, 5, 0, Math.PI * 2);
        ctx.fillStyle = sat.color;
        ctx.fill();

        // Satellite Label Badge
        ctx.font = 'bold 10px sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(sat.label, sx + 8, sy + 3);
      });

      animId = requestAnimationFrame(renderEarth);
    };

    renderEarth();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <section className="relative overflow-hidden rounded-[2.5rem] p-2 sm:p-4">
      {/* Ambient background light spheres */}
      <div className="absolute -left-20 top-10 h-96 w-96 rounded-full bg-sky-500/20 blur-[120px] pointer-events-none" aria-hidden="true" />
      <div className="absolute -right-20 bottom-10 h-96 w-96 rounded-full bg-purple-500/20 blur-[120px] pointer-events-none" aria-hidden="true" />

      {/* 3D Tilt Wrapper */}
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative isolate overflow-hidden rounded-[2.2rem] border border-white/60 bg-white/70 p-8 backdrop-blur-2xl shadow-glass dark:border-white/15 dark:bg-slate-900/80 dark:shadow-glass-dark sm:p-12 transition-shadow duration-300"
      >
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          
          {/* Left Column: Hero Text & Keynote Typing */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.65 }}>
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/40 bg-sky-500/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-300 shadow-sm">
              <Sparkles size={14} className="text-sky-500 animate-spin" />
              AI-Powered Next-Gen Symposium Platform
            </div>

            <h1 className="mt-6 text-4xl font-black tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl leading-[1.15]">
              {typedTitle}
              <span className="animate-pulse text-sky-500">|</span>
              <br />
              <span className="bg-gradient-to-r from-sky-400 via-blue-500 to-purple-500 bg-clip-text text-transparent drop-shadow-sm">
                Futuristic Control Room
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-300">
              Immerse yourself in event discovery, interactive coding battles, instant UPI verification, AI voice assistance, and 3D PDF certificates in one unified sleek UI experience.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <a href="/register" onClick={() => soundEngine.playClick()}>
                <Button variant="primary" className="py-3.5 px-7 text-base shadow-lg shadow-sky-500/30 flex items-center gap-2 group">
                  <Rocket size={18} className="group-hover:translate-x-1 transition-transform" />
                  <span>Register for Symposium</span>
                </Button>
              </a>
              <a href="#events" onClick={() => soundEngine.playClick()}>
                <Button variant="glass" className="py-3.5 px-7 text-base flex items-center gap-2">
                  <span>Explore 18+ Events</span>
                  <ChevronRight size={16} />
                </Button>
              </a>
            </div>

            {/* Micro Live Metrics */}
            <div className="mt-8 flex items-center gap-6 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2 font-semibold">
                <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping" />
                <span>Registration Open</span>
              </div>
              <div className="flex items-center gap-1.5 font-semibold text-sky-500">
                <Zap size={14} />
                <span>₹1,50,000 Cash Pool</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: 3D Earth + Digital Flip Countdown */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="space-y-6 rounded-[2rem] border border-white/60 bg-white/50 p-6 backdrop-blur-xl shadow-glass dark:border-white/15 dark:bg-slate-950/70 dark:shadow-glass-dark relative"
          >
            {/* 3D Earth Interactive Canvas */}
            <div className="relative flex justify-center items-center h-48 overflow-hidden rounded-2xl bg-slate-950/80 border border-sky-500/20">
              <canvas ref={earthCanvasRef} width={360} height={200} className="w-full h-full object-contain" />
              <div className="absolute top-3 left-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-sky-400 bg-slate-900/80 px-2.5 py-1 rounded-full border border-sky-400/30">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-ping" />
                Space Hub Active
              </div>
            </div>

            {/* Digital Countdown Timer with SVG Circular Rings */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400 flex items-center gap-2">
                  <CalendarDays size={14} />
                  Event Launch Countdown
                </span>
                <span className="text-[10px] font-mono text-purple-400 font-bold">Aug 12, 2026</span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {countdown.map((item) => {
                  const percent = (parseInt(item.value, 10) / item.max) * 100;
                  return (
                    <div
                      key={item.label}
                      onMouseEnter={() => soundEngine.playHover()}
                      className="relative overflow-hidden rounded-2xl border border-white/60 bg-white/80 p-3.5 text-center backdrop-blur-md shadow-sm dark:border-white/10 dark:bg-slate-900/90 group"
                    >
                      {/* SVG Progress Ring background */}
                      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="45" stroke="#38bdf8" strokeWidth="4" fill="none" strokeDasharray="283" strokeDashoffset={283 - (283 * percent) / 100} />
                      </svg>

                      <div className="text-2xl font-black text-slate-900 dark:text-white font-mono group-hover:scale-110 transition-transform">
                        {item.value}
                      </div>
                      <div className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-400">
                        {item.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Key Metrics Pill */}
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/50 bg-white/60 p-3.5 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/60">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-500 font-bold">
                  18+
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">Tracks</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">Live Events</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500 font-bold">
                  <Award size={18} />
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">Certificates</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">3D PDF Pass</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Feature Strip */}
        <div className="mt-10 grid gap-4 rounded-[2rem] border border-white/60 bg-white/50 p-6 backdrop-blur-xl shadow-glass dark:border-white/10 dark:bg-slate-900/50 sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-500">
              <CalendarDays size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Railway Agenda</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Live station-to-station schedule tracking.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Laser QR Check-in</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Instant check-in scanning & pass verification.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-500">
              <Sparkles size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">AI Assistant & Voice</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Voice query bot & matchmaker engine.</p>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
