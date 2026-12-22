#!/bin/bash
# The whole browser slot: the script on localhost (worktree, ES modules), then on Pages; each with its own limit. Stops only the server it started.
O=~/CC/Archipelago-CC-wt-new-loop-resets1/.cache/nlr/live
cd ~/CC/Archipelago-CC-wt-new-loop-resets1 || exit 1
ss -ltn | grep -q ":8147 " && { echo "port 8147 busy"; exit 1; }
python3 scripts/serve-nocache.py 8147 > $O/server.log 2>&1 & S=$!
sleep 2
timeout -k 5 300 node $O/livecheck.mjs $O local http://localhost:8147/frontend/ > $O/live-local.log 2>&1; rc=$?; echo "== local exit $rc"; cat $O/live-local.log
kill "$S"
[ "$rc" = 0 ] || { echo "== localhost did not pass: Pages NOT loaded"; exit 1; }
[ "${PAGES:-1}" = 1 ] || exit 0
GAP=90 timeout -k 5 420 node $O/livecheck.mjs $O pages https://peerinfinity.github.io/Archipelago-CC/ > $O/live-pages.log 2>&1; echo "== pages exit $?"; cat $O/live-pages.log
