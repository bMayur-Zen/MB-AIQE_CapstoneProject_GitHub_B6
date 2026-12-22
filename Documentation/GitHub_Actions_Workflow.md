# GitHub Actions Workflow

The project CI workflow is defined in [`.github/workflows/playwright.yml`](../.github/workflows/playwright.yml). It automates read-only testing on code changes, supports an optional authenticated run, publishes test artifacts, and can deploy an Allure report to GitHub Pages.

## Triggers and concurrency

- **Push:** starts the read-only job on pushed branches.
- **Pull request:** starts the read-only job.
- **Manual dispatch:** starts the read-only job. The optional `run_authenticated_tests` input defaults to `false`.
- A new run for the same workflow and Git ref cancels the previous in-progress run.

## Jobs

### Read-only UI and API tests

Runs on `ubuntu-latest` with a 20-minute timeout. It:

1. Checks out the repository.
2. Sets up Node.js 22 and npm caching.
3. Installs dependencies with `npm ci`.
4. Installs Playwright Chromium and system dependencies.
5. Runs `npm test` with `CI=true` and `GITHUB_ENABLE_WRITE_TESTS=false`.
6. Generates Allure output when results exist.
7. Uploads Allure, Playwright, and test-result artifacts with 14-day retention.

This job does not receive the dedicated authenticated-test secrets and keeps repository writes disabled.

### Deploy Allure report

This job depends on successful completion of the read-only job. It runs only when:

- The event is a push to the repository's default branch.
- The read-only job reported that `allure-report/index.html` exists and uploaded the Pages artifact.

It deploys the artifact using `actions/deploy-pages`. The job has `pages: write` and `id-token: write` permissions and uses the `github-pages` environment.

### Authenticated tests (manual)

This job runs only when the workflow is manually dispatched from the default branch and `run_authenticated_tests` is selected. It uses the protected `github-authenticated-tests` environment.

The following environment secrets are required:

- `GH_TEST_USERNAME` — login for the dedicated test account.
- `GH_TEST_TOKEN` — valid token for that account.
- `GH_TEST_STORAGE_STATE_BASE64` — base64-encoded Playwright storage-state JSON.

The job validates and decodes the browser state into the ignored `.auth/github.json` file, then sets `GITHUB_ENABLE_WRITE_TESTS=true` and runs:

```bash
npm test -- tests/api/github-api.spec.ts tests/combined/
```

It uploads authenticated-run reports and test artifacts with 3-day retention. The test account and token must be dedicated to automation; never print or commit the secret values.

## Workflow permissions

The workflow defaults to `contents: read`. The deployment job separately receives the Pages write and OIDC permissions needed to publish to GitHub Pages. The authenticated job has only `contents: read`; its API credentials come from environment secrets.

## Run the workflow manually

1. Add the required secrets to **Settings → Environments → `github-authenticated-tests`**.
2. Open **Actions → Playwright tests → Run workflow**.
3. Select the default branch.
4. Select `run_authenticated_tests` only when the dedicated account and all required secrets are ready.
5. Start the workflow and inspect the read-only and authenticated job reports separately.

Manual dispatch with the input left false runs only the read-only job. Pages deployment is not performed for manual dispatches or pull requests.
