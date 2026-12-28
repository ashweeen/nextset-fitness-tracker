'use client';

import { FullPage } from '@/components/ui';
import './globals.css';

/** Shown if the app shell itself fails to load, for example when the database is unreachable. */
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <FullPage>
          <div role="alert" className="space-y-2">
            <h1 className="card-title">NextSet couldn&apos;t load</h1>
            <p className="text-muted">The server or database did not respond. Check your connection, then try again. Your saved data is not affected.</p>
          </div>
          <button className="btn-primary w-full" onClick={reset}>Try again</button>
        </FullPage>
      </body>
    </html>
  );
}
