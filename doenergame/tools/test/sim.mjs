#!/usr/bin/env node
// Economy simulator (Part 5.11). Runs the PURE v2 modules in Node and plays the whole
// campaign with three player profiles. Writes docs/sim-report.md.
//   node tools/test/sim.mjs [--quiet] [--profile=median] [--seed=1]
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
export function loadPure() {
  const order = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/js/v2/_order.json'), 'utf8')).filter(f => f.startsWith('pure/') && !f.includes('p00-head'));
  const DGP = {};
  for (const f of order) new Function('DGP', fs.readFileSync(path.join(ROOT, 'src/js/v2', f), 'utf8'))(DGP);
  return DGP;
}
const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const DGP = loadPure();
const { data: D, econ: X, act: A, K } = DGP;

const PROFILES = {
  fast: { sideSpend: 0.2, label: 'Fast Optimiser', active: 0.92, skill: 0.6, every: 2, roi: 1.0, rebirthAt: 0.6, offline: 0, combo: 1.7 },
  median: { sideSpend: 0.3, label: 'Median', active: 0.72, skill: 0.42, every: 5, roi: 0.6, rebirthAt: 1.0, offline: 0, breaks: 3, combo: 1.45 },
  relaxed: { sideSpend: 0.4, label: 'Relaxed', active: 0.5, skill: 0.3, every: 9, roi: 0.35, rebirthAt: 1.5, offline: 8, combo: 1.25 },
};
const BIZ = [{ cost: 2.5e7, roiDays: 40 }, { cost: 9e7, roiDays: 50 }, { cost: 4e8, roiDays: 60 }];

function simulate(pk, seed) {
  const P = PROFILES[pk];
  const r = X.rng(seed);
  const S = A.newState(0, { seed });
  let cash = 0;
  const SPENT = {}; const W = { cash: () => cash, add: (n, tag) => { if (n < 0) SPENT[tag || '?'] = (SPENT[tag || '?'] || 0) - n; cash += n; if (n > 0) S.run.earned += n; } };
  const T = { t: 0, active: 0, chapters: {}, rebirths: [], purchases: 0, lastBuy: 0, gaps: [], maxGap: 0, gapOver: { 60: 0, 300: 0, 720: 0 }, kh: 0, biz: [], log: [] };
  let E = X.effects(S), lastE = -1, m = null;
  const day = () => Math.floor(T.t / 600), hour = () => Math.floor((T.t % 600) / 25);
  let lastDay = 0, dayRev = 0, rushWas = false, bossReady = {}, research = null;
  const netWorth = () => X.netWorth(S, cash) + T.biz.reduce((a, b) => a + b.cost * 0.8, 0);
  const ext = () => ({ netWorth: netWorth(), businesses: T.biz.length });
  const dt = 1;
  const MAX_T = 9 * 3600;
  let offlineNext = P.offline ? 3600 * 1.5 : Infinity;
  while (T.t < MAX_T && !S.prog.done[10]) {
    T.t += dt; T.active += dt;
    S._now = T.t * 1000;
    if ((T.t | 0) % 5 === 0 || lastE < 0) { E = X.effects(S); lastE = T.t; }
    const h = hour();
    const rush = (h >= 12 && h < 14) || (h >= 18 && h < 21);
    const active = r() < P.active;
    m = X.model(S, { E, tod: X.timeOfDay(h), rush, player: active ? P.skill : 0, combo: active ? P.combo : 1, eventMult: 1 });
    const inc = (active ? m.activePerSec : m.idlePerSec) + T.biz.reduce((a, b) => a + b.cost / (b.roiDays * 600), 0);
    W.add(inc * dt, 'shop'); T.budget = (T.budget || 0) + inc * dt * P.sideSpend; dayRev += inc * dt;
    const served = m.arrival * (active ? m.servedFrac : m.autoFrac) * dt;
    A.st(S, 'served', served);
    if (active) { A.st(S, 'perfects', P.skill * 0.6 * dt); const main = m.mix.mains[Math.floor(r() * m.mix.mains.length)]; if (main && r() < P.skill * 0.6) A.addMastery(S, E, main.id, 1); }
    // rating drifts toward service quality
    const target = Math.min(5, 2.6 + 2.3 * (active ? m.servedFrac : m.autoFrac) + (m.q - 0.6) * 0.8);
    S.shop.rating += (target - S.shop.rating) * 0.002 * dt;
    S.shop.repXp += served * (1 + (E.repGain || 0));
    if (rushWas && !rush) A.st(S, 'rushes');
    rushWas = rush;
    T.kh += dt / 60 * (0.6 + 0.25 * S.shop.staff.filter(s => s.role === 'head_chef').length);
    if (day() !== lastDay) { A.closeDay(S, W, E, lastDay, dayRev, { incomePerDay: m.idlePerSec * 600 }); lastDay = day(); dayRev = 0; if (S.prog.ch >= 3) A.st(S, 'questsDone', 2); }
    // Talent pool
    if (S.shop.poolDay !== day()) A.refreshPool(S, E, r, day());
    // ---- decisions ----
    if ((T.t | 0) % P.every === 0) decide();
    // bosses: win after readiness + 90 s
    for (const B of D.BOSSES) {
      if (S.prog.bosses[B.id] || S.prog.ch < B.ch) continue;
      if (B.after && !S.prog.bosses[B.after]) continue;
      const ok = (!B.need.rating || S.shop.rating >= B.need.rating - 0.1) && (!B.need.staff || S.shop.staff.length >= B.need.staff) && (!B.need.locations || S.locs.length >= B.need.locations) && (!B.need.mastery || D.MENU.filter(d => X.masteryLvl(S, d.id) >= 1).length >= B.need.mastery);
      if (!ok) continue;
      bossReady[B.id] = (bossReady[B.id] || 0) + dt;
      if (bossReady[B.id] > 120) { S.prog.bosses[B.id] = 1; A.st(S, 'bossWins'); W.add(m.activePerSec * 60 * B.reward.cash, 'boss'); T.log.push(`${(T.t / 60).toFixed(0)}m boss ${B.id}`); }
    }
    // family: optional goals + heir (median player plays the family layer)
    if (S.prog.ch >= 4 && !A._dated) { A.st(S, 'dates'); A._dated = 1; }
    if (S.prog.ch >= 10 && !S.family.heir) { S.family.heir = 'kid'; }
    const C = A.chapterCheck(S, ext());
    if (C) { T.chapters[C.id] = T.t; if (C.reward.cash) W.add(C.reward.cash, 'chapter'); if (C.reward.knowhow) T.kh += C.reward.knowhow; T.log.push(`${(T.t / 60).toFixed(1)}m ch${C.id} done nw=${fmt(netWorth())}`); }
    // offline gaps (relaxed profile)
    if (T.t > offlineNext) {
      const off = X.offline(S, E, P.offline * 3600000, m.idlePerSec);
      W.add(off.cash, 'offline'); offlineNext = T.t + 3600 * 1.2;
      T.log.push(`${(T.t / 60).toFixed(0)}m offline +${fmt(off.cash)}`);
    }
    if ((T.t | 0) % 600 === 0) T.log.push(`${(T.t / 60).toFixed(0)}m  act/s=${fmt(m.activePerSec)} idle/s=${fmt(m.idlePerSec)} cpm=${m.cpm.toFixed(1)} basket=${m.basket.toFixed(1)} auto=${m.autoFrac.toFixed(2)} srv=${m.servedFrac.toFixed(2)} staff=${S.shop.staff.length} tier=${S.shop.tier} cash=${fmt(cash)} nw=${fmt(netWorth())} rating=${S.shop.rating.toFixed(2)} wages=${fmt(X.wagesPerDay(S, E))} ch=${S.prog.ch}`);
    if (process.env.DUMP && (T.t | 0) === +process.env.DUMP) { console.error(JSON.stringify(SPENT)); console.error(JSON.stringify(S.shop.upg), JSON.stringify(S.shop.staff.map(s => s.st + ":" + s.rar + ":" + s.lvl)), JSON.stringify(Object.fromEntries(Object.entries(E).filter(([k, v]) => typeof v === "number").map(([k, v]) => [k, +v.toFixed(3)])))); console.error(JSON.stringify(m, (k, v) => typeof v === "number" ? +v.toFixed(3) : v).slice(0, 1500)); }
    const gap = T.t - T.lastBuy;
    if (gap > T.maxGap) T.maxGap = gap;
  }
  function bought() { const g = T.t - T.lastBuy; T.gaps.push(g); for (const k in T.gapOver) if (g > +k) T.gapOver[k]++; T.lastBuy = T.t; T.purchases++; }
  function decide() {
    const options = [];
    const base = m.activePerSec || 1e-9;
    // upgrades: estimate ROI via a one-level model delta (cheap approximation: use effect weight)
    for (const u of D.UPGRADES) {
      if (u.ch > S.prog.ch || u.fam) continue;
      const n = S.shop.upg[u.id] | 0; if (n >= u.max) continue;
      const c = X.upCost(u, n); if (c > cash * 4) continue;
      options.push({ kind: 'upg', id: u.id, cost: c, w: Math.max(upgWeight(u, n) * 0.02, gainOf(() => { S.shop.upg[u.id] = n + 1; }, () => { S.shop.upg[u.id] = n; })) });
    }
    if (S.shop.staff.length < X.staffSlots(S, E) && S.shop.pool.length) {
      S.shop.pool.forEach((c, i) => {
        const cost = S.shop.staff.length ? X.hireCost(S, c.role, c.rarIdx) : 0;
        const kitchen = D.STATIONS.some(s => s.id === c.st);
        const empty = kitchen && !S.shop.staff.some(s => s.st === c.st);
        const g = gainOf(() => { S.shop.staff.push(Object.assign({ id: '_t', lvl: 1 }, c)); }, () => { S.shop.staff.pop(); });
        options.push({ kind: 'hire', i, cost, w: Math.max(g, kitchen ? (empty ? 0.3 : 0.01) : 0.005) });
      });
    }
    if (S.shop.staff.length && S.shop.staff.length < X.staffSlots(S, E)) {
      D.ROLES.filter(R => D.STATIONS.some(s => s.id === R.station) && X.stationOpen(S, R.station)).forEach(R => {
        const cost = X.hireCost(S, R.id, 0);
        const g = gainOf(() => { S.shop.staff.push({ id: '_t', role: R.id, st: R.station, rar: 'common', lvl: 1, traits: [] }); }, () => { S.shop.staff.pop(); });
        const Cg = D.CHAPTERS[S.prog.ch - 1], needStaff = Cg && Cg.goals.some(x => x.k === 'staff' && S.shop.staff.length < x.v);
        if (g > 0 || needStaff) options.push({ kind: 'basic', role: R.id, cost, w: needStaff ? Math.max(g, 1) : g });
      });
    }
    const TT = D.SHOP_TIERS[S.shop.tier]; if (TT && S.prog.ch >= TT.ch) options.push({ kind: 'tier', cost: TT.cost, w: 1.2 });
    D.LOCATIONS.forEach(L => { if (L.ch <= S.prog.ch && !S.locs.some(l => l.type === L.id) && S.locs.length < 8) options.push({ kind: 'loc', id: L.id, cost: X.locCost(S, E, L), w: 1 }); });
    S.locs.forEach(l => { const L = D.LOCATIONS.find(x => x.id === l.type); options.push({ kind: 'mgr', id: l.type, cost: X.mgrCost(L, l.mgr), w: l.mgr ? 0.5 : 3 }); });
    S.shop.staff.forEach(s => { if (D.STATIONS.some(x => x.id === s.st)) { const g = gainOf(() => { s.lvl++; }, () => { s.lvl--; }); if (g > 0) options.push({ kind: 'train', id: s.id, cost: X.trainCost(S, E, s), w: g }); } });
    if (S.prog.ch >= 7 && T.biz.length < BIZ.length) options.push({ kind: 'biz', cost: BIZ[T.biz.length].cost, w: 0.8 });
    if (S.prog.ch >= 5 && !research) { const L = D.LAB.find(n => !S.lab.done[n.id] && (!n.req || S.lab.done[n.req])); if (L && T.kh >= L.kh) options.push({ kind: 'lab', id: L.id, cost: L.cash, w: 1 }); }
    if (research && T.t >= research.until) { S.lab.done[research.id] = 1; A.st(S, 'research'); research = null; }
    // Save for chapter gates (tier / location / net worth): skip small stuff that delays the goal
    const C = D.CHAPTERS[S.prog.ch - 1];
    let goalCost = 0;
    if (C) for (const g of C.goals) {
      if (g.k === 'tier' && S.shop.tier < g.v && TT) goalCost = Math.max(goalCost, TT.cost);
      if (g.k === 'locations' && S.locs.length < g.v) goalCost = Math.max(goalCost, Math.min(...options.filter(o => o.kind === 'loc').map(o => o.cost)));
      if (g.k === 'networth' && netWorth() < g.v && (netWorth() > g.v * 0.5 || g.v - netWorth() < base * 1200)) goalCost = Math.max(goalCost, g.v - netWorth() + cash);
      if (g.k === 'businesses' && T.biz.length < g.v) goalCost = Math.max(goalCost, BIZ[T.biz.length].cost);
    }
    const goalOpt = options.find(o => (o.kind === 'tier' || o.kind === 'loc' || o.kind === 'biz') && o.cost <= cash && o.cost >= goalCost * 0.99);
    const aff = goalOpt ? [goalOpt] : options.filter(o => o.cost <= cash && (!isFinite(goalCost) || !goalCost || (o.cost < goalCost * 0.04 && o.cost <= T.budget) || o.kind === 'mgr' && !o.w));
    if (!aff.length) return;
    let pick;
    if (r() < P.roi) pick = aff.reduce((a, b) => (b.w / (b.cost + 1) > a.w / (a.cost + 1) ? b : a));
    else pick = aff.reduce((a, b) => (b.cost < a.cost ? b : a));
    let ok = false;
    if (pick.kind === 'upg') ok = A.buyUpgrade(S, W, pick.id, 1).ok;
    if (pick.kind === 'hire') ok = A.hire(S, W, E, pick.i).ok;
    if (pick.kind === 'basic') ok = A.hireBasic(S, W, E, pick.role, r).ok;
    if (pick.kind === 'tier') ok = A.buyTier(S, W).ok;
    if (pick.kind === 'loc') ok = A.buyLocation(S, W, E, pick.id).ok;
    if (pick.kind === 'mgr') ok = A.upgradeManager(S, W, pick.id).ok;
    if (pick.kind === 'train') ok = A.train(S, W, E, pick.id).ok;
    if (pick.kind === 'biz') { W.add(-pick.cost); T.biz.push(BIZ[T.biz.length]); ok = true; }
    if (pick.kind === 'lab') { const L = A ? D.LAB.find(n => n.id === pick.id) : null; W.add(-L.cash); T.kh -= L.kh; research = { id: L.id, until: T.t + L.min * 25 }; ok = true; }
    if (ok) { bought(); E = X.effects(S); if (goalCost && !goalOpt) T.budget -= pick.cost; else T.budget = 0; }
    // Rebirth decision
    const gain = A.rebirthPreview(S);
    const chT = T.t - (T.chapters[S.prog.ch - 1] || 0);
    if (!process.env.NOREBIRTH && S.prog.ch >= 5 && chT > 1500 * P.rebirthAt && gain >= 25 && gain >= P.rebirthAt * Math.max(25, S.prestige.starsEver) && T.rebirths.length < 6) {
      const ch = S.prog.ch;
      A.rebirth(S, W, E, T.t * 1000); T.rebirths.push({ t: T.t, gain, ch });
      T.log.push(`${(T.t / 60).toFixed(0)}m REBIRTH +${gain}★ (ch${ch})`);
      // spend stars greedily
      let spent = true; while (spent) { spent = false; const n = D.TREE.filter(x => X.treeCanBuy(S, x)).sort((a, b) => X.treeCost(a, S.prestige.tree[a.id] | 0) - X.treeCost(b, S.prestige.tree[b.id] | 0))[0]; if (n && A.buyNode(S, n.id).ok) spent = true; }
      E = X.effects(S); T.lastBuy = T.t;
    }
  }
  // Relative income gain of a hypothetical change (blend of active and idle income).
  function gainOf(apply, undo) {
    const ctx = { tod: 1, rush: false, player: P.skill, combo: P.combo, eventMult: 1 };
    const val = mm => P.active * mm.activePerSec + (1 - P.active) * mm.idlePerSec;
    const b = val(X.model(S, Object.assign({ E }, ctx)));
    apply(); const E2 = X.effects(S); const a = val(X.model(S, Object.assign({ E: E2 }, ctx))); undo();
    return b > 0 ? Math.max(0, a / b - 1) : 0;
  }
  function upgWeight(u, n) {
    const e = u.eff;
    if (e.startsWith('speed.')) { const st = e.slice(6); const has = st === 'all' || S.shop.staff.some(s => s.st === st); return has ? 1.1 : 0.15; }
    return ({ traffic: 1.3, tip: 0.8, quality: 1.3, 'price.all': 1.6, 'price.spit': 0.9, 'price.dough': 0.4, basket: 1.2, auto: 1.0, idle: 0.6, patience: 0.3, rail: 0.3, queue: 0.3, staffSlots: 0.8, locIncome: 1, manager: 0.8 })[e] || 0.25;
  }
  return { pk, label: P.label, T, S, nw: netWorth(), E: X.effects(S) };
}
function fmt(n) { const u = ['', 'k', 'M', 'B', 'T', 'Qa']; let i = 0; n = +n; while (Math.abs(n) >= 1000 && i < u.length - 1) { n /= 1000; i++; } return n.toFixed(n < 10 ? 2 : 1) + u[i]; }
const mmss = s => s == null ? '—' : `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}`;

const profiles = args.profile ? [args.profile] : ['fast', 'median', 'relaxed'];
const results = profiles.map(p => simulate(p, +(args.seed || 7)));
const TARGET = { fast: [2.7, 3.3], median: [3.5, 4.5], relaxed: [4.4, 5.6] };
let md = `# Economy simulator report\n\nGenerated by \`node tools/test/sim.mjs\` (seed ${args.seed || 7}). Times are h:mm of play (active + in-game idle; offline gaps not counted).\n\n`;
md += '| Chapter | Target (median) | ' + results.map(r => r.label).join(' | ') + ' |\n|---|---|' + results.map(() => '---|').join('') + '\n';
const tgtMin = [12, 25, 38, 65, 95, 135, 175, 215, 245, 270];
for (let c = 1; c <= 10; c++) md += `| ${c} ${D.CHAPTERS[c - 1].n[0]} | ${mmss(tgtMin[c - 1] * 60)} | ` + results.map(r => mmss(r.T.chapters[c])).join(' | ') + ' |\n';
md += '\n| Metric | ' + results.map(r => r.label).join(' | ') + ' |\n|---|' + results.map(() => '---|').join('') + '\n';
const row = (k, f) => { md += `| ${k} | ` + results.map(f).join(' | ') + ' |\n'; };
row('Campaign end', r => mmss(r.T.chapters[10]));
row('Target window', r => TARGET[r.pk].map(x => x + ' h').join('–'));
row('Within target', r => { const h = (r.T.chapters[10] || Infinity) / 3600; return h >= TARGET[r.pk][0] && h <= TARGET[r.pk][1] ? '✅' : '❌'; });
row('Rebirths (min@chapter, +Stars)', r => r.T.rebirths.map(x => `${Math.round(x.t / 60)}m@ch${x.ch} +${x.gain}`).join(', ') || '—');
row('Stars earned', r => r.S.prestige.starsEver);
row('Purchases', r => r.T.purchases);
row('Max gap without purchase', r => Math.round(r.T.maxGap) + ' s');
row('Gaps > 60 s / 5 min / 12 min', r => `${r.T.gapOver[60]} / ${r.T.gapOver[300]} / ${r.T.gapOver[720]}`);
row('Final Net Worth', r => fmt(r.nw));
row('Upgrades income layer (price.all)', r => '+' + Math.round((r.E['price.all'] || 0) * 100) + '%');
row('Rebirth bonus', r => '+' + Math.round((r.E.rebirth || 0) * 100) + '%');
row('Sanity (NaN/Inf)', r => (isFinite(r.nw) ? 'ok' : 'NaN!'));
md += '\n### Event log (median)\n\n```\n' + (results.find(r => r.pk === 'median') || results[0]).T.log.slice(0, 80).join('\n') + '\n```\n';
if (!args.quiet) console.log(md);
fs.writeFileSync(path.join(ROOT, 'docs/sim-report.md'), md);
const allOk = results.every(r => { const h = (r.T.chapters[10] || Infinity) / 3600; return h >= TARGET[r.pk][0] * 0.75 && h <= TARGET[r.pk][1] * 1.25; });
console.log(allOk ? 'SIM: within ±25% of targets' : 'SIM: OUTSIDE ±25% of targets');
