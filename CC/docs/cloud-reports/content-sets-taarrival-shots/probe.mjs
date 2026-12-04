// TAARR-1 probe: count arrival prints per activation / click, and the host events the iframe receives.
// argv: <mode>  mode = bus (as tapick's script) | tab (click the panel's tab like a user) | reactivate (bus x3)
import { chromium } from '/home/robert/CC/Archipelago-CC-wt-taarrival/node_modules/playwright/index.mjs';
import { takeBoxLock } from '/home/robert/CC/Archipelago-CC-wt-taarrival/scripts/procgen/boxLock.js';
const MODE = process.argv[2] || 'bus';
const OUT = '/tmp/claude-1000/s/038208736619/scratchpad';
takeBoxLock({ name: `taarrival probe ${MODE}`, kind: 'browser', repo: '/home/robert/CC/Archipelago-CC-wt-taarrival', waitSec: 1800 });
const ARR = 'Most rooms are on the way';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
await page.addInitScript(() => {
    if (!/textAdventureSubstrateWrapper/.test(location.href)) return;
    window.__evts = [];
    window.addEventListener('message', (e) => {
        let s; try { s = JSON.stringify(e.data); } catch { s = String(e.data); }
        const m = s.match(/regionChanged|loadRegion|rulesLoaded|snapshotUpdated|initialState/g);
        if (m) window.__evts.push({ t: Math.round(performance.now()), k: [...new Set(m)].join(','), s: s.slice(0, 700) });
    });
});
await page.goto('http://localhost:8137/frontend/index.html?rules=./presets/meta_trial/AP_1/AP_1_rules.json');
await page.waitForFunction(() => window.eventBus, null, { timeout: 60000 });
await page.waitForTimeout(5000);
const frameOf = () => page.frames().find((f) => /textAdventureSubstrateWrapper/.test(f.url()));
const count = async (label) => {
    const f = frameOf();
    if (!f) { console.log(label, 'no iframe'); return; }
    const r = await f.evaluate((ARR) => {
        const msgs = [...document.querySelectorAll('.tae-msg')].map((d) => d.textContent);
        const ev = window.__evts || [];
        const byKind = {}; for (const e of ev) byKind[e.k] = (byKind[e.k] || 0) + 1;
        return { arrivals: msgs.filter((m) => m.includes(ARR)).length, msgs: msgs.length, events: byKind };
    }, ARR);
    console.log(label, JSON.stringify(r));
};
await count('before-activate');
const activateBus = () => page.evaluate(() => window.eventBus.publish('ui:activatePanel', { panelId: 'textAdventureSubstrateWrapperPanel' }, 'tests'));
if (MODE === 'tab') {
    const tab = page.locator('.lm_tab', { hasText: /Text Adventure/i }).first();
    console.log('tabs matching', await page.locator('.lm_tab', { hasText: /Text Adventure/i }).count(),
        (await page.locator('.lm_tab .lm_title').allTextContents()).join(' | '));
    if (await tab.count()) await tab.click(); else await activateBus();
} else {
    await activateBus();
}
await page.waitForTimeout(5000);
await count('after-activate+5s');
const fl = page.frameLocator('iframe[src*="textAdventureSubstrateWrapper"]').first();
await fl.locator('text=Items:').first().waitFor({ timeout: 60000 });
await page.waitForTimeout(1500);
await count('items-visible+1.5s');
console.log('iframes:', page.frames().map((f) => f.url().replace(/^.*\/modules\//, '')).filter((u) => u && !u.startsWith('http')).join(' | '));
console.log('events so far:', (await frameOf().evaluate(() => window.__evts)).map((e) => `${e.t}:${e.k}`).join(' '));
if(0)console.log('regionChanged samples:', (await frameOf().evaluate(() => window.__evts.filter((e) => e.k.includes('regionChanged')).map((e) => e.t+' '+e.s.replace(/"(clientId|iframeId|windowId)":"[^"]*",?/g,'')))).join('\n'));
if (MODE === 'reactivate') {
    for (let i = 0; i < 2; i++) {
        await page.evaluate(() => window.eventBus.publish('ui:activatePanel', { panelId: 'regionsPanel' }, 'tests'));
        await page.waitForTimeout(800);
        await activateBus();
        await page.waitForTimeout(1500);
        await count(`reactivate-${i + 1}`);
    }
}
const f = frameOf();
const before = await f.evaluate(() => (window.__evts || []).length);
console.log('narrator matches', await fl.locator('text=Narrator').count());
const clicked = await f.evaluate(() => { const a=[...document.querySelectorAll('a,span,button,[data-item-id]')].filter(e=>/Narrator/.test(e.textContent) && e.children.length===0).pop(); if(!a) return null; a.click(); return a.outerHTML.slice(0,200); });
console.log('clicked', clicked);
await page.waitForTimeout(1500);
await count('after-click+1.5s');
const ev = await f.evaluate((n) => (window.__evts || []).slice(n), before);
console.log('events during click:', JSON.stringify(ev, null, 0).slice(0, 2000));
const all = await f.evaluate(() => window.__evts || []);
console.log('all events:', all.map((e) => `${e.t}:${e.k}`).join(' '));
await page.locator('iframe[src*="textAdventureSubstrateWrapper"]').first().screenshot({ path: `${OUT}/probe-${MODE}-clicked.png` });
await page.waitForTimeout(3000);
await count('after-click+4.5s');
console.log('pageerrors', errs.length, errs.slice(0, 3));
await browser.close();
