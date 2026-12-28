'use client';

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="card space-y-3">
      <p>Couldn&apos;t load your data. Check your connection and try again.</p>
      <button className="btn-primary" onClick={reset}>Retry</button>
    </div>
  );
}
