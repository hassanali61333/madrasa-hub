import { ApiError } from "./api";

// Password guess karne walon ko rokta hai (server memory mein).
const hits = new Map();

export function rateLimit(key, max = 10, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const entry = hits.get(key);
  if (!entry || now > entry.reset) return void hits.set(key, { count: 1, reset: now + windowMs });
  if (++entry.count > max) throw new ApiError("tooMany", 429);
}
