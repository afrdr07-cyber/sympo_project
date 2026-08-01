import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/button';
import Input from '../../components/ui/input';
import SectionTitle from '../../components/ui/section-title';
import { sendResetPasswordEmail } from '../../lib/auth';
import { KeyRound, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { soundEngine } from '../../lib/soundEngine';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    soundEngine.playClick();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      await sendResetPasswordEmail(email);
      soundEngine.playSuccess();
      setSuccessMsg(`Password reset link sent to ${email}. Please check your inbox.`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to send password reset email.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 text-white shadow-lg shadow-sky-500/30">
            <KeyRound size={28} />
          </div>
          <SectionTitle
            title="Reset Password"
            subtitle="Enter your registered email address to receive a password reset link."
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-[2.2rem] border border-white/60 bg-white/70 p-8 backdrop-blur-2xl shadow-glass dark:border-white/15 dark:bg-slate-900/80">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs font-semibold text-rose-500">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs font-semibold text-emerald-500">
              <CheckCircle2 size={16} />
              <span>{successMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
              Email Address
            </label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@institution.edu"
              className="w-full"
            />
          </div>

          <Button variant="primary" type="submit" disabled={loading} className="w-full py-3 text-sm font-bold shadow-lg shadow-sky-500/30">
            {loading ? 'Sending Link...' : 'Send Reset Link'}
          </Button>

          <div className="pt-4 text-center">
            <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-500 hover:text-sky-600">
              <ArrowLeft size={14} />
              <span>Back to Login</span>
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
