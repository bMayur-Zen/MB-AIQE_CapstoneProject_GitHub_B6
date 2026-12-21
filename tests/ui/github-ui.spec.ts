import { expect, test } from "../../src/Fixtures/fixtures.js";
import { env } from "../../config/env.js";
import githubData from "../../test-data/github.json";

test.describe("GitHub public UI", () => {
  // This test suite is designed to validate the public UI of GitHub, including searching for repositories, viewing user profiles, and verifying repository details. It uses Playwright for browser automation and testing.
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

  // This test validates that a public user profile can be accessed and displays the correct information. It checks that the profile page loads successfully and that the user's name is visible on the page.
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

  // This test verifies the details of a public repository. It checks that the repository page loads successfully and displays the correct repository name.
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
