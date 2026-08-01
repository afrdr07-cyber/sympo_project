import { clsx } from 'clsx';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export default function Textarea({ label, error, className, ...props }: TextareaProps) {
  return (
    <label className="block space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
      {label && <span>{label}</span>}
      <textarea
        className={clsx(
          'min-h-[120px] w-full rounded-2xl border border-white/60 bg-white/50 px-4 py-3 text-sm text-slate-900 backdrop-blur-md shadow-sm transition-all duration-200 placeholder:text-slate-400 focus:border-sky-400 focus:bg-white/85 focus:outline-none focus:ring-4 focus:ring-sky-500/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400 dark:focus:bg-slate-900/85 dark:focus:ring-sky-400/25',
          className,
        )}
        {...props}
      />
      {error ? <p className="text-xs text-rose-500 font-medium">{error}</p> : null}
    </label>
  );
}

