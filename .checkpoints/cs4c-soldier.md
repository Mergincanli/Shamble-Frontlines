# Checkpoint: cs4c-soldier (short card by his LEAN RULES: one file, at most 60 lines; 2026-11-29 15:50 Amsterdam)
- **Goal:** change-set 4c, "The first soldier". 4c-1 (the scene) is closed; 4c-2 (the soldier, steps 1 to 7, one pull
  request with the early look inside) is built on the same branch on top of it.
- **Where:** worktree `/home/user/Shamble-Frontlines/.gate/cs4b-2`, local `cs/4c-soldier`; the start folder is never
  switched; counted against 946fef73. Push: `git push -u origin cs/4c-soldier:claude/ecstatic-wozniak-5cbdzs`.
- **Last code commit:** this one (step 2's follow-up), on db11a1d8eabc420f6a30969050955b1be47cc623 (CI green: gate
  46272860084, toolchain 46272860082). **The long card** (to 29 November): 34d5781e2712982e3e9b62c84b1c8f79f0dfb1d7.
- **Rules:** his LEAN RULES and answers 13 to 16 (29 November; scratch copy `.gate/mustafa-2026-11-29-lean-rules.md`);
  his message of 28 November (`cs4-walk/mustafa-2026-11-28-answers.md`); one git per shell call, full paths, his
  words by script, clock times; the board add-on is active. The chat runs Fable 5.2 (his switch), agents Opus 5.5.

## Done
- **4c-1, the scene:** final head 946fef73a07550840d55e12f45932451b2dccd5c (CI green, advisor agent APPROVE, zip sent
  28 November). Waits for his Brave check and go; his Advisor opens its pull request from a branch at that head.
- **4c-2, step 1 (the movement):** last commit 5ef65ea405464feda98579f8667311e2f3859043 (CI green), answers 13 and 16.
- **4c-2, step 2 (the command path):** 5a3a9594 (DIAG-SPEED (b)), cfeb0442 (the aim, the post, the endpoint's cast),
  db11a1d8 (the 13-number input with every call site), and this follow-up (the advisor agent's R3 (a) and R4: a
  direction shorter than 400 / RAY_REACH metres is no direction; the guard holds each ray number finite as an f32).
  No recording moved. Told him on 29 November 15:42 (count, rung, PM-0002-14 half).
- **Count:** 15,264 of the 18,700 stop line (he is told it will likely be passed and that step 6c leaves first).

## Next: step 3, the snapshot's soldier and the block (nothing of it is in the tree; plan approved 29 November)
The reads stand (netcode-architect-read.md block 2, :216-301; engine-architect-read.md :420-458 and :777-792) with
the advisor agent's rulings on six points (its verdict is in no file; conditions in brackets):
- **C1** the row's f32 at 28 and 32 are `facing_x`, `facing_z`, the state's facing bit for bit, not yaw and pitch;
  the page turns the stand-in by `Math.atan2` [the layout's doc says so; one page test pins the convention: facing
  +x turns it as today; 4d: pitch joins with the aim's use, and 6.1's "pitch 0 while NONE" is dropped].
- **C2** `OwnSoldier` is the tree's 60-byte row field for field, in the visitor's order [S4 bit for bit also fails
  when a field joins the row and not the record; a flag bit outside the five, or OCCUPIED clear, refuses the
  snapshot; a float not finite refuses it; the decoder's sweep keeps 10 million per type].
- **C3** `MAX_SNAPSHOT_BYTES` 91, `FLAG_SOLDIER = 16` [both pinned; one byte longer is refused].
- **C4** `Endpoint::new` takes `stamina_full`; the owner's share is floor(min(s, full) x 255 / full) [no overflow:
  pinned at u64::MAX and 288,000,000; 0 when full is 0, 255 only when full; change-set 5: a remote client takes it
  from the same content as its world].
- **C5** block ids are `SoldierId::to_bits` (slot in the high 16 bits) [the doc states it; the page reads the slot as
  `id >>> 16`, pinned; the owner's id is 0xFFFF_FFFF until the first snapshot that carries him].
- **C6** the row's flags are masked to four bits; the lock is `own_flags` bit 0, "aim held" bit 1 [a locked
  soldier's row bits 4 to 7 are 0, and `own_flags` bits 2 to 7 are 0].
- Also: the owner's aim is his held aim from the snapshot (metres, 0 with bit 1 clear while NONE); S4 over a
  scripted local match now and over `walk` in step 6; allocation.spec.ts keeps today's limits (never loosened).
**Commits, each green alone:** (i) the wire: the record, the codec, the generated types, the room's fill, the endpoint
keeps the decoded soldier (S1, S2, S4, any_bytes); (ii) the block: layout, writer, layout_ts and the generated layout,
the hard-coded 44s, the link's offsets (S3, 6.1's writer tests); (iii) the timing: the pacer's due time, `dueAt`,
POOL_SIZE 16, the guard, the link's three blocks, blend.ts, PictureFrame (B1 to B6). A pinned value that moves is
re-pinned in its commit with the reason, named here. movement.rs, body.rs, collision.rs and world.rs stay untouched.
**Carried:** step 4: W = -127 at yaw 0; every key combination in reach and in the band; T2-16; the page posts a
direction of length about 1; allocation "on the walking page". Step 6: `walk` holds a shape hit, a floor point, a
point held to the box, a half centimetre and a miss. **The close** (LEAN 2 to 4; one pass, at most three): tell
engine-architect C1, C5, C6; netcode-architect C2, C3, C4 and step 2's departures (no `clamp_cm`; nothing on a world
with no box; no std `round`; a ray beyond the cast's reach or too short is none; pins moved to step 4); rust-reviewer
GROUND. SOURCE-GO first; DECISIONS.md waits for his go; libm vectors check before every push; his item 12 a
(`pm-wording-4c2.md` at 34d5781e); REPO_MAP's six-number line; PM-0002-14 "half"; STATUS lines (PM-0004-20,
PM-0004-60 nightly, ridge flag, EASED (a), spawn).
- **Tests without a plant yet (4d adds them):** the ten `movement_eased`; PULL-KEEP; test 21's stream; the floor's
  crossing; HEADROOM both modes; the pass-over; DIAG-SPEED's band; step 2's: sim aim.rs (ten), post.rs (three),
  endpoint.rs (four), client-endpoint any_bytes.rs, sim-wasm lib.rs, local_match.rs, step_alloc.rs, devtools
  replay.rs, messages/host/recording/worker-link tests, sim-wasm.test.mjs, replay.test.mjs.

## Open questions for Mustafa
- None open. **Waiting on him:** the scene's Brave check and go.
