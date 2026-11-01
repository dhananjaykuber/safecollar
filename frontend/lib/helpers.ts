/**
 * Formats a date string as e.g. "28 Oct 2026".
 * Uses UTC so server and browser render the same value.
 *
 * @param value A date string, e.g. "2026-10-28T16:45:00+00:00".
 */
export function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
