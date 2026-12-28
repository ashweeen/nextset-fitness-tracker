'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

/** Monthly reminder. "Later" hides it until tomorrow on this device. */
export default function CheckInBanner({ today }: { today: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => setShow(localStorage.getItem('checkInLater') !== today), [today]);
  if (!show) return null;
  return (
    <aside className="card flex flex-wrap items-center justify-between gap-3 border-accent">
      <p className="font-medium">Time for your monthly check-in</p>
      <div className="flex gap-2">
        <Link href="/body#check-in" className="btn border-accent text-accent-ink">Update now</Link>
        <button
          className="btn"
          onClick={() => {
            localStorage.setItem('checkInLater', today);
            setShow(false);
          }}
        >
          Later
        </button>
      </div>
    </aside>
  );
}
