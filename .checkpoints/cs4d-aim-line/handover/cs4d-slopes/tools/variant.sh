#!/bin/sh
# Scratch: one variant of the prototype's final form (extra switches given), its traces, and the eased tables it
# writes into a copy of today's movement_eased.rs. Usage: variant.sh <name> [VAR=1 ...]
N=/home/user/Shamble-Frontlines/.gate/cs4c-soldier/.gate/notes/cs4d-slopes
V="$1"; shift
"$N/tools/run23.sh" "$N/proto/$V" b5 "$@" || exit 1
"$N/tools/run23.sh" "$N/proto/$V" bg5 "$@" || exit 1
mkdir -p "$N/tables/$V"
cp /home/user/Shamble-Frontlines/.gate/cs4c-soldier/crates/sim/src/movement_eased.rs "$N/tables/$V/movement_eased.rs"
RUN="$N/proto/$V" MODULE="$N/tables/$V/movement_eased.rs" python3 -I -B "$N/tools/eased-tables-scratch.py"
for f in "$N/proto/$V"/trace-*.txt "$N/proto/$V/qtrace-b5-b21.txt" "$N/proto/$V/qtrace-b5-b6.txt"; do
  b=$(basename "$f")
  if cmp -s "$f" "$N/proto/base/$b"; then echo "same $b"; else echo "DIFF $b"; fi
done
