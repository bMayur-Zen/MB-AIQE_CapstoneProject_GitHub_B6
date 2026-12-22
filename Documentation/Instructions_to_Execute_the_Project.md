# Instructions to Execute the Project

These instructions cover local setup and test execution on Windows PowerShell, optional authenticated runs, reporting, and GitHub Actions.

## Prerequisites

- Node.js 22 or later
- npm
- Internet access to GitHub

## 1. Install the project

From the project root, install the locked dependencies and Chromium:

```powershell
npm.cmd ci
npx.cmd playwright install chromium
```

If PowerShell permits the `npm` and `npx` commands directly, the `.cmd` suffix is optional.

## 2. Configure the environment

Create a local environment file from the example:

```powershell
Copy-Item .env.example .env
```

The public GitHub URLs are already configured in the example. No token is required for the public UI and API scenarios.

Keep `GITHUB_ENABLE_WRITE_TESTS=false` for normal runs. This prevents the private-repository CRUD test from creating or deleting repositories. The example file uses placeholder values for optional credentials; replace them only when intentionally running authenticated tests.

Never commit `.env`, tokens, or authenticated browser-state files.

## 3. Run tests

Run the complete suite:

```powershell
npm.cmd test
```

Run a specific suite:

```powershell
npm.cmd test -- tests/ui
npm.cmd test -- tests/api
npm.cmd test -- tests/combined
```

Run a specific spec:

```powershell
npm.cmd test -- tests/ui/github-ui.spec.ts
npm.cmd test -- tests/combined/github-ui-api.spec.ts
```

Run tests in Playwright UI mode or with a visible browser:

```powershell
npm.cmd run test:ui
npm.cmd run test:headed
```

The public UI tests require Chromium and internet access. Public API requests may be affected by GitHub availability or unauthenticated API rate limits.

## 4. Run authenticated tests (optional)

Use a dedicated GitHub test account. Add its username and a valid token to the ignored local `.env`:

```dotenv
GITHUB_USERNAME=your-test-account
GITHUB_TOKEN=your-token
GITHUB_ENABLE_WRITE_TESTS=false
```

With write tests still disabled, run the API spec to include the authenticated-user check:

```powershell
npm.cmd test -- tests/api/github-api.spec.ts
```

To run the repository CRUD test, explicitly set `GITHUB_ENABLE_WRITE_TESTS=true` in `.env` and run:

```powershell
npm.cmd test -- tests/combined/github-private-repo-Revised.spec.ts
```

This test creates, updates, and deletes a private repository. Use a valid token with the required permissions and a dedicated account. Set the flag back to `false` after the run. Do not enable write tests for ordinary CI pushes or pull requests.

## 5. Generate and open reports

Playwright writes Allure results during test runs. Generate and open the Allure report with:

```powershell
npm.cmd run allure:generate
npm.cmd run allure:open
```

The generated reports and test artifacts are written to `allure-results/`, `allure-report/`, `playwright-report/`, and `test-results/`. Each `npm.cmd test` run clears previous Allure results first, so generate or save any report you need before starting another run.

## 6. Run through GitHub Actions

The workflow at `.github/workflows/playwright.yml` runs read-only tests automatically on pushes and pull requests. It installs Node.js 22 and Chromium, runs `npm test`, and uploads reports and test artifacts. An Allure report can be deployed to GitHub Pages after a successful push to the default branch when the report artifact exists.

The authenticated job is manual:

1. Configure `GH_TEST_USERNAME`, `GH_TEST_TOKEN`, and `GH_TEST_STORAGE_STATE_BASE64` as secrets in the `github-authenticated-tests` environment.
2. Open **Actions → Playwright tests → Run workflow**.
3. Select the default branch and enable **Run authenticated tests**.

The token and browser state must belong to the dedicated test account. Never print or commit their values.
