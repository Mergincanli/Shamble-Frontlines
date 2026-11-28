#!/bin/sh
# rust-reviewer block 22, item 4: the per-group lists for both drives of the new final form.
D=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr22
K=/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/rr22
python3 -I "$K/item4.py" "$D" a3 > "$K/item4-a3.txt"
python3 -I "$K/item4.py" "$D" b3 > "$K/item4-b3.txt"
cp "$D"/out-a3-*.txt "$D"/out-b3-*.txt "$D"/cnt-a3-*.txt "$D"/cnt-b3-*.txt "$K/"
grep -c UNCLASSIFIED "$K/item4-a3.txt" "$K/item4-b3.txt"
