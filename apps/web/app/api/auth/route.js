import { pool, redis } from '../../../lib/server';
import { sameOrigin, hashPassword, verifyPassword, sessionUser, createSession, sessionCookie, deleteSession, configuredGoogle } from '../../../lib/auth';

export const dynamic = 'force-dynamic';
async function loginAllowed(request,email) {
  const forwarded=request.headers.get('x-forwarded-for');
  const ip=(forwarded ? forwarded.split(',')[0] : 'unknown').trim().slice(0,100);
  const key=`lume:auth:${ip}:${email}`;
  const count=await redis.incr(key);
  if (count === 1) await redis.expire(key,15*60);
  return count <= 10;
}

export async function GET(request) {
  try { return Response.json({user:await sessionUser(request),googleEnabled:configuredGoogle()}, {headers:{'Cache-Control':'no-store'}}); }
  catch (e) { console.error('auth', e.message); return Response.json({error:'Serviço indisponível.'}, {status:503}); }
}
export async function POST(request) {
  if (!sameOrigin(request)) return Response.json({error:'Origem inválida.'}, {status:403});
  try {
    const body = await request.json();
    if (body.action === 'logout') {
      await deleteSession(request);
      return Response.json({ok:true}, {headers:{'Set-Cookie':sessionCookie('',0)}});
    }
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || password.length < 10 || password.length > 128 || !['signup','login'].includes(body.action)) return Response.json({error:'Informe um e-mail válido e senha de 10 a 128 caracteres.'}, {status:400});
    if (!(await loginAllowed(request,email))) return Response.json({error:'Muitas tentativas. Aguarde alguns minutos.'},{status:429,headers:{'Retry-After':'900'}});
    let user, isNew = false;
    if (body.action === 'signup') {
      const hash = await hashPassword(password);
      const result = await pool.query('INSERT INTO app_users(email,password_hash) VALUES ($1,$2) ON CONFLICT(email) DO NOTHING RETURNING id,email', [email,hash]);
      if (!result.rowCount) return Response.json({error:'Não foi possível criar a conta com este e-mail.'}, {status:409});
      user = result.rows[0];
      isNew = true;
    } else {
      const result = await pool.query('SELECT id,email,password_hash FROM app_users WHERE email=$1', [email]);
      if (!result.rowCount || !(await verifyPassword(password,result.rows[0].password_hash))) return Response.json({error:'E-mail ou senha inválidos.'}, {status:401});
      user = {id:result.rows[0].id,email:result.rows[0].email};
    }
    const token = await createSession(user.id);
    return Response.json({user,isNew}, {headers:{'Set-Cookie':sessionCookie(token),'Cache-Control':'no-store'}});
  } catch (e) { console.error('auth', e.message); return Response.json({error:'Serviço indisponível.'}, {status:503}); }
}
