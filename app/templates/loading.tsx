export default function TemplatesLoading() {
  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <div className="mx-auto max-w-6xl px-6 py-12 md:py-16">
        <div className="border-b border-[var(--color-line)] pb-8 space-y-3">
          <div className="ishq-shimmer h-3.5 w-28 rounded" />
          <div className="ishq-shimmer h-9 w-72 rounded-md" />
          <div className="ishq-shimmer h-4 w-96 max-w-full rounded" />
        </div>
        <div className="mt-8 flex flex-wrap gap-2">
          {[80, 96, 108, 128, 92, 98].map((w, i) => (
            <div key={i} className="ishq-shimmer h-9 rounded-lg" style={{ width: w }} />
          ))}
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)]">
              <div className="ishq-shimmer aspect-[4/3] w-full" />
              <div className="p-5 space-y-3">
                <div className="ishq-shimmer h-5 w-2/3 rounded" />
                <div className="ishq-shimmer h-3.5 w-full rounded" />
                <div className="ishq-shimmer h-3.5 w-4/5 rounded" />
                <div className="ishq-shimmer h-9 w-full rounded-md mt-2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
