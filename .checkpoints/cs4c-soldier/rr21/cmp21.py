# rust-reviewer block 21: compares two proto outputs line by line with the final-bits digests set aside; for the push
# lines, compares one rule's lines of the new file (default sweep2w, the final form) against one rule of the old
# (default push-out). Usage: python3 -I cmp21.py <old> <new> [old-rule] [new-rule]
import re, sys
old = open(sys.argv[1]).read().splitlines()
new = open(sys.argv[2]).read().splitlines()
orule = sys.argv[3] if len(sys.argv) > 3 else "push-out"
nrule = sys.argv[4] if len(sys.argv) > 4 else "sweep2w"
dig = re.compile(r" \| final-bits digest [0-9a-f]+")
def key_push(l):
    m = re.match(r"push (.*) \[([a-z0-9-]+)\]: (.*)$", l)
    return (m.group(1), m.group(2), dig.sub("", m.group(3))) if m else None
def plain(lines):
    return [dig.sub("", l) for l in lines if not l.startswith("push ") and not l.startswith("land17 ") and "row 17 restated" not in l]
po = {k[0]: k[2] for k in map(key_push, old) if k and k[1] == orule}
pn = {k[0]: k[2] for k in map(key_push, new) if k and k[1] == nrule}
a, b = plain(old), plain(new)
nd = 0
for i, (x, y) in enumerate(zip(a, b)):
    if x != y:
        nd += 1; print(f"line {i}: OLD {x}\n         NEW {y}")
if len(a) != len(b): print(f"line counts differ: {len(a)} against {len(b)}")
print(f"non-push lines compared {min(len(a), len(b))}, differing {nd}")
pd = 0
for name in po:
    if name not in pn: print(f"push {name}: no [{nrule}] line"); continue
    if po[name] != pn[name]:
        pd += 1; print(f"push {name}: OLD [{orule}] {po[name]}\n   NEW [{nrule}] {pn[name]}")
print(f"push cases compared {len(po)}, differing {pd} ([{orule}] of the old against [{nrule}] of the new, digests aside)")
