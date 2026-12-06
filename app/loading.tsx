export default function Loading() {
  return (
    <main id="main-content" className="container-app py-14" aria-busy="true">
      <p role="status" className="eyebrow">
        Getting your workspace ready…
      </p>
      <div aria-hidden="true" className="mt-8 space-y-6">
        <div className="h-12 w-2/3 animate-pulse rounded-xl bg-muted" />
        <div className="h-32 animate-pulse rounded-2xl bg-muted" />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="h-80 animate-pulse rounded-2xl bg-muted" />
          <div className="h-80 animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    </main>
  );
}
