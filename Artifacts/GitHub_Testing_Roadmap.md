# GitHub Application Testing Roadmap

## Goal

Build a maintainable Playwright + TypeScript framework that tests GitHub's public UI (`https://github.com`) and REST API (`https://api.github.com`), then runs reliably in GitHub Actions. Start with read-only checks; add authenticated write operations only after a dedicated test account and safe cleanup are in place.

## Current starting point

The project now has three public GitHub UI scenarios, three public API scenarios, an optional authenticated-user API scenario, a read-only combined UI/API scenario, a Chromium Playwright project, shared page objects, an API service layer, JSON test data, and a typed environment configuration module. Authenticated repository creation and CI remain future work. Continue incrementally rather than building all framework components before the first useful tests.

## Test scope and scenarios

### UI scenarios (minimum three)

| ID | Scenario | Main checks | Data / notes |
|---|---|---|---|
| UI-01 | Search for a public repository | Search results are shown; the expected repository link is present and navigates to the matching repository | Use a known public repository, e.g. `microsoft/playwright`; prefer role/label-based locators |
| UI-02 | Validate a public user profile | Profile heading/name and profile page load successfully | Use a stable public account; avoid asserting volatile counts or recent activity |
| UI-03 | Verify repository details | Repository name and key page content are visible after navigation | Use the same repository as UI-01; assert only durable, meaningful fields |

### API scenarios (minimum three)

| ID | Scenario | Main checks | Data / notes |
|---|---|---|---|
| API-01 | Retrieve repository details | `GET /repos/microsoft/playwright` returns 200; verify `full_name`, `html_url`, and a non-empty `default_branch` | Public, read-only |
| API-02 | Retrieve a user's repositories | `GET /users/microsoft/repos?per_page=5` returns 200 and a list; validate representative fields and item shape | Do not depend on result order or exact list size beyond the requested page bound |
| API-03 | Request a nonexistent repository | `GET /repos/{owner}/{unique-nonexistent-name}` returns 404 with GitHub's expected error shape/message | Use a deliberately improbable name; don't assert implementation-specific wording beyond stable fields |

The optional authenticated `GET /user` scenario runs when `GITHUB_USERNAME` and `GITHUB_TOKEN` are configured; it verifies the returned account login and is skipped otherwise. It is not required for the public read-only suite.

### Combined UI + API scenario

Preferred authenticated flow: create a uniquely named **private** repository through the API, open its `html_url` in the UI, verify its name/details, and delete it through the API in a `finally` cleanup path.

Before enabling this flow:

- Use a dedicated test account and a token with only the permissions needed to create/delete test repositories.
- Store the token in a local ignored `.env` file and in GitHub Actions secrets; never commit, print, screenshot, or send it to AI tools.
- Restrict cleanup to the uniquely named repository created by that test. Fail clearly if setup/cleanup fails.
- Keep the write test opt-in locally and separately controlled in CI until account permissions and cleanup have been verified.

The read-only combined scenario fetches a known public repository through the API, then navigates to its `html_url` and verifies the corresponding UI details. An opt-in private-repository create/verify/delete test is also available in `tests/combined/github-private-repository.spec.ts`; it is skipped unless `GITHUB_ENABLE_WRITE_TESTS=true`, credentials, and an existing authenticated storage-state file are configured. Enable it only with a dedicated test account and a least-privilege token; do not use a personal account or broad-scope token.

## Delivery phases

### Phase 1 — Establish reliable local execution

- Confirm Node.js, npm, Playwright, and Chromium installation.
- Add the GitHub UI and API origins to configuration; remove reliance on the local demo `baseURL`.
- Run one public read-only UI test and one API test end-to-end before expanding scope.
- Record repeatable local commands and required environment variables.

**Exit criteria:** tests run from a clean dependency install without relying on a locally hosted app.

### Phase 2 — Implement the minimum scenario set

- Add the three UI and three API scenarios above, with assertions on status, response fields, navigation, and business-relevant content.
- Keep public tests independent and safe to run in parallel.
- Prefer resilient locators and user-visible behavior over CSS selectors or implementation details.
- Avoid brittle checks for exact counts, dates, rankings, or other frequently changing GitHub data.

**Exit criteria:** all six read-only scenarios pass repeatedly; negative API behavior is verified.

### Phase 3 — Build reusable framework pieces

- **Configuration:** keep URLs in the typed `config/env.ts` module, load local overrides from `.env`, and keep `.env` ignored. `.env.example` contains placeholders only. Public tests use default GitHub URLs; authenticated tests call `requireGitHubCredentials()` to fail clearly when `GITHUB_USERNAME` or `GITHUB_TOKEN` is missing.
- **Test data:** keep stable owners, repositories, and search terms in JSON; separate mutable/generated data from shared fixtures.
- **UI:** introduce `BasePage` and focused page objects for search, profile, and repository pages; keep assertions in tests where practical.
- **API:** use the service layer's reusable request methods and validate response shape and business fields in tests.
- **Utilities:** implement `ScreenshotUtil` for failure evidence; add `DataUtil` only if repeated data-generation needs justify it.
- **Diagnostics:** retain Playwright traces on retry and capture screenshots on failure; don't capture secrets or sensitive account content.

**Exit criteria:** tests consume shared configuration/data and use the framework layers without obscuring their intent.

### Phase 4 — Add the combined flow

- Both the read-only and opt-in authenticated combined scenarios are implemented under `tests/combined/`.
- The write test disables tracing to avoid recording authenticated API request headers.
- Ensure cleanup runs when UI navigation or assertions fail.
- Verify created resources are private and uniquely identifiable; prevent cleanup from targeting any pre-existing repository.

**Exit criteria:** the combined test leaves no created resources behind and reports setup, assertion, and cleanup failures clearly.

### Phase 5 — CI, reporting, and hardening

- Implemented `.github/workflows/playwright.yml`: push/PR runs install dependencies and Chromium, execute the suite with writes disabled and no secrets, and publish HTML reports plus failure artifacts.
- Authenticated tests run only by manual dispatch on the default branch, after approval of the `github-authenticated-tests` environment. Configure environment secrets `GH_TEST_USERNAME`, `GH_TEST_TOKEN` (fine-grained and least-privilege), and `GH_TEST_STORAGE_STATE_BASE64` (the dedicated account's storage-state file encoded as Base64). Keep environment protection/reviewers enabled.
- CI uses two workers, one retry, bounded timeouts, retries-only traces, HTML reporting, 14-day read-only artifacts, and 3-day authenticated artifacts. The private-repository test also disables tracing.
- Validate the workflow on GitHub Actions and review any failures, rate limits, and uploaded artifacts before treating CI as complete.

**Exit criteria:** a clean GitHub Actions run installs its own browser, executes tests, and uploads useful reports even when tests fail.

### Phase 6 — Documentation and demonstration

- Document setup, environment variables, test commands, architecture, CI behavior, and troubleshooting in the project README.
- Include scenario/test-case coverage, sample reports/screenshots, responsible-AI checklist, and evidence of human review of AI-assisted changes.
- Prepare a short demonstration: explain a UI test, an API test, the service/POM structure, a report, and CI execution.

**Exit criteria:** another developer can set up and run the project from the README, and the capstone deliverables are ready to present.

## Suggested project structure

```text
src/
  Fixtures/
    fixtures.ts
  pages/
    BasePage.ts
    SearchPage.ts
    ProfilePage.ts
    RepositoryPage.ts
  services/
    GitHubApiService.ts
  utils/
    githubApiResponseGuards.ts
    screenshot.ts
tests/
  ui/
  api/
  combined/
config/
  env.ts
test-data/
  github.json
.env.example
playwright.config.ts
.github/
  workflows/
```

Keep scenario assertions in their spec files and reusable navigation/locators in page objects; put API request helpers in the service layer. Add `api/` and `combined/` specs when those scenarios are implemented rather than creating empty test placeholders. Adjust the structure to the project's scale; don't create empty abstractions solely to match a diagram.

## Execution and completion checklist

- [ ] Three meaningful public UI tests pass.
- [ ] Three meaningful public API tests pass, including a 404 case.
- [ ] At least one UI + API scenario passes; authenticated writes are guarded and cleaned up.
- [ ] Assertions cover status/navigation and relevant business fields, not just page load.
- [ ] Configuration, test data, POM/BasePage, API service layer, and screenshot evidence are in use.
- [ ] Secrets are excluded from source control, logs, traces, screenshots, and AI prompts.
- [ ] GitHub Actions installs dependencies and browsers, runs tests, and publishes reports.
- [ ] README, responsible-AI evidence, presentation, demo, and viva notes are prepared.

On Windows PowerShell, use `npm.cmd test` and `npx.cmd playwright install chromium` if the `npm`/`npx` PowerShell script shims are blocked by execution policy.
