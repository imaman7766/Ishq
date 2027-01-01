export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <div className="mx-auto max-w-5xl px-6 py-12 space-y-6">
        <div className="space-y-2 border-b border-[var(--color-line)] pb-6">
          <div className="ishq-shimmer h-3.5 w-24 rounded" />
          <div className="ishq-shimmer h-8 w-52 rounded-md" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-5 space-y-3">
              <div className="ishq-shimmer h-5 w-3/4 rounded" />
              <div className="ishq-shimmer h-3.5 w-1/2 rounded" />
              <div className="ishq-shimmer h-9 w-full rounded-md mt-4" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
