import { pool } from '../../../lib/server';
import { sameOrigin, sessionUser } from '../../../lib/auth';

export const dynamic = 'force-dynamic';
export async function GET(request) {
  try {
    const user = await sessionUser(request);
    if (!user) return Response.json({error:'Entre na sua conta.'}, {status:401});
    const rows = await pool.query('SELECT job_id,sentiment,reason FROM job_feedback WHERE user_id=$1', [user.id]);
    return Response.json({feedback:rows.rows}, {headers:{'Cache-Control':'no-store'}});
  } catch (e) { console.error('feedback',e.message); return Response.json({error:'Serviço indisponível.'}, {status:503}); }
}
export async function POST(request) {
  if (!sameOrigin(request)) return Response.json({error:'Origem inválida.'}, {status:403});
  try {
    const user = await sessionUser(request);
    if (!user) return Response.json({error:'Entre na sua conta.'}, {status:401});
    const {jobId,sentiment,reason} = await request.json();
    if (!Number.isSafeInteger(jobId) || jobId < 1 || !['liked','disliked','clear'].includes(sentiment) || (reason != null && (typeof reason !== 'string' || reason.length > 1000))) return Response.json({error:'Avaliação inválida.'}, {status:400});
    if (sentiment === 'clear') await pool.query('DELETE FROM job_feedback WHERE user_id=$1 AND job_id=$2', [user.id,jobId]);
    else {
      const result = await pool.query(`INSERT INTO job_feedback(user_id,job_id,sentiment,reason) SELECT $1,id,$3,$4 FROM jobs WHERE id=$2
        ON CONFLICT(user_id,job_id) DO UPDATE SET sentiment=EXCLUDED.sentiment,reason=EXCLUDED.reason,updated_at=now() RETURNING job_id`, [user.id,jobId,sentiment,reason?.trim() || null]);
      if (!result.rowCount) return Response.json({error:'Vaga não encontrada.'}, {status:404});
    }
    return Response.json({ok:true});
  } catch (e) { console.error('feedback',e.message); return Response.json({error:'Serviço indisponível.'}, {status:503}); }
}
