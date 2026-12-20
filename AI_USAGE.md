# AI Usage and Responsible-AI Practices

## Project use of AI

This project is a deterministic Playwright and TypeScript test suite for GitHub's UI and REST API. It does not call an AI model or use AI to make decisions while tests run.

AI coding assistance has been used during development to explain and troubleshoot Playwright and GitHub Actions configuration, help refine test code and documentation, and interpret test results. For example, AI assistance helped validate the private-repository CRUD test flow and correct its requests to use the configured GitHub API origin.

## Human review and verification

- Project maintainers remain responsible for design decisions, reviewing changes, and accepting test results.
- Review AI-suggested code for correctness, maintainability, and alignment with the project's safety requirements before merging or submitting it.
- Run relevant tests and inspect their results; AI-generated explanations are not proof that behavior is correct.
- Authenticated write tests must use a dedicated test account and a least-privilege token. Confirm that cleanup only removes resources created by the test.

## Privacy and security

- Never include personal access tokens, `.env` contents, browser cookies, Playwright storage-state files, or other credentials in AI prompts.
- Keep credentials in ignored local environment files or GitHub Actions secrets. Do not print or commit them.
- Use sanitized logs and examples when asking AI tools for troubleshooting help.

## Limitations

AI suggestions can be incomplete or outdated, and test results can vary with GitHub availability, rate limits, permissions, and UI changes. Verify guidance against the current GitHub and Playwright documentation and validate changes in the project environment.
