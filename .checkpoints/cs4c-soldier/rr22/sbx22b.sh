#!/bin/sh
# rust-reviewer block 22, item 3: the closer port's three switches one at a time (drive a), so each change in the
# cycle counts has its cause.
D=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr22
K=/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/rr22
S="HEADROOM_ON_OWN_TOP=1 EXIT_GROWN=1 REPEAT3=1 PULL_KEEP=1 RULES_NUMS=1"
for sw in SBX_VREMOVE SBX_STEPFEET SBX_STAND; do
  env $S $sw=1 "$D/proto22" 3a b21w > "$K/out-sbx-only-$sw-b21w.txt" 2> /dev/null
done
python3 -I "$K/sbxsum22.py" "$K"/out-sbx-only-*-b21w.txt
