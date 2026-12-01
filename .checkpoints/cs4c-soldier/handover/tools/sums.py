"""Writes the hand-over folder's SHA256SUMS: every file of the folder but SHA256SUMS itself, by its path from the
folder, sorted, in the form `sha256sum -c` reads. Run it again after any file of the folder changes:

    python3 -I sums.py        (then, from the hand-over folder: sha256sum -c SHA256SUMS)
"""
import hashlib
import os

FOLDER = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + "/"
rows = []
for base, dirs, names in os.walk(FOLDER):
    dirs.sort()
    for name in sorted(names):
        path = os.path.join(base, name)
        rel = os.path.relpath(path, FOLDER).replace(os.sep, "/")
        if rel != "SHA256SUMS":
            rows.append((rel, hashlib.sha256(open(path, "rb").read()).hexdigest()))
rows.sort()
with open(FOLDER + "SHA256SUMS", "w", encoding="utf-8") as out:
    for rel, digest in rows:
        out.write(f"{digest}  {rel}\n")
print(len(rows), "files listed in", FOLDER + "SHA256SUMS")
