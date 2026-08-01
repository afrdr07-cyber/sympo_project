import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Rocket, Sparkles } from 'lucide-react';
import { soundEngine } from '../../lib/soundEngine';

interface RocketScrollStoryProps {
  onRocketClick?: () => void;
}

const stages = [
  { threshold: 0, label: 'Ignition Platform', detail: 'Hero Launchpad' },
  { threshold: 0.2, label: 'Troposphere Ascent', detail: 'Technical & Non-Tech Events' },
  { threshold: 0.4, label: 'Stratosphere Flight', detail: 'Railway Schedule & Agenda' },
  { threshold: 0.6, label: 'Mesosphere Entry', detail: 'Registration & QR Portal' },
  { threshold: 0.8, label: 'Exosphere Transit', detail: 'Live Leaderboards & Campus Map' },
  { threshold: 1.0, label: 'Deep Space Orbit', detail: 'Certificate Generation & Galaxy' },
];

export default function RocketScrollStory({ onRocketClick }: RocketScrollStoryProps) {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 20 });

  // Map vertical position along screen
  const rocketY = useTransform(smoothProgress, [0, 1], ['80vh', '15vh']);
  const rocketRotation = useTransform(smoothProgress, [0, 0.2, 0.5, 0.8, 1], [0, 5, -5, 3, 0]);
  const plumeScale = useTransform(smoothProgress, [0, 0.05, 0.9, 1], [0.5, 1.4, 1.2, 0.2]);

  const [currentStage, setCurrentStage] = useState(stages[0]);
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    return scrollYProgress.on('change', (latest) => {
      const idx = Math.min(
        Math.floor(latest * stages.length),
        stages.length - 1
      );
      setCurrentStage(stages[idx]);
    });
  }, [scrollYProgress]);

  const handleRocketClick = () => {
    soundEngine.playRocketLaunch();
    if (onRocketClick) {
      onRocketClick();
    }
  };

  return (
    <div className="fixed right-4 md:right-8 top-0 bottom-0 pointer-events-none z-40 flex flex-col justify-center items-center">
      {/* Rocket Flight Path Guide Line */}
      <div className="absolute top-[15vh] bottom-[15vh] w-0.5 bg-gradient-to-b from-sky-500/0 via-sky-400/30 to-purple-500/0 rounded-full" />

      {/* Floating Rocket Container */}
      <motion.div
        style={{ y: rocketY, rotate: rocketRotation }}
        className="relative pointer-events-auto cursor-pointer group"
        onMouseEnter={() => {
          setShowTooltip(true);
          soundEngine.playHover();
        }}
        onMouseLeave={() => setShowTooltip(false)}
        onClick={handleRocketClick}
      >
        {/* Stage Indicator Badge */}
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, x: 20, scale: 0.9 }}
            animate={{ opacity: 1, x: -140, scale: 1 }}
            className="absolute top-0 right-full mr-3 whitespace-nowrap rounded-2xl border border-sky-400/40 bg-slate-900/90 p-3 text-xs text-white backdrop-blur-xl shadow-glass"
          >
            <div className="flex items-center gap-1.5 font-bold text-sky-400">
              <Sparkles size={12} className="animate-spin" />
              <span>{currentStage.label}</span>
            </div>
            <p className="text-[10px] text-slate-300 mt-0.5">{currentStage.detail}</p>
            <p className="text-[9px] text-purple-400 mt-1 font-mono">Click rocket to launch fireworks! 🚀</p>
          </motion.div>
        )}

        {/* Outer Aura Glow */}
        <div className="absolute -inset-3 rounded-full bg-gradient-to-r from-sky-500/40 via-purple-500/40 to-pink-500/40 blur-md opacity-75 group-hover:opacity-100 transition-opacity animate-pulse" />

        {/* Sleek Rocket Visual Pill */}
        <div className="relative flex items-center justify-center w-12 h-12 rounded-full border border-sky-300/50 bg-slate-900/80 text-sky-400 backdrop-blur-xl shadow-lg group-hover:scale-110 group-hover:text-sky-300 transition-transform">
          <Rocket size={24} className="-rotate-45 transform group-hover:translate-y-[-2px] transition-transform" />
        </div>

        {/* Thruster Smoke Particle Plume */}
        <motion.div
          style={{ scaleY: plumeScale }}
          className="absolute left-1/2 -bottom-6 -translate-x-1/2 w-3 h-8 origin-top rounded-full bg-gradient-to-b from-amber-400 via-rose-500 to-transparent blur-[1px] opacity-80"
        />
      </motion.div>
    </div>
  );
}
