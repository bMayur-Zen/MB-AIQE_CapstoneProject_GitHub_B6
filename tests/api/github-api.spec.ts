import { expect, test } from "@playwright/test";
import { GitHubApiService } from "../../services/GitHubApiService.js";
import { env, requireGitHubCredentials } from "../../config/env.js";
import {
  isAuthenticatedUser,
  isGitHubError,
  isRepositoryDetails,
  isRepositoryList,
} from "../helpers/githubApiResponseGuards.js";
import githubData from "../../test-data/github.json";

test.describe("GitHub public API", () => {
  test("retrieves public repository details", async ({ request }) => {
    const service = new GitHubApiService(request);
    const response = await service.getRepository(
      githubData.repository.owner,
      githubData.repository.name,
    );

    expect(response.status()).toBe(200);

    const body: unknown = await response.json();
    if (!isRepositoryDetails(body)) {
      throw new Error("GitHub returned an invalid repository response.");
    }

    expect(body.full_name).toBe(githubData.repository.fullName);
    expect(body.html_url).toBe(
      new URL(
        `/${githubData.repository.owner}/${githubData.repository.name}`,
        env.githubBaseUrl,
      ).href,
    );
    expect(body.default_branch.length).toBeGreaterThan(0);
  });

  test("retrieves a bounded list of public user repositories", async ({ request }) => {
    const service = new GitHubApiService(request);
    const perPage = githubData.api.repositoryListLimit;
    const response = await service.listUserRepositories(
      githubData.api.repositoriesUsername,
      perPage,
    );

    expect(response.status()).toBe(200);

    const body: unknown = await response.json();
    if (!isRepositoryList(body)) {
      throw new Error("GitHub returned an invalid repository list.");
    }

    expect(body.length).toBeGreaterThan(0);
    expect(body.length).toBeLessThanOrEqual(perPage);
    expect(body[0].full_name).toContain("/");
    expect(body[0].html_url).toMatch(/^https:\/\/github\.com\//);
  });

  test("returns a not-found response for a nonexistent repository", async ({ request }) => {
    const service = new GitHubApiService(request);
    const response = await service.getRepository(
      githubData.repository.owner,
      githubData.api.nonexistentRepository,
    );

    expect(response.status()).toBe(404);

    const body: unknown = await response.json();
    if (!isGitHubError(body)) {
      throw new Error("GitHub returned an invalid error response.");
    }

    expect(body.message).toBe("Not Found");
  });
});

test.describe("GitHub authenticated API", () => {
  test("retrieves the authenticated user", async ({ request }) => {
    test.skip(
      !env.githubUsername || !env.githubToken,
      "Set GITHUB_USERNAME and GITHUB_TOKEN in .env to run this authenticated test.",
    );

    const { username, token } = requireGitHubCredentials();
    const service = new GitHubApiService(request);
    const response = await service.getAuthenticatedUser(token);

    expect(response.status()).toBe(200);

    const body: unknown = await response.json();
    if (!isAuthenticatedUser(body)) {
      throw new Error("GitHub returned an invalid authenticated-user response.");
    }

    expect(body.login).toBe(username);
  });
});
