#!/bin/sh
# rust-reviewer block 22: rerun every tag with the final proto22 (the source as saved), check every output, trace,
# qtrace and counter file equal to the run before, then the control, the diffs, the C5 comparison and the corner runs.
D=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr22
K=/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/rr22
mkdir -p "$D/prev"
cp "$D"/out-*.txt "$D"/trace-*.txt "$D"/qtrace-*.txt "$D"/cnt-*.txt "$D/prev/"
cp "$K/corner22.txt" "$D/prev/corner22.txt"
sh "$K/run22.sh"
n=0
for f in "$D"/prev/out-*.txt "$D"/prev/trace-*.txt "$D"/prev/qtrace-*.txt "$D"/prev/cnt-*.txt; do
  b=$(basename "$f")
  if ! cmp -s "$f" "$D/$b"; then echo "CHANGED $b"; n=$((n + 1)); fi
done
echo "files changed by the rerun: $n"
sh "$K/control22.sh" | grep -v "equal, trace (markers removed) equal"
sh "$K/diffs22.sh"
sh "$K/c5cmp22.sh" > /dev/null
sh "$K/stall22.sh" > /dev/null
if cmp -s "$D/prev/corner22.txt" "$K/corner22.txt"; then echo "corner22 equal"; else echo "corner22 CHANGED"; fi
cp "$D/proto22.rs" "$K/proto22.rs.txt"
sha256sum "$D"/trace-*.txt "$D"/qtrace-*.txt | sed -e "s|$D/||" > "$K/sha256-traces22.txt"
echo rerun-done
