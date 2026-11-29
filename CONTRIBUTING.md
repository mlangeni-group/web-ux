# Contributing to web-ux

Thank you for helping improve `@mlangeni-group/web-ux`. Contributions of code,
documentation, tests, and reproducible bug reports are welcome.

## Before You Start

- Search existing issues and pull requests before opening a new one.
- Open an issue before substantial or potentially breaking work.
- Keep pull requests focused on a single problem or feature.
- Be kind and follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Development Setup

The package requires Node.js 18 or newer. Node.js 24 is used by the project's
CI workflow.

```bash
git clone https://github.com/mlangeni-group/web-ux.git
cd web-ux
npm ci
```

Available validation commands:

```bash
npm test
npm run build
npm test && npm run build
```

The test suite uses Node's built-in test runner. `npm run build` creates the
ESM, CommonJS, and browser bundles.

## Making Changes

1. Create a focused branch from `main`.
2. Update implementation, documentation, declarations, or exports together
   when the public API changes.
3. Add or update focused tests for behavior being changed.
4. Run the complete local validation command before opening a pull request.
5. Ensure generated `dist/` output and `lib/types.d.ts` are current when needed.

When fixing browser behavior, include the relevant browser and version in the
pull request description. When changing AJAX or encryption behavior, document
security and backwards-compatibility implications.

## Reporting Bugs

Use the bug report issue form and include:

- A minimal, self-contained reproduction
- `@mlangeni-group/web-ux` and browser versions
- Expected and actual behavior
- Console output or sanitized request/response details
- Any relevant configuration

Do not include credentials, authentication cookies, private keys, customer
data, or tokens.

## Proposing Features

Use the feature request issue form. Explain the problem being solved, the
proposed API or behavior, alternatives considered, and compatibility concerns.
For API additions, include a short usage example.

## Pull Requests

Before submission:

- [ ] The change is focused and has a clear issue or motivation.
- [ ] Existing behavior has not changed unintentionally.
- [ ] Tests cover the fix or feature.
- [ ] Public documentation and TypeScript declarations are updated.
- [ ] `npm test && npm run build` passes locally.
- [ ] No generated artifacts contain unrelated changes.
- [ ] No secrets or private data are included.

Use the pull request template so maintainers can review intent and validation
quickly. Small documentation fixes do not require a new issue, but larger
documentation changes should mention the affected user workflow.

## Release Process

Maintainers publish from GitHub releases. CI validates pull requests and pushes
to the repository. Publishing builds the package with `npm publish --provenance`
and requires release approval.
