import { useState } from 'react';
import SectionTitle from '../ui/section-title';
import { MapPin, Navigation, Building2 } from 'lucide-react';
import { soundEngine } from '../../lib/soundEngine';

const venues = [
  { id: 'auditorium', name: 'Main Auditorium', track: 'Keynotes & Award Ceremony', capacity: '800 Seats', coords: { top: '25%', left: '30%' } },
  { id: 'lab1', name: 'AI Coding Hub 1', track: 'Reverse Coding & Hackathon', capacity: '150 Stations', coords: { top: '45%', left: '60%' } },
  { id: 'arena', name: 'E-Sports Arena 3', track: 'Gaming Tournament Finals', capacity: '300 Attendees', coords: { top: '70%', left: '35%' } },
  { id: 'dining', name: 'Central Food Court', track: 'Tech Lunch & Networking', capacity: '500 Capacity', coords: { top: '35%', left: '75%' } },
];

export default function CampusMap() {
  const [selectedVenue, setSelectedVenue] = useState(venues[0]);

  const handleVenueClick = (venue: typeof venues[0]) => {
    soundEngine.playClick();
    setSelectedVenue(venue);
  };

  return (
    <section className="space-y-8 py-12">
      <SectionTitle
        title="Interactive Live Campus Blueprint"
        subtitle="Navigate venue locations, lab hubs, auditorium halls, and dining courts in real-time."
      />

      <div className="rounded-[2.5rem] border border-white/60 bg-white/70 p-6 sm:p-8 backdrop-blur-2xl shadow-glass dark:border-white/15 dark:bg-slate-900/80 dark:shadow-glass-dark">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] items-center">
          
          {/* Blueprint Interactive Canvas / SVG Map container */}
          <div className="relative h-80 rounded-3xl border border-sky-400/40 bg-slate-950 p-6 overflow-hidden flex items-center justify-center shadow-inner">
            {/* Grid blueprint overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#38bdf810_1px,transparent_1px),linear-gradient(to_bottom,#38bdf810_1px,transparent_1px)] bg-[size:24px_24px]" />

            <div className="absolute top-4 left-4 flex items-center gap-1.5 text-[10px] font-mono font-bold text-sky-400 bg-slate-900/90 px-3 py-1 rounded-full border border-sky-400/30">
              <Navigation size={12} className="animate-spin" />
              CAMPUS GPS NAVIGATOR
            </div>

            {/* Interactive Pins */}
            {venues.map((v) => (
              <button
                key={v.id}
                onClick={() => handleVenueClick(v)}
                onMouseEnter={() => soundEngine.playHover()}
                style={{ top: v.coords.top, left: v.coords.left }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all shadow-lg z-20 ${
                  selectedVenue.id === v.id
                    ? 'bg-sky-400 text-slate-950 scale-110 shadow-sky-400/50 ring-4 ring-sky-400/30'
                    : 'bg-slate-900/90 text-sky-300 border border-sky-400/30 hover:scale-105'
                }`}
              >
                <MapPin size={14} className={selectedVenue.id === v.id ? 'animate-bounce' : ''} />
                <span>{v.name}</span>
              </button>
            ))}
          </div>

          {/* Venue Info Sidebar */}
          <div className="space-y-4 rounded-3xl border border-sky-400/30 bg-sky-500/5 p-6 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              <Building2 size={16} />
              Venue Detail Inspector
            </div>

            <h3 className="text-2xl font-black text-slate-900 dark:text-white">{selectedVenue.name}</h3>

            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <p><strong className="text-slate-900 dark:text-white">Active Track:</strong> {selectedVenue.track}</p>
              <p><strong className="text-slate-900 dark:text-white">Seating Capacity:</strong> {selectedVenue.capacity}</p>
              <p><strong className="text-slate-900 dark:text-white">Wayfinding:</strong> Ground Floor, Block A Main Corridor</p>
            </div>

            <div className="pt-2">
              <button
                onClick={() => alert(`Navigating to ${selectedVenue.name}...`)}
                className="w-full rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-bold py-2.5 text-xs shadow-md shadow-sky-500/30 transition"
              >
                Open Turn-by-Turn Campus Directions
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
