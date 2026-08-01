import { Suspense, lazy, useState } from 'react';
import { BookOpen, Code2, Zap, Gamepad, Clock3, Camera, Sparkles } from 'lucide-react';
import LandingHero from '../../components/landing/LandingHero';
import EventCard from '../../components/landing/EventCard';
import TimelineSection from '../../components/landing/TimelineSection';
import RegistrationProcess from '../../components/landing/RegistrationProcess';
import SponsorsSection from '../../components/landing/SponsorsSection';
import FAQSection from '../../components/landing/FAQSection';
import ContactSection from '../../components/landing/ContactSection';
import SectionTitle from '../../components/ui/section-title';
import LivingBackground from '../../components/landing/LivingBackground';
import RocketScrollStory from '../../components/landing/RocketScrollStory';
import AIOrbWidget from '../../components/landing/AIOrbWidget';
import QRScannerShowcase from '../../components/landing/QRScannerShowcase';
import CertificateShowcase from '../../components/landing/CertificateShowcase';
import LiveLeaderboard from '../../components/landing/LiveLeaderboard';
import AIMatchmaking from '../../components/landing/AIMatchmaking';
import CampusMap from '../../components/landing/CampusMap';
import LiveStats from '../../components/landing/LiveStats';
import TechStackShowcase from '../../components/landing/TechStackShowcase';
import EasterEggManager from '../../components/landing/EasterEggManager';

const GalleryPreview = lazy(() => import('../../components/landing/GalleryPreview'));

const technicalEvents = [
  {
    title: 'Paper Presentation',
    description: 'Share innovative research, design systems, or AI-powered applications with judges and peers.',
    prize: '₹25,000 Cash Pool',
    teamSize: '1-3 Members',
    icon: BookOpen,
    category: 'Research & AI',
  },
  {
    title: 'Reverse Coding',
    description: 'Solve algorithmic puzzles by converting inputs/outputs into working source code fast and accurately.',
    prize: '₹30,000 Cash Pool',
    teamSize: '1-2 Members',
    icon: Code2,
    category: 'Algorithms',
  },
  {
    title: 'Technical Quiz',
    description: 'Compete in a live high-speed quiz that tests programming, cloud systems, and GenAI knowledge.',
    prize: '₹15,000 Cash Pool',
    teamSize: 'Individual',
    icon: Zap,
    category: 'Knowledge',
  },
];

const nonTechnicalEvents = [
  {
    title: 'E-Sports Arena',
    description: 'A competitive gaming track featuring team-based Valorant and FIFA strategy challenges.',
    prize: '₹35,000 Cash Pool',
    teamSize: '3-5 Members',
    icon: Gamepad,
    category: 'Gaming',
  },
  {
    title: 'Memory Master Challenge',
    description: 'Train focus and recall speed through curated brain games and speed mental drills.',
    prize: '₹10,000 Cash Pool',
    teamSize: 'Individual',
    icon: Clock3,
    category: 'Mind Games',
  },
  {
    title: 'Photography Showcase',
    description: 'Capture visual storytelling with a themed photography showcase and portfolio judging.',
    prize: '₹12,000 Cash Pool',
    teamSize: 'Individual',
    icon: Camera,
    category: 'Creative Arts',
  },
];

export default function LandingPage() {
  const [matrixMode, setMatrixMode] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Technical' | 'Non-Technical'>('All');

  return (
    <div className="relative min-h-screen">
      {/* 1. Living Background Canvas */}
      <LivingBackground matrixMode={matrixMode} />

      {/* 2. Rocket Launch Viewport Scroll Story */}
      <RocketScrollStory onRocketClick={() => alert('🚀 Rocket launched fireworks! Space stage complete!')} />

      {/* 3. Easter Egg Detector (Konami Code & Cyber HUD) */}
      <EasterEggManager onMatrixModeChange={setMatrixMode} />

      <main className="relative z-10 space-y-20 overflow-hidden px-4 py-8 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        
        {/* 4. Hero Section Control Room */}
        <section id="home">
          <LandingHero />
        </section>

        {/* 5. Live Statistics Animated Counters */}
        <LiveStats />

        {/* 6. Netflix-Style Event Explorer */}
        <section id="events" className="space-y-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <SectionTitle
              title="Netflix-Style Event Explorer"
              subtitle="Browse 18+ high-impact competitions designed for coders, designers, gamers, and researchers."
            />

            {/* Category Filter Tabs */}
            <div className="flex gap-2 rounded-full border border-white/60 bg-white/60 p-1.5 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/60">
              {(['All', 'Technical', 'Non-Technical'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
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

          {(selectedCategory === 'All' || selectedCategory === 'Technical') && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky-500">
                <Sparkles size={14} />
                Technical & Coding Tracks
              </div>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {technicalEvents.map((event) => (
                  <EventCard
                    key={event.title}
                    title={event.title}
                    description={event.description}
                    prize={event.prize}
                    teamSize={event.teamSize}
                    icon={event.icon}
                    category={event.category}
                  />
                ))}
              </div>
            </div>
          )}

          {(selectedCategory === 'All' || selectedCategory === 'Non-Technical') && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-purple-500">
                <Sparkles size={14} />
                Non-Technical & Gaming Tracks
              </div>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {nonTechnicalEvents.map((event) => (
                  <EventCard
                    key={event.title}
                    title={event.title}
                    description={event.description}
                    prize={event.prize}
                    teamSize={event.teamSize}
                    icon={event.icon}
                    category={event.category}
                  />
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 7. Railway Station Timeline Schedule */}
        <TimelineSection />

        {/* 8. Multi-Step Registration Journey Simulator */}
        <RegistrationProcess />

        {/* 9. Laser QR Check-In Scanner Showcase */}
        <QRScannerShowcase />

        {/* 10. Dramatic 3D Certificate Generator Showcase */}
        <CertificateShowcase />

        {/* 11. Live Leaderboard & Standings */}
        <LiveLeaderboard />

        {/* 12. AI Matchmaking - People You Should Meet */}
        <AIMatchmaking />

        {/* 13. Interactive Campus Blueprint Navigation Map */}
        <CampusMap />

        {/* 14. Engineering Tech Stack Showcase */}
        <TechStackShowcase />

        {/* 15. Industry Sponsors & Partners */}
        <SponsorsSection />

        {/* 16. Gallery Preview */}
        <section id="gallery" className="space-y-10">
          <div className="mx-auto max-w-4xl text-center">
            <SectionTitle
              title="Gallery & Visual Showcase"
              subtitle="Immersive visual snapshot of past symposium competitions, workshops, and awards."
            />
          </div>
          <Suspense fallback={<div className="grid gap-4 sm:grid-cols-3">{Array.from({ length: 3 }).map((_, index) => <div key={index} className="h-48 rounded-[2rem] bg-slate-200 dark:bg-slate-800" />)}</div>}>
            <GalleryPreview />
          </Suspense>
        </section>

        {/* 17. FAQ & Contact */}
        <FAQSection />
        <ContactSection />
      </main>

      {/* 18. Floating Glowing AI Orb Assistant */}
      <AIOrbWidget />
    </div>
  );
}
