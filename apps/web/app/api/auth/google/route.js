import { createHash, randomBytes } from 'crypto';
import { configuredGoogle, cookie } from '../../../../lib/auth';

export const dynamic = 'force-dynamic';
const base64url = value => createHash('sha256').update(value).digest('base64url');
export async function GET(request) {
  if (!configuredGoogle()) return new Response(null,{status:302,headers:{Location:'/entrar?erro=google_indisponivel'}});
  const state = randomBytes(32).toString('hex');
  const verifier = randomBytes(48).toString('base64url');
  const origin = process.env.APP_URL || new URL(request.url).origin;
  const callback = `${origin}/api/auth/google/callback`;
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id',process.env.GOOGLE_CLIENT_ID);
  url.searchParams.set('redirect_uri',callback);
  url.searchParams.set('response_type','code');
  url.searchParams.set('scope','openid email profile');
  url.searchParams.set('state',state);
  url.searchParams.set('code_challenge',base64url(verifier));
  url.searchParams.set('code_challenge_method','S256');
  const response = Response.redirect(url);
  response.headers.append('Set-Cookie',cookie('lume_google_state',state,600));
  response.headers.append('Set-Cookie',cookie('lume_google_verifier',verifier,600));
  return response;
}
