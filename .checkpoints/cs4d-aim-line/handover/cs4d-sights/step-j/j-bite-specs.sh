#!/usr/bin/env bash
# Step j's bites: the named browser specs of the SCRATCH tree .gate/j-tree in the container's Chromium, one worker, no
# retry. The scratch tree is never committed; its page is built into the folder named first (under .gate/).
#   bash .gate/notes/cs4d-sights/step-j/j-bite-specs.sh <dist folder under .gate> <spec paths or -g patterns...>
set -uo pipefail
cd /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/j-tree || exit 2
dist="/home/user/Shamble-Frontlines/.gate/cs4d-aim-line/.gate/$1"; shift
start=$(date +%s)
SHAMBLE_DIST="$dist" SHAMBLE_CHROMIUM=/opt/pw-browsers/chromium node /home/user/Shamble-Frontlines/.gate/cs4d-aim-line/node_modules/@playwright/test/cli.js test -c packages/e2e/playwright.config.ts --project=chromium --workers=1 --retries=0 --trace off --reporter=list "$@"
echo "BITE SPECS: exit $? in $(( $(date +%s) - start )) seconds (tree .gate/j-tree, dist $dist)"
