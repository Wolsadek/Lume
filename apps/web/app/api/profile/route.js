import { pool } from '../../../lib/server';
import { sameOrigin, sessionUser } from '../../../lib/auth';

export const dynamic = 'force-dynamic';
export async function GET(request) {
  try {
    const user = await sessionUser(request);
    if (!user) return Response.json({error:'Entre na sua conta.'}, {status:401});
    const result = await pool.query('SELECT p.preferences,u.onboarding_completed_at FROM app_users u LEFT JOIN user_profiles p ON p.user_id=u.id WHERE u.id=$1', [user.id]);
    return Response.json({profile:result.rows[0]?.preferences || null,onboardingComplete:Boolean(result.rows[0]?.onboarding_completed_at)}, {headers:{'Cache-Control':'no-store'}});
  } catch (e) { console.error('profile',e.message); return Response.json({error:'Serviço indisponível.'}, {status:503}); }
}
export async function POST(request) {
  if (!sameOrigin(request)) return Response.json({error:'Origem inválida.'}, {status:403});
  try {
    const user = await sessionUser(request);
    if (!user) return Response.json({error:'Entre na sua conta.'}, {status:401});
    const profile = await request.json();
    const goals = ['hackathons','programs','career','events'];
    const places = ['','online','brasil','internacional','qualquer'];
    const stages = ['','Ensino médio','Graduação','Início de carreira','Outro momento'];
    if (!Array.isArray(profile.goals) || profile.goals.length > goals.length || profile.goals.some(g => !goals.includes(g)) || !places.includes(profile.place) || !stages.includes(profile.stage)) return Response.json({error:'Preferências inválidas.'}, {status:400});
    const targets = Array.isArray(profile.targets) ? [...new Set(profile.targets.map(value => String(value).trim().toLowerCase()).filter(Boolean))] : [];
    const jobModes = Array.isArray(profile.jobModes) ? [...new Set(profile.jobModes)] : [];
    const seniorities = Array.isArray(profile.seniorities) ? [...new Set(profile.seniorities)] : [];
    const modes = ['remote','hybrid','onsite'];
    const levels = ['intern','junior'];
    if (targets.length > 12 || targets.some(value => value.length > 80) || jobModes.some(value => !modes.includes(value)) || seniorities.some(value => !levels.includes(value))) return Response.json({error:'Preferências de vagas inválidas.'}, {status:400});
    const value = {goals:[...new Set(profile.goals)],place:profile.place,stage:profile.stage,targets,jobModes,seniorities};
    await pool.query('INSERT INTO user_profiles(user_id,preferences) VALUES($1,$2) ON CONFLICT(user_id) DO UPDATE SET preferences=EXCLUDED.preferences,updated_at=now()', [user.id,JSON.stringify(value)]);
    await pool.query('UPDATE app_users SET onboarding_completed_at=COALESCE(onboarding_completed_at,now()) WHERE id=$1',[user.id]);
    return Response.json({profile:value});
  } catch (e) { console.error('profile',e.message); return Response.json({error:'Não foi possível salvar as preferências.'}, {status:503}); }
}
