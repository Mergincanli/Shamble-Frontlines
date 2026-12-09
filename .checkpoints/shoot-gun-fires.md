# Card: Shoot's first half, "the SMG at dummies"; its first pull request, "the gun fires" (lane 1: Builder V10, seated in on 9 December 2026)
_Overwritten, never appended. Written 2026-12-09 13:50 UTC: revision 9 of the plan is drafted outside git; no agent has read it; no code._
## Goal
His GUN-FIRST (a) of 9 December 2026 (recorded in `docs/DECISIONS.md` by script in the first docs step): after the aim
line, lane 1 builds all of Shoot's first half in three pull requests, then slopes and the end of Walk, then the small
change-set behind Shoot's first half (BUILT-LAST (b), EASED (a)). The stand-in sound moves into the first pull
request. Stop lines, in counted lines of code and tests: "the gun fires" 9,350 (his); "the dummy and the hit" 6,600
(his); "the walkers and the punch" 2,400 (his Advisor's, size only); slopes 3,300 (his).
## Branch
`claude/sleepy-feynman-9iu1ee` (the session's branch, standing in for `cs/<slug>`), from main
11c1077fa7ebf55f836ecd2f9c8190883c9eddb7. The work copy is the worktree `.gate/shoot-1` (local branch `v10-shoot-1`,
pushed by name to the branch above); the start folder stays at 11c1077f and holds no commit of this seat. A read-only
worktree `.gate/aim-114` stands at #114's head 1ce9b840dce9c52634d210104fc2d454af1c9049 for the plan's reads.
The card is committed by hand (the saver script pushes only a branch whose local name is the remote's).
## Last pushed commit before this card: a8dfabab1a2a2a200bc7a5d244bc52e5852bc316 (the card's first form).
## State
- The aim line is not on main (`crates/sim/src/shot.rs` absent at 11c1077f; #114 open at 1ce9b840, READY posted by
  Builder V9). No code of Shoot before it is (his item 6g).
- **Revision 9 of the plan is drafted:** `.gate/notes/shoot-1/plan-shoot-1-r9.md`, 212 lines, sha256
  a7eace799cacf80fbc17f8fe6db2182cc8e7764c5d98cf68afe64ffc6346d870, a delta on revision 8 (`git show
  94055a82546a118eafe38dd023ab327edd88191e:.checkpoints/cs4c-soldier/plan-shoot-1.md`, sha256 df7e3256...66d6). His
  words of 9 December are filled into it by script (`fill-r9.mjs`) from his message saved from this chat's record
  (`his-words/mustafa-2026-12-09-for-builder-v10.md`, sha256 e20fc5ed...ac9f, without its board add-on).
- **Its sums before the reads** (bottom-up, then at lane 1's 3.3 times): "the gun fires" 2,515 and 8,300 against
  9,350 (revision 8's 2,270, plus the sound 210, plus the aim line's length becoming the gun's range 35): 12.6 % of
  room, where 4d's two reads added 53 %. The stop of his item 6c is expected to be live after the reads; the first
  piece out is the darker aim line (100 bottom-up, 330), the sound stays. "The dummy and the hit": 2,040 and 6,732
  against 6,600 on a rough count that no agent has read (NC-6's check and the cast that meets bodies are new in it):
  designed and summed before the second pull request. "The walkers and the punch": 554 and 1,828 against 2,400.
- **What revision 9 holds beyond his item 6a's list:** NC-6 (the aim line's security line: the server checks a
  shape aim; planned with the second pull request, the advisor agent to rule); his point of 2 December (the two
  marks: no size change; his one line follows the advisor agent's look); the DECISIONS entries step 0 owes (none of
  Shoot's codes is in `docs/` at #114's head; SLOPE-WHERE (b) is found in no file); no crosshair in this half and a
  hard end of the line at the range, as defaults for his veto; the sound's design and its four holds without a speaker.
- Sources and facts read: `.gate/notes/shoot-1/sources.md`. Builder V9 has named no hand-over commit; read instead:
  Builder V8's hand-over at e2dbd17a and V9's cards at 0747408b and 693241eb.
## Done
The guard check (asked, denied by him); the first report; the reads of his item 3; the status thread; three
questions to his Advisor; revision 9's draft.
## Next, in order
1. His Advisor's answer on the agents (below). Then the advisor agent's review of revision 9, then the two reads
   (netcode-architect, rust-reviewer) against `.gate/aim-114`, then the sums again. Over 9,350: stop, ask his Advisor.
2. His one line on the two marks, after the advisor agent's look.
3. Once the aim line is on main: main taken in by a merge in `.gate/shoot-1`; step 0 (DECISIONS by script); step 1.
4. The look test page's two build lines first, small and on its own, if his Advisor's answer says they are lane 1's.
## Open questions (to his Advisor on the board; none for Mustafa)
- AGENTS: where the words of item 7 of his message of 8 December to Builder V9 are (no commit reachable here holds
  them; V9's card has one line of paraphrase). No agent is called before the answer.
- LOOK-BUILD: whether lane 1's two build lines for the look test page are built, and where the request stands.
- QUEUE-ORDER: the order of the map file's room for roads (ROADS-ROOM (a); my rough 2,000 at the ratio) and of
  ALLOC-BROWSER's plan with the ALLOC-FLAKE fix (my rough 650); neither is started.
## Slips (this seat's own, none refused, all reads)
Before the first card: several git reads chained in one shell command or run behind another program; two scratch
files written in one command; one board read with a changed page size, which is not one of the given commands.
Since then: one git or gh call per command, first on its line; one written file per command; board commands with
only their placeholders changed.
## HAND-OVER
Nothing in git but this card. The notes are this container's `.gate/notes/shoot-1/`. **The board add-on is active**
(nothing of it in git or the notes). At a seat move the notes are packed as Builder V8 did (README, SHA256SUMS, no
board content, sources as `.txt`).
