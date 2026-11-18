import { randomUUID } from 'crypto';
import { pool, queue } from '../../../../lib/server';
import { mailConfigured, sendDigest } from '../../../../lib/digest-email';

export const dynamic = 'force-dynamic';
const authorized = request => Boolean(process.env.INTERNAL_API_TOKEN) && request.headers.get('authorization') === `Bearer ${process.env.INTERNAL_API_TOKEN}`;

export async function POST(request) {
  if (!authorized(request)) return Response.json({error:'Não autorizado'},{status:401});
  let client;
  try {
    const {kind} = await request.json();
    if (!['freehire_collection','digest_preview','digest_delivery'].includes(kind)) return Response.json({error:'Tarefa inválida.'},{status:400});
    client = await pool.connect(); await client.query('BEGIN');
    const bucket = await client.query("SELECT date_trunc('hour', now()) AS value");
    const inserted = await client.query("INSERT INTO scheduler_runs(kind,time_bucket,status) VALUES($1,$2,'started') ON CONFLICT DO NOTHING RETURNING kind",[kind,bucket.rows[0].value]);
    if (!inserted.rowCount) { await client.query('COMMIT'); return Response.json({ok:true,skipped:true}); }
    if (kind === 'digest_delivery') {
      await client.query('COMMIT'); client.release(); client=null;
      if (!mailConfigured()) {
        await pool.query("UPDATE scheduler_runs SET status='completed',finished_at=now() WHERE kind=$1 AND time_bucket=$2",[kind,bucket.rows[0].value]);
        return Response.json({ok:true,skipped:true,reason:'SMTP não configurado'});
      }
      const deliveries = await pool.query(`SELECT d.id,d.payload,u.email FROM digest_deliveries d JOIN app_users u ON u.id=d.user_id JOIN notification_preferences p ON p.user_id=d.user_id AND p.weekly_digest_enabled=true WHERE d.status IN ('pending_delivery','failed') AND d.attempts < 3 ORDER BY d.created_at LIMIT 20`);
      let sent=0, failed=0;
      for (const delivery of deliveries.rows) {
        await pool.query("UPDATE digest_deliveries SET attempts=attempts+1 WHERE id=$1",[delivery.id]);
        try {
          await sendDigest({email:delivery.email,payload:delivery.payload});
          await pool.query("UPDATE digest_deliveries SET status='sent',sent_at=now(),error=null WHERE id=$1",[delivery.id]); sent++;
        } catch (error) {
          await pool.query("UPDATE digest_deliveries SET status='failed',error=$2 WHERE id=$1",[delivery.id,String(error.message).slice(0,300)]); failed++;
        }
      }
      await pool.query("UPDATE scheduler_runs SET status=$3,error=$4,finished_at=now() WHERE kind=$1 AND time_bucket=$2",[kind,bucket.rows[0].value,failed ? 'failed' : 'completed',failed ? `${failed} entrega(s) falharam` : null]);
      return Response.json({ok:true,sent,failed});
    }
    if (kind === 'freehire_collection') {
      const id = randomUUID();
      await client.query("INSERT INTO executions(id,source,status) VALUES($1,'freehire','queued')",[id]);
      await client.query('COMMIT'); client.release(); client=null;
      try {
        await queue.add('collect',{id,source:'freehire'},{jobId:id,attempts:3,backoff:{type:'exponential',delay:3000},removeOnComplete:100,removeOnFail:100});
        await pool.query("UPDATE scheduler_runs SET status='completed',finished_at=now() WHERE kind=$1 AND time_bucket=$2",[kind,bucket.rows[0].value]);
        return Response.json({ok:true,id});
      } catch (e) {
        await pool.query("UPDATE executions SET status='enqueue_failed',error='Não foi possível enfileirar',finished_at=now() WHERE id=$1",[id]);
        await pool.query("UPDATE scheduler_runs SET status='failed',error=$3,finished_at=now() WHERE kind=$1 AND time_bucket=$2",[kind,bucket.rows[0].value,String(e.message).slice(0,300)]);
        throw e;
      }
    }
    const users = await client.query('SELECT user_id FROM notification_preferences WHERE weekly_digest_enabled=true');
    for (const user of users.rows) {
      const [profileResult,jobsResult] = await Promise.all([
        client.query('SELECT preferences FROM user_profiles WHERE user_id=$1',[user.user_id]),
        client.query('SELECT id,title,company,url,location,work_mode,seniority,posted_at,last_checked_at FROM jobs WHERE closed_at IS NULL ORDER BY posted_at DESC NULLS LAST,last_checked_at DESC LIMIT 200')
      ]);
      const preferences = profileResult.rows[0]?.preferences || {};
      const targets = Array.isArray(preferences.targets) ? preferences.targets : [];
      const modes = Array.isArray(preferences.jobModes) ? preferences.jobModes : [];
      const levels = Array.isArray(preferences.seniorities) ? preferences.seniorities : [];
      const jobs = jobsResult.rows.map(job => {
        const text=`${job.title || ''} ${job.company || ''} ${job.location || ''}`.toLowerCase(); let score=0;
        if (targets.some(term => text.includes(term))) score+=5;
        if (modes.includes(job.work_mode)) score+=2;
        if (levels.includes(job.seniority)) score+=2;
        return {...job,score};
      }).filter(job => job.score>0).sort((a,b)=>b.score-a.score).slice(0,12);
      await client.query("INSERT INTO digest_deliveries(user_id,period_start,period_end,payload,status) VALUES($1,current_date-6,current_date,$2,'pending_delivery') ON CONFLICT(user_id,period_start,period_end) DO NOTHING",[user.user_id,JSON.stringify({jobs,generatedAt:new Date().toISOString()})]);
    }
    await client.query("UPDATE scheduler_runs SET status='completed',finished_at=now() WHERE kind=$1 AND time_bucket=$2",[kind,bucket.rows[0].value]);
    await client.query('COMMIT');
    return Response.json({ok:true,users:users.rowCount});
  } catch (e) {
    if (client) { try { await client.query('ROLLBACK'); } catch {} }
    console.error('scheduled',e.message); return Response.json({error:'Tarefa agendada falhou.'},{status:503});
  } finally { client?.release(); }
}
