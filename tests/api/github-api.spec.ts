import { expect, test } from "../../src/Fixtures/fixtures.js";
import { env, requireGitHubCredentials } from "../../config/env.js";
import { EnvironmentVariable, HttpStatus } from "../../config/enums.js";
import {
  isAuthenticatedUser,
  isGitHubError,
  isRepositoryDetails,
  isRepositoryList,
} from "../../src/utils/githubApiResponseGuards.js";
import githubData from "../../test-data/github.json";

// This test suite is designed to validate the public API of GitHub, including retrieving repository details, listing user repositories, and handling error responses. It uses Playwright for API testing.
test.describe("GitHub public API", () => {
  test("retrieves public repository details", async ({ githubApi }) => {
    const response = await githubApi.getRepository(
      githubData.repository.owner,
      githubData.repository.name,
    );

    expect(response.status()).toBe(HttpStatus.Ok);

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

  // This test retrieves a bounded list of public user repositories and validates the response. It checks that the response status is 200, the list is not empty, and the number of repositories returned does not exceed the specified limit.
  test("retrieves a bounded list of public user repositories", async ({ githubApi }) => {
    const perPage = githubData.api.repositoryListLimit;
    const response = await githubApi.listUserRepositories(
      githubData.api.repositoriesUsername,
      perPage,
    );

    expect(response.status()).toBe(HttpStatus.Ok);

    const body: unknown = await response.json();
    if (!isRepositoryList(body)) {
      throw new Error("GitHub returned an invalid repository list.");
    }

    expect(body.length).toBeGreaterThan(0);
    expect(body.length).toBeLessThanOrEqual(perPage);
    expect(body[0].full_name).toContain("/");
    expect(body[0].html_url).toMatch(/^https:\/\/github\.com\//);
  });

  // This test returns a not-found response for a nonexistent repository. It checks that the response status is 404 and the error message is correct.
  test("returns a not-found response for a nonexistent repository", async ({ githubApi }) => {
    const response = await githubApi.getRepository(
      githubData.repository.owner,
      githubData.api.nonexistentRepository,
    );

    expect(response.status()).toBe(HttpStatus.NotFound);

    const body: unknown = await response.json();
    if (!isGitHubError(body)) {
      throw new Error("GitHub returned an invalid error response.");
    }

    expect(body.message).toBe("Not Found");
  });
});

// This test suite is designed to validate the authenticated API of GitHub, including retrieving the authenticated user. It uses Playwright for API testing and requires valid GitHub credentials to run.
test.describe("GitHub authenticated API", () => {
  test("retrieves the authenticated user", async ({ githubApi }) => {
    test.skip(
      !env.githubUsername || !env.githubToken,
      `Set ${EnvironmentVariable.GitHubUsername} and ${EnvironmentVariable.GitHubToken} in .env to run this authenticated test.`,
    );

    const { username, token } = requireGitHubCredentials();
    const response = await githubApi.getAuthenticatedUser(token);

    expect(response.status()).toBe(HttpStatus.Ok);

    const body: unknown = await response.json();
    if (!isAuthenticatedUser(body)) {
      throw new Error("GitHub returned an invalid authenticated-user response.");
    }

    expect(body.login).toBe(username);
  });
});
