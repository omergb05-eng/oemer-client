  // =====================================================================================
  // ============ ECONOMY: Währungsreform, Vermögenssteuer, Stadtkasse, Admin-Empfehlung, Update-Pop-up ============
  // =====================================================================================
  var econ = econ || {};
  const ECON_VER = 1;                 // Version der einmaligen Währungsreform
  const ECON_T = 5e10, ECON_TOP = 1e15, ECON_CAP = 1e11;
  const ECON_K = Math.log(ECON_CAP / ECON_T) / Math.log(ECON_TOP / ECON_T);   // ≈ 0,07
  // Reichste (≈ 1 Qa) → ≈ 100 Mrd. · Reihenfolge bleibt · unter 50 Mrd. ändert sich nichts
  function econCompress(m){ m = Number(m) || 0; return m <= ECON_T ? m : ECON_T * Math.pow(m / ECON_T, ECON_K); }
  // Vermögenssteuer pro Stunde (progressiv, nur auf den Teil über der Grenze)
  const ECON_TAX = [ {from:1e9, rate:0.004}, {from:1e10, rate:0.012}, {from:5e10, rate:0.03} ];
  function econTaxPerHour(m){ let t = 0; ECON_TAX.forEach((b, i) => { const to = i < ECON_TAX.length - 1 ? ECON_TAX[i + 1].from : Infinity; if(m > b.from) t += (Math.min(m, to) - b.from) * b.rate; }); return t; }
  function econRate(m){ return m > 0 ? econTaxPerHour(m) / m : 0; }
  function econPct(v){ return (v * 100).toLocaleString('de-DE', {maximumFractionDigits: 2}) + ' %'; }
  function econWeek(){ try{ return mpWeek(); }catch(e){ return ''; } }
  // ---------- Einmalige Währungsreform (nicht zurücksetzen – nur stark komprimieren) ----------
  function econReform(){
    if((econ.v || 0) >= ECON_VER) return null;
    econ.v = ECON_VER;
    const before = Number(money) || 0; let hv = 0;
    try{ Object.entries(holdings || {}).forEach(([k, h]) => { const a = (assets || []).find(x => x.key === k); if(a && h) hv += h.units * a.price; }); }catch(e){}
    const total = before + hv; if(total <= ECON_T) return null;
    const after = econCompress(total), f = after / total;
    money = Math.round(before * f * 100) / 100;
    try{ Object.values(holdings || {}).forEach(h => { if(h) h.units = h.units * f; }); }catch(e){}
    try{ logTx(-(before - money), '💱 Währungsreform (Konten über 50 Mrd. angepasst)'); }catch(e){}
    econ.reform = {at: Date.now(), from: total, to: after};
    return econ.reform;
  }
  // ---------- Vermögenssteuer: alle 10 Min beim Spielen, fließt in die Stadtkasse ----------
  const ECON_TICK = 10 * 60 * 1000;
  function econTaxTick(){
    if(!currentAccountId || typeof money !== 'number') return;
    const now = Date.now(); if(!econ.lastTax){ econ.lastTax = now; return; }
    const dt = Math.min(now - econ.lastTax, 30 * 60 * 1000); if(dt < ECON_TICK) return;
    econ.lastTax = now;
    let free = 0; try{ if(typeof DG !== 'undefined' && DG.taxFree) free = DG.taxFree(); }catch(e){}   // v2 (D-016): only hoarded Cash is taxed
    const t = Math.round(econTaxPerHour(Math.max(0, money - free)) * dt / 3600000 * 100) / 100;
    if(!(t >= 1)) return;
    money = Math.round((money - t) * 100) / 100;
    try{ logTx(-t, '🏛️ Vermögenssteuer (' + econPct(econRate(money)) + '/Std.) → Stadtkasse'); }catch(e){}
    try{ knLogPaid('Vermögenssteuer → Stadtkasse', t); }catch(e){}
    const wk = econWeek(); if(econ.kw !== wk){ econ.kw = wk; econ.taxW = 0; }
    econ.taxW = (econ.taxW || 0) + t; econ.taxAll = (econ.taxAll || 0) + t;
    try{ updateHud(); }catch(e){}
    showToast('🏛️ Vermögenssteuer: −' + fmtMoney(t) + ' € → Stadtkasse');
    try{ saveCurrentAccount(); }catch(e){}
  }
  setInterval(() => { try{ econTaxTick(); }catch(e){} }, 20000);
  // Felder für die Rangliste (Stadtkasse + Bürgermeister-Wahl)
  function econLbFields(){ const wk = econWeek(), C = econ.cand || {}, V = econ.vote || {};
    return {taxW: econ.kw === wk ? Math.floor(econ.taxW || 0) : 0, taxKw: wk, taxAll: Math.floor(econ.taxAll || 0),
      // Bürgermeister-Wahl (Los): Kandidatur & Stimme
      candSince: C.since || 0, candOn: !!C.on, candEnd: C.end || 0, voteFor: V.uid || null, voteAt: V.at || 0, votePrevFor: V.puid || null, votePrevAt: V.pat || 0}; }
  // Money-Boosts wirken für sehr Reiche nur halb
  function econBoostDamp(m){ try{ if(money > ECON_T && m > 1) return Math.round((1 + (m - 1) * 0.5) * 100) / 100; }catch(e){} return m; }
  // ---------- Nach dem Laden ----------
  function econAfterLoad(){
    if(!econ || typeof econ !== 'object') econ = {};
    const r = econReform();
    if(r){ try{ saveCurrentAccount(); }catch(e){} setTimeout(() => econReformPop(r), 1200); }
    setTimeout(() => { try{ updPopMaybe(); }catch(e){} }, r ? 4500 : 1600);
  }
  function econReformPop(r){
    const O = document.createElement('div'); O.className = 'updOv';
    O.innerHTML = '<div class="updBox"><div class="updHead"><i>💱</i><div><b>Währungsreform</b><small>Isla Döneria · Zentralbank</small></div></div>' +
      '<p>Die Economy war durch die Events völlig überhitzt. Dein Vermögen wurde <b>nicht zurückgesetzt</b>, sondern einmalig angepasst – die Reihenfolge der Reichsten bleibt gleich.</p>' +
      '<div class="updRef"><div><small>Vorher</small><b>' + fmtMoney(r.from) + ' €</b></div><span>➜</span><div><small>Jetzt</small><b>' + fmtMoney(r.to) + ' €</b></div></div>' +
      '<p class="updSmall">Ab jetzt gibt es eine Vermögenssteuer für sehr Reiche (ab 1 Mrd.). Sie fließt in die Stadtkasse. Bürgermeister wird man jetzt per Wahl & Los – jeder hat die Chance!</p>' +
      '<button class="updGo">Verstanden</button></div>';
    (el('phone') || document.body).appendChild(O); O.querySelector('.updGo').onclick = () => O.remove();
  }
  // ---------- Update-Pop-up (Patch Notes) ----------
  const UPD = {id: 'u2026-10-b', title: 'Großes Update', date: 'Oktober 2026', items: [
    ['👕', 'SKINS-App', 'Neue App mit Spind, Item-Shop und Kebux. Jeder hat Default-Skins, die man bearbeiten kann – neue Skins gibt es im Shop für 5.000–10.000 Kebux.'],
    ['🌌', 'Galaxy generft', 'Galaxy-Boost jetzt ×1,5 statt ×2,5 – Sterne geben weniger Geld.'],
    ['🏛️', 'Vermögenssteuer & Stadtkasse', 'Ab 1 Mrd. zahlen Reiche automatisch eine kleine Steuer pro Stunde. Bürgermeister wird man per Wahl & Los.'],
    ['💱', 'Währungsreform', 'Konten über 50 Mrd. wurden einmalig angepasst (nichts zurückgesetzt, Reihenfolge bleibt). Money-Boosts wirken für Superreiche nur noch halb.'],
    ['🏰', 'Neue Luxus-Häuser & Unikate', '6 neue Luxus-Anwesen und Hypercar-Einzelstücke. Kauf-Sperre für Häuser jetzt 34 Std.'],
    ['🗺️', 'Karte & Street View', 'Zoom mit zwei Fingern repariert, neue Straßen & Stadtviertel, Verkehr, dein Auto fährt sichtbar mit.'],
    ['🌦️', 'Wetter & Ereignisse', 'Regen, Gewitter, Nebel, Hitze, Winter mit Schnee und seltene Überschwemmungen – dazu Isla News & Bürgermeister.']
  ]};
  function updSeen(id){ try{ return (JSON.parse(localStorage.getItem('dpUpdSeen') || '[]')).includes(id); }catch(e){ return false; } }
  function updMark(id){ try{ const l = JSON.parse(localStorage.getItem('dpUpdSeen') || '[]'); l.push(id); localStorage.setItem('dpUpdSeen', JSON.stringify(l.slice(-30))); }catch(e){} }
  function updPop(u, force){
    u = u || UPD; if(!force && updSeen(u.id)) return; if(document.querySelector('.updOv')) return;
    updMark(u.id);
    const O = document.createElement('div'); O.className = 'updOv';
    O.innerHTML = '<div class="updBox"><div class="updHead"><i>🆕</i><div><b>' + musEsc(u.title || 'Update') + '</b><small>' + musEsc(u.date || 'Neu im Spiel') + '</small></div></div>' +
      '<div class="updList">' + (u.items || []).map(it => '<div class="updIt"><i>' + it[0] + '</i><div><b>' + musEsc(it[1]) + '</b><span>' + musEsc(it[2] || '') + '</span></div></div>').join('') + '</div>' +
      '<button class="updGo">Los geht’s!</button></div>';
    (el('phone') || document.body).appendChild(O); O.querySelector('.updGo').onclick = () => { O.remove(); try{ sfxTap(); }catch(e){} };
    try{ sfxOpen(); }catch(e){}
  }
  function updPopMaybe(){
    if(!currentAccountId) return;
    try{ if(!el('startScreen').classList.contains('hidden')) return; }catch(e){}
    // Neue Konten kennen die alte Version nicht → kein „Was ist neu“-Pop-up
    if(econ && econ.fresh && Date.now() - econ.fresh < 30 * 60000){ updMark(UPD.id); return; }
    // Admin kann ein eigenes Update-Pop-up an alle senden
    try{ const L = ON && ON.live && ON.live.update; if(L && L.id && !updSeen(L.id) && (!L.until || L.until > Date.now())){ updPop(L); return; } }catch(e){}
    updPop(UPD);
  }
  setInterval(() => { try{ const L = ON && ON.live && ON.live.update; if(L && L.id && currentAccountId && !updSeen(L.id) && (!L.until || L.until > Date.now())) updPopMaybe(); }catch(e){} }, 5000);
  // ---------- Admin: Economy-Check & Empfehlung vor dem Snap ----------
  function econStats(){
    const L = (typeof admP !== 'undefined' && admP.list) ? admP.list.filter(p => p.money != null) : null; if(!L || !L.length) return null;
    const m = L.map(p => +p.money || 0).sort((a, b) => b - a), n = m.length;
    const med = m[Math.floor(n / 2)], top10 = m.slice(0, 10).reduce((a, b) => a + b, 0) / Math.min(10, n);
    const over100 = m.filter(v => v >= 1e11).length, over1t = m.filter(v => v >= 1e12).length;
    const lvl = m[0] >= 1e12 ? 2 : (m[0] >= 1e11 || over100 >= 3) ? 1 : 0;
    return {richest: m[0], richName: (L.find(p => +p.money === m[0]) || {}).username || '?', med, top10, over100, over1t, n, lvl};
  }
  // ---------- Dynamische Empfehlung: schaut auf Verlauf, Schere, letzte Events – und schlägt jedes Mal passende, abwechselnde Events vor ----------
  const ECON_LV = [
    {t: 'Economy gesund', c: '#30d158', maxM: 4, min: 10},
    {t: 'Leicht angespannt', c: '#a4e05a', maxM: 3, min: 5},
    {t: 'Angespannt', c: '#ffd60a', maxM: 2, min: 3},
    {t: 'Überhitzt', c: '#ff453a', maxM: 1, min: 5}
  ];
  const ecoLS = (k, v) => { try{ if(v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); }catch(e){ return null; } };
  function econHist(S){ let H = ecoLS('dpEcoHist') || []; const now = Date.now();
    if(S && (!H.length || now - H[H.length - 1].t > 20 * 60000)){ H.push({t: now, r: S.richest, t10: S.top10, med: S.med}); H = H.slice(-48); ecoLS('dpEcoHist', H); }
    return H; }
  function econRecentMoneyEvents(){ let n = 0; try{ const L = admLogList(), now = Date.now();
    L.forEach(x => { if(now - x.t > 3 * 3600000) return; const tx = String(x.x || ''); if(/money|geld/i.test(tx) || EV_ALL.some(e => (e.mult > 1 || (e.x && e.x.money > 1)) && tx.indexOf(e.name) >= 0)) n++; }); }catch(e){} return n; }
  function econRec(reroll){
    const S = econStats(); if(!S) return null;
    const H = econHist(S), now = Date.now();
    const old = H.slice().reverse().find(h => now - h.t >= 3600000 && now - h.t <= 12 * 3600000);
    const g = old && old.t10 > 0 ? S.top10 / old.t10 : null, gh = old ? (now - old.t) / 3600000 : 0;
    const spread = S.med > 0 ? S.top10 / S.med : 1, evn = econRecentMoneyEvents();
    let p = S.richest >= 1e12 ? 2.5 : S.richest >= 1e11 ? 1.6 : S.richest >= 1e10 ? 0.8 : 0;
    const why = [];
    if(g != null){ const pct = Math.round((g - 1) * 100);
      if(g > 1.25){ p += 1; why.push('📈 Top 10 sind in ' + Math.round(gh) + ' Std. um ' + pct + ' % gewachsen – das geht zu schnell.'); }
      else if(g > 1.08){ p += 0.4; why.push('📈 Top 10 wachsen (+' + pct + ' % in ' + Math.round(gh) + ' Std.).'); }
      else if(g < 0.97){ p -= 0.8; why.push('📉 Die Reichsten schrumpfen gerade (' + pct + ' % in ' + Math.round(gh) + ' Std.) – ein Money-Event ist ok.'); }
      else { p -= 0.3; why.push('➖ Vermögen sind stabil (' + (pct >= 0 ? '+' : '') + pct + ' %).'); } }
    else why.push('ℹ️ Noch kein Verlauf – der Check merkt sich die Werte und wird mit jeder Stunde genauer.');
    if(spread > 80){ p += 0.6; why.push('⚖️ Große Schere: Top 10 haben im Schnitt ' + Math.round(spread) + '× so viel wie der Median.'); }
    else if(spread < 12){ p -= 0.4; why.push('⚖️ Kleine Schere – auch normale Spieler profitieren von Money-Events.'); }
    if(evn >= 2){ p += 0.7; why.push('⏱️ In den letzten 3 Std. liefen schon ' + evn + ' Money-Events.'); }
    else if(evn === 0){ p -= 0.3; why.push('⏱️ Seit 3 Std. kein Money-Event.'); }
    const lvl = Math.max(0, Math.min(3, Math.round(p))), L = ECON_LV[lvl];
    // Kandidaten: passen zum erlaubten Money-Faktor, laufen gerade nicht, waren nicht in den letzten Vorschlägen
    let last = ecoLS('dpEcoRecLast') || []; const running = new Set((() => { try{ return onLiveEvents(ON.live || {}).map(e => e.key); }catch(e){ return []; } })());
    let pool = EV_ALL.filter(e => e.key !== 'norebirth' && !running.has(e.key) && econEvMoney([e.key]) <= L.maxM && econEvMoney([e.key]) >= (lvl === 0 ? 2 : 1));
    if(lvl >= 3) pool = pool.filter(e => econEvMoney([e.key]) <= 1);
    let fresh = pool.filter(e => last.indexOf(e.key) < 0); if(fresh.length < 2) fresh = pool;
    const pick = []; const bag = fresh.slice();
    while(pick.length < 2 && bag.length){ const k = Math.floor(Math.random() * bag.length); pick.push(bag.splice(k, 1)[0]); }
    const keys = pick.map(e => e.key);
    if(keys.length){ last = last.concat(keys).slice(-6); ecoLS('dpEcoRecLast', last); }
    const mtxt = L.maxM > 1 ? 'höchstens ' + L.maxM + 'X Money, ' + L.min + ' Min.' : 'gerade KEINE Money-Events und keine Galaxy';
    const names = pick.map(e => { const m = econEvMoney([e.key]); return e.icon + ' ' + e.name + (m > 1 ? ' (' + String(m).replace('.', ',') + 'X Money)' : ' (ohne Money)'); }).join(' oder ');
    return {lvl, t: L.t, c: L.c, maxM: L.maxM, min: L.min, keys: keys.slice(0, 1), why, txt: mtxt + (names ? ' · Vorschlag: ' + names : '') + '.'};
  }
  let ECON_CUR = null;
  const ECON_REC = [0, 1, 2, 3].map(i => ({get txt(){ const R = ECON_CUR || econRec(); return R ? R.txt : ''; }}));
  function econEvMoney(keys){ let M = 1; (keys || []).forEach(k => { const e = EV_ALL.find(x => x.key === k); if(!e) return; const v = e.x ? (e.x.money || 1) : (e.mult || ((k === 'money' || e.all) ? 2 : 1)); if(v > M) M = v; }); return M; }
  function econRisk(keys, min){
    const S = econStats(), M = econEvMoney(keys), gx = (typeof gxMutOn === 'function' && gxMutOn()) ? GX_FACTOR : 1, eff = M * gx;
    const base = (eff - 1) * (min || 5); const lv = ECON_CUR ? ECON_CUR.lvl : (S ? S.lvl : 0), mul = [1, 1.5, 2.5, 4][lv] || 1; const score = base * mul;
    return {M, eff, score, lvl: score <= 0.01 ? 0 : score < 12 ? 0 : score < 30 ? 1 : 2, S};
  }
  function econCardHtml(){
    const S = econStats();
    if(!S){ try{ admPLoad(false); }catch(e){} return '<div class="ecoCard"><div class="ecoT">📊 Economy-Check</div><p class="admHint">Rangliste wird geladen … (Tab „Spieler“ öffnet sie auch)</p></div>'; }
    if(!ECON_CUR || Date.now() - ECON_CUR.at > 10 * 60000){ ECON_CUR = econRec(); if(ECON_CUR) ECON_CUR.at = Date.now(); } const R = ECON_CUR, rk = econRisk(admSnap.keys, admSnap.min), RL = ['niedrig', 'mittel', 'HOCH'][rk.lvl], RC = ['#30d158', '#ffd60a', '#ff453a'][rk.lvl];
    return '<div class="ecoCard" style="--c:' + R.c + '"><div class="ecoT">📊 Economy-Check <b style="color:' + R.c + '">● ' + R.t + '</b></div>' +
      '<div class="ecoGrid"><div><small>Reichster</small><b>' + fmtMoney(S.richest) + '</b><i>@' + musEsc(S.richName) + '</i></div><div><small>Ø Top 10</small><b>' + fmtMoney(S.top10) + '</b></div><div><small>Median (Top ' + S.n + ')</small><b>' + fmtMoney(S.med) + '</b></div><div><small>≥ 100 Mrd.</small><b>' + S.over100 + '</b></div></div>' +
      '<p class="ecoRec">💡 <b>Empfehlung:</b> ' + R.txt + '</p>' + (R.why && R.why.length ? '<ul class="ecoWhy">' + R.why.map(w => '<li>' + w + '</li>').join('') + '</ul>' : '') +
      '<div class="ecoRisk">Deine Auswahl: ' + (rk.M > 1 ? rk.M + 'X Money' : 'kein Money-Boost') + (rk.eff !== rk.M ? ' · Galaxy aktiv → ' + rk.eff + 'X' : '') + ' · ' + admSnap.min + ' Min → Risiko <b style="color:' + RC + '">' + RL + '</b></div>' +
      '<div class="ecoBtns"><button class="admGo ghost" id="ecoUse">✅ Empfehlung übernehmen</button><button class="admGo ghost" id="ecoNew">🎲 Anderer Vorschlag</button><button class="admGo ghost" id="ecoReload">🔄</button></div></div>';
  }
  function econCardBind(){
    const u = el('ecoUse'); if(u) u.onclick = () => { const R = ECON_CUR || econRec(); if(!R) return; admSnap.keys = R.keys.filter(k => EV_ALL.some(e => e.key === k)); admSnap.min = R.min; adminRender(); showToast('✅ Empfehlung übernommen'); };
    const nw = el('ecoNew'); if(nw) nw.onclick = () => { ECON_CUR = econRec(true); if(ECON_CUR) ECON_CUR.at = Date.now(); adminRender(); };
    const r = el('ecoReload'); if(r) r.onclick = () => { try{ admPLoad(true); }catch(e){} ECON_CUR = null; showToast('🔄 Rangliste wird neu geladen'); };
  }
  // Sicherheitsabfrage vor riskanten Snaps/Events
  function econGuard(keys, min, go){
    const rk = econRisk(keys, min);
    if(rk.lvl < 2){ go(); return; }
    const S = rk.S, O = document.createElement('div'); O.className = 'updOv';
    O.innerHTML = '<div class="updBox warn"><div class="updHead"><i>⚠️</i><div><b>Achtung – Economy</b><small>Admin-Empfehlung</small></div></div>' +
      '<p>Diese Auswahl bringt <b>' + rk.eff + 'X Money</b> für <b>' + min + ' Min</b>.' + (S ? ' Der Reichste hat schon <b>' + fmtMoney(S.richest) + ' €</b>' + (S.over100 ? ' und ' + S.over100 + ' Spieler liegen über 100 Mrd.' : '') + '.' : '') + '</p>' +
      '<p class="updSmall">Empfehlung: ' + ((ECON_CUR || econRec() || {}).txt || 'kürzer oder ohne Money-Boost.') + '</p>' +
      '<div class="ecoBtns"><button class="updGo ghost" id="egNo">Abbrechen</button><button class="updGo red" id="egYes">Trotzdem starten</button></div></div>';
    (el('phone') || document.body).appendChild(O);
    O.querySelector('#egNo').onclick = () => O.remove(); O.querySelector('#egYes').onclick = () => { O.remove(); go(); };
  }
  // Admin: eigenes Update-Pop-up an alle senden
  const admUpd = {title: '', lines: ''};
  function admUpdHtml(){
    return '<div class="admSec">🆕 Update-Pop-up an alle</div><div class="admCard"><p class="admHint">Erscheint bei allen Spielern einmal als Pop-up (z. B. „Galaxy wurde generft“).</p>' +
      '<input id="admUpdT" maxlength="40" placeholder="Titel, z. B. Balance-Update" value="' + musEsc(admUpd.title) + '">' +
      '<textarea id="admUpdL" rows="4" maxlength="600" placeholder="Eine Zeile pro Punkt, z. B.\n🌌 Galaxy jetzt ×1,5\n🏛️ Neue Vermögenssteuer">' + musEsc(admUpd.lines) + '</textarea>' +
      '<div class="admRow2"><button class="admGo" id="admUpdGo">📣 An alle senden</button><button class="admGo ghost" id="admUpdStd">👁️ Aktuelles Update zeigen</button></div></div>';
  }
  function admUpdBind(){
    const t = el('admUpdT'), l = el('admUpdL'); if(!t) return;
    t.oninput = () => admUpd.title = t.value; l.oninput = () => admUpd.lines = l.value;
    el('admUpdStd').onclick = () => updPop(UPD, true);
    el('admUpdGo').onclick = () => { const items = admUpd.lines.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 10).map(x => { const m = x.match(/^(\p{Extended_Pictographic}️?)\s*(.*)$/u); return m ? [m[1], m[2], ''] : ['📌', x, '']; });
      if(!items.length){ showToast('✏️ Mindestens eine Zeile eingeben'); return; }
      adminWrite({update: {id: 'au' + Date.now(), title: (admUpd.title || 'Update').slice(0, 40), date: new Date().toLocaleDateString('de-DE'), items, until: Date.now() + 7 * 864e5}}, '📣 Update-Pop-up an alle gesendet', '🆕'); };
  }
