import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SectionTitle from '../../components/ui/section-title';
import Card from '../../components/ui/card';
import Button from '../../components/ui/button';
import Badge from '../../components/ui/badge';
import { useAuthContext } from '../../lib/AuthProvider';
import { getEventById, loadRegistrationForUser } from '../../lib/registration';
import type { RegistrationRecord } from '../../lib/types';

export default function ParticipantEventsPage() {
  const { user, loading } = useAuthContext();
  const [registration, setRegistration] = useState<RegistrationRecord | null>(null);

  useEffect(() => {
    if (!user) return;

    const fetchRegistration = async () => {
      const saved = await loadRegistrationForUser(user.uid);
      setRegistration(saved);
    };

    fetchRegistration().catch(() => setRegistration(null));
  }, [user]);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading your events…</div>;
  }

  return (
    <section className="space-y-10 py-10">
      <SectionTitle title="My events" subtitle="Review your registered competitions and monitor payment status." />

      {registration ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {registration.selectedEventIds.map((eventId) => {
            const event = getEventById(eventId);
            return (
              <Card key={eventId} className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-lg font-semibold text-slate-900 dark:text-white">{event?.title ?? eventId}</p>
                    {event ? <p className="text-sm text-slate-600 dark:text-slate-400">{event.startsAt} • {event.location}</p> : null}
                  </div>
                  <Badge variant={registration.paymentStatus === 'verified' ? 'success' : registration.paymentStatus === 'rejected' ? 'danger' : 'default'}>{registration.paymentStatus}</Badge>
                </div>
                <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{event?.description}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-sm uppercase tracking-[0.24em] text-slate-600">Team size</p>
                    <p className="mt-2 text-sm text-slate-900 dark:text-white">{event?.teamSize ? `${event.teamSize.min}-${event.teamSize.max}` : 'Individual'}</p>
                  </div>
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-sm uppercase tracking-[0.24em] text-slate-600">Registration</p>
                    <p className="mt-2 text-sm text-slate-900 dark:text-white">{registration.status}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="space-y-6">
          <p className="text-sm uppercase tracking-[0.28em] text-sky-600">No event registrations</p>
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">You have not registered for any events yet.</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">Register now to secure your event participation and view the QR pass on your dashboard.</p>
          <Link to="/dashboard/register">
            <Button>Register for events</Button>
          </Link>
        </Card>
      )}
    </section>
  );
}
