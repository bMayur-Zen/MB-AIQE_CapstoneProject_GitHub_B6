# GitHub UI and API Automation with Playwright

An end-to-end test automation project built with Playwright and TypeScript. The project tests public GitHub UI flows and GitHub REST API endpoints, combines API and UI validation in one scenario, and supports a guarded authenticated repository lifecycle test.

## Features

- Public UI tests for repository search, user profiles, and repository pages
- Public REST API tests for repository details, repository lists, and 404 responses
- Optional authenticated API validation
- Combined API-to-UI repository validation
- Optional private-repository create, verify, and delete flow
- Page Object Model for reusable UI interactions
- Custom Playwright fixtures for Page Objects, API services, and screenshots
- Centralized TypeScript enums for environment variables, API segments, headers, media types, and HTTP statuses
- Environment-based `.env` configuration with credential validation
- Type-safe environment configuration
- JSON test data
- Chromium desktop execution
- Parallel test execution
- Screenshots for test results
- Playwright HTML reports and Allure reports
- GitHub Actions CI with separate read-only and authenticated jobs

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript/TypeScript runtime |
| Playwright Test | Browser and API test framework |
| TypeScript | Type-safe test implementation |
| Chromium | Browser used for UI tests |
| Allure | Detailed test reporting |
| GitHub Actions | Automated CI execution |
| dotenv | Local environment configuration |

## Project Structure

```text
.
|-- .github/workflows/playwright.yml  # Read-only and authenticated CI jobs
|-- config/
|   `-- env.ts                        # Environment URL and credential configuration
|-- src/
|   |-- Fixtures/
|   |   `-- fixtures.ts               # Custom Playwright fixtures
|   |-- pages/
|   |   |-- BasePage.ts               # Shared navigation and path handling
|   |   |-- SearchPage.ts             # GitHub repository search
|   |   |-- ProfilePage.ts            # GitHub user profile
|   |   `-- RepositoryPage.ts         # GitHub repository page
|   |-- services/
|   |   `-- GitHubApiService.ts       # GitHub REST API request methods
|   `-- utils/
|       |-- githubApiResponseGuards.ts
|       `-- screenshot.ts
|-- scripts/
|   `-- clear-allure-results.cjs      # Clears Allure result files before a run
|-- test-data/
|   `-- github.json                   # Shared repository, profile, and API test data
|-- tests/
|   |-- api/
|   |   `-- github-api.spec.ts        # Public and authenticated API tests
|   |-- ui/
|   |   `-- github-ui.spec.ts         # Public UI tests
|   |-- combined/
|   |   |-- github-ui-api.spec.ts     # API response verified through the UI
|   `-- combined/github-private-repository.spec.ts
|-- .env.example                      # Example environment variables
|-- playwright.config.ts              # Browser, timeout, reporter, and CI settings
|-- package.json
`-- tsconfig.json
```

## Prerequisites

- Node.js 22 or later
- npm
- Internet access to GitHub
- Chromium installed through Playwright

On Windows, the following commands use `.cmd` where npm or npx PowerShell script execution is blocked:

```powershell
npm.cmd --version
npx.cmd playwright --version
```

## Installation

Clone the repository and install dependencies:

```powershell
git clone https://github.com/bMayur-Zen/MB-AIQE_CapstoneProject_GitHub_B6.git
cd MB-AIQE_CapstoneProject_GitHub_B6
npm.cmd ci
npx.cmd playwright install chromium
```

For Windows systems that also require browser system dependencies, run:

```powershell
npx.cmd playwright install --with-deps chromium
```

## Environment Configuration

Copy the example environment file:

```powershell
Copy-Item .env.example .env
```

The default public configuration is:

```dotenv
GITHUB_BASE_URL=https://github.com
GITHUB_API_URL=https://api.github.com
```

These values can be overridden in `.env`. `.env` and `.auth/` are ignored by GitHub because they can contain secrets or authenticated browser state.

## Public Test Coverage

### UI Tests

The [UI specification](tests/ui/github-ui.spec.ts) contains:

1. **Repository search**
   - Opens GitHub repository search
   - Searches for `microsoft/playwright`
   - Verifies the exact search result
   - Opens the repository
   - Verifies the repository URL and name

2. **Public user profile**
   - Opens the `github` profile
   - Verifies the profile URL
   - Verifies the `GitHub` heading

3. **Public repository details**
   - Opens `microsoft/playwright`
   - Verifies the repository name
   - Verifies the page title

### API Tests

The [API specification](tests/api/github-api.spec.ts) contains:

1. Retrieves repository details and validates `full_name`, `html_url`, and `default_branch`
2. Retrieves a bounded list of public repositories and validates response items
3. Requests a nonexistent repository and validates the 404 response
4. Optionally retrieves the authenticated user

### Combined Test

The [combined UI/API test](tests/combined/github-ui-api.spec.ts):

1. Retrieves `microsoft/playwright` through the REST API
2. Validates selected response fields
3. Opens the API-provided `html_url` in Chromium
4. Verifies the repository name in the UI

## Running Tests

Run the complete test suite:

```powershell
npm.cmd test
```

Run one test directory:

```powershell
npm.cmd test -- tests/ui
npm.cmd test -- tests/api
npm.cmd test -- tests/combined
```

Run one test file:

```powershell
npm.cmd test -- tests/ui/github-ui.spec.ts
```

Run tests in Playwright UI mode:

```powershell
npm.cmd run test:ui
```

Run tests with a visible browser:

```powershell
npm.cmd run test:headed
```

Run tests against a named project:

```powershell
npm.cmd test -- --project=chromium
```

## Reporting

The default local setup prints test results in the console and creates Allure results.

Generate an Allure report:

```powershell
npm.cmd run allure:generate
```

Open the Allure report:

```powershell
npm.cmd run allure:open
```

In CI, Playwright HTML reports, Allure reports, traces for failed retries, and test artifacts are generated under:

- `playwright-report/`
- `allure-results/`
- `allure-report/`
- `test-results/`

## Architecture

### Page Objects

Reusable browser interactions live in `src/pages/`. Test files should contain scenario intent and assertions, while Page Objects contain navigation and locators.

For example, `SearchPage.openRepositorySearch()` builds the GitHub search URL and `RepositoryPage.repositoryNameLink()` creates a resilient role-based locator.

### Fixtures

[tests/fixtures.ts](tests/fixtures.ts) extends Playwright's base fixture set with:

- `searchPage`
- `profilePage`
- `repositoryPage`
- `githubApi`
- `captureScreenshot`

### API Service

[GitHubApiService](src/services/GitHubApiService.ts) centralizes REST endpoints and HTTP headers. It includes public repository requests, repository list requests, authenticated-user requests, and guarded repository creation/deletion methods.

### Response Validation

Unknown API JSON is validated by [response guards](tests/helpers/githubApiResponseGuards.ts) before fields are accessed. This prevents runtime errors and confirms that GitHub returned the expected response shape.

### Test Data

Shared test values are stored in [test-data/github.json](test-data/github.json), including:

- Repository owner and name
- Repository search query
- Public profile name and username
- API repository list limit
- Deliberately nonexistent repository name

## Authenticated Tests

Authenticated tests are not enabled by default.

To run authenticated tests locally:

1. Use a dedicated GitHub test account.
2. Create a fine-grained token with only the permissions required by the test.
3. Create an authenticated Playwright browser state file:

   ```powershell
   New-Item -ItemType Directory -Force .auth
   ```

4. Configure `.env`:

   ```dotenv
   GITHUB_USERNAME=dedicated-test-account
   GITHUB_TOKEN=your-token
   GITHUB_ENABLE_WRITE_TESTS=true
   GITHUB_STORAGE_STATE=.auth/github.json
   ```

5. Run the authenticated suite:

   ```powershell
   npm.cmd test -- tests/api/github-api.spec.ts tests/combined/
   ```

Write-capable repository tests require `GITHUB_ENABLE_WRITE_TESTS=true`. The CI read-only job sets it to `false`, so these tests are skipped before checking for credentials; the manually dispatched authenticated job enables them and supplies the test account credentials.

The private-repository test:

- Creates a uniquely named private repository
- Verifies it through the API and browser
- Deletes it after verification
- Attempts cleanup after assertion failures
- Reports setup and cleanup failures separately when possible
- Disables Playwright tracing because it handles authenticated state

Never commit `.env`, `.auth/`, browser storage-state JSON files, or GitHub tokens.

## GitHub Actions CI

[.github/workflows/playwright.yml](.github/workflows/playwright.yml) provides:

### Read-only job

Runs automatically for pushes and pull requests.

- Checks out the source
- Installs Node.js 22
- Installs dependencies
- Installs Chromium
- Runs the complete suite with write tests disabled
- Generates Allure output
- Uploads HTML, Allure, trace, and test-result artifacts
- Deploys Allure results to GitHub Pages for pushes to the default branch

### Authenticated job

Runs only by manual workflow dispatch on the default branch and in the protected `github-authenticated-tests` environment.

Required GitHub Actions secrets:

- `GH_TEST_USERNAME`
- `GH_TEST_TOKEN`
- `GH_TEST_STORAGE_STATE_BASE64`

The workflow decodes the browser state into an ignored local file and runs only the API and combined test directories.

## Test Configuration

[playwright.config.ts](playwright.config.ts) configures:

- Test directory: `tests`
- Browser project: Chromium desktop
- Fully parallel execution
- One retry in CI
- Two workers in CI
- 30-second local test timeout
- 45-second CI test timeout
- 5-second local assertion timeout
- 10-second CI assertion timeout
- Trace on the first retry
- List, Allure, and HTML reporters

## Troubleshooting

### Chromium is missing

```powershell
npx.cmd playwright install chromium
```

### PowerShell blocks npm or npx scripts

Use `npm.cmd` and `npx.cmd`, as shown throughout this README.

### An authenticated test is skipped

Verify all of the following:

- `GITHUB_ENABLE_WRITE_TESTS=true`
- `GITHUB_USERNAME` is configured
- `GITHUB_TOKEN` is configured
- `GITHUB_STORAGE_STATE` points to an existing browser-state JSON file

### GitHub API rate limiting occurs

Public unauthenticated API requests can be rate limited. Re-run later or use GitHub Actions at a less frequent time.

### A UI assertion fails

Inspect the Playwright HTML report and attached screenshot. If tracing was enabled for the run or retry, the trace can be opened in Playwright Trace Viewer.

## Security Guidelines

- Do not commit credentials or storage-state files
- Use a dedicated test account for write tests
- Use a fine-grained token with minimum required permissions
- Keep write tests disabled unless explicitly needed
- Avoid broad-scope or personal-account tokens
- Do not print, attach, or upload secrets
- Cleanup only repositories created by the test

## AI Usage

See [AI_USAGE.md](AI_USAGE.md) for the project's AI-use disclosure and responsible-AI practices.
