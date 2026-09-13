/**
 * In-memory sliding-window rate limiter for auth endpoints.
 * Sufficient for local dev and single-instance deployments.
 * Revisit with a durable store (e.g. Postgres) if the app ever scales
 * horizontally — Supabase Auth also enforces its own sign_in_sign_ups limit.
 */
const attempts = new Map<string, number[]>();

const WINDOW_MS = 60_000;
const MAX_ATTEMPTS = 5;

function recentAttempts(key: string): number[] {
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  attempts.set(key, recent);
  return recent;
}

export function checkRateLimit(key: string): boolean {
  return recentAttempts(key).length < MAX_ATTEMPTS;
}

export function recordFailedAttempt(key: string): void {
  recentAttempts(key).push(Date.now());
}

export function clearAttempts(key: string): void {
  attempts.delete(key);
}
