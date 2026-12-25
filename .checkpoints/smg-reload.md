# The SMG's magazine and reload (lane 1, Builder V11)

Goal: his SMG holds 36 rounds and reloads in 1.9 s; pressing R again inside a timed band ends the reload at once.
His words: AMMO-HALF (29 November), SCOPE-RELOAD (28 November). Plan: revision 2 with 15 conditions, approved.
Branch: `claude/smg-reload-179815877015743`, from main 7872c7ec. One change-set; the band in commits of its own.

Done
- Step 1: the weapon's content at version 4 (magazine, reload time, the band's start and width) and the plain magazine
  and reload in the simulation: the empty gun reloads by itself, R reloads early, no shot in a reload, sprint and aim
  go on, a full magazine at the start and on a return. All recordings made anew on the new content.

Next
- Step 2: the band (12 ticks, from the 23rd to the 34th after the start; one try a reload), in commits of its own.
- Step 3: the wire (protocol 5), the block's `own` section with rounds, reload and try, a `reload` recording.
- Step 4: the page: R, the counter, the bar with the band, three clicks, the readout; one Chromium test; renders.
- Step 5: the close: every browser test CI runs, three reviewers, one fix pass, the status file, CI, the look, READY.

Defaults for his veto, in the pull request's text, the first one first
- Spare rounds are not counted: a stand-in until his "limited but generous" rule comes with the barracks.
- A hit in the band fills the gun and it can fire at once. One try a reload.
- Fire ends a sprint in a reload too. Sprint and aim do not stop a reload.

Limits set by his Advisor: stop at 3,200 counted lines; one line in the chat at 2,600, or past 1,800 before the page.
His go is needed on the exact final head: `content/source/testlines-table.json` changes.

Command rules
1. Change and create files with Edit and Write, never sed -i; one written file per shell command.
2. Every file written in a shell command is spelled with its full path, also after a cd: no variable, no wildcard.
3. Writing and reading go in separate calls.
4. git and gh always start their own command, never behind xargs, env or a wrapper.
5. When the guard still asks about ordinary source, tests, content, docs or notes, rewrite the command in this form.

Open questions for Mustafa: none that stop the work.
