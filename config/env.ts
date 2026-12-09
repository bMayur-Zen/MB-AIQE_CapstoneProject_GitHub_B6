import "dotenv/config";

type GitHubCredentials = Readonly<{
  username: string;
  token: string;
}>;

const placeholderValue = "replace-me";

function readUrl(name: string, fallback: string): string {
  const value = process.env[name]?.trim() || fallback;
  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new Error(`${name} must be a valid HTTP or HTTPS URL.`);
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`${name} must use HTTP or HTTPS.`);
  }

  return value.replace(/\/+$/, "");
}

function readOptionalValue(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value && value.toLowerCase() !== placeholderValue ? value : undefined;
}

export const env = Object.freeze({
  githubBaseUrl: readUrl("GITHUB_BASE_URL", "https://github.com"),
  githubApiUrl: readUrl("GITHUB_API_URL", "https://api.github.com"),
  githubUsername: readOptionalValue("GITHUB_USERNAME"),
  githubToken: readOptionalValue("GITHUB_TOKEN"),
  githubStorageState: readOptionalValue("GITHUB_STORAGE_STATE"),
  enableWriteTests: process.env.GITHUB_ENABLE_WRITE_TESTS?.trim().toLowerCase() === "true",
});

export function requireGitHubCredentials(): GitHubCredentials {
  const { githubUsername, githubToken } = env;
  if (!githubUsername || !githubToken) {
    const missing = [
      !githubUsername && "GITHUB_USERNAME",
      !githubToken && "GITHUB_TOKEN",
    ].filter(Boolean);
    throw new Error(
      `Set ${missing.join(" and ")} in .env to run authenticated GitHub tests.`,
    );
  }

  return { username: githubUsername, token: githubToken };
}
