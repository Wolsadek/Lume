import { pool } from '../../../../lib/server';
export const dynamic = 'force-dynamic';
export async function POST(request) {
 if (!process.env.INTERNAL_API_TOKEN || request.headers.get('authorization') !== `Bearer ${process.env.INTERNAL_API_TOKEN}`) return Response.json({ error:'Não autorizado' }, {status:401});
 let client;
 try {
  const data = await request.json();
  if (!data.id || !['demo','hackhq','freehire'].includes(data.source) || !['completed','failed'].includes(data.status) || (data.status === 'completed' && (!Array.isArray(data.items) || data.items.length > 2000))) return Response.json({error:'Dados inválidos'}, {status:400});
  client = await pool.connect(); await client.query('BEGIN');
  const existing = await client.query('SELECT status, source FROM executions WHERE id=$1 FOR UPDATE', [data.id]);
  if (!existing.rowCount || existing.rows[0].source !== data.source) { await client.query('ROLLBACK'); return Response.json({error:'Execução desconhecida'}, {status:404}); }
  if (existing.rows[0].status === 'completed') { await client.query('COMMIT'); return Response.json({ok:true}); }
  if (data.status === 'completed') {
   for (const item of data.items) {
    if (typeof item.id !== 'string' || !item.id || typeof item.title !== 'string' || !item.title) throw new Error('Item inválido');
    if (data.source === 'freehire') {
     await client.query(`INSERT INTO jobs(source,source_id,title,company,url,location,countries,work_mode,seniority,posted_at,closed_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
     ON CONFLICT(source,source_id) DO UPDATE SET title=EXCLUDED.title, company=EXCLUDED.company, url=EXCLUDED.url, location=EXCLUDED.location, countries=EXCLUDED.countries, work_mode=EXCLUDED.work_mode, seniority=EXCLUDED.seniority, posted_at=EXCLUDED.posted_at, closed_at=EXCLUDED.closed_at, last_checked_at=now()`, [data.source,item.id,item.title,item.company || null,item.url || null,item.location || null,item.countries || [],item.workMode || null,item.seniority || null,item.postedAt || null,item.closedAt || null]);
     continue;
    }
    await client.query(`INSERT INTO opportunities(source,source_id,title,organizer,url,format,location,event_start,source_status) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)
    ON CONFLICT(source,source_id) DO UPDATE SET title=EXCLUDED.title, organizer=EXCLUDED.organizer,url=EXCLUDED.url,format=EXCLUDED.format,location=EXCLUDED.location,event_start=EXCLUDED.event_start,source_status=EXCLUDED.source_status,last_checked_at=now()`, [data.source,item.id,item.title,item.organizer || null,item.url || null,item.format || null,item.location || null,item.eventStart || null,item.status || null]);
   }
  }
  await client.query('UPDATE executions SET status=$2, finished_at=now(), error=$3, item_count=$4 WHERE id=$1',[data.id,data.status,data.status === 'failed' ? String(data.error || 'Falha').slice(0,300) : null,data.items?.length ?? null]);
  await client.query('COMMIT'); return Response.json({ok:true});
 } catch(e) { if (client) await client.query('ROLLBACK'); console.error('results',e.message); return Response.json({error:'Falha ao registrar resultado'}, {status:500}); }
 finally { client?.release(); }
}
