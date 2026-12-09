// AN-COUNTTEN-1 screenshots (from AN-REGIONS-2's shots.mjs): Count at Ten played by the Playback Bot in Loop mode with
// the real Mystery Game page framed, at the instant pace; after the run (every loop, at least two): (1) the framed page,
// its loop tabs. No regions, so no Region Graph or Resources shot. No story text: inside the page every text is made
// invisible (transparent glyphs, no shadow) except the loop tabs and the observations' loop marks.
// usage: node shots.mjs <worktree> <port> <outdir>
import { createRequire } from 'node:module';
const [wt, port, out] = process.argv.slice(2);
const require = createRequire(`${wt}/package.json`);
const { chromium } = require('@playwright/test');
const { takeBoxLock } = await import(`${wt}/scripts/procgen/boxLock.js`);
takeBoxLock({ name: 'actionnodes-countten1 shots.mjs', kind: 'browser', repo: wt, waitSec: 3600 });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
page.on('dialog', (d) => d.accept());
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`http://localhost:${port}/frontend/?game=action_nodes_count_at_ten&seed=1`, { waitUntil: 'load', timeout: 180000 });
const mod = (p) => `/frontend/modules/${p}`;
async function until(label, fn, arg, ms = 300000) {
    const end = Date.now() + ms;
    while (Date.now() < end) {
        try { if (await page.evaluate(fn, arg)) return; } catch { /* booting */ }
        await page.waitForTimeout(500);
    }
    throw new Error(`timed out: ${label}`);
}
await until('runtime', async (rt) => (await import(rt)).getActionNodesRuntime().isLoaded(), mod('actionNodes/actionNodesRuntime.js'));
await page.waitForTimeout(3000);
await page.evaluate(async (paths) => {
    window.__shot = { states: [] };
    const bus = (await import(paths.bus)).default;
    bus.subscribe('mystery:state', (s) => window.__shot.states.push(s), 'shots');
    const sm = (await import(paths.settings)).default;
    await sm.updateSetting(paths.paceKey, 'instant', { persist: false });
    await window.moduleManagerApi.enableModule('mysteryArchipelago');
}, { bus: '/frontend/app/core/eventBus.js', settings: '/frontend/app/core/settingsManager.js',
    paceKey: (await page.evaluate(async (p) => (await import(p)).BOT_SOLVE_PACE_SETTING, mod('mysteryArchipelago/mysteryPage.js'))) });
await until('page asked', () => window.__shot.states.length > 0);
await page.evaluate(async (paths) => {
    const bus = (await import(paths.bus)).default;
    bus.publish('ui:activatePanel', { panelId: 'playbackBotPanel' }, 'shots');
}, { bus: '/frontend/app/core/eventBus.js' });
await until('bot panel', async (p) => !!(await import(p)).getActivePanel()?.getBot?.(), mod('playbackBot/index.js'));
await page.evaluate(async (p) => { const bot = (await import(p)).getActivePanel().getBot(); bot.refresh(); await bot.play(); }, mod('playbackBot/index.js'));
await until('bot finished', async (p) => ((await import(p)).getActivePanel().getBot().getStatus() || '').startsWith('finished'),
    mod('playbackBot/index.js'), 240000);
await page.locator('.lm_tab', { hasText: 'Mystery Game' }).first().click().catch((e) => console.log('tab', String(e)));
await page.waitForTimeout(1500);
const frame = page.frames().find((f) => f.url().includes('mystery-clue-game'));
const loops = await frame.evaluate(() => ({ record: window.__loops.record(), kept: window.__loops.kept(), obs: window.__loops.observations() }));
console.log('record', JSON.stringify(loops.record));
// Observation ids are not printed (one carries a case name that was not OK'd): only how many are placed, by loop.
const placed = Object.values(loops.obs).filter((l) => Number.isInteger(l));
console.log('kept', JSON.stringify(loops.kept), 'observations placed', placed.length, 'of', Object.keys(loops.obs).length, 'by loop', JSON.stringify(placed.reduce((m, l) => ({ ...m, [l]: (m[l] ?? 0) + 1 }), {})));
console.log('tabs drawn', JSON.stringify(await frame.evaluate(() => [...document.querySelectorAll('.loop-tabs [data-loop]')].map((e) => e.dataset.loop))));
// Every text in the page made invisible (not blurred: a blur left words legible), but the loop tabs and marks.
await frame.addStyleTag({ content: '*{color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important;border-bottom-color:transparent!important}'
    + ' .loop-tabs,.loop-tabs *,.day-tag{color:#000!important;text-shadow:none!important}'
    + ' .loop-tabs button,[data-obs-loop],.day-tag[data-present]{background:#ffe9a8!important}' });
await page.waitForTimeout(600);
await page.screenshot({ path: `${out}/1-page-after-the-loops.png` });
await frame.locator('.loop-tabs').first().screenshot({ path: `${out}/1b-loop-tabs-close.png` });
console.log('bot', await page.evaluate(async (p) => (await import(p)).getActivePanel?.()?.getBot?.()?.getStatus?.() ?? '', mod('playbackBot/index.js')));
console.log('page errors', errors.length, JSON.stringify(errors.slice(0, 5)));
await browser.close();
