import { expect, test } from "../../src/Fixtures/fixtures.js";
import { env } from "../../config/env.js";
import { HttpStatus } from "../../config/enums.js";
import { isRepositoryDetails } from "../../src/utils/githubApiResponseGuards.js";
import githubData from "../../test-data/github.json";

test("opens API-retrieved public repository details in the UI", async ({
  page,
  githubApi,
  repositoryPage,
  captureScreenshot: _captureScreenshot,
}) => {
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
  expect(new URL(body.html_url).origin).toBe(new URL(env.githubBaseUrl).origin);
  expect(body.default_branch.length).toBeGreaterThan(0);

  await repositoryPage.openRepositoryUrl(body.html_url);

  await expect(page).toHaveURL(body.html_url);
  await expect(
    repositoryPage.repositoryNameLink(githubData.repository.name),
  ).toBeVisible();
});
