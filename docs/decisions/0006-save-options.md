# 0006: Save options in the browser

Status: accepted, 2026-12-23. Extends [0004](0004-local-only-storage-and-offline.md), which said only counts are saved.

## Context
Options went back to their defaults on every visit, so someone practicing the infant scale or NT cases had to choose them again each time.

## Decision
- The five option checkboxes are saved in `localStorage` under `gcs-options`, separate from statistics. Nothing is sent anywhere.
- Defaults come from the `checked` attributes in `index.html`. A missing or unreadable option uses its default.
- "Reset progress" deletes statistics only, not options.

## Consequences
The names saved are the checkbox ids, so renaming one returns it to its default.
