import { clsx } from 'clsx';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
}

export default function Card({ children, className, hoverEffect = false }: CardProps) {
  return (
    <div
      className={clsx(
        'relative overflow-hidden rounded-3xl border border-white/60 bg-white/70 p-6 backdrop-blur-xl shadow-glass transition-all duration-300 dark:border-white/10 dark:bg-slate-900/70 dark:shadow-glass-dark',
        'before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-white/80 before:to-transparent dark:before:via-white/20',
        hoverEffect && 'hover:-translate-y-1 hover:border-sky-400/40 hover:shadow-glass-hover dark:hover:border-sky-400/30',
        className
      )}
    >
      {children}
    </div>
  );
}

