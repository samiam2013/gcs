> Approved 2026-12-23. This is the original plan; later decisions are in [decisions/](decisions/).

# GCS practice web app

## Context
A new EMT wants to practice scoring and documenting the Glasgow Coma Scale. The repo holds only a README. The goal is a phone-friendly static page, usable offline, where every answer is known in advance and explained.

## Approach
Plain HTML, CSS and JavaScript modules, hostable on GitHub Pages as is. No framework or build step.

### Constraints
- **No npm:** no packages, `package.json`, lockfile, `npx`, CDN scripts or web fonts. Modules use `.mjs`, so Node runs them without a `package.json`. Tests use only Node's built-in `node:test` and `node:assert`.
- **Enforced in the browser:** a Content-Security-Policy meta tag allows only same-origin files.
- **Built to hibernate:** only standard web APIs, no CI actions, API keys or services to expire. The app runs without Node; Node is only for tests.
- **No screenshots:** Claude checks logic with tests; you review the look and feel and give feedback.

### Practice modes
| Mode | User does | Feedback |
|---|---|---|
| Scenario | Reads a vignette; picks E, V and M (or NT) | Per-component right/wrong, why, and the total |
| Drill | Sees one finding; picks its score | Immediate, with the neighboring score it is confused with |
| Documentation | Reads a vignette; types e.g. `E3 V3 M4 = 10` | Separates scoring, arithmetic and format errors |

- **Timer:** an optional toggle on any mode. It shows elapsed time and the session average; it never cuts off an answer.
- **Filters:** adult, infant, include NT cases.
- **Session summary:** accuracy per component and most-missed findings, saved in `localStorage` with a reset button.

### Scoring rules
- **Adult (also verbal children 2 and older):** E4 spontaneous, 3 sound, 2 pressure, 1 none. V5 oriented, 4 confused, 3 words, 2 sounds, 1 none. M6 obeys, 5 localizes, 4 normal flexion (withdrawal), 3 abnormal flexion, 2 extension, 1 none. Show older wording ("to pain", "inappropriate words") alongside, since US courses and forms may use it.
- **Infant (preverbal, under 2):** same eye scale. V5 coos/babbles, 4 irritable cry, 3 cries to pain, 2 moans to pain, 1 none. M6 moves spontaneously/purposefully, 5 withdraws to touch, 4 withdraws from pain, 3 abnormal flexion, 2 extension, 1 none.
- **NT:** never replaced with 1, and no total is given when any component is NT (e.g. `E4 VNT M6`). The feedback notes that some agencies use a "T" suffix, and to follow local protocol.
- **NT causes:** intubation/tracheostomy (V), eyes swollen shut (E), neuromuscular blockade (affected components). Limb paralysis alone is not a motor NT cause, because an unaffected limb may still be testable.
- **Best motor response** counts when the two sides differ; include findings that test this.

### Scenario generation
Pick a scale, setting and age, then one finding per component, and fill a vignette template. Each finding holds its text, score, explanation and tags.
- Compatibility rules reject implausible patients, such as oriented speech with no eye opening (unless E is NT), or obeying commands with abnormal posturing.
- Weight selection so middle scores appear often, and avoid immediate repeats.
- The random source is passed in, so tests are repeatable.

## Files
- `index.html`, `css/style.css`: single page, large tap targets, light/dark, keyboard accessible
- `js/scales.mjs`: adult and infant criteria, sources
- `js/findings.mjs`: findings bank, about 5 per score per scale, plus NT causes
- `js/generate.mjs`: templates, compatibility rules, selection
- `js/score.mjs`: totals, NT handling, parsing and checking typed documentation
- `js/stats.mjs`: session and saved statistics
- `js/app.mjs`: UI only
- `sw.js`, `manifest.webmanifest`: offline use and add to home screen
- `test/*.test.mjs`
- `docs/plan.md`: this plan
- `docs/decisions/`: short decision records (context, decision, consequences):
  - `0001-static-site-no-dependencies.md`
  - `0002-findings-bank-over-ai-generation.md`
  - `0003-scales-and-nt-handling.md`, with sources
  - `0004-local-only-storage-and-offline.md`
- `CLAUDE.md`: the no-npm and no-screenshot rules, test command, pointer to `docs/`
- `README.md`: fix "glascow", how to run, sources, and a training-only notice

## Order of work
1. `docs/` and `CLAUDE.md`
2. Scales, scoring and parser, with tests
3. Findings bank and generator, with tests
4. Scenario and drill modes
5. Documentation mode, timer, statistics
6. Offline support and README

Pause for your feedback after steps 4 and 5. Later decisions get a new record in `docs/decisions/`.

Work stays uncommitted unless you ask. GitHub Pages is a separate step.

## Sources and content check
- Adult terms, NT rule: https://glasgowcomascale.org/ (`/gcs-aid/`, `/faq/`)
- Infant criteria: https://www.merckmanuals.com/professional/multimedia/table/modified-glasgow-coma-scale-for-infants-and-children. So far seen only through search summaries; read this table directly and correct the criteria above before writing infant findings.
- **You:** compare the scales with your course text and local protocol, then read through `js/findings.mjs`. The wording of individual findings will be written by Claude, not taken from a clinical source.

## Verification
- `node --test`: every score has findings; totals run 3 to 15; any NT gives no total; the parser accepts common formats and rejects bad sums; thousands of generated scenarios break no compatibility rule.
- Search the repo for external URLs in loaded code, `package.json` and `node_modules`: none should exist.
- **You**, serving with `python3 -m http.server`, play each mode at phone width: right, wrong and NT answers, timer, reload keeps statistics, and offline reload works.
