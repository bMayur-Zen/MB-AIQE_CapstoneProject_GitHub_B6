# Implemented Project Features

This inventory describes features present in the current GitHub UI/API automation project. It is based on the capstone brief and the implementation in the repository.

## Implemented

| Feature | Implementation |
|---|---|
| Playwright and TypeScript framework | Playwright Test runs the TypeScript suites against the configured Chromium project. |
| Centralized enums | `config/enums.ts` defines environment-variable names, API path segments, HTTP headers, GitHub media type, authorization scheme, and HTTP status codes used by the framework. |
| Page Object Model | `src/pages/` contains `BasePage` and page objects for GitHub search, profiles, and repositories. |
| Custom fixtures | `src/Fixtures/fixtures.ts` provides `searchPage`, `profilePage`, `repositoryPage`, `githubApi`, and `captureScreenshot` to tests. |
| API service layer | `src/services/GitHubApiService.ts` centralizes GitHub REST API requests for repository details, repository lists, authenticated-user checks, and repository operations. |
| Environment configuration | `config/env.ts` loads `.env` with dotenv, validates the configured HTTP/HTTPS URLs, and reads optional credentials, storage state, and the write-test flag. |
| Example environment file | `.env.example` documents the supported environment variables using placeholders rather than real credentials. |
| JSON test data | `test-data/github.json` stores shared repository, profile, and API values used by tests. |
| API response guards | `src/utils/githubApiResponseGuards.ts` validates unknown response data before test code accesses its fields. |
| Screenshot utility | `src/utils/screenshot.ts` captures and attaches screenshots for tests that use the screenshot fixture. |
| UI test coverage | `tests/ui/github-ui.spec.ts` covers public repository search, a public profile, and public repository details. |
| API test coverage | `tests/api/github-api.spec.ts` covers public repository details, a bounded public repository list, a not-found response, and an optional authenticated-user check. |
| Combined API/UI coverage | `tests/combined/github-ui-api.spec.ts` uses public API data to validate a repository in the browser. |
| Guarded repository CRUD test | `tests/combined/github-private-repo-Revised.spec.ts` creates a uniquely named private repository, reads and updates it, then attempts verified cleanup. It is opt-in. |
| Playwright reporting | The configuration uses the list and Allure reporters locally; CI also generates the Playwright HTML report and captures traces on the first retry. |
| Allure commands | `npm run allure:generate` generates an Allure report; `npm run allure:open` opens it locally. `pretest` clears previous Allure results. |
| GitHub Actions | `.github/workflows/playwright.yml` runs read-only tests on pushes and pull requests, and has a manually dispatched authenticated job on the default branch. |
| Report artifacts and Pages | CI uploads test/report artifacts. An Allure report is eligible for GitHub Pages deployment on a successful default-branch push when the report artifact exists. |
| Responsible AI disclosure | `AI_USAGE.md` describes AI-assisted development, human review, validation, privacy, and security practices. AI is not used at runtime by the tests. |

## Not implemented or currently empty

| Feature | Current status |
|---|---|
| `DataUtil` module | **Not implemented.** Test values are static and imported directly from `test-data/github.json`; a separate generator/helper is not currently needed. |
| Runtime AI integration | **Not implemented.** AI assistance is documented as part of development, but the test framework does not call an AI model. |
| Authenticated browser scenario for private repository CRUD | **Not implemented in the active test suite.** The active write-capable CRUD scenario uses API requests; the API-to-UI scenario covers a public repository. |

## Configuration and safety notes

- Read-only CI sets `GITHUB_ENABLE_WRITE_TESTS=false`.
- Authenticated tests require valid `GITHUB_USERNAME` and `GITHUB_TOKEN` values.
- The write-capable test also requires `GITHUB_ENABLE_WRITE_TESTS=true`.
- The manual CI job obtains credentials and browser-state data from the protected `github-authenticated-tests` environment.
- Keep `.env`, tokens, and authenticated browser-state files private and out of version control.
