import { Slot } from '@radix-ui/react-slot';
import { clsx } from 'clsx';
import { ReactNode } from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'glass';
  asChild?: boolean;
  children: ReactNode;
}

function Button({ variant = 'primary', asChild, className, children, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      className={clsx(
        'group relative inline-flex items-center justify-center overflow-hidden rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-300 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400',
        variant === 'primary' &&
          'bg-gradient-to-r from-sky-500 via-blue-600 to-cyan-500 text-white shadow-lg shadow-sky-500/25 border border-sky-400/40 hover:shadow-sky-500/40 hover:brightness-110 before:absolute before:inset-0 before:bg-white/20 before:opacity-0 hover:before:opacity-100 before:transition-opacity',
        variant === 'secondary' &&
          'border border-slate-200/80 bg-white/80 text-slate-900 backdrop-blur-md shadow-sm hover:bg-slate-100 dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:bg-slate-700/90',
        variant === 'glass' &&
          'border border-white/50 bg-white/40 text-slate-900 backdrop-blur-xl shadow-glass hover:bg-white/60 hover:shadow-glass-hover dark:border-white/15 dark:bg-slate-900/50 dark:text-white dark:hover:bg-slate-900/70',
        variant === 'ghost' &&
          'bg-transparent text-slate-700 hover:bg-slate-100/60 dark:text-slate-200 dark:hover:bg-slate-800/60',
        className,
      )}
      {...props}
    >
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </Comp>
  );
}

export default Button;

