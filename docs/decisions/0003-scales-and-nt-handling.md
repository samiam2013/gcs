# 0003: Scales and not-testable handling

Status: accepted, 2026-12-23

## Context
Wording varies between sources, there are several pediatric scales, and local practice differs for components that cannot be tested.

## Decision
- **Adult scale:** current terms from glasgowcomascale.org ("to pressure", "words", "sounds"), with the older terms shown alongside.
- **Infant scale:** the modified scale in the Merck Manual. The Adelaide scale on glasgowcomascale.org is different and is not used.
- **Age:** infant scenarios use 6 to 11 months (old enough to babble and reach), and standard-scale scenarios use 9 years and up. This avoids ages where the choice of scale is debatable. Merck gives no cutoff; its "children" column matches the standard scale.
- **NT:** record NT, never 1, and give no total when any component is NT.
- **Total:** optional in typed documentation, but checked when given. The three components are required, because a total alone hides which one is impaired.
- **"T" suffix** (such as `10T`): recognized, but explained as a local convention rather than accepted.
- **Limb paralysis** is not an NT cause for motor, because the best response from any limb counts.

## Sources
- https://glasgowcomascale.org/gcs-aid/ and https://glasgowcomascale.org/faq/ (read 2026-12-23)
- https://www.merckmanuals.com/professional/multimedia/table/modified-glasgow-coma-scale-for-infants-and-children (read 2026-12-23)
- Motor definitions (hand above the clavicle; rapid versus slow stereotyped flexion): seen only in search summaries of the [GCS assessment aid](https://www.glasgowcomascale.org/downloads/GCS-Assessment-Aid-English.pdf) and a [nursing textbook](https://pressbooks.library.torontomu.ca/assessmentnursingmain/chapter/glasgow-coma-scale-2/). Check these against your course text.

## Consequences
Local protocol may differ, especially for NT and the infant scale. Change `js/scales.mjs` and `js/score.mjs` if so, and record it here.
