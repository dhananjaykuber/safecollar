import 'server-only';

import { headers } from 'next/headers';

/**
 * Counts attempts per key (e.g. "login:ip:1.2.3.4") in fixed time windows,
 * so password guessing and sign-up spam get cut off.
 *
 * Counts live in this server's memory: fine for the single frontend
 * container, and a deploy simply starts them again. More than one container
 * would need a shared store such as Redis.
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

/** Drop finished windows now and then, so memory doesn't grow forever. */
const SWEEP_SIZE = 10_000;

function sweep(now: number) {
  if (buckets.size < SWEEP_SIZE) {
    return;
  }

  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
}

function current(key: string, now: number): Bucket | undefined {
  const bucket = buckets.get(key);

  return bucket && bucket.resetAt > now ? bucket : undefined;
}

export type Limit = {
  key: string;
  /** Attempts allowed per window. */
  max: number;
  /** Window length in milliseconds. */
  windowMs: number;
};

/** Whether any of the limits is used up. Doesn't count an attempt. */
export function isLimited(...limits: Limit[]): boolean {
  const now = Date.now();

  return limits.some(({ key, max }) => (current(key, now)?.count ?? 0) >= max);
}

/** Counts one attempt against each limit. */
export function record(...limits: Limit[]) {
  const now = Date.now();

  sweep(now);

  for (const { key, windowMs } of limits) {
    const bucket = current(key, now);

    if (bucket) {
      bucket.count += 1;
    } else {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
    }
  }
}

/** Forgets the attempts for a key, e.g. after a successful login. */
export function reset(key: string) {
  buckets.delete(key);
}

/**
 * Counts an attempt and says whether it's allowed. For actions where every
 * attempt counts, not just failures (sign-ups, reset emails).
 */
export function consume(...limits: Limit[]): boolean {
  if (isLimited(...limits)) {
    return false;
  }

  record(...limits);
  return true;
}

/**
 * The visitor's IP. Caddy sets X-Forwarded-For to the real client address
 * and ignores any value the visitor sent, so it can't be faked to dodge a
 * limit. Locally, without Caddy, it may be missing.
 */
export async function clientIp(): Promise<string> {
  const forwarded = (await headers()).get('x-forwarded-for');

  return forwarded?.split(',')[0]?.trim() || 'unknown';
}

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;

export const TOO_MANY_ATTEMPTS =
  'Too many attempts. Please wait a while and try again.';
