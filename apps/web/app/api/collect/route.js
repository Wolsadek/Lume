import { randomUUID } from 'crypto';
import { pool, queue } from '../../../lib/server';
export const dynamic = 'force-dynamic';
export async function POST(request) {
  try {
    const { source } = await request.json();
    if (!['demo', 'hackhq', 'freehire'].includes(source)) return Response.json({ error: 'Fonte inválida' }, { status: 400 });
    const id = randomUUID();
    await pool.query('INSERT INTO executions(id, source, status) VALUES ($1,$2,$3)', [id, source, 'queued']);
    try { await queue.add('collect', { id, source }, { jobId: id, attempts: 3, backoff: { type: 'exponential', delay: 3000 }, removeOnComplete: 100, removeOnFail: 100 }); }
    catch (error) { await pool.query("UPDATE executions SET status='enqueue_failed', error=$2, finished_at=now() WHERE id=$1", [id, 'Não foi possível enfileirar']); throw error; }
    return Response.json({ id, status: 'queued' }, { status: 202 });
  } catch (error) { console.error('collect', error.message); return Response.json({ error: 'Não foi possível iniciar a coleta.' }, { status: 503 }); }
}
