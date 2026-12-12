/* Simple in-memory limiter to slow down guessing. It works per server instance only.
   TODO: on serverless hosting (Vercel etc.) use a shared store such as Upstash Redis. */

const hits = new Map<string, number[]>();

/** Returns true if the caller may proceed. */
export function allow(key: string, max = 8, windowMs = 10 * 60_000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}
