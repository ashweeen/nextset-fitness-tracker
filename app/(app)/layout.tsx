import AppNav from '@/components/AppNav';
import TimeZone from '@/components/TimeZone';
import ToastProvider from '@/components/Toast';
import { checkInDue } from '@/lib/bmi';
import { getMeasurements } from '@/lib/data';
import { getToday } from '@/lib/session';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [measurements, today] = await Promise.all([getMeasurements(), getToday()]);
  return (
    <ToastProvider>
      <a href="#main" className="btn-primary sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50">Skip to content</a>
      <TimeZone />
      <AppNav checkInDue={checkInDue(measurements, today)} />
      <div className="pb-[calc(6rem+env(safe-area-inset-bottom))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] md:pb-8 md:pl-[calc(5rem+env(safe-area-inset-left))] lg:pl-52">
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-content space-y-4 p-4 md:p-6">{children}</main>
      </div>
    </ToastProvider>
  );
}
