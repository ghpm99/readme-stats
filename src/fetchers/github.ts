const GITHUB_GRAPHQL_URL = 'https://api.github.com/graphql';

export class GithubApiError extends Error {}

interface GraphQLResponse<T> {
  data?: T;
  errors?: { type?: string; message: string }[];
}

function readGithubToken(): string {
  const token = [process.env.GITHUB_TOKEN, process.env.PAT_1]
    .map((candidate) => candidate?.trim() ?? '')
    .find((candidate) => candidate.length > 0);

  if (!token) {
    throw new GithubApiError('GitHub token is not configured (set the GITHUB_TOKEN env var)');
  }
  return token;
}

function describeHttpFailure(status: number): string {
  if (status === 401) {
    return 'GitHub rejected the token (401): it is invalid, expired or revoked';
  }
  if (status === 403) {
    return 'GitHub refused the request (403): the token lacks the required permissions';
  }
  return `GitHub API responded with status ${status}`;
}

export async function githubGraphQL<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  const token = readGithubToken();

  const response = await fetch(GITHUB_GRAPHQL_URL, {
    method: 'POST',
    headers: {
      Authorization: `bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'readme-stats',
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    throw new GithubApiError(describeHttpFailure(response.status));
  }

  const json = (await response.json()) as GraphQLResponse<T>;
  if (json.errors && json.errors.length > 0) {
    throw new GithubApiError(json.errors[0]?.message ?? 'GitHub API returned an error');
  }
  if (!json.data) {
    throw new GithubApiError('GitHub API returned an empty response');
  }
  return json.data;
}
