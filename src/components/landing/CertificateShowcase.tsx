import { useState } from 'react';
import SectionTitle from '../ui/section-title';
import { Award, Sparkles, Download, CheckCircle2, ShieldCheck, RefreshCw } from 'lucide-react';
import Button from '../ui/button';
import { soundEngine } from '../../lib/soundEngine';

export default function CertificateShowcase() {
  const [generatingState, setGeneratingState] = useState<'idle' | 'verifying' | 'signing' | 'stamping' | 'done'>('idle');

  const handleGenerateCertificate = () => {
    soundEngine.playLaserScan();
    setGeneratingState('verifying');

    setTimeout(() => {
      soundEngine.playClick();
      setGeneratingState('signing');
    }, 1200);

    setTimeout(() => {
      soundEngine.playClick();
      setGeneratingState('stamping');
    }, 2400);

    setTimeout(() => {
      soundEngine.playSuccess();
      setGeneratingState('done');
    }, 3600);
  };

  return (
    <section className="space-y-8 py-12">
      <SectionTitle
        title="Dramatic 3D Certificate Generator"
        subtitle="Automated credential verification, digital cryptographic signatures, and instant PDF issuance."
      />

      <div className="rounded-[2.5rem] border border-white/60 bg-white/70 p-6 sm:p-10 backdrop-blur-2xl shadow-glass dark:border-white/15 dark:bg-slate-900/80 dark:shadow-glass-dark">
        <div className="grid gap-10 lg:grid-cols-2 items-center">
          
          {/* Certificate 3D Interactive Card Preview */}
          <div className="relative group perspective">
            <div
              className={`relative overflow-hidden rounded-[2rem] border-2 border-amber-400/40 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-8 text-white shadow-2xl transition-all duration-700 transform ${
                generatingState === 'done' ? 'rotate-y-6 scale-105 border-amber-400' : ''
              }`}
            >
              {/* Metallic Foil Ribbon */}
              <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-bl from-amber-400/40 via-yellow-500/20 to-transparent blur-md pointer-events-none" />

              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2 text-xs font-mono text-amber-400">
                  <Award size={18} />
                  <span>OFFICIAL SYMPOSIUM CERTIFICATE</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">VERIFIED ID #SYMP-2026-884</span>
              </div>

              <div className="my-8 text-center space-y-2">
                <p className="text-xs uppercase tracking-widest text-slate-400">This is to certify that</p>
                <h3 className="text-3xl font-black tracking-tight text-white font-serif bg-gradient-to-r from-amber-200 via-white to-amber-400 bg-clip-text text-transparent">
                  Mohammed Rayyan
                </h3>
                <p className="text-xs text-slate-300">has successfully secured 1st Place in</p>
                <p className="text-sm font-bold text-sky-400 font-mono">National Reverse Coding & AI Hackathon</p>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-4 text-[10px] text-slate-400">
                <div>
                  <p className="font-bold text-white">Dr. A. Sharma</p>
                  <p>Convenor & Dean</p>
                </div>
                
                {/* Stamp Graphic */}
                <div className="relative flex h-14 w-14 items-center justify-center rounded-full border-2 border-amber-400 bg-amber-500/10 text-amber-400 font-bold uppercase tracking-widest text-[8px] transform rotate-12">
                  <ShieldCheck size={28} className="absolute opacity-20" />
                  <span>SEAL APPROVED</span>
                </div>

                <div className="text-right">
                  <p className="font-bold text-white">Aug 12, 2026</p>
                  <p>Issue Date</p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Control Panel */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/10 px-3.5 py-1.5 text-xs font-bold text-amber-600 dark:text-amber-300">
              <Sparkles size={14} className="animate-spin" />
              Automated PDF Generation Pipeline
            </div>

            <h3 className="text-3xl font-black text-slate-900 dark:text-white">
              Instant Cryptographic Verification
            </h3>

            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Experience our multi-stage certificate issuance engine. Watch as the AI validates credentials, applies digital signatures, and stamps authentic certificates in real-time.
            </p>

            {/* Stage Progress Indicator */}
            <div className="space-y-3 rounded-2xl border border-white/50 bg-white/50 p-4 backdrop-blur-md dark:border-white/10 dark:bg-slate-950/60 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700 dark:text-slate-200">1. Credential Verification</span>
                {generatingState !== 'idle' && (
                  <CheckCircle2 size={16} className={generatingState === 'verifying' ? 'text-sky-400 animate-spin' : 'text-emerald-500'} />
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700 dark:text-slate-200">2. RSA Cryptographic Signing</span>
                {(generatingState === 'signing' || generatingState === 'stamping' || generatingState === 'done') && (
                  <CheckCircle2 size={16} className={generatingState === 'signing' ? 'text-purple-400 animate-spin' : 'text-emerald-500'} />
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-700 dark:text-slate-200">3. Official Seal & Stamp Application</span>
                {(generatingState === 'stamping' || generatingState === 'done') && (
                  <CheckCircle2 size={16} className={generatingState === 'stamping' ? 'text-amber-400 animate-spin' : 'text-emerald-500'} />
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-4">
              <Button
                variant="primary"
                onClick={handleGenerateCertificate}
                disabled={generatingState !== 'idle' && generatingState !== 'done'}
                className="py-3 px-6 text-xs flex items-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-600 shadow-lg shadow-amber-500/30"
              >
                <RefreshCw size={14} className={generatingState !== 'idle' && generatingState !== 'done' ? 'animate-spin' : ''} />
                <span>{generatingState === 'idle' ? 'Generate Demo Certificate' : generatingState === 'done' ? 'Regenerate Certificate' : 'Processing...'}</span>
              </Button>

              {generatingState === 'done' && (
                <Button variant="glass" onClick={() => alert('Certificate downloaded as PDF!')} className="py-3 px-6 text-xs flex items-center gap-2">
                  <Download size={14} />
                  <span>Download PDF Certificate</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
