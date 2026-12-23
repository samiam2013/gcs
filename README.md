# GCS Practice

Practice scoring and documenting the Glasgow Coma Scale at [gcs.wtf](https://gcs.wtf). Works on a phone, and offline after the first visit.

**For training only.** Follow your course and local protocol when treating patients. The practice findings were written by an AI (Claude) and have not been reviewed by a clinician.

## Modes
- **Scenario:** read a patient description and score eye, verbal and motor.
- **Drill:** score one finding at a time.
- **Document:** type the score as you would in a report, such as `E3 V3 M4 = 10`.

Options add an infant scale, not-testable (NT) cases and a timer. Progress and options are saved only in your browser.

## Run it
Needs Python 3, with nothing to install:

```
./open.sh
```

## Test it
Needs a recent version of Node, with nothing to install:

```
node --test
```

After changing an app file, one test fails and prints the new `VERSION` to put in `sw.js`.

## How it is built
Plain HTML, CSS and JavaScript, with no packages and no build step. The reasons are in [docs/decisions](docs/decisions).

| To change | Edit |
|---|---|
| Practice findings and explanations | `js/findings.mjs` |
| Scale criteria | `js/scales.mjs` |
| Call descriptions and plausibility rules | `js/generate.mjs` |

## Publish it
1. In your GitHub account settings, under Pages, verify the domain. This stops others from claiming it on GitHub.
2. In the repo settings, under Pages, choose "Deploy from a branch", then `main` and `/ (root)`.
3. Enter the custom domain there, then add the DNS records from [GitHub's guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
4. Turn on "Enforce HTTPS" once it is available. Offline use needs HTTPS.

## Sources
- [Glasgow Coma Scale](https://glasgowcomascale.org/): standard scale and NT rules
- [Merck Manual](https://www.merckmanuals.com/professional/multimedia/table/modified-glasgow-coma-scale-for-infants-and-children): infant scale

Details are in [decision record 0003](docs/decisions/0003-scales-and-nt-handling.md).
