'use client';

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="card space-y-3">
      <h1 className="text-2xl font-bold">Couldn&apos;t load your data</h1>
      <p className="text-muted">Check your connection and try again.</p>
      <button className="btn-primary" onClick={reset}>Retry</button>
    </div>
  );
}
