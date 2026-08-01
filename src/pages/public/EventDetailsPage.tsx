import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Button from '../../components/ui/button';
import SectionTitle from '../../components/ui/section-title';
import Badge from '../../components/ui/badge';
import { getEventByIdAsync } from '../../lib/registration';
import type { EventCard } from '../../lib/types';
import { Calendar, MapPin, Users, Trophy, Share2, CheckCircle2, ArrowRight } from 'lucide-react';
import { soundEngine } from '../../lib/soundEngine';

export default function EventDetailsPage() {
  const { eventId } = useParams();
  const [event, setEvent] = useState<EventCard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    if (eventId) {
      getEventByIdAsync(eventId).then((data) => {
        if (isMounted) {
          setEvent(data || null);
          setLoading(false);
        }
      });
    } else {
      setLoading(false);
    }
    return () => {
      isMounted = false;
    };
  }, [eventId]);

  const handleShare = () => {
    soundEngine.playClick();
    if (navigator.share) {
      navigator.share({ title: event?.title, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Event link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-16 px-4">
        <div className="h-96 rounded-[2.5rem] bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-5xl mx-auto py-16 px-4 text-center">
        <h2 className="text-2xl font-bold">Event Not Found</h2>
        <p className="text-slate-500 mt-2">The event you are looking for does not exist or has been removed.</p>
        <Link to="/events" className="mt-6 inline-block">
          <Button variant="primary">Back to Event Catalog</Button>
        </Link>
      </div>
    );
  }

  return (
    <section className="space-y-10 py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <SectionTitle
        title={event.title}
        subtitle={`Official details, rules, registration requirements, and schedules for ${event.title}.`}
      />

      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] items-start">
        {/* Main Details Panel */}
        <div className="rounded-[2.5rem] border border-white/60 bg-white/70 p-8 backdrop-blur-2xl shadow-glass dark:border-white/15 dark:bg-slate-900/80 dark:shadow-glass-dark space-y-6">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-500">{event.category}</span>
            <Badge variant={event.registrationOpen !== false ? 'success' : 'default'}>
              {event.registrationOpen !== false ? 'Registration Open' : 'Closed'}
            </Badge>
          </div>

          <h1 className="text-3xl font-black text-slate-900 dark:text-white">{event.title}</h1>

          <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {event.description}
          </p>

          <div className="pt-4 space-y-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 size={18} className="text-sky-500" />
              Event Guidelines & Regulations
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
              <li>All participants must bring valid college ID and their generated symposium QR pass.</li>
              <li>Plagiarism or unethical conduct during coding/paper presentation tracks results in immediate disqualification.</li>
              <li>Judges&apos; decisions are final and binding across all technical & non-technical rounds.</li>
            </ul>
          </div>

          <div className="pt-6 flex flex-wrap gap-4 border-t border-white/20 dark:border-white/10">
            <Link to={`/dashboard/register?eventId=${event.id}`} onClick={() => soundEngine.playClick()}>
              <Button variant="primary" className="py-3 px-8 text-sm flex items-center gap-2 shadow-lg shadow-sky-500/30">
                <span>Register for Event</span>
                <ArrowRight size={16} />
              </Button>
            </Link>
            <Button variant="glass" onClick={handleShare} className="py-3 px-6 text-sm flex items-center gap-2">
              <Share2 size={16} />
              <span>Share Event</span>
            </Button>
          </div>
        </div>

        {/* Sidebar Specs Panel */}
        <aside className="space-y-6">
          <div className="rounded-[2.5rem] border border-white/60 bg-white/70 p-6 backdrop-blur-2xl shadow-glass dark:border-white/15 dark:bg-slate-900/80 dark:shadow-glass-dark space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-sky-500">Event Overview</h3>
            
            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-3 p-3 rounded-2xl border border-white/40 bg-white/50 dark:border-white/5 dark:bg-slate-950/50">
                <Calendar size={18} className="text-sky-500 shrink-0" />
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">Date & Time</p>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">{event.startsAt || '12 Aug 2026, 10:00 AM'}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-2xl border border-white/40 bg-white/50 dark:border-white/5 dark:bg-slate-950/50">
                <MapPin size={18} className="text-purple-500 shrink-0" />
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">Venue</p>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">{event.location || 'Main Auditorium'}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-2xl border border-white/40 bg-white/50 dark:border-white/5 dark:bg-slate-950/50">
                <Users size={18} className="text-emerald-500 shrink-0" />
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">Team Format</p>
                  <p className="font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                    {event.teamSize ? `${event.teamSize.min} - ${event.teamSize.max} Members` : 'Individual'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-2xl border border-white/40 bg-white/50 dark:border-white/5 dark:bg-slate-950/50">
                <Trophy size={18} className="text-amber-500 shrink-0" />
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400">Registration Fee</p>
                  <p className="font-bold text-amber-500 text-sm mt-0.5">₹{event.fee}</p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
