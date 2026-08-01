import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/button';
import SectionTitle from '../../components/ui/section-title';
import { auth } from '../../lib/firebase';
import { resendVerificationEmail } from '../../lib/auth';
import { MailCheck, ArrowRight, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { soundEngine } from '../../lib/soundEngine';

export default function VerifyEmailPage() {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const handleResend = async () => {
    if (!auth.currentUser) {
      setError('Please log in first to resend email verification.');
      return;
    }
    soundEngine.playClick();
    setLoading(true);
    setMsg('');
    setError('');

    try {
      await resendVerificationEmail(auth.currentUser);
      soundEngine.playSuccess();
      setMsg('Verification email sent! Check your spam or inbox folder.');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not resend verification email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-sky-500 to-purple-600 text-white shadow-xl shadow-sky-500/30">
          <MailCheck size={32} />
        </div>

        <SectionTitle
          title="Verify Your Email"
          subtitle="A verification link was sent to your email address during account registration."
        />

        <div className="rounded-[2.2rem] border border-white/60 bg-white/70 p-8 backdrop-blur-2xl shadow-glass dark:border-white/15 dark:bg-slate-900/80 space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Please verify your email address to unlock full access to coding contests, quizzes, instant certificates, and attendance QR passes.
          </p>

          {msg && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs font-semibold text-emerald-500">
              <CheckCircle2 size={16} />
              <span>{msg}</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs font-semibold text-rose-500">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-2 space-y-3">
            <Button
              variant="glass"
              onClick={handleResend}
              disabled={loading}
              className="w-full py-3 text-xs flex items-center justify-center gap-2"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              <span>{loading ? 'Resending Email...' : 'Resend Verification Email'}</span>
            </Button>

            <Link to="/dashboard" onClick={() => soundEngine.playClick()}>
              <Button variant="primary" className="w-full py-3 text-xs flex items-center justify-center gap-2 shadow-lg shadow-sky-500/30">
                <span>Continue to Dashboard</span>
                <ArrowRight size={14} />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
