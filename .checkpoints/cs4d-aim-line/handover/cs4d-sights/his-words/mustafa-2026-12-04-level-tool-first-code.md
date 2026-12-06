# Mustafa, 4 December: the level tool first code (L1 the build files, then L2 the start-up change, both mine); his aim reference waits for the aim line; the loop for each; ratings; what the plans carry; ROADS-ROOM (a)

_Copied by script from the chat's transcript (session_019YNMUUCFrEYNDdAkkPnL7Q), never retyped: the user message of 2026-12-04T18:06:40.425Z (uuid aac61bde-eda2-401f-958e-ec1cdf80bc14), its text part whole (2491 bytes, sha256 34b8453c3e43b1c4f8bcf05dc0a1208c96861c7050edca19da0144faccce5810); it came with 0 image(s), which are not in this file._

---
FROM MUSTAFA, 4 DECEMBER, THE LEVEL TOOL'S FIRST CODE
1. 
#88 is merged: the level tool's plan is on main b422e8be, squashed by my Advisor at 19:01 Amsterdam. By my L1-ORDER, your next work is lane 1's two small pull requests for the tool, before "The aim line": L1, the build files, then L2, the game's start-up change. You build both (my word of 4 December). Their brief is docs/EDITOR_V2.md section 8 on main.
2. 
My Foxhole aim reference waits for the aim line: note it in your card for that plan and come back to it after L2.
3. 
Each is its own change-set from today's main, by the loop: a short plan with your own size (section 8 estimates 250 lines each, expected 375 to 500; lane 1 has measured 3.3 times its plans), the advisor agent's review of the plan, the change and its tests, one review pass, CI green, the advisor agent's look at the final head, then a 10 to 15 line summary for my Advisor, who opens each pull request. Set your board thread to doing.
4. 
Rate each step first or second as Builder V6's rating does. Until Sunday, build only second-rated steps; a first-rated step waits for Fable.
5. 
What the plans carry from the plan's review (docs/STATUS.md, the editor-v2-plan row):
   - 
L1: the one canonical writer (packages/client/src/camera/canonical-text.mjs) and the grey rule (greyOf) made importable, never copied, and the ramp drawing too (scene.ts exports only solidPoints today: engine-architect's M4); a refusing case for each new build check (test-engineer's M4); no CI file change (the tool's own test script type-checks its package).
   - 
L2: how the tool's page ends a match and comes back, route (a) or (b) (engine-architect's M1); a test that the player's page still plays only ./content.json when a bundle is offered by address, flag, storage or message (test-engineer's M4). Reviewers: engine-architect and security-auditor.
6. 
ROADS-ROOM: my answer is (a): "Lane 1 adds the room in the map file's next version, before the tool saves its first real level. Blocking volumes, base slots and objectives need that version anyway." It is not part of L1 or L2: L1's plan says where that map-file version sits in lane 1's queue.
Messages to me of at most 15 lines.
git and gh always start their own command, with no other program in front of them.
In a shell command, spell out every file you write with its full path. No variable, substitution or wildcard in the name of a file that is written, moved, copied or deleted, or use the Write and Edit tools.
