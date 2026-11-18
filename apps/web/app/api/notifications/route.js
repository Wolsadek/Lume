import { pool } from '../../../lib/server';
import { sameOrigin, sessionUser } from '../../../lib/auth';

export const dynamic = 'force-dynamic';
export async function GET(request) {
  try {
    const user = await sessionUser(request);
    if (!user) return Response.json({error:'Entre na sua conta.'},{status:401});
    const [result,deliveries] = await Promise.all([
      pool.query('SELECT weekly_digest_enabled FROM notification_preferences WHERE user_id=$1',[user.id]),
      pool.query('SELECT id,period_start,period_end,payload,status,created_at,sent_at FROM digest_deliveries WHERE user_id=$1 ORDER BY created_at DESC LIMIT 8',[user.id])
    ]);
    return Response.json({weeklyDigestEnabled:result.rows[0]?.weekly_digest_enabled || false,deliveries:deliveries.rows},{headers:{'Cache-Control':'no-store'}});
  } catch (e) { console.error('notifications',e.message); return Response.json({error:'Preferências indisponíveis.'},{status:503}); }
}
export async function POST(request) {
  if (!sameOrigin(request)) return Response.json({error:'Origem inválida.'},{status:403});
  try {
    const user = await sessionUser(request);
    if (!user) return Response.json({error:'Entre na sua conta.'},{status:401});
    const {weeklyDigestEnabled} = await request.json();
    if (typeof weeklyDigestEnabled !== 'boolean') return Response.json({error:'Preferência inválida.'},{status:400});
    await pool.query('INSERT INTO notification_preferences(user_id,weekly_digest_enabled) VALUES($1,$2) ON CONFLICT(user_id) DO UPDATE SET weekly_digest_enabled=EXCLUDED.weekly_digest_enabled,updated_at=now()',[user.id,weeklyDigestEnabled]);
    return Response.json({weeklyDigestEnabled});
  } catch (e) { console.error('notifications',e.message); return Response.json({error:'Não foi possível salvar a preferência.'},{status:503}); }
}
