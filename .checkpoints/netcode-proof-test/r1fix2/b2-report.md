# R1-FIX2, set B2: the builder's hand-back (2026-12-22)

Builder B, in the worktree `.gate/r1fix2` (detached at 16d5c7a0dc48f8c5048d6928257b95112ed40ca2), on set B1 as pushed at
7f38b952. Built: the 20 failing tests made true again, the ruling's tests 1 to 12, its 19 mutants. Nothing is committed.

**The script.** No test showed a fault in r1-run.ps1, and no hand-written line of it changed. Its SHA-256 went from
`da9903b112c0d2d25add4f2db9e5579c7af24c952eb8bb112065adaf801c1e04` to
`5e9a0023b5c02b3e101da920e276728c9d8ee7c6d7dfb9cf3f44c7e7bc4d368e` because the generated replay data in it now has row 11
answer `301` (the coordinator's point 2).

## Counts
The whole set, `node --test --test-concurrency=1`, before (B1's end) and after (18:01 to 18:09 UTC, 495 s):

| | Tests | Pass | Fail |
|---|---|---|---|
| before | 213 | 193 | 20 |
| after | 227 | 226 | 1 |

- 14 tests are new: 10 in run-rows, 2 in preflight, 2 in coverage. None skipped, none todo.
- **The one failure is meant:** test 12's answers.json check, because Builder A's file is not in this tree.

## The 20 tests that failed after B1
No test was deleted, skipped or marked todo. Assertions: run-rows 655 to 713, preflight 328 to 348, frame 176 to 177,
coverage 122 to 136 (coverage's existing tests are untouched: only two import lines, one path and its two new tests).

| Tests | What moved | The new value's source |
|---|---|---|
| preflight: PF1 to PF14 as expected; N21's two; R54 and PF14; R71 and the 5.1 archives; R83's tests 12 and 15 (7) | the fake ssh and scp write GitHub's line for (c) and (d) | R93, `preflight.pf15` |
| preflight: each preflight rule's check bites (1) | the three argument-changing fake nodes read stdin right, so each shows its own fault only | R93 (e), `preflight.pf9` |
| preflight: R83's test 9 (1) | nine files named, seven made; calls ssh, ssh-keygen, ssh, ssh, scp | R93 |
| preflight: R83's test 10 (1) | six `what` phrases; ten failing cases more, and "all four parts fail" | R93 |
| preflight: PF12 finds a fault; PF14's own failure (2) | the planted fault sits in row 9's `lg` check: row 11 has no stop to break | the ruling's test list, R88 |
| preflight: a fault the replay finds (1) | the planted fault sits in row 1a's new `y`/`Y` line | R90 |
| frame: run.embed (1) | its key list has row11 and retry; run.lines has 1a, 2 and 3, read from R90's and R91's records | R88 to R91 |
| run-rows: rows 1 to 11 (1) | "3: btime unread" stops with x3-login; "11: no IPv6" goes on, with `IPv6 fetch from LG: 000` in summary.txt | R91, R88 |
| run-rows: the computed checks of R39-R49 (1) | the precedence starts with this ruling; the source commit is 16d5c7a0 | the plan |
| run-rows: R62 and R63 (1) | the test's own state object has RetryEnd | R89 |
| run-rows: R68 and R69 (1) | the time check first, then the same compare with `-ceq` | R90 |
| run-rows: R81's test 1 (1) | PF15 is a caller of the quoting too | R93 |
| run-rows: R85 (1) | RS's version unread (255) stops with x3-login; its title says so | R91 |

Two tests were widened with it: R61's covers R88 to R93's texts, and the base walk's row 11 answers 301.

## The ruling's tests
Each runs its own short list of walks, so the replay stays at 97 walks.

| No. | Where | What it shows |
|---|---|---|
| 1 | run-rows | each of the 25 calls, lost once: the same call twice, 30 s, the walk's own end; two `sent` and two `done` for a send |
| 2 | run-rows | 8 #1: 11 calls in 300 s; 3 #1: 3 in 60 s; 9 #2 to #7: 16 in all; each with its text |
| 3 | run-rows | exits 1 and 2: one call; two outages of 4 minutes: Done |
| 4 | run-rows | 12 #2 lost for 5 minutes, 13 #1 lost once: Done. Its comment says why rows 13 and 15b's five minutes stand: a send that came back means the line is up, and the read after it still gets one try. It walks that too: 13 #2 and 15b #1 back after ten lost tries end in Done, and 13r lost after that gets one try, then row 13's stop |
| 5 | run-rows | a first try that saves LG's line and is lost, then an answer: passes |
| 6 | run-rows | the source rule over the script's syntax tree; an unlisted key, and `-Send` with `-Options`, throw before any call |
| 7 | run-rows | the script's own two guarded commands in a real bash |
| 8 | run-rows | rows 1a and 2's questions, lines, stops and 15 minutes |
| 9 | run-rows | row 3's two texts; line 3 printed once, only on a pass |
| 10 | run-rows | row 11's six answers: one call, Done, the code or `no answer` |
| 11 | preflight (two tests) | PF9's (e); PF15's (c) and (d), each failing alone; the recorded run is below |
| 12 | coverage (two tests) | README's six changes word for word; answers.json |

**Test 12's answers.json half needs Builder A's final file.** It reads `spikes/netcode-proof-run/rehearsal/answers.json`
and fails when the file, a key or a reason is missing, or a key is one too many; it never skips. On copies of the draft
(b2-answers-proof.mjs), 65 keys from row 3 on:
- the draft as it is: fails, three keys missing and three too many. It was made before the fix, so it has the old
  commands of `11 #1` (github.com, now raw.githubusercontent.com), `16 #2` (no `[ ! -e … ] &&`) and `19 #1` (no `set -C;`);
- the draft with those three keys renamed: passes;
- one key out of that: fails. No file: fails.

At 18:09 UTC the file in Builder A's worktree was still the one of 17:46, with the three old keys: copied in as it is, it
would fail this test. It has to be made again with the script at `5e9a0023…4d368e`.

## The mutants: 32 of 32 caught
b2-mutants.mjs makes each one in a scratch copy of the script and runs the named test against it; each failed on an
assertion, not on a crash (b2-mutants-out.txt).

| Ruling's no. | Mutant | Caught by test |
|---|---|---|
| 1 | any non-zero exit tried again | 3 |
| 2 | each failure starts a new budget | 2 |
| 3 | the budget not cleared by an answer | 3 |
| 4 | the budget not cleared after a send | 4 |
| 5 | row 8's before-list read inside the loop | 5 |
| 6 | the stdin missing on the second try | 1 |
| 7 | 19 #1's prefix missing | 7 |
| 8 | 16 #2's prefix missing | 7 |
| 9 | row 11's stop back | 10 |
| 10 | raw text from row 11 in the summary | 10 |
| 11 | `yes` taken as yes | 8 |
| 12 | row 2 without its time check | 8 |
| 13 | a fourth try at row 2 | 8 |
| 14 | row 3's old text on a 255 (3 forms: 3 #1, #2, #3) | 9 |
| 15 | x3-login on `lg` | 9 |
| 16 | the known_hosts not deleted before (c) | 11, PF15 |
| 17 | the known_hosts not deleted before (d) | 11, PF15 |
| 18 | (c) judged by its exit status (2 forms: 0 passes; 255 passes) | 11, PF15 |
| 19 | (d) judged by its exit status (2 forms: 0 passes; 1 or 255 passes) | 11, PF15 |

Nine more of mine: 6 #2 made past the function (6), 3 #1 with five minutes (2), the ssh options missing on the second try
(1), the budget one try short (2), row 2's time check after the compare (8), row 11 tried again on a 255 (10), line 3
never printed (9), PF9 taking a byte-order mark (11, PF9), an unlisted key let through (6).

The first run caught 31. Number 5 was not made (its place in the script was found twice), and number 8 failed a helper's
assertion instead of the guard's own. The driver and the helper were mended and all 32 made again.

## Test 11's recorded run (OpenSSH 9.6p1, this container)
Made in set B1 with b1-pf.mjs; its full output is b1-pf-out.txt. The script's own Invoke-PreflightPF15 ran against a sshd
on 127.0.0.1:52222 that lets nobody in: `/usr/sbin/sshd -D -e -f <conf>`, its own ed25519 key, `PubkeyAuthentication yes`,
`AuthorizedKeysFile none`, passwords off. Swapped for the run: pf15.host to 127.0.0.1, pf15.line to
`[127.0.0.1]:52222 <that sshd's key>`, the fetch config's `Port 22` to 52222. The second host stayed 198.51.100.20.

```
ssh -F <folder>/pf15-fetch-config npt-fetch exit
ssh-keygen -lf <folder>/pf15-scan.pub
ssh -F <folder>/pf15-ssh_config -E <folder>/pf15-ssh.log -o PubkeyAuthentication=no npt-rs exit
ssh -F <folder>/pf15-jump-config npt-fetch-lg exit
scp -F <folder>/pf15-jump-config npt-fetch:x <folder>/pf15-no-copy
```

| Folder | (c), the jump | (d), the copy |
|---|---|---|
| `afolder` | passes: ssh 255 in 77 ms | passes: scp 255 in 84 ms |
| `a folder` | **fails**: ssh 255 in 10 ms, "the jump through a first server did not reach GitHub (a space in the clone folder's path also causes this)" | passes: scp 255 in 69 ms |
| `no ProxyJump` (that line taken out) | fails, same words | not read here |

(a)'s fingerprint and (b) print their failures in all three runs: they hold GitHub's own values, and this sshd is not
GitHub. pf15-no-copy was never made. The sshd (pid 9653) was stopped by its pid. The failure with a space is the check
doing its job: ssh's ProxyJump cannot take such a path, and the text says so.

## Final checks
- gen-data `--check`: `same` seven times, before and after the whole set.
- pwsh 7.7's parser on r1-run.ps1: 0 errors. ASCII, LF, no byte-order mark. The ascii and ps51-rules tests pass.
- `node tools/gate.mjs --no-smoke`: GATE PASS. As in B1, a link to the main folder's tools/node_modules was made for the
  run and removed after it.
- **The frozen folder is unchanged, checked another way.** My shell now starts in Builder A's worktree and git may not
  follow a folder change, so the brief's two git commands would have read A's copy. Instead, `git ls-tree -r
  d17acc97da3af789dce9dca7742add5a6d30ae80 spikes/netcode-proof` gave the 464 files, and a small script compared this
  worktree with it: every blob and mode equal, no file too many. The two commands themselves are for the coordinator to
  run here.
- Nothing was written under rehearsal/, and no helper file is left in the test folder.

## Points
1. The draft of answers.json must be made again, or its three keys renamed, after a rehearsal with the fixed script.
2. x3-login's "start the run again" without a limit, and row 23 reading only redact-check's exit status, wait for the
   security review and the review pass, as told. Nothing was built for them.
3. Nothing here ran on Windows: PowerShell 5.1, Windows' ssh.exe and scp.exe stay unproved until his preflight.
4. The eleven b1-* files in this folder were in B1's list but are not in 7f38b952. They are unchanged (checked against
   b1.sha256) and stand in b2.sha256 again, because b1-pf.mjs and b1-pf-out.txt are the evidence for the recorded run
   above. If they were left out on purpose, drop those lines.
5. No command of mine was refused in this set.
6. Searched every file of b2.sha256 for a Windows user folder: only the tests' own placeholder, `someone`.
