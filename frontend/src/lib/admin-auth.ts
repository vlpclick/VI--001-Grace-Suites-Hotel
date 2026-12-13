/* Minimal signed-cookie session that works in middleware (Edge) and server actions.
   Needs AUTH_SECRET in .env.local. For several staff accounts or roles, move to Auth.js or similar. */
export const COOKIE = 'gs_admin';
const enc = new TextEncoder();

async function hmac(data: string) {
  const key = await crypto.subtle.importKey('raw', enc.encode(process.env.AUTH_SECRET ?? ''), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
  return btoa(String.fromCharCode(...sig)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function safeEq(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
export async function makeToken(maxAgeSec: number) {
  const exp = String(Math.floor(Date.now() / 1000) + maxAgeSec);
  return `${exp}.${await hmac(exp)}`;
}
export async function verifyToken(token?: string) {
  if (!token || !process.env.AUTH_SECRET) return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return safeEq(await hmac(exp), sig);
}
