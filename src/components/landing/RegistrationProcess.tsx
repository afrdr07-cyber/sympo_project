import { useState } from 'react';
import SectionTitle from '../ui/section-title';
import { User, GraduationCap, Trophy, QrCode, CheckCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import Button from '../ui/button';
import { soundEngine } from '../../lib/soundEngine';

const wizardSteps = [
  {
    step: 1,
    title: 'Participant Profile',
    icon: User,
    detail: 'Enter basic details, email, and phone number.',
  },
  {
    step: 2,
    title: 'College & Dept',
    icon: GraduationCap,
    detail: 'Select your institution, degree branch, and year of study.',
  },
  {
    step: 3,
    title: 'Event Tracks',
    icon: Trophy,
    detail: 'Pick your technical, coding, or gaming event tracks.',
  },
  {
    step: 4,
    title: 'UPI QR Payment',
    icon: QrCode,
    detail: 'Scan official GPay/PhonePe QR and enter 12-digit UTR reference.',
  },
  {
    step: 5,
    title: 'QR Pass Issuance',
    icon: CheckCircle,
    detail: 'Receive digital QR pass instantly with attendance barcode.',
  },
];

export default function RegistrationProcess() {
  const [currentStep, setCurrentStep] = useState(1);

  const handleStepClick = (stepNum: number) => {
    soundEngine.playClick();
    setCurrentStep(stepNum);
  };

  return (
    <section className="space-y-10 py-12">
      <SectionTitle
        title="Multi-Step Futuristic Registration Journey"
        subtitle="Complete your symposium pass in 5 simple, automated steps with instant QR generation."
      />

      <div className="rounded-[2.5rem] border border-white/60 bg-white/70 p-6 sm:p-10 backdrop-blur-2xl shadow-glass dark:border-white/15 dark:bg-slate-900/80 dark:shadow-glass-dark">
        {/* Step Progress Header Bar */}
        <div className="relative mb-10">
          <div className="absolute top-1/2 left-0 right-0 h-1.5 -translate-y-1/2 bg-slate-200 dark:bg-slate-800 rounded-full" />
          <div
            className="absolute top-1/2 left-0 h-1.5 -translate-y-1/2 bg-gradient-to-r from-sky-500 to-purple-500 rounded-full transition-all duration-500"
            style={{ width: `${((currentStep - 1) / (wizardSteps.length - 1)) * 100}%` }}
          />

          <div className="relative flex justify-between items-center z-10">
            {wizardSteps.map((s) => {
              const Icon = s.icon;
              const isActive = s.step === currentStep;
              const isCompleted = s.step < currentStep;

              return (
                <button
                  key={s.step}
                  onClick={() => handleStepClick(s.step)}
                  onMouseEnter={() => soundEngine.playHover()}
                  className="flex flex-col items-center gap-2 group"
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 transition-all ${
                      isActive
                        ? 'border-sky-400 bg-slate-900 text-sky-400 scale-110 shadow-lg shadow-sky-500/40'
                        : isCompleted
                        ? 'border-emerald-500 bg-emerald-500 text-white'
                        : 'border-slate-300 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-900'
                    }`}
                  >
                    {isCompleted ? <CheckCircle size={20} /> : <Icon size={20} />}
                  </div>
                  <span className="hidden sm:block text-xs font-bold text-slate-600 dark:text-slate-300">
                    Step {s.step}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Step Display Card */}
        <div className="grid gap-8 md:grid-cols-2 items-center rounded-3xl border border-sky-400/20 bg-slate-950/70 p-6 sm:p-8 text-white">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-xs font-bold text-sky-400">
              <ShieldCheck size={14} />
              Step {currentStep} of 5
            </div>

            <h3 className="text-2xl font-black">{wizardSteps[currentStep - 1].title}</h3>
            <p className="text-sm leading-relaxed text-slate-300">{wizardSteps[currentStep - 1].detail}</p>

            <div className="pt-4 flex items-center gap-4">
              {currentStep > 1 && (
                <Button
                  variant="glass"
                  onClick={() => handleStepClick(currentStep - 1)}
                  className="py-2.5 px-5 text-xs text-white"
                >
                  Previous Step
                </Button>
              )}
              {currentStep < 5 ? (
                <Button
                  variant="primary"
                  onClick={() => handleStepClick(currentStep + 1)}
                  className="py-2.5 px-5 text-xs flex items-center gap-1.5"
                >
                  <span>Next Step</span>
                  <ArrowRight size={14} />
                </Button>
              ) : (
                <a href="/register" onClick={() => soundEngine.playSuccess()}>
                  <Button variant="primary" className="py-2.5 px-6 text-xs bg-emerald-500 hover:bg-emerald-600">
                    Launch Live Registration
                  </Button>
                </a>
              )}
            </div>
          </div>

          {/* Futuristic Visual Mockup */}
          <div className="relative flex flex-col justify-center items-center h-52 rounded-2xl border border-white/10 bg-slate-900/90 p-6 text-center overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-sky-500/10 via-purple-500/10 to-transparent pointer-events-none" />
            
            {currentStep === 1 && (
              <>
                <User size={48} className="text-sky-400 mb-2 animate-pulse" />
                <p className="text-xs font-mono text-sky-300">Form Auto-Fill Ready</p>
                <p className="text-[10px] text-slate-400 mt-1">Full Name, Email & Mobile Verification</p>
              </>
            )}
            {currentStep === 2 && (
              <>
                <GraduationCap size={48} className="text-purple-400 mb-2 animate-pulse" />
                <p className="text-xs font-mono text-purple-300">Institution Matcher</p>
                <p className="text-[10px] text-slate-400 mt-1">Department & Academic Year</p>
              </>
            )}
            {currentStep === 3 && (
              <>
                <Trophy size={48} className="text-amber-400 mb-2 animate-pulse" />
                <p className="text-xs font-mono text-amber-300">Event Track Selector</p>
                <p className="text-[10px] text-slate-400 mt-1">Technical, Non-Tech & Gaming</p>
              </>
            )}
            {currentStep === 4 && (
              <>
                <QrCode size={48} className="text-sky-400 mb-2 animate-pulse" />
                <p className="text-xs font-mono text-sky-300">UPI Payment Scanner</p>
                <p className="text-[10px] text-slate-400 mt-1">Instant 12-Digit UTR Verification</p>
              </>
            )}
            {currentStep === 5 && (
              <>
                <CheckCircle size={48} className="text-emerald-400 mb-2 animate-bounce" />
                <p className="text-xs font-mono text-emerald-300">Pass Verified & Issued</p>
                <p className="text-[10px] text-slate-400 mt-1">Download PDF & QR Entry Badge</p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
