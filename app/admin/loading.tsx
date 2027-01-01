export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <div className="mx-auto max-w-6xl px-6 py-10 space-y-6">
        <div className="border-b border-[var(--color-line)] pb-6 space-y-2">
          <div className="ishq-shimmer h-3.5 w-28 rounded" />
          <div className="ishq-shimmer h-8 w-44 rounded-md" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-5 space-y-3">
              <div className="ishq-shimmer h-3.5 w-24 rounded" />
              <div className="ishq-shimmer h-8 w-20 rounded" />
              <div className="ishq-shimmer h-3 w-32 rounded" />
            </div>
          ))}
        </div>
        <div className="ishq-shimmer h-10 w-full max-w-xl rounded-lg" />
        <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-5 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="ishq-shimmer h-10 w-full rounded" />
          ))}
        </div>
      </div>
    </div>
  );
}
