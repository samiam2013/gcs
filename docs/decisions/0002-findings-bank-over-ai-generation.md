# 0002: Build scenarios from a findings bank

Status: accepted, 2026-12-23

## Context
Practice needs variety, but a wrong answer key would teach wrong scoring.

## Decision
- `js/findings.mjs` holds short findings, each with a fixed score and explanation.
- `js/generate.mjs` combines one finding per component with a call description.
- Compatibility rules reject implausible combinations.
- Totals are chosen evenly from 3 to 15, then a combination with that total is chosen. Choosing combinations evenly would favor whichever totals have the most combinations.
- The random source is a parameter, so tests are repeatable.

## Consequences
- Every answer can be reviewed by reading one file.
- The prose is plainer than hand-written stories.
- The findings and compatibility rules were written by Claude, not copied from a clinical source. They need review by someone with clinical training.
