import subprocess,re
R='frontend/modules/playbackBot/loopModeRunner.js'; L='frontend/modules/loops/loopState.js'; T='frontend/modules/playbackBot/movedByPanel.test.js'
def run():
    o=subprocess.run(['npx','vitest','run','--maxWorkers=3',T],capture_output=True,text=True); o=re.sub(r'\x1b\[[0-9;]*m','',o.stdout+o.stderr)
    m=re.search(r'^ +Tests .*$',o,re.M); return (m.group(0).strip() if m else 'NO RESULT'), sorted(set(re.findall(r'^ FAIL .*?test.js > (.*)$',o,re.M)))[:3]


o=open(R).read(); t=o
for a,b in [("        if (this._timer) clearTimeout(this._timer);\n        this._timer = null;\n        const loopState = this._d.getLoopState?.();\n        if (wasActive)","        const loopState = this._d.getLoopState?.();\n        if (wasActive)"),("    _runLoop() {\n        if (!this._active) return;\n","    _runLoop() {\n")]:
    assert t.count(a)==1,a; t=t.replace(a,b)
open(R,'w').write(t)
try: print('loop after Stop, guards off',run())
finally: open(R,'w').write(o)
