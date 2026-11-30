import { pool } from '../../../lib/server';
import { sameOrigin, sessionUser } from '../../../lib/auth';

export const dynamic='force-dynamic';
export async function POST(request){if(!sameOrigin(request))return Response.json({error:'Origem inválida.'},{status:403});try{const user=await sessionUser(request);if(!user)return Response.json({error:'Entre na sua conta.'},{status:401});await pool.query('UPDATE app_users SET onboarding_completed_at=COALESCE(onboarding_completed_at,now()) WHERE id=$1',[user.id]);return Response.json({ok:true})}catch(error){console.error('onboarding',error.message);return Response.json({error:'Não foi possível atualizar sua conta.'},{status:503})}}
