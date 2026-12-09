# Scratch: the digest tables of a movement_eased.rs, each with its line count from its first doc line (the
# "/// <group>: N printed cases" header) to its closing "];", and the sum: what new from-rest tables beside today's
# would add as lines.
import re, sys
lines = open(sys.argv[1]).read().split("\n")
total = 0
i = 0
while i < len(lines):
    m = re.match(r"^/// (b[0-9a-z]+[^:]*): ([0-9]+) printed cases", lines[i])
    if m:
        start = i
        j = i
        while not lines[j].startswith("];"):
            j += 1
        name = next((l for l in lines[start:j] if l.startswith("const ")), "?")
        n = j - start + 1
        total += n
        print(f"{start + 1}-{j + 1}: {n} lines  {name[:60]}")
        i = j
    i += 1
print("total", total)
