# 0004: Local-only storage and offline use

Status: accepted, 2026-12-23. Statistics are built; offline use is not yet (step 6 of the plan).

## Context
Practice happens on a phone, often with poor signal. Statistics are useful, but accounts and servers need upkeep.

## Decision
- Statistics stay in the browser's `localStorage`. Nothing is sent anywhere.
- Only counts are saved: asked and right for each component, and seen and missed for each finding id. The data has a version number, and unreadable data is ignored.
- A small hand-written service worker caches the app for offline use.

## Consequences
- Statistics do not move between devices, and clearing browser data deletes them.
- The service worker cache needs a version change whenever files change, or users keep the old copy.
