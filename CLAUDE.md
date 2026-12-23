# GCS practice app

Static web app for practicing Glasgow Coma Scale scoring. See `docs/plan.md` and `docs/decisions/`.

## Rules
- No npm, ever: no packages, `package.json`, `npx`, CDN scripts or web fonts. Built-in Node modules are fine in tests.
- Do not take screenshots to check the UI. The owner looks at it and gives feedback.
- Record architecture decisions as a new numbered file in `docs/decisions/`.
- Scoring content must match the sources in `docs/decisions/0003-scales-and-nt-handling.md`. Do not change a score or criterion without a source.
- Finding ids in `js/findings.mjs` are stable: saved statistics will refer to them.

## Git workflow
- Work on a branch and open a PR for each major step. Never commit to `main`.
- Keep commits atomic: each one passes `node --test` and leaves the app working.

## Commands
- Test: `node --test`
- Run: `python3 -m http.server 8000 --bind 127.0.0.1`, then open http://localhost:8000
