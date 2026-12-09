# Card: Shoot's first half, "the SMG at dummies"; its first pull request, "the gun fires" (lane 1: Builder V10, seated in on 9 December 2026)
_Overwritten, never appended. Written 2026-12-09 13:20 UTC: seat-in done, no plan delta written yet, no code._
## Goal
His GUN-FIRST (a) of 9 December 2026 (to be recorded in `docs/DECISIONS.md` by script in the first docs step): after
the aim line, lane 1 builds all of Shoot's first half in three pull requests, then slopes and the end of Walk, then
the small change-set behind Shoot's first half (BUILT-LAST (b), EASED (a)). The stand-in sound moves into the first
pull request. Stop lines, in counted lines of code and tests: "the gun fires" 9,350 (his); "the dummy and the hit"
6,600 (his); "the walkers and the punch" 2,400 (his Advisor's, size only); slopes 3,300 (his).
## Branch
`claude/sleepy-feynman-9iu1ee` (the session's branch, standing in for `cs/<slug>`), from main
11c1077fa7ebf55f836ecd2f9c8190883c9eddb7. The work copy is the worktree `.gate/shoot-1` (local branch `v10-shoot-1`,
pushed by name to the branch above); the start folder stays at 11c1077f and holds no commit of this seat. A read-only
worktree `.gate/aim-114` stands at #114's head 1ce9b840dce9c52634d210104fc2d454af1c9049 for the plan's reads.
## Last pushed commit
This card's own commit, the first on the branch.
## State
- The aim line is not on main: `crates/sim/src/shot.rs` is absent at 11c1077f; #114 is open at 1ce9b840, READY posted
  by Builder V9. So no code of Shoot yet (his item 6g): revision 9 of the plan and its two reads, against #114's head.
- The plan, revision 8: `git show 94055a82546a118eafe38dd023ab327edd88191e:.checkpoints/cs4c-soldier/plan-shoot-1.md`
  (sha256 df7e3256...66d6, checked). 4d's plan, revision 11: the same commit, `plan-4d.md` (sha256 6211de30...0a78, checked).
- Builder V9 has named no hand-over commit. Read instead: Builder V8's hand-over at e2dbd17a
  (`.checkpoints/cs4d-aim-line/handover/`: README, his saved messages) and V9's cards at 0747408b and 693241eb.
- Notes live outside git, in this container's `.gate/notes/shoot-1/` (the plan delta, the reads, the rulings). The card
  will name each note's sha256 once it exists.
## Done
The guard check (asked, denied by him); the first report; the reads of his item 3 except those named under Next.
## Next, in order
1. The status thread; three questions to his Advisor (below).
2. Targeted reads at #114's head: `crates/sim/src/shot.rs`, `packages/client/src/cast/`, lane 1's STATUS rows and open
   lines, 4d's plan sections 4, 6 and 8, the saved Export's `smg` row under `content/source/`.
3. Revision 9 of the Shoot plan, a delta on revision 8, in `.gate/notes/shoot-1/`: built on the aim line, not on
   slopes; the sound in the first pull request (Web Audio, no audio file; how a test holds it without a speaker);
   GUN-FIRST quoted by script; the shot against A2-REACH, AIM-REFERENCE, AIM-CLOSE-WHERE and what the aim line built;
   which Export the SMG's row is read from (EXPORT-NEW of 3 and 5 December); the preview link in place of the zip;
   NC-6 from #114's text (a made-up command can name any point as a shape aim); his point of 2 December ("blocks
   sight" and "stops shots" are two marks: one line to him on size before step 1); the DECISIONS entries step 0 owes
   (GUN-FIRST, Shoot's seven answers, EXPORT-NEW's numbers half); the sums per piece, the darker aim line and the
   sound as their own lines. AIM-REFERENCE and risk 8 are designed before the second pull request, not the first.
4. The advisor agent's review of revision 9. Then the plan's two reads (netcode-architect, rust-reviewer), then the
   size summed again. If the first pull request's sum at 3.3 times passes 9,350: stop before any code and ask his
   Advisor; the first piece to move out is the darker aim line, to the second pull request; the sound stays.
5. Only once the aim line is on main: main taken in by a merge in `.gate/shoot-1`, then step 0 (docs) and step 1.
## Open questions (to his Advisor on the board; none for Mustafa)
- LOOK-BUILD: whether lane 1's two build lines for the look test page are built, and where the request stands.
- AGENTS: where the words of item 7 of his message of 8 December to Builder V9 are (no commit reachable here holds
  them; V9's card has one line of paraphrase). No agent is called before that is answered.
- QUEUE-ORDER: in which order the map file's room for roads (ROADS-ROOM (a)) and ALLOC-BROWSER's plan go, with sizes.
## Slips (this seat's own, none refused, all reads)
Before the card: several git reads chained in one shell command or run behind another program; two files written in
one command (scratch copies of the two plans); one board read with a changed page size, which is not one of the given
commands. From here: one git or gh call per command, first on its line; one written file per command; board commands
with only their placeholders changed.
## HAND-OVER
Nothing in git but this card. **The board add-on is active** (nothing of it in git or the notes). At a seat move the
notes are packed as Builder V8 did (README, SHA256SUMS, no board content, sources as `.txt`).
