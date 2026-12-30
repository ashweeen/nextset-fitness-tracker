// Runs the real schema and query against an in-memory database.
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { beforeAll, describe, expect, it } from 'vitest';
import { PENDING_NUDGES } from '@/lib/pending.sql';

const db = new PGlite();
const pending = async () => (await db.query<{ kind: string; date: string }>(PENDING_NUDGES)).rows.map((r) => `${r.kind} ${r.date}`);

beforeAll(async () => {
  await db.exec(readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  // Logged before anything was asked.
  await db.exec(`insert into days (date, status, updated_at) values ('2026-12-20', 'rest', now() - interval '1 day')`);
  await db.exec(`insert into nudges (kind, date) values ('day', '2026-12-20'), ('day', '2026-12-21'), ('weight', '2026-12-28')`);
});

describe('requests from the partner', () => {
  it('wait until answered', async () => {
    expect(await pending()).toEqual(['day 2026-12-20', 'day 2026-12-21', 'weight 2026-12-28']);
  });
  it('clear a day once it is saved', async () => {
    await db.exec(`update days set updated_at = now() + interval '1 second' where date = '2026-12-20'`);
    expect(await pending()).toEqual(['day 2026-12-21', 'weight 2026-12-28']);
  });
  it('need a check-in from that week for a weigh-in', async () => {
    const add = (date: string) =>
      db.exec(`insert into measurements (date, height_cm, weight_kg, updated_at) values ('${date}', 175, 80, now() + interval '1 second')`);
    await add('2026-11-01');
    expect(await pending()).toContain('weight 2026-12-28');
    await add('2026-12-27');
    expect(await pending()).toEqual(['day 2026-12-21']);
  });
});
