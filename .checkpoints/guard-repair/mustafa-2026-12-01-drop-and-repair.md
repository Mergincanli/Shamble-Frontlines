FOR THE GUARD FIX CHAT. From Mustafa, Tuesday 1 December (written with my Advisor).
1. 
Save this message by script now, before anything else.
2. 
THE REVIEW TRACKS ARE DROPPED. An outside audit of 28 November showed that our process costs more than the code. I froze all new guard, hook and devtools work. So your review-tracks change-set does not go in: open no pull request for it and build nothing more on it. PASS-FORGE needs no answer, because no merge without my prompt is built at all. What it was for is kept the simple way in the new rule files: a builder chat never merges, my go stays for what a player sees, hears or feels, for rule, CI and gate files, for money, for content/source/ and for my decisions, and for every other pull request my Advisor merges after its own check.
3. 
Nothing in your branch is deleted and no history is rewritten. Tell me in three lines how you get to a clean base for the one job below (for example one revert commit of the review-tracks work, then main taken in once). Do it once the advisor agent agrees.
4. 
After taking main in, read CLAUDE.md and `.claude/CHECKPOINTS.md` again, whole. They are the new short files of my workflow diet (#81): work by them, they replace the rules you remember.
5. 
THE ONE JOB LEFT, a repair and not a new feature: close the guard's known open gaps. First list for me, in class words only, every guard gap that you or another chat reported and that is still open, and say which ones this repair closes and which stay open. Their detail stays in your chat: write it into no file, pull request or board post.
6. 
HOW: a plan first, with its size. The advisor agent and the security-auditor read the plan. If the plan passes 150 added lines of guard code, tests not counted, stop and ask me before you build. Show me each exact guard line before you write it. Start only when the usage left covers all of it: nobody may mistake a half-applied guard change for a finished one.
7. 
THE LEAN RULES for this job: one review pass on the final diff, by the security-auditor and at most one more reviewer. One fix pass, for Critical and High and for a Medium that is a real defect. The fix of a High gets one look by the reviewer who found it. Lows and wording: no push and no new review. The close is CI green on the exact commit, the guard's own tests with their counts, the advisor agent's look at the final head and a summary of 10 to 15 lines. No dated report, no docs pass, no verifier. One card of at most 60 lines, and never more than about an hour of unpushed work.
8. 
Then my Advisor's merge check and my go for the exact commit, because these are rule files.
9. 
THE HOLD: you may plan and build now, but your pull request does not merge before the netcode test's first server run of Thursday 3 December is done. Until then nothing that changes CLAUDE.md, `.claude/` or the guard goes to main, because that run must use the rule files its rehearsal used. Keep the pull request a draft until I say the run is done.
10. 
AFTER THIS REPAIR ALL GUARD WORK STOPS. Everything else in your queue is frozen. Tell me in two lines whether the two extra lines of item 11 can then leave my blocks, and why.
11. 
Rules unchanged: git and gh always start their own command, with no other program in front of them. In a shell command, spell out every file you write with its full path: no variable, substitution or wildcard in the name of a file that is written, moved, copied or deleted, or use the Write and Edit tools.