export function Skeleton({ label }: { label: string }) {
  return (
    <div aria-busy="true" className="mx-auto max-w-3xl animate-pulse space-y-4" role="status">
      <span className="sr-only">{label}</span>
      <div className="h-9 w-1/2 rounded-xl bg-slate-200" />
      <div className="h-40 rounded-2xl bg-slate-200/70" />
      <div className="h-24 rounded-2xl bg-slate-200/70" />
    </div>
  );
}
