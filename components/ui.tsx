/** Shared pieces of the NextSet design system. Used by every page. */

export function Logo({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={`shrink-0 ${className}`} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-accent" />
      <path d="M12 24v16M20 18v28M44 18v28M52 24v16M20 32h24" className="stroke-accent-on" strokeWidth="6" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="page-title">{title}</h1>
      {children}
    </header>
  );
}

export function EmptyState({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h2 className="card-title">{title}</h2>
      <p className="text-muted">{children}</p>
      {action}
    </div>
  );
}

/** A full-screen message for pages outside the app shell. */
export function FullPage({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <div className="card w-full max-w-sm space-y-4">
        <p className="flex items-center gap-2 font-display text-xl font-semibold">
          <Logo /> NextSet
        </p>
        {children}
      </div>
    </main>
  );
}
