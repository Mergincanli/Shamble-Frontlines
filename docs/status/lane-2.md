# Lane 2: previews and the economy scene. Its state and open items; at most 10,000 bytes, no line over 160 characters
_Cap. Mustafa's point 7b of 7 December: "Each at most 10,000 bytes, with the same line rule"._
_Each item: its id (if it had one), its severity (if its source gave one), "security" for a security finding, the defect
in plain words, and "old N": line N of the old STATUS, which is line N + 3 of `docs/archive/STATUS-to-2026-12-09.md`._

## State
- Held by lane 2's builder chat: Builder V5 (before it Builder V2), by his order of 2026-11-25 (old 33).
- Merged: step 2.6, a preview link for every pull request (#72, its fix #89); the economy scene's four pull requests
  (#104, #105, #107, and #109, the scene's page, 2026-12-07); N4's fix, the production build's checks (#116, 2026-12-09).
  The picture track has its own file: `docs/status/picture.md`.

## Open items, one line each (a Low that is not a real defect has none: SMALL-FIX, `docs/DECISIONS.md`)
- #105 engine-architect L2 second half (Low): A file another crate compiles by #[path] escapes the crate wall. old 23
- #105 test-engineer Low 3 (Low): WebAssembly spec checks a run's amount only against its RUN_PAID. old 23
- #107 test-engineer Low 4 (Low): The spec checks a repair share only above 0. old 23
- #104 rust-reviewer L2 (Low, security): Bridge-only crate gets overflow checks only by the release catch-all. old 23
- (decision) 2b page look picks, defaults on his veto list (#109's text). old 23
- F3 (Low, security): N4's plan: a development build's page rules pass a prefixed <s:script> in .xhtml or .svg; .shtml, .xht, .xml are no page endings. old 24
- N4-S3 (Low, security): An .svgz file, a mark or page in UTF-16 or gzip bytes, and a folder name in another case pass the build checks. old 24
- TR-END (decision): Test repository clean-up (= PHC-TR-END): Access app and old account's key deletion, his to confirm. old 40
- (decision) Preview deploy token ends 2027-03-04: renewing it from 2027-02-18 is his act. old 40
- (decision) Part 15 to lane 2, with a request for its needs from the block. old 41
- (decision) Tell lane 2 which chat on his PC makes the model files. old 41
- (decision) The VFX chat's exports (a Part 15 lane request). old 41
- (decision) Pass the VFX findings on (a Part 15 lane request). old 41
- PHC-ACTIONS-READ (security): Preview workflow's 'actions: read' permission to be reconsidered. old 94
- PHC-ERROR-PATH (security): Deploy step's error path and the account printout (the ID masked only when equal). old 94
- PHC-SCRIPT-LOWS (security): Security Lows SA-R5 and SA-R6 of the hosting check's throwaway scripts, which left with its test repository. old 94
- ADR6-PAGES-RETENTION (Low): ADR 0006 still reads 'no cap on previews' where Pages keeps 30 days plus 100 newest. old 99
- ADR6-REVISIT-WORKERS: ADR 0006's 'Revisit when' line to take Cloudflare's Workers advice (his WORKERS-NEXT). old 99
- ADR6-ROLLBACK (Medium): ADR 0006: Rollback's trigger not aligned with the mark-fail rule; a move understated. old 99
- ADR6-WK-BIC: Any re-run of the hosting check on Workers sends a descriptive User-Agent. old 99
- TE-H (Low): Preview workflow lint misses six guards (log, metrics, permissions, script, paths). old 100
- TE-K: 'preview / tests' is not a required check and the gate does not read hosting/. old 100
- code beside the token (Low, security): Preview lint does not check code beside the token (shell, env hooks, containers). old 100
- PH-MERGE-REF: The preview is the build of the pull request merged into main, not of its head. old 101
- PHC-HEADER (mark): Header mark PM-0006-2 not met as written (the host's own header on one-off links). old 106
- his checklist step 4 (mark): His Brave verdict on hosting checklist step 4 (PM-0006-9), which needs the build count. old 106
- the build count (mark): Whether a direct upload counts against Pages' 500 builds a month (PM-0006-7). old 106
- M1 (security): Preview environment rule: a tag push is untested (M1). old 112
- M10: Step 2.6 check M10 unproven until the first live preview link. old 112
- M11: Step 2.6 check M11 unproven until the first live preview link. old 112
- M5: Step 2.6 check M5 unproven until the first live preview link. old 112
- M6: Step 2.6 check M6 unproven until the first live preview link. old 112
- M7: Step 2.6 check M7 unproven until the first live preview link. old 112
- M8: Step 2.6 check M8 unproven until the first live preview link. old 112
- M9: Step 2.6 check M9 unproven until the first live preview link. old 112
- PHC-PROBE-MAIL: Test repository's hourly probe fails after 2 December: switching it off is his to do. old 112
- (security) Step 2.6 risk 2: the wall with the stored key proven only by the first live upload. old 112
