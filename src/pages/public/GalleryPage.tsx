import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Share2, X, ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '../../components/ui/button';
import SectionTitle from '../../components/ui/section-title';
import { soundEngine } from '../../lib/soundEngine';

interface GalleryItem {
  id: string;
  title: string;
  category: 'technical' | 'cultural' | 'keynote' | 'workshops';
  imageUrl: string;
  description: string;
  date: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g1',
    title: 'Hackathon Grand Final',
    category: 'technical',
    imageUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
    description: 'Participants coding overnight during the 24-hour national hackathon challenge.',
    date: '2026-03-15',
  },
  {
    id: 'g2',
    title: 'Keynote Address by AI Researchers',
    category: 'keynote',
    imageUrl: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1200&q=80',
    description: 'Inspiring keynote talk on next-generation agentic AI and multi-modal models.',
    date: '2026-03-15',
  },
  {
    id: 'g3',
    title: 'RoboWars Arena Showdown',
    category: 'technical',
    imageUrl: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80',
    description: 'Custom combat robots competing in the high-voltage arena.',
    date: '2026-03-16',
  },
  {
    id: 'g4',
    title: 'Cultural Evening & Live Concert',
    category: 'cultural',
    imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    description: 'Vibrant musical performances and student dance shows celebrating symposium success.',
    date: '2026-03-16',
  },
  {
    id: 'g5',
    title: 'Hands-on Quantum Computing Workshop',
    category: 'workshops',
    imageUrl: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80',
    description: 'Interactive session exploring qubit simulation and quantum circuits.',
    date: '2026-03-15',
  },
  {
    id: 'g6',
    title: 'Valedictory & Prize Distribution',
    category: 'cultural',
    imageUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
    description: 'Honoring top tournament winners with cash prizes and digital certificates.',
    date: '2026-03-16',
  },
];

export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredItems = activeCategory === 'all'
    ? GALLERY_ITEMS
    : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  const handleOpenLightbox = (index: number) => {
    soundEngine.playClick();
    setSelectedIndex(index);
  };

  const handlePrev = () => {
    if (selectedIndex === null) return;
    soundEngine.playClick();
    setSelectedIndex(selectedIndex === 0 ? filteredItems.length - 1 : selectedIndex - 1);
  };

  const handleNext = () => {
    if (selectedIndex === null) return;
    soundEngine.playClick();
    setSelectedIndex(selectedIndex === filteredItems.length - 1 ? 0 : selectedIndex + 1);
  };

  const handleShare = (item: GalleryItem, e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.playClick();
    navigator.clipboard.writeText(window.location.origin + '/gallery#' + item.id);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownload = (item: GalleryItem, e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.playClick();
    const link = document.createElement('a');
    link.href = item.imageUrl;
    link.download = `${item.title.toLowerCase().replace(/\s+/g, '-')}.jpg`;
    link.target = '_blank';
    link.click();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 sm:px-6 lg:px-8">
      <SectionTitle
        title="Symposium Media Gallery"
        subtitle="Explore vibrant memories, keynote moments, hackathons, and cultural highlights from our flagship event."
      />

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/60 bg-white/60 p-2 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/80">
        {[
          { id: 'all', label: 'All Photos' },
          { id: 'technical', label: 'Technical & Coding' },
          { id: 'keynote', label: 'Keynotes & Talks' },
          { id: 'workshops', label: 'Workshops' },
          { id: 'cultural', label: 'Cultural & Awards' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              soundEngine.playClick();
              setActiveCategory(tab.id);
            }}
            className={`rounded-full px-5 py-2 text-xs font-bold transition-all ${
              activeCategory === tab.id
                ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md shadow-sky-500/25'
                : 'text-slate-600 hover:bg-white/80 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Image Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredItems.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            onClick={() => handleOpenLightbox(idx)}
            className="group relative cursor-pointer overflow-hidden rounded-[2.5rem] border border-white/60 bg-white/70 shadow-glass transition-all duration-300 hover:-translate-y-1 hover:shadow-sky-500/20 dark:border-white/15 dark:bg-slate-900/80"
          >
            <div className="relative aspect-video overflow-hidden">
              <img
                src={item.imageUrl}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              
              <div className="absolute top-3 right-3 flex items-center gap-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <button
                  onClick={(e) => handleShare(item, e)}
                  className="rounded-full bg-slate-900/80 p-2 text-white hover:bg-sky-500 transition"
                  title="Copy link"
                >
                  <Share2 size={14} />
                </button>
                <button
                  onClick={(e) => handleDownload(item, e)}
                  className="rounded-full bg-slate-900/80 p-2 text-white hover:bg-emerald-500 transition"
                  title="Download image"
                >
                  <Download size={14} />
                </button>
              </div>

              {copiedId === item.id && (
                <div className="absolute top-3 left-3 rounded-full bg-emerald-500 px-3 py-1 text-[10px] font-bold text-white shadow-md">
                  Link copied!
                </div>
              )}
            </div>

            <div className="p-5 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-sky-500">
                <span>{item.category}</span>
                <span className="text-slate-400">{item.date}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-sky-500 transition-colors">
                {item.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                {item.description}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedIndex !== null && filteredItems[selectedIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-xl"
            onClick={() => setSelectedIndex(null)}
          >
            <div
              className="relative max-w-4xl w-full rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedIndex(null)}
                className="absolute top-4 right-4 z-10 rounded-full bg-slate-800/80 p-2 text-white hover:bg-rose-500 transition"
              >
                <X size={20} />
              </button>

              <div className="relative aspect-video bg-black flex items-center justify-center">
                <img
                  src={filteredItems[selectedIndex].imageUrl}
                  alt={filteredItems[selectedIndex].title}
                  className="max-h-[70vh] w-full object-contain"
                />
                <button
                  onClick={handlePrev}
                  className="absolute left-4 rounded-full bg-slate-900/80 p-3 text-white hover:bg-sky-500 transition"
                >
                  <ChevronLeft size={24} />
                </button>
                <button
                  onClick={handleNext}
                  className="absolute right-4 rounded-full bg-slate-900/80 p-3 text-white hover:bg-sky-500 transition"
                >
                  <ChevronRight size={24} />
                </button>
              </div>

              <div className="p-6 flex items-center justify-between bg-slate-900 text-white">
                <div>
                  <h3 className="text-xl font-bold">{filteredItems[selectedIndex].title}</h3>
                  <p className="text-xs text-slate-400 mt-1">{filteredItems[selectedIndex].description}</p>
                </div>
                <Button
                  variant="primary"
                  onClick={(e) => handleDownload(filteredItems[selectedIndex], e)}
                  className="flex items-center gap-2 text-xs py-2.5 px-5"
                >
                  <Download size={16} />
                  <span>Download</span>
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
