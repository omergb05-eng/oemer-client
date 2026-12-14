  // ===================================================================================
  // HOME & CHROME — v2 app icons, home widgets, HUD currency bar, Dynamic Island 2.0,
  // Settings section, FTUE coach, What's New (veterans), Welcome Back (offline).
  // ===================================================================================
  DG.register('home', function (DG) {
    const { D, K, X, A, ui } = DG;
    const ICONS = [
      ['quests', '📋', ['Quests', 'Quests'], 'quests'], ['stats', '📊', ['Stats', 'Stats'], 'stats'], ['trophies', '🏆', ['Trophies', 'Trophäen'], 'trophies'],
      ['prestige', '⭐', ['Prestige', 'Prestige'], 'prestige'], ['bank', '🏦', ['Bank', 'Bank'], 'bank'], ['delivery', '🛵', ['Delivery', 'Delivery'], 'delivery'],
      ['lab', '🧪', ['Lab', 'Lab'], 'lab'], ['amora', '💘', ['Amora', 'Amora'], 'family'], ['family', '🏡', ['Family', 'Family'], 'family'],
    ];
    function openV2(id) {
      const a = DG.apps[id]; if (!a) return;
      const msg = a.lock && a.lock(); if (msg) { ui.toast(msg, 'bad'); sfxError(); return; }
      DG.go(id);
    }
    function icons() {
      const grid = document.getElementById('appGrid'); if (!grid) return;
      ICONS.forEach(([id, ic, n, flag]) => {
        let b = grid.querySelector('[data-dgapp="' + id + '"]');
        if (!DG.flag(flag) || !DG.apps[id]) { if (b) b.remove(); return; }
        if (!b) {
          b = document.createElement('button'); b.className = 'appIcon dg-icon'; b.dataset.dgapp = id;
          b.innerHTML = '<div class="glyph g-dg g-' + id + '">' + ic + '<span class="homeBadge dg-badge"></span></div><div class="lbl"></div>';
          b.addEventListener('click', () => openV2(id));
          const shards = grid.querySelector('[data-app="shards"]'); grid.insertBefore(b, shards || null);
        }
        const a = DG.apps[id], lock = a.lock && a.lock();
        b.classList.toggle('locked', !!lock);
        b.querySelector('.lbl').textContent = DG.L(n);
      });
      // badges
      const S = DG.S; if (!S) return;
      const qReady = (S.quests.daily || []).concat(S.quests.weekly || []).filter(q => !q.claimed && DG.prog.qProgress(q) >= q.target).length + (S.quests.claimedDay !== dayKey() ? 1 : 0);
      setBadge('quests', qReady); setBadge('delivery', (S.delivery.orders || []).length && (S.prog.ch | 0) >= 3 ? S.delivery.orders.length : 0);
      setBadge('prestige', S.prestige.stars > 0 && D.TREE.some(n => X.treeCanBuy(S, n) && (S.prestige.tree[n.id] | 0) < n.max && X.treeCost(n, S.prestige.tree[n.id] | 0) <= S.prestige.stars) ? '!' : 0);
      const doener = grid.querySelector('[data-app="doener"] .lbl'); if (doener && DG.flag('shop2')) doener.textContent = DG.t('Döner Shop', 'Dönerladen');
    }
    const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
    function setBadge(id, n) { const b = document.querySelector('[data-dgapp="' + id + '"] .dg-badge'); if (!b) return; b.textContent = n ? n : ''; b.classList.toggle('on', !!n); }

    // ---------------- Home widgets ----------------
    function widgets() {
      if (!DG.flag('homeWidgets')) return;
      const scroll = document.getElementById('homeScroll'); if (!scroll) return;
      let w = document.getElementById('dgWidgets');
      if (!w) { w = document.createElement('div'); w.id = 'dgWidgets'; scroll.insertBefore(w, scroll.firstChild.nextSibling); ui.bind(w, { shop: () => DG.go('doener'), quests: () => openV2('quests'), goal: () => DG.prog.chapterSheet() }); }
      const S = DG.S; if (!S || !DG.m) { w.innerHTML = ''; return; }
      const m = DG.m, C = D.CHAPTERS[S.prog.ch - 1], qs = (S.quests.daily || []);
      const qDone = qs.filter(q => q.claimed || DG.prog.qProgress(q) >= q.target).length;
      const hr = gameHour | 0;
      w.innerHTML = '<button class="dg-wid big" data-act="shop"><small>' + DG.esc(S.profile.shopName || DG.L(D.SHOP_TIERS[S.shop.tier - 1].n)) + '</small><b>' + DG.fmt(m.idlePerSec) + ' €/s</b><span>★ ' + S.shop.rating.toFixed(1) + ' · ' + S.shop.staff.length + ' Staff · ' + (DG.rushOn(hr) ? '⏰ Rush Hour' : String(hr).padStart(2, '0') + ':00') + '</span></button>' +
        '<button class="dg-wid" data-act="goal"><small>' + DG.t('Chapter ', 'Kapitel ') + S.prog.ch + '</small><b>' + DG.esc(C ? DG.L(C.n) : '') + '</b>' + ui.bar(chapterPct(), 'thin gold') + '</button>' +
        (DG.flag('quests') ? '<button class="dg-wid" data-act="quests"><small>Quests</small><b>' + qDone + ' / ' + qs.length + '</b>' + ui.bar(qs.length ? qDone / qs.length : 0, 'thin') + '</button>' : '');
    }
    function chapterPct() { const S = DG.S, C = D.CHAPTERS[S.prog.ch - 1]; if (!C) return 1; const req = C.goals.filter(g => !g.opt); return req.reduce((a, g) => a + DG.prog.goalProgress(g).p, 0) / req.length; }

    // ---------------- HUD currency bar ----------------
    function hud() {
      const h = document.getElementById('hud'); if (!h) return;
      h.classList.add('dg-hud');
      let x = document.getElementById('dgHudX');
      if (!x) { x = document.createElement('div'); x.id = 'dgHudX'; x.className = 'stat dg-hudx'; h.appendChild(x); x.addEventListener('click', () => { sfxTap(); DG.go('stats'); }); }
      const S = DG.S; if (!S || !DG.m) { x.innerHTML = ''; return; }
      x.innerHTML = '<span title="Income">📈 ' + DG.fmt(DG.current === 'shop' && DG.live && DG.live.m ? DG.live.m.activePerSec : DG.m.idlePerSec) + '/s</span>' + (S.prestige.starsEver ? '<span title="Stars">⭐ ' + S.prestige.stars + '</span>' : '') + ((S.prog.ch | 0) >= 3 ? '<span title="Know-How">🧠 ' + Math.floor(S.cur.knowhow) + '</span>' : '');
    }

    // ---------------- Dynamic Island 2.0 ----------------
    function island() {
      if (!DG.flag('island2')) return;
      const isl = document.getElementById('dynamicIsland'); if (!isl) return;
      const S = DG.S; let txt = '';
      if (S) {
        if (DG.boss && DG.boss.until > Date.now()) txt = DG.boss.def.icon + ' ' + DG.boss.got + '/' + DG.boss.need + ' · ' + Math.ceil((DG.boss.until - Date.now()) / 1000) + 's';
        else if (DG.live && DG.live.odUntil > Date.now()) txt = '🔥 Overdrive ' + Math.ceil((DG.live.odUntil - Date.now()) / 1000) + 's';
        else if (DG.rushOn(gameHour | 0) && DG.current === 'shop') txt = '⏰ Rush Hour';
        else if (S.lab.active) txt = '🧪 ' + DG.dur((S.lab.active.until - Date.now()) / 1000);
        else if ((S.delivery.active || []).length) txt = '🛵 ' + S.delivery.active.length + ' ' + DG.t('on the road', 'unterwegs');
      }
      const on = !!txt;
      isl.classList.toggle('dg-live', on);
      let s = isl.querySelector('.dg-isl'); if (!s) { s = document.createElement('span'); s.className = 'dg-isl'; isl.appendChild(s); }
      s.textContent = txt;
    }

    // ---------------- Settings section ----------------
    function settings() {
      const scr = document.getElementById('screen-settings'); if (!scr) return;
      const body = scr.querySelector('.appBody') || scr;
      let box = document.getElementById('dgSettings');
      if (!box) {
        box = document.createElement('div'); box.id = 'dgSettings'; box.className = 'dg-settings'; body.insertBefore(box, body.firstChild);
        ui.bind(box, {
          lang: (l) => { DG.S.settings.lang = l; refreshAll(); },
          tog: (k) => { DG.S.settings[k] = !DG.S.settings[k]; if (k === 'classic' && !DG.S.settings.classic) { } refreshAll(); },
          q: (v) => { DG.S.settings.quality = v; refreshAll(); },
          vol: (v) => { DG.S.settings.sfx = +v; DG.audio.play('coin'); refreshAll(); },
          news: () => whatsNew(true), kit: () => ui.kit(), dbg: () => DG.debug && DG.debug.panel(),
          flag: (k) => { DG.setFlag(k, !DG.flag(k)); refreshAll(); },
          tut: () => { DG.S.prog.tut = { step: 0, done: false }; refreshAll(); DG.go('home'); },
        });
      }
      const S = DG.S; if (!S) { box.innerHTML = ''; return; }
      const st = S.settings, tg = (k, l) => '<button class="dg-setrow" data-act="tog" data-arg="' + k + '"><span>' + l + '</span><i class="dg-tog' + (st[k] ? ' on' : '') + '"></i></button>';
      box.innerHTML = '<div class="dg-card"><b>🥙 DönerGame ' + DG.label + '</b>' +
        '<div class="dg-setrow"><span>🌐 ' + DG.t('Language', 'Sprache') + '</span><span class="dg-seg"><button class="' + (DG.lang() === 'de' ? 'on' : '') + '" data-act="lang" data-arg="de">DE</button><button class="' + (DG.lang() === 'en' ? 'on' : '') + '" data-act="lang" data-arg="en">EN</button></span></div>' +
        '<div class="dg-setrow"><span>✨ ' + DG.t('Quality', 'Qualität') + '</span><span class="dg-seg">' + ['auto', 'low', 'high'].map(v => '<button class="' + (st.quality === v ? 'on' : '') + '" data-act="q" data-arg="' + v + '">' + v.toUpperCase() + '</button>').join('') + '</span></div>' +
        '<div class="dg-setrow"><span>🔊 SFX</span><span class="dg-seg">' + [0, 0.4, 0.8, 1].map(v => '<button class="' + (Math.abs((st.sfx == null ? 0.8 : st.sfx) - v) < 0.05 ? 'on' : '') + '" data-act="vol" data-arg="' + v + '">' + Math.round(v * 100) + '</button>').join('') + '</span></div>' +
        tg('reduceMotion', '🌀 ' + DG.t('Reduce motion', 'Weniger Bewegung')) + tg('haptics', '📳 ' + DG.t('Haptics', 'Vibration')) + tg('assist', '🎯 ' + DG.t('Assist mode (wider Perfect zone)', 'Assist-Modus (größere Perfect-Zone)')) + tg('classic', '🕹️ ' + DG.t('Classic shop (old Dönerladen)', 'Classic-Laden (alter Dönerladen)')) + tg('bigText', '🔠 ' + DG.t('Larger text', 'Größere Schrift')) +
        '<div class="dg-row">' + ui.btn('🆕 ' + DG.t("What's New", 'Was ist neu'), 'data-act="news"', 'sec') + ui.btn('🎓 ' + DG.t('Replay tutorial', 'Tutorial nochmal'), 'data-act="tut"', 'sec') + '</div>' +
        (DG.debugOn ? '<div class="dg-row">' + ui.btn('🧪 UI Kit', 'data-act="kit"', 'sec') + ui.btn('🐞 Debug', 'data-act="dbg"', 'sec') + '</div><div class="dg-flags">' + Object.keys(DG.flags).map(k => '<button class="dg-chip ' + (DG.flag(k) ? 'good' : '') + '" data-act="flag" data-arg="' + k + '">' + k + '</button>').join('') + '</div>' : '') + '</div>';
    }
    function refreshAll() { document.body.classList.toggle('dg-big', !!(DG.S && DG.S.settings.bigText)); document.body.classList.toggle('dg-rm', !!(DG.S && DG.S.settings.reduceMotion)); settings(); icons(); widgets(); hud(); if (DG.prog) DG.prog.banner(); if (DG.renderShop && DG.current === 'shop') DG.renderShop(); DG.save(); }
    DG.refreshChrome = refreshAll;

    // ---------------- What's New / Welcome Back / FTUE ----------------
    function whatsNew(force) {
      const S = DG.S; if (!S) return;
      if (!force && S.prog.whatsNew !== true) return;
      S.prog.whatsNew = 'seen';
      const v = S.prog.veteran;
      ui.modal({ icon: '🆕', title: DG.t('DönerGame 2.0 · Empire', 'DönerGame 2.0 · Empire'), cls: 'gold',
        html: (v ? '<p><b>' + DG.t('Welcome back, veteran!', 'Willkommen zurück, Veteran!') + '</b> ' + DG.t('Your progress moved over: you start in Chapter ' + v.ch + '. Your money, cars, stocks and businesses are untouched.', 'Dein Fortschritt ist umgezogen: Du startest in Kapitel ' + v.ch + '. Geld, Autos, Aktien und Firmen bleiben unverändert.') + '</p>' : '') +
          '<ul class="dg-list"><li>🥙 ' + DG.t('Shop 2.0: tickets, Hands-On, staff, 54 upgrades, 36 dishes', 'Shop 2.0: Tickets, Hands-On, Staff, 54 Upgrades, 36 Gerichte') + '</li><li>📖 ' + DG.t('Campaign: 10 chapters, bosses, story', 'Kampagne: 10 Kapitel, Bosse, Story') + '</li><li>⭐ ' + DG.t('Rebirth with Stars & Mastery Tree', 'Rebirth mit Stars & Mastery Tree') + '</li><li>📋 Quests · 🏆 ' + DG.t('Trophies', 'Trophäen') + ' · 📊 Stats</li><li>🏦 Bank · 🛵 Delivery · 🧪 Lab</li><li>💘 Amora & 🏡 Family</li></ul>' +
          (v ? '<p class="dg-muted">🎁 ' + DG.t('Veteran gift: ', 'Veteranen-Geschenk: ') + v.gift.knowhow + ' Know-How' + (v.gift.kebux ? ' · ' + v.gift.kebux + ' Kebux' : '') + (v.gift.stars ? ' · ⭐ ' + v.gift.stars + ' Stars' : '') + ' · 🎖️ ' + DG.t('Title "Founding Member"', 'Titel „Founding Member“') + '</p>' : ''),
        actions: [{ t: DG.t("Let's go!", 'Los geht’s!'), primary: true, fn: () => { if (v && !v.claimed) { v.claimed = true; S.cur.knowhow += v.gift.knowhow; if (v.gift.kebux && DG.addKebux) DG.addKebux(v.gift.kebux); DG.save(); } } }] });
    }
    function welcome() {
      const w = DG.welcome; if (!w || !(w.cash > 0)) return; DG.welcome = null;
      A.st(DG.S, 'idleClaims');
      DG.audio.play('cash');
      ui.modal({ icon: '🌙', title: DG.t('Welcome back!', 'Willkommen zurück!'), html: '<p>' + DG.t('While you were away (', 'Während du weg warst (') + DG.dur(Math.min(w.away / 1000, w.capH * 3600)) + ')' + DG.t(' your staff earned', ' hat dein Staff verdient') + ':</p><p class="dg-big gold">+' + DG.fmt(w.cash) + ' €</p><small class="dg-muted">' + DG.t('Offline efficiency ', 'Offline-Effizienz ') + Math.round(w.eff * 100) + '% · max ' + w.capH + 'h</small>' });
    }
    const TUT = [
      { at: 'home', t: ['Tap the Döner Shop to open your stand.', 'Tippe auf den Dönerladen, um deinen Stand zu öffnen.'], sel: '#appGrid [data-app="doener"]', done: () => DG.current === 'shop' },
      { at: 'shop', t: ['A customer! Tap their ticket and cook it Hands-On.', 'Kundschaft! Tippe ihr Ticket und koche es Hands-On.'], sel: '#dgRail', done: () => (DG.S.stats.handsOn | 0) >= 1 },
      { at: 'shop', t: ['Hire your first cook – it is free! (Staff)', 'Stell deinen ersten Koch ein – gratis! (Staff)'], sel: '.dg-actions [data-act="staff"]', done: () => DG.S.shop.staff.length >= 1 },
      { at: 'shop', t: ['Now buy an upgrade. Every 10/25/50 levels doubles it!', 'Jetzt ein Upgrade kaufen. Bei 10/25/50 Leveln verdoppelt es sich!'], sel: '.dg-actions [data-act="upg"]', done: () => (DG.S.stats.upgrades | 0) >= 1 },
      { at: '*', t: ['Follow the goal banner at the top. Have fun!', 'Folge dem Ziel-Banner oben. Viel Spaß!'], sel: '#dgGoal', done: () => true, last: true },
    ];
    function coach() {
      const S = DG.S; let c = document.getElementById('dgCoach');
      if (!S || S.prog.tut.done || !DG.flag('shop2') || document.querySelector('.dg-mov')) { if (c) c.remove(); return; }
      let st = TUT[S.prog.tut.step | 0]; if (!st) { S.prog.tut.done = true; if (c) c.remove(); return; }
      if (st.done() && !st.last) { S.prog.tut.step++; DG.audio.play('coin'); st = TUT[S.prog.tut.step]; }
      if (!c) { c = document.createElement('div'); c.id = 'dgCoach'; c.className = 'dg-coach'; document.getElementById('phone').appendChild(c); c.addEventListener('click', () => { if (TUT[S.prog.tut.step] && TUT[S.prog.tut.step].last) { S.prog.tut.done = true; c.remove(); DG.save(); } }); }
      const here = st.at === '*' || st.at === (DG.current || 'home');
      c.classList.toggle('hidden', !here);
      c.innerHTML = '<span>🧔</span><p><b>Haluk:</b> ' + DG.esc(DG.L(st.t)) + (st.last ? ' <u>OK</u>' : '') + '</p>';
      document.querySelectorAll('.dg-hl').forEach(e => e.classList.remove('dg-hl'));
      const tgt = here && document.querySelector(st.sel); if (tgt) tgt.classList.add('dg-hl');
    }

    // ---------------- Wiring ----------------
    let acc = 0;
    DG.on('tick', (dt) => { hud(); island(); coach(); acc += dt; const hs = document.getElementById('screen-home'); if (acc >= 2 || (hs && hs.classList.contains('active') && !(document.getElementById('dgWidgets') || {}).childElementCount)) { acc = 0; if (hs && hs.classList.contains('active')) { widgets(); icons(); } } });
    DG.on('open', (id) => { if (id === 'home') { widgets(); icons(); } if (id === 'settings') settings(); coach(); });
    DG.on('load', () => {
      refreshAll();
      const rv = document.querySelector('#screen-home .relVer'); if (rv) rv.innerHTML = 'Version 2.0 · <b>Empire</b>';
      setTimeout(() => { welcome(); whatsNew(false); }, 600);
    });
  });
