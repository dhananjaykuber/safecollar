export const STATUSES = [
  { value: 'missing', label: 'Missing' },
  { value: 'found', label: 'Found' },
] as const;

export type PetStatus = (typeof STATUSES)[number]['value'];

export type Filters = {
  status: PetStatus;
  species: string;
  breed: string;
  /** Search text, matched against pet names. */
  q: string;
};

/**
 * Builds the Lost & Found URL for a set of filters and a page.
 * Defaults (missing, page 1) are left out of the URL.
 */
export function filtersHref(
  { status, species, breed, q }: Filters,
  page = 1,
): string {
  const params = new URLSearchParams();

  if (q) params.set('q', q);
  if (status !== 'missing') params.set('status', status);
  if (species) params.set('species', species);
  if (breed) params.set('breed', breed);
  if (page > 1) params.set('page', String(page));

  const query = params.toString();
  return query ? `/lost-and-found?${query}` : '/lost-and-found';
}
