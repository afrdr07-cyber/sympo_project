export default function Loading() {
  return (
    <div className="flex h-full min-h-[240px] items-center justify-center rounded-3xl border border-slate-200 bg-white/80 p-8 text-slate-700 shadow-soft dark:border-slate-800 dark:bg-slate-900/95 dark:text-slate-100">
      <div className="flex items-center gap-3 text-sm font-medium">
        <div className="h-3 w-3 animate-pulse rounded-full bg-sky-500" />
        <span>Loading application content…</span>
      </div>
    </div>
  );
}
