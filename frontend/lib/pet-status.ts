/**
 * Pet statuses:
 * - safe: an owner's pet at home (the default),
 * - missing: an owner's pet that's lost,
 * - found: a stray reported by the person who found it.
 */
export type PetStatusSlug = 'safe' | 'missing' | 'found';

type StatusBadge = { label: string; variant: 'destructive' | 'secondary' };

// Safe pets get no badge: they aren't listed publicly.
const BADGES: Partial<Record<string, StatusBadge>> = {
  missing: { label: 'Missing', variant: 'destructive' },
  found: { label: 'Found', variant: 'secondary' },
};

/** The badge to show for a pet's status, or undefined for none. */
export function statusBadge(status: string | null): StatusBadge | undefined {
  return status ? BADGES[status] : undefined;
}
