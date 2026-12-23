// BOT-PLANNED-ROOM-1 live check: the Playback Bot in Loop mode, the player moved by real mouse clicks. One page load, a new loop before each case.
// Uses only what a bundled site exposes (window.centralRegistry, window.eventBus, window.mazeRoom).
// The world file is changed on its way into the page: mana in every maze, loop costs, and the second room without its two doors. The app is the site's own.
// usage: node livecheck.mjs <out dir> <label> <frontend base url> [extra query]
// exit 0: all as expected; 1: something is not; 2: NOT MEASURED (the page did not boot, or a request was refused)
import { chromium } from '../../../../../Archipelago-CC-wt-bot-planned-room1/node_modules/playwright/index.mjs';
import { takeBoxLockOrExit } from '../../../../../Archipelago-CC-wt-bot-planned-room1/scripts/procgen/boxLock.js';
takeBoxLockOrExit({ name: 'bot-planned-room1 live check', kind: 'browser' });
const [out, label, base, extra = ''] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const RULES = './presets/procgen_maze/AP_3/AP_3_rules.json';
const [HERE, WANTED, OTHER, END] = ['region_2_2', 'region_2_3', 'region_1_2', 'region_2_4'];
const CASES = [
  { what: 'the Bot walks the second maze, a click back to the first (in its plan)', in: WANTED, exit: 'region_2_2', to: HERE, loops: 1, status: `left the plan for ${HERE}` },
  { what: 'the Bot walks the first maze, a click to a room outside its plan', in: HERE, exit: 'exit_3', to: OTHER, loops: 1, status: `left the plan for ${OTHER}` },
  { what: 'the Bot is stopped, then the click back to the first', in: WANTED, exit: 'region_2_2', to: HERE, loops: 0, stop: true },
  { what: 'the Bot walks the second maze, a click on the exit it wants', in: WANTED, exit: 'exit_0', to: END, loops: 0, goesOn: true },
  { what: 'the queue replays a recording, a click on an exit of that room', replay: true },
];
const KEY = { D: 'ArrowDown', L: 'ArrowLeft', R: 'ArrowRight' };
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
  w.RATE = 8; clock.start = () => start(w.RATE);
  w.rate = (r) => { w.RATE = r; clock.setRate(r); };
  on('loopState:loopReset', () => { w.RESETS = (w.RESETS ?? 0) + 1; w.note('new loop'); });
  w.SAID = []; const el = document.querySelector('.playback-bot-status'); if (el) new MutationObserver(() => w.SAID.push(el.textContent)).observe(el, { childList: true, characterData: true, subtree: true });
  document.addEventListener('click', (e) => { const on_ = e.target.closest('.exit-card, .exit-wrapper'); if (on_) { w.note(`CLICK trusted ${e.isTrusted}, handed ${w.see().handed}, on "${on_.textContent.replace(/\s+/g, ' ').trim().slice(0, 50)}"`); w.rate(8); } }, true);
}

async function boot(p) {
  await p.route('**/procgen_maze/AP_3/AP_3_rules.json*', async (route) => {
    const res = await route.fetch(); console.log('     world file', res.status());
    if (res.status() !== 200) { await route.fulfill({ response: res }); return; }
    const w = await res.json();
    for (const r of Object.values(w.preset_sidecars['1'])) r.playable_payload.manaEnabled = true;
    w.preset_sidecars['1'][WANTED].playable_payload.obstacles = []; w.preset_sidecars['1'][WANTED].playable_payload.items = [];
    w.regions['1'][WANTED].exits.find((e) => e.name === 'exit_0').access_rule = { rule: 'True_' };
    for (const r of Object.values(w.regions['1'])) for (const l of r.locations ?? []) l.access_rule = { rule: l.name === 'region_2_4__key_green_pickup__3_4' ? 'True_' : 'False_' };
    w.loop_costs = { 1: { version: '1.0', generatedFrom: 'livecheck', regions: Object.fromEntries(Object.keys(w.regions['1']).map((r) => [r, { moveCost: r === 'Menu' ? 0 : 5, xpEffect: 'cost' }])), locations: {}, defaultRegionCost: 5, defaultLocationCost: 5 } };
    await route.fulfill({ json: w });
  });
  await p.goto(`${base}?rules=${encodeURIComponent(RULES)}${extra}`, { timeout: 45000 });
  await p.waitForFunction(() => { try { window.eventBus.publish('ui:activatePanel', { panelId: 'mazeRoomPanel' }, 'tests'); const x = window.mazeRoom?.panel; return !!(x?.world && x.state && x.externalInventory !== null) && window.centralRegistry.getPublicFunction('gameState', 'getCurrentRegion')() === x.currentRegionId; } catch { return false; } }, null, { timeout: 60000, polling: 300 });
}

async function setUp(p) {
  await wait(3000);
  await p.evaluate(() => window.eventBus.publish('ui:activatePanel', { panelId: 'playbackBotPanel' }, 'tests')); await wait(800);
  await p.evaluate(helpers);
  await p.evaluate(() => { window.panel('loopsPanel'); if (!window.G('loops', 'isLoopModeActive')) window.eventBus.publish('loops:setLoopMode', { action: 'enable', activatePanel: false }, 'tests'); });
  await wait(1500);
  if (await p.locator('#loop-ui-accept-defaults').isVisible().catch(() => false)) { await p.click('#loop-ui-accept-defaults'); await wait(1000); }
  const s = await p.evaluate(([exits]) => {
    window.L().setAutoRestartQueue(false);
    for (const [region, names] of exits) window.G('discovery', 'revealExits', region, names);
    const all = document.querySelector('#show-all-regions'); if (all?.checked) all.click();
    return { loop: window.G('loops', 'isLoopModeActive'), stamp: [...document.querySelectorAll('[class*="build"], [id*="build"]')].map((e) => e.textContent.trim()).find((t) => /[0-9a-f]{7}/.test(t))?.slice(0, 80) ?? null, showAll: !!all?.checked, ...window.see() };
  }, [[[HERE, ['exit_2', 'exit_3']], [WANTED, ['exit_0', 'region_2_2']]]]);
  say(s.loop === true, 'Loop mode is on', s);
  await p.evaluate(() => window.panel('playbackBotPanel')); await wait(300);
  const sel = p.locator('.playback-bot select').filter({ has: p.locator('option[value="reachable"]') }).first(); await sel.selectOption('reachable');
}

const bar = (p, name) => p.locator(`.playback-bot .playback-control-bar-button-${name}`).first();
const exitLine = (p, exit, to) => p.locator('.regions-panel-container .exit-wrapper').filter({ hasText: exit }).filter({ hasText: to }).first();
const showRegion = (p, r) => p.evaluate((h) => { window.panel('regionsPanel'); window.eventBus.publish('ui:navigateToRegion', { regionName: h }, 'commonUI'); }, r);
const now = (p) => p.evaluate(() => ({ ...window.see(), resets: window.RESETS ?? 0, status: document.querySelector('.playback-bot-status')?.textContent }));

async function replay(p) {
  await p.evaluate(() => window.L().clearQueue()); await wait(500);
  const start = (mode) => p.evaluate(([h, w, m]) => { window.G('gameState', 'updatePath', w, 'exit_2', h); window.L().setBlockMode(h, 1, m); window.L().setBlockMode(w, 1, 'manual'); window.L().startProcessing(); }, [HERE, WANTED, mode]);
  await start('record');
  await p.waitForFunction((h) => window.L().livePlayRegion() === h, HERE, { timeout: 10000 });
  await p.evaluate(() => window.panel('mazeRoomPanel')); await wait(400); await p.evaluate(() => window.mazeRoom.panel.rootElement.focus());
  for (const k of 'RDDLL') { await p.keyboard.press(KEY[k]); await wait(60); }
  await showRegion(p, HERE);
  await p.evaluate(() => { window.mazeRoom.panel._replayTickMs = 3000; window.L().restartFromStart(); });
  await wait(1500); await showRegion(p, HERE); await wait(700);
  await exitLine(p, 'exit_2', WANTED).click({ position: { x: 12, y: 10 }, timeout: 5000 }); await wait(300);
  const s = await p.evaluate((h) => ({ ...window.see(), mode: window.L().getBlockMode(h, 1), said: document.querySelector('#loop-feedback-banner')?.textContent, log: window.LOG.slice(-3) }), HERE);
  say(s.mode === 'playback' && s.player === HERE && s.said.includes('the queue is playing this room.') && s.log.some((l) => l.includes('trusted true')), 'refused in the new words', s);
  await p.evaluate(() => { window.panel('loopsPanel'); });
}

async function one(p, c, n) {
  console.log(`\n## ${c.what}`);
  await p.evaluate(() => { window.LOG.length = 0; window.T0 = performance.now(); });
  if (c.replay) { await replay(p); await wait(300); await p.screenshot({ path: `${out}/live-${label}-${n}.png` }); measured += 1; return; }
  await p.evaluate(() => { window.panel('playbackBotPanel'); window.RATE = 8; }); await wait(400);
  await bar(p, 'play').click();
  await p.waitForFunction((r) => { const s = window.see(); if (s.player === r && s.handed && s.mazeDriven) { window.rate(0.2); return true; } return false; }, c.in, { timeout: 20000, polling: 5 });
  await showRegion(p, c.in); await wait(900);
  if (c.stop) { await p.evaluate(() => window.panel('playbackBotPanel')); await bar(p, 'stop').click(); await wait(300); await showRegion(p, c.in); await wait(700); }
  await p.evaluate(() => { window.SAID.length = 0; }); const before = await now(p);
  await exitLine(p, c.exit, c.to).click({ position: { x: 12, y: 10 }, timeout: 8000 });
  await wait(c.goesOn ? 6000 : 700);
  await p.evaluate(() => { window.panel('playbackBotPanel'); }); await wait(300);
  await p.screenshot({ path: `${out}/live-${label}-${n}.png` });
  const after = await now(p); const said = await p.evaluate(() => window.SAID.slice()); const log = await p.evaluate(() => window.LOG.slice());
  const loops = after.resets - before.resets;
  // a finished run may have begun its own next loop; the wanted exit is judged by the end of the run
  say(before.player === c.in && log.some((l) => l.includes('CLICK trusted true')) && loops === c.loops && (!c.status || said.some((t) => t.includes(c.status)))
    && (!c.goesOn || after.status.includes('finished')) && (!c.stop || (after.player === c.in && log.some((l) => l.includes('click refused (notStarted)')))), 'as expected', { loops, said: said.slice(0, 2), before, after });
  console.log('     ', log.join(' | '));
  if (!c.goesOn && !c.stop) await bar(p, 'stop').click();
  await wait(300); measured += 1;
}

const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: 1700, height: 1000 } })).newPage();
p.on('response', (r) => { if (r.status() === 429) { limited += 1; console.log('     429', r.url()); } });
p.on('pageerror', (e) => { console.log('PAGEERROR', e.message); wrong += 1; });
let booted = false;
try { await boot(p); booted = true; } catch (e) { console.log(`NOT MEASURED: the page did not boot. ${e.message}`); await p.screenshot({ path: `${out}/live-${label}-noboot.png` }).catch(() => {}); }
if (booted) {
  try { await setUp(p); } catch (e) { say(false, 'the set-up stopped', e.message); booted = false; }
  for (const [n, c] of booted ? CASES.entries() : []) {
    try { await one(p, c, n + 1); } catch (e) { say(false, `${c.what} stopped`, e.message); console.log('     ', JSON.stringify(await p.evaluate(() => ({ now: window.see(), log: window.LOG })).catch(() => null))); await p.screenshot({ path: `${out}/live-${label}-stopped-${n + 1}.png` }).catch(() => {}); }
  }
}
await b.close();
console.log(`\n${measured} of ${CASES.length} cases measured, ${wrong} not as expected, ${limited} requests refused (429)`);
process.exitCode = wrong ? 1 : measured < CASES.length || limited ? 2 : 0;
console.log(['ALL AS EXPECTED', 'NOT AS EXPECTED', 'NOT MEASURED'][process.exitCode]);
