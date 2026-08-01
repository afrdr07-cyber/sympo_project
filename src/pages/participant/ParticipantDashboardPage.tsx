import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SectionTitle from '../../components/ui/section-title';
import Card from '../../components/ui/card';
import Button from '../../components/ui/button';
import Badge from '../../components/ui/badge';
import { useAuthContext } from '../../lib/AuthProvider';
import { getEventById, loadRegistrationForUser } from '../../lib/registration';
import type { RegistrationRecord } from '../../lib/types';

export default function ParticipantDashboardPage() {
  const { user, loading } = useAuthContext();
  const [registration, setRegistration] = useState<RegistrationRecord | null>(null);

  useEffect(() => {
    if (!user) return;

    const fetchRegistration = async () => {
      const registrationData = await loadRegistrationForUser(user.uid);
      setRegistration(registrationData);
    };

    fetchRegistration().catch(() => {
      setRegistration(null);
    });
  }, [user]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="rounded-2xl border border-white/60 bg-white/60 px-6 py-4 backdrop-blur-xl shadow-glass dark:border-white/10 dark:bg-slate-900/60 font-semibold text-slate-700 dark:text-slate-200">
          Loading glass dashboard...
        </div>
      </div>
    );
  }

  return (
    <section className="space-y-10 py-6">
      <SectionTitle title="Participant Dashboard" subtitle="Your personalized frosted hub for event registrations, QR pass, and live competitions." />

      <div className="grid gap-6 xl:grid-cols-3">
        <Card hoverEffect className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-sky-600 dark:text-sky-400">Profile</p>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{user?.displayName ?? 'Participant'}</h2>
          <p className="text-xs leading-6 text-slate-600 dark:text-slate-300">
            Email: <span className="font-semibold text-slate-900 dark:text-white">{user?.email}</span>
          </p>
          <div className="pt-2">
            <Badge variant="success">Active Member</Badge>
          </div>
        </Card>

        <Card hoverEffect className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-purple-500 animate-pulse" />
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-purple-600 dark:text-purple-400">Registration Status</p>
          </div>
          <div className="space-y-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <div className="flex justify-between border-b border-white/40 pb-2 dark:border-white/5">
              <span className="text-slate-500 dark:text-slate-400">Events Enrolled:</span>
              <span className="font-bold text-sky-600 dark:text-sky-400">{registration?.selectedEventIds.length ?? 0}</span>
            </div>
            <div className="flex justify-between border-b border-white/40 pb-2 dark:border-white/5">
              <span className="text-slate-500 dark:text-slate-400">Payment Status:</span>
              <Badge variant={registration?.paymentStatus === 'verified' ? 'success' : registration?.paymentStatus === 'rejected' ? 'danger' : 'warning'}>
                {registration?.paymentStatus ?? 'Pending'}
              </Badge>
            </div>
            <div className="flex justify-between pt-1">
              <span className="text-slate-500 dark:text-slate-400">Account Pass:</span>
              <span className="text-emerald-600 dark:text-emerald-400">Verified</span>
            </div>
          </div>
        </Card>

        <Card hoverEffect className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-sky-600 dark:text-sky-400">Quick Actions</p>
          <div className="flex flex-col gap-2 pt-2">
            <Link to="/dashboard/events">
              <Button variant="glass" className="w-full text-xs">My Registered Events</Button>
            </Link>
            <Link to="/dashboard/payment">
              <Button variant="glass" className="w-full text-xs">Upload UPI Payment Proof</Button>
            </Link>
            <Link to="/dashboard/register">
              <Button variant="primary" className="w-full text-xs">Manage Registration</Button>
            </Link>
          </div>
        </Card>
      </div>

      {registration ? (
        <div className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-3xl border border-white/60 bg-white/70 p-6 backdrop-blur-2xl shadow-glass dark:border-white/10 dark:bg-slate-900/70">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-sky-600 dark:text-sky-400">Enrolled Tracks</p>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                You are registered for {registration.selectedEventIds.length} event{registration.selectedEventIds.length === 1 ? '' : 's'}
              </h2>
            </div>
            <Badge variant={registration.paymentStatus === 'verified' ? 'success' : registration.paymentStatus === 'rejected' ? 'danger' : 'warning'}>
              {registration.paymentStatus}
            </Badge>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {registration.selectedEventIds.map((eventId) => {
              const event = getEventById(eventId);
              return (
                <Card key={eventId} hoverEffect className="space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-base font-bold text-slate-900 dark:text-white">{event?.title ?? eventId}</p>
                      {event ? <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{event.startsAt} • {event.location}</p> : null}
                    </div>
                    <Badge variant="default">{event?.category ?? 'event'}</Badge>
                  </div>
                  <p className="text-xs leading-6 text-slate-600 dark:text-slate-300">{event?.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      ) : (
        <Card hoverEffect className="space-y-4 p-8 text-center sm:text-left">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-sky-600 dark:text-sky-400">Get Started</p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Reserve your symposium events now</h2>
          <p className="max-w-2xl text-xs leading-6 text-slate-600 dark:text-slate-300">
            Create a registration to unlock your personalized event list, QR pass, and live coding competition entry.
          </p>
          <div className="pt-2">
            <Link to="/dashboard/register">
              <Button variant="primary">Register For Events</Button>
            </Link>
          </div>
        </Card>
      )}
    </section>
  );
}

