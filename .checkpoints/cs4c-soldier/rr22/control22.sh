#!/bin/sh
# rust-reviewer block 22: the control. a0 / b0 (every new switch off) against rr21's fa / fb: outputs byte for byte,
# traces with the P markers removed byte for byte; the marker count equals the output's line count, and the markers
# number 1..n in order.
D=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr22
O=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr21
for t in a b; do for g in b5 b6 b9 b12 b20 b21 b21w; do
  if cmp -s "$O/out-f$t-$g.txt" "$D/out-${t}0-$g.txt"; then o=equal; else o=DIFFERS; fi
  grep -v '^P ' "$D/trace-${t}0-$g.txt" > "$D/tmp-trace.txt"
  if cmp -s "$O/trace-f$t-$g.txt" "$D/tmp-trace.txt"; then tr=equal; else tr=DIFFERS; fi
  echo "control drive $t $g: output $o, trace (markers removed) $tr"
done; done
rm -f "$D/tmp-trace.txt"
for f in "$D"/out-*.txt; do
  b=$(basename "$f" .txt); tag=${b#out-}
  n=$(wc -l < "$f"); m=$(grep -c '^P ' "$D/trace-$tag.txt")
  ok=$(grep '^P ' "$D/trace-$tag.txt" | awk '{ if ($3 != NR) bad = 1 } END { print bad ? "OUT OF ORDER" : "in order" }')
  if [ "$n" != "$m" ]; then echo "markers $tag: lines $n markers $m MISMATCH"; fi
  if [ "$ok" != "in order" ]; then echo "markers $tag: $ok"; fi
done
echo control-checked
