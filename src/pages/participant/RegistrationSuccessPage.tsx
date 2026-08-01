import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/button';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import QRCodePreview from '../../components/QRCodePreview';
import { useAuthContext } from '../../lib/AuthProvider';
import { getEventById, loadRegistrationForUser } from '../../lib/registration';
import type { RegistrationRecord } from '../../lib/types';

export default function RegistrationSuccessPage() {
  const { user, loading } = useAuthContext();
  const [registration, setRegistration] = useState<RegistrationRecord | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;

    const loadRegistration = async () => {
      const saved = await loadRegistrationForUser(user.uid);
      if (!saved) {
        setError('No registration was found. Please complete your registration first.');
        return;
      }
      setRegistration(saved);
    };

    loadRegistration().catch(() => setError('Unable to load registration details.'));
  }, [user]);

  if (loading) {
    return <div className="flex min-h-[60vh] items-center justify-center">Loading registration details…</div>;
  }

  if (error) {
    return (
      <section className="mx-auto max-w-3xl py-10">
        <Card className="space-y-6 p-8">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Registration status unavailable</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{error}</p>
          <Link to="/dashboard/register">
            <Button>Go to registration</Button>
          </Link>
        </Card>
      </section>
    );
  }

  if (!registration) {
    return null;
  }

  return (
    <section className="space-y-10 py-10">
      <SectionTitle title="Registration confirmed" subtitle="Your event registration has been saved and your QR pass is ready." />
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="space-y-6 p-8">
          <div className="space-y-4">
            <p className="text-sm uppercase tracking-[0.24em] text-sky-600">Success</p>
            <h1 className="text-3xl font-semibold text-slate-900 dark:text-white">Registration completed</h1>
            <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
              Your registration ID is <span className="font-semibold text-slate-900 dark:text-white">{registration.registrationId}</span>. Keep it safe and use the QR pass for event check-in.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-600">Registration status</p>
              <p className="text-sm text-slate-900 dark:text-white">{registration.status}</p>
            </div>
            <div className="space-y-2 rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-600">Payment status</p>
              <p className="text-sm text-slate-900 dark:text-white">{registration.paymentStatus}</p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Registered events</h2>
            <div className="space-y-3">
              {registration.selectedEventIds.map((eventId) => {
                const event = getEventById(eventId);
                return (
                  <div key={eventId} className="rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
                    <p className="font-semibold text-slate-900 dark:text-white">{event?.title ?? eventId}</p>
                    {event ? <p className="text-sm text-slate-600 dark:text-slate-400">{event.location} • {event.startsAt}</p> : null}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Emergency contact</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{registration.emergencyContact}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to="/dashboard/events">
              <Button variant="secondary">View registered events</Button>
            </Link>
            <Link to="/dashboard/payment">
              <Button variant="secondary">Submit payment</Button>
            </Link>
            <Link to="/dashboard">
              <Button>Go to dashboard</Button>
            </Link>
          </div>
        </Card>

        <Card className="flex flex-col items-center justify-between gap-6 p-8 text-center">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-sky-600">QR pass</p>
            <QRCodePreview value={registration.registrationId} size={180} />
          </div>
          <div className="space-y-2 text-left">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Show this QR code on arrival</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">The QR code validates your registration and speeds up check-in.</p>
          </div>
        </Card>
      </div>
    </section>
  );
}
