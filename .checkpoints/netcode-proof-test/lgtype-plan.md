# LG-TYPE: R1's load machine on CPX32, rehearsed (rev 0.2, 21:3x UTC on 11-28; B6's R1 to R4 applied)
Status: drafted on his words of 19:59 and 21:18 UTC (history.md, the last two entries): CAX21 is not offered (his
create-form look), CX23 is in his view not enough, and he checks Hetzner tomorrow. The load machine's type is his
decision (his 2026-11-03 answer, ADR 0006:1313-1314). This runs only on his word; until then notes and a dry run only,
no commit in spikes/ (re-fill trigger 1). It supersedes nbg1-plan.md's standalone chain and its hash f75d8e48 (with
CAX21 gone, a location change comes only together with this one: variant B), unless he picks "wait for CAX21".
B6's check (advisor-stopb-plan.md "## LG-TYPE plan read", COMPLETE 21:31 UTC): REVISE for one Medium, LGT-1 (three
money lines left at CAX21 prices), with R1 to R4; all applied below and the dry run redone. Under NPT-TRIM a Medium
gets no separate plan re-check: B6 checks the fix at its head read of N, against the redone hashes. Under his LEAN
RULES (21:39 UTC, history.md): that head read of N, the builds and X'' stays as this change's one review, since Stop B
is unchanged (his item 1); its Lows get no push and no new review; no new notes file is added for it (item 2c).

## The question (superseded by the day message 0.7's LG-TYPE and LG-CPU after his 21:57 proposal; options by name)
**LG-TYPE: which server is R1's load machine now that CAX21 is not offered?** It runs the 48 bot clients and the
probe's far end. Why it matters: R1's cloud-init, labels, cost and his Stop B links depend on it; without an answer R1
cannot run on Thu 3 Dec. Options:
- (a) CPX32: 4 AMD vCPUs, 8 GB, the size and shared-vCPU kind of CAX21; EUR 0.0577 an hour before VAT in fsn1 and
  nbg1 (price service, CLOUD_143+CLOUD_21, read 21:0x UTC on 11-28; his form's EUR 0.069 includes 21 % VAT). Two more
  facts: the judge's Arm relief stops applying (every hash difference counts: stricter), and R5's cap rises with five
  CPX32s unless CUT-A moves R5 to Slice 6. **Lean: (a), now; B6's lean is now (a) too** (it moved from "wait up to two
  days, then x86": two days lands on Stop B with no time left for N, two builds, X'', its head read and his links).
- (b) CX23: 2 vCPUs, 4 GB, the cheapest; in his screenshots offered in Nuremberg only, and CX33 and up greyed there.
- (c) Wait for CAX21: R1.md:135's "R1 waits"; nothing says it returns.
His three clicks: CCX23 with Falkenstein; CPX32 with Falkenstein; Ubuntu 24.04 in the image list (the form's default
reads 26.04; R1.md:114 and the TCP model assume 24.04). Falkenstein offered for both: variant A; else variant B.

## What CPX32 changes (variant A: six files, all in place, net 0)
| Line | Change |
|---|---|
| ops/cloud-init/lg.yaml:137-138 | the aarch64 rustup-init URL and sha256 become rs.yaml:179-180's x86_64 pair, copied by script; its sha256 b1c8cb14… equals rust-lang's published rustup-init.sha256 (https://static.rust-lang.org/rustup/archive/1.29.3/x86_64-unknown-linux-gnu/rustup-init.sha256, read 21:2x UTC on 11-28) |
| ops/runs/r1.sh:348 | LG's plan label CAX21 -> CPX32 (the machine record's architecture comes from the binary: crates/log/src/lib.rs:92) |
| ops/tests/r1sh.test.mjs:199 | its pin |
| ops/runs/R1.md:4, :59, :62, :114, :127-129, :138, :142 | the cap in the header (EUR 1.00); the Limits line (five CPX32s for the largest run); the create-form check; the create step; the cost: planned 4 × 0.1386 + 4 × 0.0577 = 0.7852 (EUR 0.79), cap 5 × 0.1386 + 5 × 0.0577 = 0.9815, rounded up EUR 1.00, prices read 2026-11-28; one more bring-up about EUR 0.20 (0.1386 + 0.0577 = 0.1963); a same-day retry 0.20 + 0.79, EUR 0.99, inside the cap (LGT-1) |
| ops/tests/r1plan.test.mjs:52-58, :162, :167 | the cost arithmetic's, the Limits line's and the retry sum's pins (LGT-1) |
| ops/checklists/operations.md:20 | R1's cap EUR 0.80 -> 1.00 (R2, R3 and R5's caps are re-summed in their own plans) |
Variant B adds nbg1-plan.md's five location lines (r1.sh:34, r1sh.test.mjs:199's location, R1.md:63, :114, :135).
With 21 % VAT: planned about EUR 0.95, the cap EUR 1.21.

## Left as they are (named in R1's report as stale words if CPX32 is picked)
- marks.json:11327 (a part named "MP: 100 echoes to LG's CAX21"), :11369, :11482, :11920 and :12048 (PM-0006-18's note
  prices "0.0176 EUR for a CAX21": LGT-3): labels and notes no rule judges; marks.json is not edited for a server type.
- crates/bots/src/lib.rs:3's doc comment and crates/bots/src/load_tests.rs:16's sample: crates/ stays untouched, so
  no dist input moves.
- ADR 0006:273-276, :410, :681, :854, :875, :1078, :1161, :1310-1323, :1489, :1652 and SPIKE_PLAN.md: his
  2026-11-03 answer; his LG-TYPE word goes to history.md and, by the docs lane, to DECISIONS.md.
- The judge's Arm rule (figures.rs:351, eval.rs:1987) relieves only an LG on aarch64; on x86_64 it never applies, every
  mismatch counts, and the "aarch64-only" reports read 0 by construction. No mark needs an aarch64 log (B6's item 3);
  R1's report says this run gives no cross-architecture evidence (r1-report.md, Known limits).
- replan.md:31-34's caps (notes). R5's cap rises with five CPX32s unless CUT-A moves R5 to Slice 6.

## The chain on his word (nbg1-plan.md's chain with these files; about an hour, no money)
0. Disk: at least 6,500 MiB free before step 1. **DONE 21:4x UTC on 11-28** (no cargo, rustc or npt process; UM-4's
   form under the lane lock: "Removed 5795 files, 7.2GiB total"; free 5,800 -> 12,477 MiB; the lock and CACHEDIR.TAG
   kept; .gate/lgtype/step0-partclean.log). Re-print free disk before step 1.
1. **N:** the variant's lines by Edit in the main folder, red first (r1.sh:348 alone turns r1sh.test.mjs:199 red; R1.md
   alone turns r1plan.test.mjs's two pinned tests red). Bars: `git diff --name-only HEAD` exactly the variant's files;
   numstat as the redone dry run (A: operations.md 1 1, lg.yaml 2 2, R1.md 9 9, r1.sh 1 1, r1plan.test.mjs 9 9,
   r1sh.test.mjs 1 1; B: the same with R1.md 11 11 and r1.sh 2 2); the diff's sha256 equal to the redone dry run's
   (A 2fac6e66…, B 297e5827…); lg.yaml's rustup block equal to rs.yaml's; no old price figure, CAX21 or aarch64 left in
   ops/ (lgtype-dry.mjs's grep: 0.0176, 0.0704, 0.088, 0.1562, "0.16 + 0.62", EUR 0.15, 0.78, 0.80, CAX21, aarch64;
   B6's R2); N's log records the published checksum's URL and its read time (B6's R4); the counted run (main-run.sh
   `--only self,ops,redact,refs`); the gate `--no-smoke`; one commit, pushed by the save; CI green.
2. **The dist list at N:** builds 1 and 2 in .gate/stopb-a and -b at N (nbg1-plan.md step 2, each log printing its
   worktree's HEAD). Y = N when both lists equal r1-dist.sha256's committed lines. Its bars (B6's R2, the positive
   form): `git diff --name-only 1ceecc32 N -- spikes/netcode-proof` printed whole, with none of its files a dist input
   (nothing under web/, crates/ or .cargo/, and not Cargo.toml, Cargo.lock or rust-toolchain.toml); and `git diff
   --name-only 6e623788 N -- spikes/netcode-proof` exactly the variant's files.
3. **X'':** rs.yaml:69 and lg.yaml:52, Y' -> N (nbg1-plan.md step 3; NB-2's kit compare and main's tip printed for
   information only: no main take-in before 3 Dec's first server run, his LEAN RULES item 3); CI green;
   B6's one head read of N, both builds and X''; both raw links fetched and equal to `git show X'':`.
   **3b. Tuesday's wiring** (the advisor tool, 21:3x): the Stop B one-shot (trig_01HzoZVyVnwnoTP5w1qJr3wo) names
   6e623788 in its two diff prints; after X'' its prompt is updated to name X''. stopb-prices.mjs already reads CPX32
   (a third row added 21:37 UTC: CLOUD_143+CLOUD_21, EUR 0.0577 in FSN1 and NBG1, equal; hz-read7.json).
4. **To him:** the two new Cloud config links (Stop B's message's links at X stop being the run's: the old lg.yaml
   fetches the Arm installer, which cannot run on a CPX32); at Stop B, CPX32 in the create step and Ubuntu 24.04; his
   fixed addresses made in the variant's location. From his yes to the links: about two hours (two CI runs, two
   builds, B6's head read), so his answer by Monday 30 Nov in the evening keeps Stop B on Tuesday.
- **The money lines, swept twice** (21:3x UTC): `git grep -n -E '0\.80|0\.62|0\.78|0\.15[^0-9]|0\.16[^0-9]' --
  spikes/netcode-proof/ops` at HEAD (PROMPT-R1.md and settings.json included): every money hit is in this change
  (operations.md:20, R1.md:4, :127-128, :138, :142, r1plan.test.mjs:54, :167); the rest are hours, not prices
  (R1.md:32, :36, :37, :47, :49, :240, r1.sh:45, r1plan.test.mjs:44, :48).

## B6's answers (advisor-stopb-plan.md "## LG-TYPE plan read")
- No security-auditor read is owed: rs.yaml's cleared x86_64 pair is copied byte for byte and runs the same way (as
  npt-build after `sha256sum -c`); condition R4, the checksum's source in N's log.
- No mark needs an aarch64 log; the Arm relief stops applying (stricter).
- The Y = N bar in its positive form (step 2), and the price grep in step 1 (R2).

## Dry run (logs in /home/user/Shamble-Frontlines/.gate/lgtype/; lgtype-dry.mjs; worktree .gate/lgtype-dry at X)
- **First run, 21:2x UTC:** base 34 of 34 (t0-base.log); red first: r1.sh:348 alone 22 of 23, the one failure item 5's
  plan field (t1-label-red.log); with the pin and R1.md's lines 32 of 34, the failures the cap arithmetic and the
  Limits line (t2-plan-red.log); both variants 4 of 4. Its hashes (A 6a3edc3b, B 271c5a66) are SUPERSEDED: it lacked
  LGT-1's three lines, which no test pinned by text.
- **Redone, 21:3x UTC, with LGT-1's lines:** at X the old-figure grep lists exactly the 16 lines this change replaces
  (r2-base-show.txt). Variant A: `node check.mjs --only self,ops,redact,refs` exit 0 (r2-a-counted.log: self 88 of 88;
  ops 104 of 104 and 315 ok; redact 11 of 11, 464 items, 0 findings; refs 2,245 files); numstat as in step 1; diff
  sha256 2fac6e66eef7b3ac379a4f9e1b2ea2a10d1b0c83e29bb61309303776f3891e85 (12,929 bytes); lg.yaml's rustup block
  EQUALS rs.yaml's; old figures, CAX21 and aarch64 in ops/: none; R1.md's 14 lines over 120 characters the same as at X
  (r2-a-show.txt). Variant B: the same four steps exit 0 (r2-b-counted.log); diff sha256
  297e5827653967f203e1c0c601b251a83d196c845eb82d1012521068effd6d0f (14,134 bytes); nothing old left (r2-b-show.txt).
- Undone (no diff, status clean: r2-clean-show.txt), the worktree removed in the plain form; free disk 5,804 MiB.

## LG-CPU (his word, 22:51 UTC on 11-28, history.md's last entry: limits (a) to (d); the advisor agent reads only this)
- **What:** `collect()` writes one more file, `collect/lg-cpu.txt`, before its tarball: per LG-loaded block (headers 01,
  calibrate 03, ds-selftest 05: every attempt's `load-NN*.jsonl`, which lg_keep saves, r1.sh:446-452) the load
  machine's CPU as peak and mean, with the seconds counted and the stretch's first and last `sec`. The figure is
  npt-load's `second.v.cpu_permille`, permille of the whole machine from /proc/stat (load.rs:12-14, :406-407,
  :686-689). (a) Report only: no mark, no verdict; npt-judge and marks.json untouched.
- **(b) The stretch:** the block's measured seconds (`ph` measured: after READY, when every client holds its slot:
  load.rs:663-668, :678-682) in which `s.inputs_count` lists 48 values, all above 0 (all 48 bots playing and giving
  inputs that second; a dropped bot shows as a missing or 0 value). The file's first line says so. Per block, since
  lg_keep keeps each block's log apart (a few lines more than one figure).
- **(c) Size:** r1.sh only, about 28 added lines inline in collect() (inline, so r1sh.test.mjs's two collect tests,
  which load only `out` and `collect`, stay as they are: r1sh.test.mjs:504, :674). No push-list change:
  PROMPT-R1.md:122 puts `collect/` whole into the push. No rebuild: nothing under crates/, web/ or .cargo/. The lines
  after collect() move down, and no tracked .md, .mjs, .json, .sh, .rs or .yaml file under spikes/netcode-proof or
  docs/ cites an r1.sh line from 780 on (grep, 23:0x UTC); check.mjs's refs step checks that nothing outside spikes/
  points in (check.mjs:19, :2729), not line numbers.
- **(d)'s second figure:** the all-48 stretch is empty in the very cases (d) names (a block with no READY has
  warm-up seconds only; a starved bot gives 0 inputs), so each line also gives every second of the log: its count,
  how many were measured, and peak and mean over all of them; a block with no log says "no log".
- **(d) The report:** r1-report.md section 2 puts each block's line beside any block that reads INVALID and beside
  -2's every-soldier-connected check, which reads the headers room only (the one R1 room listing PM-0001-2:
  r1.sh:236; a run serves a mark only when its header lists it: eval.rs:29-33).
- **The lines** (after the judge, before `tar`; `$d` is collect/):
```bash
  # LG-CPU (his word, 2026-11-28): the load machine's CPU (npt-load's second.v.cpu_permille, permille of the whole
  # machine) per LG-loaded block, over its measured seconds in which all 48 bots gave inputs. Report only: no mark.
  python3 -I - "$R" > "$d/lg-cpu.txt" 2>&1 << 'PY' || true
import glob, json, os, sys
print("LG CPU, permille of the machine: first over each LG-loaded block's measured seconds (after READY) in which all"
      " 48 bots gave inputs, then over every second of its log")
def fig(cs):
    return f"peak {max(cs)}, mean {round(sum(cs) / len(cs))}" if cs else "no figure"
for b, nn in (("headers", "01"), ("calibrate", "03"), ("ds-selftest", "05")):
    ps = sorted(glob.glob(os.path.join(sys.argv[1], b, f"load-{nn}*.jsonl")))
    if not ps:
        print(f"{b}: no log")
    for p in ps:
        rows = []
        for line in open(p, encoding="utf-8", errors="replace"):
            try:
                r = json.loads(line)
            except ValueError:
                continue
            c, n = (r.get("v") or {}).get("cpu_permille"), (r.get("s") or {}).get("inputs_count") or []
            if r.get("k") == "second" and type(c) is int:
                rows.append((r.get("sec"), c, r.get("ph") == "measured", len(n) == 48 and all(type(v) is int and v > 0 for v in n)))
        xs = [(s, c) for s, c, m, a in rows if m and a]
        span = f" (sec {xs[0][0]} to {xs[-1][0]})" if xs else ""
        print(f"{b}/{os.path.basename(p)}: all 48 giving: {len(xs)} s{span}, {fig([c for _, c in xs])}; every second:"
              f" {len(rows)} s ({sum(m for _, _, m, _ in rows)} measured), {fig([c for _, c, _, _ in rows])}")
PY
```
- **Proof (no file in git):** a throwaway Node harness in .gate/lgtype/ runs the real collect() at N2 the way
  r1sh.test.mjs:502-504 does (its npt-judge stand-in) on fixture logs in npt-log's form (PM-0001-4's
  s30-2-lg.jsonl's records): 48 giving seconds (peak, mean, count, sec range asserted), a warm-up second, a second
  with 47 values, one with a 0, a cut line, an attempt's second log, a warm-up-only log (no READY: the all-48 figure
  "no figure", the every-second figure present) and a block with no log ("no log"); then r1sh.test.mjs whole, the
  counted run (`node check.mjs --only self,ops,redact,refs`) and the gate `--no-smoke`; numstat r1.sh about 28 0,
  `git diff --name-only` r1.sh alone.
- **The chain:** N1 = variant A on step 1's rehearsed bars (diff sha256 2fac6e66...); N2 = these lines after the one
  read; the builds at N2 (step 2), Y = N2 when both dist lists equal r1-dist.sha256's lines and `git diff --name-only
  1ceecc32 N2 -- spikes/netcode-proof` names no dist input; X'' pins N2 (step 3); B6's head read covers N1, N2, both
  builds and X''.
- **His four open points** (item 4, reads of minutes): (1) a bot is dropped only after its 1,600-event queue overflows
  and its forced resync goes 2 s unacknowledged, or overflows again (events.rs:44; ticks.rs:49-56; room.rs:1275-1316):
  read; (2) -2's connected check reads the headers room only (above): read; (3) whether a slow load machine reading
  its 48 WebSocket streams backs up the server's sends and moves condition 10's ws_split figures: open, one line in
  R1's report; (4) the probe runs alone, the chain one block at a time (r1.sh:35, chain_run's loop), so no bot loads
  the load machine during it: read.
- **The one read** (advisor-stopb-plan.md "## LG-CPU plan read", COMPLETE 2026-11-28 23:18 UTC): APPROVE WITH
  CONDITIONS, no Critical, High or Medium, seven Lows (LC-1 to LC-7). A closed client stays in `inputs_count` at 0
  (load.rs:87-89, :165, :694-695), so the stretch meets (b); 27 lines, r1.sh alone. Conditions: (1) R1's report slots
  for (d) and open point 3: DONE in r1-report.md 23:2x; (2) the proof as written, its results in this file; (3) the
  wording Lows into the file's first line and the report (the sec range may have gaps; a connected bot's 0-input second
  left out; the probe has no bots). The tighter reading of "connected" (LC, about 3 lines) is a Low: not taken (the
  every-second figure covers it), named in the report. Point (1) above also holds at join: a client's first full state
  is not forced (room.rs:855, :1429), and the 2 s kick takes forced ones only (room.rs:1310-1316).

## The chain, run (23:2x-23:3x UTC on 11-28; logs in /home/user/Shamble-Frontlines/.gate/lgtype/ and .gate/stopb/)
- **N1 = a0766270** (variant A by Edit in the main folder): red first, the label alone 33 of 34 (item 5), the plan
  lines alone 32 of 34 (the two pins), then 34 of 34; numstat as the dry run; diff sha256 2fac6e66... (12,929 bytes)
  EQUAL; rustup block equals rs.yaml's; old figures, CAX21 and aarch64 in ops/: none (git grep exit 1); the published
  checksum (static.rust-lang.org .../x86_64-unknown-linux-gnu/rustup-init.sha256) read 23:25:46 UTC: b1c8cb14...,
  the same; check.mjs self, ops, redact, refs pass; gate --no-smoke PASS (n1-*.log).
- **N2 = 97063f64**: r1.sh +28 -0, r1.sh alone. Its one difference from the lines read: the opening print's text
  (the read's condition 3: gaps possible, a connected bot's 0-input second left out, the probe has no figure), one
  line longer, so 28 lines against the read's 27. Proof (lgcpu-proof.mjs, n2-proof.log, every line asserted):
  attempt log "2 s (sec 0 to 1), peak 300, mean 200"; the gapped log "4 s (sec 1 to 6), peak 700, mean 550; every
  second: 7 s (6 measured), peak 950, mean 621"; warm-up only "0 s, no figure; every second: 3 s (0 measured), peak
  900, mean 800"; "ds-selftest: no log"; no probe line; the tarball made. 34 of 34; check.mjs 4 of 4; gate PASS.
- **The builds at N2** (stopb-distbuild.sh): build1n2.log (23:31:08-:29) and build2n2.log (to 23:31:41), exit 0,
  each log's worktree HEAD 97063f64...; both lists cmp-equal to r1-dist.sha256's non-comment lines and to each other;
  the seven dist files written 23:31:29 (a) and 23:31:41 (b), after each log's start; build.mjs writes a fresh dist
  (build.mjs:9). Both warm: the cargo bases kept from Y', 0 crates compiled, cargo's release step 0.09 s.
  `git diff --name-only 1ceecc32 N2`: the six files and rs.yaml (X's pin), no dist input; `6e623788 N2`: the six.
  So Y = N2 by step 2's bar; the cold, two-home proof is Y''s.
- **Disclosed:** the two worktrees were moved to N2 by `node -e` running `git switch --detach` with the worktree as
  cwd, not by git starting its own shell command (his rule 7's letter). From now on: `git worktree add --detach` and
  `git worktree remove` from the main folder.
- **CI on N2:** gate green (push and pull request); toolchain running at 23:3x UTC. X'' waits for it.
- **CI on N2 green** (gate 1321/1322 and toolchain 619/620, push and pull request, done 23:41 UTC).
- **X'' = 03f64d44** (03f64d4437f6bba1ce1002d6f67576f87d7af283): rs.yaml:69 and lg.yaml:52 1ceecc32 -> 97063f64, in
  place; name-only the two files, numstat 1 1 each, hunks printed (x2 logs); `git show X'':` of both holds N2 (rs:69,
  lg:52); rs.yaml 12,489 bytes; 34 of 34; check.mjs 4 of 4; gate --no-smoke PASS; kit compare `git diff --name-only
  X'' FETCH_HEAD -- CLAUDE.md .claude .github` empty, main's tip dae6d107 (information only: no main take-in before
  3 Dec); both raw links HTTP 200 and sha256-equal to `git show X'':` (rs da68ea47..., lg 572c9583...). CI on X''
  running; B6's head read before the links go to him.
- **The head read** (advisor-stopb-plan.md "## Head read of N1, N2, the builds and X''", COMPLETE 00:03 UTC on 11-29):
  REVISE for one Medium, LGH-1 (R1.md:147 billed the stuck console at CCX23 + CAX21's EUR 0.156 an hour); N1, N2,
  Y = N2 and X''s pins approved as they stand; warm builds enough for step 2's bar; the `node -e` moves: disclosure
  only. Its eight bars for the fix stand in for a second read (its own decision; a re-look on request).
- **X''' = d17acc97** (d17acc97da3af789dce9dca7742add5a6d30ae80), LGH-1's fix: R1.md:147 "EUR 0.156" -> "EUR 0.196"
  (0.1386 + 0.0577; 5 h 0.98 under the cap, 6 h 1.18 over: the rest of the line holds). Bars: (1) the one Edit; (2)
  `git diff --numstat 03f64d44 X''' -- . ":(exclude).checkpoints"` = R1.md 1 1, the hunk only that figure; (3) git grep
  of 0.156, 0.1562, 0.0176, CAX21, aarch64 in ops/ at X''': exit 1; (4) `git show X''':` rs.yaml da68ea47..., lg.yaml
  572c9583..., byte-equal to X'' and pinning N2: Y unchanged, no build; (5) 34 of 34, check.mjs 4 of 4, gate
  --no-smoke PASS (x3-*.log); (7) both raw links at X''' HTTP 200 and sha256-equal (x3-rawlinks.log, 00:05:09 UTC);
  (8) the Stop B task trig_01HzoZVyVnwnoTP5w1qJr3wo names X''''s full SHA (updated 00:05:29 UTC). (6) CI on X''':
  running. The Lows into r1-report.md (LGH-2 cost line, LGH-3 LC-2 and LC-7); LC-4 and the `node -e` line go in the
  links message.
- **X''' bar (6): CI 4/4 green on d17acc97** (gate 1325/1326, toolchain 623/624, done 00:18 UTC on 11-29). All eight
  bars hold: the links go at X''' (step 4), with the three stale Stop B lines, the Ubuntu 24.04 assumption, LC-4's
  line and the `node -e` line.
