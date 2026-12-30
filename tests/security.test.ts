import { beforeAll, describe, expect, it } from 'vitest';
import { createToken, roleForPassphrase, SESSION_SECONDS, verifyToken } from '@/lib/token';
import { daySchema, measurementSchema, settingsSchema } from '@/lib/validation';

beforeAll(() => {
  process.env.APP_PASSPHRASE = 'correct horse battery';
  process.env.SESSION_SECRET = 'x'.repeat(32);
  process.env.PARTNER_PASSPHRASE = 'partner phrase';
});

describe('session token', () => {
  it('accepts its own token until it expires', () => {
    const token = createToken('owner', 0);
    expect(verifyToken(token, 1000)).toBe('owner');
    expect(verifyToken(token, SESSION_SECONDS * 1000 + 1)).toBe(null);
  });
  it('rejects missing, tampered and outdated tokens', () => {
    const token = createToken();
    const [expires, signature] = token.split('.');
    expect(verifyToken(undefined)).toBe(null);
    expect(verifyToken(`${Number(expires) + 1}.${signature}`)).toBe(null);
    process.env.APP_PASSPHRASE = 'changed';
    expect(verifyToken(token)).toBe(null);
    process.env.APP_PASSPHRASE = 'correct horse battery';
  });
  it('checks the passphrase', () => {
    expect(roleForPassphrase('correct horse battery')).toBe('owner');
    expect(roleForPassphrase('correct horse')).toBe(null);
  });
});

describe('partner access', () => {
  it('has its own passphrase and can never pass as the owner', () => {
    const token = createToken('partner');
    expect(roleForPassphrase('partner phrase')).toBe('partner');
    expect(verifyToken(token)).toBe('partner');
    // Dropping the role from the token must not make it an owner token.
    expect(verifyToken(token.replace('.partner', ''))).toBe(null);
    expect(verifyToken(`${createToken()}.partner`)).toBe(null);
  });
  it('is off without a passphrase of its own', () => {
    const token = createToken('partner');
    for (const value of ['', 'correct horse battery']) {
      process.env.PARTNER_PASSPHRASE = value;
      expect(verifyToken(token)).toBe(null);
      expect(roleForPassphrase(value)).not.toBe('partner');
    }
    process.env.PARTNER_PASSPHRASE = 'partner phrase';
  });
});

describe('validation', () => {
  const day = { date: '2026-12-28', status: 'workout', muscles: [], cardio: false };
  it('needs a muscle or cardio for a workout only', () => {
    expect(daySchema.safeParse(day).success).toBe(false);
    expect(daySchema.safeParse({ ...day, cardio: true }).success).toBe(true);
    expect(daySchema.safeParse({ ...day, status: 'rest' }).success).toBe(true);
    expect(daySchema.safeParse({ ...day, status: 'rest', muscles: ['Abs'] }).success).toBe(false);
    expect(daySchema.safeParse({ ...day, muscles: ['Glutes'] }).success).toBe(false);
  });
  it('treats an empty target weight as none', () => {
    const s = { weeklyGoal: '5', targetWeightKg: '', bmiUpper: '25' };
    expect(settingsSchema.parse(s)).toEqual({ weeklyGoal: 5, targetWeightKg: null, bmiUpper: 25 });
    expect(settingsSchema.safeParse({ ...s, targetWeightKg: '5' }).success).toBe(false);
    expect(settingsSchema.safeParse({ ...s, weeklyGoal: '8' }).success).toBe(false);
  });
  it('rejects out of range measurements', () => {
    expect(measurementSchema.safeParse({ date: '2026-12-28', heightCm: '1.75', weightKg: '82' }).success).toBe(false);
  });
});
