**Step j, four points before the first edit: the advisor agent's ruling (from main's `advisor.md`), head 2539ab25b64fbab3012445c038f7c06e9a14e84c**

**Verdict: APPROVE all four, with the conditions below.** Risk tier 1, unchanged. Nothing goes to Mustafa or his Advisor.

**What I checked myself** (reads only)
- `packages/e2e/node-names.d.ts:5-19` names only `node:fs`, `node:path`, `node:url` and `process`.
- `tests/node/sources.spec.ts:27` imports `typescript`, which the root `package.json:14` pins at 6.0.3.
- His fence (item 8 of 6 December, `his-words/mustafa-2026-12-06-for-builder-v8.md`) covers "a file another lane may also touch". That includes a declarations file lane 3's specs share.
- `cast/line.ts:164-176` gives 1 segment, 2 with the upright mark, 6, or 7.
- `paced.spec.ts:44` asserts `presses.echoed` is 0. `worker-link.ts:449-457` stops taking the echo during a replay and resets nothing.

**1. Type stripping: APPROVE (b), `ts.transpileModule`.** It needs no shared file, no experimental API and no new package; the package's own precedent is `sources.spec.ts:27`. The five files hold only syntax that erases (Node's stripper took them unchanged), so at target es2023 the transpile only erases types. The vector holds the arithmetic either way. Conditions:
- 1a. The options are one named constant. A comment names the type check's config the constant follows.
- 1b. For each file, the spec asserts 0 diagnostics (`reportDiagnostics: true`). It also asserts that the imports left are exactly the list you probed, so a new import fails loudly.
- 1c. The page is served `outputText` only, with no source map and nothing else.
- 1d. The spec's header and the summary say the tool changed from engine-architect's read (`module.stripTypeScriptTypes`), and why: the shared file and the experimental API.
- My condition 5's "fails, never skips" falls away: a missing package fails the file at its import.
- No line goes into `node-names.d.ts`.

**2. Firefox and bite (e): APPROVE.**
- Bite (e) runs in Chromium in the scratch tree.
- Firefox's proof is CI's run of the committed spec, whose changed-line checks (both sides) show that the compare names a difference there.
- The summary says plainly that bite (e) and the import map were not run in Firefox locally.
- Not fetching a Firefox and not pushing a bitten commit are both right.
- Pushing the rule spec first, as its own commit, is fine. Conditions: the gate passes first, and no needed `toolchain` run is going (your card's own rule: a push cancels it). If CI's Firefox run fails, come back.

**3. The segments: APPROVE, tightened.** My condition 4's "2 to 7" was wrong: I took it from the design note, not from `line.ts` (Low, mine).
- From one report read while he aims and the camera is steady, assert that `drawnSegments` is one of 1, 2, 6 or 7 (the only counts `line.ts:164-176` makes), not a range of 1 to 7.
- In the same read, `counters.lines` less the committed baseline equals `drawnSegments`.
- Before the press and after the release, 0, as ruled. The log line prints the number read.
- If the equality fails for a reason other than the line (for example the sights camera putting part of the world out of view), come back. Do not loosen it.

**4. The replay case's positive control: APPROVE, on a first page load before `ask()`'s own `goto`.**
- On that load, wait for `running` and his soldier. Then press below the readout, at the same place the replay case presses: segments above 0. Release: segments 0.
- `ask()`'s reload then clears the tally, so `verdict()`'s assertions stay as they are.
- About 6 s in all, inside J5's 60 s.

**Your notes, no ruling needed:** accepted. With only `three-picture.ts` implementing `Picture`, condition 1's file list for the two methods is `picture.ts` and `three-picture.ts`, plus `overlay/report.ts` and `report.test.ts` for the fields.

**Findings:** Low: my condition 4's count (corrected in 3). Nothing else.

**Not checked by me:** your `transpileModule` probe (diagnostics and imports), and CI's Firefox run, which has not happened yet. I ran nothing.

**Decisions needed:** none.

**For Mustafa:** nothing.
