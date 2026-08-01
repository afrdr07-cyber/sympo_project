import { motion } from 'framer-motion';

const galleryItems = [
  { label: 'Panel discussions', accent: 'bg-gradient-to-br from-sky-400/20 to-blue-500/10' },
  { label: 'Award ceremonies', accent: 'bg-gradient-to-br from-emerald-400/20 to-teal-500/10' },
  { label: 'Live coding', accent: 'bg-gradient-to-br from-fuchsia-400/20 to-violet-500/10' },
];

export default function GalleryPreview() {
  return (
    <div className="grid gap-5 sm:grid-cols-3">
      {galleryItems.map((item) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className={`group relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white/90 p-6 shadow-soft dark:border-slate-800 dark:bg-slate-950 ${item.accent}`}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.15),_transparent_35%)]" />
          <div className="relative space-y-4">
            <div className="h-40 rounded-[1.75rem] bg-slate-100 shadow-inner dark:bg-slate-900" />
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{item.label}</h3>
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">A premium gallery preview of symposium experiences and event highlights.</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
