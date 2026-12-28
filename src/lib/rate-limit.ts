const buckets = new Map<string, number[]>();

// Cleanup expired entries every 5 minutes
if (typeof globalThis !== "undefined") {
  const g = globalThis as typeof globalThis & { __simagangRateLimitCleanup?: boolean };
  if (!g.__simagangRateLimitCleanup) {
    g.__simagangRateLimitCleanup = true;
    setInterval(() => {
      const cutoff = Date.now() - 120_000;
      for (const [key, list] of buckets) {
        const alive = list.filter((t) => t > cutoff);
        if (alive.length === 0) buckets.delete(key);
        else buckets.set(key, alive);
      }
    }, 5 * 60_000).unref?.();
  }
}

export function checkRateLimit(
  key: string,
  maxPerWindow: number,
  windowMs = 60_000
): { allowed: boolean; retryAfterSec: number; remaining: number } {
  const now = Date.now();
  const windowStart = now - windowMs;
  const list = (buckets.get(key) || []).filter((t) => t > windowStart);

  if (list.length >= maxPerWindow) {
    const oldest = list[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, list);
    return { allowed: false, retryAfterSec, remaining: 0 };
  }

  list.push(now);
  buckets.set(key, list);
  return { allowed: true, retryAfterSec: 0, remaining: Math.max(0, maxPerWindow - list.length) };
}
