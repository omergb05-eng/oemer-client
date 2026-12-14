#!/usr/bin/env node
// Browser smoke test (Playwright + Chromium, headless).
//   node tools/test/smoke.mjs [--file=dist/doenergame.html] [--baseline] [--shots] [--quick]
// Loads the game offline, records console errors / page errors, creates a fresh
// account, opens every reachable app, plays the shop, reloads and checks persistence.
// Exit code 1 on any NEW error (errors listed in docs/BASELINE.md as pre-existing are tolerated).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('Playwright not available — run `node --check` only. ' + e.message); process.exit(2); }

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const file = path.resolve(ROOT, args.file || 'dist/doenergame.html');
const outDir = path.join(ROOT, 'tools/test/out');
fs.mkdirSync(outDir, { recursive: true });
const baseline = !!args.baseline;
const shots = !!args.shots;
const url = 'file://' + file + '?debug=1&offline=1';

// Known harmless noise when running offline from file:// (network blocked)
const IGNORE = [/gstatic\.com/i, /firebase/i, /Failed to fetch/i, /ERR_FILE_NOT_FOUND/, /ERR_NAME_NOT_RESOLVED/, /ERR_INTERNET_DISCONNECTED/, /net::ERR_/, /version\.txt/, /unsplash/i, /Failed to load resource/];
const errors = [];
const log = (...a) => console.log('[smoke]', ...a);

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
// Block all network (the game must work offline)
await ctx.route(/^https?:\/\//, r => r.abort());
const page = await ctx.newPage();
page.on('console', m => { if (m.type() === 'error') { const t = m.text(); if (!IGNORE.some(r => r.test(t))) errors.push('console: ' + t); } });
page.on('pageerror', e => { const t = String(e && e.stack || e); if (!IGNORE.some(r => r.test(t))) errors.push('pageerror: ' + t.split('\n').slice(0, 3).join(' | ')); });

const t0 = Date.now();
await page.goto(url, { waitUntil: 'load', timeout: 120000 });
log('loaded in', Date.now() - t0, 'ms');
await page.waitForTimeout(1500);
const snap = async name => { if (shots) await page.screenshot({ path: path.join(outDir, name + '.png') }); };
await snap('00-start');

// Create a fresh account through the start screen
const hasStart = await page.isVisible('#startScreen:not(.hidden) #createAccountBtn').catch(() => false);
if (hasStart) {
  await page.fill('#newAccountName', 'Smoke');
  await page.click('#createAccountBtn');
  await page.waitForTimeout(1200);
}
await snap('01-home');

// Reachability: icons on home
const icons = await page.$$eval('#screen-home [data-app]', bs => bs.map(b => ({ app: b.dataset.app, hidden: b.classList.contains('hidden') || !!b.dataset.gone || getComputedStyle(b).display === 'none' })));
const screens = await page.$$eval('.screen', s => s.map(x => x.id.replace('screen-', '')));
fs.writeFileSync(path.join(outDir, 'reachability.json'), JSON.stringify({ icons, screens }, null, 2));

// Open every visible app icon on home (unique), then go home
const apps = [...new Set(icons.filter(i => !i.hidden).map(i => i.app))];
const opened = [];
for (const app of apps) {
  await page.evaluate(a => { const b = document.querySelector('#screen-home [data-app="' + a + '"]'); if (b) b.click(); }, app);
  await page.waitForTimeout(app === 'mobile' ? 1500 : 500);
  const active = await page.$eval('.screen.active', s => s.id).catch(() => '?');
  opened.push({ app, active });
  await snap('app-' + app);
  // close Ömobile window if open, then go home
  await page.evaluate(() => { const h = document.querySelector('.screen.active [data-home]'); if (h) h.click(); });
  await page.waitForTimeout(250);
  await page.evaluate(() => { document.querySelectorAll('#omWin, .omWin').forEach(w => { const x = w.querySelector('button'); }); });
}
log('opened apps:', opened.map(o => `${o.app}->${o.active.replace('screen-', '')}`).join(', '));

// Play the shop
if (!baseline) {
  const r = await page.evaluate(async () => {
    if (!window.DG || !DG.debug) return { err: 'no DG.debug' };
    return await DG.debug.smokePlay();
  });
  log('shop play:', JSON.stringify(r));
  if (r && r.err) errors.push('shop: ' + r.err);
  await snap('10-shop');
} else {
  // legacy: open doener, accept + build an order by clicking highlighted ingredients
  await page.evaluate(() => document.querySelector('#screen-home [data-app="doener"]').click());
  await page.waitForTimeout(400);
  for (let o = 0; o < 3; o++) {
    await page.evaluate(() => { const a = document.getElementById('acceptBtn'); if (a && a.style.display !== 'none') a.click(); });
    for (let i = 0; i < 20; i++) {
      const done = await page.evaluate(() => { const n = document.querySelector('#tray .ingredient.next'); if (n) { n.click(); return false; } return true; });
      if (done) break;
    }
    await page.evaluate(() => { const s = document.getElementById('sellBtn'); if (s && s.style.display !== 'none') s.click(); });
    await page.waitForTimeout(200);
    await page.evaluate(() => { const n = document.getElementById('nextBtn'); if (n && n.style.display !== 'none') n.click(); });
  }
  await snap('10-doener');
}
const moneyBefore = await page.$eval('#moneyCount', e => e.textContent).catch(() => '?');

// Reload and check persistence
await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
await page.waitForTimeout(800);
await page.reload({ waitUntil: 'load' });
await page.waitForTimeout(1500);
const resumed = await page.evaluate(() => { const b = document.querySelector('#accountPicker .accBtn'); if (b) { b.click(); return true; } return false; });
await page.waitForTimeout(1200);
const moneyAfter = await page.$eval('#moneyCount', e => e.textContent).catch(() => '?');
log('money before reload', moneyBefore, 'after', moneyAfter, 'resumed', resumed);
if (!baseline) {
  const pers = await page.evaluate(() => window.DG && DG.debug ? DG.debug.persistCheck() : { ok: false, err: 'no DG' });
  log('persistence:', JSON.stringify(pers));
  if (!pers.ok) errors.push('persistence: ' + (pers.err || JSON.stringify(pers)));
}
await snap('20-after-reload');

// Small-screen layout check
await page.setViewportSize({ width: 360, height: 640 });
await page.waitForTimeout(400);
const overflow = await page.evaluate(() => {
  const bad = [];
  document.querySelectorAll('#phone, #screens, .screen.active, #hud').forEach(e => { if (e.scrollWidth > e.clientWidth + 2) bad.push(e.id || e.className); });
  return bad;
});
if (overflow.length) log('horizontal overflow at 360px:', overflow.join(','));
await snap('30-360');

await browser.close();
const result = { file: path.relative(ROOT, file), errors, opened, overflow, moneyBefore, moneyAfter };
fs.writeFileSync(path.join(outDir, baseline ? 'baseline.json' : 'smoke.json'), JSON.stringify(result, null, 2));
if (errors.length) { console.log('[smoke] ERRORS:\n  ' + errors.join('\n  ')); }
console.log(errors.length ? `[smoke] FAILED (${errors.length} errors)` : '[smoke] PASSED');
process.exit(errors.length && !baseline ? 1 : 0);
