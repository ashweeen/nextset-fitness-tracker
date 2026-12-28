import { getLogs, getMeasurements, getSettings } from '@/lib/data';

export async function GET() {
  const [days, measurements, settings] = await Promise.all([getLogs(), getMeasurements(), getSettings()]);
  const exportedAt = new Date().toISOString();
  return new Response(JSON.stringify({ exportedAt, days, measurements, settings }, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="fitness-backup-${exportedAt.slice(0, 10)}.json"`,
      'Cache-Control': 'no-store',
    },
  });
}
