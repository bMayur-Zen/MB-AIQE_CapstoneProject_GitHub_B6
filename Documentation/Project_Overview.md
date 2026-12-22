# GitHub UI and API Automation — Project Overview

## Project summary

This capstone project implements a maintainable end-to-end automation framework for GitHub using Playwright and TypeScript. It validates GitHub's public web UI and REST API, demonstrates reusable framework design, and runs tests in GitHub Actions.

The project is aligned with the objectives in the [capstone brief](../Artifacts/CapstoneProject_GitHub_UI_API.docx). It focuses on test automation and framework engineering; it does not automate or replace GitHub itself.

## Application under test

- **Web UI:** [https://github.com](https://github.com)
- **REST API:** [https://api.github.com](https://api.github.com)

## Objectives

- Automate meaningful UI and API scenarios with clear assertions.
- Apply the Page Object Model and a shared `BasePage` for browser interactions.
- Centralize API calls in a reusable service layer.
- Manage configuration and test data separately from test logic.
- Capture screenshots and publish test reports.
- Run read-only tests automatically and protect write-capable tests behind explicit authentication and configuration.
- Use AI assistance responsibly, with human review and test validation.

## Implemented coverage

### UI tests

The UI suite verifies public repository search, a public user profile, and public repository details. Page objects encapsulate the navigation and locators used by these scenarios.

### API tests

The API suite checks public repository details, a bounded list of public repositories, and a not-found response. An authenticated-user check is available when GitHub credentials are configured.

### Combined and write-capable tests

- A combined read-only scenario retrieves public repository information through the API and validates it in the browser.
- A separately guarded API CRUD scenario creates a uniquely named private repository, checks and updates it, then verifies its deletion. It is skipped unless write tests are explicitly enabled and a valid token is configured.

## Framework architecture

```text
.
├── .github/workflows/playwright.yml
├── config/
│   ├── enums.ts
│   └── env.ts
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
│   ├── combined/
│   └── ui/
├── scripts/
├── playwright.config.ts
├── package.json
└── tsconfig.json
```

- **Configuration:** `config/env.ts` loads and validates the GitHub UI/API URLs and optional credentials.
- **Enums:** `config/enums.ts` centralizes environment-variable names, API path segments, HTTP headers, media type, authorization scheme, and status codes.
- **Fixtures:** `src/Fixtures/fixtures.ts` provides page objects, the API service, and screenshot support to tests.
- **Page Object Model:** `src/pages/` contains the shared base page and GitHub page objects.
- **API service:** `src/services/GitHubApiService.ts` centralizes API request methods and headers.
- **Utilities:** `src/utils/` contains API response guards and the screenshot attachment helper. Test data is stored as JSON in `test-data/github.json`; a separate `DataUtil` module is not implemented because test values are currently static.
- **Tests:** `tests/` separates API, UI, and combined scenarios.

## Technology and reporting

The project uses Node.js, TypeScript, Playwright Test, Chromium, dotenv, and Allure. Playwright produces console results and Allure results locally; CI also produces an HTML report, test results, and retry traces.

## Running the tests

Install dependencies and Chromium:

```bash
npm ci
npx playwright install chromium
```

Run the complete suite:

```bash
npm test
```

Run a specific suite:

```bash
npm test -- tests/ui
npm test -- tests/api
npm test -- tests/combined
```

Generate an Allure report:

```bash
npm run allure:generate
```

## Continuous integration

The [Playwright workflow](../.github/workflows/playwright.yml) runs read-only tests on pushes and pull requests with write tests disabled. A separate authenticated job is manually dispatched from the default branch and uses secrets from the protected `github-authenticated-tests` environment. On a successful push to the default branch, an available Allure report can be uploaded for GitHub Pages deployment.

## Security and responsible AI

- Use a dedicated test account for authenticated or write-capable tests.
- Keep tokens, `.env`, and authenticated browser state out of version control and logs.
- Never share credentials or browser state with AI tools.
- Review AI-assisted changes and verify them with tests; AI output is not proof of correctness.

See [AI_USAGE.md](../AI_USAGE.md) for the project's AI-use disclosure and responsible-AI practices.
