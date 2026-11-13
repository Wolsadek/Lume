import { pool, queue } from '../../../lib/server';
export const dynamic = 'force-dynamic';
export async function GET() {
 try {
  const [counts, runs, items] = await Promise.all([queue.getJobCounts('waiting','active','failed','delayed'), pool.query('SELECT status, count(*)::int AS total FROM executions GROUP BY status'), pool.query('SELECT count(*)::int AS total FROM opportunities')]);
  let text = '# HELP lume_queue_jobs Jobs por estado\n# TYPE lume_queue_jobs gauge\n';
  for (const [state, value] of Object.entries(counts)) text += `lume_queue_jobs{state="${state}"} ${value}\n`;
  text += '# HELP lume_executions Execuções por estado\n# TYPE lume_executions gauge\n';
  for (const row of runs.rows) text += `lume_executions{state="${row.status}"} ${row.total}\n`;
  text += `# HELP lume_opportunities Oportunidades no catálogo\n# TYPE lume_opportunities gauge\nlume_opportunities ${items.rows[0].total}\n`;
  return new Response(text, {headers:{'Content-Type':'text/plain; version=0.0.4; charset=utf-8'}});
 } catch(e) { return new Response('metrics unavailable', {status:503}); }
}
