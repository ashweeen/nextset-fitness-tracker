'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/** Tells the server which time zone "today" should use, and refreshes when the day changes. */
export default function TimeZone() {
  const router = useRouter();
  useEffect(() => {
    const zone = encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone);
    if (!document.cookie.split('; ').includes(`tz=${zone}`)) {
      document.cookie = `tz=${zone}; path=/; max-age=31536000; samesite=lax`;
      router.refresh();
    }
    let day = new Date().toDateString();
    const onVisible = () => {
      if (document.visibilityState === 'visible' && new Date().toDateString() !== day) {
        day = new Date().toDateString();
        router.refresh();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [router]);
  return null;
}
