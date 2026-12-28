# Cascade Ledger

![Original letterpress proof slips](site/proof.svg)

**A local printed-style proof bench for a small, exact CSS cascade model.** Edit an ordered sheet of declarations and watch the ink and paper colors of four fictional elements change. Every result includes a winning rule and a complete reason ledger for a selected property. This is an educational subset, not a general CSS parser, browser rendering engine or standards-compliance checker.

## Start locally

Node 20+ runs the native model tests without a third-party package. Serve the static folder over ordinary HTTP.

```sh
npm test
python3 -m http.server 8080 --directory site
```

Open http://localhost:8080/. Direct file URLs are unsupported because the edition catalogue is fetched locally over HTTP. The application uses no runtime libraries or outside service. The prepared actual-browser gate compares the model against independent native CSS declarations in a test-only document; see [testing](docs/TESTING.md).

## Compose a proof

The four invented subjects are `p#lead.note.emphasis`, `p#aside.note`, `span#tag.emphasis` and `span#caption.note`, shown as individually selectable print slips. The two independent properties are color (ink) and background-color (paper), both with deliberately fixed palettes. An always-present universal normal declaration provides coal ink and linen paper before all editable declarations.

The opening edition contains five declarations, ordered from top to bottom.

| Rule | Selector | Property | Value | Specificity (ID, class, type) |
|---|---|---|---|---|
| R1 | p | color | rust | 0,0,1 |
| R2 | .note | color | moss | 0,1,0 |
| R3 | .emphasis | color | violet | 0,1,0 |
| R4 | #lead | color | indigo | 1,0,0 |
| R5 | .note | background-color | sage | 0,1,0 |

For the lead paragraph, R4 wins color and R5 independently wins background-color. The receipt labels R2 as lower specificity and R5 as a different property when tracing color.

1. Turn off R4. R2 and R3 both match, with equal importance and specificity; R3 is later, so violet wins.
2. Move R3 up one position. R2 is now later and moss wins. The displayed row order, winning receipt and actual proof colors update immediately.
3. Mark R1 as important. Despite its type-only selector, it outranks the normal class declarations. Enable R4 again: R1 remains dominant by importance. Mark R4 important too, and its higher specificity wins among important declarations.
4. Undo returns to the previous declaration state. Reset returns to the current edition. The six-editable-rule cap and 24-snapshot history keep the exercise bounded.
5. Select the Emphasis tag. R3 matches, R4 does not, and the universal base provides linen because .note does not match. Change the trace property to see the separate background ledger.
6. Choose Blank edition, then add an all-selector coal color declaration. Its equal specificity and later source order beat the base. Change property to background-color: the value automatically resets to the valid linen token, then choose Mist to see the paper change independently.

Rules retain stable IDs even after moving; the position shown beside each ID is the actual source order. Editing uses finite native selections and checkboxes, never a text box for arbitrary HTML or CSS.

## Model and native oracle

```text
fixed specimen + enabled declarations
                  |
  match selector / choose same property
                  |
 importance → ID → class → type → source order
                  |
      winner + reason for every candidate
           /                         \
 model palette proof              text receipt
                  |
 independent test-only native CSS comparison
```

For each property, the model compares lexicographic tuples containing importance, ID count, class count, type count and source position. A greater earlier field dominates every following field. The authored universal base is assigned source position zero (displayed), editable positions start at one. Importance is boolean and only one unlayered author origin is present. Rules that are disabled, target another property or do not match the selected element cannot win.

The visible proof renders the model's bounded palette through fixed CSS classes, not dynamically injected declarations. The separate browser test fixture constructs a real DOM with the literal subject IDs/classes and real CSS selectors, applies independently authored declaration pairs and compares native computed colors against the model in 4,608 cases. This is intentionally different from checking the model's own output strings. It does not prove general CSS coverage. [Model reference](docs/MODEL.md) explains the mathematical and browser oracles and the exact exclusions.

## Standards and challenge context

The conceptual inspiration is the official [W3C TPAC 2025 Kobe hackathon report](https://www.w3.org/blog/2025/what-happens-when-you-put-developers-standards-and-sushi-in-one-room/), specifically its small CSS playground theme. This original application is not an entrant, submitted project, award winner, participant adaptation or endorsed implementation; no participant work, event code or artwork was used.

Technical definitions are based on the [Selectors Level 4 specificity section](https://www.w3.org/TR/selectors-4/#specificity-rules), a W3C Working Draft, and [CSS Cascading and Inheritance Level 5 cascade sorting](https://www.w3.org/TR/css-cascade-5/#cascade-sort), a Candidate Recommendation Snapshot. The project deliberately excludes many parts of the real cascade, including layers, origin variation, scope, inline styles, inheritance, initial values, shorthand, invalid values, selectors with combinators or pseudo-classes, and animations/transitions. No standards text is copied into this repository. See [provenance](docs/PROVENANCE.md).

## Verified source preview

The [live proof bench](https://brajesh31-dev.github.io/cascade-ledger/) was verified at the exact [source baseline 69626bf](https://github.com/brajesh31-dev/cascade-ledger/commit/69626bfa265e08a653512695d452f1bc2197d2e6). [Pages verification](https://github.com/brajesh31-dev/cascade-ledger/actions/runs/52349762596) and [CodeQL](https://github.com/brajesh31-dev/cascade-ledger/actions/runs/52349763136) passed. The hosted browser gate completed the separate 4,608-case native CSS computed-style oracle and eight responsive interaction journeys. All ten direct public paths matched their expected bytes; an unknown route returned the exact custom HTTP 404.

Actual live interaction confirmed R4 indigo and R5 sage for the default Lead proof. Disabling R4 selected R3 violet; moving R3 up selected R2 moss; marking R1 important selected rust. Re-enabling R4 without importance retained rust, and marking R4 important selected indigo. Reset restored indigo ink and sage paper. These checks demonstrate the finite precedence model, not all possible CSS behavior.

The recorded security review showed zero open CodeQL, malware, Dependabot and secret-scanning alerts. See [testing and verification](docs/TESTING.md) for exact evidence and limits. Neither this sample nor the successful checks establish standards compliance or comprehensive security certification.

## Maintain the edition

- [Bounded selector and cascade model](docs/MODEL.md)
- [Official source and invented data provenance](docs/PROVENANCE.md)
- [Accessibility and keyboard behavior](docs/ACCESSIBILITY.md)
- [Testing and deployment](docs/TESTING.md)
- [Security and privacy](SECURITY.md)
- [Contribution guidance](CONTRIBUTING.md)
- [Support](SUPPORT.md)
- [Rights notice](NOTICE.md)

No arbitrary HTML/CSS input, upload, backend, accounts, telemetry, storage, credentials or external computation. Refresh discards editor state. Source preview only; no separate reuse license or release/registry action is included.
