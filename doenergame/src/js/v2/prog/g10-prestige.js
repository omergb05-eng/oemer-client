  // ===================================================================================
  // PRESTIGE — Rebirth for Stars (keeps chapters, codex, family, perm upgrades, legendary
  // staff), Mastery Tree (5 branches), ceremony. The PayPal "Rebirth" panel now points here.
  // ===================================================================================
  DG.register('prestige', function (DG) {
    const { D, K, X, A, ui } = DG;
    let root = null, branch = 'craft';
    DG.app('prestige', { flag: 'prestige', open: () => render() });

    function keepList() {
      return [DG.t('Chapters & story', 'Kapitel & Story'), DG.t('Stars & Mastery Tree', 'Stars & Mastery Tree'), DG.t('Achievements, Codex, Mastery', 'Achievements, Codex, Mastery'), DG.t('Family & Amora', 'Family & Amora'), DG.t('Cars, stocks, businesses, items', 'Autos, Aktien, Firmen, Items'), DG.t('Permanent upgrade levels (Rail, Staff Room, Automation)', 'Permanente Upgrade-Level (Bon-Schiene, Personalraum, Automation)'), DG.t('Up to 2 Legendary staff', 'Bis zu 2 Legendary Staff')];
    }
    function resetList() { return [DG.t('Cash', 'Bargeld'), DG.t('Shop tier, upgrades, staff', 'Shop-Stufe, Upgrades, Staff'), DG.t('Locations & managers', 'Locations & Manager')]; }

    function render() {
      root = root || ui.screen('prestige', { icon: '⭐', title: 'Prestige', cls: 'dg-prestige' });
      const S = DG.S, body = root.querySelector('.dg-body');
      const gain = A.rebirthPreview(S), rb = S.prestige.rebirths, next = D.REBIRTH_TIERS[Math.min(rb, D.REBIRTH_TIERS.length - 1)];
      const canRb = gain >= 1 && (S.prog.ch | 0) >= 4;
      const E = DG.E;
      let h = '<div class="dg-card dg-rb"><div class="dg-rbstar">⭐</div><div><small>' + DG.t('Stars to spend', 'Stars zum Ausgeben') + '</small><b class="dg-big">' + S.prestige.stars + '</b><small>' + DG.t('Earned ever', 'Insgesamt') + ': ' + S.prestige.starsEver + ' · ' + DG.t('Income bonus', 'Einkommens-Bonus') + ' ' + DG.pct((E.stars || 0)) + ' · Rebirth ' + rb + '</small></div></div>';
      h += '<div class="dg-card"><b>🔄 Rebirth</b><p>' + (canRb ? DG.t('You would gain ', 'Du bekommst ') + '<b class="gold">+' + gain + ' ⭐</b>' + DG.t(' and the Rebirth bonus ', ' und den Rebirth-Bonus ') + DG.pct(next.bonus) + '.' : (S.prog.ch | 0) < 4 ? DG.t('Unlocks in Chapter 4.', 'Ab Kapitel 4.') : DG.t('Earn more this run to gain Stars.', 'Verdiene in diesem Run mehr, um Stars zu bekommen.')) + '</p>' +
        '<div class="dg-two"><div><small>✅ ' + DG.t('You keep', 'Bleibt') + '</small><ul>' + keepList().map(x => '<li>' + x + '</li>').join('') + '</ul></div><div><small>🔄 ' + DG.t('Resets', 'Wird zurückgesetzt') + '</small><ul>' + resetList().map(x => '<li>' + x + '</li>').join('') + '</ul></div></div>' +
        ui.btn('⭐ Rebirth' + (canRb ? ' (+' + gain + ')' : ''), 'data-act="rb" ' + (canRb ? '' : 'disabled')) + '<small class="dg-muted">' + DG.t('Run earnings', 'Einnahmen dieses Runs') + ': ' + DG.fmt(S.run.earned) + ' € · ' + DG.t('next Star at ', 'nächster Star bei ') + DG.fmt(Math.pow((gain + S.run.starsClaimed + 1) / K.STARS_K, 2) * K.STARS_R) + ' €</small></div>';
      // Mastery tree
      h += '<h4>🌳 Mastery Tree</h4><div class="dg-tabs" id="dgTreeTabs"></div><div class="dg-tree">';
      const nodes = D.TREE.filter(n => n.b === branch);
      [1, 2, 3, 'K'].forEach(ring => {
        h += '<div class="dg-ring"><small>' + (ring === 'K' ? 'Keystone' : DG.t('Ring ', 'Ring ') + ring) + '</small><div class="dg-nodes">';
        nodes.filter(n => n.ring === ring).forEach(n => {
          const lv = S.prestige.tree[n.id] | 0, can = X.treeCanBuy(S, n), cost = lv < n.max ? X.treeCost(n, lv) : null;
          h += '<button class="dg-node' + (lv ? ' has' : '') + (lv >= n.max ? ' max' : '') + (can ? '' : ' lock') + '" data-act="node" data-arg="' + n.id + '" ' + (can && cost != null && S.prestige.stars >= cost ? '' : 'aria-disabled="true"') + '><span>' + n.icon + '</span><b>' + DG.esc(DG.L(n.n)) + '</b><small>' + DG.esc(DG.L(n.d)) + '</small><em>' + lv + '/' + n.max + (cost != null ? ' · ' + cost + '⭐' : '') + '</em></button>';
        });
        h += '</div></div>';
      });
      h += '</div>';
      body.innerHTML = h;
      ui.tabs(body.querySelector('#dgTreeTabs'), D.TREE_BRANCHES.map(b => [b.id, b.icon + ' ' + DG.L(b.n)]), branch, (b) => { branch = b; render(); });
      if (!body._bound) { body._bound = 1; ui.bind(body, { rb: () => confirmRebirth(), node: (id, b) => buyNode(id, b) }); }
    }
    function buyNode(id, b) {
      const r = A.buyNode(DG.S, id);
      if (!r.ok) { DG.audio.play('error'); if (r.locked) ui.toast(DG.t('Unlock the previous ring first', 'Schalte zuerst den vorigen Ring frei'), 'bad'); return; }
      DG.audio.play('levelup'); DG.fx.burst(b, '⭐', 10); DG.E = X.effects(DG.S); render(); DG.save();
    }
    function confirmRebirth() {
      const S = DG.S, gain = A.rebirthPreview(S);
      ui.confirm('⭐ Rebirth?', '<p>' + DG.t('You gain ', 'Du bekommst ') + '<b>+' + gain + ' Stars</b>.</p><p class="dg-muted">' + DG.t('Cash, shop and locations reset. Everything else stays.', 'Bargeld, Shop und Locations starten neu. Alles andere bleibt.') + '</p>', 'Rebirth', () => doRebirth());
    }
    function doRebirth() {
      const S = DG.S;
      const res = A.rebirth(S, DG.W, DG.E, Date.now());
      if (!res.ok) { DG.audio.play('error'); return; }
      DG.syncLegacyRebirth();
      DG.E = X.effects(S);
      if (DG.live) { DG.live.cust = []; DG.live.od = 0; }
      try { updateHud(); applyAppLocks(); } catch (e) { }
      ceremony(res.gain);
      DG.emit('rebirth', res); DG.save(); render();
    }
    function ceremony(gain) {
      DG.audio.play('fanfare'); DG.fx.confetti(120);
      const ov = ui.el('<div class="dg-cere"><div class="dg-cere-in"><div class="dg-cere-star">⭐</div><h2>Rebirth!</h2><p>+' + gain + ' Stars</p><small>' + DG.t('A fresh stand, a wiser cook.', 'Ein neuer Stand, ein weiserer Koch.') + '</small></div></div>');
      document.getElementById('phone').appendChild(ov);
      ov.addEventListener('click', () => ov.remove()); setTimeout(() => ov.remove(), 3800);
    }

    // PayPal rebirth panel → Prestige (D-012). Legacy function is wrapped, not deleted.
    const legacyRender = renderPaypalOverview;
    renderPaypalOverview = function () {
      legacyRender();
      if (!DG.flag('prestige') || !DG.S) return;
      try {
        const b = el('ppRebirthBtn'); b.disabled = false; b.textContent = '⭐ ' + DG.t('Open Prestige', 'Prestige öffnen');
        el('ppRebirthDesc').textContent = DG.t('Rebirth now gives Stars and lives in the Prestige app. App unlocks: chapter or Rebirth – whichever comes first.', 'Rebirth gibt jetzt Stars und ist in der Prestige-App. Apps: Kapitel oder Rebirth – was zuerst kommt.');
      } catch (e) { }
    };
    try { el('ppRebirthBtn').addEventListener('click', (e) => { if (DG.flag('prestige') && DG.S) { e.stopImmediatePropagation(); DG.go('prestige'); } }, true); } catch (e) { }
  });
