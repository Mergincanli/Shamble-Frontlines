"""Fills 4d's plan with his words, copied from his saved messages, and writes it into the notes folder."""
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
    "{Q2}": between(walk, "2. AIM CLOSE TO THE BODY: ", "\n"),
    "{Q3}": between(walk, "3. THE EARLY LOOK: ", ' "I\'ll compare'),
    "{Q4}": between(walk, "MOVE-RULES row 9: ", " Keep the limit"),
    "{Q6}": between(walk, "6. VISION, for 4d's plan: ", "\n"),
    "{O7}": between(walk, "7. THE ORDER AFTER 4d: ", " So after 4d comes Shoot"),
    "{S6}": item(six, "6. SLOPE-WHERE: ")[3:],
    "{S7}": item(six, "7. SLOPE-SCENE: ")[3:],
}
third = item(six, "3. AIM-LINE-NOW: ")
words["{A3}"] = '"' + third[third.index("For 4d's plan, ") :] + '"'
for key in ("{Q2}", "{Q3}", "{Q4}", "{Q6}", "{O7}", "{A3}"):
    assert words[key].startswith('"') and words[key].endswith('"'), (key, words[key])
answers = open(HIS + "mustafa-2026-11-30-eight-answers.md", encoding="utf-8").read().split("\n---\n", 1)[1].strip("\n")
assert answers.startswith("Musti's answers to your 8 questions") and answers.endswith("so a controller plugs in later.*"), answers[-80:]
words["{ANSWERS}"] = "\n".join("> " + line if line else ">" for line in answers.split("\n"))
every = open(HIS + "mustafa-2026-11-30-all-as-recommended.md", encoding="utf-8").read().split("\n---\n", 1)[1].strip("\n")
assert every == "all as recommended", every
words["{ALL}"] = '"' + every + '"'
three = open(HIS + "mustafa-2026-11-30-three-answers.md", encoding="utf-8").read().split("\n---\n", 1)[1].strip("\n").split("\n")
assert three == ["TURN-NOW: A", "CAST-COPY: A", "SIGHTS-CUT: A"], three
words["{THREE}"] = " ".join('"' + line + '"' for line in three)
plan = open(ROOT + ".checkpoints/cs4c-soldier/handover/4d/plan-4d-draft.md", encoding="utf-8").read()
assert plan.count("{NOW}") == 1
plan = plan.replace("{NOW}", sys.argv[1])
for key, value in words.items():
    assert plan.count(key) == 1, key
    plan = plan.replace(key, value)
assert "{" not in plan.replace("{NOW}", ""), [l for l in plan.split("\n") if "{" in l]
open(ROOT + ".checkpoints/cs4c-soldier/plan-4d.md", "w", encoding="utf-8").write(plan)
print("plan written:", len(plan.split("\n")) - 1, "lines")
for key, value in words.items():
    print(key, value[:110])
