import "dotenv/config";
import { EnvironmentVariable } from "./enums.js";

type GitHubCredentials = Readonly<{
  username: string;
  token: string;
}>;

const placeholderValue = "replace-me";

function readUrl(name: EnvironmentVariable, fallback: string): string {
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

function readOptionalValue(name: EnvironmentVariable): string | undefined {
  const value = process.env[name]?.trim();
  return value && value.toLowerCase() !== placeholderValue ? value : undefined;
}

export const env = Object.freeze({
  githubBaseUrl: readUrl(EnvironmentVariable.GitHubBaseUrl, "https://github.com"),
  githubApiUrl: readUrl(EnvironmentVariable.GitHubApiUrl, "https://api.github.com"),
  githubUsername: readOptionalValue(EnvironmentVariable.GitHubUsername),
  githubToken: readOptionalValue(EnvironmentVariable.GitHubToken),
  githubStorageState: readOptionalValue(EnvironmentVariable.GitHubStorageState),
  enableWriteTests:
    process.env[EnvironmentVariable.GitHubEnableWriteTests]?.trim().toLowerCase() ===
    "true",
});

export function requireGitHubCredentials(): GitHubCredentials {
  const { githubUsername, githubToken } = env;
  if (!githubUsername || !githubToken) {
    const missing: EnvironmentVariable[] = [];
    if (!githubUsername) missing.push(EnvironmentVariable.GitHubUsername);
    if (!githubToken) missing.push(EnvironmentVariable.GitHubToken);
    throw new Error(
      `Set ${missing.join(" and ")} in .env to run authenticated GitHub tests.`,
    );
  }

  return { username: githubUsername, token: githubToken };
}
