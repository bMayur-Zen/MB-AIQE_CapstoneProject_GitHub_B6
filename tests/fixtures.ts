import { expect, test as base } from "@playwright/test";
import { ProfilePage } from "../pages/ProfilePage.js";
import { RepositoryPage } from "../pages/RepositoryPage.js";
import { SearchPage } from "../pages/SearchPage.js";
import { GitHubApiService } from "../services/GitHubApiService.js";
import { attachTestScreenshot } from "./helpers/screenshot.js";

type TestFixtures = {
  captureScreenshot: void;
  githubApi: GitHubApiService;
  profilePage: ProfilePage;
  repositoryPage: RepositoryPage;
  searchPage: SearchPage;
};

export const test = base.extend<TestFixtures>({
  captureScreenshot: async ({ page }, use, testInfo) => {
    await use();
    await attachTestScreenshot(page, testInfo);
  },
  githubApi: async ({ request }, use) => {
    await use(new GitHubApiService(request));
  },
  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },
  repositoryPage: async ({ page }, use) => {
    await use(new RepositoryPage(page));
  },
  searchPage: async ({ page }, use) => {
    await use(new SearchPage(page));
  },
});

export { expect };
