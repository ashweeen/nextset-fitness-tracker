'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'Today', icon: 'M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3z' },
  { href: '/calendar', label: 'Calendar', icon: 'M7 2v3M17 2v3M4 8h16M5 4h14a1 1 0 011 1v15a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1z' },
  { href: '/insights', label: 'Insights', icon: 'M4 6h16M4 12h11M4 18h6' },
  { href: '/body', label: 'Body', icon: 'M12 8a3 3 0 100-6 3 3 0 000 6zM5 11h14M12 11v5M8 22l4-6 4 6' },
];

/** Bottom tab bar on phones, icon rail on tablets, sidebar on desktops. */
export default function AppNav({ checkInDue }: { checkInDue: boolean }) {
  const path = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] md:inset-y-0 md:right-auto md:w-[calc(5rem+env(safe-area-inset-left))] md:border-t-0 md:border-r lg:w-52"
    >
      <p className="hidden px-6 py-5 font-display text-2xl font-bold lg:block">NextSet</p>
      <ul className="grid grid-cols-4 md:flex md:flex-col md:gap-1 md:p-2">
        {LINKS.map(({ href, label, icon }) => {
          const active = path === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`press flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-xs font-medium lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-sm ${active ? 'text-accent-ink bg-bg font-semibold' : 'text-muted hover:text-text'}`}
              >
                <span className="relative">
                  <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={icon} />
                  </svg>
                  {href === '/body' && checkInDue && (
                    <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-missed">
                      <span className="sr-only">Check-in due</span>
                    </span>
                  )}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
