/** Pets shown per page on Lost & Found and the dashboard. */
export const PETS_PER_PAGE = 12;

/** The dashboard page for adding a pet. */
export const ADD_PET_HREF = '/dashboard/pets/new';

/** Cache tag for pet lists and counts (Lost & Found, homepage). */
export const PET_LISTS_CACHE_TAG = 'pet-lists';

/** Cache tag for one pet's own data (its page, its QR lookup). */
export const petCacheTag = (id: number) => `pet-id:${id}`;

/** Cache tag for the species and breed lists. */
export const PET_TERMS_CACHE_TAG = 'pet-terms';

/** Terms fetched per request; WPGraphQL returns at most 100. */
export const TERMS_PER_REQUEST = 100;

/**
 * Public address of the site, used in QR codes. Printed tags last for years,
 * so this must be the real domain in production, not wherever the owner
 * opened the dashboard.
 */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL;

/** The dashboard page for reporting a stray you found. */
export const REPORT_FOUND_HREF = '/dashboard/found/new';
