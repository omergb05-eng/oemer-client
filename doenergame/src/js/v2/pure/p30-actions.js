  // ===================================================================================
  // v2 PURE ACTIONS — state transitions shared by the game and the simulator.
  // W = wallet adapter { cash(), add(amount, source) } so the browser can bridge to the
  // legacy `money` variable while Node uses a plain number.
  // ===================================================================================
  DGP.act = (function (D, K, X) {
    const SV = 1; // schema version of state.v2
    function newState(now, opt) {
      opt = opt || {};
      return {
        sv: SV, createdAt: now, lastSeenAt: now, seed: (opt.seed || (now % 2147483647)) | 0,
        profile: { gen: 1, shopName: '', title: '' },
        settings: { lang: 'de', quality: 'auto', reduceMotion: false, haptics: true, sfx: 0.8, assist: false, autoPick: true, quick: false, textScale: 100, cb: false },
        shop: { tier: 1, upg: {}, staff: [], pool: [], poolDay: -1, menuOff: {}, special: null, specialDay: -1, clean: 100, rating: 3.6, repXp: 0, rush: 0, campaign: null, campaignCd: 0, ledger: null, assets: 0 },
        locs: [], mastery: {},
        run: { earned: 0, startedAt: now, starsClaimed: 0, n: 1 },
        prestige: { rebirths: 0, stars: 0, starsEver: 0, tree: {}, legacy: {}, archive: {}, maxCh: 1, bestRunMin: 0 },
        prog: { ch: 1, done: {}, bosses: {}, bossCd: {}, bossFails: {}, tut: { step: 0, done: false }, whatsNew: false, veteran: null, seenCards: {} },
        stats: {}, ach: { _tiers: 0 }, codex: { dishes: {}, cust: {}, staff: {}, bosses: {} },
        cur: { knowhow: 0 },
        quests: { day: '', daily: [], week: '', weekly: [], streak: 0, bestStreak: 0, lastDay: '', calDay: 0, claimedDay: '', bounty: null },
        family: { partner: null, married: false, kids: [], apprentices: [], happy: 50, plan: 'balanced', heir: null, candidates: [], candDay: -1, photos: [], profile: null, ring: null, events: { next: 0 } },
        bank: { savings: 0, loan: 0, credit: 600, onTime: 0, lastDay: -1 },
        delivery: { riders: 1, orders: [], active: [], done: 0, rating: 4.5, next: 0 },
        lab: { done: {}, active: null, slots: 1 },
        hist: { nw: [], ledger: [] }, rewards: [], flags: {},
      };
    }
    const st = (S, k, v) => { S.stats[k] = (S.stats[k] || 0) + (v == null ? 1 : v); return S.stats[k]; };
    const stMax = (S, k, v) => { if (!(S.stats[k] >= v)) S.stats[k] = v; };

    // ---- Upgrades ----
    function buyUpgrade(S, W, id, k) {
      const u = X.upgById[id]; if (!u) return { ok: false };
      const n = S.shop.upg[id] | 0; k = Math.min(k | 0, u.max - n); if (k <= 0) return { ok: false, max: true };
      const cost = X.bulkCost(u, n, k); if (W.cash() < cost) return { ok: false, cost };
      W.add(-cost, 'upgrade'); S.shop.assets = (S.shop.assets || 0) + cost * K.ASSET_VALUE;
      S.shop.upg[id] = n + k; st(S, 'upgrades', k);
      const ms = D.MILESTONES.filter(t => t > n && t <= n + k && u.ms).length;
      if (ms) st(S, 'milestones', ms);
      return { ok: true, cost, lvl: n + k, milestone: ms > 0 };
    }
    // ---- Staff ----
    function rollCard(S, E, r, roleId) {
      const R = roleId ? D.ROLES.find(x => x.id === roleId) : pickRole(S, r);
      const boost = (E.rarity || 0);
      let x = r(), rar = 0;
      const odds = [D.RARITY[3].odds * (1 + boost * 3), D.RARITY[2].odds * (1 + boost * 2), D.RARITY[1].odds * (1 + boost)];
      if (x < odds[0]) rar = 3; else if (x < odds[0] + odds[1]) rar = 2; else if (x < odds[0] + odds[1] + odds[2]) rar = 1;
      const nT = rar >= 2 ? 2 : 1, traits = [];
      while (traits.length < nT) { const t = D.TRAITS[Math.floor(r() * D.TRAITS.length)].id; if (!traits.includes(t)) traits.push(t); }
      const name = rar === 3 ? D.LEGEND_NAMES[Math.floor(r() * D.LEGEND_NAMES.length)] : D.STAFF_NAMES[Math.floor(r() * D.STAFF_NAMES.length)];
      return { id: 's' + Math.floor(r() * 1e9).toString(36), role: R.id, rar: D.RARITY[rar].id, rarIdx: rar, name, lvl: 1, xp: 0, traits, morale: 85, st: R.station, skin: Math.floor(r() * 6), shirt: Math.floor(r() * 9) };
    }
    function pickRole(S, r) {
      const open = D.ROLES.filter(R => R.station === 'counter' || R.station === 'floor' || (R.station === 'office' ? S.prog.ch >= 6 : R.station === 'lab' ? S.prog.ch >= 5 : X.stationOpen(S, R.station)));
      // favour kitchen roles whose stations have no cook yet
      const need = open.filter(R => D.STATIONS.some(s => s.id === R.station) && !S.shop.staff.some(s => s.st === R.station));
      const pool = need.length && r() < 0.7 ? need : open;
      return pool[Math.floor(r() * pool.length)];
    }
    function refreshPool(S, E, r, day) {
      S.shop.pool = [rollCard(S, E, r), rollCard(S, E, r), rollCard(S, E, r)];
      // The very first pool always offers a Grill Cook (tutorial: first hire)
      if (!S.shop.staff.length && !S.shop.pool.some(c => c.role === 'grill_cook')) S.shop.pool[0] = rollCard(S, E, r, 'grill_cook');
      S.shop.poolDay = day;
    }
    function hire(S, W, E, idx) {
      const c = S.shop.pool[idx]; if (!c) return { ok: false };
      if (S.shop.staff.length >= X.staffSlots(S, E)) return { ok: false, full: true };
      const cost = S.shop.staff.length === 0 ? 0 : X.hireCost(S, c.role, c.rarIdx);
      if (W.cash() < cost) return { ok: false, cost };
      W.add(-cost, 'hire'); S.shop.assets = (S.shop.assets || 0) + cost * K.ASSET_VALUE;
      S.shop.pool.splice(idx, 1); S.shop.staff.push(c); stMax(S, 'maxStaff', S.shop.staff.length);
      st(S, 'hires'); if (c.rar === 'legendary') st(S, 'legendaries');
      S.codex.staff[c.role + ':' + c.rar] = 1;
      return { ok: true, cost, card: c };
    }
    // Always-available basic hire: a Common card for any open role (prevents stalls from unlucky pools).
    function hireBasic(S, W, E, roleId, r) {
      const R = D.ROLES.find(x => x.id === roleId); if (!R) return { ok: false };
      const c = rollCard(S, { rarity: -1 }, r || Math.random, roleId);
      c.rar = 'common'; c.rarIdx = 0; c.traits = c.traits.slice(0, 1);
      S.shop.pool.push(c);
      const res = hire(S, W, E, S.shop.pool.length - 1);
      if (!res.ok) S.shop.pool.pop();
      return res;
    }
    function train(S, W, E, sid) {
      const s = S.shop.staff.find(x => x.id === sid); if (!s) return { ok: false };
      const cap = 50 + (E.staffCap || 0); if (s.lvl >= cap) return { ok: false, max: true };
      const cost = X.trainCost(S, E, s); if (W.cash() < cost) return { ok: false, cost };
      W.add(-cost, 'training'); S.shop.assets = (S.shop.assets || 0) + cost * K.ASSET_VALUE; s.lvl++; st(S, 'trainings');
      return { ok: true, cost, lvl: s.lvl };
    }
    // ---- Shop tier (renovation) ----
    function buyTier(S, W) {
      const T = D.SHOP_TIERS[S.shop.tier]; if (!T) return { ok: false, max: true };
      if ((S.prog.ch | 0) < T.ch) return { ok: false, locked: T.ch };
      if (W.cash() < T.cost) return { ok: false, cost: T.cost };
      W.add(-T.cost, 'renovation'); S.shop.assets = (S.shop.assets || 0) + T.cost * K.ASSET_VALUE; S.shop.tier = T.t; stMax(S, 'maxTier', T.t);
      return { ok: true, tier: T.t };
    }
    // ---- Locations ----
    function buyLocation(S, W, E, type) {
      const T = D.LOCATIONS.find(x => x.id === type); if (!T) return { ok: false };
      if ((S.prog.ch | 0) < T.ch) return { ok: false, locked: T.ch };
      if (S.locs.some(l => l.type === type)) return { ok: false, owned: true };
      if (S.locs.length >= 8) return { ok: false, full: true };
      const cost = X.locCost(S, E, T); if (W.cash() < cost) return { ok: false, cost };
      W.add(-cost, 'location'); S.locs.push({ type, mgr: 0, at: S._now || 0 }); stMax(S, 'maxLocs', S.locs.length); st(S, 'locationsEver');
      return { ok: true, cost };
    }
    function upgradeManager(S, W, type) {
      const l = S.locs.find(x => x.type === type); const T = D.LOCATIONS.find(x => x.id === type); if (!l || !T) return { ok: false };
      if (l.mgr >= 25) return { ok: false, max: true };
      const cost = X.mgrCost(T, l.mgr); if (W.cash() < cost) return { ok: false, cost };
      W.add(-cost, 'manager'); S.shop.assets = (S.shop.assets || 0) + cost * K.ASSET_VALUE; l.mgr++; stMax(S, 'maxMgrs', S.locs.filter(x => x.mgr > 0).length); return { ok: true, cost, lvl: l.mgr };
    }
    // ---- Mastery ----
    function addMastery(S, E, id, xp) {
      const before = X.masteryLvl(S, id);
      S.mastery[id] = (S.mastery[id] || 0) + xp * (1 + (E.masteryXp || 0));
      const after = X.masteryLvl(S, id);
      if (after > before) st(S, 'masteryUps', after - before);
      return after > before ? after : 0;
    }
    // ---- Chapters ----
    function chapterCheck(S, ext) {
      const C = D.CHAPTERS[(S.prog.ch | 0) - 1]; if (!C || S.prog.done[C.id]) return null;
      const req = C.goals.filter(g => !g.opt);
      if (!req.every(g => X.goalDone(S, g, ext))) return null;
      S.prog.done[C.id] = { at: S._now || 0, opt: C.goals.filter(g => g.opt).every(g => X.goalDone(S, g, ext)) };
      st(S, 'chapters');
      if (S.prog.ch < D.CHAPTERS.length) S.prog.ch++;
      S.prestige.maxCh = Math.max(S.prestige.maxCh || 1, S.prog.ch);
      return C;
    }
    // ---- Rebirth ----
    function rebirthPreview(S) { return X.starsGain(S.run.earned, S.run.starsClaimed); }
    function rebirth(S, W, E, now) {
      const gain = rebirthPreview(S);
      if (gain <= 0) return { ok: false };
      // archive locations for a discounted re-buy
      S.locs.forEach(l => { S.prestige.archive[l.type] = 1; });
      const keepUpg = {};
      D.UPGRADES.forEach(u => { if (u.perm && S.shop.upg[u.id]) keepUpg[u.id] = Math.min(u.perm, S.shop.upg[u.id]); });
      const qs = (S.prestige.tree.quick_start | 0);
      if (qs) ['k_knife', 's_tip', 'm_flyers'].forEach(id => { keepUpg[id] = Math.max(keepUpg[id] || 0, 5 * qs); });
      S.prestige.rebirths++; S.prestige.stars += gain; S.prestige.starsEver += gain; st(S, 'rebirths'); st(S, 'starsEver', gain);
      const runMin = (now - S.run.startedAt) / 60000;
      S.prestige.bestRunMin = S.prestige.bestRunMin ? Math.min(S.prestige.bestRunMin, runMin) : runMin;
      // reset the run (cash handled by caller through W)
      W.add(-W.cash(), 'rebirth');
      S.shop.tier = 1; S.shop.upg = keepUpg; S.shop.staff = S.shop.staff.filter(s => s.rar === 'legendary').slice(0, 2).map(s => Object.assign(s, { lvl: 1 }));
      S.shop.pool = []; S.shop.poolDay = -1; S.shop.special = null; S.shop.campaign = null; S.shop.rush = 0; S.shop.clean = 100; S.shop.assets = 0;
      S.locs = []; S.run = { earned: 0, startedAt: now, starsClaimed: 0, n: (S.run.n | 0) + 1 };
      return { ok: true, gain };
    }
    function buyNode(S, id) {
      const n = X.nodeById[id]; if (!n) return { ok: false };
      if (!X.treeCanBuy(S, n)) return { ok: false, locked: true };
      const lvl = S.prestige.tree[id] | 0; const cost = X.treeCost(n, lvl);
      if (S.prestige.stars < cost) return { ok: false, cost };
      S.prestige.stars -= cost; S.prestige.tree[id] = lvl + 1;
      return { ok: true, cost, lvl: lvl + 1 };
    }
    // ---- Day close (Ledger) ----
    function closeDay(S, W, E, day, rev, extra) {
      const wages = X.wagesPerDay(S, E), upkeep = X.upkeepPerDay(S, E);
      let interest = 0;
      if (S.bank.savings > 0) {
        const cap = (extra && extra.incomePerDay) ? extra.incomePerDay * K.BANK_CAP_DAYS : Infinity;
        interest = Math.min(S.bank.savings, cap) * K.BANK_RATE * (1 + (E.interest || 0)) * (1 + Math.max(0, (S.bank.credit - 600) / 500));
        S.bank.savings += interest;
      }
      let loanPay = 0;
      if (S.bank.loan > 0) {
        const due = S.bank.loan * (K.LOAN_RATE * Math.max(0.5, 1.6 - S.bank.credit / 850) + 0.06);
        loanPay = Math.min(due, S.bank.loan * 1.02 + 1);
        if (W.cash() >= loanPay) { W.add(-loanPay, 'loan'); S.bank.loan = Math.max(0, S.bank.loan - loanPay + S.bank.loan * K.LOAN_RATE * 0.5); S.bank.onTime++; }
        else { S.bank.loan *= 1 + K.LOAN_RATE; loanPay = 0; S.bank.credit = Math.max(300, S.bank.credit - 8); }
        if (S.bank.loan < 1) S.bank.loan = 0;
      }
      const costs = Math.min(wages + upkeep, Math.max(0, W.cash()));
      W.add(-costs, 'wages');
      S.bank.credit = Math.min(850, S.bank.credit + (rev > costs ? 2 : 0));
      const L = { day, rev, wages, upkeep, costs, interest, loanPay, profit: rev - costs - loanPay, rating: S.shop.rating };
      S.hist.ledger.unshift(L); if (S.hist.ledger.length > 30) S.hist.ledger.length = 30;
      return L;
    }
    return { SV, newState, st, stMax, buyUpgrade, rollCard, refreshPool, hire, hireBasic, train, buyTier, buyLocation, upgradeManager, addMastery, chapterCheck, rebirthPreview, rebirth, buyNode, closeDay };
  })(DGP.data, DGP.K, DGP.econ);
