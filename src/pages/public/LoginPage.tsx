import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '../../components/ui/button';
import Input from '../../components/ui/input';
import SectionTitle from '../../components/ui/section-title';
import { describeAuthError, getRoleHomePath, signInWithEmail, signInWithGoogle, sendResetPasswordEmail } from '../../lib/auth';
import { useAuthContext } from '../../lib/AuthProvider';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must contain at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading } = useAuthContext();
  const [authError, setAuthError] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'reset-sent'>('idle');
  const [forgotMode, setForgotMode] = useState(false);

  const from = (location.state as { from?: Location })?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
    },
  });

  useEffect(() => {
    if (!loading && user) {
      const targetPath = from && from !== '/login' && from !== '/register' ? from : getRoleHomePath(user.role);
      navigate(targetPath, { replace: true });
    }
  }, [loading, user, from, navigate]);

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError('');
    setStatus('submitting');
    try {
      await signInWithEmail(values.email, values.password, values.rememberMe ?? true);
    } catch (error) {
      setAuthError(describeAuthError(error));
    } finally {
      setStatus('idle');
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setStatus('submitting');

    try {
      await signInWithGoogle(true);
    } catch (error) {
      setAuthError(describeAuthError(error));
    } finally {
      setStatus('idle');
    }
  };

  const handleResetPassword = async () => {
    const email = watch('email');
    if (!email || errors.email) {
      setAuthError('Please enter a valid email address before requesting password reset.');
      return;
    }

    setStatus('submitting');
    setAuthError('');

    try {
      await sendResetPasswordEmail(email);
      setStatus('reset-sent');
    } catch (error) {
      setAuthError(describeAuthError(error));
    } finally {
      setStatus('idle');
    }
  };

  return (
    <section className="mx-auto max-w-2xl space-y-10 py-12">
      <SectionTitle title="Sign in" subtitle="Secure access for participants, organizers, and coordinators." />
      <div className="rounded-[2rem] border border-slate-200 bg-white p-10 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <div className="space-y-6">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="inline-flex w-full items-center justify-center gap-3 rounded-3xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            Continue with Google
          </button>
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            Or continue with email
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Input label="Email" type="email" error={errors.email?.message} {...register('email')} required />
          {!forgotMode && <Input label="Password" type="password" error={errors.password?.message} {...register('password')} required />}
          {!forgotMode ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500" {...register('rememberMe')} />
                Remember me
              </label>
              <button type="button" onClick={() => setForgotMode(true)} className="text-sm font-semibold text-sky-600 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300">
                Forgot password?
              </button>
            </div>
          ) : null}

          {authError ? <p className="text-sm text-rose-600">{authError}</p> : null}
          {status === 'reset-sent' ? <p className="text-sm text-emerald-700 dark:text-emerald-300">Password reset link sent to your email.</p> : null}

          {forgotMode ? (
            <div className="space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-400">Enter your email address to receive instructions to reset your password.</p>
              <Button type="button" onClick={handleResetPassword} disabled={status === 'submitting'}>
                {status === 'submitting' ? 'Sending reset link…' : 'Send reset link'}
              </Button>
              <button type="button" onClick={() => setForgotMode(false)} className="text-sm font-semibold text-slate-700 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white">
                Back to sign in
              </button>
            </div>
          ) : (
            <Button type="submit" disabled={status === 'submitting'}>
              {status === 'submitting' ? 'Signing in…' : 'Continue'}
            </Button>
          )}
        </form>

        <p className="mt-6 text-sm text-slate-600 dark:text-slate-400">
          New user? <Link to="/register" className="font-semibold text-sky-600 hover:text-sky-700">Create an account</Link>
        </p>
      </div>
    </section>
  );
}
