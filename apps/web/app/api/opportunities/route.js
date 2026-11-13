import { pool } from '../../../lib/server';
export const dynamic = 'force-dynamic';
export async function GET() {
 try {
  const [items, runs] = await Promise.all([pool.query('SELECT * FROM opportunities ORDER BY last_checked_at DESC, title LIMIT 200'), pool.query('SELECT * FROM executions ORDER BY created_at DESC LIMIT 10')]);
  return Response.json({ opportunities: items.rows, executions: runs.rows });
 } catch (e) { console.error('catalog',e.message); return Response.json({ error: 'Catálogo indisponível.' }, { status: 503 }); }
}
