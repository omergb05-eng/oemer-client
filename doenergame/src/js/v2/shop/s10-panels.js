  // ===================================================================================
  // SHOP PANELS — Upgrades, Staff, Menu, Business (tiers, locations, managers), More.
  // ===================================================================================
  DG.register('panels', function (DG) {
    const { D, K, X, A, ui } = DG;
    const P = DG.panels = {};
    let buyMode = 1, upgCat = 'kitchen';

    function upgVisible(u) { const S = DG.S; if (u.fam) { const F = S.family; if (u.fam === 'child' && !(F.kids || []).length) return false; if (u.fam === 'married' && !F.married) return false; if (u.fam === 'partner' && !F.partner) return false; } return true; }
    function upgLocked(u) { return (DG.S.prog.ch | 0) < u.ch && (DG.S.prestige.maxCh | 0) < u.ch; }
    P.canBuyAny = () => { const S = DG.S, c = DG.W.cash(); return D.UPGRADES.some(u => upgVisible(u) && !upgLocked(u) && (S.shop.upg[u.id] | 0) < u.max && X.upCost(u, S.shop.upg[u.id] | 0) <= c); };
    function effText(u, lv) {
      const v = X.upVal(u, lv);
      const label = ({ 'speed.spit': ['Spit speed', 'Spieß-Tempo'], 'speed.fryer': ['Fryer speed', 'Fritteusen-Tempo'], 'speed.prep': ['Prep speed', 'Prep-Tempo'], 'speed.drinks': ['Drinks speed', 'Getränke-Tempo'], 'speed.dessert': ['Dessert speed', 'Dessert-Tempo'], 'speed.serve': ['Service speed', 'Service-Tempo'], 'speed.all': ['All stations', 'Alle Stationen'], quality: ['Quality', 'Qualität'], tip: ['Tips', 'Trinkgeld'], patience: ['Patience', 'Geduld'], traffic: ['Customers', 'Kundschaft'], 'price.all': ['All prices', 'Alle Preise'], 'price.spit': ['Spit dish prices', 'Spieß-Preise'], 'price.dough': ['Dough dish prices', 'Teig-Preise'], basket: ['Order size', 'Bestellwert'], auto: ['Staff automation', 'Staff-Automation'], idle: ['Idle income', 'Idle-Einnahmen'], rail: ['Ticket slots', 'Ticket-Plätze'], queue: ['Queue length', 'Schlangenlänge'], staffSlots: ['Staff slots', 'Staff-Plätze'], seats: ['Seats', 'Sitzplätze'], wage: ['Lower wages', 'Weniger Lohn'], upkeep: ['Lower upkeep', 'Weniger Fixkosten'], offlineEff: ['Offline income', 'Offline-Einnahmen'], offlineCap: ['Offline hours', 'Offline-Stunden'], repGain: ['Reputation', 'Reputation'], satisfaction: ['Satisfaction', 'Zufriedenheit'], manager: ['Manager power', 'Manager-Power'] })[u.eff];
      const name = label ? DG.L(label) : u.eff;
      const absolute = !u.ms || ['rail', 'queue', 'staffSlots', 'seats', 'offlineCap'].includes(u.eff);
      return name + ' ' + (absolute ? '+' + (Math.round(v * 10) / 10) : DG.pct(v));
    }

    // ---------------- Upgrades ----------------
    P.upgrades = () => ui.sheet({
      title: '⬆️ ' + DG.t('Upgrades', 'Upgrades'), tall: true,
      render: (sh) => {
        const S = DG.S, cash = DG.W.cash();
        ui.tabs(sh.tabs, D.UPGRADE_CATS.filter(c => c[0] !== 'family' || D.UPGRADES.some(u => u.cat === 'family' && upgVisible(u))).map(c => [c[0], c[1] + ' ' + DG.L([c[2], c[3]])]), upgCat, (k) => { upgCat = k; sh.render(); });
        const list = D.UPGRADES.filter(u => u.cat === upgCat && upgVisible(u));
        sh.body.innerHTML = '<div class="dg-buymode">' + [1, 10, 'max'].map(k => '<button class="' + (buyMode === k ? 'on' : '') + '" data-act="mode" data-arg="' + k + '">' + (k === 'max' ? 'MAX' : '×' + k) + '</button>').join('') + '</div>' +
          list.map(u => {
            const lv = S.shop.upg[u.id] | 0, locked = upgLocked(u), maxed = lv >= u.max;
            let k = buyMode === 'max' ? Math.max(1, X.maxAffordable(u, lv, cash)) : buyMode; k = Math.min(k, u.max - lv);
            const cost = maxed ? 0 : X.bulkCost(u, lv, Math.max(1, k));
            const nm = X.nextMilestone ? X.nextMilestone(lv) : null;
            const can = !locked && !maxed && cash >= cost;
            return '<div class="dg-upg' + (locked ? ' locked' : '') + (maxed ? ' maxed' : '') + '"><div class="dg-uicon">' + u.icon + '</div><div class="dg-uinfo"><b>' + DG.esc(DG.L(u.n)) + ' <small>Lv ' + lv + (u.max < 999 ? '/' + u.max : '') + '</small></b>' +
              '<small>' + (locked ? '🔒 ' + DG.t('Chapter ', 'Kapitel ') + u.ch : effText(u, lv) + (maxed ? '' : ' → ' + effText(u, lv + Math.max(1, k)).split(' ').pop())) + '</small>' +
              (u.ms && !maxed && nm ? ui.bar((lv - (D.MILESTONES.filter(t => t <= lv).pop() || 0)) / (nm - (D.MILESTONES.filter(t => t <= lv).pop() || 0)), 'thin gold') + '<small class="dg-ms">×2 @ ' + nm + '</small>' : '') + '</div>' +
              (maxed ? '<span class="dg-chip good">MAX</span>' : '<button class="dg-buy" data-act="buy" data-arg="' + u.id + '" ' + (can ? '' : 'disabled') + '>' + (k > 1 ? '×' + k + '<br>' : '') + DG.fmt(cost) + ' €</button>') + '</div>';
          }).join('');
      },
      acts: {
        mode: (k) => { buyMode = k === 'max' ? 'max' : +k; ui.refreshSheets(); },
        buy: (id, b) => {
          const S = DG.S, u = X.upgById[id], lv = S.shop.upg[id] | 0;
          let k = buyMode === 'max' ? Math.max(1, X.maxAffordable(u, lv, DG.W.cash())) : buyMode;
          const before = lv, r = A.buyUpgrade(S, DG.W, id, k);
          if (!r.ok) { DG.audio.play('error'); return; }
          const after = S.shop.upg[id] | 0;
          const hit = D.MILESTONES.some(t => before < t && after >= t);
          DG.audio.play(hit ? 'milestone' : 'upgrade'); DG.fx.pop(b);
          if (hit) { DG.fx.burst(b, '⭐', 10); ui.toast('⭐ ' + DG.L(u.n) + ' ×2!', 'gold'); }
          DG.E = X.effects(S); DG.emit('upgrade', { id, lv: after }); updateHud(); ui.refreshSheets(); DG.save();
        },
      },
    });

    // ---------------- Staff ----------------
    P.staff = () => ui.sheet({
      title: '🧑‍🍳 Staff', tall: true,
      render: (sh) => {
        const S = DG.S, E = DG.E, slots = X.staffSlots(S, E), cash = DG.W.cash();
        const rar = id => D.RARITY.find(r => r.id === id) || D.RARITY[0];
        const role = id => D.ROLES.find(r => r.id === id) || D.ROLES[0];
        const wages = X.wagesPerDay(S, E);
        let h = '<div class="dg-sumrow"><span>👥 ' + S.shop.staff.length + ' / ' + slots + ' ' + DG.t('slots', 'Plätze') + '</span><span>💸 ' + DG.fmt(wages) + ' €/' + DG.t('day', 'Tag') + '</span></div>';
        h += '<h4>' + DG.t('Your team', 'Dein Team') + '</h4>';
        h += S.shop.staff.length ? S.shop.staff.map(s => {
          const R = role(s.role), Ra = rar(s.rar), tc = X.trainCost(S, E, s);
          return '<div class="dg-staff" style="--rc:' + Ra.col + '"><div class="dg-sava">' + R.icon + '</div><div class="dg-uinfo"><b>' + DG.esc(s.name) + ' <small>Lv ' + s.lvl + '</small></b><small>' + DG.L(R.n) + ' · <span style="color:' + Ra.col + '">' + DG.L(Ra.n) + '</span>' + (s.traits || []).map(t => { const T = D.TRAITS.find(x => x.id === t); return T ? ' · ' + DG.L(T.n) : ''; }).join('') + '</small></div>' +
            (s.lvl < 50 ? '<button class="dg-buy" data-act="train" data-arg="' + s.id + '" ' + (cash >= tc ? '' : 'disabled') + '>📚 ' + DG.fmt(tc) + ' €</button>' : '<span class="dg-chip good">MAX</span>') +
            '<button class="dg-mini ghost" data-act="fire" data-arg="' + s.id + '" title="' + DG.t('Let go', 'Entlassen') + '">✕</button></div>';
        }).join('') : ui.empty('🧑‍🍳', DG.t('No staff yet. Your first hire is free!', 'Noch kein Staff. Deine erste Einstellung ist gratis!'));
        h += '<h4>' + DG.t('Talent pool (new every day)', 'Talent-Pool (jeden Tag neu)') + '</h4>';
        h += (S.shop.pool || []).map((c, i) => {
          const R = role(c.role), Ra = rar(c.rar), cost = S.shop.staff.length ? X.hireCost(S, c.role, c.rarIdx) : 0, full = S.shop.staff.length >= slots;
          return '<div class="dg-card dg-hire" style="--rc:' + Ra.col + '"><div class="dg-sava big">' + R.icon + '</div><div class="dg-uinfo"><b>' + DG.esc(c.name) + '</b><small>' + DG.L(R.n) + ' · <b style="color:' + Ra.col + '">' + DG.L(Ra.n) + '</b></small><small>' + (c.traits || []).map(t => { const T = D.TRAITS.find(x => x.id === t); return T ? '✦ ' + DG.L(T.n) + ' (' + DG.L(T.d) + ')' : ''; }).join('<br>') + '</small></div>' +
            '<button class="dg-buy" data-act="hire" data-arg="' + i + '" ' + (!full && cash >= cost ? '' : 'disabled') + '>' + (full ? DG.t('Full', 'Voll') : cost ? DG.fmt(cost) + ' €' : DG.t('FREE', 'GRATIS')) + '</button></div>';
        }).join('');
        if (S.shop.staff.length) {
          h += '<h4>' + DG.t('Basic hire (always available, Common)', 'Basis-Einstellung (immer verfügbar, Common)') + '</h4><div class="dg-basic">';
          h += D.ROLES.filter(R => (D.STATIONS.some(s => s.id === R.station) && X.stationOpen(S, R.station)) || R.station === 'floor' || R.station === 'counter').map(R => {
            const cost = X.hireCost(S, R.id, 0);
            return '<button data-act="basic" data-arg="' + R.id + '" ' + (S.shop.staff.length < slots && cash >= cost ? '' : 'disabled') + '>' + R.icon + '<small>' + DG.L(R.n) + '</small><b>' + DG.fmt(cost) + ' €</b></button>';
          }).join('') + '</div>';
        }
        sh.body.innerHTML = h;
      },
      acts: {
        hire: (i) => { const r = A.hire(DG.S, DG.W, DG.E, +i); if (!r.ok) { DG.audio.play('error'); if (r.full) ui.toast(DG.t('No free slot – buy Staff Room upgrades', 'Kein Platz frei – kauf das Upgrade Personalraum'), 'bad'); return; } hired(r.card); },
        basic: (role) => { const r = A.hireBasic(DG.S, DG.W, DG.E, role, Math.random); if (!r.ok) { DG.audio.play('error'); return; } hired(r.card); },
        train: (id) => { const r = A.train(DG.S, DG.W, DG.E, id); if (!r.ok) { DG.audio.play('error'); return; } DG.audio.play('levelup'); DG.emit('train'); ui.refreshSheets(); DG.save(); },
        fire: (id) => {
          const s = DG.S.shop.staff.find(x => x.id === id); if (!s) return;
          ui.confirm(DG.t('Let ' + s.name + ' go?', s.name + ' entlassen?'), '<p class="dg-muted">' + DG.t('They leave on good terms. No refund.', 'Ihr trennt euch im Guten. Keine Erstattung.') + '</p>', DG.t('Let go', 'Entlassen'), () => { DG.S.shop.staff = DG.S.shop.staff.filter(x => x.id !== id); ui.refreshSheets(); DG.save(); });
        },
      },
    });
    function hired(c) {
      DG.audio.play(c.rar === 'legendary' ? 'fanfare' : 'upgrade');
      if (c.rar === 'legendary' || c.rar === 'expert') DG.fx.confetti(30);
      ui.toast('🤝 ' + c.name + ' ' + DG.t('joined the team!', 'ist im Team!'), 'good');
      DG.emit('hire', c); DG.E = X.effects(DG.S); ui.refreshSheets(); updateHud(); DG.save();
    }

    // ---------------- Menu ----------------
    P.menu = () => ui.sheet({
      title: '📜 ' + DG.t('Menu & Mastery', 'Menü & Mastery'), tall: true,
      render: (sh) => {
        const S = DG.S, E = DG.E, q = X.quality(S, E);
        const day = gameDay;
        if (S.shop.specialDay !== day) { const on = X.menuOn(S).filter(d => d.cat === 'wrap' || d.cat === 'plate'); S.shop.special = on.length ? on[(day * 7 + 3) % on.length].id : null; S.shop.specialDay = day; }
        sh.body.innerHTML = '<div class="dg-sumrow"><span>⭐ ' + DG.t('Quality', 'Qualität') + ' ' + Math.round(q * 100) + '%</span><span>🔥 ' + DG.t('Daily Special', 'Tagesgericht') + ': ' + (S.shop.special ? X.dishById[S.shop.special].icon + ' ' + DG.esc(DG.L(X.dishById[S.shop.special].n)) + ' +40%' : '—') + '</span></div>' +
          D.MENU.map(d => {
            const un = X.dishUnlocked(S, d), off = !!(S.shop.menuOff || {})[d.id], ml = X.masteryLvl(S, d.id), xp = S.mastery[d.id] || 0;
            const nx = K.MASTERY_XP[ml + 1], pv = K.MASTERY_XP[ml] || 0;
            let why = '';
            if (!un) { if ((S.prog.ch | 0) < d.ch && (S.prestige.maxCh | 0) < d.ch) why = DG.t('Chapter ', 'Kapitel ') + d.ch; else if (!X.stationOpen(S, d.station)) why = DG.t('Needs shop tier ', 'Braucht Shop-Stufe ') + (D.STATIONS.find(s => s.id === d.station) || {}).tier; else if (d.lab) why = DG.t('Research in Lab', 'Im Lab erforschen'); else if (d.req && d.req.served) why = d.req.served + ' ' + DG.t('served', 'bedient'); }
            return '<div class="dg-dish' + (un ? '' : ' locked') + (off ? ' off' : '') + '"><div class="dg-uicon">' + (ml >= 5 && d.sig ? '⭐' : d.icon) + '</div><div class="dg-uinfo"><b>' + DG.esc(DG.L(ml >= 5 && d.sig ? d.sig.n : d.n)) + ' <small>' + DG.fmt(X.dishPrice(S, E, d, q)) + ' €</small></b>' +
              (un ? '<small>' + '★'.repeat(Math.min(5, ml)) + '☆'.repeat(Math.max(0, 5 - ml)) + (ml < 10 && nx ? ' · Mastery ' + ml + ' (' + Math.floor(xp) + '/' + nx + ')' : ' · MAX') + '</small>' + (nx ? ui.bar((xp - pv) / (nx - pv), 'thin') : '') : '<small>🔒 ' + why + '</small>') + '</div>' +
              (un ? '<button class="dg-tog' + (off ? '' : ' on') + '" data-act="tog" data-arg="' + d.id + '" aria-label="toggle"></button>' : '') + '</div>';
          }).join('');
      },
      acts: { tog: (id) => { const S = DG.S; S.shop.menuOff = S.shop.menuOff || {}; const on = X.menuOn(S).length; if (!S.shop.menuOff[id] && on <= 1) return; S.shop.menuOff[id] = !S.shop.menuOff[id]; if (!S.shop.menuOff[id]) delete S.shop.menuOff[id]; ui.refreshSheets(); } },
    });

    // ---------------- Business: tier, locations, managers ----------------
    P.business = () => ui.sheet({
      title: '🏪 Business', tall: true,
      render: (sh) => {
        const S = DG.S, E = DG.E, cash = DG.W.cash();
        const T = D.SHOP_TIERS[S.shop.tier - 1], N = D.SHOP_TIERS[S.shop.tier];
        let h = '<div class="dg-card dg-tier"><div class="dg-uicon big">' + ['🛒', '🥙', '🍽️', '🏬', '🏙️'][S.shop.tier - 1] + '</div><div class="dg-uinfo"><b>' + DG.esc(DG.L(T.n)) + '</b><small>' + DG.t('Tier', 'Stufe') + ' ' + T.t + ' · ' + T.slots + ' ' + DG.t('staff slots', 'Staff-Plätze') + ' · ' + T.cpm + ' ' + DG.t('customers/min', 'Kunden/Min') + '</small></div></div>';
        if (N) {
          const lock = (S.prog.ch | 0) < N.ch;
          h += '<div class="dg-card dg-next"><b>' + DG.t('Renovate to', 'Renovieren zu') + ': ' + DG.esc(DG.L(N.n)) + '</b><small>' + DG.t('More customers, higher prices (×', 'Mehr Kundschaft, höhere Preise (×') + N.pm + '), ' + N.slots + ' ' + DG.t('staff slots', 'Staff-Plätze') + (N.t === 2 ? ', Prep Table' : N.t === 3 ? ', ' + DG.t('Dessert station', 'Dessert-Station') : '') + '</small>' +
            (lock ? '<p class="dg-muted">🔒 ' + DG.t('Chapter ', 'Kapitel ') + N.ch + '</p>' : ui.btn('🏗️ ' + DG.fmt(N.cost) + ' €', 'data-act="tier" ' + (cash >= N.cost ? '' : 'disabled'))) + '</div>';
        }
        if (DG.shopX) h += DG.shopX.businessHtml();
        h += '<h4>' + DG.t('Locations', 'Locations') + ' (' + S.locs.length + '/8)</h4><p class="dg-muted small">' + DG.t('Locations earn on their own once they have a Manager.', 'Locations verdienen von selbst, sobald sie einen Manager haben.') + '</p>';
        const m = DG.m;
        h += D.LOCATIONS.map(Lc => {
          const own = S.locs.find(l => l.type === Lc.id), lock = (S.prog.ch | 0) < Lc.ch;
          if (own) {
            const mc = X.mgrCost(Lc, own.mgr), inc = m ? m.potential / Math.max(0.3, (DG.ctx && DG.ctx.tod) || 1) * Lc.f * (K.LOC_MGR_BASE + K.LOC_MGR_LVL * own.mgr) * (1 + (E.locIncome || 0) + (E.manager || 0)) : 0;
            return '<div class="dg-loc own"><div class="dg-uicon">' + Lc.icon + '</div><div class="dg-uinfo"><b>' + DG.esc(DG.L(Lc.n)) + '</b><small>' + (own.mgr ? '👔 Manager Lv ' + own.mgr + ' · 💶 ' + DG.fmt(inc) + '/s' : '⚠️ ' + DG.t('Needs a Manager to earn', 'Braucht einen Manager')) + '</small></div><button class="dg-buy" data-act="mgr" data-arg="' + Lc.id + '" ' + (cash >= mc && own.mgr < 25 ? '' : 'disabled') + '>👔 ' + (own.mgr ? 'Lv ' + (own.mgr + 1) : DG.t('Hire', 'Einstellen')) + '<br>' + DG.fmt(mc) + ' €</button></div>';
          }
          const cost = X.locCost(S, E, Lc);
          return '<div class="dg-loc' + (lock ? ' locked' : '') + '"><div class="dg-uicon">' + Lc.icon + '</div><div class="dg-uinfo"><b>' + DG.esc(DG.L(Lc.n)) + '</b><small>' + (lock ? '🔒 ' + DG.t('Chapter ', 'Kapitel ') + Lc.ch : DG.t('Traffic ×', 'Kundschaft ×') + Lc.f + ' · ' + DG.t('rent', 'Miete') + ' ' + DG.fmt(Lc.rent) + ' €/' + DG.t('day', 'Tag')) + '</small></div>' + (lock ? '' : '<button class="dg-buy" data-act="loc" data-arg="' + Lc.id + '" ' + (cash >= cost ? '' : 'disabled') + '>' + DG.fmt(cost) + ' €</button>') + '</div>';
        }).join('');
        sh.body.innerHTML = h;
      },
      acts: {
        mkt: (id) => { if (DG.shopX) DG.shopX.runCampaign(id); },
        tier: () => { const r = A.buyTier(DG.S, DG.W); if (!r.ok) { DG.audio.play('error'); return; } DG.audio.play('fanfare'); DG.fx.confetti(); ui.toast('🏗️ ' + DG.L(D.SHOP_TIERS[r.tier - 1].n) + '!', 'gold'); DG.emit('tier', r.tier); DG.E = X.effects(DG.S); if (DG.renderShop) DG.renderShop(); ui.refreshSheets(); DG.save(); },
        loc: (id) => { const r = A.buyLocation(DG.S, DG.W, DG.E, id); if (!r.ok) { DG.audio.play('error'); return; } DG.audio.play('fanfare'); DG.fx.confetti(40); DG.emit('location', id); ui.refreshSheets(); DG.save(); },
        mgr: (id) => { const r = A.upgradeManager(DG.S, DG.W, id); if (!r.ok) { DG.audio.play('error'); return; } DG.audio.play('upgrade'); DG.emit('manager', id); ui.refreshSheets(); DG.save(); },
      },
    });

    // ---------------- More: ledger, events, classic mode, codex ----------------
    P.more = () => ui.sheet({
      title: '⋯ ' + DG.t('More', 'Mehr'),
      render: (sh) => {
        const S = DG.S, L = S.hist.ledger || [];
        sh.body.innerHTML = '<div class="dg-grid2">' +
          '<button class="dg-tile" data-act="ledger">📒<b>' + DG.t('Ledger', 'Kassenbuch') + '</b></button>' +
          '<button class="dg-tile" data-act="codex">📖<b>Codex</b></button>' +
          '<button class="dg-tile" data-act="rename">✏️<b>' + DG.t('Shop name', 'Shop-Name') + '</b></button>' +
          '<button class="dg-tile" data-act="classic">🕹️<b>' + DG.t('Classic mode', 'Classic-Modus') + '</b></button></div>' +
          '<h4>' + DG.t('Last days', 'Letzte Tage') + '</h4>' + (L.length ? '<table class="dg-tbl"><tr><th>' + DG.t('Day', 'Tag') + '</th><th>' + DG.t('Revenue', 'Umsatz') + '</th><th>' + DG.t('Costs', 'Kosten') + '</th><th>' + DG.t('Profit', 'Gewinn') + '</th></tr>' +
            L.slice(0, 7).map(x => '<tr><td>' + (x.day + 1) + '</td><td>' + DG.fmt(x.rev) + '</td><td>' + DG.fmt(x.costs) + '</td><td class="' + (x.profit >= 0 ? 'good' : 'bad') + '">' + DG.fmt(x.profit) + '</td></tr>').join('') + '</table>' : ui.empty('📒', DG.t('The first day is still running.', 'Der erste Tag läuft noch.')));
      },
      acts: {
        ledger: () => DG.go('stats'),
        codex: () => P.codex(),
        classic: () => { ui.closeSheets(); DG.openClassic(); },
        rename: () => {
          const n = prompt(DG.t('Name your shop', 'Wie heißt dein Laden?'), DG.S.profile.shopName || '');
          if (n != null) { DG.S.profile.shopName = String(n).replace(/[<>]/g, '').slice(0, 24); if (DG.renderShop) DG.renderShop(); DG.save(); }
        },
      },
    });
    P.codex = () => ui.sheet({
      title: '📖 Codex', tall: true,
      render: (sh) => {
        const S = DG.S, cd = S.codex;
        const dishes = D.MENU.map(d => '<span class="dg-cx' + (cd.dishes[d.id] ? '' : ' no') + '" title="' + DG.esc(DG.L(d.n)) + '">' + (cd.dishes[d.id] ? d.icon : '❔') + '</span>').join('');
        const cust = D.CUSTOMERS.map(c => '<span class="dg-cx' + (cd.cust[c.id] ? '' : ' no') + '" title="' + DG.esc(DG.L(c.n)) + '">' + (cd.cust[c.id] ? c.icon : '❔') + '</span>').join('');
        const staff = D.ROLES.map(R => D.RARITY.map(Ra => '<span class="dg-cx' + (cd.staff[R.id + ':' + Ra.id] ? '' : ' no') + '" style="--rc:' + Ra.col + '" title="' + DG.esc(DG.L(R.n) + ' · ' + DG.L(Ra.n)) + '">' + (cd.staff[R.id + ':' + Ra.id] ? R.icon : '❔') + '</span>').join('')).join('');
        const n = Object.keys(cd.dishes).length + Object.keys(cd.cust).length + Object.keys(cd.staff).length, tot = D.MENU.length + D.CUSTOMERS.length + D.ROLES.length * D.RARITY.length;
        sh.body.innerHTML = '<div class="dg-sumrow"><span>' + n + ' / ' + tot + '</span>' + ui.bar(n / tot, 'gold') + '</div><h4>' + DG.t('Dishes', 'Gerichte') + '</h4><div class="dg-cxg">' + dishes + '</div><h4>' + DG.t('Customers', 'Kundschaft') + '</h4><div class="dg-cxg">' + cust + '</div><h4>Staff</h4><div class="dg-cxg">' + staff + '</div>';
      },
    });
  });
