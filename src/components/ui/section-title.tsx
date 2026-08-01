interface SectionTitleProps {
  title: string;
  subtitle?: string;
}

export default function SectionTitle({ title, subtitle }: SectionTitleProps) {
  return (
    <div className="space-y-2">
      <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">{title}</h2>
      {subtitle ? <p className="max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">{subtitle}</p> : null}
    </div>
  );
}
