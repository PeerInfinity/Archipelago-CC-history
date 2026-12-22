// NEW-LOOP-RESETS-1 live check: real clicks on Loops' buttons over the real games. Uses only what a bundled site exposes
// (window.centralRegistry, window.eventBus, window.eventDispatcher, window.mazeRoom, the game iframes).
// usage: node livecheck.mjs <out dir> <label> <frontend base url> [extra query]   (ONLY=omsi|jta runs one world)
import { chromium } from '../../../node_modules/playwright/index.mjs';
import { takeBoxLockOrExit } from '../../../scripts/procgen/boxLock.js';
takeBoxLockOrExit({ name: 'new-loop-resets1 live check', kind: 'browser' });
const [out, label, base, extra = ''] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const OMSI = './presets/omsi_substrate_test/AP_14089154938208861744/AP_14089154938208861744_rules.json';
const JTA = './presets/jta_substrate_test/AP_14089154938208861744/AP_14089154938208861744_rules.json';
const OMSI_REGION = 'region_1_1';
const b = await chromium.launch();
let wrong = 0;
let limited = 0; // HTTP 429 answers: after one, no more page loads
const say = (ok, what, data) => { if (!ok) wrong += 1; console.log(ok ? 'OK  ' : 'BAD ', what, JSON.stringify(data)); };

/** In the page: helpers and counters. */
function helpers() {
  const w = window;
  w.G = (m, f, ...a) => w.centralRegistry.getPublicFunction(m, f)?.(...a);
  w.L = () => w.G('loops', 'getLoopState');
  w.panel = (id) => w.eventBus.publish('ui:activatePanel', { panelId: id }, 'tests');
  w.seen = { games: 0, loops: 0 };
  w.eventBus.subscribe('gameState:loopReset', () => { w.seen.games += 1; }, 'tests');
  w.eventBus.subscribe('loopState:loopReset', () => { w.seen.loops += 1; }, 'tests');
  w.move = (to, from) => w.eventDispatcher.publish('test', 'user:regionMove', { sourceRegion: from, targetRegion: to, exitName: null }, { initialTarget: 'bottom' });
  w.here = () => w.G('gameState', 'getCurrentRegion');
  w.start = () => w.G('loops', 'getLoopStartRegion');
  w.mana = () => ({ now: w.G('gameState', 'getCurrentMana'), max: w.G('gameState', 'getMaxMana') });
  w.omsiWin = () => document.querySelector('iframe.omsisw-iframe')?.contentWindow;
  w.jtaWin = () => document.querySelector('iframe.jtasw-iframe')?.contentWindow;
  // Loop mode as gameState has it, and as the Loops panel shows it (its toggle's text and the buttons it disables when its own flag is off).
  w.modes = () => ({ gameState: w.G('loops', 'isLoopModeActive'), panelToggle: document.querySelector('#loop-ui-toggle-loop-mode')?.textContent?.trim() ?? null,
    restartDisabled: document.querySelector('#loop-ui-toggle-restart')?.disabled ?? null, clearDisabled: document.querySelector('#loop-ui-clear-queue')?.disabled ?? null });
}

async function until(p, fn, arg, what, ms = 20000) {
  try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 100 }); return true; } catch { say(false, `waited ${ms / 1000} s for: ${what}`, await p.evaluate(() => ({ here: window.here?.(), mana: window.mana?.() })).catch(() => null)); return false; }
}

async function world(rules, panels) {
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  p.on('response', (r) => { if (r.status() === 429) limited += 1; if (/_rules\.json/.test(r.url())) console.log('     world file', r.status(), r.url().split('/').slice(-3).join('/'), 'refusals so far', limited); });
  p.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 200)));
  p.on('dialog', (d) => { console.log('     dialog:', d.message().slice(0, 80)); d.accept(); });
  await p.goto(`${base}?rules=${encodeURIComponent(rules)}${extra}`, { timeout: 45000 });
  await p.waitForFunction(() => { try { return window.centralRegistry.getPublicFunction('gameState', 'getCurrentRegion')() && window.eventBus && window.eventDispatcher; } catch { return false; } }, null, { timeout: 40000 });
  const w = await (await fetch(new URL(rules, base))).json();
  const regions = Object.keys(w.regions['1']);
  await p.evaluate(helpers);
  // The default world shows first: go on only when the start region and the player are THIS world's.
  if (!await until(p, (names) => names.includes(window.here()) && names.includes(window.start()) && window.L(), regions, `the world ${rules.split('/')[2]}`, 45000)) throw new Error('the world asked for never loaded');
  await p.waitForTimeout(3000);
  for (const id of [...panels, 'loopsPanel']) await p.evaluate((i) => window.panel(i), id);
  await p.waitForTimeout(1500);
  const how = await p.evaluate(() => { const was = window.modes(); if (!was.gameState) window.eventBus.publish('loops:setLoopMode', { action: 'enable', activatePanel: false }, 'tests'); return { atLoad: was, switchedOn: was.gameState ? 'already on with the world' : 'loops:setLoopMode enable' }; });
  console.log('     Loop mode', JSON.stringify(how));
  await p.waitForTimeout(1200);
  if (await p.locator('#loop-ui-accept-defaults').isVisible().catch(() => false)) { await p.click('#loop-ui-accept-defaults'); await p.waitForTimeout(1000); }
  await p.evaluate(() => window.L().setAutoRestartQueue(false));
  const s = await p.evaluate(() => ({ here: window.here(), start: window.start(), loop: window.G('loops', 'isLoopModeActive'), modes: window.modes(), mana: window.mana(), build: document.querySelector('[class*="build"]')?.textContent?.slice(0, 120) ?? null }));
  console.log(`     ${rules.split('/')[2]} loaded`, JSON.stringify(s));
  say(s.loop === true, 'Loop mode is on', s);
  return p;
}

/** A real click on one of Loops' buttons, with the counters zeroed just before. */
async function press(p, selector) {
  await p.evaluate(() => window.panel('loopsPanel'));
  await p.waitForTimeout(700);
  // Restart and Hard Reset sit in the panel's "Controls" section, collapsed at first: a player opens it with a click, so do we.
  if (await p.evaluate((sel) => !!document.querySelector(sel)?.closest('.controls-content') && getComputedStyle(document.querySelector(sel).closest('.controls-content')).display === 'none', selector)) {
    // The header of the SAME section: other panels have a .controls-header too.
    const marked = await p.evaluate((sel) => { const c = document.querySelector(sel).closest('.controls-content'); let n = c.parentElement; let h = null;
      while (n && !(h = n.querySelector(':scope > .controls-header, :scope > * > .controls-header'))) n = n.parentElement;
      if (h) h.setAttribute('data-nlr-header', '1'); return !!h; }, selector);
    if (!marked) throw new Error(`no Controls header found for ${selector}`);
    await p.locator('[data-nlr-header="1"]').click({ timeout: 6000 });
    await p.waitForTimeout(400);
    console.log(`     opened the Loops panel's Controls section by a real click (for ${selector})`);
  }
  const modes = await p.evaluate(() => window.modes());
  await p.evaluate(() => { window.seen.games = 0; window.seen.loops = 0; });
  let how = 'real click';
  try { await p.locator(selector).click({ timeout: 6000 }); } catch (e) {
    const why = await p.evaluate((sel) => {
      const el = document.querySelector(sel); const r = el?.getBoundingClientRect();
      const top = r ? document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) : null;
      const st = el ? getComputedStyle(el) : null;
      return { box: r ? [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] : null, display: st?.display, visibility: st?.visibility,
        disabled: el?.disabled, onTop: top === el ? 'the button' : top ? `${top.tagName}#${top.id}.${String(top.className).slice(0, 60)}` : null,
        hiddenParent: (() => { let n = el; while (n && n !== document.body) { if (getComputedStyle(n).display === 'none') return `${n.tagName}#${n.id}.${String(n.className).slice(0, 60)}`; n = n.parentElement; } return null; })(),
        modes: window.modes() };
    }, selector);
    const shot = `${out}/live-${label}-refused-${selector.replace(/\W/g, '')}-${Date.now()}.png`;
    await p.screenshot({ path: shot });
    say(false, `${selector}: a REAL click was refused`, { modesBefore: modes, why, shot, playwright: e.message.replace(/\u001b\[[0-9;]*m/g, '') });
    if (label !== 'local') throw new Error(`no real click on ${selector}: stopped (no fallback on ${label})`);
    // Localhost only: the button's own click(), to learn whether the reset itself works. It does not count as passed.
    await p.evaluate((sel) => { window.seen.games = 0; window.seen.loops = 0; const c = window.confirm; window.confirm = () => true; try { document.querySelector(sel).click(); } finally { window.confirm = c; } }, selector);
    how = 'the button\'s click() (FALLBACK, not counted)';
  }
  await p.waitForTimeout(300);
  return p.evaluate(([h, m]) => ({ how: h, modes: m, told: `${window.seen.games}/${window.seen.loops}`, here: window.here(), start: window.start(), mana: window.mana() }), [how, modes]);
}
const BUTTONS = { 'Clear Queue': '#loop-ui-clear-queue', Restart: '#loop-ui-toggle-restart', 'Hard Reset': '#loop-ui-hard-reset' };

/** The maze at the start: collect a mana tile beside the entrance, press, see it back. */
async function maze(p, name) {
  const at = await p.evaluate(() => {
    const m = window.mazeRoom; const w = m?.world;
    if (!w?.width || window.here() !== window.start()) return { error: 'no maze room at the start', here: window.here(), start: window.start() };
    const home = { ...w.entrance };
    const cell = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([dx, dy]) => ({ x: home.x + dx, y: home.y + dy })).find(({ x, y }) => x >= 0 && y >= 0 && x < w.width && y < w.height
      && w.tiles[y * w.width + x] === 0 && !w.items?.has(`${x},${y}`) && !w.obstacles?.has(`${x},${y}`) && ![...w.exits.values()].some((e) => e.x === x && e.y === y));
    if (!cell) return { error: 'no free cell beside the entrance' };
    w.manaTiles.set(`${cell.x},${cell.y}`, 5);
    const c = m.panel.getPlaybackController(); c.walkTo({ kind: 'tile', x: cell.x, y: cell.y }); c.instant?.();
    window.mz = { home, cell };
    return { home, cell };
  });
  if (at.error) return say(false, `maze, ${name}`, at);
  await until(p, () => { const s = window.mazeRoom.state?.player_pos; return s?.x === window.mz.cell.x && s?.y === window.mz.cell.y; }, null, 'the player on the cell', 10000);
  const taken = await p.evaluate(() => window.mazeRoom.panel._visualizer._collectedConsumables.size);
  const r = await press(p, BUTTONS[name]);
  await p.waitForTimeout(500);
  const after = await p.evaluate(() => ({ taken: window.mazeRoom.panel._visualizer._collectedConsumables.size, pos: window.mazeRoom.state?.player_pos, home: window.mz.home, here: window.here(), mana: window.mana() }));
  say(taken === 1 && r.told === '1/1' && after.taken === 0 && after.pos?.x === after.home.x && after.pos?.y === after.home.y && after.here === r.start && after.mana.now === after.mana.max,
    `maze, ${name}: the mana tile is back, the player on the entrance, the mana full, games and Loops told once`, { takenBefore: taken, ...r, after });
  await p.screenshot({ path: `${out}/live-${label}-maze-${name.replace(' ', '')}.png` });
}

/** omsi: in its town, mark the run, then a new loop. */
const omsi = {
  async enter(p) {
    await p.evaluate((r) => { if (window.here() !== r) window.move(r, window.here()); }, OMSI_REGION);
    const ok = await until(p, (r) => window.here() === r && window.omsiWin()?.__omsiBridge?.isClockRunning?.() === true, OMSI_REGION, 'omsi running in its town');
    await p.evaluate(() => window.omsiWin().eval('actions.next.splice(0, actions.next.length)'));
    return ok;
  },
  dirty: (p) => p.evaluate(() => window.omsiWin().eval('resources.gold = 7')),
  read: (p) => p.evaluate(() => ({ runs: window.omsiWin().__omsiBridge.getDebugState().lastAppliedResetCount, gold: window.omsiWin().eval('resources.gold') })),
};
async function omsiRestart(p) {
  await omsi.enter(p); await omsi.dirty(p);
  const before = await omsi.read(p);
  const r = await press(p, BUTTONS.Restart);
  await omsi.enter(p);
  const after = await omsi.read(p);
  say(before.gold === 7 && r.told === '1/1' && r.here === r.start && after.runs === before.runs + 1 && after.gold === 0,
    'omsi, Restart in its town: the player at the start at once, its run started again once, the gold gone', { before, ...r, after });
}
async function omsiAutoRestart(p) {
  await omsi.enter(p); await omsi.dirty(p);
  const before = await omsi.read(p);
  await press(p, BUTTONS['Clear Queue']);
  await omsi.enter(p); await omsi.dirty(p);
  const plan = await p.evaluate(() => {
    const s = window.start(); window.move(s, window.here());
    return s;
  });
  await until(p, (s) => window.here() === s && window.mazeRoom?.world?.width > 0, plan, 'the player in the maze at the start');
  const set = await p.evaluate(() => {
    const s = window.start(); const L = window.L();
    const exit = [...(window.mazeRoom.world.exits.values())].find((e) => e.targetRegion && e.targetRegion !== s);
    if (!exit) return { error: 'no exit out of the start' };
    window.G('gameState', 'updatePath', exit.targetRegion, exit.exitName ?? exit.name, s);
    L.setBlockMode(s, 1, 'bot');
    window.seen.games = 0; window.seen.loops = 0;
    const once = () => { L.setAutoRestartQueue(false); window.eventBus.unsubscribe('loopState:loopReset', once, 'tests'); };
    L.setAutoRestartQueue(true);
    window.eventBus.subscribe('loopState:loopReset', once, 'tests');
    L.startProcessing();
    return { exit: exit.exitName ?? exit.name, to: exit.targetRegion, queue: L.getActionQueue().map((q) => `${q.type}:${q.sourceRegion ?? ''}->${q.destinationRegion ?? q.regionName ?? ''}`) };
  });
  if (set.error) return say(false, 'omsi, auto-restart', set);
  const ended = await until(p, () => window.seen.loops > 0 && window.L().getProcessingState() !== 'running' && window.here() !== window.start(), null, 'the queue ran, a new loop started, and it ran again', 40000);
  const told = await p.evaluate(() => `${window.seen.games}/${window.seen.loops}`);
  await omsi.enter(p);
  const after = await omsi.read(p);
  say(ended && told === '1/1' && after.runs === before.runs + 2 && after.gold === 0,
    'omsi, an auto-restarting queue that ends: games and Loops told once, its run started again (Clear +1, queue end +1), the gold gone', { set, told, before, after });
}

/** JtA: in a zone, mark the run with half the energy, then a new loop. */
async function jta(p, name) {
  const region = await p.evaluate(() => (window.here() === 'The Village Watch' ? 'The Village' : 'The Village Watch'));
  const enter = async () => {
    await p.evaluate((r) => { if (window.here() !== r) window.move(r, window.here()); }, region);
    await until(p, (r) => { const w = window.jtaWin(); return window.here() === r && typeof w?.getFullState === 'function' && w.isGameLoopPaused?.() === false; }, region, `JtA running in ${region}`);
    await until(p, () => Math.abs(window.jtaWin().getFullState().currentEnergy - window.mana().now) < 0.5, null, 'the game\'s energy is the pool');
  };
  await enter();
  const pool = await p.evaluate(() => ({ energy: window.jtaWin().getFullState().currentEnergy, ...window.mana() }));
  console.log(`     JtA before the mark (${name}): energy ${pool.energy}, pool ${pool.now} of ${pool.max}`);
  await p.evaluate(() => window.jtaWin().setEnergy(window.mana().max / 2));
  const before = await p.evaluate(() => ({ runs: window.jtaWin().getFullState().energyResetCount, energy: window.jtaWin().getFullState().currentEnergy }));
  const r = await press(p, BUTTONS[name]);
  await enter();
  const after = await p.evaluate(() => ({ runs: window.jtaWin().getFullState().energyResetCount, energy: window.jtaWin().getFullState().currentEnergy }));
  say(r.told === '1/1' && r.here === r.start && after.runs === before.runs + 1 && after.energy > r.mana.max - 10,
    `JtA, ${name} in ${region}: the player at the start at once, its run started again once, the energy full`, { before, ...r, after });
}

const PARTS = {
  async omsi() {
    const p = await world(OMSI, ['mazeRoomPanel', 'omsiSubstrateWrapperPanel']);
    for (const name of ['Restart', 'Clear Queue', 'Hard Reset']) await maze(p, name);
    await omsiRestart(p);
    await omsiAutoRestart(p);
    return p;
  },
  async jta() {
    const p = await world(JTA, ['jtaSubstrateWrapperPanel']);
    await jta(p, 'Restart');
    await jta(p, 'Clear Queue');
    return p;
  },
};
for (const [name, part] of Object.entries(PARTS)) {
  if (process.env.ONLY && process.env.ONLY !== name) continue;
  if (limited) { say(false, `${name} not loaded: Pages answered 429 before it`, limited); continue; }
  let p = null;
  try { p = await part(); } catch (e) { say(false, `${name} stopped`, e.message.slice(0, 400)); p = b.contexts()[0]?.pages().at(-1) ?? null; }
  if (p) { await p.screenshot({ path: `${out}/live-${label}-${name}.png` }); await p.close(); }
  if (process.env.GAP && name === 'omsi' && !process.env.ONLY) await new Promise((r) => { setTimeout(r, Number(process.env.GAP) * 1000); });
}
await b.close();
console.log(wrong ? `${wrong} NOT AS EXPECTED` : 'ALL AS EXPECTED');
process.exit(wrong ? 1 : 0);
