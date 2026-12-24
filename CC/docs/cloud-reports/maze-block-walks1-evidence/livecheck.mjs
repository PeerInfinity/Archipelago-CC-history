// maze-block-walks1 live check: automatic walks past pushable blocks in the Seedling playthrough maze, on one page load.
// Real mouse clicks and typing for everything a player does; the way into a room and the Sword come from app events. Reads window.mazeRoom.
// usage, from the root of a checkout: node livecheck.mjs <out dir> <label> <frontend base url>     (needs the box lock)
const { chromium } = await import(`${process.cwd()}/node_modules/playwright/index.mjs`);
const { takeBoxLockOrExit } = await import(`${process.cwd()}/scripts/procgen/boxLock.js`);
await takeBoxLockOrExit({ name: 'maze-block-walks1 live check', kind: 'browser' });
const [OUT, LABEL, BASE] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
let bad = 0, shots = 0;
const ok = (is, what, data) => { if (!is) bad += 1; console.log(is ? 'OK  ' : 'BAD ', what, JSON.stringify(data)); };
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 1300 } });
const errors = [];
p.on('pageerror', (e) => errors.push(e.message));
p.on('response', (r) => { if (r.status() === 429) { console.log('NOT MEASURED 429', r.url()); process.exit(2); } });
p.on('console', (m) => { if (m.text().startsWith('[Loader]')) console.log('    ', m.text()); });
const see = () => p.evaluate(() => { const m = window.mazeRoom.panel; return { player: window.centralRegistry.getPublicFunction('gameState', 'getCurrentRegion')(), room: m.currentRegionId, at: `${m.state.player_pos.x},${m.state.player_pos.y}`, blocks: [...(m.state.blocks ?? [])].sort().join(' '), message: m.message, exploring: m._directExploreActive, stuck: m._visualizer.isStuck(), log: m._visualizer.isStuck() ? m._visualizer.getState().log.filter((e) => e.type === 'blocked').at(-1)?.description : undefined, bot: [...document.querySelectorAll('[class*="playback-bot"] .playback-control-bar-status, .playback-bot-status, .playback-bot-error')].map((e) => e.textContent.trim()).filter(Boolean).join(' | ') }; });
const until = async (f, ms = 30000) => { let s; for (const t = Date.now(); Date.now() - t < ms;) { s = await see(); if (f(s)) return s; await p.waitForTimeout(60); } return { ...s, timedOut: true }; };
const show = (id) => p.evaluate((x) => window.eventBus.publish('ui:activatePanel', { panelId: x }, 'tests'), id);
const shot = (n) => p.screenshot({ path: `${OUT}/live-${LABEL}-${shots += 1}-${n}.png` });
const click = (sel) => p.locator(sel).first().click({ timeout: 10000 });
const bar = (n) => `.maze-room-play .playback-control-bar-button-${n}`;
const stop = async () => { if (await p.locator(bar('stop')).first().isEnabled()) await click(bar('stop')); };
const go = async (to) => { const { player } = await see(); if (player !== to) await p.evaluate(([from, r]) => { const w = window.mazeRoom.panel.world; const e = [...(w?.exits.values() ?? [])].find((x) => x.targetRegion === r); window.eventDispatcher.publish('test', 'user:regionMove', { sourceRegion: from, targetRegion: r, exitName: e?.exitName ?? null }, { initialTarget: 'bottom' }); }, [player, to]); const s = await until((x) => x.room === to && x.player === to, 15000); if (s.timedOut) throw new Error(`not in ${to}: ${JSON.stringify(s)}`); await p.waitForTimeout(300); return see(); };
/** The Bot panel's "walk to" row: the region chosen, the cell typed, then Go. The answer: where the player is when they leave `room`'s level, or the refusal. */
const goTyped = async (x, y) => { await p.locator('.playback-bot-manual-walkto-region').first().selectOption((await see()).player); await p.locator('.playback-bot-manual-walkto-x').first().fill(String(x)); await p.locator('.playback-bot-manual-walkto-y').first().fill(String(y)); await click('.playback-bot-manual-walkto-go'); await p.waitForTimeout(300); };
const typed = async (x, y, level) => { await goTyped(x, y);
  const s = await until((v) => v.player.split('__')[0] !== level || v.stuck || /^error/.test(v.bot ?? '')); await p.waitForTimeout(300); return { ...await see(), timedOut: s.timedOut }; };
try {
  await p.goto(`${BASE}?game=seedling_playthrough_maze&seed=1&layout=desktop${process.env.EXTRA ?? ''}`, { timeout: 45000 });
  await p.waitForFunction(() => { try { window.eventBus.publish('ui:activatePanel', { panelId: 'mazeRoomPanel' }, 'tests'); const x = window.mazeRoom?.panel; return !!(x?.world && x.state && x.externalInventory !== null); } catch { return false; } }, null, { timeout: 60000, polling: 400 });
  await p.waitForTimeout(3000); await show('playbackBotPanel'); await p.waitForTimeout(500);
  console.log('     stamp', await p.evaluate(() => [...document.querySelectorAll('[class*="build"], [id*="build"]')].map((e) => e.textContent.trim()).find((t) => /[0-9a-f]{7}/.test(t))?.slice(0, 90) ?? null));
  const folded = !await p.locator(bar('play')).first().isVisible(); console.log('     the Play section is', folded ? 'folded: opened by a click on its title' : 'open');
  if (folded) await p.locator('.maze-room-collapsible-title', { hasText: 'Play this room' }).first().click();
  if (!await p.locator(bar('play')).first().isVisible()) { console.log('     the Play section did not open by the click'); await p.evaluate(() => { const m = window.mazeRoom.panel; m.expandedSections.add('play'); m.render(); }); }
  const fog = p.locator('label', { hasText: 'Fog of war' }).locator('input').first(); if (!await fog.isChecked()) await fog.click();
  // 1. Explore (nothing seen yet), no way, Reset Player, the way
  await go('level_7'); const start = await go('level_8'); await click('.maze-room-explore-btn'); const ex = await until((x) => !x.exploring && /Explore complete/.test(x.message ?? ''), 60000); ok(!ex.timedOut && ex.at !== start.at, 'Level 8, Explore to its end', ex); await shot('explored');
  let s = await typed(6, 12, 'level_8'); ok(s.player === 'level_8' && s.stuck && /no path/.test(s.log ?? ''), 'then the Bot to 6,12: no way', s); await shot('no-way');
  await click('.maze-room-reset-player-btn'); const r = await see(); ok(r.at === start.at && r.blocks === start.blocks, 'Reset Player: player and blocks as at the start', r); await shot('reset');
  s = await typed(6, 12, 'level_8'); ok(s.player === 'level_9', 'then the Bot to 6,12: Level 9', s); await shot('after-reset');
  // 2. Level 7 to 8 to 9 by the play button: the way back comes first, once
  await go('level_7'); await go('level_8'); await click(bar('reset')); // the walker forgets the exits it has used
  for (const want of ['level_7', 'level_9']) { await go('level_7'); const from = await go('level_8'); if (await p.locator(bar('play')).first().isDisabled()) { console.log('     the play button waits for Stop (the Bot walked last)'); await stop(); await p.waitForTimeout(300); } await click(bar('play')); const s = await until((x) => x.player !== 'level_8' || x.stuck); await stop(); ok(s.player === want, `Level 8, play: to ${want}`, { from: `${from.at} ${from.blocks}`, to: s }); }
  await shot('play-level-9');
  // 3. Level 22 to 21, with the Sword
  await p.evaluate(() => window.eventDispatcher.publish('test', 'user:itemCheck', { itemName: 'Progressive Sword', isShiftPressed: false }, { initialTarget: 'bottom' }));
  for (let i = 0; i < 100 && !await p.evaluate(() => window.mazeRoom.panel.externalInventory?.get?.('Progressive Sword') > 0); i++) await p.waitForTimeout(100);
  for (const from of ['level_25__r2c7', 'level_30__r0c4']) { await go(from); const at = await go('level_22__r8c0'); await goTyped(...at.at.split(',')); /* the Bot ignores the same cell twice: its own cell first */ s = await typed(6, 0, 'level_22');  ok(s.player === 'level_21', `${from} to Level 22, the Bot to 6,0: Level 21`, { from: `${at.at} ${at.blocks}`, to: s }); await shot(`${from}-to-21`); }
} catch (e) { bad += 1; console.log('BAD ', e.message.slice(0, 600)); await shot('error').catch(() => {}); }
ok(!errors.length, 'page errors', errors.slice(0, 3));
await b.close(); console.log(bad ? `${bad} BAD` : 'ALL OK'); process.exitCode = bad ? 1 : 0;
