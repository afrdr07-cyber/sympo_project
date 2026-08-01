import { useEffect, useState } from 'react';
import { Sparkles, Terminal, X } from 'lucide-react';
import { soundEngine } from '../../lib/soundEngine';

const KONAMI_CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

interface EasterEggManagerProps {
  onMatrixModeChange: (active: boolean) => void;
}

export default function EasterEggManager({ onMatrixModeChange }: EasterEggManagerProps) {
  const [matrixActive, setMatrixActive] = useState(false);
  const [hudActive, setHudActive] = useState(false);

  useEffect(() => {
    let keyBuffer = '';
    const keyHistory: string[] = [];

    const handleKeyDown = (e: KeyboardEvent) => {
      keyHistory.push(e.key);
      const matchSlice = keyHistory.slice(-KONAMI_CODE.length);

      const isMatch = KONAMI_CODE.every((key, idx) => key.toLowerCase() === matchSlice[idx]?.toLowerCase());
      if (isMatch) {
        soundEngine.playMatrix();
        setMatrixActive(true);
        onMatrixModeChange(true);
      }

      keyBuffer = (keyBuffer + e.key).slice(-5).toLowerCase();
      if (keyBuffer.includes('ai') || keyBuffer.includes('cyber')) {
        soundEngine.playLaserScan();
        setHudActive(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onMatrixModeChange]);

  const closeMatrix = () => {
    soundEngine.playClick();
    setMatrixActive(false);
    onMatrixModeChange(false);
  };

  const closeHud = () => {
    soundEngine.playClick();
    setHudActive(false);
  };

  return (
    <>
      {/* Konami Code Developer Matrix Banner */}
      {matrixActive && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 rounded-2xl border-2 border-emerald-400 bg-slate-950/90 px-6 py-3 text-emerald-400 shadow-2xl backdrop-blur-md flex items-center gap-4 animate-bounce">
          <Terminal size={20} />
          <div>
            <p className="text-xs font-mono font-bold uppercase tracking-widest">EASTER EGG UNLOCKED: DEVELOPER MATRIX MODE</p>
            <p className="text-[10px] text-slate-300">Konami Code Activated! Press X to Exit Matrix Rain.</p>
          </div>
          <button onClick={closeMatrix} className="p-1 rounded-full bg-emerald-950 hover:bg-emerald-800 text-white">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Cyber HUD Overlay */}
      {hudActive && (
        <div className="fixed top-24 right-6 z-50 rounded-2xl border border-sky-400/40 bg-slate-900/90 px-5 py-3 text-sky-400 shadow-2xl backdrop-blur-md flex items-center gap-3 animate-fadeIn">
          <Sparkles size={18} className="animate-spin" />
          <div className="text-xs font-mono">
            <p className="font-bold">CYBER HUD MODE ACTIVE</p>
            <p className="text-[10px] text-slate-300">Symposium AI Node Connectivity: 100%</p>
          </div>
          <button onClick={closeHud} className="p-1 text-slate-400 hover:text-white">
            <X size={14} />
          </button>
        </div>
      )}
    </>
  );
}
