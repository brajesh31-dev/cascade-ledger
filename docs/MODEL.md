# Bounded cascade model

Cascade Ledger models one explicit educational fragment of author CSS. Every editable rule contains exactly one valid declaration, one approved selector, one property, one fixed color value, one importance flag and one enabled flag. The four invented sample elements are p#lead.note.emphasis, p#aside.note, span#tag.emphasis and span#caption.note. Element IDs are unique. Selectors are single simple or compound selectors only: every component must match the same subject element. There are no selector lists, combinators, pseudo-classes, pseudo-elements, attribute selectors, namespace rules or nesting.

## Selector catalogue

| Selector | ID | Class | Type | Matching subjects |
|---|---:|---:|---:|---|
| * | 0 | 0 | 0 | all |
| p | 0 | 0 | 1 | lead, aside |
| span | 0 | 0 | 1 | tag, caption |
| .note | 0 | 1 | 0 | lead, aside, caption |
| .emphasis | 0 | 1 | 0 | lead, tag |
| p.note | 0 | 1 | 1 | lead, aside |
| .note.emphasis | 0 | 2 | 0 | lead |
| #lead | 1 | 0 | 0 | lead |
| #lead.note | 1 | 1 | 0 | lead |
| #tag | 1 | 0 | 0 | tag |
| #aside | 1 | 0 | 0 | aside |
| p.emphasis | 0 | 1 | 1 | lead |

A universal selector contributes zero specificity. A type selector contributes one type, a class one class, an ID one ID. Compound specificity is the sum of these fields, not a decimal number. The model compares specificity lexicographically, so a single ID dominates any number of classes within ordinary specificity ordering. The test oracle uses a numeric representation only because this deliberately bounded catalogue and six-rule limit ensure no field can carry into the next position.

## Rank and winner selection

For each property, a constant authored universal normal declaration precedes all editable declarations: color coal (#24262a), background-color linen (#f6efde). This is an actual modeled declaration, not a browser default or inheritance result. Its internal source index is −1; displayed source order is zero. A user-added universal normal declaration of the same property wins a tie because it appears later.

For each enabled declaration of the relevant property whose selector matches the selected element, compute rank (important, ID, class, type, source index). Compare from first field through last. Return the candidate whose tuple is greatest. A normal ID loses to an important type declaration in this one-origin unlayered case. Between important declarations the same specificity and source-order comparisons apply. Ties in all fields cannot occur for distinct editable declarations because source indexes differ. Stable rule IDs are labels, not order weights. Moving a row changes its index and may change a tie.

The trace includes the base and every editable declaration. Reasons are assigned in order: disabled, different property, selector does not match, winner, lower importance, lower specificity, earlier source order. The first applicable reason is displayed. A rule may have multiple potential disqualifications; this ordered diagnostic is a teaching explanation rather than an exhaustive list of all possible differences.

The two properties are evaluated independently. No shorthand expands into both, no custom property or variable is involved, and palette values are fixed valid six-digit hex colors. Selecting a different property resets that rule's value to the authored base token for the new property, avoiding an invalid cross-palette state. This reset is an editor choice, not CSS behavior.

## Worked trace

At the start, p matches lead and aside; .note matches lead, aside and caption; .emphasis matches lead and tag; #lead matches only lead. R4 wins lead color because (1,0,0) is higher specificity than (0,1,0). R5 wins lead background because the other editable declarations target color. Disable R4 and R3 wins its class tie by later source order. Move R3 from position three to position two and R2 now wins. Mark R1 important, and it wins regardless of the normal ID. Enable R4; it still loses to the important R1. Mark R4 important, and specificity decides again in favor of R4. Undo restores the previous flag state.

For the tag, only .emphasis among the default color declarations matches; no editable background declaration matches. The base provides linen rather than an assumed inherited value. For the blank edition, the base wins both properties for every subject. All four visual slips use independently evaluated model results and fixed palette classes. They are a visualization of the model, not an arbitrary CSS editor.

## Independent test paths

The native model test manually specifies selector match sets and specificity triples independently from the model's selector objects. Its finite score packs importance in a higher decimal place and each specificity field and source position below it without carry, valid only because the maximum counts and positions are bounded. It checks all 12×12 selector pairs, four importance combinations, four targets and two properties for 4,608 results.

The separate hosted browser oracle uses independently specified literal selector strings and a fixed real sample DOM. For each pair and property it authors real CSS rules on a test-only isolated page, with the authored universal base first. Chromium computes the actual color via getComputedStyle for every subject. Its 4,608 calculated native results are compared to the model's expected hex value converted to RGB. The fixture does not derive its real CSS selectors or palette values from the model. It also exercises the actual UI through loopback, checking visual computed colors and user interactions.

## Exclusions and bounded state

This is one unlayered author origin only. It deliberately omits other origins, layer priority, animations, transitions, stylesheets with invalid declarations, specificity of functional pseudo-classes, selector lists, scopes, inline declarations, presentational hints, inheritance, default/initial values, custom properties, shorthand, resets and actual document tree interactions. It does not claim CSS conformance, universal browser parity or correctness outside the included catalogue.

Every editable declaration has an ID r1–r6, unique in the currently edited rulebook, allowed property, fixed palette and Boolean enabled/important flags. Native controls provide only these options. Add selects the first unused ID; removal deletes exactly that item; reorder exchanges adjacent positions and refuses out-of-bounds moves. No-op changes do not create undo entries. Undo is a bounded 24-snapshot history of previous edit states, while edition selection or Reset replaces the working state and restores the initial selected element and property trace. No actual user CSS, HTML, script, documents or external data enters the model.
