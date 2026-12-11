# Card: Shoot's first half, "the SMG at dummies", in four pull requests; the first is "the trigger" (lane 1: Builder V10, seated in on 9 December 2026)
_Overwritten, never appended. Written 2026-12-11 13:49 UTC: the trigger's steps 1 to 7 are done; his words not yet in DECISIONS are the commit that holds this card; the one review pass on the final diff is next, then the one fix pass and the close._
## Goal
His GUN-FIRST (a) and GUN-SIZE (a) of 9 December 2026 (`docs/DECISIONS.md`, word for word): lane 1 builds Shoot's
first half in four pull requests: the trigger; the shot (with the darker aim line); the dummy and the hit; the
walkers and the punch. Stop lines, counted lines of code and tests: 6,600, 6,600, 7,500 (his), 2,400 (his Advisor's).
## Branch
`claude/sleepy-feynman-9iu1ee` (the session's branch, standing in for `cs/<slug>`; main 900750cf, lane 3's E4, is
in it by the merge commit 5b84bde0). Work copy: the worktree `.gate/shoot-1` (local branch `v10-shoot-1`).
**Draft pull request #123 is open on the branch (his Advisor's): CI follows the pushes.**
## Last pushed commit before this card: e7c3573a9764e03b52c0258aeae68c65e86756ac (step 7's docs lines; CI gate, smoke and toolchain green on it).
## State
- **The advisor agent's ruling on the one delta: APPROVE on 14 conditions** (the plan with conditions 1 to 4:
  `.gate/notes/shoot-1/plan-trigger-after-ruling.md`, outside git). **Steps 1 to 6:** c9e92f57 the weapon kind;
  4303cdde the SMG's file by the hand-over tool; 29fec40d a match needs exactly one gun; b8cd1250 the simulation
  holds the weapon (`crates/sim/src/weapon.rs`); f74a24ec main in (the docs diet); 1294fbf3 the wire
  (`PROTOCOL_VERSION` 2); 1bc7351a the page (fire is the left mouse button; the development readout's gun line);
  0b5ed438 the `shoot` recording, its reader test, his gun in the hostile runs; 5b84bde0 main in (E4, clean).
- **His words not yet in DECISIONS (this commit)**, whole, by script (the notes' `decisions-trigger-8.mjs`): MAIN-LINE
  (his 10 December message), GUN-ORDER (item 4 of his second paste of 9 December), GUN-WORK (his 9 December items 6 to 8).
- **Step 7's docs lines (e7c3573a).** `docs/DECISIONS.md`, by script: his answer of 9 December on the newer
  Export as one sub-line under lane 1's half of EXPORT-NEW, his message whole as three quote lines (condition 7);
  one sentence more on GUN-SIZE's pointer, naming the card he approved (condition 9). Condition 8 fell away with
  the docs diet. `docs/REPO_MAP.md`: two rows (the content crate's kinds, the simulation's weapon).
  `docs/status/lane-1.md`: the trigger in its State; 4B-FIRE-RATE and the protocol version's line leave (met);
  EXPORT-NEW, 3B-ONE-PER-TICK and S2 reworded; one line for his Brave list and defaults. `docs/STATUS.md`: lane 1's
  line under "Waiting on Mustafa" names the trigger. Four comments: three that pointed at STATUS in files the
  trigger changed, and `packages/e2e/tests/node/sources.spec.ts`'s on a copied file (a queued Low).
- **For the reviewers' briefs and the summary, where the build leaves the plan's or a note's letter.** (1) Step 4's
  room test: a press every tick fires at a hold's rate and differs by the kept click's bit alone (34 shots to 33);
  a jumping counter is refused at the door until stood out, then is one press. (2) Step 5: a replay's blocks feed
  the gun's latch too; `readOwn` got no field for the gun; every sprint that ends is followed by a wait, so the
  readout counts the stop after a sprint as well as fire's. (3) Step 6, a plan addition: his gun is in the sim's
  and the room's 2,000,000-command hostile runs; no threshold of theirs was touched (margins: the notes'
  `design-trigger-step-6.md`). (4) Step 7: condition 7 asked for a clause in the half's line; it is a sub-line
  under it, since the half's line says its quote marks hold two pieces of the entry's own line.
- **Evidence so far:** CI green on e7c3573a; the local copy of CI's toolchain job on it: all but the allocation
  spec's speed guard (line 146, this container drew too fast, as at steps 3 and 4); the decisions scripts' checks.
- **The count: 4,530 of 6,600 (68.6 %)** from main 900750cf; data and generated lines left out: 8,938 (the rule:
  added lines of `git diff --numstat`, main to head, `crates` and `packages`). Posted at 5,610; asked at 6,600.
- **His word of 11 December** (in this chat; saved by script in the notes' `his-words/`): Opus 5.5 at max for the
  trigger's close, its three review agents on Opus; a lean close (a short summary with the defaults for his veto; the
  card out; the READY head in one line to him); stop at READY: a fresh chat cuts the shot from main after the merge.
- **Next:** the one review pass (rust-reviewer, netcode-architect, engine-architect, on Opus at extra high effort;
  the brief with his paragraphs A to C and ALLOC-TRIM by script), the one fix pass, then the close.
- **Before its READY** (conditions 5, 6 and 10): the Brave list holds only what the preview link shows; the
  readout's gun row is evidence, a before-and-after pair from a development build in the summary; row e is split
  (the byte here, the darker line in the shot); the class (it changes `content/source/`: his typed go for its exact
  head); `play-copy.test.ts:82`'s one line named for the editor's lane; the card out of the tree.
- **After the trigger's READY its head does not move, and the shot is not cut from it:** lane 1 goes to a new chat
  at #123's merge, which cuts the shot's branch from main. The shot starts at the plan's section 8 (conditions 11
  to 13). **His Advisor's dates, merged by:** the trigger 15 December, the shot 18, the dummy and the hit 22.
## Next, in order
1. The trigger's review pass, fix pass and close. 2. The shot; the dummy and the hit; the walkers and the punch.
## Open questions for Mustafa
None. To come: his typed go for "the trigger" at its exact head. Defaults for his veto, for the summary: fire is
the left mouse button with no key; holding fire stops the sprint; the key diagram's eighth box is "LMB"; the gun
fires in the air as on the ground; firing does not slow a walk; the block's `ready` byte is 1 between two shots.
## HAND-OVER
In git: this card. **The board add-on is active** (nothing of it in git or the notes). Notes: `.gate/notes/shoot-1/`.
