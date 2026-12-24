// Best-effort, per-instance rate limiting for Vercel serverless functions.
//
// Serverless instances are ephemeral and may run in parallel, so this is not
// a globally consistent limiter. It still stops simple bursts from one warm
// instance without adding a dependency or external store. Use Vercel
// Firewall / a shared store if this demo ever becomes a real ordering system.

const buckets = new Map();

function clientKey(req) {
  const forwardedFor = req.headers?.['x-forwarded-for'];
  if (typeof forwardedFor === 'string' && forwardedFor.trim()) {
    return forwardedFor.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function rateLimit(req, res, { limit, windowMs, message }) {
  const now = Date.now();
  const key = `${limit}:${windowMs}:${clientKey(req)}`;
  let bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }

  bucket.count += 1;
  const remaining = Math.max(0, limit - bucket.count);
  const resetSeconds = Math.max(0, Math.ceil((bucket.resetAt - now) / 1000));

  res.setHeader('RateLimit-Limit', String(limit));
  res.setHeader('RateLimit-Remaining', String(remaining));
  res.setHeader('RateLimit-Reset', String(resetSeconds));

  if (bucket.count > limit) {
    res.setHeader('Retry-After', String(resetSeconds));
    res.status(429).json({ message });
    return false;
  }

  return true;
}

export const apiRateLimit = {
  limit: 300,
  windowMs: 15 * 60 * 1000,
  message: 'Too many requests, please try again later.',
};

export const orderRateLimit = {
  limit: 30,
  windowMs: 15 * 60 * 1000,
  message: 'Too many orders, please try again later.',
};
