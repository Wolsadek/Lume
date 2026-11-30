import { pool } from '../../../../../lib/server';
import { configuredGoogle, cookie, createSession, sessionCookie } from '../../../../../lib/auth';

export const dynamic = 'force-dynamic';
const readCookie = (request,name) => (request.headers.get('cookie')||'').split(';').map(item=>item.trim()).find(item=>item.startsWith(`${name}=`))?.slice(name.length+1);
const finish = (request,path) => { const response=new Response(null,{status:302,headers:{Location:path}}); response.headers.append('Set-Cookie',cookie('lume_google_state','',0)); response.headers.append('Set-Cookie',cookie('lume_google_verifier','',0)); return response; };
export async function GET(request) {
  if (!configuredGoogle()) return finish(request,'/entrar?erro=google_indisponivel');
  const url = new URL(request.url), state=readCookie(request,'lume_google_state'), verifier=readCookie(request,'lume_google_verifier');
  if (!state || !verifier || state !== url.searchParams.get('state') || !url.searchParams.get('code')) return finish(request,'/entrar?erro=google_invalido');
  try {
    const origin=process.env.APP_URL || url.origin, callback=`${origin}/api/auth/google/callback`;
    const body=new URLSearchParams({code:url.searchParams.get('code'),client_id:process.env.GOOGLE_CLIENT_ID,client_secret:process.env.GOOGLE_CLIENT_SECRET,redirect_uri:callback,grant_type:'authorization_code',code_verifier:verifier});
    const tokenResponse=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body,cache:'no-store'});
    if(!tokenResponse.ok) return finish(request,'/entrar?erro=google_invalido');
    const token=await tokenResponse.json();
    const profileResponse=await fetch('https://openidconnect.googleapis.com/v1/userinfo',{headers:{Authorization:`Bearer ${token.access_token}`},cache:'no-store'});
    const profile=await profileResponse.json();
    const email=typeof profile.email==='string' ? profile.email.trim().toLowerCase() : '';
    if(!profileResponse.ok || !profile.sub || !profile.email_verified || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return finish(request,'/entrar?erro=google_invalido');
    const client=await pool.connect(); let user, isNew=false;
    try { await client.query('BEGIN'); const identity=await client.query("SELECT u.id,u.email FROM auth_identities i JOIN app_users u ON u.id=i.user_id WHERE i.provider='google' AND i.provider_subject=$1",[profile.sub]); if(identity.rowCount) user=identity.rows[0]; else { const existing=await client.query('SELECT id,email FROM app_users WHERE email=$1',[email]); user=existing.rows[0]; if(!user){const created=await client.query('INSERT INTO app_users(email,password_hash) VALUES($1,NULL) RETURNING id,email',[email]);user=created.rows[0];isNew=true;} await client.query("INSERT INTO auth_identities(provider,provider_subject,user_id) VALUES('google',$1,$2)",[profile.sub,user.id]); } await client.query('COMMIT'); } catch(error) {await client.query('ROLLBACK');throw error;} finally {client.release();}
    const session=await createSession(user.id); const response=finish(request,isNew?'/area/perfil?onboarding=1':'/area'); response.headers.append('Set-Cookie',sessionCookie(session)); return response;
  } catch(error) { console.error('google auth',error.message); return finish(request,'/entrar?erro=google_falhou'); }
}
