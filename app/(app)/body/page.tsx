import { logout } from '@/app/(app)/actions';
import { CheckInAndHistory, Goals } from '@/components/BodyForms';
import { assessBmi, BMI_LOWER, latest, toTarget } from '@/lib/bmi';
import { getMeasurements, getSettings } from '@/lib/data';
import { formatDate } from '@/lib/dates';
import { getToday } from '@/lib/session';
import { EmptyState, PageHeader } from '@/components/ui';

const SCALE = { min: 15, max: 35 };
const position = (bmi: number) => ((Math.min(SCALE.max, Math.max(SCALE.min, bmi)) - SCALE.min) / (SCALE.max - SCALE.min)) * 100;

export default async function BodyPage() {
  const [measurements, settings, today] = await Promise.all([getMeasurements(), getSettings(), getToday()]);
  const last = latest(measurements);
  const result = last && assessBmi(last.heightCm, last.weightKg, settings.bmiUpper);
  const gap = last && settings.targetWeightKg !== null ? toTarget(last.weightKg, settings.targetWeightKg) : null;

  return (
    <>
      <PageHeader title="Body" />
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <div className="space-y-4">
          <section data-od-id="bmi" className="card space-y-2">
            {last && result ? (
              <>
                <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="font-display text-4xl font-semibold tabular-nums">BMI {result.bmi.toFixed(1)}</span>
                  <span className="font-semibold">{result.category}</span>
                </p>
                <div className="relative h-3 rounded-pill bg-danger-bg" aria-hidden="true">
                  <span className="absolute inset-y-0 bg-success-bg" style={{ left: `${position(BMI_LOWER)}%`, width: `${position(settings.bmiUpper) - position(BMI_LOWER)}%` }} />
                  <span className="absolute -top-1 h-5 w-1 -translate-x-1/2 rounded-pill bg-fg" style={{ left: `${position(result.bmi)}%` }} />
                </div>
                <p className="text-lg">
                  {result.loseKg
                    ? `Lose ${result.loseKg} kg to reach the healthy range`
                    : result.gainKg
                      ? `Gain ${result.gainKg} kg to reach the healthy range`
                      : "You're in the healthy range"}
                </p>
                {gap !== null && (
                  <p>
                    {gap === 0 ? 'Target weight reached' : `${Math.abs(gap)} kg to ${gap > 0 ? 'lose' : 'gain'} to reach your ${settings.targetWeightKg} kg target`}
                  </p>
                )}
                <p className="hint">
                  {last.weightKg} kg on {formatDate(last.date, { day: 'numeric', month: 'short', year: 'numeric' })}. BMI is a rough guide. It can&apos;t tell muscle from fat.
                </p>
              </>
            ) : (
              <EmptyState title="No check-in yet" action={<a href="#check-in" className="btn">Add your first</a>}>
                Add your height and weight to see your BMI.
              </EmptyState>
            )}
          </section>
          <Goals settings={settings} />
          <section data-od-id="data" className="card space-y-4">
            <h2 className="eyebrow">Your data</h2>
            <a href="/api/export" download className="btn w-full">Export data</a>
            <form action={logout} className="border-t border-line pt-4">
              <button className="btn w-full">Log out</button>
            </form>
          </section>
        </div>
        <div className="space-y-4">
          <CheckInAndHistory measurements={measurements} today={today} bmiUpper={settings.bmiUpper} />
        </div>
      </div>
    </>
  );
}
