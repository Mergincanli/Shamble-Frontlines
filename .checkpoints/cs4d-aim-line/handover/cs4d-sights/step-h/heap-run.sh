#!/usr/bin/env bash
# Runs the committed heap test (src/cast/line-heap.test.mjs) of the tree whose root is the first argument, with
# the main worktree's own vitest, printing the test's readings. Writes no file. A second argument is how many
# runs (1 when left out); each run prints its exit code.
#   bash .gate/notes/cs4d-sights/step-h/heap-run.sh /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/g-tree
set -uo pipefail
cd "$1/packages/client" || exit 2
runs="${2:-1}"
for run in $(seq 1 "$runs"); do
  node /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/node_modules/vitest/vitest.mjs run --silent=false src/cast/line-heap.test.mjs
  echo "RUN $run OF $runs: exit $?"
done
