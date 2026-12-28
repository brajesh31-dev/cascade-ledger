# Verification and deployment

Run npm test using Node 20+ in the root. Eight native model/static tests verify twelve selector definitions and match sets, lexicographic ordering, default winners and trace reasons, 4,608 independent pair × importance × target × property oracle comparisons, edited order/importance/disabled cases, independent property changes, exact immutable undo snapshots, six-rule cap, invalid inputs, and an exact canonical link/CSP/private package assertion. The canonical test extracts one literal link attribute and checks entire URL equality. Syntax-check all four JavaScript source files with node --check; these are readable multiline developer sources, not a minified bundle.

The actual-browser gate uses an approved existing Chrome-family executable and pinned test-only playwright@1.62.1. In a permitted environment install the test package without lifecycle scripts or a browser installer, set CHROMIUM_PATH to the binary and run npm run test:browser. A missing executable fails the gate. The fixture serves static content over loopback at /cascade-ledger/ with an ephemeral port.

The independent native CSS oracle creates a separate test-only DOM with real element IDs, type names and class names. Literal selector strings and palette values are separately declared in the fixture. It applies actual CSS declarations in source order, preceded by the universal normal base, then calls Chromium's getComputedStyle on the four real sample elements. For all ordered pairs of twelve selectors, four importance combinations, four targets and two properties (12×12×4×4×2 = 4,608), the native computed RGB strings must match exact model expectations. This is distinct from model-only arithmetic and from the visual proof class rendering. The test-only style injection never occurs in the production runtime, and it accepts no user input.

Eight real interface journeys use widths 1280/768/390/320 and standard/reduced motion. They assert default winner and native visual computed color, keyboard disabling and moving a rule, equal specificity source-order tie, importance overriding ID, importance with specificity, undo/reset, proof selection and trace reasons, blank edition, Add keyboard/focus restoration, changing property/value, six-rule cap, deletion and undo from cap, and document overflow. A separate malformed-catalogue interception verifies retry and recovery before checking a real 404. Unexpected page errors fail ordinary journeys. Local model/static checks are distinct from actual browser verification; the recorded hosted execution is below.

Pinned Pages runs the model and native browser checks before uploading the site directory. Only the downstream deployment job receives Pages and identity-token writes. Separate CodeQL scans JS/TS and Actions with full SHA pins. The deployed site excludes test-only code, source package metadata and private administrative files. No runtime package, backend, secret, license/release or package registry operation is configured.

Troubleshooting: serve the HTTP folder rather than a direct file URL. If the edition catalogue fails, inspect catalogue.json and Retry. If a declaration does not win, inspect whether it is enabled, matches the subject, addresses the chosen property and outranks competitors. The paper and ink are separate properties, and the universal base is real modeled author CSS. No rule can be moved beyond its bounds; changing property resets the value palette. Reset restores the named edition and clears undo. The model does not check arbitrary user CSS or actual browser conformance.


## Recorded hosted baseline and real proof interactions

At exact source [69626bf](https://github.com/brajesh31-dev/cascade-ledger/commit/69626bfa265e08a653512695d452f1bc2197d2e6), [Pages run 52349762596](https://github.com/brajesh31-dev/cascade-ledger/actions/runs/52349762596) passed its verify job and deployment. The verify job includes the eight native model/static tests, the 4,608 independent native Chromium CSS computed-style/model comparisons and all eight width/motion interface journeys, together with the malformed-data retry and actual 404 fixture. The model-only suite includes a separate 4,608-case independent finite rank oracle; it is not the same measurement as the native CSS browser comparison. [CodeQL run 52349763136](https://github.com/brajesh31-dev/cascade-ledger/actions/runs/52349763136) also passed. Direct HTTP checks matched the expected bytes of all ten public static paths, and an unknown route returned the exact custom HTTP 404.

The following direct live proof interactions independently confirmed the intended precedence behavior:

| Action on Lead proof | Observed result |
|---|---|
| Open default Specificity ladder edition | R4 indigo ink, R5 sage paper |
| Disable R4 | R3 violet ink |
| Move R3 earlier, above R2 | R2 moss ink |
| Mark R1 important | R1 rust ink |
| Re-enable R4 without importance | R1 rust remains |
| Mark R4 important | R4 indigo ink |
| Reset | R4 indigo ink and R5 sage paper |

These are specific observed proof states. The standalone native oracle separately compares actual CSS computed values in an isolated test document with the finite model's expected values; the live proof visualization applies fixed validated palette classes. Neither method claims general CSS support, arbitrary-code execution, standards certification or coverage beyond the explicitly included selector, property, author-origin and rank domain.

At the recorded security check, CodeQL, malware, Dependabot and secret-scanning open alert lists were all zero. Repository state was observed with main-only branch configuration, zero open pull requests and issues, About website, sixteen topics, Discussions and automatic deletion of merged branches. These point-in-time observations are not guarantees of perpetual security or configuration state.

This documentation-only update preserves all runtime, original artwork, catalogue, tests, workflows and metadata outside the two changed documents byte-for-byte. No separate software reuse license, release, registry action or hackathon participation is asserted.
