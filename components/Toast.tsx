'use client';

import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useState, useTransition } from 'react';
import type { Result } from '@/app/(app)/actions';
import Icon from './Icon';

interface Toast {
  id: number;
  text: string;
  undo?: () => Promise<Result>;
}

const ToastContext = createContext<(text: string, undo?: Toast['undo']) => void>(() => {});
export const useToast = () => useContext(ToastContext);

/** Confirms what happened, and offers Undo when something was replaced or removed. */
export default function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const [held, setHeld] = useState(false);
  const [pending, startTransition] = useTransition();
  const path = usePathname();

  const show = useCallback((text: string, undo?: Toast['undo']) => {
    setHeld(false);
    setToast({ id: Date.now(), text, undo });
  }, []);

  useEffect(() => setToast(null), [path]);

  // Stays while hovered or focused, so there is time to reach Undo.
  useEffect(() => {
    if (!toast || held || pending) return;
    const timer = setTimeout(() => setToast(null), toast.undo ? 10_000 : 4000);
    return () => clearTimeout(timer);
  }, [toast, held, pending]);

  const undo = (action: () => Promise<Result>) =>
    startTransition(async () => {
      try {
        const result = await action();
        show(result.ok ? 'Undone' : result.error);
      } catch {
        show('Could not undo. Check your connection and try again.', action);
      }
    });

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 md:bottom-6">
        {toast && (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-3 rounded-xl border border-control bg-surface py-2 pl-4 pr-2 font-medium shadow-lg"
            onMouseEnter={() => setHeld(true)}
            onMouseLeave={() => setHeld(false)}
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
          >
            <span>{toast.text}</span>
            {toast.undo && (
              <button className="btn text-accent-ink" disabled={pending} onClick={() => undo(toast.undo!)}>
                {pending ? 'Undoing…' : 'Undo'}
              </button>
            )}
            <button className="btn !border-transparent !px-3" aria-label="Dismiss message" onClick={() => setToast(null)}>
              <Icon name="cross" />
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
