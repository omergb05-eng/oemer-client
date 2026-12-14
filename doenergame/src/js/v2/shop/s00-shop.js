  // ===================================================================================
  // SHOP 2.0 — live shop screen. Customers arrive (model arrival rate), place multi-line
  // tickets, staff work the station lines automatically, the player can do Hands-On on
  // any ticket (timing / hold mini-game) for Combo & Perfect bonuses. Payment per ticket
  // = Σ dish prices × (perCust / basket) of the shared economy model, so the live shop
  // pays what tools/test/sim.mjs predicts.
  // ===================================================================================
  DG.register('shop', function (DG) {
    const { D, K, X, A, ui } = DG;
    const L = DG.live = { cust: [], nextId: 1, combo: 0, comboT: 0, od: 0, odUntil: 0, boost: {}, boostCd: {}, evt: null, evtNext: 0, lost: 0, last: 0, payMult: 1, avgSpend: 1, raf: 0, acc: 0, renderAcc: 0, game: null };
    let root = null, scene = null, rail = null, stRow = null, info = null;

    DG.app('shop', {
      flag: 'shop2',
      open() { build(); DG.shopLive = true; L.last = performance.now(); loop(); renderAll(); DG.emit('shopOpen'); },
      leave() { DG.shopLive = false; cancelAnimationFrame(L.raf); closeGame(); },
    });

    function build() {
      if (root) return;
      root = ui.screen('shop', { icon: '🥙', title: () => shopTitle(), cls: 'dg-shop' });
      const body = root.querySelector('.dg-body');
      root.querySelector('.dg-hx').innerHTML = '<span class="dg-rating" id="dgShRating"></span>';
      body.innerHTML =
        '<div class="dg-evbar" id="dgShEvt"></div>' +
        '<div class="dg-scene" id="dgScene"><div class="dg-sky"></div><div class="dg-street"></div><div class="dg-stand"><div class="dg-awning"></div><div class="dg-counter"></div><div class="dg-spitimg">🍢</div></div><div class="dg-queue" id="dgQueue"></div><div class="dg-odbar" id="dgOd"><i></i><button data-act="od">🔥 Overdrive</button></div></div>' +
        '<div class="dg-shinfo" id="dgShInfo"></div>' +
        '<div class="dg-rail" id="dgRail"></div>' +
        '<div class="dg-stations" id="dgStations"></div>' +
        '<div class="dg-actions">' +
        '<button data-act="upg"><span>⬆️</span>' + DG.t('Upgrades', 'Upgrades') + '<i class="dg-dot" id="dgUpgDot"></i></button>' +
        '<button data-act="staff"><span>🧑‍🍳</span>' + DG.t('Staff', 'Staff') + '<i class="dg-dot" id="dgStaffDot"></i></button>' +
        '<button data-act="menu"><span>📜</span>' + DG.t('Menu', 'Menü') + '</button>' +
        '<button data-act="locs"><span>🏪</span>' + DG.t('Business', 'Business') + '</button>' +
        '<button data-act="more"><span>⋯</span>' + DG.t('More', 'Mehr') + '</button></div>';
      scene = body.querySelector('#dgScene'); rail = body.querySelector('#dgRail'); stRow = body.querySelector('#dgStations'); info = body.querySelector('#dgShInfo');
      ui.bind(body, {
        upg: () => DG.panels.upgrades(), staff: () => DG.panels.staff(), menu: () => DG.panels.menu(), locs: () => DG.panels.business(),
        more: () => DG.panels.more(),
        od: () => startOverdrive(),
        ticket: (id) => openGame(+id),
        boost: (st, b) => boostStation(st, b),
        clean: () => { DG.S.shop.clean = 100; DG.audio.play('whoosh'); DG.fx.burst(stRow, '🫧', 8); A.st(DG.S, 'cleans'); renderInfo(); },
      });
    }
    function shopTitle() { const S = DG.S; const T = D.SHOP_TIERS[(S ? S.shop.tier : 1) - 1]; return (S && S.profile.shopName) || DG.L(T.n); }

    // ---------------- Simulation ----------------
    function loop() {
      cancelAnimationFrame(L.raf);
      const step = (t) => {
        if (!DG.shopLive) return;
        let dt = (t - L.last) / 1000; L.last = t;
        if (dt > 0.5) dt = 0.5;
        if (dt > 0 && DG.S && DG.m) simulate(dt);
        L.renderAcc += dt;
        if (L.renderAcc > 0.2) { L.renderAcc = 0; renderLive(); }
        L.raf = requestAnimationFrame(step);
      };
      L.raf = requestAnimationFrame(step);
    }
    function ctxNow() {
      const c = Object.assign({}, DG.ctx || {});
      c.overdrive = L.odUntil > Date.now();
      c.boost = {}; for (const k in L.boost) if (L.boost[k] > Date.now()) c.boost[k] = 2;
      const ev = L.evt && L.evt.until > Date.now() ? L.evt.def.mod : null;
      if (ev) { if (ev.traffic) c.trafficMod = ev.traffic; c.stMod = {}; ['drinks', 'fryer'].forEach(k => { if (ev[k]) c.stMod[k] = 1 / ev[k]; }); }
      return c;
    }
    function simulate(dt) {
      const S = DG.S, E = DG.E;
      const ctx = ctxNow(); ctx.E = E;
      const m = X.model(S, ctx);
      L.m = m;
      // pay multiplier: perCust / Σ(p × price) keeps the live shop on the model's curve
      if (!L.payT || L.payT < Date.now()) {
        L.payT = Date.now() + 2000;
        let raw = 0; m.mix.lines.forEach(([d, p]) => { raw += p * X.dishPrice(S, E, d, m.q); });
        L.payMult = raw > 0 ? m.perCust / raw : 1;
        L.avgSpend = X.archetypeAvg(S, E).spend;
      }
      // arrivals
      const cap = 3 + (E.queue || 0) + (E.rail || 0) + Math.min(4, (E.seats || 0) / 3);
      const ev = L.evt && L.evt.until > Date.now() ? L.evt.def.mod : {};
      let arr = m.arrival * dt;
      while (arr > 0) { const p = Math.min(1, arr); if (Math.random() < p) spawn(m, ev, cap); arr -= 1; }
      // staff work: FIFO per station
      const rates = X.stationRates(S, E, ctx);
      for (const st in rates) {
        let work = rates[st] * dt; if (work <= 0) continue;
        for (const c of L.cust) {
          if (work <= 0) break;
          if (c.gone) continue;
          for (const ln of c.lines) {
            if (ln.done || ln.d.station !== st) continue;
            const need = ln.w - ln.p, use = Math.min(need, work);
            ln.p += use; work -= use; if (ln.p >= ln.w - 1e-6) ln.done = true;
            if (work <= 0) break;
          }
        }
      }
      // patience, completion
      const t = Date.now();
      for (const c of L.cust) {
        if (c.gone) continue;
        if (c.lines.every(l => l.done)) { serve(c, false, 0); continue; }
        if (t > c.until && !(L.game && L.game.cid === c.id)) leave(c);
      }
      L.cust = L.cust.filter(c => !c.gone || t - c.goneAt < 900);
      // combo decay
      if (L.combo > 0 && t > L.comboT) { L.combo = 0; }
      // cleanliness (cleaner keeps the floor clean)
      const cleaners = S.shop.staff.filter(s => s.role === 'cleaner').length;
      S.shop.clean = Math.max(0, Math.min(100, S.shop.clean + (cleaners * 0.6 - 0.06) * dt));
      // shop events (every ~4–7 min of open shop)
      if (!L.evtNext) L.evtNext = t + 90000;
      if (t > L.evtNext && (S.prog.ch | 0) >= 2) { startEvent(); L.evtNext = t + (240 + Math.random() * 180) * 1000; }
      // daily talent pool
      if (S.shop.poolDay !== gameDay) A.refreshPool(S, E, Math.random, gameDay);
    }
    function pickArch(ev) {
      const S = DG.S, E = DG.E, h = gameHour | 0;
      let tot = 0; const w = D.CUSTOMERS.map(c => {
        let s = c.share; if (c.o.vip) s *= 1 + (E.vip || 0); if (c.o.night && (h >= 21 || h < 4)) s *= 3; if (c.o.lunch && h >= 11 && h < 14) s *= 2.5;
        if (ev.arche === c.id) s *= 6; if (c.id === 'family') s *= 1 + (E.kids || 0); if (c.o.vip && (S.prog.ch | 0) < 3) s = 0; tot += s; return s;
      });
      let r = Math.random() * tot; for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return D.CUSTOMERS[i]; } return D.CUSTOMERS[0];
    }
    function spawn(m, ev, cap) {
      const S = DG.S, E = DG.E;
      const waiting = L.cust.filter(c => !c.gone).length;
      if (waiting >= cap) { L.lost++; A.st(S, 'lostFull'); return; }
      const arch = pickArch(ev);
      const lines = [];
      const mains = m.mix.lines.filter(([d]) => d.cat === 'wrap' || d.cat === 'plate');
      // exactly one main (weighted), then sides / drinks / desserts by probability
      let r = Math.random(), main = mains[0];
      for (const x of mains) { r -= x[1]; if (r <= 0) { main = x; break; } }
      if (main) lines.push(main[0]);
      m.mix.lines.forEach(([d, p]) => { if (d.cat === 'wrap' || d.cat === 'plate') return; let q = p * (arch.id === 'family' ? 1.6 : 1) * (ev.drinks && d.station === 'drinks' ? ev.drinks : 1); if (Math.random() < q) lines.push(d); });
      if (DG.shopX) DG.shopX.decorate(lines, m);
      if (!lines.length) return;
      const pat = K.BASE_PATIENCE * (arch.patience / 26) * (1 + (E.patience || 0)) * (DG.ctx && DG.ctx.rush ? K.RUSH_PATIENCE : 1) * (ev.patience || 1) * 1.6;
      const c = {
        id: L.nextId++, arch, face: D.FACES[(Math.random() * D.FACES.length) | 0], shirt: D.SHIRT[(Math.random() * D.SHIRT.length) | 0],
        lines: lines.map(d => ({ d, w: X.dishPrep(S, E, d), p: 0, done: false })), at: Date.now(), until: Date.now() + pat * 1000, pat: pat * 1000,
        spendF: (arch.spend / (L.avgSpend || 1)) * (ev.spend || 1), x: 100 + Math.random() * 10,
      };
      if (DG.shopX) DG.shopX.tag(c);
      L.cust.push(c);
      S.codex.cust[arch.id] = 1;
      if (arch.o.vip) { DG.audio.play('bell'); ui.toast('🕴️ ' + DG.t('A VIP walked in!', 'Ein VIP ist da!'), 'gold'); }
    }
    function serve(c, hands, quality) {
      const S = DG.S, E = DG.E;
      c.gone = true; c.goneAt = Date.now(); c.served = true;
      let val = c.lines.reduce((a, l) => a + X.dishPrice(S, E, l.d, L.m ? L.m.q : undefined), 0) * L.payMult * c.spendF;
      let mult = DG.shopX ? DG.shopX.payMult(c) : 1;
      if (hands) {
        if (quality >= 1) { L.combo++; L.comboT = Date.now() + 7000; } else if (quality <= 0) L.combo = 0;
        mult *= 1 + 0.08 * Math.min(10, L.combo) + (E.handsOn || 0);
        if (quality >= 2) { mult *= 1.25; A.st(S, 'perfects'); }
        if (Math.random() < 0.04 + (E.crit || 0)) { mult *= 2; c.crit = true; A.st(S, 'crits'); }
        L.od = Math.min(1, L.od + (quality >= 2 ? 0.12 : 0.06));
        c.lines.forEach(l => DG.A.addMastery(S, E, l.d.id, 1 + (quality >= 2 ? 1 : 0)));
        A.st(S, 'handsOn');
      }
      const pay = X.safe(val * mult);
      DG.W.add(pay, 'shop'); DG.addDayRev(pay);
      A.st(S, 'served'); A.st(S, 'served_' + c.arch.id); if (c.arch.o.vip) A.st(S, 'vips');
      c.lines.forEach(l => { S.codex.dishes[l.d.id] = (S.codex.dishes[l.d.id] || 0) + 1; });
      const waitFrac = Math.max(0, Math.min(1, (Date.now() - c.at) / c.pat));
      const target = Math.min(5, 3.4 + 1.6 * (1 - waitFrac) + (L.m ? (L.m.q - 0.6) * 0.6 : 0) + (hands ? 0.2 : 0) - (S.shop.clean < 40 ? 0.6 : 0));
      S.shop.rating += (target - S.shop.rating) * 0.03 * (1 + (E.satisfaction || 0));
      S.shop.repXp += 1 + (E.repGain || 0) + (c.arch.o.viral ? 20 : 0) + (c.arch.o.vip ? 5 : 0);
      S.shop.clean = Math.max(0, S.shop.clean - 0.4);
      DG.lastPay = pay;
      const qEl = scene && scene.querySelector('[data-cid="' + c.id + '"]');
      if (qEl) DG.fx.float(qEl, '+' + DG.fmt(pay) + (c.crit ? ' CRIT!' : ''), c.crit ? 'crit' : hands && quality >= 2 ? 'gold' : '');
      if (hands) DG.audio.play(quality >= 2 ? 'perfect' : 'cash'); else if (DG.current === 'shop' && Math.random() < 0.35) DG.audio.play('coin');
      DG.emit('served', { c, hands, quality, pay });
    }
    function leave(c) {
      const S = DG.S; c.gone = true; c.goneAt = Date.now(); c.left = true; L.lost++;
      A.st(S, 'lost'); S.shop.rating = Math.max(1, S.shop.rating - 0.04);
      DG.emit('lost', c);
    }
    function startEvent() {
      const S = DG.S; let tot = 0; D.SHOP_EVENTS.forEach(e => tot += e.w);
      let r = Math.random() * tot, def = D.SHOP_EVENTS[0];
      for (const e of D.SHOP_EVENTS) { r -= e.w; if (r <= 0) { def = e; break; } }
      L.evt = { def, until: Date.now() + def.dur * 1000 };
      if (def.mod.rating) S.shop.rating = Math.min(5, S.shop.rating + def.mod.rating);
      if (def.mod.rep) S.shop.repXp += 50 * def.mod.rep;
      if (def.mod.clean) S.shop.clean = Math.max(10, S.shop.clean - 25);
      A.st(S, 'events'); DG.audio.play('bell');
      ui.toast(def.icon + ' ' + DG.L(def.n), 'gold');
    }
    DG.shopEvent = startEvent;
    function startOverdrive() {
      if (L.od < 1) return;
      L.od = 0; L.odUntil = Date.now() + K.OVERDRIVE_SEC * 1000 * (1 + (DG.E.odTime || 0));
      A.st(DG.S, 'overdrives'); DG.audio.play('fanfare'); DG.fx.shake(scene); DG.fx.burst(scene, '🔥', 14);
    }
    function boostStation(st, b) {
      const t = Date.now(); if ((L.boostCd[st] || 0) > t) { DG.audio.play('error'); return; }
      L.boost[st] = t + 5000; L.boostCd[st] = t + 12000; A.st(DG.S, 'boosts');
      DG.audio.play('sizzle'); DG.haptic(10); DG.fx.burst(b, '⚡', 6);
    }

    // ---------------- Hands-On mini-game ----------------
    function openGame(cid) {
      const c = L.cust.find(x => x.id === cid && !x.gone); if (!c) return;
      closeGame();
      const todo = c.lines.filter(l => !l.done);
      const steps = todo.slice(0, 3).map(l => (D.STATIONS.find(s => s.id === l.d.station) || {}).act || 'cut');
      const G = L.game = { cid, steps, i: 0, score: 0, pos: 0, dir: 1, speed: 1.1 + Math.min(1.2, (DG.S.prog.ch | 0) * 0.06), raf: 0, hold: 0, holding: false };
      const ov = document.createElement('div'); ov.className = 'dg-game'; ov.id = 'dgGame';
      document.getElementById('phone').appendChild(ov); G.ov = ov;
      ov.addEventListener('pointerdown', e => { e.preventDefault(); if (e.target.closest('.dg-gx')) { closeGame(); return; } press(); });
      ov.addEventListener('pointerup', e => { e.preventDefault(); release(); });
      renderGame();
      let last = performance.now();
      const step = t => {
        if (L.game !== G) return;
        const dt = Math.min(0.05, (t - last) / 1000); last = t;
        const kind = G.steps[G.i];
        if (kind === 'pour') { if (G.holding) G.hold = Math.min(1.15, G.hold + dt * 0.55 * G.speed); }
        else { G.pos += G.dir * dt * G.speed; if (G.pos > 1) { G.pos = 1; G.dir = -1; } if (G.pos < 0) { G.pos = 0; G.dir = 1; } }
        const needle = ov.querySelector('.dg-needle'); if (needle) needle.style.left = (G.pos * 100) + '%';
        const fill = ov.querySelector('.dg-fill i'); if (fill) fill.style.height = Math.min(100, G.hold * 100 / 1.15) + '%';
        G.raf = requestAnimationFrame(step);
      };
      G.raf = requestAnimationFrame(step);
      DG.audio.play('whoosh');
    }
    const ACT = {
      cut: ['🔪', ['Cut!', 'Schneiden!'], ['Tap when the knife is in the zone', 'Tippe, wenn das Messer in der Zone ist']],
      fry: ['🍟', ['Fry!', 'Frittieren!'], ['Tap at golden brown', 'Tippe bei goldbraun']],
      assemble: ['🥙', ['Assemble!', 'Belegen!'], ['Tap in the zone to place it', 'Tippe in der Zone zum Belegen']],
      garnish: ['🌿', ['Garnish!', 'Garnieren!'], ['Tap in the zone', 'Tippe in der Zone']],
      pour: ['🥤', ['Pour!', 'Zapfen!'], ['Hold, release at the line', 'Halten, an der Linie loslassen']],
    };
    function renderGame() {
      const G = L.game; if (!G) return;
      const kind = G.steps[G.i], a = ACT[kind] || ACT.cut;
      const zone = 0.16 - Math.min(0.06, (DG.S.prog.ch | 0) * 0.006) + (DG.E.handsZone || 0) + (DG.S.settings.assist ? 0.08 : 0);
      G.zone = zone; G.center = 0.25 + Math.random() * 0.5;
      G.ov.innerHTML = '<div class="dg-gcard"><button class="dg-gx">✕</button><div class="dg-gstep">' + (G.i + 1) + ' / ' + G.steps.length + '</div><div class="dg-gicon">' + a[0] + '</div><b>' + DG.L(a[1]) + '</b><small>' + DG.L(a[2]) + '</small>' +
        (kind === 'pour'
          ? '<div class="dg-fill"><i></i><em style="bottom:' + (85 / 1.15 * 100 / 100) + '%"></em></div>'
          : '<div class="dg-track"><span class="dg-zone" style="left:' + ((G.center - zone) * 100) + '%;width:' + (zone * 200) + '%"></span><span class="dg-pz" style="left:' + ((G.center - zone * 0.3) * 100) + '%;width:' + (zone * 60) + '%"></span><span class="dg-needle"></span></div>') +
        '<div class="dg-gcombo">' + (L.combo ? 'Combo ×' + L.combo : '&nbsp;') + '</div></div>';
      G.pos = 0; G.dir = 1; G.hold = 0; G.holding = false;
    }
    function press() {
      const G = L.game; if (!G) return;
      const kind = G.steps[G.i];
      if (kind === 'pour') { G.holding = true; DG.audio.play('pour'); return; }
      const d = Math.abs(G.pos - G.center);
      grade(d <= G.zone * 0.3 ? 2 : d <= G.zone ? 1 : 0);
    }
    function release() {
      const G = L.game; if (!G || G.steps[G.i] !== 'pour' || !G.holding) return;
      G.holding = false; const d = Math.abs(G.hold - 0.85);
      grade(d <= 0.05 ? 2 : d <= 0.13 ? 1 : 0);
    }
    function grade(q) {
      const G = L.game; G.score += q;
      const c = L.cust.find(x => x.id === G.cid);
      const lbl = q === 2 ? 'PERFECT!' : q === 1 ? 'GOOD' : 'MISS';
      DG.fx.float(G.ov.querySelector('.dg-gcard'), lbl, q === 2 ? 'gold' : q === 1 ? '' : 'bad');
      DG.audio.play(q === 2 ? 'perfect' : q === 1 ? 'chop' : 'error'); DG.haptic(q === 2 ? 25 : 10);
      // complete one line per step
      if (c && !c.gone) { const ln = c.lines.find(l => !l.done); if (ln) { ln.p = ln.w; ln.done = true; } }
      G.i++;
      if (G.i >= G.steps.length || !c || c.gone) {
        const avg = G.score / Math.max(1, G.steps.length);
        const q2 = avg >= 1.7 ? 2 : avg >= 0.8 ? 1 : 0;
        closeGame();
        if (c && !c.gone) { c.lines.forEach(l => { l.p = l.w; l.done = true; }); serve(c, true, q2); if (q2 >= 1) DG.audio.play('combo', L.combo); }
        renderLive();
        return;
      }
      renderGame();
    }
    function closeGame() { const G = L.game; if (!G) return; cancelAnimationFrame(G.raf); if (G.ov) G.ov.remove(); L.game = null; }

    // ---------------- Rendering ----------------
    function renderAll() { if (!root) return; ui.setTitle('shop', shopTitle()); root.dataset.tier = DG.S.shop.tier; renderLive(); renderStations(); renderInfo(); }
    DG.renderShop = renderAll;
    function renderLive() {
      if (!root || !DG.S) return;
      const S = DG.S, now = Date.now();
      // queue
      const q = scene.querySelector('#dgQueue');
      const live = L.cust.filter(c => !c.gone || now - c.goneAt < 800);
      const ids = new Set(live.map(c => c.id));
      Array.from(q.children).forEach(n => { if (!ids.has(+n.dataset.cid)) n.remove(); });
      live.forEach((c, i) => {
        let n = q.querySelector('[data-cid="' + c.id + '"]');
        if (!n) { n = document.createElement('div'); n.className = 'dg-cust'; n.dataset.cid = c.id; n.innerHTML = '<span class="dg-cb" style="background:' + c.shirt + '"></span><span class="dg-cf">' + (c.arch.id === 'regular' ? c.face : c.arch.icon) + '</span><span class="dg-pat"><i></i></span>'; q.appendChild(n); }
        n.style.setProperty('--i', i);
        n.classList.toggle('gone', !!c.gone); n.classList.toggle('happy', !!c.served); n.classList.toggle('angry', !!c.left);
        const pf = Math.max(0, (c.until - now) / c.pat); const pi = n.querySelector('.dg-pat i'); if (pi) { pi.style.width = (pf * 100) + '%'; pi.style.background = pf < 0.3 ? '#ff5a4a' : pf < 0.6 ? '#F4A93B' : '#6fd36b'; }
      });
      // tickets
      const tk = live.filter(c => !c.gone).slice(0, 8);
      rail.innerHTML = tk.length ? tk.map(c => {
        const done = c.lines.filter(l => l.done).length;
        return '<button class="dg-ticket' + (c.arch.o.vip ? ' vip' : '') + '" data-act="ticket" data-arg="' + c.id + '"><div class="dg-tk-top"><span>' + c.arch.icon + (c.meal ? '<em class="dg-tk-tag">🍱</em>' : '') + (c.trend ? '<em class="dg-tk-tag">🔥</em>' : '') + '</span><small>#' + c.id + '</small></div><div class="dg-tk-lines">' +
          c.lines.map(l => '<span class="' + (l.done ? 'ok' : '') + '" title="' + DG.esc(DG.L(l.d.n)) + '">' + l.d.icon + '<i style="width:' + Math.min(100, l.p / l.w * 100) + '%"></i></span>').join('') + '</div><div class="dg-tk-cta">👆 ' + DG.t('Hands-On', 'Hands-On') + '</div><b class="dg-tk-n">' + done + '/' + c.lines.length + '</b></button>';
      }).join('') : '<div class="dg-rail-empty">' + (S.shop.staff.length ? DG.t('Waiting for customers…', 'Warte auf Kundschaft…') : DG.t('Tap a ticket to cook — hire your first cook in Staff!', 'Tippe ein Ticket zum Kochen – stell im Staff-Menü deinen ersten Koch ein!')) + '</div>';
      // overdrive & rating & event
      const od = scene.querySelector('#dgOd'); const odOn = L.odUntil > now;
      od.querySelector('i').style.width = (odOn ? 100 : L.od * 100) + '%'; od.classList.toggle('ready', L.od >= 1 && !odOn); od.classList.toggle('on', odOn);
      scene.classList.toggle('rush', !!(DG.ctx && DG.ctx.rush)); scene.classList.toggle('od', odOn);
      const hr = gameHour | 0; scene.dataset.tod = hr >= 21 || hr < 6 ? 'night' : hr >= 17 ? 'eve' : 'day';
      const r = root.querySelector('#dgShRating'); if (r) r.textContent = '★ ' + S.shop.rating.toFixed(1);
      const ev = root.querySelector('#dgShEvt');
      const evOn = L.evt && L.evt.until > now;
      ev.innerHTML = (DG.ctx && DG.ctx.rush ? '<span class="dg-chip bad">⏰ Rush Hour</span>' : '') + (evOn ? '<span class="dg-chip gold">' + L.evt.def.icon + ' ' + DG.esc(DG.L(L.evt.def.n)) + ' · ' + Math.ceil((L.evt.until - now) / 1000) + 's</span>' : '') + (L.combo > 1 ? '<span class="dg-chip good">Combo ×' + L.combo + '</span>' : '') + (DG.boss && DG.boss.until > now ? '<span class="dg-chip boss">' + DG.boss.def.icon + ' ' + DG.boss.got + '/' + DG.boss.need + ' · ' + Math.ceil((DG.boss.until - now) / 1000) + 's</span>' : '');
      ev.classList.toggle('show', !!ev.innerHTML);
      if ((L.infoT || 0) < now) { L.infoT = now + 1000; renderInfo(); renderStations(); }
    }
    function renderInfo() {
      if (!info || !DG.S) return;
      const S = DG.S, m = L.m || DG.m; if (!m) return;
      const inc = m.activePerSec;
      info.innerHTML = '<span title="Income">💶 ' + DG.fmt(inc) + '/s</span><span title="Idle">🌙 ' + DG.fmt(m.idlePerSec) + '/s</span><span title="Customers">👥 ' + (m.cpm).toFixed(0) + '/min</span><span title="Clean" class="' + (S.shop.clean < 40 ? 'bad' : '') + '">🧽 ' + Math.round(S.shop.clean) + '%</span>' + (DG.shopX ? DG.shopX.infoHtml() : '') +
        (S.shop.clean < 60 ? '<button class="dg-mini" data-act="clean">🧽 ' + DG.t('Clean', 'Putzen') + '</button>' : '');
      const dot = root.querySelector('#dgUpgDot'); if (dot) dot.classList.toggle('on', DG.panels && DG.panels.canBuyAny && DG.panels.canBuyAny());
      const sd = root.querySelector('#dgStaffDot'); if (sd) sd.classList.toggle('on', S.shop.staff.length === 0);
    }
    function renderStations() {
      if (!stRow || !DG.S) return;
      const S = DG.S, E = DG.E, rates = X.stationRates(S, E, ctxNow()), now = Date.now();
      stRow.innerHTML = D.STATIONS.map(st => {
        const open = X.stationOpen(S, st.id);
        if (!open) return '<div class="dg-st lock"><span>' + st.icon + '</span><small>🔒 T' + st.tier + '</small></div>';
        const cooks = S.shop.staff.filter(s => s.st === st.id);
        const queued = L.cust.reduce((a, c) => a + (c.gone ? 0 : c.lines.filter(l => !l.done && l.d.station === st.id).length), 0);
        const b = (L.boost[st.id] || 0) > now, cd = (L.boostCd[st.id] || 0) > now;
        return '<button class="dg-st' + (b ? ' boost' : '') + (cd && !b ? ' cd' : '') + '" data-act="boost" data-arg="' + st.id + '"><span>' + st.icon + '</span><small>' + (cooks.length ? cooks.map(c => (D.ROLES.find(r => r.id === c.role) || {}).icon || '🧑‍🍳').join('') : '—') + '</small><em>' + rates[st.id].toFixed(1) + '/s</em>' + (queued ? '<b>' + queued + '</b>' : '') + '</button>';
      }).join('');
    }
    DG.on('tick', () => { if (DG.current === 'shop' && root) { if (!DG.shopLive) return; } });
    DG.on('chapter', () => { if (root) renderAll(); });
  });
