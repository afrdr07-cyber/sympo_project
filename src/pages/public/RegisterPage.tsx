import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '../../components/ui/button';
import Input from '../../components/ui/input';
import SectionTitle from '../../components/ui/section-title';
import { describeAuthError, getRoleHomePath, registerWithEmail, signInWithGoogle } from '../../lib/auth';
import { useAuthContext } from '../../lib/AuthProvider';

const registerSchema = z.object({
  displayName: z.string().min(2, 'Please enter your full name'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuthContext();
  const [serverError, setServerError] = useState('');
  const [status, setStatus] = useState<'idle' | 'creating' | 'created'>('idle');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      displayName: '',
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    if (!loading && user) {
      navigate(getRoleHomePath(user.role), { replace: true });
    }
  }, [loading, user, navigate]);

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError('');
    setStatus('creating');

    try {
      await registerWithEmail(values.displayName, values.email, values.password);
      setStatus('created');
    } catch (error) {
      setServerError(describeAuthError(error));
    } finally {
      setStatus('idle');
    }
  };

  const handleGoogleSignIn = async () => {
    setServerError('');
    setStatus('creating');

    try {
      await signInWithGoogle(true);
    } catch (error) {
      setServerError(describeAuthError(error));
    } finally {
      setStatus('idle');
    }
  };

  return (
    <section className="mx-auto max-w-2xl space-y-10 py-12">
      <SectionTitle title="Create account" subtitle="Register once and access the symposium dashboard instantly." />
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
            Or sign up with email
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Input label="Full name" error={errors.displayName?.message} {...register('displayName')} required />
          <Input label="Email" type="email" error={errors.email?.message} {...register('email')} required />
          <Input label="Password" type="password" error={errors.password?.message} {...register('password')} required />

          {serverError ? <p className="text-sm text-rose-600">{serverError}</p> : null}
          {status === 'created' ? <p className="text-sm text-emerald-700 dark:text-emerald-300">Your account is ready. Redirecting to dashboard…</p> : null}

          <Button type="submit" disabled={status === 'creating'}>
            {status === 'creating' ? 'Creating account…' : 'Create account'}
          </Button>
        </form>

        <p className="mt-6 text-sm text-slate-600 dark:text-slate-400">
          Already registered? <Link to="/login" className="font-semibold text-sky-600 hover:text-sky-700">Login instead</Link>
        </p>
      </div>
    </section>
  );
}
