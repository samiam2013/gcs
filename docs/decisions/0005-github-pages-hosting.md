# 0005: Host on GitHub Pages

Status: accepted, 2026-12-23. Not set up yet.

## Context
The app needs a public HTTPS address to work on a phone, including offline. Hosting should need no upkeep.

## Decision
- Publish the root of `main` with GitHub Pages, using "Deploy from a branch". No workflow file to maintain.
- Use a custom domain, planned to be `gcs.wtf`.
- `.nojekyll` makes Pages serve the files exactly as written.
- All paths are relative, so the app works at a domain root or in a subfolder.

## Consequences
- Merging to `main` publishes the change.
- Everything in the repo is served, including `docs/`.
- Progress is saved per address. Moving from `github.io` to the custom domain starts it from zero, so set up the domain first.
- If the domain lapses, the app goes offline for new visitors and someone else could register it.
