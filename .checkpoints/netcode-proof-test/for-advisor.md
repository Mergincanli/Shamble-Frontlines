# Notes for Mustafa's Advisor (his rule of 2026-11-29 13:25 UTC, item 9: everything beyond "do" and "decide" goes here)
Newest first. Each chat message to him names this file and its commit in its last line.

## 2026-11-29 13:3x UTC: his message of 13:25 (history.md's last entry), acted on
**Decisions recorded (his words, history.md):** CUT-A yes (R5 to Slice 6; its eight marks read MOVED, never PASS);
CUT-B yes (one netcode reviewer per piece; security where clients' bytes reach the run server's open ports; kept: the
planted-fault checks, a reviewer's read of every marks.json or judge change, the advisor agent's read of the final
head); CUT-C no (the 6,000 stop stays; each piece's size against its estimate in one line at its merge); FIX-REVIEW (a);
Ubuntu 24.04 offered (his 13:09 screenshot: 26.04, 24.04, 22.04). Not his OK of R1's plan, cap or delete-bys: Tuesday.
**CUT-A's file edits wait until after R1's run** (any spike change now voids the fill d17acc97): marks.json's moved
entries for R5's eight marks (-27, PM-0006-13, -14, -16, -21 to -24; a reviewer reads it, CUT-B), R1.md's run dates
(:274-282: R5 Mon 14 goes), operations.md:20's R5 cap, replan.md's R5 rows. Builder 2's pieces with CUT-A: B3 alone
(H3 was R5 only). My lane: U4k's "before R5" part and U6e's R5-only parts (metrics exporter, soak log checks, stall
injection) move too.
**R1's report, his item 5:** a slot added (r1-report.md section 3) for the case where the probe's P1 drop rule trips:
which machine stalled, from RS's late release and steal per second, LG's per-second CPU, and whether the up packets
came as a gap then a burst (the pacer catches up in a burst when it wakes late, so a stall on LG alone can also make
RS's socket drop). No new code before R1.
**Builder 2 (his item 10):** back Tue 1 Dec after 20:00. Tuesday's message carries one copy block: the L1 to L4 block
(nb2-report.md:91-100), the T-6 to T-9 block (nb2b-report.md:69-95) and B3 (Stop B's message 0.7, section 2).

### The rehearsal of R1's set-up (his item 1; the 15 lines sent to him are the numbered steps below)
No code change and no new fill: every step is already in R1.md or PROMPT-R1.md, and `r1.sh probe` runs on its own
(r1.sh:883, :891; block_start refuses only a block already done: r1.sh:100-104). It needs Stop B's laptop set-up and
the kept addresses, DNS record and firewall objects, so it comes after his Stop B steps. Cost: both machines for at most
2 billed hours, (0.1386 + 0.0577) x 2 = EUR 0.39 before VAT, under his EUR 0.50.
1. Hetzner: type your home IPv4 into fw-rs's SSH rule only (Thursday's 09:10 step; the other rules stay as they are).
2. Create LG, then RS, exactly as R1.md's 09:15 step: CPX32 and CCX23, Falkenstein, Ubuntu 24.04, your operator key,
   fw-lg and fw-rs, the kept addresses npt-lg and npt-rs, the two Cloud config links of the fill d17acc97.
3. Note RS's creation time; the rehearsal's delete-by is that time plus 2 hours (Thursday's is plus 4).
4. Laptop: start the laptop session with PROMPT-R1.md and tell it: "Rehearsal only: section 1 and section 2 (items 1
   to 10); in item 9 the delete-by is creation plus 2 hours; then stop."
5. You may leave during the build (about 36 minutes); you are needed for bring-up (about 18 minutes: the host-key
   compare in the Hetzner console, then each prompt). If the build is not done 45 minutes after RS's creation, or
   bring-up stops on anything, change nothing: delete both machines and tell me.
6. After bring-up, one trial: `ssh -F <ssh> npt-rs r1.sh probe` (about 13 minutes), then it shows
   /var/lib/npt/results/r1/probe/presence.txt and whether INVALID-presence.txt exists. No certificate, no chain, no
   collect, nothing pushed.
7. Ask the session for three lines and paste them here: the build's minutes (from steps.log) and whether it finished;
   bring-up (alone, the dist check, the firewall proof); P1's figures in presence.txt (the drops' rise, INVALID or not).
8. Delete LG, then RS, before the delete-by, checking that no kept address shows the bin icon.
9. Take your home IPv4 out of fw-rs's SSH rule again.
10. Laptop: remove the npt-rs and npt-lg lines from the per-run known_hosts (the file `<ssh>` names), so Thursday's new
    machines are checked fresh (else bring-up stops on a key mismatch: PROMPT-R1.md:48, :54).
11. Nothing else changes: the run folder stays at the fill; the results folder, DNS record, kept addresses and
    firewall objects stay as Stop B left them.
Facts behind them: PROMPT-R1.md:10-14 (`<ssh>`, the per-run known_hosts), :38-78 (bring-up), :50-52 (the 45-minute
rule), :131-132 (teardown); R1.md:113-114 (09:10, 09:15), :98-104 (the build about 36 minutes); r1.sh:32 (R =
/var/lib/npt/results/r1), :43-44 (the probe's six legs, 6 x 122 s = 732 s), :590-593 (presence.txt and its INVALID copy).
