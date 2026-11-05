import { timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import type { NextRequest } from 'next/server';
import { PET_LISTS_CACHE_TAG, PET_TERMS_CACHE_TAG } from '@/lib/constants';

// Only these caches can be cleared from outside: the lists, the terms, and
// one pet's own data (pet-id:12).
const ALLOWED_TAGS = [PET_LISTS_CACHE_TAG, PET_TERMS_CACHE_TAG];

function isAllowedTag(tag: unknown): tag is string {
  return (
    typeof tag === 'string' &&
    (ALLOWED_TAGS.includes(tag) || /^pet-id:\d+$/.test(tag))
  );
}

/** Compares secrets in constant time, so timing can't reveal the secret. */
function isSecretValid(given: string | null): boolean {
  const secret = process.env.REVALIDATE_SECRET;

  if (!secret || !given) {
    return false;
  }

  const a = Buffer.from(given);
  const b = Buffer.from(secret);

  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Clears cached pet data when it changes in WordPress (e.g. edited in
 * wp-admin). WordPress calls this with the secret and the tags to clear:
 * POST { "tags": ["pet-id:12", "pet-lists"] } with an X-Revalidate-Secret header.
 */
export async function POST(request: NextRequest) {
  if (!isSecretValid(request.headers.get('x-revalidate-secret'))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const tags: unknown[] = Array.isArray(body?.tags) ? body.tags : [];
  const valid = tags.filter(isAllowedTag);

  for (const tag of valid) {
    // expire: 0 so the next visitor sees the change, not one stale view.
    revalidateTag(tag, { expire: 0 });
  }

  return Response.json({ revalidated: valid });
}
