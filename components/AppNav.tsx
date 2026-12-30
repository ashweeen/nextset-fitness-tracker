'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from './ui';

const LINKS = [
  { href: '/summary', label: 'Summary', icon: 'M12 3a9 9 0 109 9 9 9 0 00-9-9zM12 8a4 4 0 104 4 4 4 0 00-4-4z' },
  { href: '/calendar', label: 'History', icon: 'M7 2v3M17 2v3M4 8h16M5 4h14a1 1 0 011 1v15a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1z' },
  { href: '/insights', label: 'Trends', icon: 'M3 17l6-6 4 4 8-8M15 7h6v6' },
  { href: '/body', label: 'Body', icon: 'M12 8a3 3 0 100-6 3 3 0 000 6zM5 11h14M12 11v5M8 22l4-6 4 6' },
];

/** Bottom tab bar on phones, icon rail on tablets, sidebar on desktops. */
export default function AppNav({ checkInDue, requests }: { checkInDue: boolean; requests: number }) {
  const path = usePathname();
  return (
    <nav
      aria-label="Main"
      className="material fixed inset-x-0 bottom-0 z-20 border-t border-line pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] md:inset-y-0 md:right-auto md:w-[calc(5rem+env(safe-area-inset-left))] md:border-t-0 md:border-r lg:w-52"
    >
      <p className="hidden items-center gap-3 px-4 py-5 text-xl font-bold lg:flex">
        <Logo /> NextSet
      </p>
      <ul className="grid grid-cols-4 md:flex md:flex-col md:gap-1 md:p-2">
        {LINKS.map(({ href, label, icon }) => {
          const active = path === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`press flex min-h-14 flex-col items-center justify-center gap-1 rounded-md text-xs font-semibold lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-base ${active ? 'text-accent lg:bg-sunken' : 'text-muted hover:text-fg'}`}
              >
                <span className="relative">
                  <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={icon} />
                  </svg>
                  {((href === '/body' && checkInDue) || (href === '/summary' && requests > 0)) && (
                    <span className="absolute -right-1 -top-1 size-2.5 rounded-pill bg-danger">
                      <span className="sr-only">{href === '/body' ? 'Check-in due' : 'Update requested'}</span>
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
