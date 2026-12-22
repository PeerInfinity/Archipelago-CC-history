import subprocess,re
L='frontend/modules/loops/loopState.js';X='frontend/modules/loops/loopModeExemptions.js';G='frontend/modules/gameState/index.js'
drain="          this._takeRecording(modeBlock.region);\n"
guard="if (!block || !isPanelMove(data) || this._captureShapeForRegion(block.region) !== 'fine') return false;"
pub="?.recordingNotSavedWhy,\n    });\n    return true;"
fin="if (recordingBlock && !this._dropRecordingLeftByPanel(recordingBlock, data)) {"
U='frontend/modules/mazeRoom/mazeRoomUI.js'
cl="if (this._visitRecording === visit) this._finalizeVisitOnExit"
M={
'F1: next visit closed again':[(U,cl,'this._finalizeVisitOnExit')],
'F1: the region compared':[(U,cl,'if (this._visitRecording?.regionName === visit?.regionName) this._finalizeVisitOnExit')],
'F1: the shared crossing closes the visit':[(U,"        this.currentRegionId = crossing.targetRegion;\n        this.apis","        this.currentRegionId = crossing.targetRegion;\n        this._finalizeVisitOnExit(null);\n        this.apis")],
'F3: cursor behind an empty queue':[(U,'if (this._mazeQueue && this._mazeQueue.cursor < this._mazeQueue.length) this._mazeQueue.advance();','this._mazeQueue?.advance();')],
"JtA's line is the maze's":[('frontend/modules/jtaSubstrateWrapper/jtaSubstrateWrapperLibrary.js','you left by a panel, not inside the game','you left without walking through its door')],

'leftover accepted at the park (untagged way out)':[(L,drain,'')],
'leftover accepted everywhere (no cure)':[(L,drain,''),(L,fin,"if (recordingBlock) {")],
'only the room name compared':[(L,drain,''),(L,fin,"if (recordingBlock) {"),(L,"    const rec = substrateRegistry?.get?.(substrate)?.takeLastRecording?.();\n    if (!rec) return null;","    const rec = substrateRegistry?.get?.(substrate)?.takeLastRecording?.();\n    if (!rec || (rec.regionName && rec.regionName !== region)) return null;")],
"the door's own recording refused / told on a door":[(L,"!isPanelMove(data) || ","")],
'told only, on a door without a recording':[(L,"      const rec = this._persistRecordingForBlock(region, instance);\n","      const rec = this._persistRecordingForBlock(region, instance);\n      if (!rec) this.eventBus?.publish?.('loops:recordingNotSaved', { region, instance });\n")],
'block sent to Playback':[(L,pub,pub.replace("    return true;","    this._autoSwitchAfterRecord(block.region, block.instance);\n    return true;"))],
'saved recording overwritten':[(L,pub,pub.replace("    return true;","    saveQueue(this._rulesHash(), { regionName: block.region, substrate: 'maze', arrivalExitId: this._recordingTagForBlock(block.region, block.instance).arrivalKey, ordinal: 1, actions: [], departureExitId: null });\n    return true;"))],
'annotations kept':[(L,"    this._recordingBlock = block;\n    this._discardActiveRecording();\n","    this._takeRecording(block.region);\n")],
'any source is a panel':[(X,"    return LIST_PANEL_SOURCES.has(source)\n","    return true || LIST_PANEL_SOURCES.has(source)\n")],
'any substrate, own recorder or not':[(L," || this._captureShapeForRegion(block.region) !== 'fine'","")],
'source not passed on':[(G,"                ...(data.source ? { source: data.source } : {}),\n","")],
'not told on another exit':[(L,"    this._dropRecordingLeftByPanel(this._recordingBlock, data);\n","")],
}
for n,eds in M.items():
    old={}
    for f,a,b in eds:
        s=open(f).read(); old.setdefault(f,s); assert s.count(a)==1,(n,a,s.count(a)); open(f,'w').write(s.replace(a,b))
    try: o=subprocess.run(['npx','vitest','run','--maxWorkers=3','frontend/modules/loops/recordLeftByPanel.test.js','frontend/modules/mazeRoom/mazeCrossGate.test.js'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True).stdout
    finally:
        for f,s in old.items(): open(f,'w').write(s)
    o=re.sub(r'\x1b\[[0-9;]*m','',o)
    f=sorted(set(re.findall(r'FAIL  \S+ > (.*)',o))); t=re.search(r'Tests .*',o); print(f'## {n}: {len(f)} red |', t and t.group(0)); [print('   ',x[:130]) for x in f[:3]]
