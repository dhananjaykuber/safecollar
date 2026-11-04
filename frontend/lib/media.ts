import 'server-only';
import { apiKeyHeader } from '@/lib/graphql';

/**
 * Returns the WordPress REST media endpoint, built from GRAPHQL_URL.
 */
function mediaEndpoint(): string {
  const GRAPHQL_URL = process.env.GRAPHQL_URL;

  if (!GRAPHQL_URL) {
    throw new Error('GRAPHQL_URL is not defined');
  }
  return `${new URL(GRAPHQL_URL).origin}/wp-json/wp/v2/media`;
}

/**
 * Uploads a file to the WordPress media library as the logged-in user.
 *
 * @param file The file to upload.
 * @param token The user's auth token.
 * @returns The database ID of the new attachment.
 */
export async function uploadMedia(file: File, token: string): Promise<number> {
  const response = await fetch(mediaEndpoint(), {
    method: 'POST',
    headers: {
      ...apiKeyHeader(),
      Authorization: `Bearer ${token}`,
      'Content-Type': file.type,
      'Content-Disposition': `attachment; filename="${encodeURIComponent(file.name)}"`,
    },
    body: file,
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Media upload failed with status ${response.status}`);
  }

  const media: { id: number } = await response.json();

  return media.id;
}

/**
 * Permanently deletes a file from the WordPress media library.
 * Users can only delete their own files that aren't attached to a pet.
 *
 * @param id The attachment's database ID.
 * @param token The user's auth token.
 */
export async function deleteMedia(id: number, token: string): Promise<void> {
  const response = await fetch(`${mediaEndpoint()}/${id}?force=true`, {
    method: 'DELETE',
    headers: { ...apiKeyHeader(), Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Media delete failed with status ${response.status}`);
  }
}
