import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/button';
import Badge from '../../components/ui/badge';
import SectionTitle from '../../components/ui/section-title';
import { loadAllEvents } from '../../lib/registration';
import type { EventCard } from '../../lib/types';
import { Calendar, Users, Trophy } from 'lucide-react';
import { soundEngine } from '../../lib/soundEngine';

export default function EventsPage() {
  const [events, setEvents] = useState<EventCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    let isMounted = true;
    loadAllEvents().then((data) => {
      if (isMounted) {
        setEvents(data);
        setLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const categories = ['all', ...Array.from(new Set(events.map((e) => e.category)))];

  const filteredEvents = selectedCategory === 'all' ? events : events.filter((e) => e.category === selectedCategory);

  return (
    <section className="space-y-10 py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <SectionTitle
          title="Official Event Catalog"
          subtitle="Explore live technical competitions, paper showcases, hackathons, quizzes, and creative events."
        />

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2 rounded-full border border-white/60 bg-white/60 p-1.5 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/60">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                soundEngine.playClick();
                setSelectedCategory(cat);
              }}
              onMouseEnter={() => soundEngine.playHover()}
              className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                selectedCategory === cat
                  ? 'bg-sky-500 text-white shadow-md shadow-sky-500/30'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 rounded-[2rem] bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />
          ))}
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="rounded-[2.5rem] border border-white/60 bg-white/50 p-12 text-center text-slate-500 backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/50">
          No events found in this category.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event) => (
            <article
              key={event.id}
              onMouseEnter={() => soundEngine.playHover()}
              className="group relative flex flex-col justify-between overflow-hidden rounded-[2.2rem] border border-white/60 bg-white/70 p-6 backdrop-blur-xl shadow-glass transition-all duration-300 hover:-translate-y-1.5 hover:border-sky-400/50 hover:shadow-2xl dark:border-white/10 dark:bg-slate-900/80 dark:shadow-glass-dark"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-sky-500">{event.category}</span>
                  <Badge variant={event.registrationOpen !== false ? 'success' : 'default'}>
                    {event.registrationOpen !== false ? 'Registration Open' : 'Closed'}
                  </Badge>
                </div>

                <h3 className="mt-4 text-xl font-extrabold text-slate-900 dark:text-white group-hover:text-sky-500 transition-colors">
                  {event.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
                  {event.description}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-1.5 rounded-xl border border-white/40 bg-white/50 p-2.5 dark:border-white/5 dark:bg-slate-950/50">
                    <Calendar size={14} className="text-sky-500 shrink-0" />
                    <span className="truncate">{event.startsAt || 'TBA'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 rounded-xl border border-white/40 bg-white/50 p-2.5 dark:border-white/5 dark:bg-slate-950/50">
                    <Trophy size={14} className="text-amber-500 shrink-0" />
                    <span>Fee: ₹{event.fee}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/20 dark:border-white/5 flex items-center justify-between">
                <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
                  <Users size={12} />
                  Cap: {event.capacity || 'Unlimited'}
                </span>
                <Link to={`/events/${event.id}`} onClick={() => soundEngine.playClick()}>
                  <Button variant="primary" className="text-xs py-2 px-5 shadow-md shadow-sky-500/20">
                    View Details
                  </Button>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
