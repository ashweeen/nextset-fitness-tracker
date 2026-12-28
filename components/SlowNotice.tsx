'use client';

import { useEffect, useState } from 'react';

/** After 15 seconds of waiting, says so instead of leaving a spinner unexplained. */
export default function SlowNotice({ active = true }: { active?: boolean }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    setSlow(false);
    if (!active) return;
    const timer = setTimeout(() => setSlow(true), 15_000);
    return () => clearTimeout(timer);
  }, [active]);
  return (
    <p role="status" className="hint empty:hidden">
      {slow ? 'This is taking longer than usual. Check your connection.' : ''}
    </p>
  );
}
