  // ===================================================================================
  // LIFE & FAMILY — Amora (matching, chat, dates), relationship & partner perks, proposal,
  // wedding, honeymoon, kids (birth or adoption, equal), Solo Path (apprentice), family
  // events, happiness, heir, Legacy handover → New Generation. Wholesome & all-ages.
  // ===================================================================================
  DG.register('family', function (DG) {
    const { D, K, X, A, ui } = DG;
    const F = () => DG.S.family;
    const scale = () => Math.max(1, ((DG.m ? DG.m.idlePerSec : 0.5) * 60) / 12);   // costs follow income
    const dayIncome = () => Math.max(500, (DG.m ? DG.m.idlePerSec : 1) * 600);
    const unlocked = () => DG.S && ((DG.S.prog.ch | 0) >= 4 || (DG.S.prestige.maxCh | 0) >= 4);
    const lockMsg = () => unlocked() ? null : '🔒 ' + DG.t('Amora opens in Chapter 4', 'Amora ab Kapitel 4');
    let scrA = null, scrF = null, chat = null;

    DG.app('amora', { flag: 'family', open: () => amora(), lock: lockMsg });
    DG.app('family', { flag: 'family', open: () => family(), lock: lockMsg });

    function rnd(arr, r) { return arr[Math.floor((r || Math.random)() * arr.length)]; }
    function candidates() {
      const S = DG.S, f = F();
      if (f.candDay === gameDay && f.candidates.length) return f.candidates;
      const r = X.rng(((S.seed | 0) + gameDay * 7919) >>> 0);
      f.candidates = [0, 1, 2].map(i => ({ id: 'c' + gameDay + i, name: rnd(D.PARTNER_NAMES, r), pro: rnd(['he', 'she', 'they'], r), pers: rnd(D.PERSONALITIES, r)[0], ints: [rnd(D.INTERESTS, r)[0], rnd(D.INTERESTS, r)[0]].filter((x, j, a) => a.indexOf(x) === j), occ: rnd(D.OCCUPATIONS, r).id, face: rnd(D.FACES, r), match: 0 }));
      f.candDay = gameDay; return f.candidates;
    }
    const pers = id => D.PERSONALITIES.find(p => p[0] === id) || D.PERSONALITIES[0];
    const intr = id => D.INTERESTS.find(p => p[0] === id) || D.INTERESTS[0];
    const occ = id => D.OCCUPATIONS.find(o => o.id === id) || D.OCCUPATIONS[0];
    const proLbl = p => ({ he: DG.t('he/him', 'er/ihm'), she: DG.t('she/her', 'sie/ihr'), they: DG.t('they/them', 'they/them') })[p] || p;

    // ---------------- Amora ----------------
    function amora() {
      scrA = scrA || ui.screen('amora', { icon: '💘', title: 'Amora', cls: 'dg-amora' });
      const b = scrA.querySelector('.dg-body'), f = F();
      if (!b._bound) { b._bound = 1; ui.bind(b, { like: (id) => startChat(id), skip: (id) => { f.candidates = f.candidates.filter(c => c.id !== id); amora(); }, reply: (i) => chatReply(+i), solo: () => soloPath(), profile: (p) => { f.profile = { look: p }; amora(); }, fam: () => DG.go('family') }); }
      if (f.partner) { b.innerHTML = ui.card('<p>💞 ' + DG.t('You are together with ', 'Du bist zusammen mit ') + '<b>' + DG.esc(f.partner.name) + '</b>.</p>' + ui.btn('🏡 ' + DG.t('Open Family', 'Family öffnen'), 'data-act="fam"')); return; }
      if (!f.profile) {
        b.innerHTML = '<div class="dg-card"><b>💘 ' + DG.t('Welcome to Amora', 'Willkommen bei Amora') + '</b><p>' + DG.t('Who would you like to meet?', 'Wen möchtest du kennenlernen?') + '</p><div class="dg-row wrap">' +
          [['anyone', DG.t('Anyone', 'Alle')], ['women', DG.t('Women', 'Frauen')], ['men', DG.t('Men', 'Männer')], ['nb', DG.t('Non-binary people', 'Nicht-binäre Menschen')]].map(x => ui.btn(x[1], 'data-act="profile" data-arg="' + x[0] + '"', 'sec')).join('') + '</div><p class="dg-muted small">' + DG.t('Prefer to stay single? The Solo Path (apprentice, mentoring) works just as well for the campaign.', 'Lieber Single bleiben? Der Solo-Weg (Azubi, Mentoring) funktioniert genauso gut für die Kampagne.') + '</p>' + ui.btn('🧑‍🍳 ' + DG.t('Choose Solo Path', 'Solo-Weg wählen'), 'data-act="solo"', 'sec') + '</div>';
        return;
      }
      if (chat) { renderChat(b); return; }
      const look = f.profile.look, list = candidates().filter(c => look === 'anyone' || (look === 'women' && c.pro === 'she') || (look === 'men' && c.pro === 'he') || (look === 'nb' && c.pro === 'they') || true);
      b.innerHTML = '<p class="dg-muted small">' + DG.t('New faces every in-game day.', 'Jeden Spieltag neue Gesichter.') + '</p>' + (list.length ? list.map(c => {
        const o = occ(c.occ), p = pers(c.pers);
        return '<div class="dg-card dg-match"><div class="dg-mface">' + c.face + '</div><div class="dg-uinfo"><b>' + DG.esc(c.name) + ' <small>(' + proLbl(c.pro) + ')</small></b><small>' + p[1] + ' ' + DG.L([p[2], p[3]]) + ' · ' + o.icon + ' ' + DG.L(o.n) + '</small><small>' + c.ints.map(i => intr(i)[1] + ' ' + DG.L([intr(i)[2], intr(i)[3]])).join(' · ') + '</small><small class="gold">✦ ' + DG.L(o.d) + '</small></div><div class="dg-col">' + ui.btn('💬', 'data-act="like" data-arg="' + c.id + '"') + ui.btn('✕', 'data-act="skip" data-arg="' + c.id + '"', 'sec') + '</div></div>';
      }).join('') : ui.empty('🌙', DG.t('No one new today. Come back tomorrow!', 'Heute niemand Neues. Komm morgen wieder!')));
    }
    function startChat(id) { const c = F().candidates.find(x => x.id === id); if (!c) return; chat = { c, step: 0, score: 0, log: [[0, DG.L(rnd(D.CHAT_OPEN[c.pers] || D.CHAT_OPEN.warm))]] }; DG.audio.play('heart'); amora(); }
    function renderChat(b) {
      const c = chat.c, opts = chat.opts || (chat.opts = D.CHAT_REPLIES.slice().sort(() => Math.random() - 0.5).slice(0, 3));
      b.innerHTML = '<div class="dg-chat"><div class="dg-chhead">' + c.face + ' <b>' + DG.esc(c.name) + '</b></div>' + chat.log.map(([me, t]) => '<div class="dg-msg ' + (me ? 'me' : '') + '">' + DG.esc(t) + '</div>').join('') + '</div>' +
        (chat.step < 3 ? '<div class="dg-replies">' + opts.map((o, i) => '<button data-act="reply" data-arg="' + i + '">' + DG.esc(DG.L(o[0]).replace('{interest}', DG.L([intr(c.ints[0])[2], intr(c.ints[0])[3]]))) + '</button>').join('') + '</div>' : '');
    }
    function chatReply(i) {
      const o = chat.opts[i]; if (!o) return; const c = chat.c;
      chat.log.push([1, DG.L(o[0]).replace('{interest}', DG.L([intr(c.ints[0])[2], intr(c.ints[0])[3]]))]); chat.score += o[1]; chat.step++; chat.opts = null;
      const answers = [['Haha, I like that!', 'Haha, das gefällt mir!'], ['You are funny 😄', 'Du bist lustig 😄'], ['Tell me more sometime?', 'Erzählst du mir irgendwann mehr?'], ['Same here!', 'Geht mir genauso!']];
      chat.log.push([0, DG.L(rnd(answers))]); DG.audio.play('tap');
      if (chat.step >= 3) {
        const ok = chat.score >= 4 || Math.random() < 0.5;
        if (ok) {
          const f = F(); f.partner = { name: c.name, pro: c.pro, pers: c.pers, ints: c.ints, occ: c.occ, face: c.face, lvl: 1, bond: 0, since: Date.now() };
          f.candidates = []; A.st(DG.S, 'matches'); DG.audio.play('fanfare'); DG.fx.burst(document.getElementById('screen-amora'), '💖', 14);
          chat.log.push([0, DG.t("It's a match! 💖 Let's go on a date?", 'Es ist ein Match! 💖 Gehen wir auf ein Date?')]);
          setTimeout(() => { chat = null; DG.go('family'); }, 1600);
        } else {
          chat.log.push([0, DG.t('It was nice chatting! Maybe we are better as friends 🙂', 'War schön zu schreiben! Vielleicht eher als Freunde 🙂')]);
          F().candidates = F().candidates.filter(x => x.id !== c.id); setTimeout(() => { chat = null; amora(); }, 1800);
        }
      }
      amora();
    }
    function soloPath() { const f = F(); f.solo = true; f.profile = { look: 'solo' }; A.st(DG.S, 'solo'); ui.toast('🧑‍🍳 ' + DG.t('Solo Path chosen – mentor an apprentice in Family.', 'Solo-Weg gewählt – betreue einen Azubi in Family.'), 'good'); DG.go('family'); }

    // ---------------- Family ----------------
    function family() {
      scrF = scrF || ui.screen('family', { icon: '🏡', title: 'Family', cls: 'dg-family' });
      const b = scrF.querySelector('.dg-body'), S = DG.S, f = F(), sc = scale();
      if (!b._bound) { b._bound = 1; ui.bind(b, acts); }
      let h = '<div class="dg-sumrow"><span>😊 ' + DG.t('Happiness', 'Glück') + ' ' + Math.round(f.happy) + '%</span>' + ui.bar(f.happy / 100, f.happy >= 60 ? 'gold' : '') + '</div>';
      h += '<div class="dg-setrow"><span>🗓️ ' + DG.t('Day plan', 'Tagesplan') + '</span><span class="dg-seg">' + [['work', DG.t('Work', 'Arbeit')], ['balanced', DG.t('Balanced', 'Ausgewogen')], ['family', 'Family']].map(p => '<button class="' + (f.plan === p[0] ? 'on' : '') + '" data-act="plan" data-arg="' + p[0] + '">' + p[1] + '</button>').join('') + '</span></div>';
      if (f.partner) {
        const p = f.partner, o = occ(p.occ), nextLvl = p.lvl * 30;
        h += '<div class="dg-card dg-partner"><div class="dg-mface">' + p.face + '</div><div class="dg-uinfo"><b>' + DG.esc(p.name) + ' ' + (f.married ? '💍' : '💞') + ' <small>(' + proLbl(p.pro) + ')</small></b><small>Bond Lv ' + p.lvl + ' · ' + o.icon + ' ' + DG.L(o.n) + ' · ✦ ' + DG.L(o.d) + '</small>' + ui.bar(p.bond / nextLvl, 'gold') + '</div></div>';
        h += '<h4>' + DG.t('Dates & time together', 'Dates & gemeinsame Zeit') + '</h4><div class="dg-grid3">' + D.DATES.map(d => { const c = Math.round(d.cost * sc); const like = d.likes.some(l => p.ints.includes(l)); return '<button class="dg-tile" data-act="date" data-arg="' + d.id + '" ' + (DG.W.cash() >= c ? '' : 'disabled') + '>' + d.icon + '<b>' + DG.esc(DG.L(d.n)) + (like ? ' 💗' : '') + '</b><small>' + (c ? DG.fmt(c) + ' €' : DG.t('free', 'gratis')) + '</small></button>'; }).join('') + '</div>';
        if (!f.married) {
          h += '<div class="dg-card">' + (p.lvl >= 5 ? '<b>💍 ' + DG.t('Ready to propose?', 'Bereit für den Antrag?') + '</b><div class="dg-row wrap">' + D.RINGS.map(r => ui.btn(r.icon + ' ' + DG.L(r.n) + ' · ' + DG.fmt(r.cost * dayIncome()) + ' €', 'data-act="propose" data-arg="' + r.id + '" ' + (DG.W.cash() >= r.cost * dayIncome() ? '' : 'disabled'), 'sec')).join('') + '</div>' : '<small class="dg-muted">💍 ' + DG.t('Proposal unlocks at Bond level 5.', 'Antrag ab Bond Level 5.') + '</small>') + '</div>';
        }
      } else if (!f.solo) h += ui.card('<p>💘 ' + DG.t('Meet someone special in Amora – or choose the Solo Path.', 'Lern in Amora jemanden kennen – oder wähle den Solo-Weg.') + '</p>' + ui.btn('💘 Amora', 'data-act="amora"'));
      // Kids / apprentices
      const kids = f.kids || [], apps = f.apprentices || [];
      if (f.married || f.solo || kids.length) {
        h += '<h4>' + (f.solo ? DG.t('Apprentices', 'Azubis') : DG.t('Children', 'Kinder')) + '</h4>';
        h += kids.concat(apps).map(k => {
          const stg = stage(k.age || 0);
          return '<div class="dg-card dg-kid"><div class="dg-mface">' + stg[2] + '</div><div class="dg-uinfo"><b>' + DG.esc(k.name) + ' <small>' + (k.app ? DG.t('Apprentice', 'Azubi') : DG.L([stg[3], stg[4]])) + ' · ' + Math.floor(k.age || 0) + ' ' + DG.t('yrs', 'J.') + '</small></b><small>' + (k.tal ? Object.entries(k.tal).filter(x => x[1] > 0).map(([t, v]) => { const T = D.TALENTS.find(x => x.id === t); return T ? T.icon + ' ' + Math.round(v) : ''; }).join(' ') : '') + '</small></div><div class="dg-col">' +
            ((k.age || 0) >= 3 || k.app ? '<button class="dg-mini" data-act="act" data-arg="' + k.id + '">🎒</button>' : '<button class="dg-mini" data-act="care" data-arg="' + k.id + '">🍼</button>') + ((k.age || 0) >= 12 || k.app ? '<button class="dg-mini ' + (f.heir === k.id ? 'on' : '') + '" data-act="heir" data-arg="' + k.id + '">👑</button>' : '') + '</div></div>';
        }).join('');
        if (kids.length + apps.length < 3) h += '<div class="dg-row wrap">' + (f.married ? ui.btn('👶 ' + DG.t('Welcome a baby', 'Ein Baby bekommen'), 'data-act="kid" data-arg="birth"', 'sec') + ui.btn('🤝 ' + DG.t('Adopt', 'Adoptieren'), 'data-act="kid" data-arg="adopt"', 'sec') : '') + ui.btn('🧑‍🍳 ' + DG.t('Take an apprentice', 'Azubi aufnehmen'), 'data-act="appr"', 'sec') + '</div>';
      }
      // Legacy
      const C10 = DG.S.prog.done[10];
      if (f.heir) h += '<div class="dg-card gold"><b>👑 ' + DG.t('Heir', 'Erbe') + ': ' + DG.esc((kids.concat(apps).find(k => k.id === f.heir) || {}).name || '') + '</b>' + (C10 ? '<p>' + DG.t('The campaign is complete. Hand over the apron and start a New Generation – with Legacy bonuses.', 'Die Kampagne ist geschafft. Übergib die Schürze und starte eine Neue Generation – mit Legacy-Boni.') + '</p>' + ui.btn('🏛️ ' + DG.t('Legacy handover', 'Legacy-Übergabe'), 'data-act="legacy"') : '<small class="dg-muted">' + DG.t('Finish Chapter 10 to hand over the business.', 'Schließe Kapitel 10 ab, um das Geschäft zu übergeben.') + '</small>') + '</div>';
      if ((f.photos || []).length) h += '<h4>📸 ' + DG.t('Album', 'Album') + '</h4><div class="dg-cxg">' + f.photos.slice(-12).map(p => '<span class="dg-cx" title="' + DG.esc(DG.L(p.t)) + '">' + p.icon + '</span>').join('') + '</div>';
      b.innerHTML = h;
    }
    function stage(age) { let s = D.STAGES[0]; D.STAGES.forEach(x => { if (age >= x[0]) s = x; }); return s; }
    function addBond(n) { const p = F().partner; if (!p) return; p.bond += n * (1 + (DG.E.bondGain || 0)); while (p.bond >= p.lvl * 30 && p.lvl < 10) { p.bond -= p.lvl * 30; p.lvl++; ui.toast('💞 Bond Lv ' + p.lvl + '!', 'gold'); DG.audio.play('levelup'); } }
    function photo(icon, t) { const f = F(); (f.photos = f.photos || []).push({ icon, t, at: Date.now() }); if (f.photos.length > 60) f.photos.shift(); }
    const NAMES_KID = ['Deniz', 'Mila', 'Can', 'Lea', 'Emir', 'Ida', 'Yusuf', 'Ella', 'Nova', 'Kaan', 'Aylin', 'Finn', 'Zeynep', 'Leo', 'Ronja', 'Elif'];
    const acts = {
      amora: () => DG.go('amora'),
      plan: (p) => { F().plan = p; family(); },
      date: (id) => {
        const d = D.DATES.find(x => x.id === id), f = F(), p = f.partner; if (!d || !p) return;
        const c = Math.round(d.cost * scale()); if (c && !DG.pay(c, 'family')) { DG.audio.play('error'); return; }
        const like = d.likes.some(l => p.ints.includes(l));
        addBond(d.bond * (like ? 1.5 : 1)); f.happy = Math.min(100, f.happy + 6); A.st(DG.S, 'dates'); A.st(DG.S, 'familyActs');
        photo(d.icon, d.n); DG.audio.play('heart'); DG.fx.burst(document.getElementById('screen-family'), like ? '💗' : '✨', 10);
        ui.toast(d.icon + ' ' + DG.L(d.n) + (like ? ' – ' + DG.t('loved it!', 'war begeistert!') : ''), 'good'); family(); DG.save();
      },
      propose: (rid) => {
        const r = D.RINGS.find(x => x.id === rid), f = F(); if (!r || !f.partner) return;
        if (!DG.pay(r.cost * dayIncome(), 'family')) { DG.audio.play('error'); return; }
        f.ring = rid; DG.audio.play('heart');
        ui.modal({ icon: '💍', title: DG.t('Will you marry me?', 'Willst du mich heiraten?'), html: '<p class="dg-big">' + f.partner.face + ' 💖</p><p>' + DG.esc(f.partner.name) + ': „' + DG.t('Yes! A thousand times yes!', 'Ja! Tausendmal ja!') + '“</p><p>' + DG.t('Choose a venue:', 'Wähle eine Location:') + '</p>', actions: D.VENUES.map(v => ({ t: v.icon + ' ' + DG.L(v.n) + ' · ' + DG.fmt(v.cost * dayIncome()) + ' €', fn: () => wedding(v) })).concat([{ t: DG.t('Simple ceremony (free)', 'Kleine Feier (gratis)'), primary: true, fn: () => wedding(null) }]) });
      },
      kid: (how) => {
        const f = F(); if (!f.married) return;
        const k = { id: 'k' + Date.now(), name: NAMES_KID[(Math.random() * NAMES_KID.length) | 0], age: how === 'adopt' ? 2 + Math.floor(Math.random() * 6) : 0, how, tal: {}, born: gameDay };
        f.kids.push(k); f.happy = Math.min(100, f.happy + 15); A.st(DG.S, 'kids'); photo(how === 'adopt' ? '🤝' : '👶', ['Welcome, ' + k.name + '!', 'Willkommen, ' + k.name + '!']);
        DG.audio.play('fanfare'); DG.fx.confetti(60);
        ui.modal({ icon: how === 'adopt' ? '🤝' : '👶', title: DG.t('Welcome, ', 'Willkommen, ') + k.name + '!', html: '<p>' + DG.t('Your family just got bigger.', 'Deine Familie ist gewachsen.') + '</p><small class="dg-muted">' + DG.t('Kids age one year every in-game day.', 'Kinder werden pro Spieltag ein Jahr älter.') + '</small>' });
        family(); DG.save();
      },
      appr: () => { const f = F(); f.apprentices = f.apprentices || []; const k = { id: 'a' + Date.now(), name: NAMES_KID[(Math.random() * NAMES_KID.length) | 0], age: 17, app: true, tal: { cooking: 5 } }; f.apprentices.push(k); A.st(DG.S, 'kids'); DG.audio.play('upgrade'); ui.toast('🧑‍🍳 ' + k.name + ' ' + DG.t('starts as apprentice!', 'startet als Azubi!'), 'good'); family(); DG.save(); },
      care: (id) => { const f = F(), k = f.kids.find(x => x.id === id); if (!k) return; f.happy = Math.min(100, f.happy + 4); A.st(DG.S, 'familyActs'); DG.audio.play('heart'); DG.fx.burst(document.getElementById('screen-family'), '💛', 6); family(); },
      act: (id) => {
        const f = F(), k = (f.kids || []).concat(f.apprentices || []).find(x => x.id === id); if (!k) return;
        ui.modal({ title: DG.t('Activity for ', 'Aktivität für ') + k.name, html: '<p class="dg-muted">' + DG.t('Grows a talent – any talent is great!', 'Fördert ein Talent – jedes Talent ist super!') + '</p>', actions: D.ACTIVITIES.map(a => ({ t: a.icon + ' ' + DG.L(a.n) + ' · ' + DG.fmt(a.cost * scale()) + ' €', fn: () => { if (!DG.pay(a.cost * scale(), 'family')) { DG.audio.play('error'); return false; } k.tal = k.tal || {}; k.tal[a.t] = (k.tal[a.t] || 0) + 10 * (1 + (DG.E.talentGrowth || 0)); f.happy = Math.min(100, f.happy + 3); A.st(DG.S, 'familyActs'); DG.audio.play('levelup'); family(); } })).concat([{ t: DG.t('Close', 'Schließen') }]) });
      },
      heir: (id) => { F().heir = id; DG.audio.play('bell'); ui.toast('👑 ' + DG.t('Heir chosen', 'Erbe bestimmt'), 'gold'); family(); DG.save(); },
      legacy: () => legacyHandover(),
    };
    function wedding(v) {
      const f = F(); if (v && !DG.pay(v.cost * dayIncome(), 'family')) { DG.audio.play('error'); return false; }
      f.married = true; f.venue = v ? v.id : 'simple'; f.honeymoonUntil = Date.now() + 20 * 60000; addBond(30); f.happy = Math.min(100, f.happy + 20);
      A.st(DG.S, 'weddings'); photo('💒', ['Our wedding', 'Unsere Hochzeit']); DG.audio.play('fanfare'); DG.fx.confetti(140);
      const ov = ui.el('<div class="dg-cere wed"><div class="dg-cere-in"><div class="dg-cere-star">💒</div><h2>' + DG.t('Just married!', 'Frisch verheiratet!') + '</h2><p>' + DG.esc(f.partner.name) + ' & ' + DG.t('you', 'du') + '</p><small>🌴 ' + DG.t('Honeymoon: +20% idle income for 20 min', 'Flitterwochen: +20% Idle-Einnahmen für 20 Min.') + '</small></div></div>');
      document.getElementById('phone').appendChild(ov); ov.addEventListener('click', () => ov.remove()); setTimeout(() => ov.remove(), 4500);
      family(); DG.save();
    }
    function legacyHandover() {
      const S = DG.S, f = F(); if (!f.heir || !S.prog.done[10]) return;
      const heir = (f.kids || []).concat(f.apprentices || []).find(k => k.id === f.heir) || { name: '?' , tal: {} };
      const top = Object.entries(heir.tal || {}).sort((a, b) => b[1] - a[1])[0];
      const perk = top ? ({ cooking: 'quality', business: 'price.all', creative: 'repGain', tech: 'auto', social: 'tip', sport: 'speed.all' })[top[0]] || 'price.all' : 'price.all';
      ui.confirm('🏛️ ' + DG.t('Legacy handover', 'Legacy-Übergabe'), '<p>' + DG.esc(heir.name) + DG.t(' takes over. A New Generation starts at Chapter 1 with: ', ' übernimmt. Eine Neue Generation startet in Kapitel 1 mit: ') + '</p><ul class="dg-list"><li>⭐ ' + DG.t('All Stars, tree, trophies, codex', 'Alle Stars, Baum, Trophäen, Codex') + '</li><li>🏛️ Legacy: ' + perk + ' +10%</li><li>👪 ' + DG.t('Your family album', 'Dein Familienalbum') + '</li></ul>', DG.t('Hand over', 'Übergeben'), () => {
        const gain = A.rebirthPreview(S);
        A.rebirth(S, DG.W, DG.E, Date.now());
        S.prestige.legacy[perk] = (S.prestige.legacy[perk] || 0) + 0.10;
        S.profile.gen = (S.profile.gen | 0) + 1;
        const keepPhotos = f.photos || [];
        S.family = A.newState(Date.now()).family; S.family.photos = keepPhotos; S.family.happy = 60;
        S.prog.ch = 1; S.prog.done = {}; S.prog.bosses = {}; ['maxTier', 'maxStaff', 'maxLocs', 'maxMgrs'].forEach(k => { S.stats[k] = 0; }); A.st(S, 'generations');
        DG.syncLegacyRebirth(); DG.E = X.effects(S);
        DG.audio.play('fanfare'); DG.fx.confetti(160);
        credits(heir.name, gain);
        DG.save();
      });
    }
    function credits(name, gain) {
      const ov = ui.el('<div class="dg-cere credits"><div class="dg-roll"><h2>DönerGame</h2><p>' + DG.t('Generation ', 'Generation ') + DG.S.profile.gen + '</p><p>' + DG.esc(name) + DG.t(' ties on the apron.', ' bindet sich die Schürze um.') + '</p><p>⭐ +' + gain + '</p><p>' + DG.t('Thank you for playing.', 'Danke fürs Spielen.') + '</p><p>Made by <b>Ömer</b></p></div></div>');
      document.getElementById('phone').appendChild(ov); ov.addEventListener('click', () => ov.remove()); setTimeout(() => ov.remove(), 9000);
    }
    DG.family = { legacyHandover, wedding, stage };

    // Day ticks: aging, happiness drift, events
    let lastDay = null;
    DG.on('day', () => {
      const S = DG.S, f = F(); if (!S) return;
      (f.kids || []).forEach(k => { const before = stage(k.age)[1]; k.age = (k.age || 0) + 1; const after = stage(k.age)[1]; if (before !== after) { ui.toast('🎂 ' + k.name + ': ' + DG.L([stage(k.age)[3], stage(k.age)[4]]), 'gold'); photo(stage(k.age)[2], [k.name + ' grew up', k.name + ' ist gewachsen']); } });
      const target = f.plan === 'family' ? 80 : f.plan === 'work' ? 45 : 65;
      f.happy += (target - f.happy) * 0.2;
      if (f.partner && Math.random() < 0.6) familyEvent();
    });
    function familyEvent() {
      const f = F(), pool = D.FAMILY_EVENTS.filter(e => e.need === 'partner' ? !!f.partner : e.need === 'kid' ? (f.kids || []).length > 0 : e.need === 'married' ? f.married : true);
      if (!pool.length) return; const e = rnd(pool);
      if (document.querySelector('.dg-mov') || DG.current === 'shop' && DG.live && DG.live.game) return;
      ui.modal({ icon: e.icon, title: 'Family', html: '<p>' + DG.esc(DG.L(e.t)) + '</p>', actions: e.ch.map(c => ({ t: DG.L(c.l), primary: true, fn: () => { const fx = c.fx || {}; if (fx.bond) addBond(fx.bond); if (fx.happy) f.happy = Math.min(100, f.happy + fx.happy); if (fx.photo) photo(e.icon, e.t); if (fx.cash) DG.W.add(fx.cash * (DG.m ? DG.m.idlePerSec * 60 : 10), 'family'); A.st(DG.S, 'familyEvents'); DG.audio.play('heart'); } })) });
    }
    // Plan affects income a little (work +5%, family −3% but happier)
    DG.on('tick', () => { const S = DG.S; if (!S) return; const f = S.family; S._buffMult = f.plan === 'work' ? 1.05 : f.plan === 'family' ? 0.97 : 1; S._buffUntil = Date.now() + 5000; });
  });
