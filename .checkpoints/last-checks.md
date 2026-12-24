# Card: the last checks behind Shoot's first half (lane 1, Builder V11), last version

- **Branch:** `claude/last-checks-179811942219224`, from main abb104ef (#134). Built, reviewed, fixed. This card leaves the tree in the next commit.
- **Next:** his Advisor opens the draft pull request with the text below; CI on its head; the advisor agent's look; READY in the chat.
- **After the merge:** the SMG's magazine and reload. Its plan is read and approved with conditions (outside git); no code before.
- **Open for Mustafa:** BOARD-BACK: may I post on the Shamble board again?

## The pull request's title and text
last-checks: the small change-set behind Shoot's first half (the yard from rest, the old tuning's report, saved content checked at once)

- **What it is:** item 6f of his 9 December message, "Then the small change-set behind Shoot's first half (BUILT-LAST (b), EASED (a))." Tests, two
  scripts and the development page. Nothing in a player's build changes; no rule, number, look or file under `content/`; no kit, CI or gate file.
- **From rest (EASED (a)):** rows 6 to 20 of the yard's table hold when he starts at rest and eases in, as he really does: 28 walks in one test.
- **The old tuning's report (PM-0005-14):** all 2,757 old values have a fate. Of the 725 that count, 43 are kept, 16 converted, 26 replaced, 66
  dropped, 574 wait for their slices, so the mark stays open. Nine cover numbers of the look group wait as rules, beside their look proof.
- **Saved content (PM-0005-10, PM-0002-31):** save a file under `content/` with the development server up (`VITE_SHAMBLE_DEVTOOLS=1`) and the readout
  says it is taken, or what is wrong in which file. 20 good saves told in 0.22 s at most, 20 broken ones all refused; a map takes about 1.1 s.
- **Default 1 for his veto:** the running match keeps its content; the next page load plays the saved one. The two panels still tune live.
- **Default 2 for his veto:** no frame cap, the page follows the display (OQ-0003-10 is his to pick; PM-0003-42 stays open). Simulated, with 0.2 ms of
  assumed jitter: no cap 2.5 to 3.2 mm of unevenness on 60 to 180 Hz; a 60 cap is no better, and on 144 Hz draws 48 or is uneven by 21.6 mm.
- **SIMD (PM-0004-25):** stays off, the build plan's rule. By hand: `RUSTFLAGS=-Ctarget-feature=+simd128 cargo build --release --target
  wasm32-unknown-unknown -p sim-wasm`, then the bindings tool: four recordings, 0 differences over 8,017 steps, in Node only.
- **One review pass, no Critical, no High:** rust-reviewer, security-auditor, game-designer. 8 Mediums and 10 Lows that are real, all fixed. The
  main ones: 6 of 34 walks proved nothing from rest and are out; two servers on one checkout called a good save refused; cover rules stood as look.
- **Security, all fixed:** another local server's page could hear the tool's words; a link under `content/` was followed; a file's name reached the
  terminal with control signs. lane-1.md's two older lines on the development server and the tools stay open.
- **Lows, not carried:** a save in line when the server closes still begins its run; a very long file name widens the readout; the old guns' shop locks and
  three values without effect are worded loosely in the list; wording in the yard's comments.
- **Left out, with my pick:** the panels' files live into a match (the panels do it); a game server's reload (Slice 3); battery and other displays (Slice 2);
  a cap per tier (no tiers yet); Edge and Firefox; SIMD's whole suite (when needed); feel kits live (change-set 11).
- **Not verified:** Windows, Brave, Edge, Firefox. No saved byte reaches a running Worker (PM-0002-31's second half stays open).
- **Tests:** the gate, six type checks, 51 movement tests, the touched page tests; Chromium here 52 of 53. The other, the allocation test, stops at
  its own guard: this container draws faster than its limit was measured for, as on #134. CI must show it, and five tests of the build's checks.
- **Size:** 800 of 1,000 counted lines, the old tuning's list (data) outside the count. Risk tier 1. Nothing for him to check in Brave.

## The five command rules
1. Change and create files with Edit and Write, never sed -i; one written file per shell command.
2. Every file written in a shell command is spelled with its full path; no variable, substitution or wildcard in its name.
3. Writing and reading go in separate calls.
4. git and gh always start their own command, never behind xargs, env or a wrapper.
5. When the guard still asks about ordinary files, rewrite the command in this form. A real change to a kit or gate file still asks him.
