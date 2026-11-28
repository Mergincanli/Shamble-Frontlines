# LG-TYPE: R1's load machine on CPX32, rehearsed (DRAFT 0.1, 21:2x UTC on 11-28)
Status: drafted on his words of 19:59 and 21:18 UTC (history.md, the last two entries): CAX21 is not offered (his
create-form look), CX23 is in his view not enough, and he checks Hetzner tomorrow. The load machine's type is his
decision (his 2026-11-03 answer, ADR 0006:1313-1314). This runs only on his word; until then notes and a dry run only,
no commit in spikes/ (re-fill trigger 1). It supersedes nbg1-plan.md's standalone chain and its hash f75d8e48 (with
CAX21 gone, a location change comes only together with this one: variant B), unless he picks "wait for CAX21". B6's
check: advisor-stopb-plan.md "## LG-TYPE plan read".

## The question (the day message's Decisions needed and the board's needs-musti line say the same)
**LG-TYPE: which server is R1's load machine now that CAX21 is not offered?** It runs the 48 bot clients and the
probe's far end. Why it matters: R1's cloud-init, labels, cost and his Stop B links depend on it; without an answer R1
cannot run on Thu 3 Dec. Options:
- (a) CPX32: 4 AMD vCPUs, 8 GB, the size of CAX21; EUR 0.0577 an hour before VAT in fsn1 and nbg1 (price service,
  CLOUD_143+CLOUD_21, read 21:0x UTC on 11-28; his form's EUR 0.069 includes 21 % VAT). **Lean: (a).**
- (b) CX23: 2 vCPUs, 4 GB, the cheapest; in his screenshots offered in Nuremberg only, and CX33 and up greyed there.
- (c) Wait for CAX21: R1.md:135's "R1 waits"; nothing says it returns.
B6's recorded lean for this case was "wait up to two days, then x86" (advisor-stopb-plan.md:1055-1056). Mine is "x86
now": two days of waiting lands on Stop B with no time left for new links before Thursday.
His three clicks: CCX23 with Falkenstein; CPX32 with Falkenstein; Ubuntu 24.04 in the image list (the form's default
reads 26.04; R1.md:114 and the TCP model assume 24.04). Falkenstein offered for both: variant A; else variant B.

## What CPX32 changes (variant A: six files, all in place, net 0)
| Line | Change |
|---|---|
| ops/cloud-init/lg.yaml:137-138 | the aarch64 rustup-init URL and sha256 become rs.yaml:179-180's x86_64 pair, copied by script; its sha256 b1c8cb14… equals rust-lang's published rustup-init.sha256 (read 21:2x UTC on 11-28) |
| ops/runs/r1.sh:348 | LG's plan label CAX21 -> CPX32 (the machine record's architecture comes from the binary: crates/log/src/lib.rs:92) |
| ops/tests/r1sh.test.mjs:199 | its pin |
| ops/runs/R1.md:4, :59, :62, :114, :127-129 | the cap in the header (EUR 1.00); the Limits line (five CPX32s for the largest run); the create-form check; the create step; the cost: planned 4 × 0.1386 + 4 × 0.0577 = 0.7852 (EUR 0.79), cap 5 × 0.1386 + 5 × 0.0577 = 0.9815, rounded up EUR 1.00; prices read 2026-11-28 |
| ops/tests/r1plan.test.mjs:52-58, :162 | the cost arithmetic's and the Limits line's pins |
| ops/checklists/operations.md:20 | R1's cap EUR 0.80 -> 1.00 (R2, R3 and R5's caps are re-summed in their own plans) |
Variant B adds nbg1-plan.md's five location lines (r1.sh:34, r1sh.test.mjs:199's location, R1.md:63, :114, :135).
With 21 % VAT: planned about EUR 0.95, the cap EUR 1.21.

## Left as they are (named in R1's report as stale words if CPX32 is picked)
- marks.json:11327 (a part named "MP: 100 echoes to LG's CAX21"), :11369, :11482, :11920 (notes): labels no rule
  judges; marks.json is not edited for a server type.
- crates/bots/src/lib.rs:3's doc comment and crates/bots/src/load_tests.rs:16's sample: crates/ stays untouched, so
  no dist input moves.
- ADR 0006:273-276, :410, :681, :854, :875, :1078, :1161, :1310-1323, :1489, :1652 and SPIKE_PLAN.md: his
  2026-11-03 answer; his LG-TYPE word goes to history.md and, by the docs lane, to DECISIONS.md.
- The judge's Arm rule (figures.rs:320-351, eval.rs:1987) applies only to an LG on aarch64; with x86 it never fires,
  so every hash difference counts (B6 to confirm that no mark needs an aarch64 log).
- replan.md:31-34's caps (notes). R5's cap rises with five CPX32s unless CUT-A moves R5 to Slice 6.

## The chain on his word (nbg1-plan.md's chain with these files; about an hour, no money)
0. Disk: at least 6,500 MiB free before step 1 (5,807 at 21:25 UTC), else UM-4's dev part-clean (nbg1-plan.md step 0).
1. **N:** the variant's lines by Edit in the main folder, red first (r1.sh:348 alone turns r1sh.test.mjs:199 red; R1.md
   alone turns r1plan.test.mjs's two tests red). Bars: `git diff --name-only HEAD` exactly the variant's files;
   numstat as the dry run (A: 1 1, 2 2, 7 7, 1 1, 8 8, 1 1; B: 1 1, 2 2, 9 9, 2 2, 8 8, 1 1); the diff's sha256 equal
   to the dry run's (A 6a3edc3b…, B 271c5a66…); lg.yaml's rustup block equal to rs.yaml's; `git grep -n -i -E
   'CAX21|aarch64' N -- spikes/netcode-proof/ops` shows nothing (and for B no fsn1 but R1.md:62-63's procedure,
   r1.sh:34's comment and wrappers.test.sh:132); the counted run (main-run.sh `--only self,ops,redact,refs`); the gate
   `--no-smoke`; one commit, pushed by the save; CI green.
2. **The dist list at N:** builds 1 and 2 in .gate/stopb-a and -b at N (nbg1-plan.md step 2, each log printing its
   worktree's HEAD). Y = N when both lists equal r1-dist.sha256's committed lines. Its bars (the advisor tool's fix of
   nbg1-plan.md's, which also listed X's own files): `git diff --name-only 1ceecc32 N -- spikes/netcode-proof/web
   spikes/netcode-proof/crates spikes/netcode-proof/Cargo.toml spikes/netcode-proof/Cargo.lock` prints nothing, and
   `git diff --name-only 6e623788 N -- spikes/netcode-proof` is exactly the variant's files.
3. **X'':** rs.yaml:69 and lg.yaml:52, Y' -> N (nbg1-plan.md step 3, with NB-2's kit compare and main's tip); CI green;
   B6's one head read of N, both builds and X''; both raw links fetched and equal to `git show X'':`.
4. **To him:** the two new Cloud config links; at Stop B, CPX32 in the create step and Ubuntu 24.04; his fixed
   addresses made in the variant's location.

## For B6 (questions nbg1 never raised)
- Is the security seat's short read owed? The change swaps what lg.yaml's build step downloads and runs (as npt-build,
  after a pinned sha256 check), not only a label.
- The architecture: the machine record's arch is the binary's (crates/log/src/lib.rs:92); does any mark need an
  aarch64 log to be valid?
- Step 2's Y = N bars as rewritten here.

## Dry run: DONE 21:2x UTC on 11-28 (logs in /home/user/Shamble-Frontlines/.gate/lgtype/; lgtype-dry.mjs)
- Worktree .gate/lgtype-dry, detached at X 6e623788; ops/browser installed in the lane's form (167 packages).
- Base at X: r1sh.test.mjs and r1plan.test.mjs 34 of 34 (t0-base.log).
- Red first: r1.sh:348 alone, 22 of 23, the one failure item 5's plan field (CPX32 against the pinned CAX21)
  (t1-label-red.log); with the pin and R1.md's lines, 32 of 34, the failures the cap arithmetic and the Limits line
  (t2-plan-red.log); with the test lines, green.
- Variant A (CPX32 in fsn1): `node check.mjs --only self,ops,redact,refs` exit 0 (dry-a-counted.log: self 88 of 88;
  ops 104 of 104 and 315 ok; redact 11 of 11, 464 items, 0 findings; refs 2,245 files); numstat as in step 1; diff
  sha256 6a3edc3b0831196e8d081c37d75644609bfc1ac3cb6e0ce869970002fb3d2fb5 (10,818 bytes); lg.yaml's rustup block
  EQUALS rs.yaml's (dry-a-show.txt).
- Variant B (CPX32 in nbg1): the same four steps exit 0 (dry-b-counted.log); diff sha256
  271c5a66f9d4cf2451fb391788736e7c5f89ec5e756fd9979633ee3a2ab9f6f3 (12,597 bytes) (dry-b-show.txt).
- R1.md's lines over 120 characters: the same 14 before and after (clean-show.txt, dry-a-show.txt).
- Undone by the script (no diff, status clean), then `git worktree remove` in the plain form; free disk 5,807 MiB.
