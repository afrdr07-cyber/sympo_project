interface ToastProps {
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'error';
}

export default function Toast({ title, description, variant = 'default' }: ToastProps) {
  const variantClasses = {
    default: 'bg-white text-slate-900 border-slate-200 dark:bg-slate-950 dark:text-slate-100 dark:border-slate-800',
    success: 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-700',
    error: 'bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-950 dark:text-rose-200 dark:border-rose-700',
  };

  return (
    <div className={`rounded-3xl border p-4 shadow-soft ${variantClasses[variant]}`}>
      <p className="font-semibold">{title}</p>
      {description ? <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{description}</p> : null}
    </div>
  );
}
