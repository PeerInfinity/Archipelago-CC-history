#!/bin/bash
# The served files = main: every frontend source file of the slice, fetched from Pages one per 2 s, against main's bytes.
cd ~/CC/Archipelago-CC-wt-new-loop-resets1 || exit 1
M=${1:?main sha}; BASE=https://peerinfinity.github.io/Archipelago-CC/
git fetch -q origin
same=0; diff=0
for f in $(git diff --name-only $(git merge-base 0f1b76662c^1 b48f159d92) b48f159d92 -- frontend | grep -v '\.test\.js$' | grep -v '/tests/'); do
  u=${f#frontend/}; code=$(curl -s -o /tmp/claude-1000/s/663926277791/scratchpad/served -w '%{http_code}' "$BASE$u")
  if [ "$code" = 200 ] && git show "$M:$f" | cmp -s - /tmp/claude-1000/s/663926277791/scratchpad/served; then same=$((same+1)); echo "same  $u"; else diff=$((diff+1)); echo "DIFF  $u ($code)"; fi
  sleep 2
done
code=$(curl -s -o /tmp/claude-1000/s/663926277791/scratchpad/bundle.js -w '%{http_code}' "${BASE}dist/bundle.js"); echo "bundle $code, holds the retry cure: $(grep -ac '_freshLoopMana' /tmp/claude-1000/s/663926277791/scratchpad/bundle.js), the always-move: $(grep -ac 'always: *!0\|always:!0\|always: *true' /tmp/claude-1000/s/663926277791/scratchpad/bundle.js)"
echo "served = main: $same same, $diff different"
