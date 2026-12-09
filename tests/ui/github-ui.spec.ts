import { expect, test } from "@playwright/test";
import { ProfilePage } from "../../pages/ProfilePage.js";
import { RepositoryPage } from "../../pages/RepositoryPage.js";
import { SearchPage } from "../../pages/SearchPage.js";
import { env } from "../../config/env.js";
import githubData from "../../test-data/github.json";

test.describe("GitHub public UI", () => {
  test("searches for a public repository and opens its result", async ({ page }) => {
    const searchPage = new SearchPage(page);
    const repositoryPage = new RepositoryPage(page);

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

  test("validates a public user profile", async ({ page }) => {
    const profilePage = new ProfilePage(page);

    await profilePage.openProfile(githubData.profile.username);

    await expect(page).toHaveURL(
      new URL(`/${encodeURIComponent(githubData.profile.username)}`, env.githubBaseUrl).href,
    );
    await expect(profilePage.profileHeading(githubData.profile.name)).toBeVisible();
  });

  test("verifies public repository details", async ({ page }) => {
    const repositoryPage = new RepositoryPage(page);

    await repositoryPage.openRepository(
      githubData.repository.owner,
      githubData.repository.name,
    );

    await expect(repositoryPage.repositoryNameLink(githubData.repository.name)).toBeVisible();
    await expect(page).toHaveTitle(/microsoft\/playwright/i);
  });
});
