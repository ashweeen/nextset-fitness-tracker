import AppNav from '@/components/AppNav';
import TimeZone from '@/components/TimeZone';
import { checkInDue } from '@/lib/bmi';
import { getMeasurements } from '@/lib/data';
import { getToday } from '@/lib/session';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [measurements, today] = await Promise.all([getMeasurements(), getToday()]);
  return (
    <>
      <TimeZone />
      <AppNav checkInDue={checkInDue(measurements, today)} />
      <div className="pb-24 md:pb-8 md:pl-20 lg:pl-52">
        <main className="mx-auto w-full max-w-6xl space-y-4 p-4 md:p-6">{children}</main>
      </div>
    </>
  );
}
