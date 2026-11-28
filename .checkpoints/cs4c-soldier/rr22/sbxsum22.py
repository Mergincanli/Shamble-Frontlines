# rust-reviewer block 22: b21w outputs summarised per (crossing form, drive): runs cycling, periods, runs with ticks
# inside and the most, end feet range. Usage: python3 -I sbxsum22.py <out file>...
import re
import sys

for path in sys.argv[1:]:
    rows = {}
    for line in open(path):
        m = re.match(r"b21W floor-counted (\w+) (un-eased|eased from rest|eased from full speed) speed ([\d.]+) .*steps (\d+) unjumped falls (\d+) end x ([\d.]+) feet ([\d.]+) ticks inside (\d+) .*period (None|Some\((\d+)\))( CYCLE)?", line)
        if not m:
            continue
        k = (m.group(1), m.group(2))
        r = rows.setdefault(k, {"runs": 0, "cyc": 0, "per": {}, "ins_runs": 0, "ins_max": 0, "feet": []})
        r["runs"] += 1
        if m.group(11):
            r["cyc"] += 1
            p = (m.group(3), m.group(10))
            r["per"][p] = r["per"].get(p, 0) + 1
        ins = int(m.group(8))
        if ins > 0:
            r["ins_runs"] += 1
        r["ins_max"] = max(r["ins_max"], ins)
        r["feet"].append(float(m.group(7)))
    print(f"== {path.split('/')[-1]}")
    for k, r in rows.items():
        per = ", ".join(f"{sp}: period {p} x{n}" for (sp, p), n in sorted(r["per"].items()))
        print(f"  floor-counted {k[0]}, {k[1]}: {r['cyc']} of {r['runs']} cycle ({per or 'none'}); runs with ticks inside {r['ins_runs']} (most {r['ins_max']} of 150); end feet {min(r['feet']):.2f} to {max(r['feet']):.2f}")
