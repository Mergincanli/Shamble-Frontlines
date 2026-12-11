# STATUS: the dashboard; at most 6,000 bytes, no line over 160 characters
_Its caps, in Mustafa's DOCS-DIET words of 7 December (his paste into the builder chat of the two diets):
"at most 6,000 bytes and no line over 160 characters, table rows included";
"at most 6 KB, normal line lengths — never stuff paragraphs onto single lines again".
"A lane's pull request does not touch STATUS: it changes only when the phase, a lane's seat or what waits on me changes."
"Each builder reads STATUS.md and its own lane's status file, not every other lane's." The old file whole: `docs/archive/STATUS-to-2026-12-09.md`._
_"old N": line N of the old STATUS, which is line N + 3 of that file._

## Phase
- **v2 phase 0** (`docs/V2_PHASE0_BRIEF.md`; the rebuild: `docs/VISION_V2.md`). The six decision drafts (`docs/adr/0001` to
  `0006`) stay Proposed, but for ADR 0002's part 1 (his SCOPE (a)). Slice 1's plan: `docs/reports/2026-11-17-build-plan-slice-1.md`.
- **The day guard has an open security finding** (R4-1, Critical, open on main): one command form can hide a program from
  its reading. Its fix is the guard change-set (`docs/status/kit.md`). Until then, his interim rule:
  "git and gh always start their own command, with no other program in front of them."
- **The legacy game is frozen** (critical fixes only); legacy phase 0 stays PARTIAL until his Windows run.
- **Main:** his wall is on (only his account updates main: `docs/TECHNICAL.md`, "Main's wall"). A merge needs a pull request
  with gate, smoke and toolchain green, all three required (read 2026-12-09). A pull request of Markdown under `docs/` only
  (`docs/LOOK_V2.md` aside) skips toolchain's long work (CI-DIET, #111). Approved unattended work: the Night queue, issue #16.

## Lanes (who holds each; its state and open items stand in its file)
- Lane 1, walk, aim and shoot: Builder V10. `docs/status/lane-1.md`
- Lane 2, previews and the economy scene: Builder V5. `docs/status/lane-2.md`
- Lane 3, the level tool: its own builder chat. `docs/status/lane-3.md`
- The rules lane (the rules builder's lane): the Rules Builder. `docs/status/rules.md`
- The picture track (lane 2's): its own chat. `docs/status/picture.md`
- The netcode test (#40, a draft): its own chat. `docs/status/netcode.md`
- Kit, guard and CI: the Guard fix chat; step 2.3's chat stays stopped. `docs/status/kit.md`
- The decision drafts and the documents to revise: `docs/status/drafts.md`

## Next (each lane's open work: its own file)
1. His order (ORDER (b), 2026-11-10): his unit walk of 2026-11-09 (a docs change-set: `docs/UNITS.md` §0 and LOOP_V2), then
   the Slice 1 note, each in a fresh chat.
2. v2's order of work: `docs/ROADMAP.md`. The netcode proof test (#40) goes on; step 2.3's chat stays stopped.
3. Lane 2, by his order of 2026-11-25: `docs/status/lane-2.md`.
4. The guard fix, by his SPEED-ORDER (b): the review tracks, then one guard change-set with R4-1's fix and GUARD-KIT, each
   plan first.

## Waiting on Mustafa (an item named by its file stands there, one line)
- 3A-RUST-REPORT (decision): His go before anything is reported to the Rust project (mul_add in WebAssembly). old 39
- ACCT-3 (decision): His third account: its roles and its CLAUDE.md line, his to give. old 39
- (decision) Legacy (frozen): his five old checks and acts, listed at the end of STATUS_ARCHIVE.md's Phase. old 43
- lane-1.md: the aim line's Brave list and its defaults; the trigger's Brave list and its defaults; UPRIGHT-MARK;
  the sights floor; ROADS-ROOM; a tab back while D is held; the 0.3 m aim distance.
- lane-2.md: the 2b page's picks; his checklist step 4; TR-END; PHC-PROBE-MAIL; the deploy token (from 2027-02-18); Part 15's
  four requests.
- lane-3.md: L1-GO's reading (#92); E3's zip, optional; AD-E2B-4; AD-E2B-7; B1-MODES; B1-LEAP; the fairness panel.
- rules.md: INCOME-TAIL, LEADER-PICKS, OVERCAP, RELAY, SWITCHES-2BLC, PICK-IDLE, PICK-WAIT, SPLIT-PICK-GAP; the defaults of
  respawn and of the rules builder; his unit walk; the design session's questions.
- picture.md: O1; O2; the coat's motion; the checker's two defaults; textures on models.
- netcode.md: OQ-0006-22; ABL-PREDICT; VISION-RULE; #40's run plans and cost caps, the laptop and the desktop, the Mac; the Safari check's own pull request.
- kit.md: FU-P4b, ROUTINE-MERGE, OTHER-AGENTS, DEP-NOTES-FILE, kit-v2-2 finding 4, NS-FIRST, NS-TRAILER, SD-N6, FF-DRAW.
- drafts.md: PM-WORDING (with PM-0004-39), 3A-PART7-POINTER, and each item for his acceptance at the drafts' revision.

## Routines (last read 2026-11-10 with the routines API; that read whole: `docs/archive/STATUS_ARCHIVE.md`, "Routines")
- Night shift: enabled, hourly from 00:10 to 06:10 Amsterdam. PR Advisor: enabled, at 07:45, 13:45 and 19:45 Amsterdam, a
  schedule only, never pull-request events.
- (decision) Old night-shift routine, disabled: deleting it (and its session) is his to do. old 49

## Open findings and marks
- Each lane's open findings and marks, and his open decisions: its file above. The guard findings, in class words, and
  kit-v3-3's stated limits L1 to L4: `docs/status/kit.md`. Every security finding stays listed, at every severity.
- The determinism debts: legacy's wall-clock reads (`docs/status/drafts.md`) and its shared `Math.random`
  (`docs/archive/STATUS_ARCHIVE.md`, "Decisions pending: the rest"). Older risks: the same archive, "Open bugs and risks".
- Legacy (frozen): 3a's ranked list of open bugs (PR #15). old 111
- Legacy (frozen): bot navigation bugs (collider slack, replan storm, A* node cap). old 111
- Legacy (frozen): the editor and map bugs listed in the archive. old 111
- Legacy (frozen): the first-deploy tutorial lists controls that no longer exist. old 111
