  // ===================================================================================
  // SHOP EXTRAS (P1-SHOP-11): Combo Meals, Marketing Campaigns, Trending dish.
  //  - Combo Meal: a ticket with main + side + drink pays +15 % (from Chapter 2).
  //  - Trending dish: one non-main dish per game day (≠ Daily Special) is ordered more
  //    often and pays +50 % (from Chapter 2).
  //  - Campaigns: timed traffic boosts bought with Cash (cost = minutes of income),
  //    one at a time, with a cooldown (from Chapter 2). Feeds DG.trafficMod().
  // ===================================================================================
  DG.register('shopExtras', function () {
    const D = DGP.data, X = DGP.econ, ui = DG.ui;
    const SX = DG.shopX = {};
    const CAMPAIGNS = [
      { id: 'flyer', icon: '📄', n: ['Flyer drop', 'Flyer verteilen'], traffic: 0.30, min: 5, costMin: 2, ch: 2 },
      { id: 'radio', icon: '📻', n: ['Local radio spot', 'Lokalradio-Spot'], traffic: 0.60, min: 10, costMin: 6, ch: 4 },
      { id: 'social', icon: '📱', n: ['Social media push', 'Social-Media-Push'], traffic: 1.00, min: 15, costMin: 15, ch: 6 },
    ];
    const COOLDOWN_MIN = 20;
    SX.CAMPAIGNS = CAMPAIGNS;
    const on = () => DG.S && (DG.S.prog.ch | 0) >= 2;
    const mx = () => { const S = DG.S; if (!S.shopX || typeof S.shopX !== 'object') S.shopX = { camp: null, campCd: 0, meals: 0, trends: 0 }; return S.shopX; };

    // Trending dish of the game day
    SX.trend = () => {
      const S = DG.S; if (!on()) return null;
      const pool = X.menuOn(S).filter(d => d.cat !== 'wrap' && d.cat !== 'plate' && d.id !== S.shop.special);
      if (!pool.length) return null;
      return pool[(gameDay * 13 + 5) % pool.length];
    };
    SX.decorate = (lines, m) => {
      const t = SX.trend(); if (!t || !lines.length) return;
      if (!lines.includes(t) && Math.random() < 0.3) lines.push(t);
    };
    SX.tag = (c) => {
      if (!on()) return;
      const t = SX.trend(), ds = c.lines.map(l => l.d);
      c.trend = !!(t && ds.includes(t));
      c.meal = ds.some(d => d.cat === 'wrap' || d.cat === 'plate') && ds.some(d => d.cat === 'sides') && ds.some(d => d.cat === 'drinks');
    };
    SX.payMult = (c) => {
      let m = 1; const S = DG.S;
      if (c.meal) { m *= 1.15; mx().meals++; DGP.act.st(S, 'comboMeals'); }
      if (c.trend) {
        const t = SX.trend(), base = c.lines.reduce((a, l) => a + l.d.price, 0) || 1;
        const share = t ? c.lines.filter(l => l.d === t).reduce((a, l) => a + l.d.price, 0) / base : 0;
        m *= 1 + 0.5 * share; mx().trends++;
      }
      return m;
    };

    // Campaigns → traffic
    SX.active = () => { const c = DG.S && mx().camp; return c && c.until > Date.now() ? c : null; };
    DG.trafficMod = () => { const c = SX.active(); if (!c) return 1; const def = CAMPAIGNS.find(x => x.id === c.id); return def ? 1 + def.traffic : 1; };
    SX.cost = (def) => { const m = DG.m; return Math.max(50, Math.round((m ? m.activePerSec : 0.5) * 60 * def.costMin)); };
    SX.runCampaign = (id) => {
      const S = DG.S, def = CAMPAIGNS.find(x => x.id === id), st = mx(), t = Date.now();
      if (!def || (S.prog.ch | 0) < def.ch) return;
      if (SX.active() || st.campCd > t) { DG.audio.play('error'); ui.toast('⏳ ' + DG.t('Another campaign is running or cooling down', 'Eine Kampagne läuft noch oder kühlt ab'), 'bad'); return; }
      const cost = SX.cost(def);
      if (!DG.pay(cost, 'campaign')) { DG.audio.play('error'); return; }
      st.camp = { id, until: t + def.min * 60000 }; st.campCd = t + (def.min + COOLDOWN_MIN) * 60000;
      DGP.act.st(S, 'campaigns');
      DG.audio.play('upgrade'); ui.toast(def.icon + ' ' + DG.L(def.n) + ': +' + Math.round(def.traffic * 100) + '% ' + DG.t('customers for ', 'Kundschaft für ') + def.min + ' min', 'gold');
      ui.refreshSheets(); DG.save();
    };
    SX.businessHtml = () => {
      if (!on()) return '';
      const S = DG.S, st = mx(), t = Date.now(), act = SX.active(), cd = st.campCd > t && !act ? st.campCd - t : 0, cash = DG.W.cash();
      let h = '<h4>📣 ' + DG.t('Marketing campaigns', 'Marketing-Kampagnen') + '</h4>';
      if (act) { const d = CAMPAIGNS.find(x => x.id === act.id); h += '<div class="dg-card gold"><b>' + d.icon + ' ' + DG.esc(DG.L(d.n)) + '</b> · +' + Math.round(d.traffic * 100) + '%<small>' + DG.dur((act.until - t) / 1000) + '</small></div>'; }
      else if (cd) h += '<p class="dg-muted small">⏳ ' + DG.t('Next campaign in ', 'Nächste Kampagne in ') + DG.dur(cd / 1000) + '</p>';
      h += CAMPAIGNS.map(d => {
        const lock = (S.prog.ch | 0) < d.ch, cost = SX.cost(d);
        return '<div class="dg-loc' + (lock ? ' locked' : '') + '"><div class="dg-uicon">' + d.icon + '</div><div class="dg-uinfo"><b>' + DG.esc(DG.L(d.n)) + '</b><small>' + (lock ? '🔒 ' + DG.t('Chapter ', 'Kapitel ') + d.ch : '+' + Math.round(d.traffic * 100) + '% ' + DG.t('customers', 'Kundschaft') + ' · ' + d.min + ' min') + '</small></div>' +
          (lock ? '' : '<button class="dg-buy" data-act="mkt" data-arg="' + d.id + '" ' + (!act && !cd && cash >= cost ? '' : 'disabled') + '>' + DG.fmt(cost) + ' €</button>') + '</div>';
      }).join('');
      return h;
    };
    SX.infoHtml = () => {
      if (!on()) return '';
      const t = SX.trend(), act = SX.active();
      return (t ? '<span title="Trending">🔥 ' + t.icon + ' +50%</span>' : '') + (act ? '<span title="Campaign">📣 +' + Math.round((DG.trafficMod() - 1) * 100) + '%</span>' : '');
    };
  });
