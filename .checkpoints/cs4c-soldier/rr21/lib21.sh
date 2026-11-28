#!/bin/sh
# rust-reviewer block 21: test 21's library half measured (rr21_library_half) on three streams, clean and with plants
# O5 and O1 (plants-4c2.py:353-356, :371-373). Outputs lib-<stream>-<plant>.txt in the kept notes folder.
B=/home/user/Shamble-Frontlines/.gate/cs4b-2/.gate/rr20/target/release/deps/sim-a753e7b7b317735e
K=/home/user/Shamble-Frontlines/.gate/cs4b-2/.checkpoints/cs4c-soldier/rr21
run() {
  tag=$1; shift
  env "$@" "$B" --exact collision::tests::rr21_library_half --nocapture --test-threads 1 2>&1 | grep -E '^(rr21|  |test )' > "$K/lib-$tag.txt"
}
for plant in clean O5 O1; do
  if [ "$plant" = clean ]; then P="RR21_NONE=1"; else P="RR21_$plant=1"; fi
  run "rr20-1to10-$plant" RR21_STREAM=rr20 "$P"
  run "wip-wipseeds-$plant" RR21_STREAM=wip "$P"
  run "wip-1to10-$plant" RR21_STREAM=wip RR21_SEEDS=1,2,3,4,5,6,7,8,9,10 "$P"
done
ls "$K"/lib-*.txt | wc -l
