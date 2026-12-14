  // ===================================================================================
  // ECONOMY BRIDGE (master prompt 5.9) — wrap, don't rewrite.
  // Every legacy income already ends in logTx(amount, label). The bridge wraps logTx,
  // classifies the label into a source and applies a per-source daily cap that scales
  // with the core shop (cap = max(floor, mult × shop income per game day)).
  // Income above the cap is NOT lost: it goes to escrow ("Treuhand") and is paid out
  // on the next game days (up to the cap). Escrow counts to Net Worth.
  // Principal returns (asset sales, refunds, transfers, admin gifts) are never capped.
  // Trading: position-size cap per asset (share of Net Worth, grows with Rebirths).
  // Net Worth: adds legacy assets (stocks/crypto at market, businesses at valuation,
  // cars at resale, real estate at purchase price).
  // See docs/ECONOMY.md for the full inventory table.
  // ===================================================================================
  DG.register('bridge', function () {
    const B = DG.bridge = {};
    // source → { re: label regex, mult: × shop income/day, floor: € per day }
    B.SOURCES = {
      vinted:  { re: /^Vinted/, mult: 1.5, floor: 400, n: ['Vinted', 'Vinted'] },
      weg:     { re: /Tageseinkommen/, mult: 1.5, floor: 2500, n: ['Dein Weg businesses', 'Dein-Weg-Firmen'] },
      racing:  { re: /^Straßenrennen/, mult: 1.0, floor: 1500, n: ['Street racing', 'Straßenrennen'] },
      careers: { re: /^(Streams|Stream:|YouTube-Video|Collab-Stream|Musik|Musikvideo|Live-Auftritt|Fußball|Trainer|⭐ Fan-Besuch|⭐ Ganze Story)/, mult: 1.0, floor: 1500, n: ['Careers', 'Karrieren'] },
      rent:    { re: /^Mieteinnahmen/, mult: 1.0, floor: 2000, n: ['Rent', 'Mieteinnahmen'] },
      leisure: { re: /^(Golf: Preisgeld|Fisch verkauft)/, mult: 0.5, floor: 800, n: ['Golf & fishing', 'Golf & Angeln'] },
    };
    B.classify = (label) => { label = String(label || ''); for (const k in B.SOURCES) if (B.SOURCES[k].re.test(label)) return k; return null; };
    const st = () => { const S = DG.S; if (!S) return null; if (!S.bridge || typeof S.bridge !== 'object') S.bridge = {}; const b = S.bridge; b.day = b.day == null ? gameDay : b.day; b.got = b.got || {}; b.escrow = b.escrow || {}; b.capped = b.capped || {}; return b; };
    B.shopDay = () => { const m = DG.m; return m ? Math.max(0, m.idlePerSec * 600) : 0; };
    B.cap = (src) => { const d = B.SOURCES[src]; if (!d) return Infinity; const ch = DG.S ? (DG.S.prog.ch | 0) : 1; return Math.max(d.floor * Math.max(1, ch), d.mult * B.shopDay()); };
    B.escrowTotal = () => { const b = st(); if (!b) return 0; return Object.values(b.escrow).reduce((a, v) => a + (+v || 0), 0); };

    // --- logTx wrapper ---
    const legacyLogTx = logTx;
    let busy = false;
    logTx = function (amount, desc) {
      if (busy || !DG.S || !(amount > 0) || !DG.ready) return legacyLogTx(amount, desc);
      const src = B.classify(desc);
      if (!src) return legacyLogTx(amount, desc);
      const b = st(); rollDay(b);
      try { DGP.act.st(DG.S, 'sideSales'); DGP.act.st(DG.S, 'side_' + src); } catch (e) { }
      const cap = B.cap(src), got = +b.got[src] || 0, room = Math.max(0, cap - got);
      if (amount <= room) { b.got[src] = got + amount; return legacyLogTx(amount, desc); }
      const keep = Math.round(room * 100) / 100, excess = Math.round((amount - keep) * 100) / 100;
      money = Math.round((money - excess) * 100) / 100;          // the legacy code already added it
      b.got[src] = got + keep; b.escrow[src] = (+b.escrow[src] || 0) + excess; b.capped[src] = (b.capped[src] || 0) + 1;
      legacyLogTx(keep, desc);
      if (b.capped[src] === 1) DG.ui.toast('🏦 ' + DG.t('Daily limit for ' + DG.L(B.SOURCES[src].n) + ' reached – the rest (' + DG.fmt(excess) + ' €) is held in escrow and paid out tomorrow.', 'Tageslimit für ' + DG.L(B.SOURCES[src].n) + ' erreicht – der Rest (' + DG.fmt(excess) + ' €) liegt in der Treuhand und kommt morgen.'), '');
      try { updateHud(); } catch (e) { }
      DG.dirty = true;
    };
    function rollDay(b) {
      if (b.day === gameDay) return;
      b.day = gameDay; b.got = {}; b.capped = {};
      // release escrow up to each source's cap
      let paid = 0;
      for (const src in b.escrow) {
        const v = +b.escrow[src] || 0; if (v <= 0) { delete b.escrow[src]; continue; }
        const out = Math.min(v, B.cap(src)); b.escrow[src] = Math.round((v - out) * 100) / 100; b.got[src] = out; paid += out;
        if (b.escrow[src] <= 0) delete b.escrow[src];
      }
      if (paid > 0) { busy = true; try { money = Math.round((money + paid) * 100) / 100; legacyLogTx(paid, '🏦 Treuhand-Auszahlung'); } finally { busy = false; } DG.ui.toast('🏦 ' + DG.t('Escrow paid out', 'Treuhand ausgezahlt') + ': +' + DG.fmt(paid) + ' €', 'good'); try { updateHud(); } catch (e) { } }
    }
    DG.on('day', () => { const b = st(); if (b) rollDay(b); });

    // --- Trading position cap ---
    B.posCap = () => {
      const S = DG.S; const rb = S ? (S.prestige.rebirths | 0) : 0;
      const share = Math.min(0.5, 0.25 + 0.05 * rb);
      return Math.max(5000, share * DG.netWorth());
    };
    const legacyBuyAsset = buyAsset;
    buyAsset = function (key, amt) {
      try {
        if (DG.S && amt > 0) {
          const a = assets.find(x => x.key === key), h = holdings[key];
          const have = (a && h) ? h.units * a.price : 0, cap = B.posCap();
          if (have + amt > cap) {
            const left = Math.floor(Math.max(0, cap - have));
            if (left < 1) { DG.ui.toast('📉 ' + DG.t('Position limit reached for this asset: ', 'Positions-Limit für diesen Wert erreicht: ') + DG.fmt(cap) + ' €', 'bad'); try { sfxError(); } catch (e) { } return; }
            DG.ui.toast('📉 ' + DG.t('Order reduced to the position limit: ', 'Order auf das Positions-Limit gekürzt: ') + DG.fmt(left) + ' €', '');
            amt = left;
          }
        }
      } catch (e) { console.warn('[DG] posCap', e); }
      return legacyBuyAsset(key, amt);
    };

    // --- Jail confiscation (D-015): never Stars/Mastery/Family/Codex/Trophies; Cash loss = 25% + 1 game day of idle income ---
    DG.jailKeep = (cash) => {
      cash = Math.max(0, +cash || 0);
      const lost = Math.min(cash, Math.round((cash * 0.25 + B.shopDay()) * 100) / 100);
      return { keep: Math.round((cash - lost) * 100) / 100, lost };
    };

    // --- Wealth tax (D-016): Cash up to ~30 min of income (active rate) is tax-free; above it the legacy brackets apply ---
    DG.taxFree = () => { const m = DG.m; return m ? Math.max(0, m.activePerSec * 1800) : 0; };

    // --- Net Worth: legacy assets ---
    B.legacyAssets = () => {
      const out = { stocks: 0, businesses: 0, cars: 0, estate: 0 };
      try { assets.forEach(a => { const h = holdings[a.key]; if (h && h.units > 0) out.stocks += h.units * a.price; }); } catch (e) { }
      try { (ownedBusinesses || []).forEach(b => { out.businesses += bizValuation(b) * (b.ownership == null ? 100 : b.ownership) / 100; }); } catch (e) { }
      try { (garage || []).forEach(c => { out.cars += carResaleValue(c, findCarModel(c.carKey)) || 0; }); } catch (e) { }
      try { for (const pid in re.owned) out.estate += +(re.owned[pid].paid || 0); } catch (e) { }
      return out;
    };
    // c00-core's DG.netWorth looks for this global helper name
    legacyAssetValue = () => { const o = B.legacyAssets(); return o.stocks + o.businesses + o.cars + o.estate + B.escrowTotal(); };
  });
  var legacyAssetValue = null;
