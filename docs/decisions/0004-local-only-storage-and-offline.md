# 0004: Local-only storage and offline use

Status: accepted, 2026-12-23.

## Context
Practice happens on a phone, often with poor signal. Statistics are useful, but accounts and servers need upkeep.

## Decision
- Statistics stay in the browser's `localStorage`. Nothing is sent anywhere.
- Only counts are saved: asked and right for each component, and seen and missed for each finding id. The data has a version number, and unreadable data is ignored.
- A small hand-written service worker (`sw.js`) caches the app for offline use and serves from that cache first.
- The cache version is a hash of the app's files. A test fails, and prints the right value, when it is out of date.
- An update waits until every open copy of the app is closed, so files from two versions never mix.
- The worker is not used on localhost, where cached files would hide edits. To test it locally, open http://gcs.localhost:8000.

## Consequences
- Statistics do not move between devices, and clearing browser data deletes them.
- Every change to an app file also needs the new `VERSION` in `sw.js`.
- After an update, people see the old version once more before getting the new one.
