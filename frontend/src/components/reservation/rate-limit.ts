/* Simple in-memory limiter to slow down guessing. It works per server instance only.
   TODO: on serverless hosting (Vercel etc.) use a shared store such as Upstash Redis. */

const MAX_KEYS = 10_000;
const hits = new Map<string, number[]>();

function pruneHits(now: number, windowMs: number) {
  for (const [key, timestamps] of hits.entries()) {
    const recent = timestamps.filter((t) => now - t < windowMs);
    if (recent.length === 0) {
      hits.delete(key);
    } else {
      hits.set(key, recent);
    }
  }

  while (hits.size > MAX_KEYS) {
    const oldestKey = hits.keys().next().value;
    if (!oldestKey) break;
    hits.delete(oldestKey);
  }
}

/** Returns true if the caller may proceed. */
export function allow(key: string, max = 8, windowMs = 10 * 60_000) {
  const now = Date.now();
  if (hits.size >= MAX_KEYS) {
    pruneHits(now, windowMs);
  }
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}
