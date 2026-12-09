import { expect, test } from "../fixtures.js";
import { env } from "../../config/env.js";
import githubData from "../../test-data/github.json";

test.describe("GitHub public UI", () => {
  test("searches for a public repository and opens its result", async ({
    page,
    repositoryPage,
    searchPage,
    captureScreenshot: _captureScreenshot,
  }) => {
    await searchPage.openRepositorySearch(githubData.repository.searchQuery);

    const result = searchPage.repositoryResult(githubData.repository.fullName);
    await expect(result).toBeVisible();
    await searchPage.openRepository(githubData.repository.fullName);

    await expect(page).toHaveURL(
      new URL(
        `/${githubData.repository.owner}/${githubData.repository.name}`,
        env.githubBaseUrl,
      ).href,
    );
    await expect(repositoryPage.repositoryNameLink(githubData.repository.name)).toBeVisible();
  });

  test("validates a public user profile", async ({
    page,
    profilePage,
    captureScreenshot: _captureScreenshot,
  }) => {
    await profilePage.openProfile(githubData.profile.username);

    await expect(page).toHaveURL(
      new URL(`/${encodeURIComponent(githubData.profile.username)}`, env.githubBaseUrl).href,
    );
    await expect(profilePage.profileHeading(githubData.profile.name)).toBeVisible();
  });

  test("verifies public repository details", async ({
    page,
    repositoryPage,
    captureScreenshot: _captureScreenshot,
  }) => {
    await repositoryPage.openRepository(
      githubData.repository.owner,
      githubData.repository.name,
    );

    await expect(repositoryPage.repositoryNameLink(githubData.repository.name)).toBeVisible();
    await expect(page).toHaveTitle(/microsoft\/playwright/i);
  });
});
