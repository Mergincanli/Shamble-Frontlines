# LG-TYPE plan read: the brief for B6 (advisor-stopb-plan.md's author)
Status: written 21:2x UTC on 11-28, after his words of 19:59 and 21:18 UTC (history.md, the last two entries).

## The brief (to B6: resumed by SendMessage; else a new advisor agent with this file as its whole brief)
Your plan check of /home/user/Shamble-Frontlines/.checkpoints/netcode-proof-test/lgtype-plan.md (DRAFT 0.1, with its
dry run): your NB-4 case is live. His create-form look found CAX21 not offered, and he doubts CX23. He checks Hetzner
tomorrow and answers LG-TYPE then; the change runs only on his word. Nothing is committed in spikes/; the dry run's
worktree is removed, its logs are in /home/user/Shamble-Frontlines/.gate/lgtype/, its script is lgtype-dry.mjs.
Judge:
1. **Completeness:** is the variant A list (lg.yaml:137-138, r1.sh:348, r1sh.test.mjs:199, R1.md:4, :59, :62, :114,
   :127-129, r1plan.test.mjs:52-58 and :162, operations.md:20) all that a load-machine type change must touch for R1's
   day? Check what else could be bound to the type or to Arm: the rest of lg.yaml (sizes, sysctls, packages), r1.sh's
   LG functions, PROMPT-R1.md, ops/firewall/, npt-load's settings, and R1.md's Once list. Start from
   `git grep -n -i -E 'CAX21|aarch64|arm64|ampere' -- spikes/netcode-proof` and the plan's "Left as they are" list.
2. **The security seat:** is a short read owed? The change swaps what lg.yaml's build step downloads and runs (as
   npt-build, after a pinned sha256 check; the x86_64 pair is rs.yaml's and equals rust-lang's published checksum).
3. **The architecture:** the machine record's arch is the binary's (crates/log/src/lib.rs:92). Does any mark need an
   aarch64 log to be valid (the judge's Arm rule, figures.rs:320-351, eval.rs:1987)?
4. **The bars** for N, the builds and X'' (the plan's chain, steps 0-3) against stopb-plan.md C1-D3, your NB-1 to NB-4
   and the Y' lines; in particular step 2's Y = N bars as rewritten (nbg1-plan.md's listed X's own files too).
5. **"Left as they are":** may the marks.json labels and notes, the bots' doc comment and sample, and the ADR and
   SPIKE_PLAN text stay, named as stale words in R1's report?
6. **The question and the lean:** LG-TYPE's wording, and my lean "x86 now" against your recorded "wait up to two days,
   then x86" (advisor-stopb-plan.md:1055-1056).
7. Anything in the dry run's logs that does not hold.
Rule: a plan check only, no edit; verdict APPROVE, APPROVE WITH CONDITIONS or REVISE, each finding with its severity on
the one scale (Critical, High, Medium, Low). Write your blocks into
/home/user/Shamble-Frontlines/.checkpoints/netcode-proof-test/advisor-stopb-plan.md under a new heading
"## LG-TYPE plan read" (your plan first, then each block as it is done); end with "Decisions needed" and
"For Mustafa", then the last line `Status: COMPLETE <date and UTC time>`. Your agent type has no Write or Edit tool:
append each block with one Bash heredoc (`cat >> <that full path> <<'EOF'`), that file only.
The same tool rules as before: git first, one git per call, no `git -C`; printing forms only; names of environment
variables only, never values; no GitHub writes; never `npm audit`. His rules, word for word (history.md:8259-8272,
item 7): "git and gh always start their own command, with no other program in front of them. In a shell command, spell
out every file you write with its full path: no variable, substitution or wildcard in the name of a file that is
written, moved, copied or deleted, or use the Write and Edit tools."
