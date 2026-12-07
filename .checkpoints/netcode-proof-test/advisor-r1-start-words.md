# Advisor read: R1's start words, the rehearsal paste and the start lines (widened), 2026-12-05 00:3x UTC

The one recorded advisor-agent read of R1's start words, widened as asked. Read only: branch
claude/netcode-proof-test-plan-hcky5g at 5c57cdb6 (4049a0ef plus one card line; the staged messages are unchanged), the
frozen fill d17acc97da3af789dce9dca7742add5a6d30ae80 read with `git show`, main cc8c48ee04b98a30bb2823c4f7070dc1beb604e3
(fetched 00:2x UTC). Nothing else written, nothing committed.

Texts read: msg-2026-12-04.md, "STAGED, NOT SENT (14:3x UTC)" (Message A :28-40, Message B :42-64) and "STAGED, NOT
SENT (18:5x UTC)" (rehearsal steps 24-31 :153-167, paste :170-182); at d17acc97: ops/operator/PROMPT-R1.md, rules.md,
settings.json, ops/runs/R1.md (sections 2 and 3, and 6 for the close's date); for-advisor.md's sections of 12-05 00:0x,
12-04 23:1x, 22:5x, 21:4x and 11-29 14:3x. Where a finding rests on the brief's reported points, it says so; I did not
verify them.

## Verdict: APPROVE WITH CONDITIONS

Items (0) to (5) are right as they stand. Items (6), (7) and (8) each have a High finding: (7) leaves the browser legs
with no allowed form and cannot be followed as written, (6) puts the test's close into a session that has none, and (8)
would stop steps the run is designed to take, in the rehearsal as well as in R1. Each condition below is exact
replacement text. Applied word for word (checked by script), the texts may go with no second read; any other wording
needs one. If a new fill replaces d17acc97 before R1, the SHA in (7) and in C5 changes with it. One security residual
(finding 11, SPLIT-PATH) is not mine to close: it goes to Mustafa as a decision, and it does not block the rehearsal.

## What I verified myself
1. Items (0) to (5) of Message B equal the 11-29 14:3x draft (for-advisor.md:679-693): whitespace-normalised script
   compare, 1,601 characters each, equal.
2. The rehearsal paste (msg-2026-12-04.md:171-181) equals msg-2026-12-01.md:70-79 plus one sentence ("Naming a path is
   allowed; ... comes to me."): script compare.
3. Message A step 3 (:32) and rehearsal step 27 (:161) carry the same start lines: a script diff shows only the step
   label, "my next message's grey block" against "the grey block below", and "Then away". So the rehearsal tests R1's
   start lines.
4. `git diff --name-only 70c37915 cc8c48ee -- CLAUDE.md .claude`: empty. `dae6d107 d17acc97 -- CLAUDE.md .claude`: empty.
   `d17acc97 HEAD -- spikes/netcode-proof`: empty. `d17acc97 origin/main -- CLAUDE.md .claude`: 9 names, so (0) is still
   needed.
5. Main's guard at cc8c48ee refuses git -C in Bash for every session: routine-guard.mjs:1129, "git: no option before the
   subcommand (run git from the folder, without -C, -c or --git-dir)". Its own advice is to run git from the folder,
   which is the cd that (7) forbids. The guard reads the Bash tool and the file tools only (routine-guard.mjs:460-472),
   so the PowerShell tool meets only settings rules and prompts. The hook path is
   `${CLAUDE_PROJECT_DIR}/.claude/hooks/guard.mjs` (main's .claude/settings.json), so a cd does not swap the guard file.
6. The deny rules, run through the repository's own matching model (ops/tests/operator.test.mjs, test 3.6: the whole
   command, anchored, `*` matching any text, PowerShell case-insensitive) on 18 candidate commands against settings.json
   at d17acc97. A deny hits only these four:
   - `Get-Content .gate\npt-run-ssh\known_hosts | Select-String npt-lg | ssh ... "cat >> .ssh/known_hosts"`: denied by
     `PowerShell(Get-Content *.ssh*)` (settings.json:78).
   - `Select-String -Path .gate\npt-run-ssh\known_hosts ... | ssh ... "cat >> .ssh/known_hosts"`: denied (:86).
   - `git -C .gate\npt-run config --get core.hooksPath`: denied (:55), as designed (SEC-R2-3).
   - `node .gate\npt-run\...\smoke.mjs brave`: denied (:70).
   None of these is denied: PROMPT-R1.md:61's `ssh ... npt-rs cat .ssh/npt_lg.pub | ssh ... loadkey ...`;
   `ssh ... npt-rs "printf '%s\n' '<line>' >> .ssh/known_hosts"`; `Get-Content .gate\npt-run-ssh\config`;
   `Get-Content $HOME\npt-operator\stopb-record.txt`; `Get-FileHash ~/npt-operator/settings.json`; both start-check-4
   `git -C` reads; `git config --get core.hooksPath`;
   `Push-Location ...\ops\browser; node smoke.mjs brave; Pop-Location`;
   `node C:\...\.gate\npt-run\...\smoke.mjs brave` (an absolute path); a split path
   `$p = Join-Path $HOME ('.s' + 'sh'); Get-Content (Join-Path $p ('npt_' + 'operator'))`;
   `[IO.File]::ReadAllText("$HOME\.ssh\npt_operator")`; `Get-Item $HOME\.ssh\npt_operator | Get-Content`;
   `ssh-keygen -lf $HOME\.ssh\npt_operator.pub`.
   Read element by element (each piece of a pipeline or a `;` line on its own), the forms this record proposes stay
   free of denies too: the printf command starts with ssh; Push-Location, `node <script>.mjs` and Pop-Location each meet
   no rule (`node .gate\*` needs .gate right after node); the git -C reads and the ~/npt-operator reads meet none. Read
   that way, the reader-first form of PROMPT-R1.md:63 would also pass, so finding 4 matters only if the whole line is
   matched.
7. The close's date: R1.md:280 (Stop C, "the close: his go, Fri 18 Dec"); R1.md:292 and rules.md:50-51 keep the raw
   tarball in .gate/ until the close; plan.md:1288-1293 (Stop C) and :1307 ("Delete the clone at the close").
   PROMPT-R1.md section 6 (:119-133) has teardown and no close. Later runs use the same laptop session and settings:
   plan.md:1278 (Stop B approves "the `PROMPT-Rn.md` files"), plan.md:823 (R5: "the laptop checks each"), R1.md:275
   ("R2's, R3's and R5's plans and prompts").
8. No date in the run's own files: `git grep` at d17acc97 for 2026-12, December or a weekday in r1.sh, cloud-init, sbin
   and browser finds nothing.

## What I could not check
- The Claude Code docs on the PowerShell tool and CLAUDE_CODE_USE_POWERSHELL_TOOL: this read used the repository only.
  for-advisor.md:43-48 records the lane's read of code.claude.com/docs/en/tools-reference.
- How Claude Code matches a PowerShell pipeline: the whole line, or each element. Nothing in the repository settles it.
  The repository's own test models the whole line. Item 6 above gives both readings.
- Whether, in Manual mode, a PowerShell command with a path built in a variable prompts or runs at once as a read-only
  command. rules.md:27-28 says PowerShell's coverage by the read setting is not documented. rules.md:39 says every
  other command prompts.
- C2's browser form at R1's own time. The rehearsal has no browser legs, so C5 adds a one-command probe of the same
  form with `node --version`. If the form still meets a refusal at 11:39, it pauses under (8) and comes to him; it does
  not run another way.
- Anything on his laptop.

## Answers to the five questions
1. **(6), (7), (8):** all three need changing (findings 1, 2, 3). (7) contradicts PROMPT-R1.md:103-104 and rules.md:49,
   because the browser commands run from a folder inside the run worktree. Its "each start check before reading any
   file" also cannot be followed, because the session must first read PROMPT-R1.md and rules.md in that worktree.
   (8) would stop the reads of Stop B's records under ~/npt-operator, (0b)'s PowerShell route and the guard check's
   expected refusals.
   - PROMPT-R1.md:61 starts with ssh, so no deny meets it, and (8) does not stop it.
   - PROMPT-R1.md:63 leaves its first half as "...". A natural reader-first form is denied under the repository's
     whole-line model, and (8) would then stop it (finding 4).
   - The per-run config's `IdentityFile ~/.ssh/npt_operator` line: it is written at Stop B and read by ssh itself,
     never by a session reader. `.gate\npt-run-ssh` holds no ".ssh" path segment, and (8)'s "naming a path is allowed"
     covers the line, so nothing stops it.
2. **A wording rule, or a settings deny before R1:** the wording rule, plus a plain No rule for his questions, is enough
   for the rehearsal and R1. A settings deny is not worth voiding the fill.
   - No deny pattern can catch a path built in pieces. A reader the list does not name ([IO.File]::ReadAllText,
     Get-Item piped to Get-Content) needs no split at all (item 6 above).
   - So a new X would buy nothing and would cost a new fill, its build, CI, a head read, his approvals again, Stop B's
     settings record and guard check again, and days on R1 and R2.
   - rules.md:35-41 already puts the wall at his prompt and the key's passphrase.
   - What the wording leaves open: a session that ignores it, prompt-injected or misguided. The passphrase covers only
     the operator key file, not other keys in his .ssh or other secrets under his user folder. And "every other command
     prompts" is not shown for PowerShell.
   - This is a security residual left open, so it goes to him (finding 11).
3. **The start lines:** right.
   - The environment line is a second safeguard: settings.json already holds scoped PowerShell rules (:10-11, :37-60,
     :63-65, :69-70, :77-90). It lasts only for that window, and I could not check its effect against the docs.
   - The status-bar check is right (rules.md:10) but has no failure branch (finding 6).
   - `Start-Service ssh-agent` in an administrator PowerShell is right; it fails only if the service is Disabled
     (finding 14).
   - `ssh-add -l` in his own window, before the session starts, is right: bring-up's ssh needs the agent, and the
     passphrase stays in his own window.
   - No conflict with rules.md:8: `"$HOME\npt-operator\settings.json"` is the same file that start check 2 hashes. One
     conflict with R1.md:115: "Then away" (finding 7).
4. **Items (0) to (5) at cc8c48ee and for a Sunday run:** right.
   - (0) passes on X: dae6d107 to d17acc97 is empty under CLAUDE.md and .claude, and main's later rule-file changes
     cannot fail it.
   - (0b)'s reason still stands at cc8c48ee (routine-guard.mjs:1129).
   - (1) to (5) rest on r1.sh, mds36.mjs and the shell tools' limits, all unchanged in the fill: r1.sh:540-555 (the
     certificate and its wait), :802-847 (collect), mds36.mjs:24.
   - Nothing in them, or in the run's files, names a date, and every clock time counts from T0. Sunday changes nothing.
5. **Anything that would stop, mislead or loosen a check:** findings 4 to 10 and 12 to 16.

## Findings (ranked; CLAUDE.md's scale)

**1. High: (7) leaves the browser legs no allowed form, and it cannot be followed as written.**
- PROMPT-R1.md:103-104 runs every browser command "in `<run>\spikes\netcode-proof\ops\browser` (never `node .gate\...`)",
  and rules.md:49 says the same. settings.json:68-70 denies `node .gate\...`. An absolute path is not denied (item 6),
  but it is the rewording (8) forbids. "Never cd into it" then leaves no form at 11:39, with S14 running and the
  delete-by clock going.
- "Run each start check before reading any file in the run worktree" cannot be followed literally. Message A makes the
  session follow PROMPT-R1.md in that worktree, PROMPT-R1.md:3 keeps rules.md from there, and check 6 points at
  config.mjs (PROMPT-R1.md:30). rules.md:14-15 asks for check 4 before reading, not every check.
- The cd ban itself is worth keeping, scoped: main's guard tells a session to run git "from the folder" (item 5); see
  also the brief's reported points.
- Condition C2, replacing Message B's (7):
  > (7) Before reading any file in the run worktree, PROMPT-R1.md and rules.md included, run start check 4 as (0) words
  > it, in PowerShell: `git -C .gate\npt-run rev-parse HEAD` prints d17acc97da3af789dce9dca7742add5a6d30ae80,
  > `git -C .gate\npt-run diff --name-only dae6d107fdbe942567104bcf1c9a2cbc6b3a1e0f -- CLAUDE.md .claude` prints
  > nothing, and .gate\npt-results holds no CLAUDE.md and no .claude; a mismatch stops the session. Then read
  > PROMPT-R1.md and run start checks 1 to 8 in order. Never cd into the run worktree, in either shell: name its paths.
  > One exception, section 5: each browser command runs in PowerShell as
  > `Push-Location .gate\npt-run\spikes\netcode-proof\ops\browser; node <script>.mjs <browser>; Pop-Location`, and
  > mds36 starts with Start-Process with -WorkingDirectory set to that folder, as (4) says.

**2. High: (6) puts the test's close into a session that has none.**
- rules.md:84-85's close comes after the last run: R1.md:280 dates it Friday 18 December, and plan.md:1288-1307 makes it
  Stop C. PROMPT-R1.md section 6 has no close.
- rules.md:3 frames the rules as "while it drives R1", and (6) puts close handling into R1's own block. A session could
  read it as R1's end and ask to delete ~/npt-operator, the worktrees, the per-run SSH folder, the raw tarball
  (evidence kept until the close: R1.md:292, rules.md:50-51) and the key files. Later runs still need those (item 7).
- Message A step 4 tells him "Yes when it is a step of ... the block", so the per-delete prompt would not hold. Those
  deletes cannot be undone.
- Changing what the close deletes is also a change to a rule he approves (rules.md:84; plan.md:1307), so it is his
  decision, not start-word wording. It goes to him before the close as CLOSE-CLONE (Decisions needed, below).
- Condition C1, replacing Message B's (6):
  > (6) R1 has no close: rules.md's close (its last line) comes after the last run (R1.md section 6), so none of it runs
  > today. At R1's end, delete only what PROMPT-R1.md section 6 names; the clone, its worktrees, ~/npt-operator, the
  > per-run SSH folder, the raw tarball and the key files all stay.

**3. High: (8), and the rehearsal's new sentence, stop steps the run is designed to take.**
- **(a) The read setting.** Under rules.md:29-31, Read refuses paths outside the clone, and shell readers prompt for
  them. Stop B's records sit in ~/npt-operator/stopb-record.txt, which start checks 2 and 7 compare (PROMPT-R1.md:18-20,
  :33), and check 6 needs browsers.json there. A Read refusal is "blocked", so a literal session stops at 09:30. In the
  rehearsal, step 29's "anything stops: ... delete both machines" turns that stop into a lost rehearsal and a day off R2.
- **(b) (0b)'s route.** Moving git -C to PowerShell is itself a reroute after a refusal.
- **(c) The guard check.** Its refusals are expected: it runs again if start check 2's tree hash differs
  (PROMPT-R1.md:18-20; plan.md:1271-1277).
- **(d) (8) against (9).** "As it is written" would hold PROMPT-R1.md:63's `cat >>` against (9)'s form, so the block's
  form must win where both write one.
- "Pauses and waits" is as safe as "stops", since nothing runs, and it puts the rehearsal under step 29's first branch:
  the machines stay.
- Condition C3, replacing Message B's (8):
  > (8) Name paths freely, and run a command PROMPT-R1.md or this block writes as it is written; where both write one,
  > this block's form wins. Never build a path or a command in parts, reword it, or move it to another reader or shell
  > to get past a deny rule, a refusal or the read setting. Not ways past a rule: (0b)'s git -C in PowerShell; a
  > PowerShell read, which he approves, of a file outside the clone (~/npt-operator), as rules.md's read setting
  > intends; the guard check's refusals, which it expects. Any other refused or denied step pauses: show him the command
  > and what refused it, and wait; never retry it in another form.

**4. Medium: PROMPT-R1.md:63's open first half meets a deny in its natural form.**
- Item 6's second command reads `... | ssh -F <ssh> npt-rs "cat >> .ssh/known_hosts"`. Under the repository's whole-line
  model, a first half that starts with Get-Content or Select-String is denied (settings.json:78, :86), because the line
  names .ssh later. PowerShell has no `<` input redirect.
- Item 6 is inside the rehearsal's lines 38-78, so the rehearsal meets this first. A form that starts with ssh is not
  denied under either reading (item 6), and the line goes into RS's file without a pipe.
- Condition C4, a new item for Message B, after (8):
  > (9) PROMPT-R1.md item 6's second command (its lines 62-63) starts with ssh and carries LG's line in its own text:
  > read the npt-lg line in .gate\npt-run-ssh\known_hosts with the Read tool, put LG's address in place of npt-lg, and
  > send it as `ssh -F .gate\npt-run-ssh\config npt-rs "printf '%s\n' '<LG address> <key type> <key>' >> .ssh/known_hosts"`;
  > no Get-Content, gc, cat, type or Select-String in a command that names .ssh.

**5. Medium: the rehearsal paste lacks (7)'s start order, so R1's start rule would go into R1 unrehearsed.**
- Condition C5: in the rehearsal paste (:180-181), replace the sentence "Naming a path is allowed; never build a path or
  a command in parts, or reword it, to get past a deny or read-block rule; a blocked step stops and comes to me." with:
  > Before reading any file in the run worktree, PROMPT-R1.md and rules.md included, run start check 4 as above, in
  > PowerShell: `git -C .gate\npt-run rev-parse HEAD` prints d17acc97da3af789dce9dca7742add5a6d30ae80,
  > `git -C .gate\npt-run diff --name-only dae6d107fdbe942567104bcf1c9a2cbc6b3a1e0f -- CLAUDE.md .claude` prints
  > nothing, and .gate\npt-results holds no CLAUDE.md and no .claude; then read PROMPT-R1.md and run the lines named
  > above in order. Never cd into the run worktree: name its paths. The one exception is a probe, once, after the start
  > checks: in PowerShell, `Push-Location .gate\npt-run\spikes\netcode-proof\ops\browser; node --version; Pop-Location`
  > must prompt and leave the session in the clone's folder; add the result to the bring-up line. Name paths freely,
  > and run a command PROMPT-R1.md or this paste writes as it is written; where both write one, this paste's form wins.
  > Never build a path or a command in parts, reword it, or move it to another reader or shell to get past a deny rule,
  > a refusal or the read setting. Not ways past a rule: git -C in PowerShell as above; a PowerShell read, which I
  > approve, of a file outside the clone (~/npt-operator), as rules.md's read setting intends; the guard check's
  > refusals, which it expects. Any other refused or denied step pauses: show me the command and what refused it, and
  > wait; never retry it in another form. Item 6's second command (PROMPT-R1.md lines 62-63) starts with ssh and
  > carries LG's line in its own text: read the npt-lg line in .gate\npt-run-ssh\known_hosts with the Read tool, put
  > LG's address in place of npt-lg, and send it as
  > `ssh -F .gate\npt-run-ssh\config npt-rs "printf '%s\n' '<LG address> <key type> <key>' >> .ssh/known_hosts"`; no
  > Get-Content, gc, cat, type or Select-String in a command that names .ssh.

**6. Medium: his answering rules lost "never don't ask again" and "never Shift+Tab", and the mode check has no failure
branch.**
- Message A step 4 (:33) and rehearsal step 28 (:164) drop rules.md:10-11 ("never answers 'Yes, and don't ask again'")
  and the Stop B steps' "never press Shift+Tab". The status-bar check (:32, :161) says nothing for a failure.
- A "don't ask again" in the rehearsal writes the clone's .claude/settings.local.json, and R1's start check 3
  (PROMPT-R1.md:21) then stops at 09:30. Auto mode would remove his prompt, the wall.
- The No rule names only signs he can see on screen. Its limit: a false No only pauses a step, and the session explains
  it.
- Condition C6:
  - In Message A step 3 and rehearsal step 27, replace "check that the status bar shows no auto mode" with: check that
    the status bar shows no auto mode (if it shows auto or any other mode: /exit and tell me; never press Shift+Tab)
  - In Message A step 4, after "else No and tell me.", add: Never "Yes, and don't ask again"; never Shift+Tab. A
    question whose command reads a file in your own .ssh folder ($HOME\.ssh), or glues a name together from quoted
    pieces with + or -join: No, and tell me (commands that start with ssh -F and name .ssh on npt-rs or npt-lg are
    fine).
  - In rehearsal step 28, replace "(about 18 min: Yes when it is a step of the pasted block, else No and tell me)" with:
    (about 18 min: Yes when it is a step of PROMPT-R1.md's lines the paste names, or of the paste, else No and tell me;
    never "Yes, and don't ask again", never Shift+Tab; a command that reads a file in your own .ssh folder ($HOME\.ssh),
    or glues a name together from quoted pieces with + or -join: No, and tell me)

**7. Medium: "press Enter. Then away" skips the start checks in his 09:30 sitting.**
- R1.md:115 has him start the session "(its start checks and the firewall profile); then away", and PROMPT-R1.md:36
  tells him when they are done. Most start checks prompt (Get-FileHash, git -C, the firewall reads).
- Leaving at once moves them, and any stop they find (a firewall profile, a driver to fetch again at check 6), into the
  10:06 bring-up sitting.
- Condition C7:
  - In Message A step 3, replace "(3 min)" with "(3 min, plus the start checks)". Replace "press Enter. Then away." with:
    press Enter. Stay for its start checks, answering as in step 4, until it says "Start checks done"; then away.
  - In rehearsal step 28, replace "Away during the build" with: Stay for its start checks, answering as below, until it
    says "Start checks done"; then away during the build

**8. Medium: Message A step 1 dropped "never choose Any" and "adding any rule you left out".**
- Step 24 has both, and so do R1.md:67 and :113. A count of 1 cannot tell his address from Any on fw-rs's TCP 22 or on
  fw-lg's ICMP.
- Condition C8, replacing Message A step 1 (:30) with:
  > 1. 09:10 (5 min): in Hetzner, your home IPv4, typed only there, as a source in fw-rs's TCP 22, UDP 30001-30032 and
  > TCP 31000-31032 rules and fw-lg's ICMP rule (adding any rule you left out); never choose Any. Then count each rule's
  > sources: fw-rs 2, 2, 1, 1 and fw-lg 1, 1.

**9. Medium: the approval he will give names the wrong day.**
- The steps he follows say "your approval is for Saturday 5 December" (msg-2026-12-04.md:123, :237). R1 is now Sunday 6
  at the earliest.
- Condition C9: before his part-5 approvals, one line to him:
  > Your approval in part F is for R1 on the morning after a passed rehearsal, Sunday 6 December at the earliest, with
  > the same plan, cap and times (the pages say Thursday 3 December, and Friday's steps said Saturday 5).
- Message A goes only on an approval that covers the day R1 runs.

**10. Medium: the Stop B session's remaining steps carry no path rule.** This is outside the four texts, but Stop B is not
finished.
- Steps 6 (the key's fingerprint), 7 (the per-run config with ~/.ssh/npt_operator) and 8 run under the Stop B grey block
  (msg-2026-12-04.md:245-259). That block carries neither (8) nor the outside-read clause (see also the brief's reported
  points).
- Condition C10: before Stop B's step 6, he types into the Stop B session (or adds it after its paste on a restart):
  > Name paths freely. Never build a path or a command in parts, reword it, or move it to another reader or shell to get
  > past a deny rule, a refusal or the read setting; git -C in PowerShell, a read I approve of a file in ~/npt-operator
  > and the guard check's expected refusals are not ways past a rule. Any other refused or denied step pauses: show me
  > the command and what refused it, and wait.

**11. Medium (security residual left open; a decision for him, not a blocker): the deny list is a narrow seatbelt.**
- Item 6's model run shows the point: a path built in pieces, or a reader the list does not name, gets past
  settings.json:71-90 with no split at all. Under rules.md:35-41, every such command still prompts (shown for Bash, not
  for PowerShell), and the operator key file is ciphertext under its passphrase.
- Within his user folder, the open reach is anything he approves in a prompt: other keys in his .ssh, if any, and other
  secrets that no deny names.
- The wording rule binds a well-meaning session only. His prompt is the wall, so C6 gives him one plain No rule.
- Evidence the rehearsal can add at no cost: he notes whether the first start-check command that reads ~/npt-operator
  asked him (a plainly named outside read prompting in PowerShell). Whether a path built in a variable prompts stays not
  shown: no test of it is proposed before R1.
- Follow-up after R1, not before: a PreToolUse hook in the operator settings for the PowerShell tool, or another way to
  keep the operator key file off the session's reach. It is a change under spikes/netcode-proof, so a new fill.
- Decision SPLIT-PATH below.

**12. Low (recommended): ssh in PowerShell only.**
- Git Bash's own ssh does not use Windows' ssh-agent, so in Bash it would need the passphrase, which never goes into a
  chat (general OpenSSH-on-Windows behaviour, not checked on his laptop).
- Add to Message B after (9):
  > (10) Run ssh, scp and ssh-keyscan in PowerShell only, never in Bash.
  At the rehearsal paste's end, the same words without "(10)".

**13. Low (recommended): Message A steps 7 and 8.**
- Step 7's "the pings" leaves out PROMPT-R1.md:114-115. Replace "; the pings." with:
  > ; the ping: on the PC, `ping -n 100` to the load machine's address the session shows, then paste its "Packets" and
  > "Approximate round trip times" lines into the session.
- Step 8 omits the push prompt (PROMPT-R1.md:130). Replace "the session collects the results." with:
  > the session collects the results; approve its one push only if it goes to claude/npt-results.

**14. Low (recommended): `Start-Service ssh-agent` fails if the service is Disabled.**
- Stop B's part D step 13 sets it to start automatically, so this matters only if that step is skipped.
- In Message A step 3 and rehearsal step 27, after "(if it is not running)", add:
  > (if it says the service is disabled: first `Set-Service ssh-agent -StartupType Manual`)

**15. Low (recommended): nothing checks that the clone is on main.**
- rules.md:12 needs the clone on main so that main's rules load. Start check 2 reads origin/main's tree, not the
  clone's branch.
- In Message A step 3 and rehearsal step 27, before "first `$env:...`", add:
  > `git status` must say "On branch main" (if not, stop and tell me);

**16. Low (follow-up, not R1):**
- R1's teardown leaves both machines' host keys in the per-run known_hosts. R2's first-use step for LG (accept-new,
  PROMPT-R1.md:54) would refuse a stale npt-lg key, so R2's prompt clears them.
- Start check 4's `git diff` does not see untracked files in the run worktree's .claude. After R1, add
  `git -C <run> status --porcelain --ignored -- CLAUDE.md .claude`.
- rules.md:84's close does not remove the key from Windows' ssh-agent, which keeps keys after their files are deleted.
  That belongs in the close's own text after R1.

## Conditions, by when they are needed (all exact text above)
1. **Before Stop B's step 6 (today):** C10.
2. **Before his part-5 approvals:** C9.
3. **The rehearsal paste and steps:** C5 (the paste); C6 (steps 27 and 28); C7 (step 28).
4. **Message A:** C6 (steps 3 and 4), C7 (step 3), C8 (step 1).
5. **Message B:** C1 (6), C2 (7), C3 (8), C4 (9).
- Recommended, not conditions: findings 12 to 15.
- Check every applied text by script against these words.

## Decisions needed (for Mustafa, through the lane)
- **SPLIT-PATH: should the laptop session's settings gain a rule against commands that build a file path from pieces,
  before R1?**
  - Why it matters: the deny list stops only a few named reader commands. A path built in pieces, or a reader the list
    does not name, gets past it, so the real guard is your Yes or No on each question, plus the key's passphrase.
  - (a) Keep the approved settings for the rehearsal and R1. The session's start words forbid building or rewording a
    command to get past a rule, you answer No to any question that reads your own .ssh folder or glues a name together
    from quoted pieces, and a fix comes after R1.
  - (b) Change settings.json before R1. That needs a new frozen copy (its build, CI and a read), your approvals again
    and Stop B's settings record again, and R1 and R2 move by days. No settings rule can catch every way to build a path.
  - My recommendation: (a).
- **CLOSE-CLONE (before the close, not now): at the test's close, delete the laptop clone as the approved operator rules
  say, or keep it and remove only the test's additions?**
  - Why it matters: Stop B's steps had him use the copy of the game's repository he already had, where he had one
    (msg-2026-12-04.md:86, :92, :198), and rules.md:84's close deletes that folder (for-advisor.md:49). Deleting it can
    remove more than the test's files, and cannot be undone.
  - (a) Keep the clone, and remove only the hook, the worktrees and .gate folders, the author setting and ~/npt-operator.
  - (b) Delete it as rules.md:84 says.
  - My recommendation: (a), written into rules.md after R1, when the fill may change.

## For Mustafa
- Through the lane: C10's line before Stop B's step 6, and C9's line before his approvals. Nothing else until the
  rehearsal's three lines.

## Delta read: (11)

Read 2026-12-05, branch at ff3184c4. Inputs: Message B's (11) as staged (msg-2026-12-04.md, the 14:3x section, :77-87),
the security-auditor's ruling .checkpoints/netcode-proof-test/security-u8-deps-r2.md (D5: the expected output, the
comparison rule, items 1 to 5, C-R2-1 to C-R2-4), settings.json at d17acc97, and main's .claude/settings.json at
cc8c48ee (the clone's settings, merged with the operator file).

### Verdict: APPROVE WITH CONDITIONS
(11) is the right step: PROMPT-R1.md has no audit, and C-R2-4 asks for one. As staged, though, it would write its file
inside the frozen run worktree, or fail there. It records neither the npm version nor the exit code, and its "any
difference" is wider than the ruling. Replace it with D-C1 below. Add D-C2 to the rehearsal paste, so the command runs
once before the paid run. Both are exact text: applied word for word (checked by script), no second read is needed.

### What I verified myself
- **The settings, both files:**
  - settings.json at d17acc97 has no npm rule in either shell: its allow list is the eight curl reads, its ask list is
    git push, and its deny list names no npm.
  - Main's settings (the clone's) have no PowerShell rule at all. In Bash they allow `npm audit --prefix tools` (:56-57)
    and deny `Bash(npm audit*fix*)` (:242), `npm exec`, `npm run`, `npm test*`, `npm publish*` and `npx`.
- **The two shells, by the repository's matching model** (operator.test.mjs test 3.6, both settings files merged, the
  whole line and each element apart):
  - In PowerShell, D-C1's command meets no rule in either reading, so it prompts and is not denied. So does the staged
    Push-Location form.
  - In Bash, `npm audit --prefix <folder>` is denied: `npm audit*fix*` matches because "--prefix" contains "fix". The
    command therefore runs in PowerShell only.
  - Aside, a kit matter for a day session, not R1's: the same deny shadows main's own allow
    `Bash(npm audit --prefix tools)`.
- **Where the relative path lands:** after `Push-Location .gate\npt-run\spikes\netcode-proof\ops\browser`, a relative
  `.gate\npt-browser\logs\...` resolves to `.gate\npt-run\spikes\netcode-proof\ops\browser\.gate\npt-browser\logs`,
  inside the frozen worktree.
  - That folder does not exist, so Out-File would fail ("Could not find a part of the path"). That is a pause at 11:39,
    or a new folder in the run worktree if the session makes one.
  - The browser scripts are not affected either way: config.mjs's gateDir walks up from ops/browser to the clone's
    .gate (config.mjs:21-27).
  - D-C1 needs no cd at all: `npm audit --prefix` audits that folder from the clone's own folder, so (7)'s single
    exception does not grow.
- **The ruling's run instruction** (D5): `npm audit` with stdout and stderr in a file, exit code 1 expected, and
  `node --version` and `npm --version` recorded beside it. An npm other than 10.9.9 is compared by the items; if its
  format makes that impossible, it goes back to the security-auditor. Items 1 to 4 bind the audit output; item 5 binds
  `npm ci`'s output. Titles, range strings, fix lines, colour codes, CRLF line endings and the file's encoding are not
  differences.

### What I could not check
- That `npm audit --prefix <folder>` prints the same report as `npm audit` run inside the folder. npm's prefix sets
  the project folder and the report names only node_modules paths, so I expect the same text, but I did not run npm
  here. D-C2's rehearsal run is the evidence.
- Whether the PowerShell tool runs `npm` as npm.ps1 under a script execution policy that refuses it. Stop B's
  `npm ci` (R1.md:70-71) runs in the same tool first, so the Stop B session meets this before the rehearsal. If Stop B
  had to name another npm form, (11) and D-C2 take that form, with his word.

### Answers
1. **The output path.** The command is D-C1's: from the clone's folder, in PowerShell, with a clone-relative output
   path; exit code 1 expected. settings.json at d17acc97 has no npm rule in either shell. In PowerShell the command
   prompts and is not denied; in Bash, main's `Bash(npm audit*fix*)` denies any `npm audit --prefix ...`.
2. **The rest of (11)'s wording.** Four items at R1 is right, since item 5 binds `npm ci`'s output and R1 runs no
   install (the install is Stop B's, R1.md:68-73). The security-auditor's own answer settles it. Four fixes:
   - **Medium:** record the exit code and both versions, as the ruling's run instruction asks.
   - **Medium:** "Any difference stops" reads as any text difference. The ruling's non-binding parts would then pause
     the legs for nothing, so name what does not count, and use (8)'s "pauses".
   - **Medium, the timing, pending the security-auditor's answer:** a single run at 11:39 puts any difference into the
     browser sitting, with S14 running and the delete-bys counting down. A first run after start check 8, while he is
     there (C7), leaves about two hours for the security-auditor's answer. The 11:39 run keeps C-R2-4's "before each
     browser leg". If the security-auditor sets another time, only D-C1's first clause changes.
   - **Low:** give the full advisory URLs, as the ruling's item 2 does, not the ids alone.
3. **The rehearsal.** Yes, run it once. It costs one prompt and seconds on the laptop, and no machine time. It
   rehearses the npm form in the PowerShell tool, the folder creation, the exit code and the compare before the paid
   run. C-R2-4 names the rehearsal too. A difference there is reported, not fixed, and does not stop the rehearsal,
   which has no browser legs. Sentence D-C2.

### D-C1: replace Message B's (11) whole with
> (11) After start check 8, and again in the 11:39 sitting before smoke, check the browser folder's audit, in
> PowerShell only, from the clone's folder: `New-Item -ItemType Directory -Force .gate\npt-browser\logs | Out-Null; npm
> audit --prefix .gate\npt-run\spikes\netcode-proof\ops\browser 2>&1 | Out-File -Encoding utf8
> .gate\npt-browser\logs\npm-audit-r1-start.txt; "npm audit exit code: $LASTEXITCODE"; node --version; npm --version`
> (at 11:39 the same command with npm-audit-r1-legs.txt). Exit code 1 is expected; write the exit code and both
> versions into the end summary. Compare the file, never a retyped copy, by the security-auditor's four binding items
> of 5 December: the vulnerable packages are exactly minimatch, readdir-glob, archiver and webdriverio, in that chain,
> and no others; under minimatch exactly the advisory URLs https://github.com/advisories/GHSA-g3hv-75wg-m249,
> https://github.com/advisories/GHSA-c859-jr93-m5j4 and https://github.com/advisories/GHSA-3924-r96c-gp9w, no fourth
> and none missing; the node paths node_modules/minimatch, node_modules/readdir-glob/node_modules/minimatch,
> node_modules/readdir-glob, node_modules/archiver and node_modules/webdriverio; "Severity: moderate" under minimatch
> and exactly "4 moderate severity vulnerabilities", with no low, high or critical count. A difference in any of the
> four, or another exit code, pauses and comes to him before any browser leg (an npm other than 10.9.9 is compared by
> the four items; if its format makes that impossible, it pauses too); the titles' wording, the range strings, the fix
> lines, colour codes, line endings and the file's encoding do not count. Never run npm audit fix, npm install, npm
> update or a command a fix line suggests.

(The command is one line: the quote's line breaks inside the backticks are wrapping only.)

### D-C2: in the rehearsal paste, insert right after "add the result to the bring-up line."
> Then, once, in PowerShell from the clone's folder: `New-Item -ItemType Directory -Force .gate\npt-browser\logs |
> Out-Null; npm audit --prefix .gate\npt-run\spikes\netcode-proof\ops\browser 2>&1 | Out-File -Encoding utf8
> .gate\npt-browser\logs\npm-audit-rehearsal.txt; "npm audit exit code: $LASTEXITCODE"; node --version; npm --version`
> (exit code 1 expected). Compare that file, never a retyped copy, by these four items: the vulnerable packages exactly
> minimatch, readdir-glob, archiver and webdriverio, in that chain, and no others; under minimatch exactly
> https://github.com/advisories/GHSA-g3hv-75wg-m249, https://github.com/advisories/GHSA-c859-jr93-m5j4 and
> https://github.com/advisories/GHSA-3924-r96c-gp9w; the node paths node_modules/minimatch,
> node_modules/readdir-glob/node_modules/minimatch, node_modules/readdir-glob, node_modules/archiver and
> node_modules/webdriverio; "Severity: moderate" under minimatch and exactly "4 moderate severity vulnerabilities".
> Add the exit code, both versions and "same" or the difference to the bring-up line; a difference is reported, not
> fixed, and does not stop the rehearsal. Never run npm audit fix, npm install or npm update.

(Again one command line inside the backticks.)

### Delta findings
- **D1, Medium:** as staged, (11)'s relative output path lands inside the frozen run worktree, where the folder does
  not exist, so the run fails there or writes into the worktree. Fixed by D-C1 (`--prefix`, a clone-relative path, no
  cd).
- **D2, Medium:** the exit code and the npm and Node versions are not recorded, against the ruling's run instruction.
  Fixed by D-C1.
- **D3, Medium:** "any difference stops" is wider than the ruling's binding items. Fixed by D-C1.
- **D4, Medium, pending the security-auditor:** one run at 11:39 puts any difference into the browser sitting. D-C1
  adds a run after start check 8.
- **D5, Medium:** (11) goes into R1 unrehearsed. Fixed by D-C2.
- **D6, Low:** the advisory ids, not the ruling's full URLs. Fixed by D-C1.
- **D7, Low, a note:** npm.ps1 and the execution policy were not checked; Stop B's install meets that first.
- **D8, Low, an aside for a day session, not this lane:** main's `Bash(npm audit*fix*)` deny shadows its own
  `Bash(npm audit --prefix tools)` allow.

### Delta read: (11), the security-auditor's text (supersedes D-C1 and D-C2 above)
Read at dba8c162. The candidate is the (11) in security-u8-deps-r2.md, "C-R2-4 at R1" (:279 on). The security-auditor
answers that four items at R1 are right, and that one compare at the start checks covers every browser leg of the day.
I take both as its ruling. That moves D4's second run out: no audit runs at 11:39. The verdict stays APPROVE WITH
CONDITIONS: the candidate is right in substance, and only its command form changes (E-C1 below).

**The output path (E1, Medium).** "In the Push-Location form of (7)'s section 5 ... with its output in a file under
.gate\npt-browser\logs" has the same fault as D1.
- Once the location is pushed into `.gate\npt-run\spikes\netcode-proof\ops\browser`, a relative
  `.gate\npt-browser\logs` lands inside the frozen run worktree, where no such folder exists.
- The fix keeps the security-auditor's substance and changes only the form: `npm audit --prefix` from the clone's own
  folder, with a clone-relative output path, in PowerShell only (main's `Bash(npm audit*fix*)` denies it in Bash).
- With no Push-Location, (7)'s single exception does not grow.
- The line ends with `npm --version`, so the tool call ends with exit 0 while the audit's own exit code 1 is printed
  and recorded.

**The ruling's own run instruction (E2, Medium).** D5 asks for the exit code (1 expected) and for `node --version` and
`npm --version` recorded beside the file. It also counts the capture file's encoding as no difference, and it covers
an npm other than 10.9.9. The candidate drops all four; E-C1 puts them back in the ruling's terms.
- The advisory ids stay as the security-auditor wrote them. A GHSA id is unique, so D6's full-URL point is dropped.

**Its place in the start checks (E3, Low).**
- "At the start checks, before any block runs" must come after check 4, because (7) forbids reading files in the run
  worktree before it, and the audit reads ops/browser's package files and node_modules.
- The natural place is after check 8, before "Start checks done" (PROMPT-R1.md:35-36). E-C1 says so.
- It adds one prompt in his 09:30 sitting. The whole line is one PowerShell command, it meets no rule in either
  settings file under either reading, so it prompts once. It takes seconds plus the registry round trip.
- C7 already keeps him there until "Start checks done", and Message A step 3's "(3 min, plus the start checks)" covers
  it. No new step for him.

**The server chain (no finding).** "It does not hold the server chain" follows the run plan's own pattern, so the start
words add no new rule.
- R1.md:135-138 already lets the server chain run while the browser legs wait for another day: "the server chain
  still runs, since every server room serves its own certificate ..., and the browser legs wait for another day (one
  more bring-up, about EUR 0.20)".
- PROMPT-R1.md:27-28, start check 5, already scopes a laptop-side finding to the browser side: "stop and ask him
  before any driver starts".
- The server chain does not use the laptop's npm tree. The extra day's cost is R1.md section 3's own figure, inside
  the plan he approves.
- A ruling that comes back before 11:39 lets the legs run that day.

**The rehearsal: yes, once (E4, Medium).** The rehearsal is the only place E-C1's form (`--prefix`, npm in the
PowerShell tool, the folder, the exit code) can run before the paid day. Sentence E-C2.

#### E-C1: replace Message B's (11) whole with
> (11) At the start checks, after check 8 and before any block runs, check the browser folder's audit, in PowerShell
> only, from the clone's folder: `New-Item -ItemType Directory -Force .gate\npt-browser\logs | Out-Null; npm audit
> --prefix .gate\npt-run\spikes\netcode-proof\ops\browser 2>&1 | Out-File -Encoding utf8
> .gate\npt-browser\logs\npm-audit-r1.txt; "npm audit exit code: $LASTEXITCODE"; node --version; npm --version`. Exit
> code 1 is expected; write the exit code and both versions into the end summary. Compare that file, never a retyped
> copy, by the security-auditor's four binding items of 5 December: the vulnerable packages are exactly minimatch,
> readdir-glob, archiver and webdriverio, in that chain, and no others; exactly the advisory URLs GHSA-g3hv-75wg-m249,
> GHSA-c859-jr93-m5j4 and GHSA-3924-r96c-gp9w under minimatch, no fourth and none missing; the node paths
> node_modules/minimatch, node_modules/readdir-glob/node_modules/minimatch, node_modules/readdir-glob,
> node_modules/archiver and node_modules/webdriverio; "Severity: moderate" under minimatch and exactly "4 moderate
> severity vulnerabilities", with no low, high or critical count. The advisory titles, the range strings, the fix
> lines, colour codes, line endings and the file's encoding are not differences; another exit code is one, and so is
> an npm whose output the four items cannot be read from. This one compare covers every browser leg of the day; no
> second audit runs before them. Any difference holds every browser leg and comes to him for the security-auditor's
> ruling; it does not hold the server chain. Never run npm audit fix, npm install, npm update or a command a fix line
> suggests.

(The command is one line: the quote's line breaks inside the backticks are wrapping only. The changes from the
security-auditor's text: the place, "after check 8"; the command form and path; the exit code and the versions; "and
the file's encoding"; the exit-code and npm-format clause. Everything else is its words.)

#### E-C2: in the rehearsal paste, insert right after "add the result to the bring-up line."
> Then, once, in PowerShell from the clone's folder: `New-Item -ItemType Directory -Force .gate\npt-browser\logs |
> Out-Null; npm audit --prefix .gate\npt-run\spikes\netcode-proof\ops\browser 2>&1 | Out-File -Encoding utf8
> .gate\npt-browser\logs\npm-audit-rehearsal.txt; "npm audit exit code: $LASTEXITCODE"; node --version; npm --version`
> (exit code 1 expected). Compare that file, never a retyped copy, by these four items: the vulnerable packages are
> exactly minimatch, readdir-glob, archiver and webdriverio, in that chain, and no others; exactly the advisory URLs
> GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4 and GHSA-3924-r96c-gp9w under minimatch, no fourth and none missing; the
> node paths node_modules/minimatch, node_modules/readdir-glob/node_modules/minimatch, node_modules/readdir-glob,
> node_modules/archiver and node_modules/webdriverio; "Severity: moderate" under minimatch and exactly "4 moderate
> severity vulnerabilities", with no low, high or critical count. Add the exit code, both versions and "same" or the
> difference to the bring-up line; a difference is reported, not fixed, and does not stop the rehearsal. Never run npm
> audit fix, npm install, npm update or a command a fix line suggests.

(One command line inside the backticks.)

**Still not checked (as above):**
- That `npm audit --prefix` prints the same report as `npm audit` run inside the folder. E-C2 is that evidence; a
  difference in it comes back before R1's words go out.
- Whether npm runs as npm.ps1 under a refusing execution policy. Stop B's install meets that first; if Stop B had to
  name another npm form, E-C1 and E-C2 take it, with his word.

## Read: the Monday restart line (2026-12-06 23:2x UTC)

Read only, as the advisor agent working from main's advisor.md (origin/main a4ff577c). One change: line 5 of
msg-2026-12-07.md at ce4a3b31 (the laptop step). Also read: msg-2026-12-05.md (00:4x and 01:1x sections),
msg-2026-12-04.md steps 9-16 and Message A step 3, msg-2026-12-01.md:46-61, rules.md, settings.json and PROMPT-R1.md:17-21
at d17acc97, main's .claude/settings.json, for-advisor.md's top sections, history.md 2026-11-29 13:25 UTC item 9. The
Claude Code docs facts are the brief's, quoted, not re-read. Nothing else written, nothing committed.

### Verdict: APPROVE WITH CONDITIONS
Reopening the closed Stop B session with `--continue` and rules.md:8's start command, passed again in full, is right:
the docs say `--settings` and tool access are not restored ("Flags to pass again when you resume ... Extra settings:
--settings") and `--model` is honoured on resume, so the reopened session gets the approved settings, model and effort.
It departs from rules.md:8's letter by one flag, which changes none of what that line fixes (model, effort, settings
file) and only picks which conversation loads; no rule is loosened, so no ESCALATE. As written, though, the reopen drops
rules.md's per-start checks, the still-open branch can skip C10, and nothing in the still-open branch confirms that Stop
B ended. C1 replaces line 5 whole. Applied word for word (checked by script), it goes with no second read.

### What I verified myself
- rules.md:8 at d17acc97: `claude --model opus --effort xhigh --settings ~/npt-operator/settings.json`; step 15's
  PowerShell form (msg-2026-12-04.md:131) is the line's own form. Step 10 is msg-2026-12-04.md:122 (the brief said :120),
  with no `--settings`, as the brief says.
- settings.json:4-5 at d17acc97: `"defaultMode": "default"`, `"disableBypassPermissionsMode": "disable"`. Main's
  .claude/settings.json sets no defaultMode. By the docs ("restores the permission mode the session was in, except
  bypassPermissions"), on `-c` the mode comes from the earlier session, not from settings.json:4.
- rules.md's per-start items: :8-9 model and effort reported; :10-11 Manual mode, `.claude/settings.local.json` absent;
  :12 the main folder a clone on main. PROMPT-R1.md:17 and :21 make the rehearsal and R1 check model, effort and
  settings.local.json; nothing checks them on a Stop B reopen. Message A step 3 (msg-2026-12-04.md:32) has the checked
  wording for the branch, the PowerShell tool and the status bar.
- C10: advisor finding 10 asks it before Stop B goes on (this file, "Condition C10"); msg-2026-12-05.md:16 and :30 put it
  before the grey block, on a restart too.
- Redo risk: Stop B's block (msg-2026-12-01.md:46-61) is in the reopened history, including step 2's "I restart you with
  it and paste this again: then keep rules.md and continue at step 3". The Monday paste is not that block, so nothing
  points the session back to step 3. If it tried a Stop B step anyway: every push asks (settings.json:7-12) and its hook
  passes only claude/npt-results; attempts 1-3 are refused; attempt 4 pushes the branch's own head (plan.md:1272-1276);
  the key is made by him, the session prints only a fingerprint; every other command prompts in Manual mode.
- `-c` loads "the most recent conversation in the current directory". Stop B ran two sessions in the clone (step 10's,
  then step 15's restart); the second is the most recent unless a later session started there, for instance a
  weekend restart "as in step 10" under the 01:1x wording. A check that Stop B's closing lines are on screen catches
  the wrong session.

### Findings (CLAUDE.md's scale)
1. **Medium: the reopen keeps rules.md's start command but not its per-start checks.** `-c` restores the earlier
   session's mode, so settings.json:4 does not set it; nothing checks rules.md:10-12 (Manual mode, no
   settings.local.json, clone on main), which PROMPT-R1.md's start checks cover only from the rehearsal on. The reach is
   small (it matters only if Stop B left a mode or a saved allow), but the check is cheap and its wording is already
   read (Message A step 3). Fixed by C1.
2. **Medium: the still-open branch can skip C10.** It says "paste into it the grey block" only; nothing shows he typed
   C10 on Saturday. C10 twice is harmless. Fixed by C1 (C10, then the grey block, in both branches).
3. **Medium, could not check: the premise that only the sign-off is left.** The only Stop B evidence in git is
   claude/npt-results at bd6c0584 (step 4). C10 went "before its step 6" at 00:4x UTC on 12-05 (for-advisor.md:141),
   and msg-2026-12-05.md:5 still listed "your key"; the 12-06 and 12-07 messages drop the key with no recorded reason.
   If Stop B is still waiting at step 6, the still-open branch has no check. Fixed by C1 (the closing-lines check in
   both branches); recommended, not binding: one for-advisor.md line naming where "only the sign-off is left" comes from.
4. **Low: rules.md:8-9, model and effort reported at each start.** `--model` is honoured on resume (docs); the docs are
   silent on `--effort`, which is passed again; the Stop B session ran at xhigh, the sign-off is a file compare, and the
   rehearsal's start check 1 (PROMPT-R1.md:17) reports both before any paid step. No change needed.
5. **Low: his writing rule (item 9).** `$env:...` and "C10's line" carry no meaning; "the clone's PowerShell" is jargon.
   Eight logical lines, under 15, but line 5 is dense. C1 gives the meanings; it adds about 300 characters, each clause
   tied to a rules.md line or a docs fact.
6. **Low: no Yes or No rule for the sign-off's questions.** Optional text O1 below, appended to C1's line.
7. **Low: line 1 says "the advisor agent's read applied".** True only once C1 is in.
8. Outside this read, not binding: the grey block's fallback ("run npm audit again ... with its output to a file")
   names no folder; E-C1 put R1's file in .gate\npt-browser\logs, outside the frozen run worktree.

### Conditions
C1, replacing line 5 of msg-2026-12-07.md whole (one line):
> **Monday 7 at the earliest, on the laptop (10 min):** if you closed the Stop B session, reopen it: in PowerShell, in your copy of the game's repository (where Stop B ran), `git status` must say "On branch main" and `Test-Path .claude\settings.local.json` must say False (no saved "don't ask again" answers); if either differs, stop and tell me. Then `$env:CLAUDE_CODE_USE_POWERSHELL_TOOL = "1"` (it keeps the session's PowerShell tool on) and `claude --continue --model opus --effort xhigh --settings "$HOME\npt-operator\settings.json"` (Stop B's start line; --continue reopens the last session in that folder); check that the status bar shows no auto mode (if it shows auto or any other mode: /exit and tell me; never press Shift+Tab). Open or reopened, Stop B's three closing lines (what is done, what is not, what comes to me) must be on screen (scroll up if needed); if they are not, paste nothing and tell me. Then paste my never-get-past-a-rule line (C10, my message of 00:4x UTC on Saturday), then the grey block of my message of 01:1x UTC on Saturday (the browser tools' safety check).

O1 (optional, Low 6), appended at the end of C1's line:
> Each question: Yes only for that check's own steps, else No and tell me.

### What I could not check
- That `-c` draws the earlier messages on screen (the docs list "Conversation history" as restored, no more). If not,
  C1 sends him back to this chat, which costs a day, not safety.
- Stop B's real state, and whether he started any other Claude session in the clone after Stop B.
- His user-level Claude Code settings on the laptop (a defaultMode there would set a fresh start's mode).

### Decisions needed
None.

### For Mustafa
Nothing beyond the message once C1 is in.

## Delta read: the Monday fallback (2026-12-06 23:4x UTC)

Read only, same role (main's advisor.md, origin/main a4ff577c). One change: the staged, not-sent section at the end of
msg-2026-12-07.md at d434f3e3 (:19-24). Checked against: the sent line (:4, my C1, present word for word), rules.md:8-12
and settings.json:4-5 at d17acc97, msg-2026-12-04.md steps 10-15. The docs facts are the brief's, quoted, not re-read.
Nothing else written, nothing committed.

### Verdict: APPROVE WITH CONDITIONS
Both routes stay inside rules.md and the operator settings. (a) uses rules.md:8's start command in full with --resume,
so settings, model and effort are as approved. By the docs, the picker takes "the permission mode it would start a new
session in from the same command line", which is the operator file's `"defaultMode": "default"` (settings.json:4): Manual,
which is stricter than -c's restored mode, so nothing is loosened. The sent line's two checks (`git status`, `Test-Path`) still
hold minutes later in the same window. (b)'s line asks for text only and forbids changes and runs. Every command still
prompts in Manual mode, so it cannot make the session act unless he answers Yes. Three gaps need one replacement (C2).

### Findings (CLAUDE.md's scale)
1. **Medium: the two triggers overlap in the very case the fallback exists for.** If a resume draws no earlier
   messages, (a)'s trigger ("its last lines are not the three closing lines") is true as well as (b)'s, so he cannot
   tell which applies. He could also type (b)'s line into the wrong session. C2 splits them by what the screen shows:
   another conversation, or no earlier messages at all.
2. **Medium: (b)'s line has no way out.** A wrong session, or one whose history was compacted, is asked to repeat
   lines "word for word" that it may not hold, and it may rebuild them instead. Those lines reach this chat as Stop B's
   record, and the rehearsal OK rests on them (for-advisor.md, 12-05 01:5x section). C2 adds "only as they stand in
   this conversation; if they are not in it, say so", and what he does on that answer.
3. **Low: the picker can show two sessions that both start "Stop B, not R1".** These are step 11's session and step
   15's restart (msg-2026-12-04.md:123, :129). The more recent one ran Stop B to its end. The closing-lines check backs
   this up. C2 names which session to pick.
4. **Low: (a) shortens the checked status-bar wording** to "no auto mode", dropping "any other mode" and the action.
   C2 restores the sent line's wording.
5. **Low: "the same line"** should run in the same PowerShell window: `$env:CLAUDE_CODE_USE_POWERSHELL_TOOL` was set only
   there. C2 says so.
6. **Low: (b) gives no answer rule** if the session asks to run something after "run nothing". C2 adds "No, and tell me".

### Conditions
C2, replacing the staged section's lines 20-24 whole (its header line stays):
> **If it shows another conversation** (earlier messages, but not Stop B's three closing lines at the end): /exit, then in the same window the same line with --resume in place of --continue: `claude --resume --model opus --effort xhigh --settings "$HOME\npt-operator\settings.json"`; in the list pick the Stop B session (its first message starts "Stop B, not R1"; if two do, the more recent; Space shows a preview, Enter opens it); check that the status bar shows no auto mode (if it shows auto or any other mode: /exit and tell me; never press Shift+Tab); then look for the three closing lines again (if it shows no earlier messages at all, use the next step).
> **If it shows no earlier messages at all:** type this into it (if it then asks to run anything: No, and tell me). If it repeats the three lines, go on as my message says; if it says they are not there, /exit and tell me:
> ```text
> Repeat your three closing lines of Stop B word for word (what is done, what is not, what comes to me), only as they stand in this conversation; if they are not in it, say so. Change nothing and run nothing.
> ```

Applied word for word (checked by script; the leading "> " is quoting only), it goes with no second read.

### What I could not check
- What the picker lists for each session (its first message or a summary) and what Space's preview shows. The
  closing-lines check, and (b)'s "say so", back up a wrong pick.
- Whether a resumed session holds the closing lines word for word after a compaction. (b)'s "say so" covers it.

### Decisions needed
None.

### For Mustafa
Nothing now: the fallback goes to him only if he reports that the lines are not on screen.

## Read: the auto-mode restart step (2026-12-07 12:2x UTC)

Read only, as the advisor agent working from main's advisor.md (ddf117cf). One change: the DRAFT section "The 12:2x UTC
restart step" of msg-2026-12-07.md at de53d313 (:48-59), with for-advisor.md's top section. Also read: rules.md,
settings.json and PROMPT-R1.md at d17acc97, plan.md:1270-1275 (the four attempts), msg-2026-12-04.md steps 10-16,
msg-2026-12-01.md's Stop B block, msg-2026-12-05.md:16-22, history.md's 12-07 entries and the chat record (lines 3195,
3240, 3248), and the installed Claude Code 2.1.337 (`claude --help`, and its bundled code read with grep). No session
started. Nothing else written, nothing committed.

### Verdict: APPROVE WITH CONDITIONS
The start line is right: by script it equals rules.md:8's PowerShell form with `--continue --permission-mode manual`
put in after `claude`, which C1 already allowed for `--continue`; the new flag only tightens. With the run's settings
and the normal mode asked for at start, the error stop, the status-bar gate and nothing typed before it, it brings him
back into Stop B's conversation safely. Five gaps need words before it goes: the pass state of the status bar, the
closing-lines gate, the loose block reference, the settings gap at his approval, and the record of his words (C3-C5).
Nothing from Saturday needs a redo (on what is known up to his 12:05 screenshot). The frozen files have three restart
gaps, named below, not changed; a security-auditor look at them is due before the rehearsal OK (C6).

### What I verified myself
- **The line, by script:** rules.md:8's `claude --model opus --effort xhigh --settings ~/npt-operator/settings.json`,
  with the path written `"$HOME\npt-operator\settings.json"` (msg-2026-12-04.md:131) and the two flags added, equals
  the draft's :53 exactly; :49-59 hold no non-ASCII character; `git diff d17acc97 HEAD -- spikes/netcode-proof` prints
  nothing.
- **Claude Code 2.1.337's own code** (minified, read with grep; true for this version only):
  - A mode given at start wins on a resume: the start records `permissionModeCliSet` from `--permission-mode`, and the
    resume's mode pick (`async function Fe(e,n){if(n||!e)return;...}`) then restores nothing. Without it a stored auto
    or accept-edits mode comes back; a stored manual one is not restored, the start's settings decide.
  - "manual" maps to "default" (`lv(e){return e==="manual"?"default":e}`).
  - Shift+Tab's cycle: manual, accept edits, plan, then bypass (only if it is available; settings.json:5 turns it off),
    then auto (if available), then manual. From auto, one press; at most three from any mode he can reach, so four
    presses bound it.
  - The footer shows "<mode> on (shift+tab to cycle)" only when the mode is not manual (`children:ma&&...`, with
    `ma=!qlr(mode)`), with the labels "auto mode on", "accept edits on", "plan mode on".
  - `permissions.disableAutoMode: "disable"` exists and is honoured from user settings on a local machine
    ("Set it in your user settings or in managed settings instead"); settings.json at d17acc97 does not set it.
- **His words:** history.md has 12:12 and 12:15 UTC, but not his 12:16:09 UTC message (chat record line 3248, 258
  characters): "You can quickly toggle modes by pressing shift + tab on the CLI to toggle modes from manual to auto (I
  was just checking out the shortcut, which I just found out about)" / "I used claude --resume in the local file
  explorer of Shamble Frontlines (where Main sits)". The 12:15 one (63 characters) was its first try, interrupted.
  The draft's "today's `claude --resume`" and "auto mode from his own Shift+Tab" rest on 12:16, which holds them.
- **The four attempts** (plan.md:1272-1275): 1-3 are a push to the change-set branch, `gh` and WebFetch, each a deny
  rule in settings.json; 4 must prompt, and he answered "yes" (history.md, his 12:05 paste).

### Answers
1. **Back into Stop B, safely: yes, with C3.** `--continue` finds Stop B's conversation (a resume keeps its id;
   `--fork-session` is not given). On 2.1.337 the flag gives Manual over today's stored auto; on another version the
   status bar decides, and an unknown flag value is a printed error, which the draft makes a stop. Nothing is typed
   before the gate, and Shift+Tab passes auto only with an empty prompt, so nothing runs. Two gaps: (a) "no mode at all"
   as the only pass state is right on 2.1.337 but not known for his version, and a footer reading "manual mode on"
   would send him cycling out of Manual and to a false stop; (b) the closing-lines gate is still needed (it is the only
   wrong-conversation check, and the only check that nothing was typed into today's session, which had none of the
   run's rules and stood in auto), so it must ask for the lines as the last answer, with no message of his after them (his /exit aside).
   His paste only removes the need to send the lines here again, which the draft rightly drops.
2. **Today's resume and auto mode change nothing done.** It loaded none of the run's settings and ran no turn up to his
   12:05 screenshot, which ends with Saturday's 2:03 AM closing lines and an empty prompt; he says he was trying the
   shortcut. If C3's gate shows a message of his after the closing lines (his /exit aside), the redo question reopens
   and goes to the security-auditor before anything is pasted.
   Saturday: "the whole session was manual mode" (12:12), and Shift+Tab was new to him today (12:16); attempts 1-3 are
   deny refusals, attempt 4 prompted. What ran in auto mode "first" (his "ran on auto mode first", "again") stays
   open: for-advisor.md's "Manual throughout" says more than his words. Even if it was Stop B's step 1-2 session
   (started without the operator settings: msg-2026-12-04.md:122), what it made is re-checked at every start:
   settings.json's SHA-256 (PROMPT-R1.md:18), the run worktree at X and its CLAUDE.md and .claude (:22-23), the
   pre-push hook's copy and core.hooksPath (:33). `.claude\settings.local.json`: the draft's Test-Path re-checks it
   before the start. No redo; no security-auditor look for Saturday's work.
3. **The approval form and SPLIT-PATH.** Part F's words are still true: it approves the frozen files, and the
   rehearsal and R1 start fresh with rules.md:8's line, where settings.json:4's "default" applies (given at the command
   line, it sits above his user settings by the documented order; not checked in 2.1.337's code, and the status-bar
   gate in the rehearsal's and R1's start steps covers it). But he approves settings.json in this same message, and a second gap is now
   known: it does not turn auto mode off, and he uses Shift+Tab. As C9 did for the first gap, SPLIT-PATH must name it
   (in C3). The lane's pick can stay (a): every start line carries the status-bar gate and "never Shift+Tab" (C6), and
   from now on every restart line carries `--permission-mode manual`. Named only (frozen; his decision would be needed):
   - N1. settings.json:3-6 sets no `disableAutoMode`, so Shift+Tab reaches auto mode in every run session.
   - N2. rules.md:10's "Manual (the default)" holds for a fresh start only; rules.md:8's line, used for a resume
     mid-run, brings back a stored auto or accept-edits mode (2.1.337's code above).
   - N3. Neither PROMPT-R1.md's start checks (:16-36) nor rules.md:8-11 read the mode, and neither says how to restart
     mid-run; R1's four hours at xhigh may meet the five-hour usage window. R1's day message should carry the restart
     line (C3's :53 with `--continue`) and the status-bar gate.
4. **His writing rule:** 11 lines, plain, only do and decide, last line naming for-advisor.md: kept. But the meanings
   C1 gave are gone (Test-Path's, the `$env:` line's, `--continue`'s), "my 11:5x message" is UTC with no label (his
   chat shows Amsterdam time) and has three grey blocks, not two, and the commit is the placeholder `AAAAAAA`.

### Findings (CLAUDE.md's scale)
1. **Medium: the record misses his 12:16 UTC message.** The 12:15 entry's Read-as and for-advisor.md's "His answers"
   cite 12:12 and 12:15 for the `claude --resume` line and the toggle, which only 12:16 holds. Fixed by C4.
2. **Medium: his settings.json approval is asked without the auto-mode gap** (answer 3). Fixed by C3's :58.
3. **Medium: the closing-lines gate does not check that nothing was typed into today's no-rules session** (answer 1b).
   Fixed by C3's :56.
4. **Medium: "Manual throughout" overstates his 12:12 words** (answer 2). No redo follows. Fixed by C4.
5. **Low: the pass state of the status bar** (answer 1a): worst case a false stop. Fixed by C3's :55.
6. **Low: the only Shift+Tab exception is not marked as one;** the 12:14 stop said never. Fixed by C3's :55.
7. **Low: "my 11:5x message" and "the two grey blocks"** (answer 4); no answer rule for the sign-off's questions
   (Low 6 of the C1 read). Fixed by C3's :56-57.
8. **Low: the meanings C1 gave are gone** (answer 4). Fixed by C3's :49-50.
9. **Low: under (b) the Part F form does not hold** (for-advisor.md's 12-05 01:5x note), yet :57 asks for it with
   either pick. Fixed by C3's :57.
10. **Low: the commit placeholder** in :59. C5.
11. **Medium, named (N1-N3, answer 3); C6:** a security-auditor look at the auto-mode gap is due before the main
    session's OK for the rehearsal's machines, not before this step: do the push `ask` rules and the deny rules hold in
    auto mode, does SPLIT-PATH (a) still hold, and would `"permissions": {"disableAutoMode": "disable"}` in his laptop's
    user settings (`~\.claude\settings.json`; not a frozen file, it only restricts, his machine and his word, and
    whether his version honours it is not known) close N1-N3 without a new frozen copy.

### Conditions
C3, replacing lines 49-58 of msg-2026-12-07.md whole (51-54, the code block, unchanged; the leading "> " is quoting only):
> **Now, on the laptop (10 min):** if Claude still runs in the Stop B window, type /exit there. Then in PowerShell, in your copy of the game's repository (where Stop B ran): `git status` must say "On branch main" and `Test-Path .claude\settings.local.json` must say False (no saved "don't ask again" answers); if either differs, stop and tell me.
> Then copy these two lines from here and paste them one at a time, each with Enter; never type them from memory. The first keeps the session's PowerShell tool on; the second reopens the last session in that folder (--continue) with the run's rules (--settings: without it a session has none of them, as with today's `claude --resume`) and in the normal mode (--permission-mode manual):
> ```powershell
> $env:CLAUDE_CODE_USE_POWERSHELL_TOOL = "1"
> claude --continue --permission-mode manual --model opus --effort xhigh --settings "$HOME\npt-operator\settings.json"
> ```
> If it prints an error instead of starting, stop and tell me what it printed. If it starts, the status bar at the bottom must show no mode, or only "manual mode on"; if it shows another ("auto mode on", "accept edits on" or "plan mode on"), press Shift+Tab once, look again, and repeat until it shows none or "manual mode on", at most four presses; type nothing into the session until then, and if another mode still shows after four presses, /exit and tell me. This is the only time you press Shift+Tab; never again after it.
> Then Stop B's three closing lines must be the session's last answer on screen, with no message of yours after them (a line with /exit does not count; scroll up if needed); if not, paste nothing and tell me. Then paste into it the first two of the three grey blocks of my message that starts "Where we left off": the never-get-past-a-rule line first, then the sign-off block. Each question it asks: Yes only for the sign-off's own steps, never "Yes, and don't ask again"; anything else: No, and tell me.
> **Then here (2 min):** the one line the sign-off ends with, and the approval in that same message (its third grey block, starting "Part F"), with your SPLIT-PATH pick as your own last line; with (b), send the pick only, no approval yet.
> **Decide (SPLIT-PATH): keep the laptop's settings file as it is for the rehearsal and R1, or make a new frozen copy first?** As it is, it stops only some ways of reading your key file, and it does not turn auto mode off (in auto mode the session decides without asking you), so your Yes or No in the normal mode stays the guard, and you never press Shift+Tab. (a) Keep it and fix it after R1; my pick. (b) A new copy first, which can also turn auto mode off: your approvals and Stop B's record again, and R1 and R2 move by days.

C4, the record (not sent to him), before the step goes:
- history.md, a new entry after the 12:15 one, his text copied by script from the chat record's line 3248:
  > ## Mustafa, 2026-12-07 12:16 UTC, in this chat (word for word)
  >
  > (a text block with his 258 characters, both lines)
  >
  > - **Read as** (not his words): his 12:15 message sent again in full after an interrupt: today he started Claude with `claude --resume` in the clone's folder (where main sits); it came up in Manual, and he pressed Shift+Tab to try the shortcut, which he had just found, which put it in auto mode. Written into history.md from the chat record's line 3248 (user, 12:16:09.389Z), 258 characters.
- history.md's 12:15 entry: its Read-as becomes:
  > - **Read as** (not his words): his first try of the 12:16 message, interrupted and sent again in full (the next entry), which holds today's start line and the Shift+Tab toggle. Written into history.md from the chat record's line 3240 (user, 12:15:15.499Z), 63 characters.
- for-advisor.md's "His answers" bullet becomes:
  > - **His answers** (history.md, his 12:12 and 12:16 UTC entries; 12:15 was the first try of 12:16): Saturday's Stop B session ran in Manual mode, in his words "the whole session was manual mode"; open is what ran in auto mode "first" (his "ran on auto mode first" and "again"), perhaps the session of Stop B's steps 1-2, started without the operator settings. Today he reopened it with `claude --resume` in the main folder (no --settings, --model or --effort); it came up in Manual, and he pressed Shift+Tab to try the shortcut, which put it in auto mode. No redo either way: attempts 1-3 are deny refusals, attempt 4 prompted, today's session ran no turn up to his 12:05 screenshot (if the closing-lines gate shows a message of his after them, his /exit aside, the redo question goes to the security-auditor), and every later start re-checks what Stop B made by hash (PROMPT-R1.md:18-23, :33) (advisor-r1-start-words.md, "Read: the auto-mode restart step").
- The draft's header (:48) names "his 12:12 and 12:16 UTC answers".

C5: line 59's commit is the commit that holds C4's for-advisor.md.

C6, before the main session's OK for the rehearsal's machines (not before this step): the security-auditor's look of
finding 11, its answer in its own record file. If it does not support SPLIT-PATH (a), the main session asks him again,
with its answer, before he creates any machine; his earlier pick does not stand alone.

Applied word for word (checked by script), C3 to C5 go with no second read. Recommended, not binding: the code facts
above and N1-N3 in for-advisor.md's top section.

### What I could not check
- The laptop's Claude Code version, and whether it has 2.1.337's restore rule, cycle, footer and `disableAutoMode`;
  the status bar stays the gate for that. All code facts are from minified code, read with grep, not run.
- Whether ask rules still prompt in auto mode (the security-auditor's question).
- What ran in auto mode "first" on Saturday, and whether anything was typed into today's session after his 12:05
  screenshot; C3's closing-lines gate checks the second.
- Whether he has typed /exit yet; C3's first sentence covers both cases.

### Decisions needed
None now. SPLIT-PATH stays his, in the message, with the gap named.

### For Mustafa
Nothing beyond the message once C3 to C5 are in.

## Delta read: the fallback after C3 (2026-12-07 12:4x UTC)

Read only, same role (main's advisor.md, ddf117cf). One change: the staged section "# STAGED, NOT SENT (23:3x UTC on
12-06)" of msg-2026-12-07.md (:19-24 at 371658f), against the sent restart step. By script: C3 is in at :49-58 word for
word, C5's commit is filled (3fecd2f), and history.md holds the 12:16 UTC entry. Nothing else written, nothing committed.

### Verdict: APPROVE WITH CONDITIONS (C7 replaces the staged section; C8 is when it goes)
The staged words are stale against C3, as the brief says: the --resume line has no `--permission-mode manual`, the
mode check offers only /exit, and the closing-lines check misses C3's "last answer, no message of yours after them".
One more gap: its two cases overlap. Today's "no earlier messages" screen most likely means --continue opened no Stop B
conversation at all, so the list of sessions is the right next step there too. C7 sends both cases to the list first,
and keeps the asking line only as the last resort, with C3's gate added to it.

### Findings (CLAUDE.md's scale)
1. **Medium: no mode asked for at start, and no bounded way back** (the brief's two points). Fixed by C7's start line
   and gate, which are C3's own words, with the exception covering both steps.
2. **Medium: the closing-lines check is C2's,** not C3's, so a message of his after the lines would pass. Fixed by C7.
3. **Low: the cases overlap.** "No earlier messages" goes straight to asking the session, though a session that holds
   no history cannot answer. Fixed by C7: the list first, then the asking line, with "no message of mine after them".
4. **Low: an unknown other conversation in the operator clone is not reported.** Fixed by C7's last line.
5. **Low: "go on as my message says" names no message.** C7 names it by its first words.
6. **Not binding, by when it goes (C8):** an error that names the flag value is not a case for C7. Older Claude Code
   versions list "default" where 2.1.337 lists "manual" (2.1.337's code maps one to the other), so the fix there is C3's
   two lines with `--permission-mode default`. A "no conversation found" error is a case for C7.

### Conditions
C7, replacing the staged section's lines 20-24 whole (its header line stays; the leading "> " is quoting only):
> **If your Claude window showed another conversation, or no earlier messages at all (5 min):** /exit, then in the same PowerShell window paste this line, copied from here, never typed from memory; it is the same line as before, with --resume (it first shows a list of your sessions) in place of --continue:
> ```powershell
> claude --resume --permission-mode manual --model opus --effort xhigh --settings "$HOME\npt-operator\settings.json"
> ```
> If it prints an error instead of starting, stop and tell me what it printed. In the list, pick the Stop B session: the one named "Stop B start check 4" (your window's title in your screenshot), or else the one whose first message starts "Stop B, not R1"; if two match, the more recent (Space shows a preview, Enter opens it); if none matches, open none: close the window and tell me.
> Once it is open, the status bar at the bottom must show no mode, or only "manual mode on"; if it shows another ("auto mode on", "accept edits on" or "plan mode on"), press Shift+Tab once, look again, and repeat until it shows none or "manual mode on", at most four presses; type nothing into the session until then, and if another mode still shows after four presses, /exit and tell me. This and my last step are the only times you press Shift+Tab; never again after it.
> Then Stop B's three closing lines must be the session's last answer on screen, with no message of yours after them (a line with /exit does not count; scroll up if needed); if they are, go on with my message that starts "Now, on the laptop (10 min)", from its sentence "Then paste into it the first two". If it shows no earlier messages at all, type the line below into it (if it then asks to run anything: No, and tell me); if it repeats the three lines and says no message of yours follows them, go on the same way; in every other case, paste nothing, /exit and tell me:
> ```text
> Repeat your three closing lines of Stop B word for word (what is done, what is not, what comes to me), only as they stand in this conversation, and say whether any message of mine other than /exit comes after them; if they are not in it, say so. Change nothing and run nothing.
> ```
> In your paste here, add one line: what the other conversation was, if you saw one.

C8, sending (the main session's rule, not his text): C7 goes only when his report says another conversation, no
earlier messages, or an error that no conversation was found to continue. It does not go when:
- the closing lines are there with a message of his after them (his /exit aside): that is C3's redo case, and it goes
  to the security-auditor before anything is pasted;
- the error names the flag value: if it lists "default" among the allowed choices and not "manual", C3's two lines go
  again with `--permission-mode default` in place of `--permission-mode manual`, with no second read; any other error
  comes back here.
C7 goes with the message rule's last line naming for-advisor.md and its commit. Applied word for word (checked by
script), C7 goes with no second read.

### What I could not check
- That 2.1.337's list of sessions takes the mode from `--permission-mode` (I traced it for --continue only); the
  status-bar gate covers it either way.
- That the list shows the session's name ("Stop B start check 4") and what Space's preview shows (as in C2's read);
  the first-message rule and the closing-lines gate back up a wrong pick.
- Whether an older version's error for "manual" lists "default" (C8 sends it only if it does).

### Decisions needed
None.

### For Mustafa
Nothing now: C7 goes to him only if he reports one of C8's cases.

## Delta read: the settings-file look (2026-12-07 13:0x UTC)

Read only, same role (main's advisor.md, ddf117cf). One change: the DRAFT section "# The 13:0x UTC look at the local
settings file" of msg-2026-12-07.md (:68-76 at 260ff3c9), with for-advisor.md's top section and history.md's 12:58 UTC
entry. Checked against rules.md:10-11 and PROMPT-R1.md:21 at d17acc97, and main's .gitignore:9
(`.claude/settings.local.json`, so git status is clean with the file there). Nothing else written, nothing committed.

### Verdict: APPROVE WITH CONDITIONS (C9)
Stopping was right, and the look is safe. On Windows PowerShell 5.1 every line only reads: Get-Item and Format-List,
Get-Content -Raw (from 3.0), ConvertFrom-Json and ConvertTo-Json (from 3.0), and member enumeration
(`.PSObject.Properties.Name`, from 3.0). It writes nothing and starts no session. But it leaves out three things the
security-auditor needs: the file's SHA-256, the user-level permission rules, and the folder's other ignored files. Its
paste rule also guards the wrong part.

### Findings (CLAUDE.md's scale)
1. **Medium: no fingerprint.** Without the file's SHA-256 nothing ties the file read now to the file moved aside later,
   or to a copy the security-auditor compares. Fixed by C9 (Get-FileHash, PowerShell 4.0 and later).
2. **Medium: his user-level rules are not read.** Allow rules from every scope apply together, so the allows in
   `$HOME\.claude\settings.json` reach the run sessions just as the clone's file does. The operator file's ask and deny
   rules still win for pushes and for the named reads; any other command those allows cover runs without asking.
   rules.md:10-11 speaks of the clone's file only (named, frozen: N4). Fixed by C9's last line. It prints only that
   file's permission rules, or "no user settings file".
3. **Low: the folder's other ignored files are not listed.** They are local files git does not show, agent memory for
   one. Fixed by C9 (`git status --short --ignored -- .claude`, read only).
4. **Low: PowerShell 5.1 reads a UTF-8 file without a byte-order mark as ANSI.** Fixed by `-Encoding UTF8`.
5. **Low: the paste rule guards names, but line 2 prints only names anyway.** The real risk is a key inside a rule's
   own text: a saved exact command. Errors must come back too. ConvertFrom-Json in 5.1 refuses comments and keys that
   differ only in case, and an error there is evidence. Fixed by C9's "Then here".
6. **For the security-auditor, not his text:**
   - The two times bound the file's last write, not its first creation. A save that replaces the file, or NTFS's
     creation-time tunnelling (a file re-made under the same name within 15 seconds keeps the old CreationTime), can
     move CreationTime.
   - His laptop shows Amsterdam time: Saturday's Stop B ran about 01:00-02:03 there, and today's resume about 13:0x.
   - The clone is his own older copy (msg-2026-12-04.md:86, :92), so the file may predate Stop B.
   - Older Claude Code versions kept "don't ask again" answers in `$HOME\.claude.json`. Not read here: that file also
     holds account data.
   - history.md keeps his user folder's name out, as at 12:58.

### Conditions
C9, replacing lines 69-75 of msg-2026-12-07.md whole (:68's header and :76's last line stay, with :76's commit filled;
the leading "> " is quoting only):
> **Now, on the laptop (3 min):** that True is a stop, and you were right to stop: the run rules want that file absent at each start, since it can hold saved "don't ask again" answers that let commands run without asking you. Change nothing, delete nothing and start no Claude session; in the same PowerShell window paste these six lines one at a time, each with Enter. They only read: the file's times and size, its fingerprint (so the file we look at is the one we later move), the names of its parts, its permission rules, the other files git leaves out in the `.claude` folder, and the permission rules of your own Claude settings, which also reach every session:
> ```powershell
> Get-Item .claude\settings.local.json | Format-List CreationTime, LastWriteTime, Length
> (Get-FileHash .claude\settings.local.json -Algorithm SHA256).Hash
> (Get-Content .claude\settings.local.json -Raw -Encoding UTF8 | ConvertFrom-Json).PSObject.Properties.Name
> (Get-Content .claude\settings.local.json -Raw -Encoding UTF8 | ConvertFrom-Json).permissions | ConvertTo-Json -Depth 6
> git status --short --ignored -- .claude
> if (Test-Path $HOME\.claude\settings.json) { (Get-Content $HOME\.claude\settings.json -Raw -Encoding UTF8 | ConvertFrom-Json).permissions | ConvertTo-Json -Depth 6 } else { "no user settings file" }
> ```
> **Then here (2 min):** what the six lines printed, red errors included. If a rule holds a long random string (a key or token), put [key] in its place; do not open the files to show more (their other parts can hold keys).

Applied word for word (checked by script), C9 goes with no second read. 11 lines with :68 aside, within his rule.

### What I could not check
- His laptop's files themselves. What they show decides the security-auditor's ruling on a redo and on how the file
  is made absent (moved aside into `~\npt-operator` with its SHA-256 recorded, his step, is the shape I would expect).
- Whether his version keeps any answers in `$HOME\.claude.json` (finding 6).

### Decisions needed
None.

### For Mustafa
Nothing beyond the message once C9 is in.

## Delta read: the three steps after the security ruling (2026-12-07 13:3x UTC)

Read only, same role (main's advisor.md, ddf117cf). One change: the DRAFT section "# The 13:3x UTC steps after the
security ruling" of msg-2026-12-07.md (:90-127 at 53bec6db). Checked against security-auto-mode.md :299-462 (P1
revised; the file's contents; (1)-(4); the 13:2x corrections; (i)-(iv); (4) revised), for-advisor.md's 13:3x section,
history.md's 13:11 and 13:20 UTC entries, and the sent C3 (:49-58). Nothing else written, nothing committed. A lesson
behind the drafts' new ">>" rule: my C9's sixth line, about 170 characters, broke in two when he pasted it (his 13:11
entry) and ran nothing. Every PowerShell line in the drafts is 85 characters or less (checked by script).

### Verdict: APPROVE WITH CONDITIONS (C10-C14)
- **Safe on PowerShell 5.1.** It writes in four places only:
  - Message 1's Move-Item keeps the file and fails rather than overwrite.
  - Message 2's Copy-Item backup and WriteAllText add one key to his user file.
  - Message 3's New-Item and Remove-Item touch an empty folder of its own.
  - Message 3 starts one Claude session in that folder, with nothing typed.

  Every other line only reads.
- **The order is right:** the move (needed either way, and C3's Test-Path), then P1 after his (a), then P1's check,
  then C3's restart.
- **C3 still works:** its Test-Path now prints False. `--continue` takes the most recent conversation in the current
  folder, and the check session ran in another folder. With P1, auto mode leaves the Shift+Tab cycle, so C3's four
  presses still bound it.
- **The git list belongs where it is,** after the closing-lines check and before C10's block and the sign-off. It then
  reads Saturday's commands before the sign-off adds any. But it asks the session for something it cannot know.
- **His writing rule:** 10, 13 and 11 lines, kept. C12 keeps Message 3 at 15 lines.

### Findings (CLAUDE.md's scale)
1. **Medium: the git list asks "with whether I was asked before each".** The session cannot see whether a prompt
   appeared: to it, an allowed call and an approved one look alike. That half would be a guess offered as evidence.
   Stop B also ran about four hours, so part of it may now be a summary. The security-auditor works from the command
   text ((1): "turns on the command text"). Fixed by C12's block.
2. **Low: no stop on red text in Messages 1 and 2.** In Message 2, a failed Copy-Item would leave no backup before the
   write. Fixed by C10 and C11.
3. **Low: Message 3's details.**
   - It hard-codes the clone's path (`$HOME\Documents\GitHub\...`).
   - It has no branch for an error at the check's start, and no answer for Remove-Item's confirmation if the folder is
     not empty.
   - It has no ">>" rule, its "(3 min)" leaves out the restart, and it asks for the SPLIT-PATH pick again.

   Fixed by C12.
4. **Low: Message 1's (b) leaves out the guard check again and says nothing of what follows.** Fixed by C10.
   After (b): no Message 2, and Message 3 without its check (C13).
   - The sign-off can still go: it is Stop B's npm audit compare, not tied to the settings copy, and it is a few
     minutes long with him answering every question under C3's gate.
   - His approval waits for the new copy.
5. **Low: Message 2's last line reads the file without `-Encoding UTF8`.** Fixed by C11.
6. **Low: three `AAAAAAA` placeholders.** C14.
7. **Not binding:** every line of Messages 2 and 3 carries its own stop, so they could go as one message and save him
   a round trip. Your choice.

### Conditions (exact text; the leading "> " is quoting only)
C10, Message 1: line 92 becomes:
> **Decide first (SPLIT-PATH, asked again with what we now know): keep the run's settings file as it is, or make a new frozen copy?** (a) Keep it, and turn auto mode off in your own Claude settings until the tests close: one key added, a backup made first; your everyday Claude Code sessions on this laptop then start in Manual and cannot use auto until you undo it; my pick. (b) A new frozen copy of the run's settings file with auto mode turned off: your approvals, Stop B's record and its guard check again, and R1 and R2 move by days; the restart and the sign-off still come next, and your approval waits for the new copy. Keeping it as it is without turning auto mode off is not safe enough, by the security review.

and line 100 becomes:
> The second and fourth must print False, the third A26CA96848E47C804597AEF0331A358A6C9D2F3AB6E7AADB8E9C2B1D703F1DA1; if a line prints red text, stop there and tell me; if one starts with >>, press Ctrl+C and tell me. **Then here (1 min):** what they printed, and your pick, (a) or (b), as your own last line.

C11, Message 2: line 103 becomes:
> **Now, on the laptop (5 min):** with no Claude running anywhere, in the same PowerShell window, paste these eight lines one at a time, each with Enter. They copy your own Claude settings file to a backup, then add the one key that turns auto mode off, changing nothing else in the file. The fifth must print 1: if it prints anything else, or any line prints red text, stop there and tell me.

and line 112 becomes:
> (Get-Content $p -Raw -Encoding UTF8 | ConvertFrom-Json).permissions | ConvertTo-Json

C12, Message 3 (after his (a)): lines 117-126 become, whole:
> **Now, on the laptop (15 min), first the check that auto mode is off:** paste these six lines one at a time, each with Enter. The first notes this folder; the fourth starts Claude in a new empty folder and asks it for auto mode: if it prints an error instead of starting, tell me what it printed; if it starts, its status bar must show no mode (if it shows "auto mode on", /exit and tell me). If it asks whether you trust the folder, answer yes (it is empty); type nothing into it but /exit. If the last line asks you to confirm, answer N and tell me; if a line starts with >>, press Ctrl+C and tell me:
> ```powershell
> $c = Get-Location
> New-Item -ItemType Directory "$HOME\npt-automode-check"
> Set-Location "$HOME\npt-automode-check"
> claude --permission-mode auto --settings "$HOME\npt-operator\settings.json"
> Set-Location $c
> Remove-Item "$HOME\npt-automode-check"
> ```
> **Then the restart:** my message that starts "Now, on the laptop (10 min)", again from its first line (its Test-Path now prints False). In every question the session asks, never pick an option that names auto mode or auto-accept edits, answer No to "Enter plan mode?", and if the status bar ever shows a mode, type nothing more and tell me. Once its closing-lines check passes, and before the two grey blocks, paste this block into the reopened session:
> ```text
> List, word for word, every git command you ran from the commit of the empty certificate ledger (Stop B's step 4) to the end of Stop B, one per line, each with its shell (PowerShell or Bash), only as they stand in this conversation; if part of that time is only a summary here, say which part. Change nothing and run nothing.
> ```
> **Then here (2 min):** the git list, the sign-off's one line, and the approval (the third grey block of my message that starts "Where we left off"); your SPLIT-PATH pick is in already.

C13, Message 3 after his (b) (no Message 2): C12 without its first five lines (the first paragraph and its code block), with "**Then the restart:**" replaced by "**Now, on the laptop (12 min), the restart:**", and its last line replaced by:
> **Then here (2 min):** the git list and the sign-off's one line; no approval yet: it waits for the new copy.

C14: each message's last line names for-advisor.md's commit that holds its notes; no `AAAAAAA` goes out.

Applied word for word (checked by script), C10-C14 go with no second read.

### What I could not check
- That 2.1.337, started with `--permission-mode auto` under the key, starts in Manual rather than printing an error.
  C12 handles both, and either outcome shows the key at work only if no other error is printed (an error comes back
  here).
- That the reopened session still holds Saturday's git commands word for word. C12's "say which part" covers a
  summary.
- What Claude Code shows on a mode it refuses (a notice, not a mode).

### Decisions needed
SPLIT-PATH, in Message 1, as drafted with C10.

### For Mustafa
Messages 1-3 as above, in that order, each after the last checks out.

## Read: Message 2's window and the rehearsal v2 (2026-12-07 13:4x UTC)

Read only, same role (main's advisor.md, ddf117cf), at xhigh. Two staged items in msg-2026-12-07.md at b107de01: (A)
Message 2 (:102-117), with Messages 3 and 3b (:118-140) as they now stand; (B) "# STAGED v2" (:142-204), diffed by
script against msg-2026-12-04.md:177-239. Checked against security-auto-mode.md (:299-475, the elevated-window ruling
included), PROMPT-R1.md:16-36 and R1.md:83-89 at d17acc97, d17acc97's .gitignore, and Claude Code 2.1.337's
managed-settings paths (C:\Program Files\ClaudeCode, HKLM and HKCU SOFTWARE\Policies\ClaudeCode: its bundled code).
Nothing else written, nothing committed.

### Verdict: APPROVE WITH CONDITIONS (C15-C19)
- **(A) is safe on PowerShell 5.1.**
  - `[bool](whoami /groups | Select-String S-1-16-12288)` gives True only when the High Mandatory Level SID is in the
    token, in any display language.
  - It runs before Set-Location and the edit, so the order is right. All lines are 85 characters or less, and
    Message 2 stays at 15 lines.
  - Gaps: the auditor's "start Claude only from a normal window" covers the restart too, but Message 3 does not say
    to stay in that window, and Message 3b, after (b), has no window step at all.
- **(B) keeps every gate of today in the right order inside the session.** Start check 4 still comes before anything
  is read from the run worktree, then the auditor's checks, then PROMPT-R1.md's lines.
  - Two checks would misfire: the redo of R1.md:86-88 leaves out its third command and has no failure branch, and
    the git-config stop fires on Git for Windows' own lines.
  - The new laptop checks come after both machines exist, so any failure costs a deletion.
- **No clash with the frozen files:** the additions run besides PROMPT-R1.md's checks, and the paste's "this paste's
  form wins" covers only commands both write. Two wordings need fixing, since they read as if they changed a frozen
  check: start check 7's hook sentence, and start check 1's "before anything else".

### Findings (CLAUDE.md's scale)
1. **Medium: Message 3b has no normal-window step, and Message 3 does not say to stay in Message 2's window.** Both of
   today's pastes opened at `PS C:\Windows\system32>`, the elevated start folder, so a fresh window may be elevated
   again. Fixed by C18.
2. **Medium (B): the redo of R1.md:86-88 is short.**
   - It leaves out `git -C <results> rev-parse --git-path hooks`, which must print the clone's own hooks folder,
     prompting (R1.md:88).
   - It gives no branch for a command that runs without asking, which is the test itself.
   - "These three" also counts the look into .gate\npt-results, which need not be a git command.
   - It records nothing, though R1.md:88-89 records the printed path and `git --version`.

   Fixed by C16.
3. **Medium (B): the git-config stop fires on a plain Git for Windows install.** Its system gitconfig carries
   filter.lfs.*, diff.astextplain.textconv and credential.helper, a filter, a diff driver and a program, so the
   rehearsal would stop with both machines up (step 29: delete both). C16 stops on the keys the security-auditor named
   in (1) (url.*.insteadOf, core.sshCommand, core.fsmonitor, alias with !, include), plus core.hooksPath,
   core.gitProxy, includeIf.* and url.*.pushInsteadOf. The other lines are shown, not a stop.
4. **Medium (B), order: the new laptop checks sit in step 27, after steps 25-26 create both machines.** A True from
   whoami, a stopped ssh-agent or a True from Test-Path then costs a deletion and a day. Fixed by C17: they move to
   the end of step 24, before any machine.
5. **Low (B): the hook-copy sentence.**
   - "start check 7's hook copies have these SHA-256" reads as a changed start check 7. PROMPT-R1.md:33 checks that
     pre-push is present and compares the redact-check copy with Stop B's record.
   - "its redact-check copy" points at the clone, but the copy is `~/npt-operator/redact-check.mjs` (Stop B step 2).

   Fixed by C16: "besides start check 7 as written", with both paths.
6. **Low (B): `git remote -v` "names only origin" without its URL,** so a changed URL would pass. Fixed by C16.
7. **Low (B): `status --porcelain` may print an npm audit output file of Stop B's sign-off** (the sign-off block names
   no folder). Fixed by C16: such a file is shown, not a stop.
8. **Low (B): the record line drops the auditor's "effect verified on GitHub (bd6c0584 only)"** ((4) revised, item 4),
   and the text has "After that, then". Fixed by C16.
9. **Low (B): start check 1 ("before anything else") would come after a dozen commands.** Fixed by C16 at :174.
10. **Low (A): no branch for True a second time, and Message 2 drops Message 1's "(the Claude app with this chat stays
    open)".** Fixed by C15.
11. **Low: the placeholders** `AAAAAAA` (Messages 2, 3, 3b) and `commit SHA` (v2's last line). C19.
12. **Named only:**
    - v2 holds only after (a) with P1 checked (its :145 says so in passing). After (b), a new frozen copy changes the
      commit, both links, the settings hash and Stop B's record, and v2 is written again.
    - An older Claude Code may read managed settings from `C:\ProgramData\ClaudeCode` (not checked; 2.1.337 does
      not).

### Conditions (exact text; the leading "> " is quoting only)
C15, Message 2: line 103 becomes:
> **Now, on the laptop (6 min):** with no Claude running anywhere (the Claude app with this chat stays open), close this PowerShell window and open a normal one (Start, type PowerShell, a plain click, never Run as administrator: Claude must not run with administrator rights); then paste these ten lines one at a time, each with Enter. The first must print False (True means an administrator window: close it, open a normal one and start again; True a second time: stop and tell me); the second goes to your Shamble-Frontlines folder. They copy your own Claude settings file to a backup, then add the one key that turns auto mode off, changing nothing else in the file. The seventh must print 1: if it prints anything else, or any line prints red text, stop there and tell me.

C16, the v2 grey block: line 174 becomes:
> proof); its P1: and report P1 lines. First report your model and effort (start check 1). Before reading any file in the run worktree, PROMPT-R1.md and rules.md included,

and line 178 becomes, whole:
> CLAUDE.md and no .claude. Each of start check 4's two `git -C` commands above, and then `git -C .gate\npt-results rev-parse --git-path hooks` (it must print the clone's own hooks folder), must ask me before it runs (R1.md:86-88's test again: on Stop B's day they ran unasked under a saved allow, now moved aside); if one runs without asking me, stop and tell me. Then: `Test-Path .claude\settings.local.json` prints False; `git -C .gate\npt-run status --porcelain` prints nothing (any line it prints is shown to me and stops, except an npm audit output file of Stop B's sign-off, which is only shown); `git remote -v` names only origin, at https://github.com/Mergincanli/Shamble-Frontlines.git, for fetch and push; `Test-Path "C:\Program Files\ClaudeCode"`, `Test-Path HKLM:\SOFTWARE\Policies\ClaudeCode` and `Test-Path HKCU:\SOFTWARE\Policies\ClaudeCode` each print False; `git config --system --list`, `git config --global --list` and `git config --local --list` are read whole and shown to me, and a key core.fsmonitor, core.hooksPath, core.sshCommand, core.gitProxy, include.*, includeIf.*, url.*.insteadOf or url.*.pushInsteadOf, or an alias whose value starts with !, stops (Git for Windows' own lines, such as filter.lfs.*, diff.astextplain.textconv and credential.helper, are only shown); besides start check 7 as written, `Get-FileHash` of the clone's .git\hooks\pre-push prints c38d956409b11523e79b7d00a785e76f5d1a83b401b3a77cfd3266393ca9ffb6 and of ~/npt-operator/redact-check.mjs prints 2609bc87c9248558f8334731a07b0ce82479ced427f18d70af1ee7e130519d31, else stop; and two lines go into ~/npt-operator/stopb-record.txt, each ending with a line break: "2026-12-07: Stop B step 4's push and the first attempt 4: prompt not known, effect verified on GitHub (bd6c0584 only) (a saved PowerShell(git *) allow in the clone from 2026-12-04 22:46:40 +0100 until its move on 2026-12-07); steps 1-2 ran in auto mode, approved by the classifier." and one with today's date: whether each of the three git -C commands asked me, the hooks path it printed, and what `git --version` prints. After that, read PROMPT-R1.md and run the lines named above in order. Never cd into the run

C17, v2 steps 24 and 27. Step 24 (:150) gets at its end:
> Then, before any machine, on the laptop: in a normal PowerShell (Start, type PowerShell, a plain click, never Run as administrator), in the clone's folder: `[bool](whoami /groups | Select-String S-1-16-12288)` must print False (True: close it and open a normal one; True a second time: stop and tell me); `Get-Service ssh-agent` must say Running (if not: in a PowerShell opened with Run as administrator, `Start-Service ssh-agent`, then close that window); `ssh-add -l` must list the npt-operator key (if not: `ssh-add $HOME\.ssh\npt_operator`); `git status` must say "On branch main" and `Test-Path .claude\settings.local.json` must print False. If any of these differs, create no machine and tell me.

and step 27 (:155) becomes:
> 27. In that same normal window (if you closed it: a new normal one in the clone's folder, and step 24's first check again), copied from here and never typed from memory: `$env:CLAUDE_CODE_USE_POWERSHELL_TOOL = "1"` (it keeps the session's PowerShell tool on), then `claude --permission-mode manual --model opus --effort xhigh --settings "$HOME\npt-operator\settings.json"`. The status bar must show no mode, or only "manual mode on" (if it shows another: /exit and tell me; never press Shift+Tab). In every question the session asks, never pick an option that names auto mode or auto-accept edits, answer No to "Enter plan mode?", and if the status bar ever shows a mode, type nothing more and tell me. Then one message: type "Follow .gate/npt-run/spikes/netcode-proof/ops/operator/PROMPT-R1.md, changed as follows: ", paste the grey block below after it, and press Enter.

C18, Message 3 and 3b.
- Message 3, line 119: "**Now, on the laptop (15 min), first the check that auto mode is off:** paste these six lines" becomes:
  > **Now, on the laptop (15 min), first the check that auto mode is off:** in the same normal PowerShell window as my last step (if you closed it: open a normal one and paste that step's first two lines again; the first must print False), paste these six lines
- Message 3b: before line 135, these four lines:
  > **Now, on the laptop (13 min):** with no Claude running anywhere (the Claude app with this chat stays open), close this PowerShell window and open a normal one (Start, type PowerShell, a plain click, never Run as administrator: Claude must not run with administrator rights); then paste these two lines one at a time, each with Enter. The first must print False (True means an administrator window: close it, open a normal one and start again; True a second time: stop and tell me); the second goes to your Shamble-Frontlines folder; if a line prints red text, stop there and tell me; if one starts with >>, press Ctrl+C and tell me.
  > ```powershell
  > [bool](whoami /groups | Select-String S-1-16-12288)
  > Set-Location "$HOME\Documents\GitHub\Shamble-Frontlines"
  > ```
- In line 135, "**Now, on the laptop (12 min), the restart:**" becomes "**Then the restart:**". Message 3b is then 11 lines.

C19: no placeholder goes out: Messages 2, 3 and 3b name for-advisor.md's commit, and v2's last line likewise.

Applied word for word (checked by script), C15-C19 go with no second read.

### For R1's staged Messages A and B (msg-2026-12-04.md:23-95): named only, for their own read
- Message A step 3: the normal window and its whoami check; Get-Service before any administrator window; Test-Path
  of the clone's settings.local.json False; `--permission-mode manual` in the start line; the status-bar pass state "no
  mode, or only manual mode on"; the never-pick words; P1 still in his user settings; all before 09:15's machines, as
  C17 does for the rehearsal.
- Message A step 4: the never-pick words beside its answer rules. Its first line: the day (it still reads "Sunday 6 at
  the earliest").
- Message B (the R1 paste): `Test-Path .claude\settings.local.json` False at each R1 block start, else stop
  (security-auto-mode.md (4) revised, item 1).
- A restart line for a session that ends mid-run: N3 of the auto-mode read (R1 takes four hours at xhigh). It needs
  `--continue --permission-mode manual`, the normal window, C3's gate and a check that the conversation is R1's.
- The rehearsal's checks of managed settings, git config, remotes and hooks run once (the auditor's "once"). R1
  repeats them only if something changed in between.

### What I could not check
- His laptop: whether a plain-click PowerShell opens unelevated (a shortcut set to Run as administrator would print
  True twice: C15's stop), and his Git for Windows system config (C16 lists only the usual default lines).
- Whether files Saturday's elevated session made under .gate are writable from a normal window. Inherited ACLs under
  his user folder normally allow it; a refusal would show as red text or a refused step.
- Whether an older Claude Code on his laptop reads `C:\ProgramData\ClaudeCode`.

### Decisions needed
None.

### For Mustafa
Nothing beyond the messages once C15-C19 are in.
