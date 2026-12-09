type RepositoryDetails = {
  full_name: string;
  html_url: string;
  default_branch: string;
};

type RepositoryListItem = {
  id: number;
  full_name: string;
  html_url: string;
};

type GitHubError = {
  message: string;
};

type AuthenticatedUser = {
  id: number;
  login: string;
};

type CreatedRepository = {
  full_name: string;
  html_url: string;
  private: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isRepositoryDetails(value: unknown): value is RepositoryDetails {
  return (
    isRecord(value) &&
    typeof value.full_name === "string" &&
    typeof value.html_url === "string" &&
    typeof value.default_branch === "string"
  );
}

export function isRepositoryList(value: unknown): value is RepositoryListItem[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        isRecord(item) &&
        typeof item.id === "number" &&
        typeof item.full_name === "string" &&
        typeof item.html_url === "string",
    )
  );
}

export function isGitHubError(value: unknown): value is GitHubError {
  return isRecord(value) && typeof value.message === "string";
}

export function isAuthenticatedUser(value: unknown): value is AuthenticatedUser {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.login === "string"
  );
}

export function isCreatedRepository(value: unknown): value is CreatedRepository {
  return (
    isRecord(value) &&
    typeof value.full_name === "string" &&
    typeof value.html_url === "string" &&
    typeof value.private === "boolean"
  );
}
