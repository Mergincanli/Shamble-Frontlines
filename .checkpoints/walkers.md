# Card: the walkers and the punch (Shoot's first half, pull request 4 of 4), lane 1, Builder V11. Its last version
Branch: claude/walkers-179805549928218, cut from main 5890fdc2. The card leaves the tree with the next commit: that one is the head.
Start word: his typed "I played its good, continue" (23 December, 20:49 Amsterdam, his Advisor's thread; read at its source).
Plan reviewed once by the advisor agent (APPROVE, 14 conditions, folded in). Steps 1 to 7, the review pass and the one fix pass are done.
Next: the advisor agent's look at the final head; the draft pull request (his Advisor opens it; this chat cannot write to that project:
the text goes through Mustafa) and CI; READY. The allocation spec fails on this container for its speed alone: CI decides.

Command rules (his standing rule for builder chats, by his Advisor, 23 December): (1) files change with Edit and Write, never sed -i, one
written file per shell command; (2) a file written in a shell command by its full path, no variable, substitution or wildcard in it;
(3) writing and reading in separate calls; (4) git and gh always start their own command; (5) when the guard still asks about ordinary
source, tests, content, docs or notes, rewrite the command in this form. A real change to a kit or gate file still asks him.

## The pull request's text
Title: The walkers and the punch: two yard dummies walk, a shot goes where he sees a body, health bars (Shoot's first half)

- **His typed go is needed** on the exact head: a security line stays open in lane 1's status (NC-6-WALK, for links with delay).
- **What it does:** two of the yard's three dummies walk an 8 m line at the full walking pace and turn about every 1.3 s. A shot aimed at a walker as he sees it hits it. A hurt dummy carries a health bar. The hit cross stays on the body it hit (before, it hung up to 1.3 m behind).
- **How a moving body is hit:** the page sends with its cursor ray the moment the frame showed; the aim is taken among the bodies as that frame drew them, then goes along with the body until the shot leaves. The server's own check of an aim is unchanged.
- **How exact:** at 7, 20, 30, 60 and 144 frames a second every shot at a spot 5 cm or more inside the dummy he sees hits (8,235 of 8,235), and so does every shot at the standing one from 36 sides (6,479 of 6,479). Without the view time 15 to 86 % of the shots at walkers hit.
- **Also fixed, from main:** a slanted shot up to 1.5 cm beside a body's edge now hits, so to such shots every body is 1.5 cm wider than its 0.3 m. The aim's rounding alone made 5 % of the shots at walkers miss, and 43 % at the worst angle.
- **A cursor on the ground beside a walker crossing his view** still hits it from 0.4 m behind (48 %; 0.5 m: 13 %; 0.6 m: none) to 0.6 m ahead (89 %; 0.7 m: 16 %; 0.8 m: none).
- **Defaults for his veto, already named to him:** MOVING-AIM (a), a shot goes where he sees the walker, in place of "a little ahead of the picture"; the walkers stand on the players' page too until Slice 2's bots, where the build plan said "kept out of the production build". His answer of 23 December: "Sure, ignore the netcode just build the game for now I don't have time to test the netcode stuff".
- **More defaults for his veto:** the walkers' pace and turn; bars 0.7 m wide, off-white on near black (no green: a bright light green means a teammate), none on a whole or a dead dummy; the hit cross faces the camera, where it faced the shooter; the 1.5 cm wider body.
- **Seen, not fixed:** a bar's edge can show over a wall that only just hides the soldier, and a bar cut by a wall reads as full (SHOT-DEPTH; harmless over a dummy). Close to a passing walker his figure's turn and the server's differ by up to 11 degrees at 3 m, 56 at 0.8 m.
- **To try in Brave, in the yard:** (1) tap a walker, then hold fire: the bar shrinks, goes when he falls, and he comes back without one; (2) is half health told from nearly dead at a glance, near and far? (3) shoot a walker straight across the screen: a cross? (4) sights up: the line ends on the walker under the cursor; (5) turn the camera and repeat 3; (6) his to say: colour, width, pace.
- **Review pass:** netcode-architect APPROVE and art-director APPROVE, each with fixes; rust-reviewer REVISE, one High (the hit test printed the misses at the edge and did not assert them). All fixed in one pass; the rust-reviewer's one look at b77fbe2e closed its High and the edge miss.
- **Lows:** one real one in the status file: an aim at the gun's very height makes a level shot, which gets no 1.5 cm, so from the side about 3 % of such shots at a body still miss. Not carried: the clamp into the map's box is written three times; `stood` repeats the living test of `counts`; the hit test leaves out shots another dummy stopped (145, all in front of the target).
- **Tests:** 715 Rust tests in debug and 623 in release, clippy, the gate, 15 of 15 Chromium tests of shooting. With the carry switched off 207 of 577 shots at moving bodies miss. All four recordings give main's hashes on every tick of before; `shoot` has a new last part with five hits on a walker. The Wasm grows by 6.3 kB (2.4 kB gzipped).
- **Not verified:** Brave, a real GPU, Firefox's page, any link with delay (with one tick of it most shots at a walker miss: Slice 3's work); how it feels is his.
- **Size:** 2,325 counted lines of the 2,400 stop line. After this: slopes and the end of Walk.
