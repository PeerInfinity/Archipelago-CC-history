// RECORDINGS-EXIT-STEP-1 live check: a maze recorded by real keys, played back (normal, Instant), stopped by a key, and left by the maze's own walk on Record.
// One page load, a new loop before each case. Uses only what a bundled site exposes (window.centralRegistry, window.eventBus, window.mazeRoom).
// The world file is changed on its way into the page: mana in every maze, loop costs, the second room without its doors and items. The app is the site's own.
// usage, from the root of a checkout: node livecheck.mjs <out dir> <label> <frontend base url> [extra query]
// exit 0: all as expected; 1: something is not; 2: NOT MEASURED (the page did not boot, or a request was refused)
const { chromium } = await import(`${process.cwd()}/node_modules/playwright/index.mjs`);
const { takeBoxLockOrExit } = await import(`${process.cwd()}/scripts/procgen/boxLock.js`);
await takeBoxLockOrExit({ name: 'recordings-exit-step1 live check', kind: 'browser' });
const [out, label, base, extra = ''] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const RULES = './presets/procgen_maze/AP_3/AP_3_rules.json';
const [HERE, NEXT, END] = ['region_2_2', 'region_2_3', 'region_2_4'];
const EAST = 'region_3_2';
const KEY = { U: 'ArrowUp', D: 'ArrowDown', L: 'ArrowLeft', R: 'ArrowRight' };
const LINE = `The recording of ${HERE} stopped before the exit. Play the rest by hand; the next loop plays the recording again.`;
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
let [wrong, limited, measured, shots] = [0, 0, 0, 0];
const say = (ok, what, data) => { if (!ok) wrong += 1; console.log(ok ? 'OK  ' : 'BAD ', what, JSON.stringify(data)); };

function helpers() {
  const w = window;
  w.G = (m, f, ...a) => w.centralRegistry.getPublicFunction(m, f)?.(...a);
  w.L = () => w.G('loops', 'getLoopState');
  w.panel = (id) => w.eventBus.publish('ui:activatePanel', { panelId: id }, 'tests');
  w.LOG = []; w.T0 = performance.now();
  w.eventBus.subscribe('gameState:regionChanged', (d) => { if (!d.resync) w.LOG.push(`${((performance.now() - w.T0) / 1000).toFixed(1)}s ${d.oldRegion}>${d.newRegion}`); }, 'tests');
  document.addEventListener('click', (e) => { if (e.target.closest('button, input')) w.LOG.push(`click trusted ${e.isTrusted} "${(e.target.textContent || e.target.className).trim().slice(0, 24)}"`); }, true);
  w.see = (room) => { const m = w.mazeRoom.panel; const S = w.L(); const text = (s) => { const el = document.querySelector(s); return el && el.style.display !== 'none' ? el.textContent.replace(/\s+/g, ' ').trim() : ''; };
    const saved = Object.entries(JSON.parse(localStorage.getItem('loops:savedQueues:v1') ?? '{}')).filter(([k]) => k.endsWith(`|maze|${room}`)).flatMap(([, v]) => v).map((q) => `${q.actions.reduce((n, a) => n + (a.loops ?? 1), 0)} steps, out by ${q.departureExitId}`);
    return { player: w.G('gameState', 'getCurrentRegion'), panel: m.currentRegionId, at: `${m.state?.player_pos.x},${m.state?.player_pos.y}`, live: S.livePlayRegion(), entry: `${S.currentActionIndex}/${S.getActionQueue().length}`, untilReset: S._queuePausedUntilReset,
      mode: S.getBlockMode(room, 1), saved, green: text('#loop-state-banner'), stopped: text('#loop-playback-stopped'), maze: m.message ?? '' }; };
}
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1700, height: 1000 } })).newPage();
p.on('response', (r) => { if (r.status() === 429) { limited += 1; console.log('     429', r.url()); } });
p.on('pageerror', (e) => { console.log('PAGEERROR', e.message); wrong += 1; });
const see = () => p.evaluate((r) => window.see(r), HERE);
const shot = async (n) => { shots += 1; await p.screenshot({ path: `${out}/live-${label}-${shots}-${n}.png` }); };
const show = async (id) => { await p.evaluate((x) => window.panel(x), id); await wait(350); };
const until = (r, ms = 15000) => p.waitForFunction((x) => window.see(x).player === x, r, { timeout: ms }).then(() => true, () => false);

async function boot() {
  await p.route('**/procgen_maze/AP_3/AP_3_rules.json*', async (route) => {
    const res = await route.fetch(); console.log('     world file', res.status());
    if (res.status() !== 200) { await route.fulfill({ response: res }); return; }
    const w = await res.json();
    for (const r of Object.values(w.preset_sidecars['1'])) r.playable_payload.manaEnabled = true;
    Object.assign(w.preset_sidecars['1'][NEXT].playable_payload, { obstacles: [], items: [] });
    w.regions['1'][NEXT].exits.find((e) => e.name === 'exit_0').access_rule = { rule: 'True_' };
    w.loop_costs = { 1: { version: '1.0', generatedFrom: 'livecheck', regions: Object.fromEntries(Object.keys(w.regions['1']).map((r) => [r, { moveCost: r === 'Menu' ? 0 : 5, xpEffect: 'cost' }])), locations: {}, defaultRegionCost: 5, defaultLocationCost: 5 } };
    await route.fulfill({ json: w });
  });
  await p.goto(`${base}?rules=${encodeURIComponent(RULES)}${extra}`, { timeout: 45000 });
  await p.waitForFunction(() => { try { window.eventBus.publish('ui:activatePanel', { panelId: 'mazeRoomPanel' }, 'tests'); const x = window.mazeRoom?.panel; return !!(x?.world && x.state && x.externalInventory !== null) && window.centralRegistry.getPublicFunction('gameState', 'getCurrentRegion')() === x.currentRegionId; } catch { return false; } }, null, { timeout: 60000, polling: 300 });
  await wait(3000);
  await p.evaluate(helpers);
  await p.evaluate(() => { window.panel('loopsPanel'); if (!window.G('loops', 'isLoopModeActive')) window.eventBus.publish('loops:setLoopMode', { action: 'enable', activatePanel: false }, 'tests'); });
  await wait(1500);
  if (await p.locator('#loop-ui-accept-defaults').isVisible().catch(() => false)) { await p.click('#loop-ui-accept-defaults'); await wait(1000); }
  const s = await p.evaluate(([h, n]) => { window.L().setAutoRestartQueue(false); window.G('discovery', 'revealExits', h, ['exit_0', 'exit_2', 'exit_3']); window.G('discovery', 'revealExits', n, ['exit_0']);
    return { loop: window.G('loops', 'isLoopModeActive'), stamp: [...document.querySelectorAll('[class*="build"], [id*="build"]')].map((e) => e.textContent.trim()).find((t) => /[0-9a-f]{7}/.test(t))?.slice(0, 80) ?? null, ...window.see(h) }; }, [HERE, NEXT]);
  say(s.loop === true && s.player === HERE, 'Loop mode is on', s);
}
/** A new loop: the queue laid, and, with a mode, that radio clicked. */
async function lay(mode, path = [[NEXT, 'exit_2', HERE], [END, 'exit_0', NEXT]]) {
  await p.evaluate(() => { window.L().clearQueue(); window.LOG.length = 0; window.T0 = performance.now(); });
  await p.waitForFunction((h) => { const s = window.see(h); return s.player === h && s.panel === h && s.at === '4,3'; }, HERE, { timeout: 15000 });
  await p.evaluate((steps) => { for (const s of steps) window.G('gameState', 'updatePath', ...s); }, path);
  await show('loopsPanel');
  if (mode) await p.locator(`input.block-mode-radio[value=${mode}]`).first().click({ timeout: 8000 });
}
const start = async () => { await show('loopsPanel'); await p.locator('#loop-ui-toggle-pause').click({ timeout: 8000 }); };
const waits = () => p.waitForFunction((h) => window.L().livePlayRegion() === h, HERE, { timeout: 15000 });
async function press(keys) { await show('mazeRoomPanel'); await p.evaluate(() => window.mazeRoom.panel.rootElement.focus()); for (const k of keys) { await p.keyboard.press(KEY[k]); await wait(70); } }
const WHOLE = '5 steps, out by exit_2';

const CASES = [
  ['recorded by keys', async () => {
    await lay('record'); await start(); await waits(); await wait(300); const a = await see(); await shot('recording');
    say(a.green.startsWith(`Recording ${HERE} — play it by hand; exit to ${NEXT} to resume the queue`), 'the green line says Recording', a.green);
    await press('RDDLL'); await until(NEXT, 4000); const r = await see();
    say(r.player === NEXT && r.saved.join() === WHOLE && r.mode === 'playback', 'saved with the step onto the exit, on Playback', r);
  }],
  ['played back', async () => {
    await lay(); await start(); await p.waitForFunction(() => !!window.mazeRoom.panel._replayDriver, null, { timeout: 8000, polling: 10 }); const mid = await see();
    say(mid.green === '', 'no green line while it plays', mid);
    await until(NEXT); await wait(500); await show('loopsPanel'); const r = await see(); await shot('played');
    say(r.player === NEXT && r.mode === 'playback' && r.stopped === '' && r.live === NEXT && !/Replay stopped/.test(r.maze), 'the last step left, the queue goes on', r);
  }],
  ['played back, Instant', async () => {
    await lay(); await p.locator('input.block-instant-checkbox').first().click({ timeout: 8000 }); await start(); await until(NEXT); await wait(500); await show('loopsPanel'); const r = await see(); await shot('instant');
    say(r.player === NEXT && r.mode === 'playback' && r.stopped === '' && r.live === NEXT && !/Replay stopped/.test(r.maze), 'the last step left, the queue goes on', r);
    say(await p.evaluate((h) => window.L().getBlockInstant(h, 1), HERE) === true, 'it was Instant', await p.evaluate(() => window.LOG.join(' | ')));
  }],
  ['stopped by a key, Start, Record next time, the rest by hand', async () => {
    await lay(); await p.locator('input.block-instant-checkbox').first().click({ timeout: 8000 }); await start(); await p.waitForFunction(() => !!window.mazeRoom.panel._replayDriver, null, { timeout: 8000, polling: 10 });
    await p.evaluate(() => window.mazeRoom.panel.rootElement.focus()); await p.keyboard.press('ArrowRight'); await wait(400); await show('loopsPanel'); const a = await see(); await shot('stopped');
    say(a.player === HERE && a.stopped.startsWith(LINE) && a.stopped.endsWith('Record next time') && a.mode === 'playback' && a.green.startsWith('Manual region'), 'the line with the button, the Manual line, still on Playback', a);
    await start(); await wait(800); const c = await see();
    say(c.at === a.at && c.player === HERE && c.live === HERE && c.mode === 'playback', 'Start changes nothing', c);
    await p.locator('#loop-playback-stopped button').click({ timeout: 8000 }); await wait(300); const d = await see();
    say(d.mode === 'record' && d.stopped === '', 'Record next time: on Record, the line is gone', d);
    const [x, y] = d.at.split(',').map(Number); const rest = `${'D'.repeat(Math.max(0, 3 - y))}${'R'.repeat(Math.max(0, 5 - x))}DDLL`.slice(0); console.log('     from', d.at, 'keys', rest);
    await press(rest); await until(NEXT, 4000); const r = await see();
    say(r.player === NEXT && r.mode === 'record' && r.saved.join() === WHOLE, 'out by hand; this visit is not recorded, the next one will be', r);
  }],
  ['on Record, left by the maze itself (Explore, then the play button), no key', async () => {
    await lay('record', [[EAST, 'exit_0', HERE]]); // the walker picks its exit itself, and it picks this one; another exit than the queue's would save nothing, by hand too
    await start(); await waits(); await show('mazeRoomPanel');
    const explore = p.locator('.maze-room-explore-btn');
    if (!await explore.isVisible()) { await p.getByText('Play this room').filter({ visible: true }).first().click(); await wait(400); }
    await explore.click({ timeout: 8000 }); await wait(2500); const a = await see(); await shot('explore'); console.log('     after Explore', JSON.stringify(a));
    if (a.player === HERE) { await p.locator('.maze-room-play button').filter({ hasText: /^▶$/ }).first().click({ timeout: 8000 }); await p.waitForFunction((h) => window.see(h).player !== h, HERE, { timeout: 20000 }); }
    await p.locator('.maze-room-play button').filter({ hasText: /^⏹$/ }).first().click({ timeout: 2000 }).catch(() => {});
    await wait(500); await show('loopsPanel'); const r = await see(); await shot('left-by-walk');
    say(r.player === EAST && r.saved.length === 1 && r.saved[0].endsWith('out by exit_0') && r.mode === 'playback', 'saved like one by hand (in place of the older recording of this block), on Playback', r);
    await p.evaluate(() => window.L().clearQueue()); await until(HERE); await show('mazeRoomPanel'); await wait(500);
    const labels = await p.locator('.maze-room-queue-replay').allInnerTexts(); 
    if (labels.length) await p.locator('.maze-room-queue-replay').first().scrollIntoViewIfNeeded();
    await shot('saved-best-paths'); say(labels.length === 1 && /exit: exit_0\s+\(cost 0\.0, \d+ actions\)/.test(labels[0]), 'the label under Saved best paths', labels);
  }],
];
let booted = false;
try { await boot(); booted = true; } catch (e) { console.log(`NOT MEASURED: the page did not boot. ${e.message}`); await shot('noboot').catch(() => {}); }
for (const [what, run] of booted ? CASES : []) {
  console.log(`\n## ${what}`);
  try { await run(); measured += 1; } catch (e) { say(false, `${what} stopped`, e.message.slice(0, 600)); await shot('ERR').catch(() => {}); }
  console.log('     ', await p.evaluate(() => window.LOG.join(' | ')).catch(() => ''));
}
await b.close();
console.log(`\n${measured} of ${CASES.length} cases measured, ${wrong} not as expected, ${limited} requests refused (429)`);
process.exitCode = wrong ? 1 : measured < CASES.length || limited ? 2 : 0;
console.log(['ALL AS EXPECTED', 'NOT AS EXPECTED', 'NOT MEASURED'][process.exitCode]);
