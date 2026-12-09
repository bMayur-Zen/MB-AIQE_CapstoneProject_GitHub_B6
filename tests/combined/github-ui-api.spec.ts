import { expect, test } from "@playwright/test";
import { env } from "../../config/env.js";
import { RepositoryPage } from "../../pages/RepositoryPage.js";
import { GitHubApiService } from "../../services/GitHubApiService.js";
import { isRepositoryDetails } from "../helpers/githubApiResponseGuards.js";
import githubData from "../../test-data/github.json";

test("opens API-retrieved public repository details in the UI", async ({ page, request }) => {
  const api = new GitHubApiService(request);
  const response = await api.getRepository(
    githubData.repository.owner,
    githubData.repository.name,
  );

  expect(response.status()).toBe(200);

  const body: unknown = await response.json();
  if (!isRepositoryDetails(body)) {
    throw new Error("GitHub returned an invalid repository response.");
  }

  expect(body.full_name).toBe(githubData.repository.fullName);
  expect(new URL(body.html_url).origin).toBe(new URL(env.githubBaseUrl).origin);
  expect(body.default_branch.length).toBeGreaterThan(0);

  const repositoryPage = new RepositoryPage(page);
  await repositoryPage.openRepositoryUrl(body.html_url);

  await expect(page).toHaveURL(body.html_url);
  await expect(
    repositoryPage.repositoryNameLink(githubData.repository.name),
  ).toBeVisible();
});
