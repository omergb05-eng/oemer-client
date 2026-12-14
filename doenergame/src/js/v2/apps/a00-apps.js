  // ===================================================================================
  // NEW APPS — Quests, Stats, Trophies, Bank, Delivery, Lab.
  // ===================================================================================
  DG.register('apps', function (DG) {
    const { D, K, X, A, ui } = DG;
    const scr = {};
    function screen(id, icon, title) { if (!scr[id]) { scr[id] = ui.screen(id, { icon, title }); scr[id].querySelector('.dg-body')._bound = 0; } return scr[id].querySelector('.dg-body'); }
    function bindOnce(body, acts) { if (body._bound) return; body._bound = 1; ui.bind(body, acts); }

    // ---------------- Quests ----------------
    DG.app('quests', { flag: 'quests', open: () => quests() });
    function quests() {
      const b = screen('quests', '📋', DG.t('Quests', 'Quests')), S = DG.S, G = DG.prog; G.ensureQuests();
      const Q = S.quests, cal = Q.claimedDay !== new Date().getFullYear() + '-' + (new Date().getMonth() + 1) + '-' + new Date().getDate();
      const row = (q) => { const p = G.qProgress(q), ok = p >= q.target; return '<div class="dg-quest' + (q.claimed ? ' claimed' : ok ? ' ready' : '') + '"><div class="dg-uinfo"><b>' + DG.esc(G.qText(q)) + '</b>' + ui.bar(p / q.target, ok ? 'gold' : '') + '<small>' + DG.num(p) + ' / ' + DG.num(q.target) + '</small></div>' + (q.claimed ? '<span class="dg-chip good">✓</span>' : '<button class="dg-buy" data-act="claim" data-arg="' + q.id + '" ' + (ok ? '' : 'disabled') + '>🎁</button>') + '</div>'; };
      const B = Q.bounty;
      b.innerHTML = '<div class="dg-card dg-cal"><b>📅 ' + DG.t('Daily reward', 'Tägliche Belohnung') + '</b><div class="dg-days">' + [1, 2, 3, 4, 5, 6, 7].map(d => '<span class="' + (d <= Q.calDay && !(cal && d > Q.calDay) ? 'got' : '') + (cal && d === (Q.calDay % 7) + 1 ? ' today' : '') + '">' + (d === 7 ? '🎁' : d) + '</span>').join('') + '</div>' + (cal ? ui.btn(DG.t('Claim', 'Abholen'), 'data-act="cal"') : '<small class="dg-muted">' + DG.t('Come back tomorrow!', 'Komm morgen wieder!') + '</small>') + '</div>' +
        (B ? '<div class="dg-card gold"><b>🎯 Bounty</b><p>' + DG.esc(DG.L(B.n).replace('{n}', B.v)) + ' · ' + Math.max(0, Math.ceil((B.until - Date.now()) / 1000)) + 's</p></div>' : '') +
        '<h4>☀️ ' + DG.t('Daily', 'Täglich') + ' · 🔥 Streak ' + Q.streak + '</h4>' + Q.daily.map(row).join('') +
        '<h4>📆 ' + DG.t('Weekly', 'Wöchentlich') + '</h4>' + Q.weekly.map(row).join('');
      bindOnce(b, {
        claim: (id) => { const q = DG.S.quests.daily.concat(DG.S.quests.weekly).find(x => x.id === id); const out = q && DG.prog.claimQuest(q); if (out) { ui.toast('🎁 ' + out.join(' · '), 'good'); DG.fx.confetti(25); } quests(); },
        cal: () => { const r = DG.prog.dailyReward(); if (r) { DG.audio.play('milestone'); ui.modal({ icon: '📅', title: DG.t('Day ', 'Tag ') + r.day, html: '<p>' + r.out.join('<br>') + '</p>' }); } quests(); },
      });
    }

    // ---------------- Stats ----------------
    DG.app('stats', { flag: 'stats', open: () => stats() });
    function spark(arr, w, h) {
      if (arr.length < 2) return '<div class="dg-muted small">' + DG.t('Collecting data…', 'Sammle Daten…') + '</div>';
      const vs = arr.map(x => Math.log10(Math.max(1, x[1]))), mn = Math.min(...vs), mx = Math.max(...vs) || 1;
      const pts = vs.map((v, i) => (i / (vs.length - 1) * w).toFixed(1) + ',' + (h - (mx > mn ? (v - mn) / (mx - mn) : 0.5) * (h - 6) - 3).toFixed(1)).join(' ');
      return '<svg class="dg-spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" role="img" aria-label="Net worth chart"><polyline points="' + pts + '" fill="none" stroke="#FFD24C" stroke-width="2"/></svg>';
    }
    function stats() {
      const b = screen('stats', '📊', DG.t('Stats', 'Stats')), S = DG.S, E = DG.E, m = DG.m || X.model(S, { E, tod: 1 });
      const st = S.stats, nw = DG.netWorth();
      const mults = [['Upgrades: ' + DG.t('prices', 'Preise'), E['price.all'] || 0], [DG.t('Traffic', 'Kundschaft'), E.traffic || 0], ['Rebirth', E.rebirth || 0], ['Stars', E.stars || 0], ['Achievements', E.ach || 0], [DG.t('Tips', 'Trinkgeld'), m.tipPct || 0], [DG.t('Automation', 'Automation'), E.auto || 0], ['Idle', E.idle || 0]];
      const L = S.hist.ledger || [];
      const BR = DG.bridge, la = BR ? BR.legacyAssets() : null, esc = BR ? BR.escrowTotal() : 0;
      const nwRows = la ? [['💶 Cash', DG.W.cash()], ['🥙 Shop & Locations', X.netWorth(S, 0)], ['📈 ' + DG.t('Stocks/Crypto', 'Aktien/Krypto'), la.stocks], ['🏢 ' + DG.t('Businesses', 'Firmen'), la.businesses], ['🚗 ' + DG.t('Cars', 'Autos'), la.cars], ['🏝️ ' + DG.t('Real estate', 'Immobilien'), la.estate], ['🏦 ' + DG.t('Escrow', 'Treuhand'), esc]].filter(r => r[1] > 0) : [];
      const caps = BR ? Object.keys(BR.SOURCES).map(k => { const bs = S.bridge || {}, got = bs.day === gameDay ? (+((bs.got || {})[k]) || 0) : 0, cap = BR.cap(k); return '<div class="dg-goalrow"><span>' + DG.esc(DG.L(BR.SOURCES[k].n)) + '</span><em>' + DG.fmt(got) + ' / ' + DG.fmt(cap) + ' €</em></div>'; }).join('') : '';
      b.innerHTML = (S.profile.title === 'founder' ? '<div class="dg-row"><span class="dg-chip gold">🎖️ Founding Member</span>' + (S.profile.gen > 1 ? '<span class="dg-chip">' + DG.t('Generation ', 'Generation ') + S.profile.gen + '</span>' : '') + '</div>' : '') +
        '<div class="dg-card"><small>Net Worth</small><b class="dg-big">' + DG.fmt(nw) + ' €</b>' + spark(S.hist.nw, 300, 70) + nwRows.map(r => '<div class="dg-goalrow"><span>' + r[0] + '</span><em>' + DG.fmt(r[1]) + ' €</em></div>').join('') + '</div>' +
        (caps ? '<details class="dg-card"><summary><b>🏦 ' + DG.t('Side income · daily limits', 'Nebeneinnahmen · Tageslimits') + '</b></summary><small>' + DG.t('Side apps may earn up to this much per game day; the rest waits in escrow for the next day.', 'Neben-Apps zahlen pro Spieltag bis zu diesem Betrag aus; der Rest wartet in der Treuhand auf den nächsten Tag.') + '</small>' + caps + '</details>' : '') +
        '<div class="dg-statg">' + [['💶', DG.t('Income/s (active)', 'Einnahmen/s (aktiv)'), DG.fmt(m.activePerSec)], ['🌙', DG.t('Idle/s', 'Idle/s'), DG.fmt(m.idlePerSec)], ['👥', DG.t('Customers/min', 'Kunden/Min'), m.cpm.toFixed(1)], ['🧾', DG.t('Avg. order', 'Ø Bestellung'), DG.fmt(m.perCust) + ' €'], ['🧑‍🍳', DG.t('Served', 'Bedient'), DG.num(st.served || 0)], ['🎯', 'Perfects', DG.num(st.perfects || 0)], ['💸', DG.t('Earned (all)', 'Verdient (gesamt)'), DG.fmt(st.earned || 0)], ['⏱️', DG.t('Play time', 'Spielzeit'), DG.dur(st.playSec || 0)], ['⭐', DG.t('Rebirths', 'Rebirths'), S.prestige.rebirths], ['🏆', DG.t('Trophy tiers', 'Trophäen-Stufen'), S.ach._tiers]].map(x => '<div><span>' + x[0] + '</span><small>' + x[1] + '</small><b>' + x[2] + '</b></div>').join('') + '</div>' +
        '<h4>' + DG.t('Multipliers', 'Multiplikatoren') + '</h4><div class="dg-mults">' + mults.map(x => '<div><span>' + x[0] + '</span><b>' + DG.pct(x[1]) + '</b></div>').join('') + '</div>' +
        '<h4>📒 ' + DG.t('Ledger', 'Kassenbuch') + '</h4>' + (L.length ? '<table class="dg-tbl"><tr><th>' + DG.t('Day', 'Tag') + '</th><th>' + DG.t('Revenue', 'Umsatz') + '</th><th>' + DG.t('Wages+Upkeep', 'Lohn+Fixkosten') + '</th><th>' + DG.t('Profit', 'Gewinn') + '</th></tr>' + L.slice(0, 14).map(x => '<tr><td>' + (x.day + 1) + '</td><td>' + DG.fmt(x.rev) + '</td><td>' + DG.fmt(x.costs) + '</td><td class="' + (x.profit >= 0 ? 'good' : 'bad') + '">' + DG.fmt(x.profit) + '</td></tr>').join('') + '</table>' : ui.empty('📒', DG.t('No closed day yet.', 'Noch kein abgeschlossener Tag.')));
    }

    // ---------------- Trophies ----------------
    DG.app('trophies', { flag: 'trophies', open: () => trophies() });
    function trophies() {
      const b = screen('trophies', '🏆', DG.t('Trophies', 'Trophäen')), S = DG.S; DG.prog.checkAch(true);
      const tot = D.ACHIEVEMENTS.length * D.ACH_TIERS.length;
      b.innerHTML = '<div class="dg-card"><b>' + S.ach._tiers + ' / ' + tot + '</b> ' + ui.bar(S.ach._tiers / tot, 'gold') + '<small>' + DG.t('Income bonus', 'Einkommens-Bonus') + ': ' + DG.pct(Math.min(D.ACH_BONUS_CAP, S.ach._tiers * D.ACH_BONUS_PER_TIER)) + '</small></div>' +
        D.ACHIEVEMENTS.map(a => {
          const t = S.ach[a.id] | 0, v = DG.prog.achVal(a), nx = a.t[t];
          return '<div class="dg-ach t' + t + '"><div class="dg-uicon">' + a.icon + '</div><div class="dg-uinfo"><b>' + DG.esc(DG.L(a.n)) + '</b><small>' + (t ? D.ACH_TIERS.slice(0, t).map(T => '<span style="color:' + T[2] + '">●</span>').join('') + ' ' + DG.L([D.ACH_TIERS[t - 1][0], D.ACH_TIERS[t - 1][1]]) : DG.t('Not yet', 'Noch nicht')) + '</small>' + (nx != null ? ui.bar(v / nx, 'thin') + '<small>' + DG.num(Math.min(v, nx)) + ' / ' + DG.num(nx) + '</small>' : '') + '</div></div>';
        }).join('');
    }

    // ---------------- Bank ----------------
    DG.app('bank', { flag: 'bank', open: () => bank(), lock: () => (DG.S && (DG.S.prog.ch | 0) < 3) ? '🔒 ' + DG.t('Bank opens in Chapter 3', 'Bank ab Kapitel 3') : null });
    function bank() {
      const b = screen('bank', '🏦', 'Bank'), S = DG.S, B = S.bank, m = DG.m || X.model(S, { E: DG.E, tod: 1 });
      const ipd = Math.max(1, m.idlePerSec * 600), maxLoan = Math.floor(ipd * 3 * (B.credit / 600));
      b.innerHTML = '<div class="dg-card"><small>' + DG.t('Savings', 'Sparkonto') + '</small><b class="dg-big">' + DG.fmt(B.savings) + ' €</b><small>' + DG.t('Interest', 'Zinsen') + ' ' + (K.BANK_RATE * 100).toFixed(1) + '% / ' + DG.t('day', 'Tag') + ' · ' + DG.t('counts to Net Worth, safe from wealth tax', 'zählt zum Net Worth') + '</small><div class="dg-row">' +
        [0.1, 0.5, 1].map(f => ui.btn('+' + Math.round(f * 100) + '%', 'data-act="dep" data-arg="' + f + '"', 'sec')).join('') + ui.btn(DG.t('Withdraw all', 'Alles abheben'), 'data-act="wd"', 'sec') + '</div></div>' +
        '<div class="dg-card"><small>' + DG.t('Loan', 'Kredit') + '</small><b class="dg-big ' + (B.loan ? 'bad' : '') + '">' + DG.fmt(B.loan) + ' €</b><small>' + DG.t('Credit score', 'Schufa-Score') + ' ' + Math.round(B.credit) + ' · ' + DG.t('max', 'max.') + ' ' + DG.fmt(maxLoan) + ' €</small><div class="dg-row">' +
        ui.btn(DG.t('Take loan', 'Kredit aufnehmen'), 'data-act="loan" ' + (B.loan ? 'disabled' : ''), 'sec') + ui.btn(DG.t('Repay', 'Zurückzahlen'), 'data-act="repay" ' + (B.loan ? '' : 'disabled'), 'sec') + '</div><small class="dg-muted">' + DG.t('Rates are paid at the end of each in-game day. Fictional bank, fictional money.', 'Raten werden am Ende jedes Spieltags bezahlt. Fiktive Bank, fiktives Geld.') + '</small></div>';
      bindOnce(b, {
        dep: (f) => { const n = Math.floor(DG.W.cash() * +f); if (n <= 0) return; DG.W.add(-n, 'bank'); DG.S.bank.savings += n; A.st(DG.S, 'deposits'); DG.audio.play('coin'); bank(); DG.save(); },
        wd: () => { const n = DG.S.bank.savings; if (n <= 0) return; DG.S.bank.savings = 0; DG.W.add(n, 'refund'); DG.audio.play('cash'); bank(); DG.save(); },
        loan: () => { const S2 = DG.S, mm = DG.m || X.model(S2, { E: DG.E, tod: 1 }); const amt = Math.floor(Math.max(1, mm.idlePerSec * 600) * 3 * (S2.bank.credit / 600)); if (amt < 100) return; ui.confirm(DG.t('Take a loan?', 'Kredit aufnehmen?'), '<p>' + DG.fmt(amt) + ' €</p><p class="dg-muted">' + DG.t('Repaid automatically each day with interest.', 'Wird täglich mit Zinsen automatisch abbezahlt.') + '</p>', DG.t('Take loan', 'Aufnehmen'), () => { S2.bank.loan = amt; DG.W.add(amt, 'refund'); bank(); DG.save(); }); },
        repay: () => { const S2 = DG.S, n = Math.min(S2.bank.loan, DG.W.cash()); if (n <= 0) return; DG.W.add(-n, 'loan'); S2.bank.loan -= n; if (S2.bank.loan < 1) { S2.bank.loan = 0; S2.bank.credit = Math.min(850, S2.bank.credit + 15); } DG.audio.play('coin'); bank(); DG.save(); },
      });
    }

    // ---------------- Delivery ----------------
    DG.app('delivery', { flag: 'delivery', open: () => delivery(), lock: () => (DG.S && (DG.S.prog.ch | 0) < 3) ? '🔒 ' + DG.t('Delivery opens in Chapter 3', 'Delivery ab Kapitel 3') : null });
    const STREETS = ['Lindenstraße', 'Hafenweg', 'Marktplatz', 'Ringstraße', 'Bahnhofstraße', 'Gartenweg', 'Uni-Campus', 'Altstadt', 'Parkallee', 'Kanalufer'];
    function dlvTick() {
      const S = DG.S, Dv = S.delivery, t = Date.now(); if (!S || (S.prog.ch | 0) < 3) return;
      const m = DG.m; if (!m) return;
      if (Dv.orders.length < 4 && t > (Dv.next || 0)) {
        const dist = 1 + Math.floor(Math.random() * 5);
        Dv.orders.push({ id: 'o' + t, st: STREETS[(Math.random() * STREETS.length) | 0], dist, pay: Math.max(5, m.perCust * (1.3 + dist * 0.25) * (1 + (DG.E.fleet || 0))), until: t + 120000 });
        Dv.next = t + (25 + Math.random() * 35) * 1000 / (1 + (DG.E.fleet || 0));
      }
      Dv.orders = Dv.orders.filter(o => o.until > t);
      Dv.active = Dv.active.filter(a => { if (a.at <= t) { DG.W.add(a.pay, 'delivery'); Dv.done++; A.st(S, 'deliveries'); Dv.rating = Math.min(5, Dv.rating + 0.02); if (DG.current === 'delivery') { DG.audio.play('cash'); delivery(); } return false; } return true; });
    }
    DG.on('tick', dlvTick);
    function delivery() {
      const b = screen('delivery', '🛵', 'Delivery'), S = DG.S, Dv = S.delivery, t = Date.now();
      const free = Dv.riders - Dv.active.length, rCost = Math.round(500 * Math.pow(3.2, Dv.riders));
      b.innerHTML = '<div class="dg-sumrow"><span>🛵 ' + free + ' / ' + Dv.riders + ' ' + DG.t('riders free', 'Fahrer frei') + '</span><span>★ ' + Dv.rating.toFixed(1) + '</span><span>✅ ' + Dv.done + '</span></div>' +
        '<div class="dg-map">' + Dv.active.map(a => '<span class="dg-rider" style="--p:' + Math.min(1, 1 - (a.at - t) / a.dur).toFixed(2) + '">🛵</span>').join('') + '<span class="dg-home">🥙</span></div>' +
        '<h4>' + DG.t('Open orders', 'Offene Bestellungen') + '</h4>' + (Dv.orders.length ? Dv.orders.map(o => '<div class="dg-loc"><div class="dg-uicon">📦</div><div class="dg-uinfo"><b>' + o.st + '</b><small>' + o.dist + ' km · ' + Math.ceil((o.until - t) / 1000) + 's</small></div><button class="dg-buy" data-act="go" data-arg="' + o.id + '" ' + (free > 0 ? '' : 'disabled') + '>' + DG.fmt(o.pay) + ' €</button></div>').join('') : ui.empty('📭', DG.t('No orders right now.', 'Gerade keine Bestellungen.'))) +
        '<h4>' + DG.t('On the road', 'Unterwegs') + '</h4>' + (Dv.active.length ? Dv.active.map(a => '<div class="dg-loc"><div class="dg-uicon">🛵</div><div class="dg-uinfo"><b>' + a.st + '</b>' + ui.bar(1 - (a.at - t) / a.dur) + '</div><small>' + Math.max(0, Math.ceil((a.at - t) / 1000)) + 's</small></div>').join('') : '<p class="dg-muted small">—</p>') +
        '<div class="dg-row">' + ui.btn('🛵 ' + DG.t('Hire rider', 'Fahrer einstellen') + ' · ' + DG.fmt(rCost) + ' €', 'data-act="rider" ' + (Dv.riders < 8 && DG.W.cash() >= rCost ? '' : 'disabled'), 'sec') + ui.btn('⚡ Auto-Dispatch', 'data-act="auto"', S.flags.autoDispatch ? 'pri' : 'sec') + '</div>';
      bindOnce(b, {
        go: (id) => dispatch(id),
        rider: () => { const Dv2 = DG.S.delivery, c = Math.round(500 * Math.pow(3.2, Dv2.riders)); if (Dv2.riders >= 8 || !DG.pay(c, 'delivery')) { DG.audio.play('error'); return; } Dv2.riders++; DG.audio.play('upgrade'); delivery(); DG.save(); },
        auto: () => { DG.S.flags.autoDispatch = !DG.S.flags.autoDispatch; delivery(); },
      });
      clearTimeout(b._t); b._t = setTimeout(() => { if (DG.current === 'delivery') delivery(); }, 1000);
    }
    function dispatch(id) {
      const S = DG.S, Dv = S.delivery, o = Dv.orders.find(x => x.id === id); if (!o || Dv.active.length >= Dv.riders) return;
      Dv.orders = Dv.orders.filter(x => x !== o); const dur = (10 + o.dist * 8) * 1000 / (1 + (DG.E.fleet || 0) * 0.5);
      Dv.active.push({ st: o.st, pay: o.pay, at: Date.now() + dur, dur }); DG.audio.play('whoosh'); if (DG.current === 'delivery') delivery();
    }
    DG.on('tick', () => { const S = DG.S; if (!S || !S.flags.autoDispatch) return; const Dv = S.delivery; if (Dv.orders.length && Dv.active.length < Dv.riders) { const o = Dv.orders[0]; o.pay *= 0.85; dispatch(o.id); } });

    // ---------------- Lab ----------------
    DG.app('lab', { flag: 'lab', open: () => lab(), lock: () => (DG.S && (DG.S.prog.ch | 0) < 5 && (DG.S.prestige.maxCh | 0) < 5) ? '🔒 ' + DG.t('Lab opens in Chapter 5', 'Lab ab Kapitel 5') : null });
    function labTick() {
      const S = DG.S; if (!S || !S.lab.active) return;
      if (S.lab.active.until <= Date.now()) {
        const n = D.LAB.find(x => x.id === S.lab.active.id); S.lab.done[S.lab.active.id] = 1; S.lab.active = null; A.st(S, 'research'); DG.E = X.effects(S);
        DG.audio.play('milestone'); ui.toast('🧪 ' + (n ? DG.L(n.n) : '') + ' ' + DG.t('researched!', 'erforscht!'), 'gold'); if (DG.current === 'lab') lab(); DG.save();
      }
    }
    DG.on('tick', labTick);
    function lab() {
      const b = screen('lab', '🧪', 'Lab'), S = DG.S, t = Date.now(), act = S.lab.active;
      const br = {}; D.LAB.forEach(n => (br[n.br] = br[n.br] || []).push(n));
      let h = '<div class="dg-sumrow"><span>🧠 ' + Math.floor(S.cur.knowhow) + ' Know-How</span><span>✅ ' + Object.keys(S.lab.done).length + ' / ' + D.LAB.length + '</span></div>';
      if (act) { const n = D.LAB.find(x => x.id === act.id); h += '<div class="dg-card gold"><b>🧪 ' + DG.esc(DG.L(n.n)) + '</b>' + ui.bar(1 - (act.until - t) / (act.dur || 1)) + '<small>' + DG.dur((act.until - t) / 1000) + '</small></div>'; }
      for (const k in br) {
        h += '<h4>' + k.toUpperCase() + '</h4>' + br[k].map(n => {
          const done = S.lab.done[n.id], req = n.req && !S.lab.done[n.req], can = !done && !req && !act && S.cur.knowhow >= n.kh && DG.W.cash() >= n.cash;
          return '<div class="dg-loc' + (done ? ' own' : req ? ' locked' : '') + '"><div class="dg-uicon">' + n.icon + '</div><div class="dg-uinfo"><b>' + DG.esc(DG.L(n.n)) + '</b><small>' + (done ? '✅' : req ? '🔒 ' + DG.esc(DG.L((D.LAB.find(x => x.id === n.req) || {}).n || '')) : '🧠 ' + n.kh + ' · 💶 ' + DG.fmt(n.cash) + ' · ⏱️ ' + n.min + ' min') + '</small></div>' + (done || req ? '' : '<button class="dg-buy" data-act="rs" data-arg="' + n.id + '" ' + (can ? '' : 'disabled') + '>' + DG.t('Research', 'Forschen') + '</button>') + '</div>';
        }).join('');
      }
      b.innerHTML = h;
      bindOnce(b, { rs: (id) => { const S2 = DG.S, n = D.LAB.find(x => x.id === id); if (!n || S2.lab.active || S2.cur.knowhow < n.kh || !DG.pay(n.cash, 'lab')) { DG.audio.play('error'); return; } S2.cur.knowhow -= n.kh; const dur = n.min * 60000 * (1 - Math.min(0.5, DG.E.labSpeed || 0)); S2.lab.active = { id, until: Date.now() + dur, dur }; DG.audio.play('upgrade'); lab(); DG.save(); } });
      clearTimeout(b._t); if (act) b._t = setTimeout(() => { if (DG.current === 'lab') lab(); }, 1000);
    }
    // Know-How trickles in from Head Chefs and play
    DG.on('tick', (dt) => { const S = DG.S; if (!S) return; S.cur.knowhow += dt / 60 * (0.4 + 0.6 * S.shop.staff.filter(s => s.role === 'head_chef').length) * ((S.prog.ch | 0) >= 3 ? 1 : 0.3); });
  });
