#!/usr/bin/env node
// End-to-end flow test for v2 systems (Playwright, headless, offline).
//   node tools/test/flows.mjs [--shots]
// Drives real UI paths: chapters, boss, rebirth (Prestige), Mastery Tree, Bank, Delivery, Lab,
// Amora → wedding → kid → Legacy handover, language switch, reload persistence, old-save migration.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const out = path.join(ROOT, 'tools/test/out'); fs.mkdirSync(out, { recursive: true });
const shots = process.argv.includes('--shots');
const url = 'file://' + path.join(ROOT, 'dist/doenergame.html') + '?debug=1&offline=1';
const IGNORE = [/gstatic/i, /firebase/i, /Failed to fetch/i, /net::ERR_/, /Failed to load resource/, /version\.txt/, /unsplash/i];
const errors = [], results = [];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route(/^https?:\/\//, r => r.abort());
const page = await ctx.newPage();
page.on('console', m => { if (m.type() === 'error' && !IGNORE.some(r => r.test(m.text()))) errors.push('console: ' + m.text().slice(0, 300)); });
page.on('pageerror', e => { const t = String(e && e.stack || e); if (!IGNORE.some(r => r.test(t))) errors.push('pageerror: ' + t.split('\n').slice(0, 3).join(' | ')); });
const snap = async n => { if (shots) await page.screenshot({ path: path.join(out, 'flow-' + n + '.png') }); };
const ev = (f, a) => page.evaluate(f, a);
const wait = ms => page.waitForTimeout(ms);
const check = (name, ok, info) => { results.push({ name, ok: !!ok, info }); console.log((ok ? '  ok  ' : '  FAIL') + ' ' + name + (info !== undefined ? ' ' + JSON.stringify(info) : '')); };
const click = async (sel) => ev(s => { const b = document.querySelector(s); if (!b) return false; b.click(); return true; }, sel);
const modalYes = async () => { await wait(250); return click('.dg-ov.in .dg-mact .dg-btn.pri, .dg-ov .dg-mact .dg-btn.pri'); };

await page.goto(url, { waitUntil: 'load', timeout: 120000 }); await wait(1200);
await page.fill('#newAccountName', 'Flow'); await page.click('#createAccountBtn'); await wait(1500);
check('v2 booted', await ev(() => !!(window.DG && DG.S && DG.debug.selfCheck().ok)));

// --- Chapter 1 goals via real play: open shop, give cash, buy staff/upgrades
await ev(() => DG.debug.give(5e4)); await ev(() => DG.go('doener')); await wait(500);
await click('.dg-actions [data-act="upg"]'); await wait(300);
for (let i = 0; i < 6; i++) await click('.dg-sheet [data-act="buy"]:not([disabled])');
await click('.dg-sheet .dg-x'); await wait(250);
check('upgrades bought', await ev(() => Object.values(DG.S.shop.upg).reduce((a, b) => a + b, 0) >= 3));
await snap('shop');

// --- Chapter progression + boss
await ev(() => DG.debug.skipTo(3)); await wait(300);
check('skip to ch3', await ev(() => DG.S.prog.ch === 3));
check('bank unlocked ch3', await ev(() => !DG.apps.bank.lock()));
await ev(() => DG.prog.chapterSheet()); await wait(300); await snap('chapters');
const bossBtn = await click('.dg-sheet [data-act="boss"]:not([disabled])');
check('chapter sheet renders', await ev(() => !!document.querySelector('.dg-sheet .dg-chap')), { bossBtn });
await ev(() => document.querySelectorAll('.dg-ov').forEach(o => o.remove()));

// --- Boss: chapter-1 boss through the real start modal, then served customers count up
const boss = await ev(async () => {
  const B = DG.debug.data.BOSSES[0]; const S = DG.S; DG.debug.skipTo(B.ch || 1); DG.debug.give(1e5);
  DG.go('doener'); await new Promise(r => setTimeout(r, 200));
  document.querySelector('.dg-actions [data-act="staff"]').click(); await new Promise(r => setTimeout(r, 250));
  { const h = document.querySelector('.dg-sheet [data-act="hire"]:not([disabled])'); if (h) h.click(); await new Promise(r => setTimeout(r, 120)); }
  for (let i = 0; i < 3; i++) { const b = document.querySelector('.dg-sheet [data-act="basic"]:not([disabled])'); if (b) b.click(); await new Promise(r => setTimeout(r, 80)); }
  document.querySelectorAll('.dg-ov').forEach(o => o.remove());
  // staff slots are limited early on: top up with copies of the hired cook (test-only shortcut)
  while (S.shop.staff.length < ((B.need || {}).staff || 0) && S.shop.staff[0]) S.shop.staff.push(Object.assign({}, S.shop.staff[0], { id: 'flow' + S.shop.staff.length }));
  // satisfy readiness: rating + staff + previous goals
  S.shop.rating = 5; const rd0 = DG.prog.bossReady(B);
  DG.prog.startBoss(B.id); await new Promise(r => setTimeout(r, 250));
  const yes = document.querySelector('.dg-ov .dg-mact .dg-btn.pri'); if (yes) yes.click();
  await new Promise(r => setTimeout(r, 300));
  const started = !!DG.boss, need = DG.boss ? DG.boss.need : 0;
  for (let i = 0; i < need + 2 && DG.boss; i++) DG.emit('served', { hands: false, pay: 1 });
  await new Promise(r => setTimeout(r, 300));
  document.querySelectorAll('.dg-ov').forEach(o => o.remove());
  return { rd0: rd0.ok ? true : rd0.why, started, need, won: !!S.prog.bosses[B.id] };
});
check('boss challenge start → win', boss.started && boss.won, boss);
await ev(() => DG.debug.skipTo(3));

// --- Shop extras: campaign raises traffic; trending dish exists from ch2
const sx = await ev(async () => {
  DG.debug.give(1e6); const m0 = DG.m ? DG.m.cpm : 0; DG.shopX.runCampaign('flyer'); await new Promise(r => setTimeout(r, 1300));
  return { active: !!DG.shopX.active(), mod: DG.trafficMod(), cpm0: m0, cpm1: DG.m ? DG.m.cpm : 0, trend: (DG.shopX.trend() || {}).id || null };
});
check('campaign boosts traffic, trending dish set', sx.active && sx.mod > 1 && sx.cpm1 > sx.cpm0 && !!sx.trend, sx);

// --- Economy Bridge
const br = await ev(() => DG.debug.bridgeTest());
check('economy bridge caps side income, escrow pays next day', br.lossless && br.kept <= br.cap + 1 && br.escrowed > 0 && br.paidNextDay > 0, br);

const jk = await ev(() => DG.jailKeep(10000));
check('jail keeps ≥ ~75% of cash minus 1 idle day (D-015)', jk.keep + jk.lost === 10000 && jk.keep >= 0 && jk.lost >= 2500, jk);

// --- Bank
await ev(() => DG.go('bank')); await wait(300);
const sav0 = await ev(() => DG.S.bank.savings);
await click('#screen-bank [data-act="dep"]'); await wait(200);
check('bank deposit', await ev(s => DG.S.bank.savings > s, sav0)); await snap('bank');
// --- Delivery
await ev(() => DG.go('delivery')); await wait(1500);
check('delivery renders', await ev(() => !!document.querySelector('#screen-delivery .dg-body').children.length)); await snap('delivery');
// --- Lab (ch5)
await ev(() => { DG.debug.skipTo(5); DG.S.cur.knowhow = 500; DG.debug.give(1e7); }); await ev(() => DG.go('lab')); await wait(300);
const labStart = await click('#screen-lab [data-act="rs"]:not([disabled])'); await wait(200);
check('lab research starts', await ev(() => !!DG.S.lab.active), { labStart }); await snap('lab');

// --- Rebirth via Prestige (and legacy PayPal button redirect)
await ev(() => { DG.S.run.earned = Math.max(DG.S.run.earned, 5e7); });
await ev(() => DG.go('paypal')); await wait(400);
await click('#ppRebirthBtn'); await wait(500);
check('PayPal rebirth → Prestige', await ev(() => document.getElementById('screen-prestige').classList.contains('active')));
const st0 = await ev(() => ({ stars: DG.S.prestige.stars, rb: DG.S.prestige.rebirths }));
await click('#screen-prestige [data-act="rb"]'); await modalYes(); await wait(600);
const st1 = await ev(() => ({ stars: DG.S.prestige.stars, rb: DG.S.prestige.rebirths, legacyRb: DG.debug.legacyRebirth ? DG.debug.legacyRebirth() : null, ch: DG.S.prog.ch, tier: DG.S.shop.tier }));
check('rebirth grants stars', st1.stars > st0.stars && st1.rb === st0.rb + 1, { st0, st1 }); await snap('rebirth');
await ev(() => document.querySelectorAll('.dg-cere').forEach(o => o.remove()));
await click('#screen-prestige [data-act="node"]'); await wait(200);
check('mastery node bought', await ev(() => Object.values(DG.S.prestige.tree).some(v => v > 0))); await snap('tree');

// --- Family: Amora → wedding → kid → legacy handover
await ev(() => DG.go('amora')); await wait(300); await snap('amora');
check('amora renders', await ev(() => document.querySelector('#screen-amora .dg-body').innerHTML.length > 50));
await click('#screen-amora [data-act="profile"]'); await wait(300);
const am = await ev(() => { const t = document.querySelector('#screen-amora').innerText; return { cands: (DG.S.family.candidates || []).length, bad: /undefined|NaN/.test(t), sample: t.slice(0, 160) }; });
check('amora candidates render without undefined', am.cands > 0 && !am.bad, am);
await ev(() => DG.go('family')); await wait(300);
const fr = await ev(() => DG.debug.familyRun()); await wait(300);
check('family run (partner, wedding, kid)', fr.join(',').includes('married=true') && fr.join(',').includes('teen=true'), fr);
await ev(() => document.querySelectorAll('.dg-cere').forEach(o => o.remove()));
await ev(() => DG.go('home')); await ev(() => DG.go('family')); await wait(300); await snap('family');
const fam = await ev(() => { const t = document.querySelector('#screen-family').innerText; return { bad: (t.match(/.{0,30}(undefined|NaN).{0,30}/) || [null])[0], teen: /Teen/.test(t) }; });
check('family screen renders kid stage without undefined', !fam.bad && fam.teen, fam);
const gen0 = await ev(() => DG.S.profile.gen | 0);
await click('#screen-family [data-act="legacy"]'); await modalYes(); await wait(600);
check('legacy handover', await ev(g => (DG.S.profile.gen | 0) === g + 1 && DG.S.prog.ch === 1 && Object.keys(DG.S.prestige.legacy).length > 0, gen0)); await snap('legacy');
await ev(() => document.querySelectorAll('.dg-cere').forEach(o => o.remove()));

// --- Language switch, every v2 screen renders in EN and DE
for (const lang of ['en', 'de']) {
  await ev(l => { DG.S.settings.lang = l; }, lang);
  const bad = await ev(async () => { const bad = []; for (const id of Object.keys(DG.apps)) { try { DG.go(id); await new Promise(r => setTimeout(r, 120)); const s = document.getElementById('screen-' + id); if (!s || !s.classList.contains('active')) bad.push(id + ':inactive'); else if (/undefined|NaN/.test(s.innerText)) bad.push(id + ':' + (s.innerText.match(/.{0,20}(undefined|NaN).{0,20}/) || [''])[0]); } catch (e) { bad.push(id + ':' + e.message); } } DG.go('home'); return bad; });
  check('all v2 screens render (' + lang + ')', bad.length === 0, bad);
}

// --- Rich-state render sweep: every v2 screen and every shop sheet, late game + family
const sweep = await ev(async () => {
  const bad = [], sl = ms => new Promise(r => setTimeout(r, ms));
  const scan = (name, root) => { if (!root) return; const t = root.innerText || ''; const m = t.match(/.{0,25}(undefined|NaN|\[object Object\]).{0,25}/); if (m) bad.push(name + ': ' + m[0].replace(/\n/g, ' ')); };
  DG.debug.give(1e9); DG.debug.familyRun(); DG.debug.skipTo(9); DG.S.cur.knowhow = 999;
  for (const lang of ['de', 'en']) {
    DG.S.settings.lang = lang;
    for (const id of Object.keys(DG.apps)) { DG.go(id); await sl(150); scan(lang + ':' + id, document.getElementById('screen-' + id)); }
    DG.go('doener'); await sl(200);
    for (const a of ['upg', 'staff', 'menu', 'locs', 'more']) {
      document.querySelector('.dg-actions [data-act="' + a + '"]').click(); await sl(200);
      const sh = document.querySelector('.dg-sheet'); scan(lang + ':sheet-' + a, sh);
      if (sh) for (const tb of [...sh.querySelectorAll('[data-tab]')]) { tb.click(); await sl(80); scan(lang + ':sheet-' + a + '/' + tb.dataset.tab, document.querySelector('.dg-sheet')); }
      DG.ui.closeSheets(); await sl(200);
    }
    DG.prog.chapterSheet(); await sl(200); scan(lang + ':chapters', document.querySelector('.dg-sheet')); DG.ui.closeSheets(); await sl(200);
    DG.go('home'); await sl(300); scan(lang + ':home-widgets', document.getElementById('dgWidgets')); scan(lang + ':banner', document.getElementById('dgGoal'));
    DG.go('settings'); await sl(200); scan(lang + ':settings', document.getElementById('dgSettings'));
  }
  DG.S.settings.lang = 'de'; DG.go('home');
  return bad;
});
check('rich-state sweep: no undefined/NaN in any v2 screen or sheet (DE+EN)', sweep.length === 0, sweep.slice(0, 12));

// --- Persistence after reload
const before = await ev(() => ({ gen: DG.S.profile.gen, stars: DG.S.prestige.stars, rb: DG.S.prestige.rebirths }));
await ev(() => { DG.save(); try { saveCurrentAccount && saveCurrentAccount(); } catch (e) { } window.dispatchEvent(new Event('pagehide')); }); await wait(800);
await page.reload({ waitUntil: 'load' }); await wait(1500);
await click('#accountPicker .accBtn'); await wait(1500);
const after = await ev(() => ({ gen: DG.S.profile.gen, stars: DG.S.prestige.stars, rb: DG.S.prestige.rebirths }));
check('state persists across reload', JSON.stringify(before) === JSON.stringify(after), { before, after });

// --- Old (pre-v2) save migration: strip v2 from a save, reload, expect veteran start + backup
const mig = await ev(() => DG.debug.migrateTest(12345, 3)).catch(e => ({ err: e.message }));
check('pre-v2 save migrates (veteran, backup, no money loss)', mig && !mig.err && mig.veteran && mig.backup && mig.ch >= 2 && mig.money >= 12345 && mig.rebirthLevel >= 3, mig);

await snap('end');
await browser.close();
const failed = results.filter(r => !r.ok);
fs.writeFileSync(path.join(out, 'flows.json'), JSON.stringify({ results, errors }, null, 2));
if (errors.length) console.log('ERRORS:\n  ' + errors.join('\n  '));
console.log(failed.length || errors.length ? `[flows] FAILED (${failed.length} checks, ${errors.length} errors)` : `[flows] PASSED (${results.length} checks)`);
process.exit(failed.length || errors.length ? 1 : 0);
