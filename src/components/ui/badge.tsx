import { clsx } from 'clsx';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger';
}

export default function Badge({ children, variant = 'default' }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur-md border transition-all duration-200',
        variant === 'default' &&
          'border-slate-300/60 bg-slate-100/70 text-slate-700 dark:border-white/10 dark:bg-slate-800/60 dark:text-slate-200',
        variant === 'success' &&
          'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/15 dark:text-emerald-300',
        variant === 'warning' &&
          'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-300',
        variant === 'danger' &&
          'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:border-rose-400/30 dark:bg-rose-400/15 dark:text-rose-300',
      )}
    >
      <span
        className={clsx(
          'h-1.5 w-1.5 rounded-full animate-pulse',
          variant === 'default' && 'bg-slate-400 dark:bg-slate-300',
          variant === 'success' && 'bg-emerald-500 shadow-sm shadow-emerald-500/50',
          variant === 'warning' && 'bg-amber-500 shadow-sm shadow-amber-500/50',
          variant === 'danger' && 'bg-rose-500 shadow-sm shadow-rose-500/50',
        )}
      />
      {children}
    </span>
  );
}

