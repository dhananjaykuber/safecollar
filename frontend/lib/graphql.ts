import 'server-only';

/** WordPress answered, but the query was rejected (e.g. wrong password). */
export class GraphQLError extends Error {}

/** WordPress couldn't be reached or sent a bad response. */
export class GraphQLRequestError extends Error {}

type GraphQLResponse<T> = {
  data?: T;
  errors?: { message: string }[];
};

/**
 * Returns the GraphQL endpoint URL from the environment variable.
 * Throws an error if the URL is not defined.
 */
function endpoint(): string {
  const GRAPHQL_URL = process.env.GRAPHQL_URL;

  if (!GRAPHQL_URL) {
    throw new Error('GRAPHQL_URL is not defined');
  }
  return GRAPHQL_URL;
}

/**
 * The header that proves a request comes from this app (see ApiKey.php in
 * the WordPress plugin). Empty when WORDPRESS_API_KEY isn't set, e.g. locally.
 */
export function apiKeyHeader(): Record<string, string> {
  const key = process.env.WORDPRESS_API_KEY;

  return key ? { 'X-SafeCollar-Key': key } : {};
}

/**
 * Executes a GraphQL query against the WordPress GraphQL endpoint.
 * Throws a GraphQLRequestError if WordPress can't be reached or responds badly,
 * and a GraphQLError if the response contains errors.
 *
 * @param query The GraphQL query string.
 * @param variables An optional object containing query variables.
 * @param token An optional authentication token.
 * @returns The data returned from the GraphQL response.
 */
export async function wpGraphQL<T>(
  query: string,
  variables: Record<string, unknown> = {},
  { token }: { token?: string } = {},
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...apiKeyHeader(),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response: Response;

  try {
    response = await fetch(endpoint(), {
      method: 'POST',
      headers,
      body: JSON.stringify({ query, variables }),
      cache: 'no-store',
    });
  } catch (error) {
    throw new GraphQLRequestError(`Could not reach GraphQL endpoint: ${error}`);
  }

  if (!response.ok) {
    throw new GraphQLRequestError(
      `GraphQL request failed with status ${response.status}`,
    );
  }

  let json: GraphQLResponse<T>;

  try {
    json = await response.json();
  } catch (error) {
    throw new GraphQLRequestError(`Failed to parse GraphQL response: ${error}`);
  }

  if (json.errors?.length) {
    throw new GraphQLError(json.errors[0].message);
  }

  if (!json.data) {
    throw new GraphQLError('No data returned from GraphQL response');
  }

  return json.data;
}
