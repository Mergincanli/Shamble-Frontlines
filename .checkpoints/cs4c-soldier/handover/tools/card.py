"""Writes the handoff card from its draft, with his words copied from his saved messages, never typed.

    python3 -I card.py "<YYYY-MM-DD HH:MM>" "<the count's text>" "<the last pushed commit's full id>" [--wrap]

Reads card-draft.md beside this file and writes .checkpoints/cs4c-soldier.md at the worktree's root. Each placeholder
of the draft must stand exactly once: {NOW}, {COUNT}, {HEAD}, and his five quotes {Q2}, {Q3}, {Q4}, {Q6}, {A3}.
A draft entry is one long line; the card is wrapped at 120 columns and refused above 60 lines. With --wrap nothing
is written: it shows, per entry of more than one line, its lines and its last line's length, and the total.
Builder V6's tool, made to run from git at the seat move of 2026-12-01 (before it, it read scratch copies).
"""
import os
import sys
import textwrap

HERE = os.path.dirname(os.path.abspath(__file__)) + "/"
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(HERE[:-1])))) + "/"
HIS = ROOT + ".checkpoints/cs4c-soldier/handover/his-words/"
words = open(HIS + "mustafa-2026-11-29-walk-results.md", encoding="utf-8").read()


def between(start, end):
    a = words.index(start) + len(start)
    b = words.index(end, a)
    return words[a:b]


q2 = between("2. AIM CLOSE TO THE BODY: ", "\n")
q3 = between("3. THE EARLY LOOK: ", ' "I\'ll compare')
q4 = between("MOVE-RULES row 9: ", " Keep the limit")
q6 = between("6. VISION, for 4d's plan: ", "\n")
for q in (q2, q3, q4, q6):
    assert q.startswith('"') and q.endswith('"'), q
answers = open(HIS + "mustafa-2026-11-29-six-answers.md", encoding="utf-8").read().split("\n---\n", 1)[1]
item3 = [line for line in answers.split("\n") if line.startswith("3. AIM-LINE-NOW:")]
assert len(item3) == 1
a3 = '"' + item3[0][item3[0].index("For 4d's plan, ") :] + '"'
assert a3.endswith('that can."'), a3

now, count, head = sys.argv[1], sys.argv[2], sys.argv[3]
assert len(head) == 40 and all(sign in "0123456789abcdef" for sign in head), head
card = open(HERE + "card-draft.md", encoding="utf-8").read()
for key, value in (("{NOW}", now), ("{COUNT}", count), ("{HEAD}", head), ("{Q2}", q2), ("{Q3}", q3), ("{Q4}", q4), ("{Q6}", q6), ("{A3}", a3)):
    assert card.count(key) == 1, key
    card = card.replace(key, value)
assert "{" not in card, [line for line in card.split("\n") if "{" in line]


def wrapped(line):
    return textwrap.wrap(line, 120, subsequent_indent="  ", break_long_words=False, break_on_hyphens=False) or [""]


if "--wrap" in sys.argv[4:]:
    total = 0
    for n, line in enumerate(card.split("\n")):
        parts = wrapped(line)
        total += len(parts)
        if len(parts) > 1:
            print(n + 1, len(parts), len(parts[-1]), line[:50])
    print("total", total - 1)
    sys.exit(0)
card = "\n".join("\n".join(wrapped(line)) for line in card.split("\n"))
lines = card.split("\n")
assert card.endswith("\n") and len(lines) - 1 <= 60, len(lines) - 1
long = [(n + 1, len(line)) for n, line in enumerate(lines) if len(line) > 120]
assert not long, long
open(ROOT + ".checkpoints/cs4c-soldier.md", "w", encoding="utf-8").write(card)
print("card written:", len(lines) - 1, "lines")
