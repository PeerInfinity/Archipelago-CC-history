import subprocess,re
R='frontend/modules/playbackBot/loopModeRunner.js'; L='frontend/modules/loops/loopState.js'; T='frontend/modules/playbackBot/movedByPanel.test.js'
def run():
    o=subprocess.run(['npx','vitest','run','--maxWorkers=3',T],capture_output=True,text=True); o=re.sub(r'\x1b\[[0-9;]*m','',o.stdout+o.stderr)
    m=re.search(r'^ +Tests .*$',o,re.M); return (m.group(0).strip() if m else 'NO RESULT'), sorted(set(re.findall(r'^ FAIL .*?test.js > (.*)$',o,re.M)))[:3]
print('clean',run(),flush=True)
M=[('no pause listener',R,"        this._unsubs.push(d.subscribe('loopState:queuePausedUntilReset', onQueuePaused));\n",""),
('two loops per move',R,"            if (seen.clicked && seen.clicked === seen.paused) leftPlan(seen.clicked);","            if (seen.clicked && seen.clicked === seen.paused) { const to = seen.clicked; leftPlan(to); setTimeout(() => this._runLoop(), 5); }"),
('loop after Stop',R,"            if (!this._active) return;\n            if (this._once) {","            if (this._once) {"),
('wanted treated as wrong',R,"            if (planned.has(to)) note({ clicked: isPanelMove(data) ? to : null });","            if (planned.has(to)) { if (isPanelMove(data)) leftPlan(to); }"),
('every pause',R,"note({ clicked: isPanelMove(data) ? to : null })","note({ clicked: to })"),
('stale kept',R,"            else queueMicrotask(() => { seen = {}; });\n",""),
('notStarted renamed',L,"this._isPlayingRoom(region) ? 'playingRoom' : 'notStarted'","'playingRoom'"),
('wall ignored',L,"getPlaybackController?.()?.isReplaying?.() ?? true","getPlaybackController?.() ? true : true"),
]
for n,p,a,b in M:
    s=open(p).read(); assert s.count(a)==1,(n,s.count(a))
    open(p,'w').write(s.replace(a,b))
    try: print(n,run(),flush=True)
    finally: open(p,'w').write(s)
