import 'server-only';
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { neon } from '@neondatabase/serverless';

type Query = (text: string, params?: unknown[]) => Promise<Record<string, unknown>[]>;

async function connect(): Promise<Query> {
  let query: Query;
  if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL);
    query = async (text, params = []) => (await sql.query(text, params)) as Record<string, unknown>[];
  } else {
    // Never fall back on Vercel: its file system is temporary and data would be lost.
    if (process.env.VERCEL) throw new Error('DATABASE_URL is not set');
    const { PGlite } = await import('@electric-sql/pglite');
    const dir = path.join(process.cwd(), '.data', 'pglite');
    await mkdir(dir, { recursive: true });
    const db = new PGlite(dir);
    query = async (text, params = []) => (await db.query<Record<string, unknown>>(text, params)).rows;
  }

  // Create any missing tables, so there is no manual database setup step.
  const schema = await readFile(path.join(process.cwd(), 'db', 'schema.sql'), 'utf8');
  for (const statement of schema.split(';').map((s) => s.trim()).filter(Boolean)) {
    await query(statement);
  }
  return query;
}

const cache = globalThis as unknown as { fitnessDb?: Promise<Query> };

export const query: Query = async (text, params) => {
  cache.fitnessDb ??= connect().catch((error) => {
    cache.fitnessDb = undefined; // try again on the next request
    throw error;
  });
  return (await cache.fitnessDb)(text, params);
};
