  // ===================================================================================
  // PROGRESSION — chapters (goal banner, story cards, rewards), bosses, quests (daily /
  // weekly), daily reward calendar, bounties, achievements (tiers + global bonus).
  // ===================================================================================
  DG.register('prog', function (DG) {
    const { D, K, X, A, ui } = DG;
    const G = DG.prog = {};

    DG.addKebux = (n) => { n = Math.floor(n); if (!(n > 0)) return; try { cod = codFix(cod); cod.kebux = Math.max(0, Math.floor(+cod.kebux || 0)) + n; cdSave(); } catch (e) { } };
    DG.grant = (r, src) => {
      const S = DG.S; const out = [];
      if (!r) return out;
      if (r.cash) { DG.W.add(r.cash, src || 'reward'); out.push('💶 ' + DG.fmt(r.cash) + ' €'); }
      if (r.knowhow) { S.cur.knowhow += r.knowhow; out.push('🧠 ' + r.knowhow + ' Know-How'); }
      if (r.stars) { S.prestige.stars += r.stars; S.prestige.starsEver += r.stars; out.push('⭐ ' + r.stars + ' Stars'); }
      if (r.kebux) { DG.addKebux(r.kebux); out.push('🪙 ' + r.kebux + ' Kebux'); }
      return out;
    };

    // ---------------- Goal banner ----------------
    function goalLabel(g) {
      const L = {
        served: ['Serve {v} customers', 'Bediene {v} Kunden'], upgrades: ['Buy {v} upgrade levels', 'Kaufe {v} Upgrade-Level'], staff: ['Have {v} staff', 'Hab {v} Staff'],
        rating: ['Rating {v}★', 'Rating {v}★'], tier: ['Renovate to tier {v}', 'Renoviere auf Stufe {v}'], rushes: ['Survive {v} Rush Hour', 'Überstehe {v} Rush Hour'],
        dailies: ['Complete {v} Daily Quest', 'Schaffe {v} Daily Quest'], boss: ['Beat {b}', 'Besiege {b}'], networth: ['Net Worth {m}', 'Net Worth {m}'],
        mastery: ['Mastery 1 on {v} dishes', 'Mastery 1 bei {v} Gerichten'], locations: ['Own {v} location(s)', 'Besitze {v} Location(s)'], managers: ['{v} location(s) with Manager', '{v} Location(s) mit Manager'],
        lab: ['Finish {v} research', 'Schließe {v} Research ab'], businesses: ['Own {v} businesses (Dein Weg)', 'Besitze {v} Firmen (Dein Weg)'], replevel: ['Reputation level {v}', 'Reputation Level {v}'],
        date: ['Go on a date (Amora)', 'Geh auf ein Date (Amora)'], bond: ['Bond level {v}', 'Bond Level {v}'], married: ['Get married', 'Heiraten'], kids: ['Welcome a child or apprentice', 'Ein Kind oder Azubi in der Familie'], heir: ['Name an heir', 'Bestimme ein Erbe'],
      }[g.k] || [g.k, g.k];
      const B = g.k === 'boss' ? D.BOSSES.find(b => b.id === g.v) : null;
      return DG.L(L).replace('{v}', g.v).replace('{m}', DG.fmt(g.v) + ' €').replace('{b}', B ? DG.L(B.n) : g.v);
    }
    G.goalLabel = goalLabel;
    function goalProgress(g) { const v = X.goalValue(DG.S, g, DG.ext()), t = X.goalTarget(g); return { v, t, p: Math.min(1, t ? v / t : 1), done: v >= t }; }
    G.goalProgress = goalProgress;
    function banner() {
      let b = document.getElementById('dgGoal');
      if (!b) {
        b = document.createElement('button'); b.id = 'dgGoal'; b.className = 'dg-goal';
        const hud = document.getElementById('hud'); hud.parentNode.insertBefore(b, hud.nextSibling);
        b.addEventListener('click', () => { sfxTap(); G.chapterSheet(); });
      }
      const S = DG.S; if (!S || !currentAccountId) { b.classList.add('hidden'); return; }
      b.classList.remove('hidden');
      const C = D.CHAPTERS[S.prog.ch - 1];
      if (!C) return;
      const done = !!S.prog.done[C.id];
      if (done) { b.innerHTML = '<span class="dg-gch">🏆</span><span class="dg-gtx"><b>' + DG.t('Campaign complete!', 'Kampagne geschafft!') + '</b><small>' + DG.t('Keep growing your empire', 'Bau dein Imperium weiter aus') + '</small></span>'; return; }
      const req = C.goals.filter(g => !g.opt);
      const next = req.find(g => !goalProgress(g).done) || req[0];
      const pr = goalProgress(next), doneN = req.filter(g => goalProgress(g).done).length;
      const boss = next.k === 'boss' ? D.BOSSES.find(x => x.id === next.v) : null;
      b.innerHTML = '<span class="dg-gch">' + C.id + '</span><span class="dg-gtx"><small>' + DG.t('Chapter ', 'Kapitel ') + C.id + ' · ' + DG.esc(DG.L(C.n)) + ' · ' + doneN + '/' + req.length + '</small><b>' + (boss ? boss.icon + ' ' : '🎯 ') + DG.esc(goalLabel(next)) + '</b>' + ui.bar(pr.p, 'thin') + '</span>' + (boss && bossReady(boss).ok ? '<span class="dg-chip boss">' + DG.t('FIGHT', 'KAMPF') + '</span>' : '<span class="dg-gpct">' + Math.floor(pr.p * 100) + '%</span>');
    }
    G.banner = banner;

    G.chapterSheet = () => ui.sheet({
      title: '📖 ' + DG.t('Campaign', 'Kampagne'), tall: true,
      render: (sh) => {
        const S = DG.S;
        let h = '';
        D.CHAPTERS.forEach(C => {
          const cur = C.id === S.prog.ch && !S.prog.done[C.id], done = !!S.prog.done[C.id], lock = C.id > S.prog.ch;
          h += '<div class="dg-chap' + (cur ? ' cur' : '') + (done ? ' done' : '') + (lock ? ' lock' : '') + '"><div class="dg-chn">' + (done ? '✓' : C.id) + '</div><div class="dg-uinfo"><small>' + DG.t('Act ', 'Akt ') + C.act + ' · ' + DG.L(D.ACTS[C.act - 1]) + '</small><b>' + DG.esc(DG.L(C.n)) + '</b>';
          if (cur) {
            h += C.goals.map(g => { const p = goalProgress(g); const B = g.k === 'boss' ? D.BOSSES.find(x => x.id === g.v) : null; const rd = B ? bossReady(B) : null;
              return '<div class="dg-goalrow' + (p.done ? ' ok' : '') + '"><span>' + (p.done ? '✅' : g.opt ? '💗' : '⬜') + ' ' + DG.esc(goalLabel(g)) + (g.opt ? ' <em>(' + DG.t('optional', 'optional') + ')</em>' : '') + '</span>' +
                (B && !p.done ? (rd.ok ? ui.btn(B.icon + ' ' + DG.t('Challenge', 'Herausfordern'), 'data-act="boss" data-arg="' + B.id + '"') : '<small class="dg-muted">' + DG.esc(rd.why) + '</small>') : (g.k !== 'boss' && !p.done ? '<small>' + DG.num(Math.min(p.v, p.t)) + ' / ' + DG.num(p.t) + '</small>' : '')) + '</div>'; }).join('');
            h += '<small class="dg-muted">🎁 ' + DG.grantPreview(C.reward) + '</small>';
          } else if (done) h += '<small class="dg-muted">“' + DG.esc((D.STORY[C.id] || [])[DG.lang() === 'en' ? 1 : 2] || '') + '”</small>';
          h += '</div></div>';
        });
        sh.body.innerHTML = h;
      },
      acts: { boss: (id) => { ui.closeSheets(); G.startBoss(id); } },
    });
    DG.grantPreview = r => [r.cash ? '💶 ' + DG.fmt(r.cash) + ' €' : '', r.kebux ? '🪙 ' + r.kebux : '', r.knowhow ? '🧠 ' + r.knowhow : '', r.stars ? '⭐ ' + r.stars : ''].filter(Boolean).join(' · ');

    DG.on('chapter', (C) => {
      const out = DG.grant(C.reward, 'chapter');
      DG.audio.play('fanfare'); DG.fx.confetti();
      const st = D.STORY[C.id] || [];
      const N = D.CHAPTERS[C.id];
      ui.modal({ icon: '🏆', title: DG.t('Chapter ' + C.id + ' complete!', 'Kapitel ' + C.id + ' geschafft!'), cls: 'gold',
        html: '<p class="dg-story"><b>' + DG.esc(st[0] || '') + ':</b> ' + DG.esc(DG.lang() === 'en' ? st[1] || '' : st[2] || '') + '</p><p>' + out.join('<br>') + '</p>' + (N ? '<p class="dg-muted">' + DG.t('Next: ', 'Weiter: ') + DG.t('Chapter ', 'Kapitel ') + N.id + ' · ' + DG.esc(DG.L(N.n)) + '</p>' : '') });
      try { applyAppLocks(); } catch (e) { }
      DG.save();
    });

    // ---------------- Bosses ----------------
    function bossReady(B) {
      const S = DG.S, need = B.need || {}, why = [];
      if ((S.prog.ch | 0) < B.ch) why.push(DG.t('Chapter ', 'Kapitel ') + B.ch);
      if (B.after && !S.prog.bosses[B.after]) why.push(DG.t('Beat ', 'Besiege ') + DG.L(D.BOSSES.find(x => x.id === B.after).n));
      if (need.rating && S.shop.rating < need.rating) why.push('★ ' + need.rating);
      if (need.staff && S.shop.staff.length < need.staff) why.push(need.staff + ' Staff');
      if (need.clean && S.shop.clean < need.clean) why.push('🧽 ' + need.clean + '%');
      if (need.locations && S.locs.length < need.locations) why.push(need.locations + ' Locations');
      if (need.mastery && D.MENU.filter(d => X.masteryLvl(S, d.id) >= 1).length < need.mastery) why.push('Mastery ×' + need.mastery);
      if (need.quality && X.quality(S, DG.E) < need.quality) why.push(DG.t('Quality ', 'Qualität ') + Math.round(need.quality * 100) + '%');
      const cd = (S.prog.bossCd[B.id] || 0) - Date.now(); if (cd > 0) why.push('⏳ ' + Math.ceil(cd / 1000) + 's');
      return { ok: !why.length, why: why.join(' · ') };
    }
    G.bossReady = bossReady;
    G.startBoss = (id) => {
      const B = D.BOSSES.find(x => x.id === id); if (!B) return;
      const rd = bossReady(B); if (!rd.ok) { ui.toast(rd.why, 'bad'); return; }
      const m = DG.m || X.model(DG.S, { E: DG.E, tod: 1 });
      const need = Math.max(4, Math.round(m.arrival * B.dur * 0.8 * (1 - (DG.E.bossEase || 0))));
      ui.modal({ icon: B.icon, title: DG.L(B.n), html: '<p><b>' + DG.esc(B.who) + '</b></p><p>' + DG.t('Serve ' + need + ' customers in ' + B.dur + ' s. Hands-On serves count double!', 'Bediene ' + need + ' Kunden in ' + B.dur + ' s. Hands-On zählt doppelt!') + '</p>',
        actions: [{ t: DG.t('Later', 'Später') }, { t: DG.t('Start!', 'Los!'), primary: true, fn: () => { DG.boss = { def: B, need, got: 0, until: Date.now() + B.dur * 1000 }; DG.go('shop'); DG.audio.play('fanfare'); } }] });
    };
    DG.on('served', (e) => { const b = DG.boss; if (!b || b.until < Date.now()) return; b.got += e.hands ? 2 : 1; if (b.got >= b.need) bossWin(); });
    function bossWin() {
      const b = DG.boss, B = b.def, S = DG.S; DG.boss = null;
      S.prog.bosses[B.id] = 1; A.st(S, 'bossWins'); S.codex.bosses[B.id] = 1;
      const inc = (DG.m ? DG.m.activePerSec : 1) * 60 * (B.reward.cash || 0);
      const out = DG.grant({ cash: inc, kebux: B.reward.kebux, knowhow: B.reward.knowhow, stars: B.reward.stars }, 'boss');
      DG.audio.play('fanfare'); DG.fx.confetti(80);
      ui.modal({ icon: '🏅', title: DG.t('Victory!', 'Sieg!'), cls: 'gold', html: '<p>' + DG.t('You beat ', 'Du hast besiegt: ') + '<b>' + DG.esc(DG.L(B.n)) + '</b></p><p>' + out.join('<br>') + '</p>' });
      DG.save();
    }
    DG.on('tick', () => {
      const b = DG.boss; if (!b) return;
      if (b.until < Date.now()) { DG.boss = null; DG.S.prog.bossCd[b.def.id] = Date.now() + (b.def.cd || 60) * 1000; DG.S.prog.bossFails[b.def.id] = (DG.S.prog.bossFails[b.def.id] || 0) + 1; DG.audio.play('lose'); ui.modal({ icon: b.def.icon, title: DG.t('Not this time', 'Diesmal nicht'), html: '<p>' + b.got + ' / ' + b.need + '</p><p class="dg-muted">' + DG.t('Upgrade, hire and try again in a minute.', 'Upgrade, stell ein und versuch es in einer Minute nochmal.') + '</p>' }); }
    });

    // ---------------- Quests ----------------
    const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
    const weekKey = () => { const d = new Date(); const t = new Date(d.getFullYear(), 0, 1); return d.getFullYear() + 'w' + Math.ceil(((d - t) / 864e5 + t.getDay() + 1) / 7); };
    function questOk(q) {
      const S = DG.S;
      const need = { deliveries: () => DG.isApp('delivery') && (S.prog.ch | 0) >= 3, familyActs: () => DG.flag('family') && !!S.family.partner, research: () => (S.prog.ch | 0) >= 5, dates: () => DG.flag('family') && (S.prog.ch | 0) >= 4, raidJoins: () => false, sideSales: () => (S.prog.ch | 0) >= 3 || rebirthLevel >= 3, comboMeals: () => (S.prog.ch | 0) >= 2, bossWins: () => (S.prog.ch | 0) >= 3, vips: () => (S.prog.ch | 0) >= 3, specialsSold: () => false, spills: () => true, bounties: () => (S.prog.ch | 0) >= 2, tips: () => false, idleClaims: () => false, maxComboToday: () => true, perfectStreak: () => false };
      return need[q.stat] ? need[q.stat]() : true;
    }
    const STAT_ALIAS = { boostTaps: 'boosts', spills: 'cleans', earnedMin: 'earned', maxComboToday: 'combo' };
    function rollQuests(kind) {
      const S = DG.S, pool = D.QUESTS.filter(q => q.cad === kind && questOk(q));
      const seed = (kind === 'daily' ? dayKey() : weekKey()).split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7) ^ (S.seed | 0);
      const r = X.rng(seed >>> 0); const pick = [];
      const p = pool.slice(); while (pick.length < 3 && p.length) pick.push(p.splice(Math.floor(r() * p.length), 1)[0]);
      const ipm = Math.max(1, (DG.m ? DG.m.activePerSec : 1) * 60);
      return pick.map(q => {
        const stat = STAT_ALIAS[q.stat] || q.stat;
        const target = q.stat === 'earnedMin' ? Math.round(ipm * q.base) : q.stat === 'maxComboToday' ? q.base + Math.min(5, S.prog.ch | 0) : Math.round(q.base * (1 + (S.prog.ch - 1) * 0.15));
        return { id: q.id, stat, target, start: stat === 'combo' ? 0 : (S.stats[stat] || 0), done: false, claimed: false, diff: q.diff, ipm };
      });
    }
    G.ensureQuests = () => {
      const S = DG.S, Q = S.quests; if (!DG.flag('quests')) return;
      if (Q.day !== dayKey()) { Q.day = dayKey(); Q.daily = rollQuests('daily'); S.stats.combo = 0; }
      if (Q.week !== weekKey()) { Q.week = weekKey(); Q.weekly = rollQuests('weekly'); }
    };
    G.qProgress = q => { const v = q.stat === 'combo' ? (DG.S.stats.combo || 0) : (DG.S.stats[q.stat] || 0) - q.start; return Math.max(0, Math.min(q.target, v)); };
    G.qDef = q => D.QUESTS.find(x => x.id === q.id);
    G.qText = q => { const d = G.qDef(q); return d ? DG.L(d.t).replace('{n}', DG.num(q.target)).replace('{money}', DG.fmt(q.target) + ' €') : q.id; };
    G.claimQuest = (q) => {
      if (q.claimed || G.qProgress(q) < q.target) return null;
      q.claimed = true; const S = DG.S;
      const r = { cash: X.questReward(q.ipm || 60, q.diff, DG.E) * (G.qDef(q).cad === 'weekly' ? 4 : 1), knowhow: G.qDef(q).cad === 'weekly' ? 15 : 3 + q.diff * 2, kebux: G.qDef(q).cad === 'weekly' ? 25 : 5 };
      A.st(S, 'questsDone'); const out = DG.grant(r, 'quest');
      const all = S.quests.daily.every(x => x.claimed);
      if (all && S.quests.lastDay !== dayKey()) { S.quests.streak = (S.quests.lastDay === prevDay() ? S.quests.streak : 0) + 1; S.quests.bestStreak = Math.max(S.quests.bestStreak, S.quests.streak); S.quests.lastDay = dayKey(); out.push('🔥 Streak ' + S.quests.streak); }
      DG.audio.play('cash'); DG.save();
      return out;
    };
    function prevDay() { const d = new Date(Date.now() - 864e5); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
    DG.on('served', () => { const S = DG.S; if (DG.live) S.stats.combo = Math.max(S.stats.combo || 0, DG.live.combo); A.stMax(S, 'maxCombo', 1 + 0.1 * (DG.live ? DG.live.combo : 0)); });

    // Daily reward calendar (7-day cycle; real days)
    G.dailyReward = () => {
      const S = DG.S, Q = S.quests; if (Q.claimedDay === dayKey()) return null;
      Q.calDay = (Q.calDay % 7) + 1; Q.claimedDay = dayKey();
      const ipm = Math.max(1, (DG.m ? DG.m.idlePerSec : 0.5) * 60);
      const R = [{ cash: ipm * 5 }, { knowhow: 10 }, { cash: ipm * 10 }, { kebux: 15 }, { cash: ipm * 15, knowhow: 10 }, { kebux: 25 }, { cash: ipm * 30, kebux: 40, stars: (S.prestige.rebirths ? 2 : 0) }][Q.calDay - 1];
      return { day: Q.calDay, out: DG.grant(R, 'daily') };
    };

    // ---------------- Achievements ----------------
    function achVal(a) {
      const S = DG.S, st = S.stats;
      if (a.stat === 'maxCombo') return st.maxCombo || 0;
      if (a.stat === 'netWorth') return DG.netWorth();
      if (a.stat === 'chapters') return Object.keys(S.prog.done).length;
      if (a.stat === 'dishesMastered') return D.MENU.filter(d => X.masteryLvl(S, d.id) >= 5).length;
      if (a.stat === 'codex') return Object.keys(S.codex.dishes).length + Object.keys(S.codex.cust).length;
      if (a.stat === 'locations') return S.locs.length;
      if (a.stat === 'staff') return S.shop.staff.length;
      if (a.stat === 'rebirths') return S.prestige.rebirths;
      if (a.stat === 'stars') return S.prestige.starsEver;
      if (a.stat === 'tier') return S.shop.tier;
      return st[a.stat] || 0;
    }
    G.achVal = achVal;
    G.checkAch = (silent) => {
      const S = DG.S; let tiers = 0, newOnes = [];
      D.ACHIEVEMENTS.forEach(a => {
        const v = achVal(a), t = a.t.filter(x => v >= x).length, was = S.ach[a.id] | 0;
        if (t > was) { S.ach[a.id] = t; newOnes.push([a, t]); }
        tiers += S.ach[a.id] | 0;
      });
      S.ach._tiers = tiers;
      if (!silent) newOnes.slice(0, 2).forEach(([a, t]) => { const T = D.ACH_TIERS[t - 1]; DG.addKebux(T[3]); ui.toast('🏆 ' + DG.L(a.n) + ' · ' + DG.L([T[0], T[1]]), 'gold'); DG.audio.play('milestone'); });
      return newOnes;
    };

    // ---------------- Bounties (while the shop is open) ----------------
    DG.on('tick', () => {
      const S = DG.S; if (!S || DG.current !== 'shop' || (S.prog.ch | 0) < 2) return;
      const b = S.quests.bounty;
      if (b && b.until < Date.now()) { S.quests.bounty = null; return; }
      if (b) { const v = (S.stats[b.stat] || 0) - b.start; if (v >= b.v) { S.quests.bounty = null; A.st(S, 'bounties'); const out = DG.grant({ cash: (DG.m ? DG.m.activePerSec : 1) * 45 }, 'bounty'); DG.audio.play('milestone'); ui.toast('🎯 Bounty! ' + out.join(' '), 'gold'); } return; }
      if (Math.random() < 1 / 150) {
        const opts = [{ id: 'b_rapid', stat: 'served', v: 4 + (S.prog.ch | 0), sec: 60, n: ['Serve {n} customers in 60 s', 'Bediene {n} Kunden in 60 s'] }, { id: 'b_hands', stat: 'handsOn', v: 3, sec: 60, n: ['{n} Hands-On serves in 60 s', '{n} Hands-On-Serves in 60 s'] }, { id: 'b_boost', stat: 'boosts', v: 4, sec: 45, n: ['Boost Tap {n}× in 45 s', 'Boost Tap {n}× in 45 s'] }];
        const o = opts[(Math.random() * opts.length) | 0];
        S.quests.bounty = { id: o.id, stat: o.stat, v: o.v, start: S.stats[o.stat] || 0, until: Date.now() + o.sec * 1000, n: o.n };
        DG.audio.play('bell'); ui.toast('🎯 Bounty: ' + DG.L(o.n).replace('{n}', o.v), 'gold');
      }
    });

    // ---------------- Periodic checks ----------------
    let acc = 0;
    DG.on('tick', (dt) => { acc += dt; banner(); if (acc >= 5) { acc = 0; G.ensureQuests(); G.checkAch(); } });
    DG.on('load', () => { G.ensureQuests(); G.checkAch(true); banner(); });
  });
