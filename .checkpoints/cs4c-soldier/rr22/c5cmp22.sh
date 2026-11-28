#!/bin/sh
# rust-reviewer block 22: the prototype's drive (b) traces (markers removed) against the main session's C5 replays
# (.gate/c5-trace-fb-*.txt: S lines and T lines) for b5, b9, b12, before (b0) and after (b1, b2, b3) each addition.
D=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr22
G=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate
K=/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/rr22
: > "$K/c5cmp22.txt"
for tag in b0 b1 b2 b3; do for g in b5 b9 b12; do
  grep -v '^P ' "$D/trace-$tag-$g.txt" > "$D/tmp-c5.txt"
  n=$(diff "$G/c5-trace-fb-$g.txt" "$D/tmp-c5.txt" | grep -c '^[<>]')
  echo "$tag $g: lines $(wc -l < "$D/tmp-c5.txt") against C5's $(wc -l < "$G/c5-trace-fb-$g.txt"); differing lines (both sides) $n" >> "$K/c5cmp22.txt"
  diff "$G/c5-trace-fb-$g.txt" "$D/tmp-c5.txt" | head -8 >> "$K/c5cmp22.txt"
done; done
rm -f "$D/tmp-c5.txt"
cat "$K/c5cmp22.txt"
