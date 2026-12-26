# The shotgun (lane 1, Builder V11): PAUSED on 26 December 2026

Paused by Mustafa's word, passed on by his Advisor. Go on only when he says so in the chat, or his Advisor brings his word.
Goal: Q goes round SMG, rifle, shotgun; one click fires 8 pellets of 11 fanned sideways, 2 shells, one flash, kick, bang, one cross a soldier.
Branch `claude/shotgun-1798304035` from main 07cd020c, in the worktree `.gate/last-checks-rest`. Second of his picks (V11-NEXT); then the frag grenade.
Stop line 2,600 counted lines (size only). The plan and its review: `.gate/notes/shotgun/` in that worktree, not in git; if lost, this card is enough.

## Done: step 1, about half (unfinished code, saved with [skip ci])
- Weapon tables version 5 (`pellets` 1 to 16, `head_damage_multiplier`), soldier.json version 8 without the head's number, the generated types.
- `testlines.mjs` writes shotgun.json from `values.shotgun`, 1.2 from the old game's `WEAPONS[1].headMult`; nothing under `content/source/`.
- `Gun` has `pellets` and `head_times`; `Rules::part_times(gun, part)`. The workspace compiles; the sim crate's tests pass. No pellet flies yet.

## Red now, first to do
- Pin 1: `crates/content/src/bundle.rs` (line 42 is 41 now, 44 is 43, `"version": 7,` is 8). Pin 2: T.headMult's line in `legacy-fates.txt` goes to
  smg.json and rifle.json (`legacy-report.test.mjs:25`), with the shotgun's own rows; `pellets` of the three guns no longer waits.
- Not yet touched: `app/content.ts` and its tests (versions, numbers, `ranked` for three), `testlines.test.mjs`, types' `index.test.ts`, `skeleton.spec.ts`,
  `content_files.rs`, the recordings' frozen contents (only the changed tables' text), `guns()` in sim-wasm (three tables make no match yet).

## Then, in this order
1. The round of three: `third`, `gun_of(2)`, `stowed` as `[u8; 2]`, a second tried flag, the swap by the counter's change.
2. The blast in `World::shoot`. 3. The old game's 18 rows. 4. Wire (protocol 8, ranks 0 to 2, 96 rows), room, block.
5. A `shotgun` recording. 6. The page. 7. fire.spec.ts. 8. The close.

## The review's ten conditions
- C1 No row under `content/source/`: read name by name, unknown refused, `spread_per_shot_rad` 0, `--check` holds the file. Else stop, tell his Advisor.
- C2 The content keeps magazines to 1,000; a match of more than one gun refuses over 255 by name (`local_constants`).
  `bottomless()` stays; `tune_gun.rs:47` takes 255.
- C3 `take_up` is told how many guns there are: two give `[old, 0]`. Recordings keep their own guns, never `--freeze`. Test: with two guns the second byte and
  flag stay 0 on every tick; all six recordings keep main's hashes.
- C4 Start, carried aim and way once a blast, before the first pellet; then each pellet its word, cast, damage. Test: a walker felled in mid-blast, one fan.
- C5 A byte `first` (30 of the shot's row), set as the endpoint takes each snapshot. Test: two snapshots, one shooter, one block. Over about 25 lines: leave it,
  write "in local play" and one line in the lane's file.
- C6 One cross a soldier, grouped by the row's own `hit`, never `body`. Tests: a blast that fells one, one that fells two.
- C7 A full list of 96 still hurts; `shots_unlisted` counts in `QueryCounts`, not in `World`, not in the readout.
- C8 Exact proof: 1,320, 1,100, 715 a pellet; seven on the head leave 7.60; in the browser at 4.8 m at the sights 88.00 taken, 12.00 left; old rows 10 to 34 m;
  the reach's end by a native `fire`; hits by distance within four times their scatter, for the aim used (`GRAZE`); thirteen blasts inside `world.rs`.
- C9 First default in the text: "Your ladder's 'shells load one by one' is not built yet. This loads both at once, as in your Testlines." UNITS.md stays; one
  "(decision)" line in the lane's file. Brave step 5: a walker at 25 to 30 m, where the rifle takes over.
- C10 Near the line before the page: cut at the seam (two fields, head on the guns, round of three). The gun panel stays in.

## From his Advisor on 26 December
- A pellet's part: the one bullet's rule (the aimed point on the soldier it met, else where it goes in). One test with pellets on two parts of one soldier.
- Owed, one Medium line in `docs/status/lane-1.md`: in the camera panel's steeper views the head zone reaches 11 to 15 cm down the drawn chest, as the aim point
  sits on the drawn figure and the zone on the straight capsule. Record only. The file is full (19,979 of 20,000 bytes): cut an old line first, no open item.
- Take main in (#142, comic outlines) only when he says so. Lane 2 owns render's three-picture, scene, soldiers, inventory, index, ray and ink.
- First plain push (no [skip ci]): branch and full head in the chat, he opens the draft. Reviewers: netcode-architect, rust-reviewer, art-director.

## Command rules
- Change files with Edit and Write, never sed -i; one written file per shell command, by its full path; no variable, substitution or wildcard in a written name;
  writing and reading in separate calls; no xargs; git and gh start their own command; a push stands alone. No model name in anything pushed.

Open questions for Mustafa: none.
