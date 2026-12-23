# 0001: Static site with no dependencies

Status: accepted, 2026-12-23

## Context
The app should work on a phone. The project will sit untouched for long periods, and the owner wants no exposure to npm supply chain attacks.

## Decision
- Plain HTML, CSS and JavaScript modules, served exactly as written. No build step.
- No npm: no packages, `package.json`, lockfile, `npx`, CDN scripts or web fonts.
- Modules use `.mjs` so Node treats them as modules without a `package.json`.
- Tests use only Node's built-in `node:test` and `node:assert`.
- A Content-Security-Policy meta tag allows only same-origin files.

## Consequences
- Nothing to update or audit after a long break. Node is needed only to run tests.
- No component library or type checker; the UI code must stay small.
- The page must be served over HTTP. Browsers block modules opened from `file://`.
