#!/bin/sh
# rust-reviewer block 21: proto21b's extra runs (the push-only repeat switch on b6 drive (b); the b21x cases, both drives).
D=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr21
K=/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/rr21
F="WALK_SWEEP=1 PULL_CLIP=1 HEADROOM_ON_OWN_TOP=1 FIX_LAND=1 RULES_NUMS=1 CORNER_FIX=1 CORNER_FIX_PUSH=1 EXIT_GROWN=1 PUSH_ALL=1 REST_ALWAYS=1 NEAR_CHECK=1 ROW17_NEW=1 REPEAT_BITS=1 PUSH_FINAL=1"
env $F EASE_FULL=1 "$D/proto21b" 3a b6 > "$D/out-xb-b6.txt" 2>/dev/null
env $F EASE_FULL=1 PUSH_ONE=1 "$D/proto21b" 3a b6 > "$D/out-xbp1-b6.txt" 2>/dev/null
env $F "$D/proto21b" 3a b21x > "$K/out-x21a.txt" 2>/dev/null
env $F EASE_FULL=1 "$D/proto21b" 3a b21x > "$K/out-x21b.txt" 2>/dev/null
if cmp -s "$D/out-fb-b6.txt" "$D/out-xb-b6.txt"; then echo "proto21b control: b6 drive (b) equal to fb"; else echo "proto21b control DIFFERS"; fi
diff "$D/out-fb-b6.txt" "$D/out-xbp1-b6.txt"
cp "$D/proto21b.rs" "$K/proto21b.rs.txt"
cp "$D/block21x.rs.txt" "$K/block21x.rs.txt"
cp "$D/x21.sh" "$K/x21.sh"
