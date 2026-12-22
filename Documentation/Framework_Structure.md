# Framework Structure

This document describes how the GitHub UI/API automation framework is organized and how its parts work together.

## Repository layout

```text
.
├── .github/
│   └── workflows/
│       └── playwright.yml
├── Artifacts/
│   ├── CapstoneProject_GitHub_UI_API.docx
│   └── GitHub_Testing_Roadmap.md
├── config/
│   ├── enums.ts
│   └── env.ts
├── Documentation/
│   ├── Framework_Structure.md
│   ├── API_Automation_Scenarios.md
│   ├── GitHub_Actions_Workflow.md
│   ├── Implemented_Features.md
│   ├── Instructions_to_Execute_the_Project.md
│   ├── UI_Automation_Scenarios.md
│   └── Project_Overview.md
├── scripts/
│   └── clear-allure-results.cjs
├── src/
│   ├── Fixtures/
│   │   └── fixtures.ts
│   ├── pages/
│   │   ├── BasePage.ts
│   │   ├── ProfilePage.ts
│   │   ├── RepositoryPage.ts
│   │   └── SearchPage.ts
│   ├── services/
│   │   └── GitHubApiService.ts
│   └── utils/
│       ├── githubApiResponseGuards.ts
│       └── screenshot.ts
├── test-data/
│   └── github.json
├── tests/
│   ├── api/
│   │   └── github-api.spec.ts
│   ├── combined/
│   │   ├── github-private-repo-Revised.spec.ts
│   │   └── github-ui-api.spec.ts
│   └── ui/
│       └── github-ui.spec.ts
├── AI_USAGE.md
├── .env.example
├── package.json
├── package-lock.json
├── playwright.config.ts
├── README.md
└── tsconfig.json
```

## Component responsibilities

| Component | Responsibility |
|---|---|
| `playwright.config.ts` | Selects the `tests/` directory, Chromium project, timeouts, worker/retry settings, and reporters. |
| `config/enums.ts` | Centralizes environment-variable names, API path segments, HTTP headers, media types, authorization scheme, and HTTP statuses. |
| `config/env.ts` | Loads environment settings, validates GitHub URLs, and exposes optional credentials and write-test configuration. |
| `src/Fixtures/fixtures.ts` | Extends Playwright fixtures with page objects, the API service, and screenshot attachment support. |
| `src/pages/` | Implements the Page Object Model. `BasePage` holds shared page behavior; the other page objects represent GitHub profile, repository, and search pages. |
| `src/services/GitHubApiService.ts` | Provides reusable requests to the GitHub REST API. |
| `src/utils/githubApiResponseGuards.ts` | Checks unknown API response values before tests access their fields. |
| `src/utils/screenshot.ts` | Captures and attaches screenshots to test results. |
| `test-data/github.json` | Stores shared repository, profile, and API test values. |
| `tests/` | Contains test scenarios, grouped by UI, API, and combined behavior. |
| `scripts/clear-allure-results.cjs` | Clears prior Allure results before a new test run. |
| `.github/workflows/playwright.yml` | Runs read-only CI tests and provides a separately gated manual authenticated job. |

## Test organization

- **`tests/ui/github-ui.spec.ts`** verifies public repository search, profile, and repository pages.
- **`tests/api/github-api.spec.ts`** checks public API responses and optionally checks the authenticated user.
- **`tests/combined/github-ui-api.spec.ts`** uses API data to validate a public repository in the browser.
- **`tests/combined/github-private-repo-Revised.spec.ts`** performs a write-capable repository CRUD lifecycle and is disabled unless explicitly enabled.

## Test execution flow

```text
playwright.config.ts
        │
        ▼
    tests/*.spec.ts
        │
        ▼
src/Fixtures/fixtures.ts
    ┌───┴──────────────┐
    ▼                  ▼
src/pages/        src/services/
    │                  │
    ▼                  ▼
GitHub web UI     GitHub REST API
    └──────┬───────────┘
           ▼
   assertions and reports
```

`config/env.ts` supplies URL and credential settings. `test-data/github.json` supplies shared test values. Response guards and the screenshot helper support test validation and reporting.

## Configuration and safety boundaries

- The default and CI test runs keep `GITHUB_ENABLE_WRITE_TESTS` disabled.
- Repository creation/deletion tests require explicit write-test enablement and a valid token.
- Authenticated CI runs only through the manually dispatched workflow on the default branch and use the protected `github-authenticated-tests` environment.
- Keep `.env`, tokens, and authenticated browser-state files private; do not commit or log them.

## Reports

Playwright and Allure results are written to generated output folders such as `playwright-report/`, `allure-results/`, `allure-report/`, and `test-results/`. CI uploads test artifacts and can deploy an available Allure report to GitHub Pages from the default branch.
