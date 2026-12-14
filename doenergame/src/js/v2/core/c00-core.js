  // ===================================================================================
  // DG CORE — namespace, flags, bus, i18n, wallet bridge, state lifecycle, ticker.
  // Lives inside the legacy IIFE (inserted before the bootstrap), so it can read/write
  // the legacy closure variables (money, rebirthLevel, gameDay …) directly.
  // ===================================================================================
  var DG = (function () {
    const D = DGP.data, K = DGP.K, X = DGP.econ, A = DGP.act;
    const DG = { D, K, X, A, version: '2.0', label: 'Version 2.0 · Empire', S: null, E: null, m: null, apps: {}, mods: [], ready: false };
    const qs = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } })();
    DG.debugOn = !!(DG_BUILD.dev || qs.get('debug') === '1');
    DG.offlineMode = qs.get('offline') === '1';

    // ---------------- Flags ----------------
    const FLAG_DEFAULTS = { shop2: true, family: true, delivery: true, bank: true, lab: true, quests: true, trophies: true, stats: true, prestige: true, fx: true, audio2: true, homeWidgets: true, island2: true, debugPanel: false };
    DG.flags = Object.assign({}, FLAG_DEFAULTS);
    try { const o = JSON.parse(localStorage.getItem('dg_flags') || '{}'); if (o && typeof o === 'object') for (const k in o) if (k in FLAG_DEFAULTS) DG.flags[k] = !!o[k]; } catch (e) { }
    DG.flag = k => !!DG.flags[k];
    DG.setFlag = (k, v) => { DG.flags[k] = !!v; try { const o = {}; for (const x in DG.flags) if (DG.flags[x] !== FLAG_DEFAULTS[x]) o[x] = DG.flags[x]; localStorage.setItem('dg_flags', JSON.stringify(o)); } catch (e) { } };

    // ---------------- Event bus ----------------
    const subs = {};
    DG.on = (ev, fn) => { (subs[ev] = subs[ev] || []).push(fn); return () => { subs[ev] = (subs[ev] || []).filter(f => f !== fn); }; };
    DG.emit = (ev, data) => { (subs[ev] || []).slice().forEach(fn => { try { fn(data); } catch (e) { console.warn('[DG] handler', ev, e); } }); };

    // ---------------- Modules (error isolated) ----------------
    DG.register = (name, init) => { DG.mods.push({ name, init, ok: false }); };
    DG.bootMods = () => { DG.mods.forEach(m => { if (m.ok) return; try { m.init(DG); m.ok = true; } catch (e) { m.err = String(e && e.message || e); console.error('[DG] module failed:', m.name, e); } }); };

    // ---------------- i18n ----------------
    DG.lang = () => (DG.S && DG.S.settings && DG.S.settings.lang === 'en') ? 'en' : 'de';
    DG.L = pair => Array.isArray(pair) ? (DG.lang() === 'en' ? pair[0] : (pair[1] != null ? pair[1] : pair[0])) : (pair == null ? '' : String(pair));
    DG.t = (en, de) => DG.lang() === 'en' ? en : (de != null ? de : en);
    DG.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    DG.fmt = n => fmtMoney(n);
    DG.money = n => fmtMoney(n) + ' €';
    DG.num = n => { n = +n || 0; if (Math.abs(n) < 1000) return (Math.round(n * 10) / 10).toLocaleString(DG.lang() === 'en' ? 'en-US' : 'de-DE'); return fmtMoney(n); };
    DG.pct = v => (v >= 0 ? '+' : '') + Math.round(v * 100) + '%';
    DG.plural = (n, one, many) => n === 1 ? one : many;
    DG.dur = s => { s = Math.max(0, Math.round(s)); if (s < 60) return s + 's'; if (s < 3600) return Math.floor(s / 60) + 'm ' + String(s % 60).padStart(2, '0') + 's'; return Math.floor(s / 3600) + 'h ' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') + 'm'; };

    // ---------------- Wallet bridge: v2 cash IS legacy money ----------------
    const r2 = n => Math.round(n * 100) / 100;
    DG.W = {
      cash: () => +money || 0,
      add: (n, tag) => {
        n = X.safe(n); if (!n) return;
        money = r2((+money || 0) + n);
        if (money < 0) money = 0;
        const S = DG.S;
        if (S && n > 0 && tag !== 'refund') { S.run.earned += n; A.st(S, 'earned', n); }
        if (S && n < 0) A.st(S, 'spent', -n);
        if (Math.abs(n) >= 1000 && tag && BIG_TX[tag]) { try { logTx(n, '🥙 ' + DG.L(BIG_TX[tag])); } catch (e) { } }
        DG.dirty = true;
      },
    };
    const BIG_TX = { renovation: ['Shop renovation', 'Shop-Renovierung'], location: ['New location', 'Neue Location'], rebirth: ['Rebirth', 'Rebirth'], chapter: ['Chapter reward', 'Kapitel-Belohnung'], offline: ['Offline earnings', 'Offline-Einnahmen'], boss: ['Boss reward', 'Boss-Belohnung'], loan: ['Loan repayment', 'Kredit-Rate'], bank: ['Bank transfer', 'Bank-Überweisung'], delivery: ['Delivery', 'Lieferung'] };
    DG.earn = (n, tag) => DG.W.add(Math.abs(n), tag);
    DG.canPay = n => DG.W.cash() >= n;
    DG.pay = (n, tag) => { if (!(n >= 0) || DG.W.cash() < n) return false; DG.W.add(-n, tag); return true; };

    // ---------------- Net worth ----------------
    DG.netWorth = () => {
      let nw = X.netWorth(DG.S, DG.W.cash());
      try { nw += (typeof legacyAssetValue === 'function') ? legacyAssetValue() : 0; } catch (e) { }
      return nw;
    };
    DG.ext = () => ({ netWorth: DG.netWorth(), businesses: Array.isArray(ownedBusinesses) ? ownedBusinesses.length : 0 });

    // ---------------- State lifecycle ----------------
    const now = () => Date.now();
    function migrate(v2) {
      const base = A.newState(now());
      const S = deepFill(v2, base);
      if (!(S.sv >= 1)) S.sv = 1;
      // future schema bumps go here: if (S.sv < 2) { …; S.sv = 2; }
      return S;
    }
    function deepFill(o, def) {
      if (!o || typeof o !== 'object' || Array.isArray(o)) return def;
      for (const k in def) {
        if (!(k in o) || o[k] === undefined) o[k] = def[k];
        else if (def[k] && typeof def[k] === 'object' && !Array.isArray(def[k]) && o[k] && typeof o[k] === 'object' && !Array.isArray(o[k])) deepFill(o[k], def[k]);
      }
      return o;
    }
    // Veteran migration: a legacy save without v2 state. Never loses money; maps progress to a starting chapter.
    function veteran(s) {
      const S = A.newState(now());
      const rb = s.rebirthLevel | 0, orders = s.ordersDone | 0, cash = +s.money || 0;
      const isVet = rb > 0 || orders > 0 || cash > 0;
      if (!isVet) return S;
      let ch = 1;
      if (orders >= 25 || rb >= 1) ch = 2;
      if (rb >= 2 || cash >= 5000) ch = 3;
      if (rb >= 4 || cash >= 1e5) ch = 4;
      if (rb >= 5 && cash >= 1e6) ch = 5;
      S.prog.ch = ch; for (let i = 1; i < ch; i++) S.prog.done[i] = { at: now(), vet: true };
      S.prestige.maxCh = ch;
      if (ch >= 3) { S.prog.bosses.inspector = 1; }
      S.shop.tier = ch >= 4 ? 3 : ch >= 2 ? 2 : 1;
      A.stMax(S, 'maxTier', S.shop.tier);
      S.cur.knowhow = 10 * rb;
      S.stats.served = orders; S.stats.upgrades = 3; S.stats.rushes = ch >= 2 ? 1 : 0; S.stats.questsDone = ch >= 3 ? 1 : 0;
      // Veteran Bonus (master prompt 4.x): Stars = 3 × rebirthLevel², Founding Member title, Kebux gift
      const vStars = 3 * rb * rb;
      S.prestige.stars = (S.prestige.stars | 0) + vStars; S.prestige.starsEver = (S.prestige.starsEver | 0) + vStars;
      S.profile.title = 'founder';
      S.prog.veteran = { at: now(), rb, orders, cash: Math.floor(cash), ch, gift: { knowhow: 25 + 10 * rb, kebux: 50 + 25 * rb, stars: vStars, starter: 1 } };
      S.prog.tut.done = true; S.prog.whatsNew = true;
      S.shop.upg = { k_knife: 3 + rb * 2, s_tip: 2 + rb, m_flyers: 2 + rb };
      return S;
    }
    DG.collect = () => { const S = DG.S; if (!S) return undefined; S.lastSeenAt = now(); return S; };
    DG.apply = s => {
      DG.stop();
      let S = null;
      if (s && s.v2 && typeof s.v2 === 'object') S = migrate(s.v2);
      else {
        // first time on v2: keep a backup of the legacy save before migrating
        try { if (typeof svPut === 'function' && typeof saveEncode === 'function' && currentAccountId) svPut(svK('pre2', currentAccountId), { raw: saveEncode(s), t: now() }); } catch (e) { }
        S = veteran(s || {});
      }
      DG.S = S; DG.E = X.effects(S); DG.loadedAt = now();
      DG.emit('apply', S);
    };
    DG.reset = () => { DG.stop(); DG.S = A.newState(now()); DG.E = X.effects(DG.S); DG.fresh = true; DG.emit('reset', DG.S); };
    DG.afterLoad = () => {
      if (!DG.S) DG.S = A.newState(now());
      DG.E = X.effects(DG.S);
      syncLegacyRebirth();
      // offline earnings
      const away = now() - (DG.S.lastSeenAt || now());
      DG.S.lastSeenAt = now();
      if (away > 60000 && !DG.fresh) {
        const m = X.model(DG.S, { E: DG.E, tod: 1 });
        const off = X.offline(DG.S, DG.E, away, m.idlePerSec);
        if (off.cash > 0) { DG.W.add(off.cash, 'offline'); A.st(DG.S, 'offlineEarned', off.cash); }
        DG.welcome = { away, cash: off.cash, eff: off.eff, capH: off.capH };
      }
      DG.fresh = false;
      DG.start();
      DG.emit('load', DG.S);
      try { updateHud(); applyAppLocks(); } catch (e) { }
    };

    // Legacy app gates & perks follow the v2 Rebirth count (D-012).
    function syncLegacyRebirth() {
      const S = DG.S; if (!S) return;
      const want = Math.min(REBIRTH_LEVELS.length, S.prestige.rebirths | 0);
      if (want > rebirthLevel) { rebirthLevel = want; }
    }
    DG.syncLegacyRebirth = syncLegacyRebirth;
    DG.gateOpen = id => {
      const S = DG.S, g = D.APP_GATES[id]; if (!S || !g) return false;
      return (S.prog.ch | 0) >= g[1] || (S.prestige.maxCh | 0) >= g[1];
    };
    DG.lockLabel = id => { const g = D.APP_GATES[id]; return g ? DG.t('Chapter ', 'Kapitel ') + g[1] : null; };
    DG.lockMsg = id => {
      if (DG.apps[id] && DG.apps[id].lock) { const m = DG.apps[id].lock(); if (m) return m; }
      const g = D.APP_GATES[id]; if (!g) return null;
      return '🔒 ' + DG.t('Unlocks at Chapter ' + g[1] + ' or Rebirth ' + g[0], 'Ab Kapitel ' + g[1] + ' oder Rebirth ' + g[0]);
    };

    // ---------------- Apps registry & navigation hooks ----------------
    DG.app = (id, def) => { DG.apps[id] = def; };
    DG.isApp = id => !!(DG.apps[id] && (!DG.apps[id].flag || DG.flag(DG.apps[id].flag)));
    DG.redirect = id => {
      if (id === 'doener' && DG.flag('shop2') && DG.S && !DG.S.settings.classic && !DG._classicOnce) return 'shop';
      DG._classicOnce = false;
      return id;
    };
    DG.openClassic = () => { DG._classicOnce = true; openApp('doener'); };
    DG.current = null;
    DG.onLeave = (from, to) => { const a = DG.apps[from]; if (a && a.leave) a.leave(to); };
    DG.onOpen = id => {
      DG.current = id;
      const a = DG.apps[id];
      if (a && DG.isApp(id) && DG._prepped !== id) { if (a.open) a.open(); }
      DG._prepped = null;
      DG.emit('open', id);
    };
    // Called by legacy openApp before it activates the screen: v2 screens are built lazily.
    DG.prep = id => {
      const a = DG.apps[id];
      if (a && DG.isApp(id) && !document.getElementById('screen-' + id) && a.open) { a.open(); DG._prepped = id; }
    };
    DG.go = id => { try { openApp(id); } catch (e) { console.warn(e); } };

    // ---------------- Clock ----------------
    let timer = null, lastT = 0, lastDay = null, dayRev = 0, saveAcc = 0;
    DG.start = () => { DG.stop(); lastT = now(); lastDay = gameDay; timer = setInterval(tick, 1000); DG.ready = true; };
    DG.stop = () => { if (timer) clearInterval(timer); timer = null; DG.ready = false; };
    function tick() {
      const S = DG.S; if (!S || !currentAccountId) return;
      const t = now(); let dt = (t - lastT) / 1000; lastT = t;
      if (!(dt > 0)) return; if (dt > 5) dt = 5;   // long gaps are handled as offline on load
      S._now = t; S.lastSeenAt = t;
      DG.E = X.effects(S);
      const h = gameHour | 0;
      const ctx = { E: DG.E, tod: X.timeOfDay(h), rush: DG.rushOn(h), eventMult: DG.eventMult(), buffMult: DG.buffMult(), trafficMod: DG.trafficMod ? DG.trafficMod() : 1 };
      const m = X.model(S, ctx); DG.m = m; DG.ctx = ctx;
      // Shop screen open → the live shop simulation pays per served customer (see shop module).
      // Anywhere else → aggregate idle income.
      let inc = 0;
      if (!(DG.current === 'shop' && document.visibilityState !== 'hidden' && DG.shopLive)) inc = m.idlePerSec * dt;
      else inc = m.locPerSec * dt;
      if (jail) inc *= 0.5;
      if (inc > 0) { DG.W.add(inc, 'idle'); dayRev += inc; }
      A.st(S, 'playSec', dt);
      if (gameDay !== lastDay) { const L = A.closeDay(S, DG.W, DG.E, lastDay, dayRev + (DG.shopDayRev || 0), { incomePerDay: m.idlePerSec * 600 }); DG.shopDayRev = 0; dayRev = 0; lastDay = gameDay; DG.emit('day', L); }
      if (S.shop.rush !== (ctx.rush ? 1 : 0)) { if (ctx.rush) A.st(S, 'rushes'); S.shop.rush = ctx.rush ? 1 : 0; DG.emit('rush', ctx.rush); }
      // net worth history (every 60 s, max 240 points)
      if ((S._nwT || 0) + 60000 < t) { S._nwT = t; S.hist.nw.push([t, Math.round(DG.netWorth())]); if (S.hist.nw.length > 240) S.hist.nw.shift(); }
      const C = A.chapterCheck(S, DG.ext());
      if (C) DG.emit('chapter', C);
      DG.emit('tick', dt);
      saveAcc += dt; if (saveAcc > 20 && DG.dirty) { saveAcc = 0; DG.dirty = false; }
      try { if (DG.dirty) updateHud(); } catch (e) { }
    }
    DG.addDayRev = n => { DG.shopDayRev = (DG.shopDayRev || 0) + n; };
    DG.rushOn = h => (h >= 12 && h < 14) || (h >= 18 && h < 21) || (DG.S && DG.S._rushUntil > now());
    DG.eventMult = () => { try { return Math.max(1, Math.min(4, evMoneyMult() || 1)); } catch (e) { return 1; } };
    DG.buffMult = () => { const S = DG.S; let m = 1; if (S && S._buffUntil > now()) m *= S._buffMult || 1; return m; };

    DG.save = () => { try { saveCurrentAccount(); } catch (e) { } };
    return DG;
  })();
