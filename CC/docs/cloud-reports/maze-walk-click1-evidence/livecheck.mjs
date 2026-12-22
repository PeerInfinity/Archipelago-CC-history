// MAZE-WALK-CLICK-1 live check: real mouse clicks on exits while the Loops queue walks a maze. One page load, five cases, a new loop before each.
// Uses only what a bundled site exposes (window.centralRegistry, window.eventBus, window.mazeRoom).
// The world file is changed on its way into the page: mana in every maze, loop costs, and the second room without its two doors. The app is the site's own.
// usage: node livecheck.mjs <out dir> <label> <frontend base url> [extra query]
// exit 0: all as expected; 1: something is not; 2: NOT MEASURED (the page did not boot, or a request was refused)
const { chromium } = await import(`${process.cwd()}/node_modules/playwright/index.mjs`); // run from the root of a checkout
const { takeBoxLockOrExit } = await import(`${process.cwd()}/scripts/procgen/boxLock.js`); // run from the root of a checkout
takeBoxLockOrExit({ name: 'maze-walk-click1 live check', kind: 'browser' });
const [out, label, base, extra = ''] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const RULES = './presets/procgen_maze/AP_3/AP_3_rules.json';
const [HERE, WANTED, OTHER, END] = ['region_2_2', 'region_2_3', 'region_1_2', 'region_2_4'];
const CASES = [['no click', null, null], ['the wanted exit', 'exit_2', 'regions'], ['another exit', 'exit_3', 'regions'], ['the wanted exit', 'exit_2', 'exits'], ['another exit', 'exit_3', 'exits']];
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
let wrong = 0; let limited = 0; let measured = 0;
const say = (ok, what, data) => { if (!ok) wrong += 1; console.log(ok ? 'OK  ' : 'BAD ', what, JSON.stringify(data)); };

function helpers() {
  const w = window;
  w.G = (m, f, ...a) => w.centralRegistry.getPublicFunction(m, f)?.(...a);
  w.L = () => w.G('loops', 'getLoopState');
  w.panel = (id) => w.eventBus.publish('ui:activatePanel', { panelId: id }, 'tests');
  w.T0 = performance.now(); w.LOG = [];
  w.note = (s) => w.LOG.push(`${((performance.now() - w.T0) / 1000).toFixed(1)}s ${s}`);
  const on = (e, f) => w.eventBus.subscribe(e, f, 'tests');
  on('gameState:regionChanged', (d) => { if (!d.resync) w.note(`region ${d.oldRegion}>${d.newRegion}`); });
  on('loops:substrateActionBegan', (d) => w.note(`handed over ${d.action.sourceRegion}>${d.action.destinationRegion}`));
  on('loops:substrateActionCompleted', (d) => w.note(`maze answers ${d.completed}`));
  on('loopState:queuePausedUntilReset', (d) => w.note(`paused until the next loop (${d.reason})`));
  on('loops:clickIgnored', (d) => w.note(`click refused (${d.reason})`));
  w.see = () => { const S = w.L(); const m = w.mazeRoom.panel; return { player: w.G('gameState', 'getCurrentRegion'), panel: m.currentRegionId, at: `${m.state?.player_pos.x},${m.state?.player_pos.y}`, queue: S.getProcessingState(),
    entry: `${S.currentActionIndex}/${S.getActionQueue().length}`, untilReset: S._queuePausedUntilReset, handed: !!S._delegatedAction, mazeDriven: !!m._loopsDrivenAction }; };
  // Slow until the click (0.1 steps a second), then quick.
  const clock = w.mazeRoom.panel._visualizer._clock; const start = clock.start.bind(clock);
  w.RATE = 0.1; clock.start = () => start(w.RATE);
  w.rate = (r) => { w.RATE = r; clock.setRate(r); };
  document.addEventListener('click', (e) => { const on_ = e.target.closest('.exit-card, .exit-wrapper'); if (on_) { w.note(`CLICK trusted ${e.isTrusted}, handed ${w.see().handed}, on "${on_.textContent.replace(/\s+/g, ' ').trim().slice(0, 50)}"`); w.rate(8); } }, true);
}

async function boot(p) {
  await p.route('**/procgen_maze/AP_3/AP_3_rules.json*', async (route) => {
    const res = await route.fetch(); console.log('     world file', res.status());
    if (res.status() !== 200) { await route.fulfill({ response: res }); return; }
    const w = await res.json();
    for (const r of Object.values(w.preset_sidecars['1'])) r.playable_payload.manaEnabled = true;
    w.preset_sidecars['1'][WANTED].playable_payload.obstacles = [];
    w.regions['1'][WANTED].exits.find((e) => e.name === 'exit_0').access_rule = { rule: 'True_' };
    w.loop_costs = { 1: { version: '1.0', generatedFrom: 'livecheck', regions: Object.fromEntries(Object.keys(w.regions['1']).map((r) => [r, { moveCost: r === 'Menu' ? 0 : 5, xpEffect: 'cost' }])), locations: {}, defaultRegionCost: 5, defaultLocationCost: 5 } };
    await route.fulfill({ json: w });
  });
  await p.goto(`${base}?rules=${encodeURIComponent(RULES)}${extra}`, { timeout: 45000 });
  await p.waitForFunction(() => { try { window.eventBus.publish('ui:activatePanel', { panelId: 'mazeRoomPanel' }, 'tests'); const x = window.mazeRoom?.panel; return !!(x?.world && x.state && x.externalInventory !== null) && window.centralRegistry.getPublicFunction('gameState', 'getCurrentRegion')() === x.currentRegionId; } catch { return false; } }, null, { timeout: 60000, polling: 300 });
}

async function setUp(p) {
  await wait(3000);
  await p.evaluate(helpers);
  await p.evaluate(() => { window.panel('loopsPanel'); if (!window.G('loops', 'isLoopModeActive')) window.eventBus.publish('loops:setLoopMode', { action: 'enable', activatePanel: false }, 'tests'); });
  await wait(1500);
  if (await p.locator('#loop-ui-accept-defaults').isVisible().catch(() => false)) { await p.click('#loop-ui-accept-defaults'); await wait(1000); }
  const s = await p.evaluate(([exits]) => {
    window.L().setAutoRestartQueue(false);
    for (const [region, names] of exits) window.G('discovery', 'revealExits', region, names);
    const all = document.querySelector('#show-all-regions'); if (all?.checked) all.click();
    return { loop: window.G('loops', 'isLoopModeActive'), stamp: [...document.querySelectorAll('[class*="build"], [id*="build"]')].map((e) => e.textContent.trim()).find((t) => /[0-9a-f]{7}/.test(t))?.slice(0, 80) ?? null, showAll: !!all?.checked, ...window.see() };
  }, [[[HERE, ['exit_2', 'exit_3']], [WANTED, ['exit_0']]]]);
  say(s.loop === true, 'Loop mode is on', s);
}

async function one(p, [what, exit, surface]) {
  const name = exit ? `${surface} panel, ${what}` : `control, ${what}`;
  console.log(`\n## ${name}`);
  await p.evaluate(() => { window.LOG.length = 0; window.T0 = performance.now(); window.rate(0.1); window.L().clearQueue(); });
  await p.waitForFunction((h) => window.see().player === h && window.see().panel === h, HERE, { timeout: 15000 });
  if (exit) { // the panel open and the exit in sight before the walk starts
    await p.evaluate(([s, h]) => { window.panel(s === 'exits' ? 'exitsPanel' : 'regionsPanel'); if (s === 'regions') window.eventBus.publish('ui:navigateToRegion', { regionName: h }, 'commonUI'); }, [surface, HERE]);
    await wait(1200);
  }
  await p.evaluate(([h, w, e]) => {
    window.G('gameState', 'updatePath', w, 'exit_2', h); window.G('gameState', 'updatePath', e, 'exit_0', w);
    for (const r of [h, w]) window.L().setBlockMode(r, 1, 'bot');
    window.L().startProcessing();
  }, [HERE, WANTED, END]);
  await p.waitForFunction(() => window.see().handed && window.see().mazeDriven, null, { timeout: 10000 });
  console.log('     walking', JSON.stringify(await p.evaluate(() => window.see())));
  if (exit) {
    const to = exit === 'exit_2' ? WANTED : OTHER;
    const target = p.locator(surface === 'exits' ? '.exit-card[data-exit]' : '.regions-panel-container .exit-wrapper').filter({ hasText: exit }).filter({ hasText: to }).first();
    await target.click({ position: { x: 12, y: 10 }, timeout: 8000 });
    await p.waitForFunction((r) => window.LOG.some((l) => l.includes(`region region_2_2>${r}`)), to, { timeout: 5000 });
  } else await p.evaluate(() => window.rate(8));
  await wait(6000); // at 8 steps a second an old walk would be out long ago
  const s = await p.evaluate(() => window.see()); const log = await p.evaluate(() => window.LOG.slice());
  await p.screenshot({ path: `${out}/live-${label}-${surface ?? 'control'}-${exit ?? 'none'}.png` });
  const pressed = !exit || log.some((l) => l.includes('CLICK trusted true, handed true'));
  const ok = what === 'another exit'
    ? s.player === OTHER && s.panel === OTHER && s.queue === 'idle' && s.entry === '0/2' && s.untilReset === true && !s.handed && !s.mazeDriven && !log.some((l) => l.includes('maze answers'))
    : s.player === END && s.queue === 'completed' && s.entry === '2/2' && s.untilReset === false && log.filter((l) => l.includes('maze answers')).join().split('true').length - 1 === (exit ? 1 : 2);
  say(ok && pressed, what === 'another exit' ? 'the queue is paused until the next loop, the player stays' : 'the queue goes on to its end', s);
  console.log('     ', log.join(' | '));
  if (what === 'another exit') { // the next loop plays the queue again
    await p.evaluate(() => { window.LOG.length = 0; window.panel('loopsPanel'); }); await wait(600);
    const btn = p.locator('#loop-ui-toggle-restart');
    if (!(await btn.isVisible())) { await p.locator('.loop-controls .controls-header').first().click({ timeout: 5000 }); await wait(400); }
    await btn.click({ timeout: 5000 });
    await p.waitForFunction((e) => window.see().player === e && window.see().queue === 'completed', END, { timeout: 15000 }).catch(() => {});
    const r = await p.evaluate(() => window.see()); say(r.player === END && r.entry === '2/2', 'Restart plays the queue again, to its end', r);
  }
  measured += 1;
}

const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1700, height: 1000 } })).newPage();
p.on('response', (r) => { if (r.status() === 429) { limited += 1; console.log('     429', r.url()); } });
p.on('pageerror', (e) => { console.log('PAGEERROR', e.message); wrong += 1; });
let booted = false;
try { await boot(p); booted = true; } catch (e) { console.log(`NOT MEASURED: the page did not boot. ${e.message}`); await p.screenshot({ path: `${out}/live-${label}-noboot.png` }).catch(() => {}); }
if (booted) {
  try { await setUp(p); } catch (e) { say(false, 'the set-up stopped', e.message); booted = false; }
  for (const c of booted ? CASES : []) {
    try { await one(p, c); } catch (e) { say(false, `${c[0]} stopped`, e.message); console.log('     ', JSON.stringify(await p.evaluate(() => ({ now: window.see(), log: window.LOG })).catch(() => null))); await p.screenshot({ path: `${out}/live-${label}-stopped-${c[2]}-${c[1]}.png` }).catch(() => {}); }
  }
}
await b.close();
console.log(`\n${measured} of ${CASES.length} cases measured, ${wrong} not as expected, ${limited} requests refused (429)`);
process.exitCode = wrong ? 1 : measured < CASES.length || limited ? 2 : 0;
console.log(['ALL AS EXPECTED', 'NOT AS EXPECTED', 'NOT MEASURED'][process.exitCode]);
