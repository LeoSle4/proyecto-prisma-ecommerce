import { HttpError } from './mappers.js';

/**
 * Fixed-window limiter kept in memory, enough for a single backend instance.
 */
export function rateLimit({ max, windowMs, message }) {
  const clients = new Map();
  let nextSweep = Date.now() + windowMs;

  return (req, res, next) => {
    const now = Date.now();

    // Drop expired windows so the map does not grow forever
    if (now >= nextSweep) {
      for (const [key, entry] of clients) {
        if (now >= entry.resetAt) clients.delete(key);
      }
      nextSweep = now + windowMs;
    }

    let entry = clients.get(req.ip);
    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      clients.set(req.ip, entry);
    }

    entry.count += 1;
    if (entry.count > max) {
      res.set('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)));
      next(new HttpError(429, message));
      return;
    }
    next();
  };
}
