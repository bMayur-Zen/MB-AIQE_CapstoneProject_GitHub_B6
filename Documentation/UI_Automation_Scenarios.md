# Implemented UI Automation Scenarios

The project has three standalone public UI scenarios and one combined API-to-UI scenario. They use Playwright Test with the Chromium project and reusable page objects from `src/pages/`.

## Standalone UI scenarios

All three scenarios are implemented in [`tests/ui/github-ui.spec.ts`](../tests/ui/github-ui.spec.ts) and use shared values from [`test-data/github.json`](../test-data/github.json).

| Scenario | Actions | Main assertions |
|---|---|---|
| Search for a public repository | Search for `microsoft/playwright`, confirm the result, and open it. | The search result is visible; the browser reaches the expected repository URL; the repository name link is visible. |
| Validate a public user profile | Open the `github` profile. | The browser reaches the expected profile URL and the `GitHub` profile heading is visible. |
| Verify public repository details | Open `microsoft/playwright`. | The repository name link is visible and the page title matches `microsoft/playwright`. |

## Combined API-to-UI scenario

[`tests/combined/github-ui-api.spec.ts`](../tests/combined/github-ui-api.spec.ts) first retrieves public repository information through the GitHub API, then navigates to the returned `html_url`.

It verifies that:

- The API returns `200 OK` and a valid repository response.
- The repository full name matches the configured test data.
- The returned URL belongs to the configured GitHub UI origin.
- A default branch is present.
- The browser URL matches the API-provided URL and the repository name is visible.

## Reusable UI support

- **Page objects:** `SearchPage`, `ProfilePage`, and `RepositoryPage` encapsulate interactions and locators; `BasePage` provides shared browser behavior.
- **Fixtures:** [`src/Fixtures/fixtures.ts`](../src/Fixtures/fixtures.ts) supplies the page objects and a screenshot-capture fixture to tests.
- **Screenshots:** UI scenarios request the screenshot fixture, which attaches a screenshot to the Playwright result.

## Run the UI scenarios

Run the standalone UI suite:

```bash
npm test -- tests/ui/github-ui.spec.ts
```

Run the combined API-to-UI scenario:

```bash
npm test -- tests/combined/github-ui-api.spec.ts
```

## Scope note

The active private-repository CRUD scenario is API-based and is guarded by `GITHUB_ENABLE_WRITE_TESTS`; it is not an authenticated UI scenario. The UI scenarios documented here use public GitHub pages.
