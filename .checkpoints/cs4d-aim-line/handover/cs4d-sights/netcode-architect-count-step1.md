# 4d step 1, "sights in the simulation": count of the wire, block, endpoint and room share (netcode-architect, 2026-12-02)
Head f3ffcc73 (main, after #84). Read only; nothing built or run. Every number is an ESTIMATE of designed lines (code / tests), based on the file:line it changes or mirrors. "nc" = not confirmed by reading.

| Item | Files | Code | Tests | Basis |
|---|---|---|---|---|
| A1 bit 6 (aim held) on the path | none past the fold | 0 | 13-17 | Nothing masks or refuses bit 6: Worker guard `messages.ts:188-189` (held <= 0xffff only), `post.rs:118-123` (keeps low 16), `endpoint.rs:323`, `codec.rs:222,233`, room `lib.rs:349` pass it whole; `world.rs:345-352` hashes it. Tests: `local_match.rs:641-695` aimed stretch + AIMING in its list (4), sim-wasm `lib.rs:424-465` (4), room `lib.rs:982-1037` (5), optional `sim-wasm.test.mjs:80-91` (4) |
| A2 flag bit 5 (AIMING) | messages.rs, room lib.rs, block.rs, layout.rs, rows.ts | ~21 | 17-19 | `messages.rs:181-188` AIMING = 32 + doc, FLAGS 31 -> 63, `:200` doc "the four beside it" (4; regenerates `OwnSoldier.ts:17`, 1 line); tie `lib.rs:46-61` (3); `block.rs:84-89,:233` plan's row bit 4 remap + docs (~8); `layout.rs:101-103` doc (2); `rows.ts:20-27,:133-152` (4, may overlap step 2). Tests: `codec.rs:696` 31 -> 63, `:785-794` drop 32/33, `:803` 32 -> 64, one pin (5); `decoder_inputs.rs:206,211` (2); `block.rs:348,:380-396` (6-8); endpoint `any_bytes.rs:320-331` (1); `rows.test.ts:8-10` (3) |
| B FLAG-BITS tie | soldiers.rs, room lib.rs, hostile_commands.rs, rows.ts, boot.ts, new `packages/client/src/soldier/flags.test.mjs`, rows.test.ts | ~12 | ~38 | `soldiers::ALL_FLAGS` beside `soldiers.rs:17-26` (2); room tie `SOLDIER_FLAGS == ALL_FLAGS` replaces the hand list `lib.rs:45-61` (in A2's 3); hostile_commands `flags & !ALL_FLAGS == 0` (2 t); export rows.ts's six constants (6), `boot.ts:317` uses SPRINT_LOCKED not `& 1` (2); source-reading test in the `move.test.mjs:16-21` style, reads messages.rs + block.rs (~30) + planted self-check (~4); rows.test.ts imports (2) |
| C RULES-FINITE, room half | room lib.rs, local_match.rs, tests | ~10 | ~30 | `RoomCounters` `lib.rs:119-145` + `snapshots_unwritten` (3); step tail `:443-445` (sets `newest_sent`, counts sent, THEN encodes) becomes `send()`: encode first, mark sent only if written, else count unwritten (~8), so an ack of an unwritten tick is refused; kept out of `refused()`, added at `local_match.rs:179` (1). Tests: room unit test, NaN soldier -> false, out empty, sent unchanged, unwritten 1, ack refused (~22; planting `Rules { walk: f32::NAN, .. }` instead: panic-free nc); "unwritten 0" bites at `any_bytes.rs:307` (3), `hostile_moves.rs:349-363` (2), `hostile_posts.rs:167-172` (1), `clean()` `local_match.rs:260-281` (1), `recordings.rs:70` (1) |
| D tests by their ranges | hostile_moves, hostile_commands, hostile_posts, room + endpoint any_bytes | 0 | ~22 | All already reach bit 6 (random u16: `hostile_moves.rs:272`, `any_bytes.rs:214,243,291`, `hostile_posts.rs:146-152`); none asserts it bit. Add aimed ticks > 0, AIMING => not SPRINTING (the rule, `plan-4d.md:42`), AIMING == record bit 6: 7 + 7 + 4 + 3 + 1 (the "unwritten 0" lines are C's) |
| E recordings (plan's own row 60/100*, `plan-4d.md:66`) | scripts.rs, walk_reaches.rs, recordings.rs, replay.test.mjs | ~18 | ~65 | `scripts.rs:31-38` AIM = 1 << sim::BUTTON_AIM (2) + comment (1); aimed stretches APPENDED after "the last walk" in `WALK_ROUTE` `:356-528` (12-15), so walk's `.hashes` lines 2..2401 and tick-900 vector hold (nc without run); its test `:772-776,:789` (3). `walk_reaches.rs:193-227` names + assertions (~40); `recordings.rs` pinned body digest of first-loop and lane-walk (~20, optional, carries to "slopes"); `replay.test.mjs:88,103` 2400 (2). Regenerated files: 0 designed |

**Sum.** The plan's step 1 is 170 / 340: the simulation's 15 / 170 plus the starred share 155 / 170 (`plan-4d.md:60`); this count is of the share only.
A + D (the share as the plan words it, `plan-4d.md:42`): ~21 / ~55, far under 155 / 170. With B and C: ~43 / ~123, still under. FLAG-BITS and RULES-FINITE are not named in `plan-4d.md` (grep: no match), so they are counted beside the star, not shown inside it.
Whole table, E included: ~61 / ~188; E belongs to its own row (60 / 100*), so tests are over 170 only if E is wrongly folded in. Ceiling with B's generated form: ~21 + 55 + 10 = ~86 code, still under 155.
Why code is about 1/7 of the star: reading found no further site on either path. Bit 6 rides the u16 `buttons` with no code past the fold (A1), and the flag uses the wire's spare bit, so only constants, masks, one remap and docs move (A2). The builder's reason for 155 is not in the plan (nc).
Outside the sum: ~16 `Intent { .. }` literals needing `aim: false` (movement_yard ~11, movement_eased 1, far_corner 1, step_alloc 2, world 1; `movement.rs:35-48`), which rust-reviewer's 15 likely omits (nc). Does not move: `LAYOUT_HASH` (`layout.rs:480`, 0xbe08_bfb3; the hash `:258-294` covers names, types, offsets, strides, rows, not a bit's meaning), `layout.ts` (`layout_ts.rs:16-52`), `devtools/vectors/*`, `PROTOCOL_VERSION` (`messages.rs:10-11`; the first online codec sets it, PM-0001-51).

**B, designed.** State -> wire: `ALL_FLAGS` + the room's const tie (2 / 2). Wire -> block -> page: the source-reading test, the cheapest form that bites (~10 / ~36). Together ~12 / ~38, the table's row.
The test assumes row bit == wire bit, so it fits row bit 5 (widen `ROW_FLAG_BITS`), not the plan's row bit 4 (`plan-4d.md:42`; then it must also read the remap, +~6 nc).
Generated alternative (constants emitted by `layout_ts.rs`, inside the hash): ~55 / ~27; moves `LAYOUT_HASH`, and `layout.rs:480` needs a second implementation's recompute. The tie lands first, its own commit, on today's five flags.

| Flag | State `soldiers.rs:17-26` | Wire `messages.rs:181-188` | Block row `flags` `block.rs:84-89` | `own_flags` |
|---|---|---|---|---|
| OCCUPIED | 1 | 1 | bit 0 | - |
| ALIVE | 2 | 2 | bit 1 | - |
| GROUNDED | 4 | 4 | bit 2 | - |
| SPRINTING | 8 | 8 | bit 3 | - |
| SPRINT_LOCKED | 16 | 16 | masked out | bit 0 |
| aim held | `aim_cm != NONE`, no flag | `aim != NONE`, no flag | - | bit 1 (`OWN_AIM_HELD`) |
| AIMING (planned) | 32 | 32 | plan: bit 4 (alternative: bit 5) | - |

**F, older follow-ups.**
- N5: met by 4c-2 (`build-checks.mjs:225-226`).
- 4A-BYTES-LENGTH: met (`world.rs:153-155` fixed-length runs; `:408-411` all 48 rows).
- 4A-NA-4C: met except the shared length: `SHARED_STATE_BYTES` is still a constant (`world.rs:81`, re-export `lib.rs:40`); open for the change-set that sizes the soldier table by mode; the recording header's mode stays for Slice 2. Rest met (`manifest.txt`, `recordings.rs:47`, Finite sinks `replay.rs:238` + hostile tests, 48 rows).
- C4: met by 4c-2 (`messages.ts:211`, `worker.ts:76`, `replay-host.ts:53,:89`, `recording.ts:197`).
- 4B-WORLD-ROOM: met (room `lib.rs:166-172`; `layering.rs:1-21,:154`).
- 3B-ONE-PER-TICK: met for the jump (`world.rs:1134-1194`); the aim reads held only, no presses, so no new case; open for change-sets 8 and 9.

**Risks.**
1. Silent snapshot loss today: the room counts before encoding (`lib.rs:443-445`), `any_bytes.rs:307` skips a false step silently, `hostile_posts.rs` cannot see a stopped stream (commands still run). A flag set but missing from `SOLDIER_FLAGS` would stop every snapshot unnoticed (`codec.rs:353-365`): land B and C before bit 5.
2. Row bit 4 makes AIMING the first flag whose row bit differs from its wire bit; `sim-wasm lib.rs:451` (`& 15`) and `block.rs:390` pin the plain mask. Row bit 5 keeps it.
3. Recordings, by reading: through step 1 alone first-loop and lane-walk stay whole-byte identical (neither holds bit 6: `scripts.rs:86-98`, LANE_ROUTE; content unchanged). From the PR's gun-height content (movement version 3, `plan-4d.md:289-291`) on, their frozen bundles (movement version 2, `first-loop.content.json:9`) are refused: replay loads through `content::load` (`replay.rs:56`), which takes one version (`movement.rs:14-15`). So all three need `--freeze` (`files.rs:102-119`), and .content.json, .rec (header names the bundle's sha, `files.rs:5`) and .hashes line 1 move; .hashes lines 2..N, .vector.txt and the counts lines should hold (nc without run). Plan step 7 (`plan-4d.md:48`) refreezes lane-walk and walk only: first-loop is missing.
4. Routes that start aiming (nc without a run): `world.rs` `route()` `:1417-1447` (`buttons: tick` holds bit 6 on ticks 64-127, 192-255; climb at 45-60, so `highest == 0.55` at `:715-736,:1382-1408` likely holds); room `command()` `lib.rs:550-557` (buttons = sequence, aims from sequence 64); hostile floors (walked, sweeps).
5. Page (step 2's, named for the count): `press-tally.ts:58` counts aim as held-without-press unless the page counts a press per down edge (`keyboard.ts:91-113` does for KEYS; a mouse aim does not pass there, nc); a seventh name moves `loop.spec.ts:19`; blur/hide must clear aim (`host.ts:180` zeroes held); a tap shorter than a tick never sets AIMING; camera/line lead the server 1-3 ticks until Lag (no prediction).
