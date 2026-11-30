import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import { pool } from './server';

const scrypt = promisify(scryptCallback);
const cookieName = 'lume_session';
const hashToken = token => createHash('sha256').update(token).digest('hex');

export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  try { return Boolean(origin && host && new URL(origin).host === host); } catch { return false; }
}

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${(await scrypt(password, salt, 64)).toString('hex')}`;
}
export async function verifyPassword(password, stored) {
  if (typeof stored !== 'string') return false;
  const [salt, digest] = stored.split(':');
  if (!salt || !/^[a-f0-9]{128}$/.test(digest || '')) return false;
  const expected = Buffer.from(digest, 'hex');
  const actual = await scrypt(password, salt, expected.length);
  return timingSafeEqual(expected, actual);
}
export function configuredGoogle() { return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET); }
export function cookie(name, value, maxAge, httpOnly = true) {
  return `${name}=${value}; Path=/;${httpOnly ? ' HttpOnly;' : ''} SameSite=Lax; Max-Age=${maxAge}${process.env.SESSION_COOKIE_SECURE === 'true' ? '; Secure' : ''}`;
}
export async function sessionUser(request) {
  const cookie = request.headers.get('cookie') || '';
  const token = cookie.split(';').map(x => x.trim()).find(x => x.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const result = await pool.query('SELECT u.id, u.email FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at > now()', [hashToken(token)]);
  return result.rows[0] || null;
}
export async function createSession(userId) {
  const token = randomBytes(32).toString('hex');
  await pool.query("INSERT INTO app_sessions(token_hash,user_id,expires_at) VALUES ($1,$2,now() + interval '7 days')", [hashToken(token),userId]);
  return token;
}
export function sessionCookie(token, maxAge = 604800) {
  return `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${process.env.SESSION_COOKIE_SECURE === 'true' ? '; Secure' : ''}`;
}
export async function deleteSession(request) {
  const cookie = request.headers.get('cookie') || '';
  const token = cookie.split(';').map(x => x.trim()).find(x => x.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
  if (token && /^[a-f0-9]{64}$/.test(token)) await pool.query('DELETE FROM app_sessions WHERE token_hash=$1', [hashToken(token)]);
}
