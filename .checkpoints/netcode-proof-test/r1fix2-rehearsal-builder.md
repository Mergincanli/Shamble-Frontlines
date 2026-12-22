# R1-FIX2, builder A (the rehearsal): notes
Worktree .gate/r1fix2-rehearsal (detached at 16d5c7a0). Set A1 now; A2 later, on builder B's script. Never commit.

## Plan (2026-12-22, about 15:30 UTC)
- **Shape:** `spikes/netcode-proof-run/rehearsal/`: `rehearse.sh` (root; machines, first boot, sshd), `rehearse.ps1`
  (the laptop: r1-run.ps1's own functions, loaded from the file), `net.py` (the network and three small stand-ins:
  no iproute2 or ping here), `answers.json`. Work folder is an argument; keys are made there at run time.
- **Machines:** RS and LG are each a chroot on an overlay of this container's root, with own mount, pid, net, uts, ipc
  and time namespaces: real paths (/etc, /opt/npt, /var/lib/npt), port 22, a fresh boot time from the kernel itself
  (time namespace: btime, /proc/uptime and `uptime -s` agree). The laptop's side is the router between them; the two
  Hetzner firewalls (ops/firewall/*.txt) are nft rules there, so C5's fwcheck and ping are real.
- **Addresses:** the walks' own documentation addresses (changed from the first plan: no other address may stay in a
  file). Row 23 finds them through vms.txt, as on the day.
- **Real:** the frozen wrappers, sudoers, user data, ruleset, sshd settings, first-boot steps that need no internet, a
  git clone at commit Y, r1.sh itself, and the real npt-server, npt-super, npt-load and npt-judge (built offline here).
- **Swapped:** r1.sh's lengths only (each swap must hit once; printed); `--full` keeps them.
- **Stood in for:** ip, ping, systemctl, systemd-run (no systemd here), npt-s14 (no netem in this kernel), ping.exe, the
  dist's checksums, waits capped in the short mode.

## State
- Files: rehearsal/lab.py (was net.py in the plan), rehearse.sh, rehearse.ps1. Work folder used: the scratchpad's
  `rehearsal/` (its `target/` and `target-bites/` hold the real binaries; each run makes `run-<time>/` there).
- 15:48 UTC: the first pass (cut at 170 s by its own timeout) got from row 3 into row 16 with every reply real and
  every row passed, row 11 handed in. The whole pass was started at 15:52.

## Findings
- Row 11: LG's real answer is exit 6 and the one line `000` (no name service here); 200 handed in. Known fault.
- Rows 3 to 16: every real reply equals the typed one in form; the server chain ran all six blocks to `done` (short
  lengths), headers, calibrate and ds-selftest with 48 real bots READY in time.
- Detached starts 12 #2, 14 #2, 16 #2: back in 0.14 s, the next read says live.
- r1.sh's starts block prints 40 lines `room-04.holder: No such file or directory` into chain/starts.log (down_all runs
  room_down once per start on a room already down, r1.sh:311-312): harmless.
- Row 10 #3, first start: `grep: .ssh/known_hosts: No such file or directory` on his console (the file does not exist
  yet on RS); the `||` then makes it. Harmless, but an error line he will see.
- 16:01 UTC: the first whole pass (15:49 to 16:00, short lengths): rows 3 to 21 passed, row 11 handed in. It stopped at
  row 22, and that was the harness's own fault: `.gate/npt-run` was a link, and the frozen redact-check.mjs then does
  nothing (its last block compares import.meta.url, which node resolves through links, with argv[1]): exit 0, no output.
  rehearse.sh now makes a real folder. A second whole pass was started at 16:02.
- From that, a weak spot of the script's own: row 23 (Invoke-Row23) looks at the exit status only, so a redact-check that
  checked nothing passes there; row 22 reads the last line too and stops. On the short path (row 22 skipped) and the
  early path only row 23 stands. Preflight's PF14 runs row 22 on its sample, so it would show before any paid time.
- Rows 17 to 21: every real reply equals the typed one in form. Row 20 lists one file the walk does not have
  (`s14/attempts`), copied by row 21 like the others.
- Results folder of the first pass: no dotted address in any file; the frozen redact-check run by its real path over it
  says 12 (s14) and 23 (all) items, 0 findings. Row 22 with documentation addresses cannot show a leak (they are on its
  allow-list): the grep is the evidence.
- Rows 14s and 20m, 19 #2 and the bringup copy are not on the on-time walk: never called here, still typed.

## Set A1 closed (17:50 UTC)
- The second whole pass (16:02 to 16:14, `run-160240`, script SHA-256 c6ba4c13...47bae4): rows 3 to 25 all passed, row 11
  handed in, Invoke-RunMode returned 0, check-results PASS. 47 of 65 reply keys real. Result: r1fix2/a1-result.txt.
- The paid machines run Ubuntu 24.04 as this container does: the same OpenSSH 9.6p1, sudo, tar, bash and procps packages.

## Set A2 (started 17:50 UTC; the fixed script, SHA-256 da9903b1...01c1e04)
- **Plan.** rehearse.sh gets `--cases <list>`: one set of machines, then its cases in order, each its own start of the
  script (a new pwsh). Groups: (1) `on-time` (checks 1, 2, 3), then on the same machines three second starts after a real
  collect cut on RS: `rs-away` (check 5: RS's sshd stopped 40 s at row 8; 19 #2 plain), `rerun-before`, `rerun-after`
  (19 #2's own check); (2) `lost-before`; (3) `lost-after` (check 4); (4) `no-key`, `other-host-key`, `lg-down` (check 6).
- The lost calls: an ssh stand-in that the recorder puts in for the one try of each run.retry key; the 30 s waits are real.
- The once-only starts are counted on RS from r1.sh's own `attempts` files. The script and its data, tools and walks.mjs
  are read from the folder of `--script` (a copy in the work folder, taken from the main folder's 7f38b952).
- 17:53 UTC: the harness for A2 is built (rehearse.sh --cases, rehearse.ps1 -Case). Finished cases are copied to
  `<work>/done-<script sha>/<case>/`; `--cases assemble` puts them together. The source copy is `<work>/a2-src/`.
- **Check 6, no-key:** ends in x3-login. FINDING (Low): the tries are fewer than R89's test 2 says: row 3's first call got 2
  tries, not 3, since each try takes some time and the next one must START within 60 s of the first 255 (30.4 s, then
  60.1 s: too late). For the same reason a dead line at row 8 gets 10 tries at most, not 11 (8 when each try waits its
  10 s ConnectTimeout). The rule's words hold; only the counts in the tests need a clock where a call takes no time.
- 17:58 UTC: check 6: other-host-key ends in x3-login too (2 tries; ssh says 'Host key verification failed'). Both cases ran
  with an assertion of 3 tries, which R94 does not ask for: taken out, they run again at the end. lg-down runs.
- Row 11 in the on-time case: real curl on LG gives exit 6 and `000`; the run went on. Running now: the on-time group
  (since 17:54) and lost-before (since 17:58); lost-after starts when lost-before is in its chain.
- 18:00 UTC: check 6, lg-down: 10 tries in 272 s, each 255 from the real ssh, then row 8's text. As predicted (R89's test 2
  says 11). The three cases run again now with the counts out of the assertion.
- 18:06 UTC: checks 1, 2, 3 and 6 PASS on the fixed script (cases on-time, no-key, other-host-key, lg-down). Row 11's line in
  summary.txt: `IPv6 fetch from LG: 000`. The five detached starts came back in 0.14 to 0.17 s. Results are in
  `<work>/done-da9903b112c0/`. Still to come: rs-away and the two reruns (same machines), lost-before (since 17:58),
  lost-after (start about 18:11), then `trial-cut` (not one of the six: rows 14s and 20m for real), then `--cases assemble`,
  a2-result.txt, answers.json, a2.sha256.
- 18:12 UTC: 19 #2 after a cut collect: plain, lost before, lost after each started exactly one collect on RS and ended in
  Done; the harness printed FAIL only because its own list did not know that a second start skips rows 8 to 11 and 13
  (R75). Fixed; they run again (`rerun`, `rerun-before`, `rerun-after`) on lost-after's machines. For the same reason check
  5 (RS away at row 8) must be a first start: it is now its own case on fresh machines (`rs-away`), which then also
  gives the short path (npt-load killed on LG in row 14). FINDING (Low): after such a second start summary.txt has no
  `IPv6 fetch from LG:` line and says `LG build: no build done line read` (those two live only in the first start's memory).
- Running: lost-before (since 17:58), lost-after + the reruns (since 18:10). Next: rs-away, assemble, a2-result.txt,
  answers.json, a2.sha256, hand back.
- 18:14 UTC: the coordinator gave the final script, SHA-256 5e9a0023...4d368e, in `.gate/r1fix2/spikes/netcode-proof-run/`
  (read only). Compared: r1-run.ps1 differs from da9903b1 in line 105 only (the generated replay data); data/replay.json
  and four test files differ; walks.mjs, tools/ and the rest of data/ are the same. Checks 1, 2, 3 and 6 ran on da9903b1 and
  stand; lost-before (row 16 by then) also ends on da9903b1. lost-after was in row 7: stopped, started again on 5e9a0023.
  Also started on 5e9a0023: on-time (for the final answers.json) with rerun, rerun-before, rerun-after. Then rs-away on it.
  `--cases assemble` now takes each case from this script's folder first, else from the other one, and names the SHA.
- 18:22 UTC: **answers.json claimed too much** (the coordinator's correction). The rule is now a table in rehearse.ps1 (`$Ours`,
  used by each case and by `--cases assemble`): a key is `typed: <reason>` when the row passes on something the harness
  made, put there or cut short, though the call is real. Moved from `rehearsal` to `typed`:
  - 3 #1 and 9 #2, `cat /etc/npt/role`: the role file was written by the harness's cloud-init, from the frozen yaml
  - 3 #2 and 13 #1, the boot times: --boot's own values
  - 4 #1 and 9 #1, steps.log: the frozen first boot's log, but its clone and build were swapped (`build done` in seconds)
  - 6 #1 and 9 #5, the user data: the file was put there by the harness
  - 6 #2 and 9 #6, `npt-userdata head`: both clones' HEAD was written by the harness
  - 9 #3, `id -nG`: the harness made the user npt in its own group only; the first boot had nothing to take away
  - 12r: the page's checksums (dist.sha256) and both Hetzner firewalls are the harness's
  - 14r: row 14 passes on the results of a probe cut to 60000 packets
  - 16r: the blocks are cut short, so not shown that the chain ends before D - 0:20
  - 19r: collect ran over short logs and S14's made data, so not shown that it ends before D - 0:03
  - 3 #3 and 9 #7, VERSION_ID (moved at 18:42): this container's own Ubuntu 24.04, not Hetzner's image
  - 7 #1, `npt-ctl peers` (moved at 18:42): the programs are real, but the sshd settings and the ruleset they print were put
    there by the harness's cloud-init, from the same yaml that row 7 compares them with
  (18 keys in all. With the short path's four keys now real: 35 rehearsal and 30 typed.)
  Kept `rehearsal`, looked at with the same question: 9 #4 (sudo's own list; its file was installed by the frozen first boot
  itself, though there was no cloud-init sudo file here for it to remove), 11 #1 (row 11 judges nothing; the answer is
  curl's own), 13r (reads back what the script itself sent), 16 #3 (row 16 goes on at `done` and at `stopped`), 18r (the
  bites run at their own length), 20 #1 and the copies (only RS's checksum is judged).
- 18:22 UTC: a refused command, my slip: a redirect to a path held in a variable, then an `mv` on a relative path; both not
  run again in that form. One edit of rehearse.ps1 (the `$Ours` table) went in by a python script and an `mv`, not by the
  Edit tool, before the guard spoke; all later edits by the Edit tool.
- 18:22 UTC: **check 4, lost-before: PASS** (da9903b1): Done, check-results exit 0; 24 of 24 retried calls lost once before RS
  ran them, each answered on the next try at least 30 s later; RS's own log: each once-only start once. rs-away started on
  5e9a0023. Running: lost-after and on-time + reruns (5e9a0023).
- 18:26 UTC: on 5e9a0023: **checks 1, 2, 3 PASS again** (the pass for the final answers.json). **Check 5 PASS** (rs-away): row 8's
  call gave 255, 255, 0 (tries at 18:21:32, 18:22:02, 18:22:32; ssh said `Connection refused`), and the run went on to row
  14. Not one of the six, same case: npt-load killed on LG in the trial: row 14 stops with x14-other's text, then 14s, 20m,
  21 to 24 pass and check-results accepts the archive, so rows 14s and 20m and the two short-path copies are `rehearsal`.
- Still running: lost-after; rerun, rerun-before, rerun-after (after on-time). Then assemble, a2-result.txt, answers.json,
  B's completeness test on it (a scratch copy), redact-check, a2.sha256, hand back.
- 18:36 UTC: **check 4 PASS, whole**: lost-after (5e9a0023): Done; 24 of 24 calls lost once after RS ran them; on RS each
  once-only start once (r1.sh's own log and its attempts files; probe 2 is the trial and the chain's block); second tries
  that gave 1: 15 #1 (the folder is there) and 16 #2 (R89's guard), both read back by the next read. rerun, rerun-before,
  rerun-after (19 #2, 5e9a0023): one collect started after the cut one, each time. **All six checks PASS.**
- a2-result.txt and answers.json are in place: 38 rehearsal, 27 typed. B's completeness test (coverage.test.mjs, R88) passes
  on it in a scratch copy. redact-check on what I leave: 3 findings, all the walk's own made-up public host key inside
  answers.json's keys of 10 #3 and 10r (the same text is in data/commands.json's and data/replay.json's walk data); the
  test wants those keys as they are, so they stay.
- 18:37 UTC: two faults of the harness, found by assembling in a second work folder: the build named `-p npt-load`, which is
  a program of npt-bots, not a package, so a new work folder could not build (mine were built by hand first); and assemble
  could take an older run of a case from another script's folder: it takes the newest now. Both fixed. A pass of
  check 1 from an empty work folder runs now, on the final harness.
- 18:45 UTC: **real answers against the walk's typed ones** (on-time, 5e9a0023; every line, numbers and hashes left out).
  None changes what a row does:
  - 11 #1: exit 6 with `000`; the walk types exit 0 (a code). The fixed row 11 records it and goes on.
  - 4 #1, 9 #1: 14 and 10 real log lines; the walk types 2. One of them, `unattended-upgrade returned non-zero (recorded)`,
    is this container's (no internet).
  - 9 #4: sudo prints one command per line and other Defaults; the walk types them on one line, with commas.
  - 12r: alone.txt's real sentence, not `hand-made`. 14r: about 150 presence.txt lines the walk lacks (P1's counts).
  - 16 #3: also `running` and `pending` for headers, probe and calibrate, not only for s14.
  - 17: `time<1ms`, not `time=1ms` (this container's network). 20 #1: one file more, `s14/attempts`; it is copied and accepted.
- ssh's own lines on the screen (`Permission denied (publickey).` once, at row 2's key fetch; `Warning: Permanently added`)
  come on every pass; README's lines 68 and 184 tell him so.
- 18:45 UTC: answers.json and a2-result.txt assembled again with the three keys moved; B's completeness test passes on it. The
  pass from an empty work folder was stopped for that edit and runs again on the final harness (build included).
- 18:57 UTC: **the final harness from an empty work folder: PASS** (programs built, then checks 1, 2 and 3 on 5e9a0023, 11.5
  min). The six checks' cases ran on earlier copies of rehearse.ps1 and rehearse.sh; the final copy puts them together
  byte for byte the same each time. The work folder and its programs stay. Handed back; next is the review pass.
