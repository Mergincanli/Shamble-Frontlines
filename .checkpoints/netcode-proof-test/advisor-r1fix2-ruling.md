# Advisor agent: notes on the R1-FIX2 ask (2026-12-22)

Notes first; the ruling is the one section below them, ready to be appended byte for byte.

- READ: main's advisor.md; the ask (plan :5921-6006); r1-run.ps1 at d222e4e5 (every ssh call, New-RunState, rows 1a to
  25, PF9, PF15, the replay's stand-ins, the four embeds); README.md; npt-ctl; r1.sh's chain, lg-boot and probe parts;
  gen-data.mjs; the tests that touch row 11, row 2, row 3 and the summary; the reviewer's harness; check-results.mjs.
- RAN: jq over the embeds, git log and status, tool versions (OpenSSH 9.6p1, pwsh 7.7.0); the frozen redact-check on a
  sample summary with R88's three line forms (0 findings, exit 0); a grep that R88 to R95 are unused in the plan.
- NOT RUN by me: any ssh, any test, gen-data, the gate. `getent ahostsv6` answered nothing for any host here,
  ipv6.google.com included, so this container cannot show an AAAA record: the coordinator's DNS reading stands, not mine.
- REFUSED twice by the guard, both my own slips of form: a probe script that redirected into a variable path (PF15 (c)
  and (d)), and a read that also held `git -c`. The probe was not run another way: R93 rests on the coordinator's
  probe-cd.sh, and its TEST-NET host and the space-in-the-path case are for the builder to run. The second one's plain
  file reads were run again without the git part.
- Findings that shape the ruling:
  1. Nine later sends lose the run when their one connection fails before it reaches RS: the read after it says `none`
     in context B, which is a stop (15b #1 loses it after reaching RS too).
  2. 19 #1 has no `set -C`, so it cannot be sent again safely as it stands.
  3. After step 11 nothing on the screen says that row 3 passed: the next line comes about 10 minutes later (row 5).
  4. Row 10 #2's stdin through 5.1 has no preflight check, and node can check it free on his own laptop.

## Ruling: R1-FIX2, row 11, the one-try calls and the rehearsal (2026-12-22)
The advisor agent's answer to "Ruling ask: R1-FIX2, row 11, the one-try calls and the rehearsal (2026-12-22)". His
choice (a) is in history.md, 2026-12-22 14:42 UTC. Read at d222e4e5: r1-run.ps1, README.md, npt-ctl, r1.sh,
gen-data.mjs, the tests, the reviewer's harness. "Ran" below means run by this agent; everything else is read. It adds
R88 to R94 and wins over every earlier ruling where they differ; the builder's addendum names it first in "Which text
wins". Change type: logic and netcode; risk tier 1. spikes/netcode-proof stays as it is at d17acc97.

- **Verdict (R1-FIX2): approved with this ruling's changes.** The ask is right in its aim and in most of its points.
  Four things in it are overruled:
  - Point 2 leaves out the sends that matter most. One dropped connection there can lose a paid run (R89's table), so
    nine of them join the retry.
  - Point 1 puts row 11's answer on his screen only. He is away then and sends only the results file, so it goes into
    summary.txt.
  - Point 4 gives the login text to row 3's first call only. Exit 255 means no login on any of the three, so all three
    get it.
  - Point 5 fixes step 13 only. Row 3 can now take a minute or more after step 11, so he needs a line that says he can
    go.
  - Added beyond the ask, both small: that line (R91), and a free check of row 10 #2's input line on his own laptop
    (R93 (e)).

- **R88 (row 11 records, never stops):** Row 11 makes its one call, once, and goes on whatever comes back, exit 255
  included. Its stop text leaves run.rows. The host becomes raw.githubusercontent.com, since github.com has no AAAA
  record and would read `000` for ever (the coordinator's DNS reading; this container could not confirm it, and nothing
  depends on it now).
  - **What it keeps:** one line in summary.txt through `$State.Named`: `IPv6 fetch from LG: ` and the code when the
    answer is one line of exactly three digits, else `no answer`. No other text from LG is ever written. Any code but
    `000` means IPv6 works (301 is likely). Ran: the frozen redact-check passes these line forms. check-results has no
    rule on such a line, so it does not change.
  - **For R1's report:** RS's own fetch (r1.sh:477, frozen) still asks github.com, so its `000` says nothing about RS.
    A start that skips LG's rows (R75) writes no line; the report then says "not read".
  - **The typed-in answers:** one file, `spikes/netcode-proof-run/rehearsal/answers.json`: for each reply key of the
    on-time walk (walks.mjs's `base()`) from row 3 on, `rehearsal` (a real run gave an answer that the script passed)
    or `typed` with a reason of a few words. One test fails when a key has no entry. No notes file in git beside it.

- **R89 (one lost connection):** `Invoke-RemoteRetry -State -Key -HostAlias [-Values] [-Options] [-InputText] [-Send]`
  makes every call named in run.retry's `calls`; it throws on a key that is not there. With -Send each try goes through
  Send-Remote (so each try has its own `sent` and `done` lines), else through Invoke-Remote.
  - **The rule:** any status but 255 returns at once and clears the budget. On 255 it waits 30 s and tries again, while
    the next try starts within the budget, counted from the first 255 since the last answered call. Then it returns
    the 255, and the row's own rule applies as today.
  - **The budget** is 300 s, and 60 s for row 3's first call. Its end is held in a new state field, `RetryEnd`, so rows
    6 and 9 on a dead line stop after about 5 minutes in all, not 5 minutes per call. A send that returns 255 clears it
    too, since the run may go on after it.
  - **Printed while it waits:** nothing by the script. ssh's own line shows each failure, as today.
  - **Row 8** keeps its code: its before-list is read once, before the function is called, so a try that saved LG's key
    and then dropped still counts as one new line.
  - **Is a repeat harmless?** Yes, by reading. `npt-ctl peers` rewrites the same set, file and reload. `loadkey` replaces
    one file in one move and refuses a cut or empty line. A new start already sends rows 3 to 10 and 13 #1 again (not
    once the server chain has started: R75). The ask's claim holds.
  - **The later sends, today and from now on:**

    | Send | 255 before RS ran it, today | 255 after RS ran it, today | Now |
    |---|---|---|---|
    | 10 #3 | x10, run lost | passes (10r says once) | retried: it adds the line only when absent |
    | 12 #2, 14 #2 | x12-cnr, x14-cnr, run lost | passes | retried: `set -C` refuses a second start |
    | 13 #2 | row 13's stop, run lost | passes | retried: it writes the same file again |
    | 14s #1, 20 #1, 20m #1, row 21 | retry already | retry already | unchanged |
    | 15 #1 | x15, run lost | passes | retried: a second `mkdir` fails and moves nothing |
    | 15b #1 | x15b, run lost | x15b, run lost | retried: the tar is made again |
    | 16 #2 | x16-call, run lost | passes | retried, with a guard in front: no second chain once a log exists |
    | 18 #1 | x18-call: the bites lost, the rest kept | passes | accepted, one try |
    | 19 #1 | x19-cnr, every result lost | passes | retried, with `set -C; ` put in front |
    | 19 #2 | x-unexpected, every result lost | passes | retried: `set -C` refuses a second start |

  - **Plainly:** nine of these sends could each lose a paid run on one dropped connection. Each window is a second or
    so, right after a good read, so the chance is small; 19 #1 comes after about three hours of paid work.
  - **Two commands gain a prefix** (the block's `command_prefix`), and neither ever refuses a first send:
    - 19 #1 gains `set -C; `: 19r says `none` only when run-collect.out is absent. Without it a second try would start a
      second collect over the first.
    - 16 #2 gains a test that server.chain.log is absent: 16r says `none` only when it is. Without it a chain that
      started and ended inside the retry's minutes would be started again (r1.sh removes `server.ended` first). A
      refused try exits 1, which is an answer; 16r then says `live`, `ended` or `cut`, and row 16 goes on.
  - **18 #1 stays one try:** its gate allows a start until D - 0:30, and bites still running at D - 0:20 mean that
    nothing is collected (x18-limit). A start 5 minutes late could so cost every result; without it only the bites go.
  - **"Never again" now reads:** one send is one or more tries, each but the last ended in 255. The decide table does
    not change. A budget that runs out ends as today, and a later start still never sends it again.
  - **Accepted:** 14 #2 or 16 #2 up to 5 minutes later than its fit gate (r1.sh's own `deadline_ok` still guards each
    block, and each row's limit counts from the last try); two tars at once on 15b #1, as 14s #1
    already allows. Long outages in rows 12, 14, 16 and 19 between sends are covered today: the marker reads retry
    until each row's own limit.

- **R90 (one slip at the two questions):**
  - **Row 1a:** the answer, trimmed: `y` or `Y` goes on; `n` or `N` stops with today's text; anything else prints
    run.lines `1a` and asks again, with no limit.
  - **Row 2:** three tries. After each answer the 15 minutes are checked first: past them, row 2's stop at once. A match
    (today's compare, unchanged) goes on. The first and the second miss print run.lines `2`; the third stops with row
    2's text. The miss line sends his eyes to the console on purpose: the script's own copy is on the same screen.

- **R91 (row 3 when it cannot log in):** any of row 3's three calls that still ends in 255 stops with a new
  run.script_texts entry, `x3-login`. Every other failure keeps today's text; x3-image and the clock texts do not
  change. When row 3 passes, run.lines `3` is printed once, at its end.
  - Why the text points at "the line just above": ssh writes its reason there, and only 'Permission denied (publickey)'
    means a wrong key. A failed host-key check falls under "anything else": the new start reads the key again and asks
    him to compare it again, so nothing is trusted.

- **R92 (his README):** the block's `readme` list, each `from` found once in README.md (ran) and replaced by its `to`,
  white space read as one space. The entry with no `from` is a new bullet, first in step 13. His minutes stay 3, 18
  and 8 (29).
  - The `to` words replace the ones that earlier rulings pinned: step 3's bullet is rows.json's `r84_step3_pf15`, and
    step 11's sentence ends `r70`'s paragraph. gen-data applies the replacement to both, then checks README.md as today.
    Nothing pins the sentences of steps 10, 12 and 13 today (ran: a search of the tests, rows.json, gen-data and the
    plan); one new test holds every change to the block. The map lines stay.
  - The README test counts two questions in the script, so each question stays written once, inside its loop.
  - Step 12 quotes run.lines `3` word for word, and the test compares the two.
  - Step 13's restart is backed by existing walks: "resume: 19 sent before, live then ended" and R75's restart with LG
    deleted both reach Done.
  - Step 3's walk count stays 97: one walk leaves the replay and one comes in (Tests).

- **R93 (preflight: the jump, the copy and the typed line):** three free checks on his own laptop.
  - **The config:** PF15 writes one more file, `pf15-jump-config`: run.fetch.config filled for github.com, then the
    block's `jump_lines`. Both hosts name PF15's fetch known_hosts. The second host's address is a documentation address
    (`<LG>` of PF9's samples), so a call that did not jump could never write GitHub's line.
  - **(c) the jump, (d) the copy:** before each, the fetch known_hosts is deleted. The arguments are the block's `c_args`
    and `d_args`. The exit status is not read (255 or 1 is normal). The part passes when that file then holds exactly
    one line and it is GitHub's published line (pf15.line, `-ceq`). Read-HostKeyLine's reading of the file becomes a
    small function that (a), (c) and (d) share. This rests on the coordinator's probe (OpenSSH 9.6p1, Linux). The
    documentation address and a space in the path were not in it: test 11's recorded run must show both.
  - **A failure** prints PF15's own text once per failing part, with `what`'s `c` or `d`. Both run whatever (a) and (b)
    gave. Nothing ssh prints is read.
  - **(e) row 10 #2's stdin,** in PF9: Invoke-Native sends one sample key line (`ssh-ed25519 ` and the last field of
    pf15.line) to node on its stdin. node must get exactly those bytes and one CR LF or LF. A window in code page 65001
    may put a byte-order mark in front (the reviewer's Low), and loadkey would then refuse the key in paid time. A
    failure prints PF9's text with `<command>` as the block's `stdin_name`.
  - **What this still does not prove on his laptop:** a login with his key, a command's output, the jump after a login,
    and scp writing a file. A space in the clone's path now shows here as a failed (c).

- **R94 (the rehearsal):**
  - **(a) here, before the review.** The reviewer's harness goes to `spikes/netcode-proof-run/rehearsal/`: one shell
    script (root, `unshare -m`), one PowerShell script and a stand-in r1.sh. It takes its work folder as an argument and
    makes its keys at run time. No key, no log and no address but loopback and documentation ones go into git. It is no
    `*.test.mjs` file and no part of CI or the gate. It stops each process it starts by its pid.
  - **What runs for real:** r1-run.ps1's own functions; two sshd with the frozen sshd settings; the frozen sudoers,
    wrappers, npt-ctl, user data and ruleset. The stand-in r1.sh writes small files in the frozen formats. Its `chain)`
    case is cut from the real r1.sh at run time, never retyped. The harness sets what rows 0 to 2 leave behind and a
    fresh boot time, and stands in for ping.exe.
  - **It passes when all of these do, each printed with its result:**
    1. One whole pass, rows 3 to 25 in the script's order, ends in Done, with a results file that check-results accepts.
    2. Row 11 with no IPv6 in the container writes `000` or `no answer`, and the run goes on.
    3. 12 #2, 14 #2, 16 #2, 18 #1 and 19 #1 each return within 10 s while the stand-in still runs, and each read says
       `live`, then `ended`.
    4. A second whole pass in which every call of run.retry is lost once before RS runs it, and a third in which each is
       lost once after RS ran it (an ssh stand-in that returns 255), both end in Done. After the third, each once-only
       start ran once. 19 #2 gets its own short check, after a stand-in collect that was cut.
    5. RS's sshd is stopped for 40 s at row 8: the real ssh gives 255, and row 8 passes on a later try.
    6. A key RS does not know ends in x3-login; another host key on RS also ends in x3-login; LG's sshd down for good
       ends in row 8's text.
  - **It cannot show,** and answers.json says so: Hetzner's own user data and boot times, the real blocks' results and
    lengths, row 17's ping.exe, and anything of Windows.
  - **(b) on Windows** needs Mustafa's own yes, because it adds a file in `.github/`. Nothing in (a), the review or the
    build waits for it. If he says yes, its shape is the ask's, with these limits:
    - The first step prints the versions of Windows PowerShell and ssh.exe and fails if 5.1 or ssh.exe is missing. The
      harness runs under powershell.exe, never pwsh.
    - Pushes of this branch only, and only when the run script, the rehearsal or the workflow file changes. `contents:
      read`, no secret, `persist-credentials: false`, a 60-minute job limit. Every action is pinned to a full commit
      and every download to a SHA-256 written in the file.
    - The repository is public, so the job's log is too: it prints no address but loopback and no key.
    - WSL's kernel on that machine is not verified. If nft does not work there, row 7's ruleset text is taken from (a)'s
      run, and the job says so.
    - The security-auditor reads the workflow file before it is pushed. Two hours of building at most; past them READY
      goes out without it. The file is deleted when the proof closes.
  - **If he says no, or it does not work,** READY names what stays unproved on Windows: a login with a key, output and
    exit codes over ssh, the jump and the copy after a login, and a detached start that returns at once.

- **The data block (R1-FIX2):** gen-data reads it from this section and asserts each string in its place.

```json
{
  "row11": {
    "command_from": "https://github.com", "command_to": "https://raw.githubusercontent.com",
    "stop_gone": "LG cannot reach the internet over IPv6. Delete LG, then RS.",
    "summary": "IPv6 fetch from LG: ", "code": "^[0-9]{3}$", "none": "no answer"
  },
  "retry": {
    "status": 255, "every_s": 30, "budget_s": 300, "first": {"key": "run 3 #1", "budget_s": 60},
    "calls": ["run 3 #1", "run 3 #3", "run 3 #2", "run 6 #1", "run 6 #2", "run 7 #1", "run 8 #1", "run 9 #2", "run 9 #3",
      "run 9 #4", "run 9 #5", "run 9 #6", "run 9 #7", "run 10 #1", "run 10 #2", "run 10 #3", "run 12 #2", "run 13 #1",
      "run 13 #2", "run 14 #2", "run 15 #1", "run 15b #1", "run 16 #2", "run 19 #1", "run 19 #2"],
    "ruling": "R89"
  },
  "command_prefix": {
    "run 16 #2": "[ ! -e /var/lib/npt/results/r1/chain/server.chain.log ] && ",
    "run 19 #1": "set -C; "
  },
  "script_texts": {
    "x3-login": "This laptop could not log in to RS. If the line just above says 'Permission denied (publickey)', RS was not created with the key npt-r1: delete LG, then RS. If it says anything else, check the laptop's internet and start the run again with README step 10's command."
  },
  "lines": {
    "1a": "Type y for yes or n for no.",
    "2": "That does not match. Look at RS's console again, not at this window: take the line that ends in (ED25519) and type the last 8 characters of its long code, capital and small letters as shown. Three tries in all.",
    "3": "RS answers. You can go now; be back by the times of README step 12."
  },
  "preflight": {
    "jump_config": "pf15-jump-config", "copy": "pf15-no-copy",
    "jump_lines": ["Host npt-fetch-lg", "  HostName <LG>", "  ProxyJump npt-fetch", "  User npt",
      "  StrictHostKeyChecking yes", "  UserKnownHostsFile <known_hosts>", "  GlobalKnownHostsFile <known_hosts>",
      "  BatchMode yes", "  PubkeyAuthentication no", "  PasswordAuthentication no", "  KbdInteractiveAuthentication no",
      "  ConnectTimeout 10"],
    "c_args": ["-F", "<jump-config>", "npt-fetch-lg", "exit"],
    "d_args": ["-F", "<jump-config>", "npt-fetch:x", "<copy>"],
    "what": {
      "c": "the jump through a first server did not reach GitHub (a space in the clone folder's path also causes this)",
      "d": "the file copy program did not reach GitHub"
    },
    "stdin_args": ["-e", "process.stdin.on('data',c=>process.stdout.write(c.toString('hex')))"],
    "stdin_name": "the input line of run 10 #2"
  },
  "readme": [
    {"step": "3",
      "from": "- PF15 connects twice to github.com: it reads GitHub's public SSH key, sends no key of yours and logs in to nothing. SSH prints two lines of its own there, both expected: one that starts 'Warning: Permanently added' and one that ends 'Permission denied (publickey).'",
      "to": "- PF15 connects four times to github.com: it reads GitHub's public SSH key, tries the jump and the file copy as far as the login, sends no key of yours and logs in to nothing. SSH prints several lines of its own there, all expected, such as 'Warning: Permanently added', 'Permission denied (publickey).' and 'Connection closed'."},
    {"step": "10",
      "from": "If npt-lg shows that address, type y and press Enter; if not, type n.",
      "to": "If npt-lg shows that address, type y and press Enter; if not, type n. After any other answer it asks again."},
    {"step": "11",
      "from": "If they differ from the script's last two groups, the script stops and trusts nothing.",
      "to": "Always type what the console shows, never what this window shows. If they differ from the script's last two groups, it asks again, three tries in all within the 15 minutes; then it stops and trusts nothing."},
    {"step": "12",
      "from": "- After step 11 you can go: nothing more needs you until you are back. Leave the window open.",
      "to": "- When the screen says 'RS answers. You can go now; be back by the times of README step 12.', you can go: nothing more needs you until you are back. The line comes a few seconds after step 11, or a minute or two later on a poor connection. Leave the window open."},
    {"step": "13", "place": "first bullet", "from": "",
      "to": "- **Look at the window first.** Before you delete anything, start the run again as in step 12's last point if the window closed or the laptop restarted before the end, or if the last line says that something on RS could not be read or that a copied file does not match: RS may still hold the results. Do this once, and only while step 12's times allow it."},
    {"step": "13",
      "from": "- Any other last line means the run stopped:",
      "to": "- Any other last line, after that check, means the run stopped:"}
  ]
}
```

- **Tests (R1-FIX2):** added or changed; the builder reports the counts before and after.
  1. Every key of run.retry's `calls`, one 255 and then its own answer, ends as on time does: called twice, 30 s waited,
     the same stdin and options on both tries, and for a send two `sent` and two `done` lines.
  2. 8 #1 always 255: 11 calls, then row 8's text. 3 #1 always 255: 3 calls, then x3-login. 9 #2 to #7 all 255: 16 calls
     in all, then row 9's second text.
  3. Exits 1 and 2 are never retried (rows 7 and 10). Two outages of 4 minutes, at rows 6 and 8, end in Done.
  4. 12 #2 at 255 until its budget ends, then 12r `live` and `ended`, then 13 #1 at 255 once: Done.
  5. Row 8: the first try saves LG's line and gives 255, the second gives 0: it passes.
  6. A source rule: no listed key is passed to Invoke-Remote or Send-Remote outside the function.
  7. In a real bash: 19 #1's second start leaves run-collect.out's bytes as they were; 16 #2 with a server.chain.log there
     (and `server.ended` there too) exits 1 and runs nothing; without one it reaches r1.sh as today.
  8. Row 1a: ` Y ` goes on, `N` stops, an empty line and `yes` ask again. Row 2: two misses and a match go on; three
     misses stop; an answer after the 15 minutes stops with no further question.
  9. Row 3: each call at 255 gives x3-login; `lg`, exit 1 and no boot time give today's text; line `3` once, at the end.
  10. Row 11: `301`, `000`, exit 28, exit 255, two lines and a line of text all go on, with the right summary line.
  11. PF9's (e): the plain line passes; a byte-order mark in front fails. PF15's (c) and (d): files, arguments, order, a
      delete before each, and each failing alone with its own words. One recorded run against a real local sshd here,
      as R83's was, with and without a space in the path.
  12. README: every `to` in its step, no `from` left, step 12's quote equal to run.lines `3`; answers.json complete.
- **Walks and tests that must change (R1-FIX2):**
  - "11: no IPv6" ends in Done and leaves the replay table; a new walk "3: no login" (3 #1 at 255) joins it: 97 stay.
  - "3: btime unread" and "3: RS's version unread" now end in x3-login.
  - "2: the last two groups differ", "2: a letter's case changed" and "2: only the last group typed" type their wrong
    answer three times. The first of them also types one empty answer at row 1a first and declares lines `1a` and `2`
    as printed, so both run on his 5.1. "on time" declares line `3`.
  - `RUN_ROW_IDS` and frame.test's row list lose "11". The two preflight mutants made from row 11's `'200'` line are made
    from row 9's `'lg'` line instead.
- **Mutants (R1-FIX2), each caught by a named test:** any non-zero exit retried; each failure starting a new budget; the
  budget not cleared by an answer; not cleared after a send; row 8's before-list read inside the loop; the stdin missing
  on the second try; either prefix missing (19 #1, 16 #2); row 11's stop back; raw text from row 11 in the summary; `yes` taken
  as yes; row 2 without its time check; a fourth try; row 3's old text on a 255; x3-login on `lg`; the known_hosts not
  deleted before (c), and before (d); (c) or (d) judged by its exit status.

- **The order (R1-FIX2):**
  1. The builder's one set, with the addendum's two precedence bullets, and rehearsal (a). Both before the review.
  2. One review pass, both at once, on the diff and on (a)'s printed result. netcode-architect: R89's table against
     r1.sh and npt-ctl, the once-only starts, the budgets. security-auditor: the retry of sends, R91's text, PF15's new
     calls, the rehearsal's folder, and the workflow file if there is one. Fixes: Critical, High, and a Medium that is a
     real defect. No second round.
  3. (b), only on his yes. Then the regeneration at the final plan commit, the gate and the tests.
  4. The advisor agent's look: `gen-data --check` says `same`; every string of the block is in its place; the 25 calls
     and nothing else go through the function; rehearsal (a)'s result is for that very script (it prints its SHA-256);
     answers.json names every typed answer; the frozen folder is unchanged; the mutants bit.
  5. READY with the new SHA-256, naming what stays unproved; then his preflight, his approvals and the run day.
- **Dropped to keep it small (R1-FIX2):** a retry for 18 #1 and for row 11; a screen line for row 11; a separate table in
  a notes file; README map lines; any change to the decide table; the 45-minute build bound.
- **What stays open for the paid run (R1-FIX2):**
  - The build's length on Hetzner has never been measured against the 45-minute bound (rows 4 and 9). A slow build stops
    the run about 45 minutes in.
  - A connection lost for more than 5 minutes exactly at a send, or during rows 6 to 10, still ends the run. One lost at
    18 #1 costs the bites.
  - The real r1.sh blocks and Hetzner's user data have never run through this script.
  - Without (b), everything after a login on Windows is first tried on paid machines.
- **What needs Mustafa (R1-FIX2):** the workflow file of R94 (b), already asked; and money: this ruling spends none, and
  a second paid try after a stop needs a new cap in his words. Nothing else here changes a rule, CI, the gate or a kit
  file. His steps change in small ways he should hear of: he waits for one line before he leaves (step 12), and he may
  start the run again before he deletes (step 13). Stop and ask him if the build turns out to need money, a rule, CI,
  gate or kit change, or a change in the frozen folder.
