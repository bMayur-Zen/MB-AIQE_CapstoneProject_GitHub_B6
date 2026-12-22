# Implemented API Automation Scenarios

The project tests GitHub REST API behavior through Playwright's API request fixture and the reusable `GitHubApiService`. The API tests use shared values from [`test-data/github.json`](../test-data/github.json), response guards from `src/utils/`, and status codes from `config/enums.ts`.

## Read-only public API scenarios

These scenarios are implemented in [`tests/api/github-api.spec.ts`](../tests/api/github-api.spec.ts).

| Scenario | Request | Main assertions |
|---|---|---|
| Retrieve public repository details | `GET /repos/microsoft/playwright` | Expects `200 OK`; validates the response shape, full name, canonical GitHub URL, and non-empty default branch. |
| Retrieve a bounded public repository list | `GET /users/github/repos?per_page=5` | Expects `200 OK`; validates the list shape, confirms it is non-empty and no larger than the requested limit, and checks representative repository fields. |
| Handle a missing repository | `GET /repos/microsoft/{nonexistentRepository}` | Expects `404 Not Found`; validates the error response and its `Not Found` message. |

These requests do not require credentials and are included in the regular read-only test run.

## Optional authenticated API scenario

The authenticated-user scenario in `tests/api/github-api.spec.ts` sends `GET /user` with a bearer token. It expects `200 OK`, validates the response shape, and compares the returned login with `GITHUB_USERNAME`.

It is skipped unless both `GITHUB_USERNAME` and `GITHUB_TOKEN` are configured. The token must be valid; a non-empty value alone does not establish authentication.

## Guarded repository CRUD scenario

[`tests/combined/github-private-repo-Revised.spec.ts`](../tests/combined/github-private-repo-Revised.spec.ts) exercises a private repository lifecycle using API requests:

1. Creates a uniquely named private repository and expects `201 Created`.
2. Reads the repository and checks its name and ID.
3. Updates its description and issues setting, then reads it again to verify the changes.
4. Before cleanup, verifies the repository identity to avoid deleting an unrelated repository.
5. Deletes the repository, expects `204 No Content`, and verifies a subsequent request returns `404 Not Found`.

This write-capable scenario is skipped unless `GITHUB_ENABLE_WRITE_TESTS=true`. It requires a valid `GITHUB_TOKEN` from a dedicated test account with permission to create and delete the test repository. Cleanup is attempted in a `finally` block when the test has confirmed that creation succeeded.

## Shared API implementation

- [`src/services/GitHubApiService.ts`](../src/services/GitHubApiService.ts) provides repository detail, repository-list, authenticated-user, create, and delete requests.
- `config/enums.ts` centralizes API path segments, headers, media type, authorization scheme, environment variable names, and expected HTTP status codes.
- `src/utils/githubApiResponseGuards.ts` validates response objects before tests read their properties.
- The combined public API-to-UI scenario is documented in [`UI_Automation_Scenarios.md`](UI_Automation_Scenarios.md).

## Run the API scenarios

Run the API spec, including the authenticated check if credentials are configured:

```bash
npm test -- tests/api/github-api.spec.ts
```

In PowerShell, run the guarded CRUD scenario only when using a dedicated account and valid credentials:

```powershell
$env:GITHUB_ENABLE_WRITE_TESTS = "true"
$env:GITHUB_TOKEN = "your-token"
npm.cmd test -- tests/combined/github-private-repo-Revised.spec.ts
```

Do not commit tokens or put them in logs. In GitHub Actions, configure credentials as secrets in the protected `github-authenticated-tests` environment.
