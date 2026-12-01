"""Fills the plan of Shoot's first half with his words, copied from his saved messages, and writes it beside this file."""
import os
import sys

# The worktree's root, from this file's own place (`.checkpoints/cs4c-soldier/`). His saved messages and the draft
# stand in the notes folder's `handover/` since the seat move of 2026-12-01 (before it: outside git, under `.gate/`).
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + "/"
HIS = ROOT + ".checkpoints/cs4c-soldier/handover/his-words/"
walk = open(HIS + "mustafa-2026-11-29-walk-results.md", encoding="utf-8").read().split("\n---\n", 1)[1]
six = open(HIS + "mustafa-2026-11-29-six-answers.md", encoding="utf-8").read().split("\n---\n", 1)[1]


def between(text, start, end):
    a = text.index(start) + len(start)
    return text[a : text.index(end, a)]


def item(text, start):
    lines = [l for l in text.split("\n") if l.startswith(start)]
    assert len(lines) == 1, start
    return lines[0]


words = {
    "{W7}": between(walk, "7. THE ORDER AFTER 4d: ", " My Advisor read the build plan like this."),
    "{W7A}": item(walk, "   a. ").strip(),
    "{W7B}": item(walk, "   b. ").strip(),
    "{W7C}": item(walk, "   c. ").strip(),
    "{W8}": '"' + between(walk, "One seam for later: ", "\n") + '"',
    "{S8}": item(six, "8. AMMO-HALF: ")[3:],
    "{S9}": item(six, "9. SHOOT, your five lines: ")[3:],
}
assert words["{W7}"].startswith('"Main line from Monday') and words["{W7}"].endswith("sound)."), words["{W7}"]
for key in ("{W7A}", "{W7B}", "{W7C}"):
    assert words[key][:3] in ("a. ", "b. ", "c. "), words[key]
every = open(HIS + "mustafa-2026-11-30-all-as-recommended.md", encoding="utf-8").read().split("\n---\n", 1)[1].strip("\n")
assert every == "all as recommended", every
words["{ALL}"] = '"' + every + '"'
plan = open(ROOT + ".checkpoints/cs4c-soldier/handover/shoot/plan-shoot-1-draft.md", encoding="utf-8").read()
assert plan.count("{NOW}") == 1
plan = plan.replace("{NOW}", sys.argv[1])
for key, value in words.items():
    assert plan.count(key) == 1, key
    plan = plan.replace(key, value)
assert "{" not in plan, [l for l in plan.split("\n") if "{" in l]
open(ROOT + ".checkpoints/cs4c-soldier/plan-shoot-1.md", "w", encoding="utf-8").write(plan)
print("plan written:", len(plan.split("\n")) - 1, "lines")
for key, value in words.items():
    print(key, value[:100])
