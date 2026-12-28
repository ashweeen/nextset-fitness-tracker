import { describe, expect, it } from 'vitest';
import { dayState, monthSummary, weekCount, weekMuscles } from '@/lib/attendance';
import { assessBmi, checkInDue, toTarget } from '@/lib/bmi';
import { addMonths, isValidDate, todayIn, weekdayIndex } from '@/lib/dates';
import { MUSCLES, type Muscle } from '@/lib/muscles';
import { mostAndLeast, muscleCounts } from '@/lib/stats';
import { suggestNext } from '@/lib/suggest';
import type { DayLog } from '@/lib/types';

const workout = (date: string, ...muscles: Muscle[]): DayLog => ({
  date,
  status: 'workout',
  muscles,
  cardio: false,
});

describe('dates', () => {
  it('clamps month ends, including leap years', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29');
    expect(addMonths('2026-12-15', 1)).toBe('2027-01-15');
  });
  it('rejects impossible dates', () => {
    expect(isValidDate('2026-02-30')).toBe(false);
    expect(isValidDate('2026-13-01')).toBe(false);
    expect(isValidDate('2026-02-28')).toBe(true);
  });
  it('uses the time zone for today', () => {
    const now = new Date('2026-12-28T20:00:00Z');
    expect(todayIn('UTC', now)).toBe('2026-12-28');
    expect(todayIn('Asia/Kolkata', now)).toBe('2026-12-29');
  });
  it('starts the week on Monday', () => {
    expect(weekdayIndex('2026-12-28')).toBe(0);
    expect(weekdayIndex('2027-01-03')).toBe(6);
  });
});

describe('attendance', () => {
  const logs = [workout('2026-12-02', 'Chest'), workout('2026-12-04', 'Back')];
  it('marks only blank past days after the start as missed', () => {
    expect(dayState('2026-12-01', undefined, '2026-12-02', '2026-12-05')).toBe('blank');
    expect(dayState('2026-12-03', undefined, '2026-12-02', '2026-12-05')).toBe('missed');
    expect(dayState('2026-12-05', undefined, '2026-12-02', '2026-12-05')).toBe('blank');
    expect(dayState('2026-12-06', undefined, '2026-12-02', '2026-12-05')).toBe('blank');
  });
  it('does not count rest days as missed', () => {
    const rest: DayLog = { date: '2026-12-03', status: 'rest', muscles: [], cardio: false };
    expect(monthSummary('2026-12', [...logs, rest], '2026-12-06')).toEqual({ attended: 2, missed: 1 });
  });
  it('counts different muscles once per week', () => {
    const week = [workout('2026-12-28', 'Abs', 'Back'), workout('2026-12-29', 'Back'), workout('2026-12-20', 'Legs')];
    expect(weekMuscles(week, '2026-12-29')).toBe(2);
  });
  it('counts the current week across a year end', () => {
    const week = [workout('2026-12-27', 'Abs'), workout('2026-12-28', 'Abs'), workout('2027-01-01', 'Abs')];
    expect(weekCount(week, '2027-01-01')).toBe(2);
  });
});

describe('stats', () => {
  it('limits to the range and lists ties', () => {
    const logs = [workout('2026-01-01', 'Abs'), workout('2026-12-20', 'Chest', 'Back')];
    const counts = muscleCounts(logs, '2026-12-28', 30);
    expect(counts.find((c) => c.muscle === 'Abs')!.count).toBe(0);
    expect(mostAndLeast(counts).most).toEqual(['Chest', 'Back']);
    expect(mostAndLeast(counts).least).toHaveLength(5);
  });
  it('names nothing when there is no history', () => {
    expect(mostAndLeast(muscleCounts([], '2026-12-28', 'all'))).toEqual({ most: [], least: [] });
  });
});

describe('suggestion', () => {
  it('starts from the list order with no history', () => {
    expect(suggestNext([], '2026-12-28').picks.map((p) => p.muscle)).toEqual(['Chest', 'Back']);
  });
  it('picks the longest waiting and skips yesterday', () => {
    const logs = [
      workout('2026-12-19', 'Legs'),
      workout('2026-12-22', 'Abs'),
      workout('2026-12-25', 'Chest', 'Back', 'Biceps', 'Triceps', 'Shoulders'),
      workout('2026-12-27', 'Legs'),
    ];
    const s = suggestNext(logs, '2026-12-28');
    expect(s.targetDate).toBe('2026-12-28');
    expect(s.picks).toEqual([
      { muscle: 'Abs', daysSince: 6 },
      { muscle: 'Chest', daysSince: 3 },
    ]);
  });
  it('looks at tomorrow once today is logged', () => {
    const s = suggestNext([workout('2026-12-28', 'Chest')], '2026-12-28');
    expect(s.targetDate).toBe('2026-12-29');
    expect(s.picks.map((p) => p.muscle)).not.toContain('Chest');
  });
  it('suggests rest when everything was just trained', () => {
    expect(suggestNext([workout('2026-12-28', ...MUSCLES)], '2026-12-28').picks).toEqual([]);
  });
});

describe('BMI', () => {
  it('matches the worked example', () => {
    expect(assessBmi(175, 82)).toMatchObject({ bmi: 26.8, category: 'Overweight', loseKg: 5.8 });
  });
  it('handles the boundaries on a 2 m height', () => {
    expect(assessBmi(200, 74).category).toBe('Healthy'); // 18.5
    expect(assessBmi(200, 73)).toMatchObject({ category: 'Underweight', gainKg: 1 });
    expect(assessBmi(200, 100)).toMatchObject({ category: 'Overweight', loseKg: 0.4 }); // 25.0
    expect(assessBmi(200, 120).category).toBe('Obese');
  });
  it('supports the lower upper limit', () => {
    expect(assessBmi(200, 94, 23)).toMatchObject({ category: 'Overweight', loseKg: 2.4 });
  });
  it('reports distance to the target weight', () => {
    expect(toTarget(82, 75)).toBe(7);
    expect(toTarget(60.2, 65)).toBe(-4.8);
  });
  it('is due with no entry or after a month', () => {
    const m = [{ date: '2026-01-31', heightCm: 175, weightKg: 80 }];
    expect(checkInDue([], '2026-12-28')).toBe(true);
    expect(checkInDue(m, '2026-02-27')).toBe(false);
    expect(checkInDue(m, '2026-02-28')).toBe(true);
  });
});
