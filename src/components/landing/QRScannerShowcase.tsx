import { useState } from 'react';
import SectionTitle from '../ui/section-title';
import { QrCode, Scan, CheckCircle2, ShieldCheck } from 'lucide-react';
import Button from '../ui/button';
import { soundEngine } from '../../lib/soundEngine';

export default function QRScannerShowcase() {
  const [isScanning, setIsScanning] = useState(false);
  const [scannedResult, setScannedResult] = useState<null | { name: string; event: string; status: string }>(null);

  const handleSimulateScan = () => {
    soundEngine.playLaserScan();
    setIsScanning(true);
    setScannedResult(null);

    setTimeout(() => {
      setIsScanning(false);
      soundEngine.playSuccess();
      setScannedResult({
        name: 'Mohammed Rayyan',
        event: 'Reverse Coding & Hackathon',
        status: 'VERIFIED ATTENDEE PASS',
      });
    }, 1800);
  };

  return (
    <section className="space-y-8 py-12">
      <SectionTitle
        title="Laser QR Check-In Scanner Showcase"
        subtitle="Experience instant attendance validation with camera laser scanning and digital pass verification."
      />

      <div className="rounded-[2.5rem] border border-white/60 bg-white/70 p-6 sm:p-10 backdrop-blur-2xl shadow-glass dark:border-white/15 dark:bg-slate-900/80 dark:shadow-glass-dark">
        <div className="grid gap-8 lg:grid-cols-2 items-center">
          
          {/* Laser Scanner Frame simulation */}
          <div className="relative overflow-hidden rounded-3xl border-2 border-sky-400/40 bg-slate-950 p-8 text-center text-white shadow-2xl flex flex-col items-center justify-center min-h-[320px]">
            
            {/* Animated Laser Line */}
            {isScanning && (
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-sky-400 to-transparent shadow-lg shadow-sky-400 animate-laserScan" />
            )}

            {/* Corner Target Markers */}
            <div className="absolute top-4 left-4 h-6 w-6 border-t-2 border-l-2 border-sky-400" />
            <div className="absolute top-4 right-4 h-6 w-6 border-t-2 border-r-2 border-sky-400" />
            <div className="absolute bottom-4 left-4 h-6 w-6 border-b-2 border-l-2 border-sky-400" />
            <div className="absolute bottom-4 right-4 h-6 w-6 border-b-2 border-r-2 border-sky-400" />

            {/* QR Code graphic */}
            <div className="relative p-4 rounded-2xl bg-white text-slate-900 shadow-inner">
              <QrCode size={120} />
            </div>

            <p className="mt-6 text-xs font-mono text-sky-400 flex items-center gap-2">
              <Scan size={16} className={isScanning ? 'animate-spin' : ''} />
              {isScanning ? 'LASER SCANNING IN PROGRESS...' : 'ALIGN DIGITAL PASS INSIDE FRAME'}
            </p>

            <Button
              variant="primary"
              onClick={handleSimulateScan}
              disabled={isScanning}
              className="mt-4 py-2.5 px-6 text-xs shadow-lg shadow-sky-500/40"
            >
              {isScanning ? 'Scanning...' : 'Simulate Scan Pass'}
            </Button>
          </div>

          {/* Verification Status Card */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400">
              <ShieldCheck size={16} />
              Real-Time Verification Engine
            </div>

            <h3 className="text-3xl font-black text-slate-900 dark:text-white">
              Instant Check-In & Ticket Validation
            </h3>

            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Our automated scanner system reads encrypted participant QR badges in under 200 milliseconds, validating payment receipt, seat allocation, and track entry eligibility.
            </p>

            {/* Verification Result Box */}
            {scannedResult ? (
              <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-5 backdrop-blur-md animate-fadeIn">
                <div className="flex items-center gap-3">
                  <CheckCircle2 size={24} className="text-emerald-500 shrink-0" />
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      {scannedResult.status}
                    </span>
                    <h4 className="text-lg font-extrabold text-slate-900 dark:text-white">{scannedResult.name}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300">{scannedResult.event}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/40 bg-white/40 p-5 backdrop-blur-md dark:border-white/5 dark:bg-slate-950/40 text-xs text-slate-400">
                Click the Simulate Scan Pass button above to test the live validation sequence.
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-white/50 bg-white/50 p-3 dark:border-white/5 dark:bg-slate-900/50">
                <p className="text-[10px] uppercase font-bold text-slate-400">Scan Latency</p>
                <p className="text-sm font-bold text-sky-500 mt-0.5">&lt; 180 ms</p>
              </div>
              <div className="rounded-xl border border-white/50 bg-white/50 p-3 dark:border-white/5 dark:bg-slate-900/50">
                <p className="text-[10px] uppercase font-bold text-slate-400">Encryption</p>
                <p className="text-sm font-bold text-purple-500 mt-0.5">AES-256 Bit</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
