  // ===================================================================================
  // DEBUG API — only exposed with ?debug=1 or a --dev build (window.DG). Used by the
  // Playwright smoke test. Never enabled by default; no admin/save protection bypass.
  // ===================================================================================
  DG.register('debug', function (DG) {
    const { D, X, A, ui } = DG;
    const dbg = DG.debug = {};
    dbg.selfCheck = () => {
      const errs = [];
      const ids = new Set();
      D.UPGRADES.forEach(u => { if (ids.has(u.id)) errs.push('dup upgrade ' + u.id); ids.add(u.id); if (!(u.base > 0 && u.g > 1)) errs.push('bad cost ' + u.id); });
      D.MENU.forEach(d => { if (!D.STATIONS.some(s => s.id === d.station)) errs.push('dish station ' + d.id); if (!(d.price > 0)) errs.push('price ' + d.id); });
      D.CHAPTERS.forEach(C => C.goals.forEach(g => { if (g.k === 'boss' && !D.BOSSES.some(b => b.id === g.v)) errs.push('boss ' + g.v); }));
      D.TREE.forEach(n => { if (!n.costs.length) errs.push('tree cost ' + n.id); });
      D.LAB.forEach(n => { if (n.req && !D.LAB.some(x => x.id === n.req)) errs.push('lab req ' + n.id); });
      const S = A.newState(Date.now()); const m = X.model(S, { E: X.effects(S), tod: 1 }); if (!isFinite(m.activePerSec)) errs.push('model NaN');
      ['QUESTS', 'ACHIEVEMENTS', 'FAMILY_EVENTS', 'CUSTOMERS', 'LOCATIONS', 'SHOP_EVENTS'].forEach(k => { if (!Array.isArray(D[k]) || !D[k].length) errs.push('empty ' + k); });
      return { ok: !errs.length, errs, mods: DG.mods.map(m => ({ name: m.name, ok: m.ok, err: m.err })) };
    };
    dbg.state = () => DG.S;
    dbg.legacyRebirth = () => rebirthLevel;
    dbg.data = D;
    // Economy Bridge check: a huge Vinted sale is capped, the rest is escrowed and paid on the next game day.
    dbg.bridgeTest = () => {
      const B = DG.bridge, S = DG.S, big = 1e7, m0 = money, cap = B.cap('vinted');
      money = Math.round((money + big) * 100) / 100; logTx(big, 'Vinted-Verkauf: Test');
      const kept = money - m0, esc0 = B.escrowTotal();
      gameDay++; DG.emit('day', null); const paid = money - m0 - kept;
      return { cap, kept: Math.round(kept), escrowed: Math.round(esc0), paidNextDay: Math.round(paid), escrowLeft: Math.round(B.escrowTotal()), lossless: Math.abs((kept + esc0) - big) < 1 };
    };
    // Simulates loading a pre-v2 save of this account (no "v2" key) and reports the migration.
    dbg.migrateTest = async (cash, rb) => {
      const s = collectState(); delete s.v2; s.money = cash || 12345; s.rebirthLevel = rb || 3;
      applyState(s);
      await new Promise(r => setTimeout(r, 300));
      const bak = await svTx('readonly', (st, set) => { const q = st.get(svK('pre2', currentAccountId)); q.onsuccess = () => set(q.result); });
      return { ch: DG.S.prog.ch, veteran: !!DG.S.prog.veteran, money, rebirthLevel, backup: !!(bak && bak.raw) };
    };
    dbg.give = (n) => { DG.W.add(+n || 1e6, 'debug'); updateHud(); };
    dbg.skipTo = (ch) => {
      const S = DG.S; ch = Math.max(1, Math.min(10, ch | 0));
      for (let i = 1; i < ch; i++) S.prog.done[i] = S.prog.done[i] || { at: Date.now(), dbg: true };
      S.prog.ch = ch; S.prestige.maxCh = Math.max(S.prestige.maxCh, ch);
      D.BOSSES.filter(b => b.ch < ch).forEach(b => { S.prog.bosses[b.id] = 1; });
      DG.E = X.effects(S); try { applyAppLocks(); } catch (e) { } if (DG.refreshChrome) DG.refreshChrome();
      return S.prog.ch;
    };
    dbg.ageKids = (years) => { (DG.S.family.kids || []).forEach(k => { k.age = (k.age || 0) + (years || 6); }); };
    dbg.familyRun = () => {
      const S = DG.S, f = S.family, log = [];
      f.partner = { name: 'Robin', pro: 'they', pers: 'warm', ints: ['cooking'], occ: 'chef', face: '🧑', lvl: 5, bond: 0, since: Date.now() }; log.push('partner');
      DG.family.wedding(null); log.push('married=' + f.married);
      f.kids.push({ id: 'kdbg', name: 'Mila', age: 0, how: 'birth', tal: {} }); dbg.ageKids(13); log.push('teen=' + (f.kids[0].age >= 12));
      f.heir = 'kdbg'; dbg.skipTo(10); S.prog.done[10] = { at: Date.now() };
      return log;
    };
    // Plays the v2 shop for a few seconds through real UI paths. Returns a report.
    dbg.smokePlay = async () => {
      const S = DG.S, rep = { steps: [] };
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const m0 = DG.W.cash();
      DG.go('doener'); await wait(300);
      rep.steps.push('open=' + DG.current);
      // customer + hands-on via the rail
      DG.live.cust = []; DG.live.payT = 0;
      for (let i = 0; i < 40 && !DG.live.cust.length; i++) await wait(100);
      if (!DG.live.cust.length) { const mm = DG.live.m || DG.m; DG.live.cust.push({ id: 999, arch: D.CUSTOMERS[0], face: '🧑', shirt: '#E85D3D', lines: [{ d: D.MENU[0], w: 6, p: 0, done: false }], at: Date.now(), until: Date.now() + 60000, pat: 60000, spendF: 1 }); rep.steps.push('forcedCustomer'); }
      await wait(300);
      const tk = document.querySelector('#dgRail .dg-ticket'); rep.ticket = !!tk;
      if (tk) { tk.click(); await wait(150); const g = document.getElementById('dgGame'); rep.game = !!g; for (let i = 0; i < 4 && document.getElementById('dgGame'); i++) { document.getElementById('dgGame').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); document.getElementById('dgGame') && document.getElementById('dgGame').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); await wait(120); } }
      rep.handsOn = S.stats.handsOn | 0;
      // hire first cook (free) through the Staff sheet
      document.querySelector('.dg-actions [data-act="staff"]').click(); await wait(200);
      const hb = document.querySelector('.dg-sheet [data-act="hire"]:not([disabled])'); if (hb) hb.click(); await wait(150);
      rep.staff = S.shop.staff.length; ui.closeSheets(); await wait(200);
      // buy an upgrade
      DG.W.add(500, 'debug');
      document.querySelector('.dg-actions [data-act="upg"]').click(); await wait(200);
      const ub = document.querySelector('.dg-sheet [data-act="buy"]:not([disabled])'); if (ub) ub.click(); await wait(150);
      rep.upgrades = S.stats.upgrades | 0; ui.closeSheets(); await wait(200);
      // other screens
      for (const id of ['quests', 'stats', 'trophies', 'prestige', 'bank', 'delivery', 'lab', 'amora', 'family']) { DG.go(id); await wait(120); rep.steps.push(id + '=' + (DG.current === id)); }
      DG.go('home'); await wait(150);
      rep.cashDelta = DG.W.cash() - m0;
      rep.ok = rep.ticket && rep.staff >= 1 && rep.upgrades >= 1 && rep.handsOn >= 1;
      return rep;
    };
    dbg.persistCheck = () => {
      const st = collectState(); const j = JSON.parse(JSON.stringify(st));
      return { ok: !!(j.v2 && j.v2.sv >= 1 && j.v2.shop && j.v2.prog), sv: j.v2 && j.v2.sv, ch: j.v2 && j.v2.prog.ch, staff: j.v2 && j.v2.shop.staff.length, upg: j.v2 && Object.keys(j.v2.shop.upg).length };
    };
    dbg.panel = () => ui.sheet({
      title: '🐞 Debug', render: (sh) => {
        const c = dbg.selfCheck();
        sh.body.innerHTML = '<p>selfCheck: ' + (c.ok ? '✅' : '❌ ' + DG.esc(c.errs.join(', '))) + '</p><p class="small">' + c.mods.map(m => (m.ok ? '✅' : '❌') + m.name).join(' ') + '</p><p>FPS ' + (DG.fx.fps || '–') + ' · Q ' + DG.fx.quality() + '</p>' +
          '<div class="dg-row wrap">' + [['give', '+1M €'], ['ch', 'Chapter +1'], ['ev', 'Shop event'], ['fam', 'Family run']].map(x => ui.btn(x[1], 'data-act="' + x[0] + '"', 'sec')).join('') + '</div>';
      },
      acts: { give: () => dbg.give(1e6), ch: () => dbg.skipTo((DG.S.prog.ch | 0) + 1), ev: () => DG.shopEvent && DG.shopEvent(), fam: () => ui.toast(dbg.familyRun().join(', ')) },
    });
    if (DG.debugOn) { try { window.DG = DG; } catch (e) { } }
  });
