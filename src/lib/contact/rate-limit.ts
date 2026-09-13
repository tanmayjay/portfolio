// Simple in-memory sliding window for contact form (3/hour/IP)
const attempts = new Map<string, number[]>();
const WINDOW_MS = 60 * 60 * 1000;
const MAX = 3;

function recent(key: string): number[] {
  const now = Date.now();
  const arr = (attempts.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  attempts.set(key, arr);
  return arr;
}

export function checkContactRateLimit(key: string): boolean {
  return recent(key).length < MAX;
}

export function recordContactAttempt(key: string): void {
  recent(key).push(Date.now());
}
