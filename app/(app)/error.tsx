'use client';

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="card space-y-3">
      <h1 className="card-title">Couldn&apos;t load this page</h1>
      <p className="text-muted">The server or database did not respond. Check your connection, then try again. Your saved data is not affected.</p>
      <button className="btn-primary" onClick={reset}>Try again</button>
    </div>
  );
}
