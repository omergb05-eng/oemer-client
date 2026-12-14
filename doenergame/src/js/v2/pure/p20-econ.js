  // ===================================================================================
  // v2 PURE ECONOMY CORE — formulas, effect aggregation, multiplier stack and the
  // aggregate shop model. Shared by the browser game and tools/test/sim.mjs.
  // Every tunable constant lives in DGP.K (see docs/ECONOMY.md).
  // ===================================================================================
  DGP.K = {
    STARS_K: 8, STARS_R: 1e5,          // starsGain = floor(K * sqrt(runEarned / R)) - claimed
    OFFLINE_EFF: 0.40, OFFLINE_EFF_MAX: 0.70, OFFLINE_CAP_H: 8, OFFLINE_CAP_MAX_H: 16,
    LINES_DRINK_P: 0.55, LINES_SIDE_P: 0.30, LINES_DESSERT_P: 0.25, // order composition
    BASE_PATIENCE: 26,                 // seconds before a ticket expires (scaled by archetype)
    COMBO_STEPS: [1, 1.25, 1.5, 1.8, 2.2], COMBO_PER_STEP: 3, // serves per Combo step
    CRIT_BASE: 0.03, CRIT_POW: 3,
    BOOST: 0.40, BOOST_MAX: 3, BOOST_SEC: 1.5,
    OVERDRIVE_SEC: 10, OVERDRIVE_MULT: 2,
    RUSH_SPAWN: 1.8, RUSH_PATIENCE: 0.8,
    QUALITY_BASE: 0.55, QPRICE_MIN: 0.7, QPRICE_MAX: 1.6,
    MASTERY_XP: [0, 5, 15, 35, 70, 120, 200, 320, 500, 750, 1100], MASTERY_PRICE: 0.04, MASTERY_PREP: 0.03,
    STAFF_BASE: 0.3, STAFF_SPEED_LVL: 0.06, TRAIN_GROWTH: 1.28, HIRE_GROWTH: 1.75,
    LOC_MGR_BASE: 0.30, LOC_MGR_LVL: 0.07, LOC_VALUE: 0.5, ASSET_VALUE: 0.6, TIP_CAP: 0.6, STAR_BONUS: 0.10,
    MILESTONE_GLOBAL: 0.005,           // +0.5% all prices per milestone reached
    REP_TRAFFIC: 0.012, REP_XP: lvl => 40 * Math.pow(1.22, lvl),
    UPKEEP_PER_TIER: [0, 0, 30, 400, 60000, 2.5e6], // per game day for the home shop
    BANK_RATE: 0.004, BANK_CAP_DAYS: 5, LOAN_RATE: 0.012,
    SAFE_MAX: 1e30,
  };
  DGP.econ = (function (D, K) {
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    const safe = n => (typeof n === 'number' && isFinite(n) && !isNaN(n)) ? clamp(n, -K.SAFE_MAX, K.SAFE_MAX) : 0;
    const L = (pair, lang) => Array.isArray(pair) ? (lang === 'en' ? pair[0] : (pair[1] || pair[0])) : String(pair == null ? '' : pair);
    // Deterministic RNG (mulberry32) for the simulator and seeded content
    function rng(seed) { let a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    const soft = (x, cap, k) => cap * (1 - Math.exp(-x / k));

    // ---------- Upgrades ----------
    const msMult = lv => D.MILESTONES.reduce((m, t) => m * (lv >= t ? 2 : 1), 1);
    const nextMilestone = lv => D.MILESTONES.find(t => t > lv) || null;
    const upCost = (u, n) => Math.ceil(u.base * Math.pow(u.g, n));
    const bulkCost = (u, n, k) => k <= 0 ? 0 : Math.ceil(u.base * Math.pow(u.g, n) * (Math.pow(u.g, k) - 1) / (u.g - 1));
    function maxAffordable(u, n, cash) {
      const first = u.base * Math.pow(u.g, n);
      if (cash < first || n >= u.max) return 0;
      let k = Math.floor(Math.log(1 + cash * (u.g - 1) / first) / Math.log(u.g));
      k = Math.min(u.max - n, Math.max(0, k));
      while (k > 0 && bulkCost(u, n, k) > cash) k--;
      return k;
    }
    const upVal = (u, lv) => u.per * lv * (u.ms ? msMult(lv) : 1);
    const upgById = Object.fromEntries(D.UPGRADES.map(u => [u.id, u]));
    const dishById = Object.fromEntries(D.MENU.map(d => [d.id, d]));
    const nodeById = Object.fromEntries(D.TREE.map(n => [n.id, n]));
    const labById = Object.fromEntries(D.LAB.map(n => [n.id, n]));

    // ---------- Effects (sum per key from every permanent source) ----------
    function effects(S) {
      const E = Object.create(null);
      const add = (k, v) => { if (v) E[k] = (E[k] || 0) + v; };
      const upg = (S.shop && S.shop.upg) || {};
      let ms = 0;
      for (const u of D.UPGRADES) { const lv = upg[u.id] | 0; if (!lv) continue; add(u.eff, upVal(u, lv)); if (u.ms) ms += D.MILESTONES.filter(t => lv >= t).length; }
      E._milestones = ms;
      add('price.all', ms * K.MILESTONE_GLOBAL);
      const tree = (S.prestige && S.prestige.tree) || {};
      for (const id in tree) { const n = nodeById[id]; if (n && tree[id] > 0) add(n.eff, n.per * Math.min(tree[id], n.max)); }
      const lab = (S.lab && S.lab.done) || {};
      for (const id in lab) { const n = labById[id]; if (n && lab[id]) add(n.eff, n.v * (1 + (E.sauce || 0) * (n.br === 'sauce' ? 1 : 0))); }
      const rb = (S.prestige && S.prestige.rebirths) | 0;
      add('stars', ((S.prestige && S.prestige.starsEver) || 0) * K.STAR_BONUS);
      if (rb > 0) add('rebirth', D.REBIRTH_TIERS[Math.min(rb, D.REBIRTH_TIERS.length) - 1].bonus + Math.max(0, rb - 12) * 0.25);
      const achT = (S.ach && S.ach._tiers) | 0;
      add('ach', Math.min(D.ACH_BONUS_CAP, achT * D.ACH_BONUS_PER_TIER));
      // Family perks (partner occupation scaled by Bond; happiness tiers; kids)
      const F = S.family || {};
      if (F.partner) {
        const occ = D.OCCUPATIONS.find(o => o.id === F.partner.occ);
        const bondF = 0.5 + Math.min(10, F.partner.lvl || 1) / 20 + (F.married ? 0.25 : 0);
        if (occ) add(occ.perk, occ.v * bondF * (1 + (E.familyPerk || 0)));
        if (F.married) add('idle', 0.10);
      }
      const hap = F.happy == null ? 50 : F.happy;
      if (hap >= 40) add('tip', 0.03); if (hap >= 60) add('repGain', 0.08); if (hap >= 80) { add('repGain', 0.15); add('tip', 0.10); }
      (F.kids || []).forEach(k => {
        const age = k.age || 0;
        if (age >= 3) add('kids', 0.10); if (age >= 6) add('speed.serve', 0.03); if (age >= 12) add('speed.all', 0.02);
      });
      if (F.honeymoonUntil && S._now && S._now < F.honeymoonUntil) add('idle', 0.2);
      // Legacy perks (inherited by the new Generation)
      const lg = (S.prestige && S.prestige.legacy) || {};
      for (const k in lg) add(k, lg[k] * (1 + (E.legacy || 0)));
      // Codex completion: +1% per completed page (dishes 36 / customers 9)
      const cdx = S.codex || {};
      const dishN = Object.keys(cdx.dishes || {}).length; if (dishN >= D.MENU.length) add('price.all', 0.05);
      const custN = Object.keys(cdx.cust || {}).length; if (custN >= D.CUSTOMERS.length) add('traffic', 0.05);
      return E;
    }

    // ---------- Dishes ----------
    function stationOpen(S, st) { const s = D.STATIONS.find(x => x.id === st); return !!s && (S.shop.tier | 0) >= s.tier; }
    function dishUnlocked(S, d) {
      const ch = (S.prog && S.prog.ch) || 1, done = (S.prog && S.prog.done) || {};
      const chOk = ch >= d.ch || done[d.ch - 1] || (S.prestige && S.prestige.maxCh >= d.ch);
      if (!chOk) return false;
      if (!stationOpen(S, d.station)) return false;
      if (d.req && d.req.served && ((S.stats && S.stats.served) | 0) < d.req.served && !(S.prestige && S.prestige.rebirths)) return false;
      if (d.lab && !(S.lab && S.lab.done && S.lab.done[d.lab])) return false;
      if (d.upg && !((S.shop.upg || {})[d.upg] > 0)) return false;
      if (d.mastery && masteryLvl(S, d.mastery[0]) < d.mastery[1]) return false;
      if (d.boss && !(S.prog && S.prog.bosses && S.prog.bosses[d.boss])) return false;
      if (d.gen > 1 && ((S.profile && S.profile.gen) || 1) < d.gen) return false;
      return true;
    }
    function masteryLvl(S, id) { const xp = ((S.mastery || {})[id] || 0); let l = 0; while (l < 10 && xp >= K.MASTERY_XP[l + 1]) l++; return l; }
    function menuOn(S) { return D.MENU.filter(d => dishUnlocked(S, d) && !((S.shop.menuOff || {})[d.id])); }
    function quality(S, E) {
      const staffQ = (S.shop.staff || []).reduce((a, s) => a + (s.traits || []).reduce((b, t) => b + ((D.TRAITS.find(x => x.id === t) || {}).quality || 0), 0), 0) / Math.max(1, (S.shop.staff || []).length);
      let q = K.QUALITY_BASE + (E.quality || 0) + staffQ + 0.04 * (S.shop.tier - 1);
      if (E.qualityFloor) q = Math.max(q, K.QUALITY_BASE + E.qualityFloor);
      const clean = S.shop.clean == null ? 100 : S.shop.clean;
      if (clean < 30) q -= 0.15;
      return clamp(q, 0.2, 2);
    }
    const qualityPrice = q => clamp(0.55 + 0.45 * q, K.QPRICE_MIN, K.QPRICE_MAX);
    function dishPrice(S, E, d, q) {
      let p = 1 + (E['price.all'] || 0) + (E['price.' + d.station] || 0);
      if (d.tags.includes('dough')) p += (E['price.dough'] || 0);
      if (d.tier >= 4) p += (E['price.t4'] || 0);
      const ml = masteryLvl(S, d.id);
      p *= 1 + ml * K.MASTERY_PRICE * (1 + (ml >= 5 ? (E.signature || 0) : 0));
      if (S.shop.special === d.id) p *= 1.4;
      return d.price * p * qualityPrice(q == null ? quality(S, E) : q);
    }
    function dishPrep(S, E, d) { return d.prep * (1 - Math.min(0.3, masteryLvl(S, d.id) * K.MASTERY_PREP)); }

    // ---------- Order composition (expected lines per customer) ----------
    function orderMix(S) {
      const on = menuOn(S);
      const mains = on.filter(d => d.cat === 'wrap' || d.cat === 'plate');
      const sides = on.filter(d => d.cat === 'sides');
      const drinks = on.filter(d => d.station === 'drinks');
      const desserts = on.filter(d => d.station === 'dessert');
      const lines = [];
      // weight newer/pricier mains higher (players put their best dishes forward)
      const w = mains.map(d => 1 + d.tier * 0.8 + (S.shop.special === d.id ? 1.5 : 0));
      const ws = w.reduce((a, b) => a + b, 0) || 1;
      mains.forEach((d, i) => lines.push([d, w[i] / ws]));
      sides.forEach(d => lines.push([d, K.LINES_SIDE_P / sides.length]));
      drinks.forEach(d => lines.push([d, K.LINES_DRINK_P / drinks.length]));
      desserts.forEach(d => lines.push([d, K.LINES_DESSERT_P / desserts.length]));
      return { lines, mains, sides, drinks, desserts };
    }

    // ---------- Traffic ----------
    function timeOfDay(h) {
      if (h >= 2 && h < 6) return 0.25;
      if (h >= 12 && h < 14) return 1.5;
      if (h >= 18 && h < 21) return 1.45;
      if (h >= 22 || h < 2) return 0.8;
      if (h < 9) return 0.7;
      return 1.0;
    }
    const repLevel = S => { let l = 1, xp = (S.shop.repXp || 0); while (l < 60 && xp >= K.REP_XP(l)) { xp -= K.REP_XP(l); l++; } return l; };
    function traffic(S, E, ctx) {
      ctx = ctx || {};
      const tier = D.SHOP_TIERS[(S.shop.tier | 0) - 1] || D.SHOP_TIERS[0];
      const rating = S.shop.rating == null ? 3.6 : S.shop.rating;
      let cpm = tier.cpm * (1 + (E.traffic || 0)) * (1 + K.REP_TRAFFIC * (repLevel(S) - 1)) * (0.6 + rating / 5 * 0.8);
      cpm *= ctx.tod != null ? ctx.tod : 1;
      if (ctx.rush) cpm *= K.RUSH_SPAWN;
      if (ctx.trafficMod) cpm *= ctx.trafficMod;
      return cpm;
    }

    // ---------- Staff & stations ----------
    function staffSpeed(s, E, night) {
      const r = D.RARITY.find(x => x.id === s.rar) || D.RARITY[0];
      let sp = K.STAFF_BASE * (1 + K.STAFF_SPEED_LVL * ((s.lvl || 1) - 1)) * r.mult;
      (s.traits || []).forEach(t => { const T = D.TRAITS.find(x => x.id === t); if (T) { sp *= 1 + (T.speed || 0); if (night && T.night) sp *= 1 + T.night; } });
      const mor = s.morale == null ? 80 : s.morale;
      if (mor < 30) sp *= 0.75;
      return sp;
    }
    function stationRates(S, E, ctx) {
      ctx = ctx || {};
      const out = {}; let team = 0;
      (S.shop.staff || []).forEach(s => (s.traits || []).includes('team_player') && (team += 0.05));
      for (const st of D.STATIONS) {
        if (!stationOpen(S, st.id)) { out[st.id] = 0; continue; }
        const cooks = (S.shop.staff || []).filter(s => s.st === st.id);
        let r = cooks.reduce((a, s) => a + staffSpeed(s, E, ctx.night), 0);
        r *= (1 + (E['speed.' + st.id] || 0) + (E['speed.all'] || 0) + team) * (1 + (E.auto || 0));
        if (ctx.boost && ctx.boost[st.id]) r *= ctx.boost[st.id];
        if (ctx.overdrive) r *= 1.5;
        if (ctx.stMod && ctx.stMod[st.id]) r *= ctx.stMod[st.id];
        r += ({ drinks: 0.5, dessert: 0.25 })[st.id] || 0; // self-serve cooler & display case
        out[st.id] = r;
      }
      return out;
    }

    // ---------- The aggregate model ----------
    // Returns the steady-state economy of the Home Shop + Locations. ctx.player = Hands-On
    // throughput in lines/second (0 for idle). Used for idle/offline income, the HUD €/s,
    // franchise income and the simulator.
    function model(S, ctx) {
      ctx = ctx || {};
      const E = ctx.E || effects(S);
      const q = quality(S, E);
      const mix = orderMix(S);
      const arch = archetypeAvg(S, E);
      const cpm = traffic(S, E, ctx);
      const arrival = cpm / 60; // customers per second
      // expected basket & work per station (full menu = what a present player can cook)
      const rates = stationRates(S, E, ctx);
      let basket = 0; const work = {}; let linesPerCust = 0, autoBasket = 0; const autoWork = {}; let autoLines = 0;
      for (const [d, p] of mix.lines) {
        const v = p * dishPrice(S, E, d, q), w = p * dishPrep(S, E, d);
        basket += v; work[d.station] = (work[d.station] || 0) + w; linesPerCust += p;
        // Idle orders only contain dishes whose station can run without the player (staffed or self-serve)
        if ((rates[d.station] || 0) > 0) { autoBasket += v; autoWork[d.station] = (autoWork[d.station] || 0) + w; autoLines += p; }
      }
      const tierPm = (D.SHOP_TIERS[(S.shop.tier | 0) - 1] || D.SHOP_TIERS[0]).pm || 1;
      const spendF = tierPm * arch.spend * (1 + (E.basket || 0)) * (1 + (E.kids || 0) * 0.08);
      basket *= spendF; autoBasket *= spendF;
      const tipPct = arch.tip + soft((E.tip || 0) * 0.5, K.TIP_CAP, K.TIP_CAP);
      // automation: fraction of the idle demand the staff can cover (bottleneck station)
      let autoFrac = autoLines > 0 && (rates.spit > 0 || rates.prep > 0) ? 1 : 0; // a shop without a cook sells nothing on its own
      for (const st in autoWork) { const need = arrival * autoWork[st]; if (need <= 0) continue; autoFrac = Math.min(autoFrac, (rates[st] || 0) / need); }
      autoFrac = clamp(autoFrac, 0, 1);
      // Present player: total kitchen capacity (staff + Hands-On) against the full demand
      const needAll = Object.values(work).reduce((a, b) => a + b, 0) * arrival;
      const avgPrep = linesPerCust > 0 ? Object.values(work).reduce((a, b) => a + b, 0) / linesPerCust : 5;
      const playerWork = (ctx.player || 0) * avgPrep;
      const staffWork = Object.keys(work).reduce((a, st) => a + Math.min(rates[st] || 0, arrival * work[st]), 0);
      const servedFrac = needAll > 0 ? clamp((staffWork + playerWork) / needAll, 0, 1) : 0;
      const playerFrac = needAll > 0 ? clamp(playerWork / needAll, 0, 1) : 0;
      const layerB = (1 + (E.rebirth || 0)) * (1 + (E.stars || 0)) * (1 + (E.ach || 0));
      const layerC = (ctx.eventMult || 1) * (ctx.buffMult || 1) * (ctx.overdrive ? K.OVERDRIVE_MULT : 1) * (ctx.rush ? 1 + (E.rushIncome || 0) : 1);
      const perCust = basket * (1 + tipPct) * layerB * layerC;
      const perCustAuto = autoBasket * (1 + tipPct) * layerB * layerC;
      const handsOn = 1 + (ctx.combo ? (ctx.combo - 1) : 0) + (E.handsOn || 0);
      const idlePerSec = arrival * autoFrac * perCustAuto * (1 + (E.idle || 0));
      const staffShare = servedFrac > 0 ? (servedFrac - Math.min(servedFrac, playerFrac)) / servedFrac : 0;
      const activePerSec = Math.max(idlePerSec, arrival * servedFrac * perCust * (staffShare + (1 - staffShare) * handsOn));
      // Locations (franchise idle income; managed locations only)
      const potential = arrival * perCust;
      let locPerSec = 0;
      (S.locs || []).forEach(l => {
        const T = D.LOCATIONS.find(x => x.id === l.type); if (!T || !(l.mgr > 0)) return;
        locPerSec += potential / Math.max(0.3, (ctx.tod || 1)) * T.f * (K.LOC_MGR_BASE + K.LOC_MGR_LVL * l.mgr) * (1 + (E.locIncome || 0) + (E.manager || 0));
      });
      return { E, q, cpm, arrival, basket, tipPct, perCust, rates, work, autoFrac, playerFrac, servedFrac, linesPerCust, idlePerSec: idlePerSec + locPerSec, activePerSec: activePerSec + locPerSec, locPerSec, homeIdle: idlePerSec, potential, layerB, layerC, mix };
    }
    function archetypeAvg(S, E) {
      let w = 0, spend = 0, tip = 0;
      D.CUSTOMERS.forEach(c => { let s = c.share; if (c.o.vip) s *= 1 + (E.vip || 0); if (c.id === 'family') s *= 1 + (E.kids || 0); w += s; spend += s * c.spend; tip += s * c.tip; });
      return { spend: spend / w, tip: tip / w };
    }

    // ---------- Costs (per game day) ----------
    function wagesPerDay(S, E) {
      return (S.shop.staff || []).reduce((a, s) => {
        const R = D.ROLES.find(r => r.id === s.role) || D.ROLES[0];
        const rar = D.RARITY.find(x => x.id === s.rar) || D.RARITY[0];
        const cheap = (s.traits || []).includes('clumsy') ? 0.5 : 1;
        return a + R.wage * (1 + 0.08 * ((s.lvl || 1) - 1)) * rar.mult * cheap * wageScale(S);
      }, 0) * Math.max(0.4, 1 - (E.wage || 0));
    }
    // wages grow with the shop so they stay meaningful but never dominant
    const wageScale = S => Math.pow(Math.max(1, (S.shop.tier | 0)), 2.2) * (1 + 0.15 * ((S.prog && S.prog.ch) || 1));
    function upkeepPerDay(S, E) {
      let u = K.UPKEEP_PER_TIER[S.shop.tier | 0] || 0;
      (S.locs || []).forEach(l => { const T = D.LOCATIONS.find(x => x.id === l.type); if (T) u += T.rent * (1 - Math.min(0.6, E.rent || 0)); });
      return u * Math.max(0.5, 1 - (E.upkeep || 0));
    }
    // ---------- Staff economics ----------
    const hireCost = (S, role, rarIdx) => { const R = D.ROLES.find(r => r.id === role); const n = (S.shop.staff || []).length; return Math.ceil(R.hire * Math.pow(K.HIRE_GROWTH, Math.max(0, n - 1)) * [1, 2.5, 6, 15][rarIdx | 0]); };
    const trainCost = (S, E, s) => { const R = D.ROLES.find(r => r.id === s.role) || D.ROLES[0]; return Math.ceil(R.hire * 0.6 * Math.pow(K.TRAIN_GROWTH, (s.lvl || 1)) * Math.max(0.4, 1 - (E.trainCost || 0))); };
    const staffSlots = (S, E) => { const T = D.SHOP_TIERS[(S.shop.tier | 0) - 1] || D.SHOP_TIERS[0]; return T.slots + Math.round(E.staffSlots || 0); };
    // ---------- Locations ----------
    const locCost = (S, E, T) => Math.ceil(T.cost * Math.max(0.4, 1 - (E.locCost || 0)) * (S.prestige && S.prestige.archive && S.prestige.archive[T.id] ? 0.7 : 1));
    const mgrCost = (T, lvl) => Math.ceil(T.cost * 0.06 * Math.pow(1.55, lvl));
    // ---------- Prestige ----------
    const starsGain = (runEarned, claimed) => Math.max(0, Math.floor(K.STARS_K * Math.sqrt(Math.max(0, runEarned) / K.STARS_R)) - (claimed | 0));
    const treeCost = (n, lvl) => n.costs[Math.min(lvl, n.costs.length - 1)];
    function treeCanBuy(S, n) {
      const tree = S.prestige.tree || {};
      const lvl = tree[n.id] | 0; if (lvl >= n.max) return false;
      const inBranch = D.TREE.filter(x => x.b === n.b);
      const spentIn = ring => inBranch.filter(x => x.ring === ring).reduce((a, x) => a + (tree[x.id] | 0), 0);
      if (n.ring === 2 && spentIn(1) < 3) return false;
      if (n.ring === 3 && spentIn(2) < 4) return false;
      if (n.ring === 'K' && spentIn(3) < 4) return false;
      return true;
    }
    // ---------- Offline ----------
    function offline(S, E, elapsedMs, idlePerSec) {
      const capH = Math.min(K.OFFLINE_CAP_MAX_H, K.OFFLINE_CAP_H + (E.offlineCap || 0));
      const eff = Math.min(K.OFFLINE_EFF_MAX, K.OFFLINE_EFF + (E.offlineEff || 0));
      const secs = clamp(elapsedMs, 0, capH * 3600000) / 1000;
      return { cash: secs * idlePerSec * eff, secs, eff, capH };
    }
    // ---------- Quests ----------
    function nwTier(nw) { return Math.max(0, Math.floor(Math.log10(Math.max(10, nw)))); }
    const questReward = (incomePerMin, diff, E) => Math.max(25, incomePerMin * [0, 3, 5, 8][diff] * (1 + (E.questReward || 0)));

    // ---------- Chapter goals ----------
    function goalValue(S, g, X) {
      const st = S.stats || {}, F = S.family || {};
      switch (g.k) {
        case 'served': return st.served | 0;
        case 'upgrades': return st.upgrades | 0;
        case 'staff': return Math.max((S.shop.staff || []).length, st.maxStaff | 0);
        case 'rating': return S.shop.rating || 0;
        case 'tier': return Math.max(S.shop.tier | 0, st.maxTier | 0);
        case 'rushes': return st.rushes | 0;
        case 'dailies': return st.questsDone | 0;
        case 'boss': return (S.prog.bosses || {})[g.v] ? 1 : 0;
        case 'networth': return X ? X.netWorth : 0;
        case 'mastery': return D.MENU.filter(d => masteryLvl(S, d.id) >= 1).length;
        case 'locations': return Math.max((S.locs || []).length, st.maxLocs | 0);
        case 'managers': return Math.max((S.locs || []).filter(l => l.mgr > 0).length, st.maxMgrs | 0);
        case 'lab': return Object.keys((S.lab || {}).done || {}).length;
        case 'businesses': return X ? X.businesses : 0;
        case 'replevel': return repLevel(S);
        case 'date': return (st.dates | 0) > 0 ? 1 : 0;
        case 'bond': return F.partner ? (F.partner.lvl || 1) : 0;
        case 'married': return F.married ? 1 : 0;
        case 'kids': return (F.kids || []).length + ((F.apprentices || []).length ? 1 : 0);
        case 'heir': return F.heir ? 1 : 0;
      }
      return 0;
    }
    function goalTarget(g) { return g.k === 'boss' ? 1 : g.v; }
    // Net worth = cash + savings - loan + book value of the run's shop investments and locations.
    function netWorth(S, cash) {
      const locs = (S.locs || []).reduce((a, l) => { const L0 = D.LOCATIONS.find(x => x.id === l.type); return a + (L0 ? L0.cost * K.LOC_VALUE : 0); }, 0);
      return safe((cash || 0) + ((S.bank || {}).savings || 0) - ((S.bank || {}).loan || 0) + ((S.shop || {}).assets || 0) + locs);
    }
    function goalDone(S, g, X) { return goalValue(S, g, X) >= goalTarget(g); }

    return {
      clamp, safe, L, rng, soft, msMult, nextMilestone, upCost, bulkCost, maxAffordable, upVal, upgById, dishById, nodeById, labById,
      effects, stationOpen, dishUnlocked, masteryLvl, menuOn, quality, qualityPrice, dishPrice, dishPrep, orderMix, timeOfDay, repLevel, traffic,
      staffSpeed, stationRates, model, archetypeAvg, wagesPerDay, upkeepPerDay, hireCost, trainCost, staffSlots, locCost, mgrCost,
      starsGain, treeCost, treeCanBuy, offline, nwTier, questReward, goalValue, goalTarget, goalDone, netWorth,
    };
  })(DGP.data, DGP.K);
