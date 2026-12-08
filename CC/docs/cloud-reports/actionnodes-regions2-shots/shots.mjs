// AN-REGIONS-2 screenshots (from AN-REC-5's shots.mjs): The Last Tide (the first ActionNodes world with regions) played
// by the Playback Bot in Loop mode with the real Mystery Game page framed, at the instant pace; after the run (every
// loop, at least two): (1) the framed page, its loop tabs; (2) the Region Graph with the AN region boxes (one per region,
// per group); (3) the Resources panel's "You are at …" line. No story text: inside the page every text is made invisible
// (transparent glyphs, no shadow: a blur left names legible) except the loop tabs and the observations' loop marks.
// usage: node shots.mjs <worktree> <port> <outdir>
import { createRequire } from 'node:module';
const [wt, port, out] = process.argv.slice(2);
const require = createRequire(`${wt}/package.json`);
const { chromium } = require('@playwright/test');
const { takeBoxLock } = await import(`${wt}/scripts/procgen/boxLock.js`);
takeBoxLock({ name: 'actionnodes-regions2 shots.mjs', kind: 'browser', repo: wt, waitSec: 3600 });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
page.on('dialog', (d) => d.accept());
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`http://localhost:${port}/frontend/?game=action_nodes_last_tide&seed=1`, { waitUntil: 'load', timeout: 180000 });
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
console.log('kept', JSON.stringify(loops.kept), 'observations', JSON.stringify(loops.obs));
console.log('tabs drawn', JSON.stringify(await frame.evaluate(() => [...document.querySelectorAll('.loop-tabs [data-loop]')].map((e) => e.dataset.loop))));
// Every text in the page made invisible (not blurred: a blur left words legible), but the loop tabs and marks.
await frame.addStyleTag({ content: '*{color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important;border-bottom-color:transparent!important}'
    + ' .loop-tabs,.loop-tabs *,.day-tag{color:#000!important;text-shadow:none!important}'
    + ' .loop-tabs button,[data-obs-loop],.day-tag[data-present]{background:#ffe9a8!important}' });
await frame.evaluate(() => document.querySelector('.loop-tabs')?.scrollIntoView({ block: 'center' }));
await page.waitForTimeout(600);
await page.screenshot({ path: `${out}/1-page-after-the-loops.png` });
await frame.locator('.loop-tabs').first().screenshot({ path: `${out}/1b-loop-tabs-close.png` });
// The Region Graph: its AN region boxes (cytoscape, read for the log; the shot is the panel).
await page.evaluate(async (b) => (await import(b)).default.publish('ui:activatePanel', { panelId: 'regionGraphPanel' }, 'shots'), '/frontend/app/core/eventBus.js');
await page.locator('.lm_tab', { hasText: 'Region Graph' }).first().click().catch((e) => console.log('rg tab', String(e)));
await page.waitForTimeout(3000);
const boxes = await page.evaluate(() => {
    const cy = document.querySelector('.region-graph-panel-container div[id^="cy-"]')?._cyreg?.cy;
    if (!cy) return null;
    cy.fit(undefined, 30);
    return cy.nodes().filter((n) => n.data('alwaysBoxed') === true).map((n) => ({ box: n.data('label'), members: cy.nodes().filter((m) => m.data('parent') === n.id()).map((m) => m.id()) }));
});
console.log('region boxes', JSON.stringify(boxes));
await page.waitForTimeout(1500);
const rg = page.locator('.region-graph-panel-container').first();
await rg.screenshot({ path: `${out}/2-region-graph-boxes.png` }).catch(async (e) => { console.log('rg', String(e)); await page.screenshot({ path: `${out}/2-region-graph-boxes.png` }); });
// The Resources panel's place line.
await page.evaluate(async (p) => { const m = (await import(p)).default; if (!m.getPanelByComponentType?.('resourcesPanel')) await m.createPanelForComponent('resourcesPanel', 'Resources', 1); }, '/frontend/app/core/panelManager.js');
await page.locator('.lm_tab', { hasText: 'Resources' }).first().click().catch((e) => console.log('res tab', String(e)));
await page.waitForTimeout(1500);
console.log('place line', JSON.stringify(await page.evaluate(() => document.querySelector('[data-testid="resources-place"]')?.textContent ?? null)));
await page.locator('.resources-panel').first().screenshot({ path: `${out}/3-resources-place.png` }).catch((e) => console.log('res', String(e)));
console.log('bot', await page.evaluate(async (p) => (await import(p)).getActivePanel?.()?.getBot?.()?.getStatus?.() ?? '', mod('playbackBot/index.js')));
console.log('page errors', errors.length, JSON.stringify(errors.slice(0, 5)));
await browser.close();
