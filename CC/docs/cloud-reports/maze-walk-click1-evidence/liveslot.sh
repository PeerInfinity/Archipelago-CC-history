#!/bin/bash
# After landing: served files, then the script on localhost (bundled, this worktree), then on Pages only if localhost passed. usage: liveslot.sh <main sha>
W=~/CC/Archipelago-CC-wt-maze-walk-click1; O=~/CC/Archipelago-CC/.cache/maze-walk-click1; cd "$W" || exit 1
"$O/served.sh" "${1:?main sha}" > "$O/served.log" || { cat "$O/served.log"; echo "== Pages does not serve main yet: stopped"; exit 1; }; cat "$O/served.log"
ss -ltn | grep -q ":8152 " && { echo "port 8152 busy"; exit 1; }
python3 scripts/serve-nocache.py 8152 > "$O/server.log" 2>&1 & S=$!
sleep 1; timeout -k 5 200 node "$O/livecheck.mjs" "$O" local http://localhost:8152/frontend/ '&bundled=true' > "$O/live-local.log" 2>&1; rc=$?; kill "$S"; echo "== localhost exit $rc"; cat "$O/live-local.log"
[ "$rc" = 0 ] || { echo "== localhost did not pass: Pages NOT loaded"; exit 1; }
timeout -k 5 200 node "$O/livecheck.mjs" "$O" pages https://peerinfinity.github.io/Archipelago-CC/ > "$O/live-pages.log" 2>&1; echo "== pages exit $?"; cat "$O/live-pages.log"
