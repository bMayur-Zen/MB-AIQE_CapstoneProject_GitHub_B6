import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import { env, requireGitHubCredentials } from "../../config/env.js";
import { RepositoryPage } from "../../pages/RepositoryPage.js";
import { GitHubApiService } from "../../services/GitHubApiService.js";
import { isCreatedRepository } from "../helpers/githubApiResponseGuards.js";

const storageStatePath = env.githubStorageState
  ? resolve(env.githubStorageState)
  : undefined;
const hasStorageState = storageStatePath !== undefined && existsSync(storageStatePath);
const writeTestEnabled = env.enableWriteTests && hasStorageState;

test.use({
  storageState: hasStorageState ? storageStatePath : undefined,
  trace: "off",
});

test.describe("GitHub authenticated combined scenario", () => {
  test("creates a private repository through the API, verifies it in the UI, and deletes it", async ({
    page,
    request,
  }) => {
    test.skip(
      !writeTestEnabled,
      "Set GITHUB_ENABLE_WRITE_TESTS=true and configure credentials plus an ignored authenticated storage-state file to run this write test.",
    );

    const { username, token } = requireGitHubCredentials();
    const api = new GitHubApiService(request);
    const repositoryName = `playwright-capstone-${Date.now()}`;
    let repositoryCreated = false;
    let testFailure: unknown;

    try {
      const createResponse = await api.createPrivateRepository(repositoryName, token);
      repositoryCreated = createResponse.status() === 201;
      expect(createResponse.status()).toBe(201);

      const body: unknown = await createResponse.json();
      if (!isCreatedRepository(body)) {
        throw new Error("GitHub returned an invalid created-repository response.");
      }

      expect(body.full_name.toLowerCase()).toBe(
        `${username}/${repositoryName}`.toLowerCase(),
      );
      expect(body.private).toBe(true);
      expect(new URL(body.html_url).origin).toBe(new URL(env.githubBaseUrl).origin);

      const repositoryPage = new RepositoryPage(page);
      await repositoryPage.openRepositoryUrl(body.html_url);

      await expect(page).toHaveURL(body.html_url);
      await expect(repositoryPage.repositoryNameLink(repositoryName)).toBeVisible();
    } catch (error) {
      testFailure = error;
    }

    if (repositoryCreated) {
      try {
        const deleteResponse = await api.deleteRepository(
          username,
          repositoryName,
          token,
        );
        if (deleteResponse.status() !== 204) {
          throw new Error(
            `GitHub repository cleanup failed with status ${deleteResponse.status()}.`,
          );
        }
      } catch (cleanupError) {
        if (testFailure) {
          throw new AggregateError(
            [testFailure, cleanupError],
            "The combined test failed and its repository cleanup also failed.",
          );
        }
        throw cleanupError;
      }
    }

    if (testFailure) {
      throw testFailure;
    }
  });
});
