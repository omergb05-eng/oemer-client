  // ===================================================================================
  // ============ CLASH OF DÖNER (Beta) – Echtzeit-Arena-Kartenspiel ============
  // ===================================================================================
  // Eigene Figuren & Namen (kein Clash-Royale-Material). Spieler ist immer BLAU (unten), Gegner ROT (oben).
  const CD_W=18, CD_H=32, CD_RIVER=16, CD_BRIDGES=[3.5,14.5];
  // Karten-Level 1–9 · zum Verbessern braucht man Kopien + Gold
  const CD_RAR={c:{n:'Gewöhnlich',col:'#9aa7b8',w:70,up:[2,4,10,20,50,100,200,400]}, r:{n:'Selten',col:'#ff9f1c',w:24,up:[2,4,8,15,30,60,100,150]}, e:{n:'Episch',col:'#b14dff',w:5,up:[1,2,4,8,15,25,40,60]}, l:{n:'Legendär',col:'#5ad1ff',w:1,up:[1,1,2,3,5,8,12,20]}};
  const CD_GOLD=[5,20,50,150,400,1000,2000,4000];
  const CD_MAXLVL=9;
  // t: unit | bld | spell · tg: ground | air | both | bld · fl: fliegt
  const CD_CARDS=[
    {id:'skel',  n:'Knochenbande',   ico:'💀', e:1, rar:'c', t:'unit', cnt:3, hp:85,  dmg:80,  hs:1.0, rng:0.5, sp:1.7, tg:'ground', sz:0.32, desc:'Drei flinke Knochen-Kumpels mit Mini-Messern. Billig, schnell, perfekt zum Ablenken.'},
    {id:'arch',  n:'Soßenschützen',  ico:'🫙', e:3, rar:'c', t:'unit', cnt:2, hp:270, dmg:90,  hs:0.9, rng:5,   sp:1.15,tg:'both',   sz:0.4,  proj:'sauce', desc:'Zwei Schützinnen mit Soßen-Armbrust. Treffen Boden- und Luftziele aus der Ferne.'},
    {id:'knight',n:'Spießritter',    ico:'🛡️', e:3, rar:'c', t:'unit', cnt:1, hp:1450,dmg:165, hs:1.2, rng:0.8, sp:1.1, tg:'ground', sz:0.55, desc:'Robuster Ritter mit Döner-Spieß und Schild. Hält viel aus, teilt solide aus.'},
    {id:'fly',   n:'Falafel-Flieger',ico:'🧆', e:2, rar:'c', t:'unit', cnt:3, hp:95,  dmg:80,  hs:1.1, rng:0.5, sp:1.8, tg:'both',   sz:0.32, fl:1, desc:'Drei knusprige, fliegende Falafel. Schnell, fliegen über den Fluss, greifen alles an.'},
    {id:'giant', n:'Grillriese',     ico:'🍖', e:5, rar:'r', t:'unit', cnt:1, hp:3400,dmg:215, hs:1.5, rng:0.9, sp:0.8, tg:'bld',    sz:0.9,  desc:'Riesiger Grillmeister. Greift NUR Gebäude & Türme an – der perfekte Tank.'},
    {id:'cannon',n:'Grill-Kanone',   ico:'🔥', e:3, rar:'c', t:'bld',  cnt:1, hp:760, dmg:130, hs:0.9, rng:5.5, sp:0,   tg:'ground', sz:0.8, life:30, proj:'ball', desc:'Verteidigungs-Gebäude. Schießt glühende Kohle auf Bodentruppen. Hält 30 Sekunden.'},
    {id:'fireball',n:'Chili-Feuerball',ico:'🌶️', e:4, rar:'r', t:'spell', dmg:580, rad:2.5, kb:1, desc:'Eine glühende Riesen-Chili! Großer Flächenschaden, wirft kleine Truppen zurück.'},
    {id:'arrows',n:'Spieß-Regen',    ico:'🍢', e:3, rar:'c', t:'spell', dmg:250, rad:4,  waves:3, desc:'Ein Hagel aus Grillspießen über einer großen Fläche. Ideal gegen Gruppen.'},
    {id:'zap',   n:'Blitz-Soße',     ico:'⚡', e:2, rar:'c', t:'spell', dmg:170, rad:2.5, stun:0.6, desc:'Scharfe Soße mit Stromschlag: kleiner Schaden und alle sind kurz betäubt.'},
    {id:'mage',  n:'Zwiebel-Magier', ico:'🧅', e:5, rar:'r', t:'unit', cnt:1, hp:620, dmg:235, hs:1.4, rng:5.5, sp:1.1, tg:'both', sz:0.45, splash:1.3, proj:'onion', desc:'Wirft brennende Zwiebelringe mit Flächenschaden – gegen Boden & Luft.'},
    {id:'golem', n:'Spießgolem',     ico:'🗿', e:7, rar:'e', t:'unit', cnt:1, hp:3100,dmg:680, hs:1.8, rng:1.0, sp:0.75,tg:'ground', sz:0.85, desc:'Ein lebender Dönerspieß aus Stein und Fleisch. Langsam, aber jeder Schlag ist brutal.'},
    {id:'mega',  n:'Mega Night',     ico:'🌙', e:7, rar:'l', t:'unit', cnt:1, hp:3300,dmg:230, hs:1.7, rng:1.1, sp:1.0, tg:'ground', sz:0.75, splash:1.4, dep:{dmg:220, rad:2.6, slow:2.5}, desc:'Der Ritter der Nacht in Blau. Beim Landen trifft eine Mondwelle alle Gegner und macht sie langsam. Schwingt seinen Sternenkolben mit Flächenschaden.'}
  ];
  // Kurzname + eigener Kartenhintergrund, damit jede Karte sofort erkennbar ist
  const CD_LOOK={skel:{sn:'Knochen',bg:['#a58bd9','#3a2a63']}, arch:{sn:'Schützen',bg:['#ff9ec0','#b3264f']}, knight:{sn:'Ritter',bg:['#9fd6ff','#2a5fb0']}, fly:{sn:'Falafel',bg:['#ffe08a','#e0761a']},
    giant:{sn:'Grillriese',bg:['#b8ef94','#3f8f3a']}, cannon:{sn:'Kanone',bg:['#e8c79a','#7a4a2a']}, fireball:{sn:'Feuerball',bg:['#ffb36b','#b3200f']}, arrows:{sn:'Spieß-Regen',bg:['#9ff0e2','#1f7f7a']},
    zap:{sn:'Blitz',bg:['#7fa6ff','#101f6a']}, mage:{sn:'Magier',bg:['#d9a6ff','#5a1fb0']}, golem:{sn:'Golem',bg:['#f0c98a','#8a4a1f']}, mega:{sn:'Mega Night',bg:['#5a7bff','#0a1238']}};
  const cdCard=id=>CD_CARDS.find(c=>c.id===id);
  const CD_ARENAS=[
    {tr:0,    n:'Dönerbude',        th:'green',  unlock:['skel','arch','knight','fly','giant','cannon','fireball','arrows'], boxes:['holz','silber','gold']},
    {tr:300,  n:'Grillplatz',       th:'autumn', unlock:['zap','mage'], boxes:['holz','silber','gold']},
    {tr:600,  n:'Kebab-Palast',     th:'desert', unlock:['golem'], boxes:['holz','silber','gold','magie']},
    {tr:1000, n:'Mega-Night-Arena', th:'night',  unlock:['mega'], boxes:['holz','silber','gold','magie','mega']},
    {tr:1600, n:'Galaxy-Arena',     th:'galaxy', unlock:[], boxes:['holz','silber','gold','magie','mega']}
  ];
  const cdArenaIdx=tr=>{ let i=0; CD_ARENAS.forEach((a,k)=>{ if(tr>=a.tr) i=k; }); return i; };
  const cdUnlocked=tr=>{ const L=[]; CD_ARENAS.forEach((a,k)=>{ if(k<=cdArenaIdx(tr)) L.push(...a.unlock); }); return L; };
  // Döner-Boxen
  const CD_BOX={
    holz:  {n:'Holz-Döner-Box',  ico:'📦', min:15,  cards:18,  gold:[20,40],    gems:[0,2],  c:['#b98a52','#6b4423']},
    silber:{n:'Silber-Dürüm-Box',ico:'🥈', min:60,  cards:35,  gold:[50,90],    gems:[0,4],  c:['#dfe5ec','#7d8896']},
    gold:  {n:'Gold-Teller-Box', ico:'🥇', min:180, cards:90,  gold:[150,260],  gems:[2,8],  c:['#ffe066','#c99a12']},
    magie: {n:'Magische Yufka-Box',ico:'🔮',min:480, cards:220, gold:[400,700],  gems:[6,15], c:['#d6a6ff','#7b2cff'], epic:2},
    mega:  {n:'Mega-Night-Box',  ico:'🌙', min:720, cards:500, gold:[1200,2000],gems:[15,30],c:['#7ad7ff','#1d2b5a'], epic:6, leg:1},
    krone: {n:'Kronen-Box',      ico:'👑', min:0,   cards:60,  gold:[120,200],  gems:[4,10], c:['#ffd60a','#ff9f0a']}
  };
  const CD_BOX_CYCLE=['holz','silber','holz','gold','silber','holz','silber','magie','holz','gold','silber','holz','silber','gold','holz','silber','mega','holz','silber','gold'];
  const CD_ROAD=[{tr:100,r:{gold:200}},{tr:200,r:{box:'silber'}},{tr:300,r:{gems:40},arena:1},{tr:400,r:{gold:500}},{tr:500,r:{box:'gold'}},{tr:600,r:{gems:60},arena:2},{tr:750,r:{box:'magie'}},{tr:900,r:{gold:1500}},{tr:1000,r:{card:'mega',n:1},arena:3},{tr:1200,r:{box:'mega'}},{tr:1400,r:{gems:150}},{tr:1600,r:{gold:5000},arena:4}];
  const CD_BOTS=['Kebab-Kai','Bot Bülent','Grill-Gabi','Dürüm-Dennis','Sucuk-Selin','Ayran-Ali','Lahmacun-Lara','Falafel-Fynn','Yufka-Yusuf','Soßen-Sami','Zwiebel-Zoe','Chili-Can'];
  const cdLvlMul=lvl=>Math.pow(1.1, Math.max(0,lvl-1));

  // ---------- Kampf-Simulation (feste 30 Ticks/s, unabhängig vom Bild) ----------
  // Koordinaten: x 0..18 (links→rechts), z 0..32 (oben = Gegner, unten = du). Fluss bei z=16.
  function cdShuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
  function cdBattleNew(o){
    const B={t:0, dur:180, otDur:60, phase:'play', ents:[], projs:[], spells:[], crowns:[0,0], elix:[5,5], hand:[[],[]], queue:[[],[]], winner:null, ev:[], nid:1, lvl:[o.pLvl||{}, o.eLvl||{}], tl:[o.pTower||1, o.eTower||1], ai:{skill:o.skill==null?0.4:o.skill, t:1.5, nextPlay:0, plan:null}, stats:[{played:0,dmg:0},{played:0,dmg:0}], acc:0};
    [o.pDeck, o.eDeck].forEach((d,tm)=>{ const s=cdShuffle(d); B.hand[tm]=s.slice(0,4); B.queue[tm]=s.slice(4); });
    // Türme: 2 Prinzessinnen-Türme + 1 König pro Seite
    const T=(tm, tw, x, z)=>{ const m=cdLvlMul(B.tl[tm]); const k=tw==='k'; const e={id:B.nid++, kind:'tower', tw, team:tm, x, z, r:k?2.0:1.5, hp:Math.round((k?2400:1400)*m), dmg:Math.round(50*m), hs:k?1.0:0.8, rng:k?7:7.5, tg:'both', active:!k, cd:0.5, side:x<9?'l':x>9?'r':'c'}; e.max=e.hp; B.ents.push(e); return e; };
    T(0,'p',3.5,25.5); T(0,'p',14.5,25.5); T(0,'k',9,29); T(1,'p',3.5,6.5); T(1,'p',14.5,6.5); T(1,'k',9,3);
    return B; }
  const cdSide=z=>z>CD_RIVER?0:1;   // 0 = unten (blau), 1 = oben (rot)
  const cdD=(a,b)=>Math.hypot(a.x-b.x, a.z-b.z);
  function cdCanPlace(B, tm, card, x, z){ if(!(x>=0.5 && x<=CD_W-0.5 && z>=0.5 && z<=CD_H-0.5)) return false; if(card.t==='spell') return true;
    const own=tm===0?z>=CD_RIVER+1:z<=CD_RIVER-1; let ok=own;
    if(!ok){ // „Tasche“: ist der gegnerische Prinzessinnen-Turm auf der Seite weg, darf man dort weiter vorne setzen
      const et=B.ents.filter(e=>e.kind==='tower' && e.tw==='p' && e.team!==tm && (x<9?e.side==='l':e.side==='r')); const gone=!et.length;
      if(gone) ok = tm===0 ? z>=9 : z<=23; }
    if(!ok) return false; if(Math.abs(z-CD_RIVER)<1.05) return false;
    return !B.ents.some(e=>(e.kind==='tower'||e.kind==='bld') && Math.hypot(e.x-x,e.z-z)<e.r+0.35); }
  function cdPlay(B, tm, hi, x, z){ if(B.phase==='end') return false; const id=B.hand[tm][hi], card=cdCard(id); if(!card) return false; if(B.elix[tm]<card.e-1e-6) return false; if(!cdCanPlace(B, tm, card, x, z)) return false;
    B.elix[tm]-=card.e; B.queue[tm].push(id); B.hand[tm][hi]=B.queue[tm].shift(); B.stats[tm].played++;
    const lvl=(B.lvl[tm][id]||1), m=cdLvlMul(lvl);
    if(card.t==='spell'){ const k=B.ents.find(e=>e.kind==='tower' && e.tw==='k' && e.team===tm) || {x:9, z:tm?3:29}; const dist=Math.hypot(x-k.x, z-k.z);
      B.spells.push({id:B.nid++, card:id, team:tm, x, z, sx:k.x, sz:k.z, t:0, travel:id==='zap'?0.05:id==='arrows'?0.55:Math.max(0.35,dist/11), m, waves:card.waves||1, done:0}); B.ev.push({t:'cast', card:id, team:tm, x, z}); return true; }
    const n=card.cnt||1; for(let i=0;i<n;i++){ const a=n>1?i/n*Math.PI*2+0.6:0, r=n>1?0.55:0;
      const e={id:B.nid++, kind:card.t==='bld'?'bld':'unit', card:id, team:tm, x:Math.max(0.5,Math.min(CD_W-0.5,x+Math.cos(a)*r)), z:z+Math.sin(a)*r, r:card.sz, hp:Math.round(card.hp*m), dmg:Math.round(card.dmg*m), hs:card.hs, rng:card.rng, sp:card.sp, tg:card.tg, fl:!!card.fl, splash:card.splash||0, proj:card.proj||null,
        cd:0, tgt:null, retT:0, dep:1.0, stun:0, slow:0, ry:tm?0:Math.PI, walk:Math.random()*6, atkT:-9, lvl, life:card.life||0, m};
      e.max=e.hp; B.ents.push(e); }
    B.ev.push({t:'deploy', card:id, team:tm, x, z}); return true; }
  // Wer darf wen angreifen?
  function cdCanHit(a, b){ if(b.dead || a.team===b.team) return false; if(a.tg==='bld') return b.kind==='tower'||b.kind==='bld'; if(b.fl) return a.tg==='both'; return true; }
  function cdTowerTarget(B, u){ let best=null, bc=1e9; B.ents.forEach(e=>{ if(e.dead || e.team===u.team || e.kind!=='tower') return; const c=cdPathLen(u, e); if(c<bc){ bc=c; best=e; } }); return best; }
  function cdBridgeFor(u, tx){ let best=CD_BRIDGES[0], bc=1e9; CD_BRIDGES.forEach(bx=>{ const c=Math.abs(u.x-bx)+Math.abs(tx-bx); if(c<bc){ bc=c; best=bx; } }); return best; }
  function cdPathLen(u, t){ if(u.fl || cdSide(u.z)===cdSide(t.z) || Math.abs(u.z-CD_RIVER)<1.2) return Math.hypot(u.x-t.x, u.z-t.z); const bx=cdBridgeFor(u, t.x); return Math.hypot(u.x-bx, u.z-CD_RIVER)+Math.hypot(t.x-bx, t.z-CD_RIVER); }
  function cdWaypoint(u, t){ if(u.fl) return [t.x, t.z]; const R=CD_RIVER, nb=CD_BRIDGES.reduce((a,b)=>Math.abs(u.x-b)<Math.abs(u.x-a)?b:a);
    if(Math.abs(u.z-R)<1.25){ if(cdSide(u.z)===cdSide(t.z) && Math.abs(t.z-R)<1.25) return [t.x, t.z]; return [nb, t.z>u.z?R+1.6:R-1.6]; }
    if(cdSide(u.z)===cdSide(t.z)) return [t.x, t.z];
    const bx=cdBridgeFor(u, t.x), bank=u.z>R?R+1.3:R-1.3;
    if(Math.abs(u.x-bx)>0.3) return [bx, bank];
    return [bx, u.z>R?R-1.6:R+1.6]; }
  function cdDamage(B, src, tgt, dmg, x, z){ if(tgt.dead) return; const d=tgt.kind==='tower'&&src&&src.spell?Math.round(dmg*0.35):dmg; tgt.hp-=d; if(src && src.team!=null) B.stats[src.team].dmg+=d;
    if(tgt.kind==='tower' && tgt.tw==='k') tgt.active=true;
    B.ev.push({t:'hit', x:tgt.x, z:tgt.z, d, id:tgt.id, team:tgt.team, tower:tgt.kind==='tower'});
    if(tgt.hp<=0) cdKill(B, tgt); }
  function cdKill(B, e){ if(e.dead) return; e.dead=true; e.hp=0; B.ev.push({t:'die', id:e.id, x:e.x, z:e.z, kind:e.kind, card:e.card, team:e.team, tw:e.tw});
    if(e.kind==='tower'){ const other=1-e.team; if(e.tw==='k'){ B.crowns[other]=3; B.ents.forEach(x=>{ if(x.kind==='tower' && x.team===e.team && !x.dead){ x.dead=true; x.hp=0; B.ev.push({t:'die', id:x.id, x:x.x, z:x.z, kind:'tower', team:x.team, tw:x.tw}); } }); cdEnd(B, other); }
      else { B.crowns[other]++; const k=B.ents.find(x=>x.kind==='tower' && x.tw==='k' && x.team===e.team && !x.dead); if(k) k.active=true; if(B.phase==='ot') cdEnd(B, other); } } }
  function cdSplash(B, src, x, z, rad, dmg, opt){ opt=opt||{}; B.ents.forEach(e=>{ if(e.dead || e.team===src.team) return; if(opt.ground && e.fl) return; if(opt.noTower && e.kind==='tower') return; if(opt.tg && !cdCanHit({team:src.team, tg:opt.tg}, e)) return; const d=Math.hypot(e.x-x, e.z-z); if(d<=rad+e.r*0.6){ cdDamage(B, src, e, dmg, x, z);
      if(opt.kb && e.kind==='unit' && e.hp>0 && e.max<1600){ const k=(1-d/(rad+1))*0.9, dx=(e.x-x)/(d||1), dz=(e.z-z)/(d||1); e.x=Math.max(0.4,Math.min(CD_W-0.4,e.x+dx*k)); e.z+=dz*k; }
      if(opt.stun && e.kind!=='tower') e.stun=Math.max(e.stun||0, opt.stun); if(opt.slow && e.kind!=='tower') e.slow=Math.max(e.slow||0, opt.slow); } }); }
  function cdEnd(B, winner){ if(B.phase==='end') return; B.phase='end'; B.winner=winner; B.ev.push({t:'end', winner}); }
  function cdMinTowerFrac(B, tm){ let m=1; B.ents.forEach(e=>{ if(e.kind==='tower' && e.team===tm) m=Math.min(m, e.dead?0:e.hp/e.max); }); return m; }
  function cdTimeLeft(B){ return B.phase==='ot' ? Math.max(0, B.dur+B.otDur-B.t) : Math.max(0, B.dur-B.t); }
  function cdElixMul(B){ if(B.phase==='ot') return 3; return B.dur-B.t<=60 ? 2 : 1; }
  function cdStep(B, dt){
    if(B.phase==='end') return; B.t+=dt;
    if(B.phase==='play' && B.t>=B.dur){ if(B.crowns[0]===B.crowns[1]){ B.phase='ot'; B.ev.push({t:'ot'}); } else { cdEnd(B, B.crowns[0]>B.crowns[1]?0:1); return; } }
    if(B.phase==='ot' && B.t>=B.dur+B.otDur){ if(B.crowns[0]!==B.crowns[1]) cdEnd(B, B.crowns[0]>B.crowns[1]?0:1); else { const a=cdMinTowerFrac(B,0), b=cdMinTowerFrac(B,1); cdEnd(B, Math.abs(a-b)<0.005?-1:(a>b?0:1)); } return; }
    const mul=cdElixMul(B); for(let tm=0;tm<2;tm++) B.elix[tm]=Math.min(10, B.elix[tm]+dt/2.8*mul);
    cdAI(B, 1, dt);
    // Zauber
    B.spells.forEach(s=>{ s.t+=dt; const c=cdCard(s.card); if(s.t>=s.travel && s.done<s.waves){ const wv=c.id==='arrows'?Math.floor((s.t-s.travel)/0.22)+1:1; while(s.done<Math.min(s.waves,wv)){ s.done++;
        const dmg=Math.round(c.dmg*s.m/(c.waves||1)); cdSplash(B, {team:s.team, spell:1}, s.x, s.z, c.rad, dmg, {kb:c.kb, stun:c.stun}); B.ev.push({t:'boom', card:s.card, x:s.x, z:s.z, rad:c.rad, wave:s.done}); } } });
    B.spells=B.spells.filter(s=>s.done<s.waves || s.t<s.travel+0.4);
    // Einheiten, Gebäude & Türme
    const alive=B.ents.filter(e=>!e.dead);
    alive.forEach(u=>{
      if(u.kind!=='tower' && u.dep>0){ u.dep-=dt; if(u.dep<=0){ const c=cdCard(u.card); if(c && c.dep){ cdSplash(B, u, u.x, u.z, c.dep.rad, Math.round(c.dep.dmg*u.m), {noTower:1, slow:c.dep.slow, ground:1}); B.ev.push({t:'land', card:u.card, x:u.x, z:u.z, rad:c.dep.rad}); } } return; }
      if(u.stun>0){ u.stun-=dt; return; } const slow=u.slow>0?0.65:1; if(u.slow>0) u.slow-=dt;
      if(u.kind==='bld' && u.life){ u.hp-=u.max/u.life*dt; if(u.hp<=0){ cdKill(B,u); return; } }
      if(u.kind==='tower' && !u.active) return;
      // Ziel suchen
      u.retT-=dt; const inRange=u.tgt && !u.tgt.dead && cdD(u,u.tgt)<=u.rng+u.r+u.tgt.r+0.05;
      if(!u.tgt || u.tgt.dead || (!inRange && u.retT<=0) || (u.kind!=='unit' && !inRange)){ u.retT=0.25;
        let best=null, bd=1e9; const sight=u.kind==='unit'?Math.max(5.5,u.rng+1):u.rng;
        B.ents.forEach(e=>{ if(!cdCanHit(u,e)) return; if(u.kind!=='tower' && e.kind==='tower') return; const d=cdD(u,e)-e.r; if(d<=sight && d<bd){ bd=d; best=e; } });
        if(!best && u.kind==='unit') best=cdTowerTarget(B,u);
        if(best!==u.tgt){ u.tgt=best; u.cd=Math.max(u.cd, u.hs*0.35); } }
      const t=u.tgt; if(!t || t.dead) return; const d=cdD(u,t), reach=u.rng+u.r+t.r;
      if(d<=reach+0.05){ u.ry=Math.atan2(t.x-u.x, t.z-u.z); u.cd-=dt*slow; u.moving=false;
        if(u.cd<=0){ u.cd=u.hs; u.atkT=B.t;
          if(u.proj || u.kind==='tower'){ B.projs.push({team:u.team, src:u, tgt:t, x:u.x, z:u.z, y:u.kind==='tower'?(u.tw==='k'?3.45:3.3):u.fl?1.6:0.8, tx:t.x, tz:t.z, sp:u.proj==='ball'?9:12, dmg:u.dmg, splash:u.splash, kind:u.kind==='tower'?(u.tw==='k'?'ball':'skewer'):u.proj, tg:u.tg}); }
          else { if(u.splash) cdSplash(B, u, t.x, t.z, u.splash, u.dmg, {tg:u.tg}); else cdDamage(B, u, t, u.dmg); B.ev.push({t:'swing', id:u.id, x:t.x, z:t.z}); } } }
      else if(u.kind==='unit'){ const w=cdWaypoint(u,t), dx=w[0]-u.x, dz=w[1]-u.z, L=Math.hypot(dx,dz)||1, st=Math.min(L, u.sp*slow*dt); u.x+=dx/L*st; u.z+=dz/L*st; u.ry=Math.atan2(dx,dz); u.walk+=dt*u.sp*6; u.moving=true; u.cd=Math.max(u.cd, u.hs*0.3); }
    });
    // Geschosse
    B.projs.forEach(p=>{ if(p.tgt && !p.tgt.dead){ p.tx=p.tgt.x; p.tz=p.tgt.z; } const dx=p.tx-p.x, dz=p.tz-p.z, L=Math.hypot(dx,dz), st=p.sp*dt;
      if(L<=st+0.15){ p.done=true; if(p.splash) cdSplash(B, p, p.tx, p.tz, p.splash, p.dmg, {tg:p.tg}); else if(p.tgt && !p.tgt.dead) cdDamage(B, p, p.tgt, p.dmg); B.ev.push({t:'impact', kind:p.kind, x:p.tx, z:p.tz}); }
      else { p.x+=dx/L*st; p.z+=dz/L*st; p.y+=((p.tgt&&p.tgt.fl?1.4:0.6)-p.y)*Math.min(1,dt*4); } });
    B.projs=B.projs.filter(p=>!p.done);
    // Abstand halten, Fluss & Türme als Hindernisse
    const U=B.ents.filter(e=>!e.dead && e.kind==='unit');
    for(let i=0;i<U.length;i++){ const a=U[i]; for(let j=i+1;j<U.length;j++){ const b=U[j]; if(a.fl!==b.fl) continue; const dx=b.x-a.x, dz=b.z-a.z, d=Math.hypot(dx,dz)||0.001, m=(a.r+b.r)*0.9; if(d<m){ const p=(m-d)/2, wa=b.max/(a.max+b.max), nx=dx/d, nz=dz/d; a.x-=nx*p*2*wa; a.z-=nz*p*2*wa; b.x+=nx*p*2*(1-wa); b.z+=nz*p*2*(1-wa); } } }
    U.forEach(u=>{ u.x=Math.max(0.35,Math.min(CD_W-0.35,u.x)); u.z=Math.max(0.35,Math.min(CD_H-0.35,u.z)); if(u.fl) return;
      B.ents.forEach(o=>{ if(o.dead || (o.kind!=='tower'&&o.kind!=='bld')) return; const dx=u.x-o.x, dz=u.z-o.z, d=Math.hypot(dx,dz)||0.001, m=o.r+u.r*0.8; if(d<m){ u.x=o.x+dx/d*m; u.z=o.z+dz/d*m; } });
      if(Math.abs(u.z-CD_RIVER)<1.0){ const bx=CD_BRIDGES.reduce((a,b)=>Math.abs(u.x-b)<Math.abs(u.x-a)?b:a); if(Math.abs(u.x-bx)>0.95){ u.z=u.z>CD_RIVER?CD_RIVER+1.0:CD_RIVER-1.0; } } });
    if(B.ents.length>140) B.ents=B.ents.filter(e=>!e.dead || e.kind==='tower');
  }
  // ---------- KI-Gegner ----------
  function cdAI(B, tm, dt){ const A=B.ai; A.t-=dt; if(A.t>0 || B.phase==='end') return; const sk=A.skill; A.t=Math.max(0.35, 1.5-sk*1.05)+Math.random()*(1.1-sk*0.8);
    const el=B.elix[tm], hand=B.hand[tm].map((id,i)=>({id, i, c:cdCard(id)})), afford=hand.filter(h=>h.c.e<=el+1e-6); if(!afford.length) return;
    const mine=z=>tm===1?z<CD_RIVER+3:z>CD_RIVER-3, own=(x,z)=>tm===1?[x, Math.min(CD_RIVER-1.6, Math.max(1, z))]:[x, Math.max(CD_RIVER+1.6, Math.min(31, z))];
    const foes=B.ents.filter(e=>!e.dead && e.team!==tm && (e.kind==='unit'||e.kind==='bld') && mine(e.z));
    const tryPlay=(h, x, z)=>{ if(cdPlay(B, tm, h.i, x, z)) return true; for(let k=0;k<6;k++){ const ox=x+(Math.random()-0.5)*3, oz=z+(Math.random()-0.5)*3; if(cdPlay(B, tm, h.i, ox, oz)) return true; } return false; };
    if(foes.length && Math.random()<0.55+sk*0.45){ // verteidigen
      const lead=foes.slice().sort((a,b)=>tm===1?a.z-b.z:b.z-a.z)[0], air=foes.some(f=>f.fl), grp=foes.filter(f=>Math.hypot(f.x-lead.x,f.z-lead.z)<3), hpSum=grp.reduce((s,f)=>s+f.hp,0), small=grp.filter(f=>f.max<400).length;
      let best=null, bs=-9; afford.forEach(h=>{ const c=h.c; let s=Math.random()*(1.6-sk*1.2);
        if(c.t==='spell'){ if(c.id==='fireball') s+= (grp.length>=2||hpSum>700&&hpSum<1500)?3+grp.length:-2; else if(c.id==='arrows') s+= small>=2?4+small:-3; else if(c.id==='zap') s+= small>=2?3.5:-2; }
        else { if(c.tg==='bld') s-=6; if(air && c.tg==='both') s+=4; if(air && c.tg!=='both') s-=2; if(!air && hpSum>1300 && (c.id==='golem'||c.id==='skel'||c.id==='knight'||c.id==='mega')) s+=3; if(c.t==='bld') s+=2; if(small>=3 && c.splash) s+=3; }
        s-=c.e*0.15; if(s>bs){ bs=s; best=h; } });
      if(best && bs>-1){ const c=best.c; if(c.t==='spell'){ const cx=grp.reduce((s,f)=>s+f.x,0)/grp.length, cz=grp.reduce((s,f)=>s+f.z,0)/grp.length; tryPlay(best, cx, cz); return; }
        if(c.t==='bld'){ const p=own(9, tm===1?9.5:22.5); tryPlay(best, p[0], p[1]); return; }
        const p=own(lead.x+(Math.random()-0.5), tm===1?lead.z-2.5:lead.z+2.5); tryPlay(best, p[0], p[1]); return; } }
    // angreifen, wenn genug Elixier da ist
    const need=sk>0.6?8.5:6.5+Math.random()*2.5; if(el<need && el<9.6) return;
    const tanks=afford.filter(h=>['giant','golem','mega','knight'].includes(h.id)), sup=afford.filter(h=>h.c.t==='unit' && !['giant','golem','mega'].includes(h.id));
    const pt=B.ents.filter(e=>e.kind==='tower' && e.tw==='p' && e.team!==tm && !e.dead).sort((a,b)=>a.hp-b.hp)[0], lx=pt?pt.x:(Math.random()<0.5?3.5:14.5);
    if(tanks.length){ const h=tanks[0], back=sk>0.5 && el>=9; const z=tm===1?(back?3.5:CD_RIVER-1.8):(back?28.5:CD_RIVER+1.8); A.plan={x:lx, until:B.t+6}; tryPlay(h, lx, z); return; }
    if(sup.length){ const h=sup[Math.floor(Math.random()*sup.length)]; const z=tm===1?CD_RIVER-1.8:CD_RIVER+1.8; tryPlay(h, A.plan&&A.plan.until>B.t?A.plan.x:lx, z); return; }
    if(el>=9.8){ const h=afford.find(x=>x.c.t!=='spell')||afford[0]; if(h.c.t==='spell'){ const tw=B.ents.find(e=>e.kind==='tower' && e.team!==tm && !e.dead); if(tw) tryPlay(h, tw.x, tw.z); } else { const p=own(lx, tm===1?12:20); tryPlay(h, p[0], p[1]); } } }

  // ---------- 3D-Renderer (eigene WebGL-Engine, läuft offline) ----------
  const CD_TEAM=[{c:'#2f7bff', d:'#1b4fb8', l:'#8fc0ff', n:'blau'},{c:'#e8383d', d:'#a51d22', l:'#ff9a9d', n:'rot'}];
  const CD_THEME={
    green:{g1:'#7cc24c', g2:'#71b843', path:'#dcbf86', edge:'#4f8a35', out:'#5aa03c', rock:'#a9adb3', tree:['#2f7d32','#3a9b3f'], water:'#3cb6e8', sky:'#9fd3ff'},
    autumn:{g1:'#c3ad55', g2:'#b9a24b', path:'#d9b77f', edge:'#8a6a2b', out:'#a88a3a', rock:'#b3a89a', tree:['#d9822b','#c8562a'], water:'#3aa6d0', sky:'#ffd9a8'},
    desert:{g1:'#e6c98c', g2:'#dcbe7f', path:'#c99e5a', edge:'#b88a4a', out:'#d9b670', rock:'#c9a77a', tree:['#3f8f3a','#58a845'], water:'#2fc1d6', sky:'#ffe9b0'},
    night:{g1:'#3f6f8f', g2:'#386684', path:'#8d8fb0', edge:'#24405a', out:'#2b4d66', rock:'#6b7590', tree:['#1f4f5f','#26606f'], water:'#2f6fd1', sky:'#0f1a3a', lamps:1},
    galaxy:{g1:'#5b3f9a', g2:'#53388f', path:'#b48ae0', edge:'#2e1d5a', out:'#3b2670', rock:'#8a7bb3', tree:['#ff4fd8','#b14dff'], water:'#7a5cff', sky:'#140a2e', lamps:1}
  };
  function cdEngine(canvas, opt){ opt=opt||{};
    const E={ok:false}; let gl=null; try{ gl=canvas.getContext('webgl',{antialias:true, alpha:!!opt.alpha, premultipliedAlpha:false, preserveDrawingBuffer:!!opt.keep}); }catch(e){} if(!gl) return E;
    const VS='attribute vec3 p,n,c;attribute vec2 uv;uniform mat4 P,V,M;uniform vec3 tint;varying vec3 vN,vC,vW;varying vec2 vU;void main(){vec4 w=M*vec4(p,1.);vW=w.xyz;vN=mat3(M)*n;vC=c*tint;vU=uv;gl_Position=P*V*w;}';
    const FS='precision mediump float;uniform vec3 L,Lc,Amb;uniform float useTex,emis,alpha,unlit;uniform sampler2D tex;uniform vec3 plP[4];uniform vec3 plC[4];varying vec3 vN,vC,vW;varying vec2 vU;'+
      'void main(){vec4 tx=useTex>.5?texture2D(tex,vU):vec4(1.);vec3 col=vC*tx.rgb;vec3 o;if(unlit>.5){o=col;}else{vec3 nn=normalize(vN);float hemi=.5+.5*nn.y;vec3 lit=Amb*(.7+.4*hemi)+Lc*max(dot(nn,normalize(L)),0.);'+
      'for(int i=0;i<4;i++){vec3 lv=plP[i]-vW;float dd=dot(lv,lv);lit+=plC[i]*(0.4+0.6*max(dot(nn,normalize(lv)),0.))/(1.+dd*0.8);}float rim=pow(1.-max(dot(nn,vec3(0.,.55,.83)),0.),3.)*.18;o=col*lit+col*emis+rim;}'+
      'float a=alpha*tx.a;if(a<0.02)discard;gl_FragColor=vec4(o,a);}';
    const sh=(t,s)=>{ const x=gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x); if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    let pr; try{ pr=gl.createProgram(); gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS)); gl.linkProgram(pr); if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) throw new Error('link'); }catch(e){ return E; }
    gl.useProgram(pr); E.ok=true; E.gl=gl;
    const A={}, U={}; ['p','n','c','uv'].forEach(k=>{ A[k]=gl.getAttribLocation(pr,k); if(A[k]>=0) gl.enableVertexAttribArray(A[k]); });
    ['P','V','M','tint','L','Lc','Amb','useTex','emis','alpha','unlit','tex','plP','plC'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
    const meshes=new Set(), texs=[];
    E.upload=G=>{ const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G.a),gl.STATIC_DRAW); const m={b, n:G.a.length/11}; meshes.add(m); return m; };
    E.mesh=f=>{ const G=R3G(); f(G); return E.upload(G); };
    E.drop=m=>{ if(m){ try{ gl.deleteBuffer(m.b); }catch(e){} meshes.delete(m); } };
    E.tex=cv=>{ const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); texs.push(t); return t; };
    E.draw=(m,M,o)=>{ if(!m||!m.n) return; o=o||{}; gl.bindBuffer(gl.ARRAY_BUFFER,m.b); const st=44;
      gl.vertexAttribPointer(A.p,3,gl.FLOAT,false,st,0); gl.vertexAttribPointer(A.n,3,gl.FLOAT,false,st,12); gl.vertexAttribPointer(A.c,3,gl.FLOAT,false,st,24); if(A.uv>=0) gl.vertexAttribPointer(A.uv,2,gl.FLOAT,false,st,36);
      gl.uniformMatrix4fv(U.M,false,M); gl.uniform3fv(U.tint,o.tint||[1,1,1]); gl.uniform1f(U.emis,o.emis||0); gl.uniform1f(U.alpha,o.alpha===undefined?1:o.alpha); gl.uniform1f(U.unlit,o.unlit?1:0);
      if(o.tex){ gl.uniform1f(U.useTex,1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,o.tex); gl.uniform1i(U.tex,0); } else gl.uniform1f(U.useTex,0);
      gl.drawArrays(gl.TRIANGLES,0,m.n); };
    // Kamera
    E.cam={P:null, V:null, PV:null, eye:[0,30,20], tgt:[0,0,0], fov:0.5}; E.vw=1; E.vh=1;
    E.setCam=(eye,tgt,fov)=>{ E.cam.eye=eye; E.cam.tgt=tgt; E.cam.fov=fov; E.cam.P=R3X.persp(fov, E.vw/E.vh, 0.5, 400); E.cam.V=R3X.look(eye,tgt); E.cam.PV=R3X.mul(E.cam.P,E.cam.V); };
    E.resize=(w,h,dpr)=>{ E.vw=w; E.vh=h; canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr); canvas.style.width=w+'px'; canvas.style.height=h+'px'; gl.viewport(0,0,canvas.width,canvas.height); };
    E.proj=(x,y,z)=>{ const m=E.cam.PV; if(!m) return null; const cx=m[0]*x+m[4]*y+m[8]*z+m[12], cy=m[1]*x+m[5]*y+m[9]*z+m[13], cw=m[3]*x+m[7]*y+m[11]*z+m[15]; if(cw<=0.01) return null; return [(cx/cw*0.5+0.5)*E.vw, (1-(cy/cw*0.5+0.5))*E.vh]; };
    E.ground=(sx,sy)=>{ const iv=E.cam.PV&&R3X.inv(E.cam.PV); if(!iv) return null; const nx=sx/E.vw*2-1, ny=1-sy/E.vh*2;
      const un=z=>{ const m=iv, x=m[0]*nx+m[4]*ny+m[8]*z+m[12], y=m[1]*nx+m[5]*ny+m[9]*z+m[13], zz=m[2]*nx+m[6]*ny+m[10]*z+m[14], w=m[3]*nx+m[7]*ny+m[11]*z+m[15]; return [x/w,y/w,zz/w]; };
      const a=un(-1), b=un(1), d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]]; if(Math.abs(d[1])<1e-6) return null; const t=-a[1]/d[1]; return [a[0]+d[0]*t, a[2]+d[2]*t]; };
    E.begin=(sky, night)=>{ const c=R3X.col(sky); gl.clearColor(c[0],c[1],c[2],opt.alpha?0:1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      gl.uniformMatrix4fv(U.P,false,E.cam.P); gl.uniformMatrix4fv(U.V,false,E.cam.V); gl.uniform3fv(U.L,[-0.35,1,0.55]); gl.uniform3fv(U.Lc,night?[0.42,0.45,0.62]:[0.72,0.68,0.6]); gl.uniform3fv(U.Amb,night?[0.32,0.34,0.5]:[0.52,0.55,0.62]);
      E.lights([]); };
    E.lights=L=>{ const pp=new Float32Array(12), pc=new Float32Array(12); L.slice(0,4).forEach((l,i)=>{ pp.set([l.x,l.y,l.z],i*3); pc.set(l.c,i*3); }); gl.uniform3fv(U.plP,pp); gl.uniform3fv(U.plC,pc); };
    E.add=on=>{ if(on) gl.blendFunc(gl.SRC_ALPHA,gl.ONE); else gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA); };
    E.depth=on=>{ if(on) gl.enable(gl.DEPTH_TEST); else gl.disable(gl.DEPTH_TEST); }; E.dmask=on=>gl.depthMask(!!on);
    E.dispose=()=>{ try{ meshes.forEach(m=>gl.deleteBuffer(m.b)); texs.forEach(t=>gl.deleteTexture(t)); const x=gl.getExtension('WEBGL_lose_context'); if(x) x.loseContext(); }catch(e){} };
    // Grundformen für Effekte
    E.quad=E.mesh(G=>G.quad([-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0],[0,0,1],'#ffffff',[0,1,1,1,1,0,0,0]));
    E.flat=E.mesh(G=>G.flat(0,0,0,1,1,'#ffffff',[0,1,1,1,1,0,0,0]));
    const cv=document.createElement('canvas'); cv.width=cv.height=64; const g=cv.getContext('2d'), gr=g.createRadialGradient(32,32,1,32,32,31); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(0.5,'rgba(255,255,255,.55)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); E.soft=E.tex(cv);
    const cv2=document.createElement('canvas'); cv2.width=cv2.height=128; const g2=cv2.getContext('2d'); g2.strokeStyle='#fff'; g2.lineWidth=7; g2.beginPath(); g2.arc(64,64,58,0,7); g2.stroke(); g2.fillStyle='rgba(255,255,255,.18)'; g2.beginPath(); g2.arc(64,64,58,0,7); g2.fill(); E.ring=E.tex(cv2);
    const cv3=document.createElement('canvas'); cv3.width=cv3.height=8; const g3=cv3.getContext('2d'); g3.fillStyle='#fff'; g3.fillRect(0,0,8,8); E.white=E.tex(cv3);
    return E; }

  // ---------- Modelle (eigene Designs, kein Fremdmaterial) ----------
  // Humanoide Figur aus runden Teilen mit Gelenken – Ausrüstung je Einheit
  function cdHuman(E, L){ const up=f=>E.mesh(f), sk=L.skin||'#f1c7a5', bone=!!L.bones, fem=!!L.fem, belly=L.belly||1, top=L.top||'#888', bot=L.bot||'#333';
    const F={L, sh:(fem?0.15:0.17)*(L.wide||1), hipW:0.075*(L.wide||1)};
    F.torso=up(G=>{ if(bone){ G.tube([0,0.82,0],[0,1.24,0],0.025,0.025,'#eee8d8',6); for(let k=0;k<4;k++){ const y=1.02+k*0.055, r=0.085-k*0.006; for(let q=0;q<8;q++){ const a0=q/8*Math.PI*2, a1=(q+1)/8*Math.PI*2; if(q===2) continue; G.tube([Math.cos(a0)*r,y,Math.sin(a0)*r*0.8],[Math.cos(a1)*r,y,Math.sin(a1)*r*0.8],0.012,0.012,'#eee8d8',4); } } G.ellip(0,0.84,0,0.09,0.045,0.06,'#e5dfcf',8); G.tube([-0.16,1.2,0],[0.16,1.2,0],0.02,0.02,'#eee8d8',5); if(L.band) G.tube([-0.05,1.0,0.07],[0.06,0.9,0.075],0.03,0.03,L.band,6); return; }
      G.ellip(0,0.84,0,0.13*belly,0.09,0.09*belly,bot,12);
      G.tube([0,0.84,0],[0,1.02,0],(fem?0.11:0.125)*belly,(fem?0.1:0.125)*belly,top,14); G.tube([0,1.0,0],[0,1.19,0],(fem?0.105:0.128)*belly,(fem?0.13:0.148)*(L.wide||1),top,14);
      if(belly>1.2) G.ellip(0,0.98,0.05,0.16*belly*0.9,0.17,0.15*belly*0.85,top,14);
      G.ellip(0,1.185,0,(fem?0.158:0.178)*(L.wide||1),0.055,0.092,L.armor?'#b9c2cc':top,14); G.tube([0,1.18,0],[0,1.32,0],0.04,0.043,sk,10);
      if(L.apron){ G.tube([0,0.82,0.06],[0,1.12,0.075],0.1*belly,0.11*belly,L.apron,10); }
      if(L.armor){ G.tube([0,0.98,0],[0,1.18,0],0.14,0.15,L.armor,14); G.ellip(0,1.13,0.06,0.13,0.08,0.08,R3X.shade(L.armor,1.15),12); for(const s of [-1,1]) G.ellip(s*0.19,1.2,0,0.09,0.07,0.1,R3X.shade(L.armor,0.95),10); }
      if(L.tabard) G.tube([0,0.8,0.09],[0,1.14,0.11],0.07,0.08,L.tabard,8);
      if(L.cape){ G.tube([0,1.2,-0.11],[0,0.55,-0.2],0.15,0.24,L.cape,10); G.ellip(0,0.56,-0.2,0.24,0.03,0.07,L.cape,10); if(L.capeStar) for(let k=0;k<6;k++) G.ellip(((k*37)%9-4)*0.035,0.7+((k*53)%7)*0.065,-0.215-((k*53)%7)*0.012,0.012,0.012,0.006,'#fff7c2',4); }
      if(L.robe) G.tube([0,0.95,0],[0,0.05,0],0.14,0.27,L.robe,16,true);
      if(L.belt) G.tube([0,0.87,0],[0,0.91,0],0.14*belly,0.135*belly,L.belt,14); });
    F.head=up(G=>{ if(bone){ G.ellip(0,0.13,0,0.11,0.115,0.115,'#f2ecdc',12); G.ellip(0,0.05,0.03,0.07,0.04,0.07,'#e5dfcf',10); for(const s of [-1,1]) G.ellip(s*0.042,0.14,0.092,0.03,0.032,0.02,'#1a1410',8); G.ellip(0,0.08,0.105,0.012,0.016,0.01,'#1a1410',6); for(let q=-2;q<=2;q++) G.box(q*0.018,0.03,0.1,0.012,0.022,0.012,'#fffaf0'); if(L.band) G.tube([0,0.2,0],[0,0.24,0],0.118,0.112,L.band,12); return; }
      G.ellip(0,0.13,0,0.104,0.126,0.11,sk,14); for(const s of [-1,1]) G.ellip(s*0.103,0.12,-0.005,0.02,0.032,0.02,sk,8);
      if(L.helm!=='night' && L.helm!=='knight'){ for(const s of [-1,1]){ G.ellip(s*0.04,0.135,0.091,0.022,0.016,0.012,'#ffffff',8); G.ellip(s*0.04,0.134,0.099,0.012,0.013,0.008,'#2b1a10',8); G.tube([s*0.018,0.166,0.1],[s*0.062,0.163,0.092],0.006,0.004,L.hair||'#3b2a1a',5); }
        G.ellip(0,0.1,0.108,0.013,0.02,0.014,R3X.shade(sk,0.92),8); G.tube([-0.022,0.062,0.097],[0.022,0.062,0.097],0.007,0.007,fem?'#c45a68':'#8a4a40',6,'round'); }
      const h=L.hair||'#3b2a1a';
      if(L.hs==='long'){ G.ellip(0,0.172,-0.012,0.113,0.1,0.118,h,12); G.ellip(0,0.0,-0.068,0.1,0.2,0.06,h,12); }
      else if(L.hs==='bun'){ G.ellip(0,0.172,-0.012,0.113,0.1,0.118,h,12); G.ellip(0,0.25,-0.07,0.055,0.05,0.055,h,10); }
      else if(L.hs==='short') G.ellip(0,0.172,-0.012,0.113,0.1,0.118,h,12);
      if(L.beard) G.ellip(0,0.04,0.06,0.075,0.07,0.06,L.beard,10);
      if(L.mous) for(const s of [-1,1]) G.tube([0,0.075,0.105],[s*0.07,0.06,0.09],0.014,0.008,L.mous,6);
      if(L.helm==='chef'){ G.tube([0,0.2,0],[0,0.34,0],0.1,0.12,'#ffffff',12); G.ellip(0,0.36,0,0.15,0.08,0.15,'#ffffff',12); }
      if(L.helm==='band') G.tube([0,0.19,0],[0,0.23,0],0.115,0.11,L.bandC||'#fff',12);
      if(L.helm==='knight'){ G.ellip(0,0.15,0,0.125,0.15,0.13,'#c9d1d8',14); G.box(0,0.12,0.11,0.16,0.022,0.03,'#20242a'); G.tube([0,0.27,-0.02],[0,0.33,-0.08],0.025,0.012,L.plume||'#e02424',6); }
      if(L.helm==='night'){ const a='#1c2a5c'; G.ellip(0,0.15,0,0.128,0.152,0.132,a,16); G.box(0,0.13,0.115,0.17,0.026,0.03,'#5ff2ff'); G.ellip(0,0.13,0.122,0.07,0.012,0.01,'#c8ffff',8);
        for(let k=0;k<9;k++){ const a0=-1.1+k*0.275, a1=a0+0.275; G.tube([Math.sin(a0)*0.2,0.3+Math.cos(a0)*0.12,-0.02],[Math.sin(a1)*0.2,0.3+Math.cos(a1)*0.12,-0.02],0.022-Math.abs(k-4)*0.002,0.022-Math.abs(k-4)*0.002,'#ffd860',6); } G.ellip(0,0.3,0.02,0.035,0.035,0.035,'#ffffff',8); }
      if(L.helm==='onion'){ G.ellip(0,0.27,0,0.17,0.16,0.17,'#c9a0dc',14); G.ellip(0,0.27,0,0.172,0.12,0.12,'#e7d4f0',12); G.tube([0,0.41,0],[0.02,0.52,0.02],0.02,0.006,'#6abf4b',5); }
      if(L.helm==='hood') { G.ellip(0,0.17,-0.02,0.125,0.13,0.125,L.hoodC||'#2e7d32',12); } });
    const lim=(top0,len,r0,r1,c)=>up(G=>{ G.tube([0,0,0],[0,-len,0],r0,r1,c,bone?6:10); if(!bone) G.ellip(0,-len,0,r1*1.02,r1*1.02,r1*1.02,c,8); });
    const legC=L.bt==='pants'||!L.bt?bot:sk, legW=bone?0.022:0.06*(L.wide||1);
    F.thigh=[0,1].map(()=>bone?lim(0,0.4,0.022,0.02,'#eee8d8'):lim(0,0.4,legW+0.01,legW-0.005,L.robe?L.robe:bot));
    F.shin=[0,1].map(()=>up(G=>{ const c=bone?'#eee8d8':(L.boots||legC); G.tube([0,0,0],[0,-0.36,0],bone?0.02:legW-0.008,bone?0.018:legW-0.02,c,bone?6:10); G.ellip(0,-0.385,0.035,bone?0.03:0.05,bone?0.025:0.042,bone?0.06:0.095,bone?'#e5dfcf':(L.shoe||'#2b2b2b'),8); }));
    F.uarm=[0,1].map(()=>bone?lim(0,0.27,0.018,0.016,'#eee8d8'):up(G=>{ G.tube([0,0.01,0],[0,-0.27,0],0.05*(L.wide||1),0.04*(L.wide||1),L.armor||L.sleeveC||top,10); G.ellip(0,0,0,0.055*(L.wide||1),0.055,0.055,L.armor||top,8); }));
    F.farm=[0,1].map(i=>up(G=>{ const c=bone?'#eee8d8':(L.glove||(L.armor?L.armor:sk)); G.tube([0,0,0],[0,-0.23,0],bone?0.016:0.038*(L.wide||1),bone?0.014:0.032*(L.wide||1),bone?'#eee8d8':(L.armor||L.sleeveC||sk),bone?6:10); G.ellip(0,-0.27,0.004,bone?0.025:0.035*(L.wide||1),bone?0.03:0.046,bone?0.02:0.027,c,8);
      if(i===1 && L.weapon) cdWeapon(G, L.weapon); if(i===0 && L.shield){ G.tube([0,-0.24,0.05],[0,-0.24,0.11],0.21,0.21,L.shield,18,true); G.tube([0,-0.24,0.04],[0,-0.24,0.12],0.225,0.225,'#c9d1d8',18); G.cyl(0,-0.34,0.125,0.035,0.2,'#c46a2a',8,0.075); G.tube([0,-0.36,0.13],[0,-0.1,0.13],0.008,0.008,'#eee',4); G.ellip(0,-0.09,0.13,0.025,0.025,0.02,'#ffd860',6); } }));
    return F; }
  // Waffen (am rechten Unterarm, Hand bei y≈-0.27, zeigt nach vorne +z)
  function cdWeapon(G, w){ const k=w.k, c=w.c||'#c9d1d8';
    if(k==='knife'){ G.tube([0,-0.27,0.02],[0,-0.27,0.22],0.012,0.004,'#d9dee3',4); G.box(0,-0.285,0.02,0.05,0.03,0.04,'#5a3a1f'); }
    if(k==='skewer'){ G.tube([0,-0.27,-0.2],[0,-0.27,0.75],0.012,0.008,'#d9dee3',6); for(let q=0;q<4;q++) G.ellip(0,-0.27,0.2+q*0.11,0.045,0.045,0.05,q%2?'#a0612d':'#d97a2b',8); G.cyl(0,-0.3,-0.08,0.04,0.06,'#5a3a1f',8); }
    if(k==='mace'){ G.tube([0,-0.27,-0.05],[0,-0.25,0.42],0.022,0.022,'#3a3f52',8); G.ellip(0,-0.25,0.5,0.1,0.1,0.1,c,12); for(let q=0;q<6;q++){ const a=q/6*Math.PI*2; G.tube([Math.cos(a)*0.08,-0.25+Math.sin(a)*0.08,0.5],[Math.cos(a)*0.15,-0.25+Math.sin(a)*0.15,0.5],0.025,0.004,'#ffd860',5); } G.tube([0,-0.25,0.58],[0,-0.25,0.66],0.025,0.004,'#ffd860',5); }
    if(k==='fork'){ G.tube([0,-0.27,-0.25],[0,-0.27,0.55],0.022,0.022,'#6b4423',8); G.box(0,-0.27,0.58,0.16,0.03,0.04,'#c9d1d8'); for(const s of [-0.07,0,0.07]) G.tube([s,-0.27,0.58],[s,-0.27,0.78],0.012,0.006,'#c9d1d8',5); }
    if(k==='staff'){ G.tube([0,-0.1,0],[0,-0.27,0],0.02,0.02,'#6b4423',6); G.tube([0,-0.27,0],[0,0.55,0.02],0.02,0.02,'#6b4423',8); for(let q=0;q<10;q++){ const a0=q/10*Math.PI*2, a1=(q+1)/10*Math.PI*2; G.tube([Math.cos(a0)*0.08,0.62+Math.sin(a0)*0.08,0.02],[Math.cos(a1)*0.08,0.62+Math.sin(a1)*0.08,0.02],0.025,0.025,'#ff9f1c',5); } }
    if(k==='xbow'){ G.box(0,-0.62,0.03,0.06,0.42,0.06,'#8a5a2b'); G.tube([-0.22,-0.66,0.03],[0,-0.74,0.03],0.018,0.014,'#e02424',6); G.tube([0.22,-0.66,0.03],[0,-0.74,0.03],0.018,0.014,'#e02424',6); G.tube([-0.22,-0.66,0.03],[0,-0.42,0.03],0.005,0.005,'#ffffff',3); G.tube([0.22,-0.66,0.03],[0,-0.42,0.03],0.005,0.005,'#ffffff',3); G.tube([0,-0.4,0.07],[0,-0.62,0.07],0.035,0.035,'#fff4d6',10,true); G.cyl(0,-0.66,0.07,0.02,0.04,'#e02424',6); } }
  function cdHumanDraw(E, F, M, st){ const MM=(...a)=>a.reduce((m,x)=>R3X.mul(m,x)); const s=Math.sin(st.ph||0), mv=!!st.move;
    let thL=0, thR=0, knL=0.05, knR=0.05, uaL=0.05, uaR=0.05, spL=0.12, spR=0.12, elL=-0.2, elR=-0.2, y=0, hx=0;
    if(mv){ thL=-0.6*s; thR=0.6*s; knL=0.08+Math.max(0,thL)*1.3; knR=0.08+Math.max(0,thR)*1.3; uaL=0.45*s; uaR=-0.45*s; elL=elR=-0.4; y=Math.abs(s)*0.03; }
    const a=st.atk; if(a!=null && a<1){ const k=a<0.35?a/0.35:1-(a-0.35)/0.65; if(st.ranged){ uaR=uaL=-1.3; elR=elL=-0.2-k*0.3; } else { uaR=-0.6-k*1.9; elR=-0.3-k*0.6; spR=0.2+k*0.2; hx=k*0.15; } }
    if(st.cast){ uaR=-2.4; spR=0.3; elR=-0.4; }
    const root=MM(M, R3X.T(0,y,0));
    E.draw(F.torso, root, st.o); const th=[thL,thR], kn=[knL,knR], ua=[uaL,uaR], sp=[-spL,spR], el=[elL,elR];
    for(let i=0;i<2;i++){ const sx=i?1:-1; const tm=MM(root,R3X.T(sx*F.hipW,0.82,0),R3X.Rx(th[i])); E.draw(F.thigh[i], tm, st.o); E.draw(F.shin[i], MM(tm,R3X.T(0,-0.4,0),R3X.Rx(kn[i])), st.o);
      const am=MM(root,R3X.T(sx*F.sh,1.19,0),R3X.Rz(sp[i]),R3X.Rx(ua[i])); E.draw(F.uarm[i], am, st.o); E.draw(F.farm[i], MM(am,R3X.T(0,-0.27,0),R3X.Rx(el[i])), st.o); }
    E.draw(F.head, MM(root,R3X.T(0,1.3,0),R3X.Rx(hx),R3X.S(st.hs||1)), st.o); }
  const CD_LOOKS=team=>{ const T=CD_TEAM[team];
    return {
      skel:{bones:1, band:T.c, weapon:{k:'knife'}, scale:0.62},
      arch:{fem:1, skin:'#f1c7a5', hair:'#3a2318', hs:'bun', top:T.c, bot:'#2b2f3a', apron:'#ffffff', helm:'band', bandC:'#ffffff', weapon:{k:'xbow'}, scale:0.78},
      knight:{skin:'#e8b996', top:T.d, bot:'#3a3f4b', armor:'#b9c2cc', tabard:T.c, helm:'knight', plume:T.c, weapon:{k:'skewer'}, shield:T.c, boots:'#4a4f5a', scale:0.86},
      giant:{skin:'#e8b996', top:'#ffffff', bot:'#3a3f4b', apron:T.c, helm:'chef', mous:'#5a3a1f', belly:1.55, wide:1.25, weapon:{k:'fork'}, scale:1.55},
      mega:{skin:'#e8b996', top:'#1c2a5c', bot:'#1c2a5c', armor:team?'#5a1d24':'#1c2a5c', helm:'night', cape:team?'#7a1020':'#11206b', capeStar:1, weapon:{k:'mace', c:team?'#ff6b6b':'#5ff2ff'}, boots:'#111a3a', wide:1.15, scale:1.25},
      mage:{skin:'#e8b996', top:T.c, bot:T.d, robe:T.c, helm:'onion', beard:'#f2f2f2', weapon:{k:'staff'}, scale:0.85},
      guard:{fem:1, skin:'#f1c7a5', hair:'#2a1a14', hs:'long', top:T.c, bot:'#2b2f3a', helm:'band', bandC:T.l, weapon:{k:'xbow'}, scale:0.85},
      king:{skin:'#e8b996', top:'#1c2a5c', bot:'#1c2a5c', armor:team?'#5a1d24':'#1c2a5c', helm:'night', cape:team?'#7a1020':'#11206b', capeStar:1, weapon:{k:'mace', c:team?'#ff6b6b':'#5ff2ff'}, wide:1.15, scale:1.1}
    }; };
  // Nicht-humanoide Modelle
  function cdModels(E){ const MOD={}, up=f=>E.mesh(f);
    MOD.falafel=[0,1].map(tm=>({ body:up(G=>{ G.ellip(0,0,0,0.2,0.18,0.2,'#b97a2b',12); for(let q=0;q<10;q++){ const a=q*2.4, b=(q%5-2)*0.5; G.ellip(Math.cos(a)*0.17,b*0.12,Math.sin(a)*0.17,0.05,0.05,0.05,q%2?'#9a6420':'#c98a3a',6); }
        for(const s of [-1,1]){ G.ellip(s*0.07,0.05,0.17,0.045,0.05,0.025,'#ffffff',8); G.ellip(s*0.07,0.05,0.19,0.022,0.026,0.01,'#1a1410',6); } G.tube([-0.16,-0.08,0.04],[0.16,-0.08,0.04],0.04,0.04,CD_TEAM[tm].c,10); G.ellip(0,-0.04,0.19,0.05,0.02,0.01,'#7a3a1a',6); }),
      wing:up(G=>{ G.ellip(0.18,0,0,0.18,0.015,0.08,'#e9e2d0',10); G.ellip(0.16,0.01,0,0.12,0.01,0.05,'#6abf4b',8); }) }));
    MOD.golem=[0,1].map(tm=>({ body:up(G=>{ for(let k=0;k<6;k++){ const y=0.75+k*0.16, r0=0.3+k*0.035, r1=0.3+(k+1)*0.035; G.cyl(0,y,0,r0,0.16,k%2?'#8a4a1f':'#a8622a',14,r1); }
        G.cyl(0,1.71,0,0.52,0.06,'#5f646c',16); G.tube([0,0.5,0],[0,1.9,0],0.04,0.04,'#c9d1d8',8); G.ellip(0,1.95,0,0.06,0.06,0.06,'#ffd860',8);
        for(const s of [-1,1]) G.ellip(s*0.12,1.45,0.39,0.06,0.04,0.03,'#ffb020',8); G.tube([-0.38,1.1,0.25],[0.38,1.25,0.2],0.05,0.05,CD_TEAM[tm].c,8);
        for(const s of [-1,1]){ G.tube([s*0.2,0.75,0],[s*0.22,0.35,0.02],0.14,0.13,'#7d8287',10); G.ellip(s*0.22,0.33,0.02,0.15,0.15,0.15,'#6a6f75',10); } }),
      leg:up(G=>{ G.tube([0,0,0],[0,-0.32,0],0.13,0.12,'#7d8287',10); G.ellip(0,-0.36,0.06,0.16,0.08,0.22,'#5f646c',10); }),
      arm:up(G=>{ G.tube([0,0,0],[0,-0.45,0],0.11,0.1,'#7d8287',10); G.ellip(0,-0.5,0,0.13,0.13,0.13,'#6a6f75',10); G.tube([0,-0.5,-0.2],[0,-0.5,1.15],0.035,0.02,'#d9dee3',8); for(let q=0;q<5;q++) G.ellip(0,-0.5,0.25+q*0.15,0.09,0.09,0.08,q%2?'#8a4a1f':'#c46a2a',10); }) }));
    MOD.cannon=[0,1].map(tm=>({ base:up(G=>{ G.box(0,0,0,1.35,0.35,1.35,'#9a958d'); G.box(0,0.35,0,1.15,0.12,1.15,'#7a756d'); G.cyl(0,0.47,0,0.42,0.18,'#6b4423',14); G.tube([0.55,0.4,0.55],[0.55,1.3,0.55],0.025,0.025,'#5a3a1f',6); G.box(0.7,1.1,0.55,0.3,0.2,0.02,CD_TEAM[tm].c); }),
      barrel:up(G=>{ G.ellip(0,0,0,0.3,0.26,0.3,'#2b2b2b',12); G.tube([0,0.02,0],[0,0.08,0.75],0.17,0.14,'#1f1f22',14,true); G.cyl(0,0.08,0.75,0.15,0.01,'#ff6a1a',12); }) }));
    // Türme
    MOD.tower=[0,1].map(tm=>{ const T=CD_TEAM[tm];
      // Achteckige Steintürme mit Holzplattform & Team-Stoff (Prinzessin) bzw. großer Bergfried mit Kanone (König)
      const oct=(r,k)=>Array.from({length:8},(_,q)=>{ const a=(q+0.5)/8*Math.PI*2; return [Math.cos(a)*r*(k||1), Math.sin(a)*r*(k||1)]; });
      const stoneRing=(G,r,y,h,c)=>G.prism(oct(r),y,h,c,0,0,0);
      const scallops=(G,r,y,c)=>{ for(let q=0;q<16;q++){ const a=(q+0.5)/16*Math.PI*2; G.ellip(Math.cos(a)*r,y,Math.sin(a)*r,0.2,0.12,0.2,c,8); } };
      const princess=up(G=>{ stoneRing(G,1.45,0,0.28,'#8b8f99'); stoneRing(G,1.28,0.28,1.72,'#cfd3da');
        for(let k=0;k<4;k++) stoneRing(G,1.3,0.62+k*0.4,0.05,'#b3b8c2');
        for(let q=0;q<8;q++){ const a=(q+0.5)/8*Math.PI*2; G.box(Math.cos(a)*1.2,0.28,Math.sin(a)*1.2,0.22,1.72,0.22,'#bcc1ca',-a); }
        stoneRing(G,1.5,2.0,0.24,'#e6e9ee'); stoneRing(G,1.56,1.86,0.16,T.c); scallops(G,1.5,1.86,T.c); stoneRing(G,1.36,2.24,0.08,'#a8723f');
        for(let q=0;q<8;q++){ const a=(q+0.5)/8*Math.PI*2; G.box(Math.cos(a)*1.38,2.24,Math.sin(a)*1.38,0.34,0.3,0.34,'#f0f2f5',-a); }
        G.box(0,0.28,1.27,0.62,0.95,0.06,'#6b4423'); G.cyl(0,1.0,1.27,0.31,0.06,'#6b4423',10); G.box(0,0.6,1.31,0.66,0.06,0.02,'#3a2a1a');
        for(const sd of [-1,1]){ G.box(sd*0.62,1.0,1.21,0.36,0.6,0.08,T.c); G.ellip(sd*0.62,1.32,1.26,0.12,0.12,0.04,'#ffd860',8); }
        for(const [x,z] of [[-1.1,-1.1],[1.1,-1.1]]){ G.cyl(x,2.32,z,0.035,1.15,'#6b4423',6); G.box(x+0.3,3.1,z,0.6,0.32,0.02,T.c); } });
      const king=up(G=>{ stoneRing(G,2.05,0,0.32,'#8b8f99'); stoneRing(G,1.82,0.32,2.25,'#d6dae0');
        for(let k=0;k<5;k++) stoneRing(G,1.84,0.7+k*0.42,0.05,'#b8bdc6');
        for(let q=0;q<8;q++){ const a=(q+0.5)/8*Math.PI*2; G.box(Math.cos(a)*1.7,0.32,Math.sin(a)*1.7,0.3,2.25,0.3,'#c4c9d1',-a); }
        stoneRing(G,2.1,2.55,0.3,'#eceef2'); stoneRing(G,2.16,2.38,0.2,T.c); scallops(G,2.08,2.38,T.c); stoneRing(G,1.95,2.62,0.06,'#ffd860'); stoneRing(G,1.9,2.85,0.08,'#a8723f');
        for(let q=0;q<16;q++){ const a=(q+0.5)/16*Math.PI*2; G.box(Math.cos(a)*1.95,2.85,Math.sin(a)*1.95,0.4,0.38,0.4,q%2?'#f4f5f8':'#e2e5ea',-a); }
        G.box(0,0.32,1.82,0.9,1.2,0.07,'#6b4423'); G.cyl(0,1.2,1.82,0.45,0.07,'#6b4423',12); G.ellip(0,1.95,1.86,0.42,0.42,0.06,T.c,14); G.ellip(0,1.95,1.9,0.26,0.26,0.05,'#ffd860',12);
        for(const sd of [-1,1]){ G.box(sd*1.0,1.0,1.74,0.5,1.2,0.08,T.c); }
        G.cyl(-1.45,2.93,-1.45,0.04,1.6,'#6b4423',6); G.box(-1.05,3.95,-1.45,0.8,0.5,0.02,T.c); G.box(-1.05,4.1,-1.44,0.25,0.2,0.02,'#ffd860'); });
      const kcannon=up(G=>{ G.box(0,0,0,0.9,0.22,0.7,'#6b4423'); for(const sd of [-1,1]) G.cyl(sd*0.42,0.12,0,0.2,0.08,'#3a2a1a',10); G.ellip(0,0.42,-0.05,0.27,0.24,0.27,'#2b2f3a',12); G.tube([0,0.45,0],[0,0.52,0.75],0.17,0.14,'#23262f',14,true); G.cyl(0,0.52,0.76,0.15,0.02,'#ffd860',12); G.ellip(0,0.52,0.77,0.1,0.1,0.01,'#0a0a0a',8); });
      const rubble=up(G=>{ for(let k=0;k<14;k++){ const a=k*2.3, r=(k%4)*0.3; G.box(Math.cos(a)*r,0,Math.sin(a)*r,0.4+(k%3)*0.15,0.2+(k%2)*0.2,0.35,k%2?'#a29c90':'#bdb7ab',a); } G.box(0.3,0,-0.2,0.8,0.12,0.12,'#6b4423',0.6); });
      return {princess, king, rubble, kcannon}; });
    // Geschosse & Zauber
    MOD.sauce=up(G=>G.ellip(0,0,0,0.09,0.09,0.09,'#fff8e0',10));
    MOD.onion=up(G=>{ for(let q=0;q<10;q++){ const a0=q/10*Math.PI*2, a1=(q+1)/10*Math.PI*2; G.tube([Math.cos(a0)*0.18,0,Math.sin(a0)*0.18],[Math.cos(a1)*0.18,0,Math.sin(a1)*0.18],0.05,0.05,'#ffb020',6); } });
    MOD.ball=up(G=>G.ellip(0,0,0,0.13,0.13,0.13,'#2b1a10',10));
    MOD.skewer=up(G=>{ G.tube([0,0,-0.35],[0,0,0.35],0.015,0.008,'#d9dee3',5); G.ellip(0,0,0.05,0.04,0.04,0.06,'#c46a2a',6); });
    MOD.bolt=up(G=>{ G.ellip(0,0,0,0.16,0.16,0.16,'#9ff7ff',10); });
    MOD.chili=up(G=>{ G.tube([0,0,-0.5],[0,0.05,0.35],0.22,0.06,'#e02424',12,'round'); G.tube([0,0.05,0.35],[0,0.18,0.55],0.04,0.03,'#3a9b3f',6); });
    return MOD; }
  // ---------- Arena (statisch) ----------
  function cdArenaMesh(E, th){ const Th=CD_THEME[th]||CD_THEME.green; const r=reRng(77);
    const W=CD_W, H=CD_H, X=x=>x-W/2, Z=z=>z-H/2;
    return E.mesh(G=>{
      G.flat(0,-0.06,Z(CD_RIVER-1)/2-(H+30)/4,W+30,(H+30)/2+Z(CD_RIVER-1),Th.out); G.flat(0,-0.06,(Z(CD_RIVER+1)+(H+30)/2)/2,W+30,(H+30)/2-Z(CD_RIVER+1),Th.out);
      for(let z=0;z<H;z++) for(let x=0;x<W;x++){ if(Math.abs(z+0.5-CD_RIVER)<1) continue; G.flat(X(x+0.5),0,Z(z+0.5),1,1,(x+z)%2?Th.g1:Th.g2); }
      // Wege
      const path=(x0,z0,x1,z1,w)=>{ const cx=(x0+x1)/2, cz=(z0+z1)/2; G.flat(X(cx),0.01,Z(cz),Math.abs(x1-x0)+w,Math.abs(z1-z0)+w,Th.path); };
      for(const bx of CD_BRIDGES){ path(bx,6.5,bx,CD_RIVER-1,1.3); path(bx,CD_RIVER+1,bx,25.5,1.3); }
      path(3.5,3,14.5,3,1.3); path(3.5,29,14.5,29,1.3); path(3.5,3,3.5,6.5,1.3); path(14.5,3,14.5,6.5,1.3); path(3.5,25.5,3.5,29,1.3); path(14.5,25.5,14.5,29,1.3);
      for(const [x,z,s] of [[3.5,6.5,3.4],[14.5,6.5,3.4],[9,3,4.6],[3.5,25.5,3.4],[14.5,25.5,3.4],[9,29,4.6]]) G.flat(X(x),0.012,Z(z),s,s,R3X.shade(Th.path,0.95));
      // Fluss & Ufer
      G.flat(0,-0.35,Z(CD_RIVER),W+30,2,R3X.shade(Th.water,0.82)); for(const s of [-1,1]) G.flat(0,-0.33,Z(CD_RIVER)+s*0.82,W+30,0.36,R3X.mix(Th.water,'#ffffff',0.35)); for(let k=0;k<26;k++) G.flat(-W/2-6+((k*7.3)%(W+12)),-0.32,Z(CD_RIVER)+((k*5)%7-3)*0.17,0.5+(k%3)*0.3,0.07,R3X.mix(Th.water,'#ffffff',0.5)); for(const s of [-1,1]){ G.box(0,-0.35,Z(CD_RIVER)+s*1.05,W+30,0.36,0.14,R3X.shade(Th.edge,0.9)); }
      for(const bx of CD_BRIDGES){ for(let k=0;k<7;k++) G.box(X(bx),0.0,Z(CD_RIVER-1.05+k*0.35),2.2,0.1,0.3,k%2?'#a8723f':'#9a6a3a'); for(const s of [-1,1]){ G.box(X(bx)+s*1.12,0.05,Z(CD_RIVER),0.12,0.35,2.4,'#7a4a2a'); for(const q of [-1,1]) G.cyl(X(bx)+s*1.12,0,Z(CD_RIVER)+q*1.1,0.09,0.5,'#6b4423',8); } }
      // Rand: Felsen, Bäume, Zäune
      for(let k=0;k<70;k++){ const side=k%2?1:-1, z=r()*H, x=side*(W/2+0.8+r()*5); const t=r();
        if(t<0.45){ const tr=Th.tree; G.tube([x,0,Z(z)],[x,0.6,Z(z)],0.1,0.08,'#6b4423',6); G.ellip(x,1.0,Z(z),0.7,0.6,0.7,tr[k%2],9); G.ellip(x+0.25,1.3,Z(z)+0.1,0.45,0.4,0.45,R3X.shade(tr[k%2],1.15),8); }
        else if(t<0.8) G.ellip(x,0.1,Z(z),0.4+r()*0.5,0.3+r()*0.3,0.4+r()*0.4,Th.rock,7); }
      for(const zz of [-0.5,H+0.5]) for(let x=0;x<W;x+=1){ if(x>6 && x<12) continue; G.box(X(x+0.5),0,Z(zz),0.08,0.55,0.08,'#8a5a2b'); G.box(X(x+0.5),0.35,Z(zz),1,0.07,0.06,'#a8723f'); }
      for(const s of [-1,1]) for(let z=0;z<H;z+=1){ if(Math.abs(z+0.5-CD_RIVER)<1.5) continue; G.box(s*(W/2+0.15),0,Z(z+0.5),0.18,0.25,1,R3X.shade(Th.edge,1.05)); }
      // Deko: Dönerbuden am Rand
      for(const [x,z] of [[-W/2-2.6,-H/2+8],[W/2+2.6,H/2-8]]){ G.box(x,0,z,1.8,1.0,1.2,'#f4efe6'); G.box(x,1.0,z,2.0,0.12,1.4,'#e02424'); G.tube([x,1.12,z],[x,1.9,z],0.15,0.2,'#a0612d',10); G.cyl(x,1.9,z,0.05,0.25,'#ccc',6); }
    }); }

  // ---------- Kampf-Ansicht: 3D-Szene + 2D-Overlay (Lebensbalken, Kronen, Popups) ----------
  const CD_US=2.15; // globale Figurengröße
  const cdX=x=>x-CD_W/2, cdZ=z=>z-CD_H/2;
  function cdView(host, opt){ opt=opt||{};
    const V={ok:false, P:[], rings:[], pops:[], flash:{}, shake:0, theme:null, t:0};
    const cv=document.createElement('canvas'); cv.className='cdCv'; host.appendChild(cv);
    const ov=document.createElement('canvas'); ov.className='cdOv'; host.appendChild(ov); const g=ov.getContext('2d');
    const E=cdEngine(cv); if(!E.ok){ V.fail=true; return V; } V.ok=true; V.E=E;
    const MOD=cdModels(E); const HUM=[0,1].map(tm=>{ const L=CD_LOOKS(tm), o={}; Object.keys(L).forEach(k=>o[k]=cdHuman(E, L[k])); o._L=L; return o; });
    V.MOD=MOD; V.HUM=HUM;
    V.setTheme=th=>{ if(V.theme===th) return; V.theme=th; if(V.arena) E.drop(V.arena); V.arena=cdArenaMesh(E, th); };
    V.setTheme(opt.theme||'green');
    // Kamera so einpassen, dass die ganze Arena im Hochformat sichtbar ist
    V.fit=()=>{ const w=Math.max(50, host.clientWidth), h=Math.max(50, host.clientHeight), dpr=Math.min(2, window.devicePixelRatio||1);
      E.resize(w,h,dpr); ov.width=Math.round(w*dpr); ov.height=Math.round(h*dpr); ov.style.width=w+'px'; ov.style.height=h+'px'; g.setTransform(dpr,0,0,dpr,0,0); V.w=w; V.h=h;
      const th=1.0, fov=0.34, pts=[[-9.15,0,-16.3],[9.15,0,-16.3],[-9.15,0,16.3],[9.15,0,16.3],[0,4.6,-13]];
      let tz=0.6, dist=40;
      for(let pass=0;pass<4;pass++){ let lo=10, hi=120; hi=260; for(let k=0;k<28;k++){ const d=(lo+hi)/2; E.setCam([0,Math.sin(th)*d,tz+Math.cos(th)*d],[0,0,tz],fov); let ok=true; for(const p of pts){ const q=E.proj(p[0],p[1],p[2]); if(!q||q[0]<2||q[0]>w-2||q[1]<4||q[1]>h-2){ ok=false; break; } } if(ok) hi=d; else lo=d; } dist=hi;
        E.setCam([0,Math.sin(th)*dist,tz+Math.cos(th)*dist],[0,0,tz],fov); let y0=1e9, y1=-1e9; pts.forEach(p=>{ const q=E.proj(p[0],p[1],p[2]); if(q){ y0=Math.min(y0,q[1]); y1=Math.max(y1,q[1]); } }); const off=((y0)-(h-y1))/2; tz+=off*0.02; }
      V.cam={th,fov,dist,tz}; };
    V.toWorld=(sx,sy)=>{ const p=E.ground(sx,sy); return p?[p[0]+CD_W/2, p[1]+CD_H/2]:null; };
    V.toScreen=(x,y,z)=>E.proj(cdX(x),y,cdZ(z));
    // Partikel
    V.burst=(x,y,z,n,o)=>{ for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, sp=(o.sp||2)*(0.4+Math.random()*0.8), up=(o.up||2)*(0.5+Math.random());
      V.P.push({x:cdX(x)+(Math.random()-0.5)*(o.spread||0.2), y:y+(Math.random()-0.5)*0.2, z:cdZ(z)+(Math.random()-0.5)*(o.spread||0.2), vx:Math.cos(a)*sp, vy:up, vz:Math.sin(a)*sp, life:0, max:(o.life||0.6)*(0.6+Math.random()*0.7), c:o.c[Math.floor(Math.random()*o.c.length)], s:(o.s||0.3)*(0.6+Math.random()*0.8), g:o.g==null?6:o.g, add:!!o.add, grow:o.grow||0}); } };
    V.ring=(x,z,r,c,dur,o)=>V.rings.push({x:cdX(x), z:cdZ(z), r, c:R3X.col(c), t:0, dur:dur||0.5, grow:(o&&o.grow)||1.4, y:(o&&o.y)||0.05});
    V.pop=(x,y,z,txt,c,o)=>V.pops.push({x,y,z,txt,c,t:0,dur:(o&&o.dur)||1.0, big:o&&o.big});
    // Ereignisse aus der Simulation → Effekte
    V.fx=(ev, B)=>{ const t=ev.t;
      if(t==='hit'){ V.flash[ev.id]=0.12; if(ev.tower) V.burst(ev.x,ev.team!=null&&ev.tower?2.4:0.8,ev.z,3,{c:['#fff2d0','#c9c3b7'],sp:1.5,up:2,s:0.18,life:0.35}); }
      else if(t==='die'){ if(ev.kind==='tower'){ V.burst(ev.x,1.5,ev.z,40,{c:['#c9c3b7','#9a958d','#e3dccd','#6b6560'],sp:4,up:6,s:0.45,life:1.1,spread:1.5}); V.burst(ev.x,1.2,ev.z,18,{c:['#ffb020','#ff6a1a','#ffe08a'],sp:3,up:4,s:0.6,life:0.6,add:1,spread:1}); V.ring(ev.x,ev.z,2.5,'#ffffff',0.7,{grow:2}); V.shake=0.5; V.pop(ev.x,3.5,ev.z,'👑',ev.team?'#4da3ff':'#ff5a5f',{dur:1.6,big:1}); }
        else { const sk=ev.card==='skel'; V.burst(ev.x,0.6,ev.z,sk?10:14,{c:sk?['#f2ecdc','#e5dfcf']:['#ffffff','#e6e6e6','#cfcfcf'],sp:1.6,up:2.4,s:sk?0.16:0.32,life:0.55,g:sk?9:1}); if(ev.card==='golem'||ev.card==='giant'||ev.card==='mega') V.shake=Math.max(V.shake,0.18); } }
      else if(t==='boom'){ const c=ev.card;
        if(c==='fireball'){ V.burst(ev.x,0.6,ev.z,46,{c:['#ff3b1f','#ff8a1f','#ffd34d','#fff1a8'],sp:5,up:5,s:0.75,life:0.7,add:1,spread:1.2,g:2}); V.burst(ev.x,0.4,ev.z,18,{c:['#3a2a20','#5a4636'],sp:3,up:3,s:0.6,life:1.0,g:-0.5,grow:1}); V.ring(ev.x,ev.z,ev.rad,'#ffb020',0.45,{grow:1.15}); V.shake=0.35; }
        else if(c==='arrows'){ V.burst(ev.x,0.3,ev.z,14,{c:['#d9c39a','#c9b38a'],sp:3,up:1.5,s:0.35,life:0.5,spread:ev.rad*1.2,g:1}); V.ring(ev.x,ev.z,ev.rad,'#ffffff',0.3,{grow:1.05}); }
        else if(c==='zap'){ V.burst(ev.x,0.8,ev.z,30,{c:['#9ff7ff','#5ff2ff','#ffffff'],sp:4,up:3,s:0.35,life:0.4,add:1,spread:ev.rad,g:0}); V.ring(ev.x,ev.z,ev.rad,'#5ff2ff',0.35,{grow:1.1}); V.bolt={x:ev.x,z:ev.z,t:0.22}; V.shake=0.15; } }
      else if(t==='land'){ V.ring(ev.x,ev.z,ev.rad,'#7ad7ff',0.6,{grow:1.6}); V.ring(ev.x,ev.z,ev.rad*0.6,'#ffffff',0.4,{grow:1.8}); V.burst(ev.x,0.3,ev.z,40,{c:['#7ad7ff','#c8ffff','#2f7bff','#ffd860'],sp:5.5,up:2.5,s:0.4,life:0.6,add:1,spread:0.6,g:2}); V.shake=0.4; }
      else if(t==='deploy'){ const c=cdCard(ev.card); V.ring(ev.x,ev.z,c&&c.t==='bld'?1.2:0.9,ev.team?CD_TEAM[1].c:CD_TEAM[0].c,0.5); if(c && ev.team===0) V.pop(ev.x,1.2,ev.z,'-'+c.e,'#e86bff'); }
      else if(t==='impact'){ const k=ev.kind; if(k==='onion') V.burst(ev.x,0.6,ev.z,14,{c:['#ffb020','#ff6a1a','#e7d4f0'],sp:2.5,up:2,s:0.32,life:0.4,add:1}); else if(k==='ball') V.burst(ev.x,0.5,ev.z,10,{c:['#ff6a1a','#ffd34d','#3a2a20'],sp:2,up:2,s:0.3,life:0.4}); else if(k==='bolt') V.burst(ev.x,0.8,ev.z,8,{c:['#9ff7ff','#ffffff'],sp:2,up:1.5,s:0.25,life:0.3,add:1}); else V.burst(ev.x,0.8,ev.z,5,{c:['#fff8e0','#ffe6a8'],sp:1.4,up:1.5,s:0.18,life:0.3}); }
      else if(t==='swing'){ V.burst(ev.x,0.7,ev.z,3,{c:['#ffffff','#ffe8b0'],sp:1.2,up:1,s:0.16,life:0.22,add:1}); } };
    // ---- Zeichnen ----
    const MM=(...a)=>a.reduce((m,x)=>R3X.mul(m,x));
    const bb=(x,y,z,s,rot)=>{ const v=E.cam.V, rx=[v[0],v[4],v[8]], uy=[v[1],v[5],v[9]], c=Math.cos(rot||0), sn=Math.sin(rot||0); const R=[rx[0]*c+uy[0]*sn, rx[1]*c+uy[1]*sn, rx[2]*c+uy[2]*sn], U=[uy[0]*c-rx[0]*sn, uy[1]*c-rx[1]*sn, uy[2]*c-rx[2]*sn];
      return new Float32Array([R[0]*s,R[1]*s,R[2]*s,0, U[0]*s,U[1]*s,U[2]*s,0, v[2],v[6],v[10],0, x,y,z,1]); };
    function drawUnit(u, B, o){ const c=cdCard(u.card), tm=u.team, X=cdX(u.x), Z=cdZ(u.z), now=V.t; let y=0;
      const dep=Math.max(0,u.dep||0); if(dep>0){ y=dep*dep*5; o.alpha=Math.min(o.alpha||1, 0.35+0.65*(1-dep)); }
      const atkF=(B.t-(u.atkT||-9))/0.5, atk=atkF<1?atkF:null, ry=u.ry==null?(tm?0:Math.PI):u.ry;
      if(u.card==='fly'){ const F=MOD.falafel[tm], bob=Math.sin(now*6+u.id)*0.12, Y=1.35+bob+y, Mb=MM(R3X.T(X,Y,Z),R3X.Ry(ry),R3X.S(1.15*CD_US)); E.draw(F.body, Mb, o); const fl=Math.sin(now*22+u.id)*0.7;
        E.draw(F.wing, MM(Mb,R3X.T(0.1,0.05,-0.02),R3X.Rz(fl)), o); E.draw(F.wing, MM(Mb,R3X.T(-0.1,0.05,-0.02),R3X.Ry(Math.PI),R3X.Rz(fl)), o); return Y; }
      if(u.card==='golem'){ const G=MOD.golem[tm], s=Math.sin((u.walk||0)*0.8), mv=!!u.moving, root=MM(R3X.T(X,y+(mv?Math.abs(s)*0.05:0),Z),R3X.Ry(ry),R3X.S(0.95*CD_US)); E.draw(G.body, root, o);
        for(const sd of [-1,1]){ E.draw(G.leg, MM(root,R3X.T(sd*0.22,0.4,0.02),R3X.Rx(mv?sd*0.5*s:0)), o); const a=atk!=null?(atk<0.35?-atk/0.35*1.6:-1.6*(1-(atk-0.35)/0.65)):(mv?-sd*0.3*s:0);
          E.draw(G.arm, MM(root,R3X.T(sd*0.5,1.5,0),R3X.Rz(sd*0.15),R3X.Rx(a+0.25)), o); } return 2.2*0.95*CD_US+y; }
      if(u.card==='cannon'){ const C=MOD.cannon[tm], base=MM(R3X.T(X,y,Z),R3X.S(1.15)); E.draw(C.base, base, o); const rec=atk!=null&&atk<0.3?(0.3-atk)*0.5:0; E.draw(C.barrel, MM(R3X.T(X,y+0.78*1.15,Z),R3X.Ry(ry),R3X.T(0,0,-rec),R3X.S(1.15)), o); return 1.6+y; }
      const F=HUM[tm][u.card]; if(!F) return 1; const sc=F.L.scale*CD_US;
      cdHumanDraw(E, F, MM(R3X.T(X,y,Z),R3X.Ry(ry),R3X.Sv(sc*1.15,sc,sc*1.15)), {ph:(u.walk||0), move:!!u.moving&&dep<=0, atk, ranged:!!c.proj, o, hs:u.card==='skel'?1.15:1.3});
      return 1.75*sc+y; }
    function drawTower(tw, B, o){ const X=cdX(tw.x), Z=cdZ(tw.z), T=MOD.tower[tw.team];
      if(tw.dead){ E.draw(T.rubble, MM(R3X.T(X,0,Z),R3X.S(tw.tw==='k'?1.8:1.4)), {}); return 0.6; }
      const k=tw.tw==='k', face=tw.team?0:Math.PI; E.draw(k?T.king:T.princess, MM(R3X.T(X,0,Z),R3X.Ry(face)), o);
      if(k){ const cr=tw.ry==null?face:tw.ry, rec=(B.t-(tw.atkT==null?-9:tw.atkT))<0.25?0.12:0; E.draw(T.kcannon, MM(R3X.T(X+Math.sin(face)*0.85,2.93,Z+Math.cos(face)*0.85),R3X.Ry(cr),R3X.T(0,0,-rec)), o); }
      const H=HUM[tw.team][k?'king':'guard'], top=k?2.93:2.32, ry=tw.ry==null?(tw.team?0:Math.PI):tw.ry, atkF=(B.t-(tw.atkT==null?-9:tw.atkT))/0.45;
      const sleep=k && !tw.active, sc=H.L.scale*(k?1.85:1.75);
      cdHumanDraw(E, H, MM(R3X.T(X-(k?Math.sin(face)*0.55:0),top,Z-(k?Math.cos(face)*0.55:0)),R3X.Ry(ry),R3X.S(sc)), {ph:0, move:false, hs:1.2, atk:atkF<1?atkF:null, ranged:!k, o:Object.assign({}, o, sleep?{tint:[0.78,0.8,0.9]}:{})});
      return top+1.8*sc; }
    const projRot=p=>{ const dx=p.tx-p.x, dz=p.tz-p.z; return Math.atan2(dx,dz); };
    V.render=(B, dt, ui)=>{ ui=ui||{}; V.t+=dt; const night=CD_THEME[V.theme]&&CD_THEME[V.theme].lamps;
      // Kamera mit leichtem Wackeln
      let sx=0, sz=0; if(V.shake>0){ V.shake=Math.max(0,V.shake-dt); sx=(Math.random()-0.5)*V.shake*0.6; sz=(Math.random()-0.5)*V.shake*0.6; }
      const c=V.cam; E.setCam([sx,Math.sin(c.th)*c.dist,c.tz+Math.cos(c.th)*c.dist+sz],[sx,0,c.tz+sz],c.fov);
      E.begin(CD_THEME[V.theme].sky, night);
      const lights=[]; if(night){ lights.push({x:-6,y:3,z:-9,c:[0.5,0.45,0.25]},{x:6,y:3,z:9,c:[0.5,0.45,0.25]}); }
      B.projs.forEach(p=>{ if(lights.length<4 && (p.kind==='bolt'||p.kind==='onion'||p.kind==='ball')) lights.push({x:cdX(p.x),y:p.y,z:cdZ(p.z),c:p.kind==='bolt'?[0.2,0.6,0.8]:[0.8,0.4,0.1]}); });
      E.lights(lights);
      E.draw(V.arena, R3X.T(0,0,0), {});
      // Sperrzone beim Ziehen
      if(ui.drag && ui.drag.card && ui.drag.card.t!=='spell'){ const tm=0, pk=['l','r'].map(sd=>!B.ents.some(e=>e.kind==='tower'&&e.tw==='p'&&e.team!==tm&&!e.dead&&e.side===sd));
        E.dmask(false); const zone=(x0,x1,z0,z1)=>E.draw(E.flat, MM(R3X.T(cdX((x0+x1)/2),0.03,cdZ((z0+z1)/2)),R3X.Sv(x1-x0,1,z1-z0)), {unlit:1, tint:[1,0.15,0.2], alpha:0.26});
        [[0,9,0],[9,18,1]].forEach(([x0,x1,i])=>{ if(pk[i]){ zone(x0,x1,0,9); zone(x0,x1,CD_RIVER-1.05,CD_RIVER+1.05); } else zone(x0,x1,0,CD_RIVER+1); });
        E.dmask(true); }
      // Schatten
      E.dmask(false); B.ents.forEach(e=>{ if(e.kind==='tower'){ const s=e.tw==='k'?5.6:4.4; E.draw(E.flat, MM(R3X.T(cdX(e.x)+0.35,0.02,cdZ(e.z)+0.35),R3X.Sv(s,1,s)), {tex:E.soft, unlit:1, tint:[0,0,0], alpha:0.32}); return; } if(e.dead) return; const s=(e.r||0.4)*2.4*(e.fl?0.7:1); E.draw(E.flat, MM(R3X.T(cdX(e.x),0.025,cdZ(e.z)),R3X.Sv(s,1,s)), {tex:E.soft, unlit:1, tint:[0,0,0], alpha:e.fl?0.22:0.38}); });
      // Team-Ringe unter Einheiten (wie in der Arena: blau/rot)
      B.ents.forEach(e=>{ if(e.dead || e.kind!=='unit') return; const s=(e.r||0.4)*2.2; E.draw(E.flat, MM(R3X.T(cdX(e.x),0.03,cdZ(e.z)),R3X.Sv(s,1,s)), {tex:E.ring, unlit:1, tint:R3X.col(CD_TEAM[e.team].c), alpha:0.55}); });
      E.dmask(true);
      // Türme, Einheiten
      V.heads={};
      B.ents.forEach(e=>{ const fl=V.flash[e.id]||0, o={}; if(fl>0){ o.emis=fl*5; V.flash[e.id]=fl-dt; } if(e.stun>0) o.tint=[0.6,0.95,1.25]; else if(e.slow>0) o.tint=[0.7,0.75,1.3];
        if(e.kind==='tower') V.heads[e.id]=drawTower(e, B, o); else if(!e.dead) V.heads[e.id]=drawUnit(e, B, o); });
      // Vorschau beim Ziehen
      if(ui.drag && ui.drag.card && ui.drag.x!=null){ const d=ui.drag, card=d.card, okC=d.ok?R3X.col('#ffffff'):R3X.col('#ff3b3b');
        E.dmask(false);
        if(card.t==='spell'){ E.draw(E.flat, MM(R3X.T(cdX(d.x),0.06,cdZ(d.z)),R3X.Sv(card.rad*2,1,card.rad*2)), {tex:E.ring, unlit:1, tint:okC, alpha:0.85}); }
        else { E.draw(E.flat, MM(R3X.T(cdX(d.x),0.06,cdZ(d.z)),R3X.Sv(1.6,1,1.6)), {tex:E.ring, unlit:1, tint:okC, alpha:0.9});
          if(card.rng>=3) E.draw(E.flat, MM(R3X.T(cdX(d.x),0.05,cdZ(d.z)),R3X.Sv(card.rng*2+1,1,card.rng*2+1)), {tex:E.ring, unlit:1, tint:okC, alpha:0.35});
          const n=card.cnt||1; for(let i=0;i<n;i++){ const a=n>1?i/n*Math.PI*2+0.6:0, r=n>1?0.55:0; drawUnit({id:-1-i, card:card.id, team:0, x:d.x+Math.cos(a)*r, z:d.z+Math.sin(a)*r, ry:Math.PI, dep:0, walk:0}, B, {alpha:0.55}); } }
        E.dmask(true); }
      // Geschosse
      B.projs.forEach(p=>{ const m=MOD[p.kind]||MOD.sauce, X=cdX(p.x), Z=cdZ(p.z), ry=projRot(p);
        if(p.kind==='bolt'){ E.add(true); E.dmask(false); E.draw(E.quad, bb(X,p.y,Z,0.9,0), {tex:E.soft, unlit:1, tint:[0.5,1,1.1], alpha:0.9}); E.add(false); E.dmask(true); E.draw(m, MM(R3X.T(X,p.y,Z),R3X.S(0.7)), {emis:1.2}); }
        else if(p.kind==='onion') E.draw(m, MM(R3X.T(X,p.y,Z),R3X.Ry(V.t*12)), {emis:0.6});
        else if(p.kind==='ball'){ E.draw(m, MM(R3X.T(X,p.y,Z)), {emis:0.2}); if(Math.random()<0.5) V.burst(p.x,p.y,p.z,1,{c:['#ff6a1a','#ffd34d'],sp:0.2,up:0.3,s:0.25,life:0.25,add:1,g:0}); }
        else E.draw(m, MM(R3X.T(X,p.y,Z),R3X.Ry(ry)), {emis:p.kind==='sauce'?0.4:0}); });
      // Zauber im Flug
      B.spells.forEach(s=>{ const f=Math.min(1, s.t/Math.max(0.01,s.travel)); if(s.done>=s.waves) return;
        E.dmask(false); E.draw(E.flat, MM(R3X.T(cdX(s.x),0.07,cdZ(s.z)),R3X.Sv(cdCard(s.card).rad*2,1,cdCard(s.card).rad*2)), {tex:E.ring, unlit:1, tint:R3X.col(CD_TEAM[s.team].c), alpha:0.5}); E.dmask(true);
        if(s.card==='fireball' && f<1){ const x=s.sx+(s.x-s.sx)*f, z=s.sz+(s.z-s.sz)*f, y=1.5+Math.sin(f*Math.PI)*6*(1-f*0.3); E.draw(MOD.chili, MM(R3X.T(cdX(x),y,cdZ(z)),R3X.Ry(Math.atan2(s.x-s.sx,s.z-s.sz)),R3X.Rx(-0.6+f*1.4),R3X.Rz(V.t*8)), {emis:0.5});
          V.burst(x,y,z,2,{c:['#ff3b1f','#ff8a1f','#ffd34d'],sp:0.4,up:0.4,s:0.5,life:0.35,add:1,g:-1}); }
        if(s.card==='arrows'){ const r=reRng(s.id); for(let k=0;k<16;k++){ const ox=(r()-0.5)*2*3.4, oz=(r()-0.5)*2*3.4, del=r()*0.5, ff=Math.max(0,Math.min(1,(s.t-del*0.6)/Math.max(0.2,s.travel+0.2))); if(ff<=0||ff>=1) continue; const y=(1-ff)*9;
          E.draw(MOD.skewer, MM(R3X.T(cdX(s.x+ox*(0.4+0.6*(1-ff))),y+0.2,cdZ(s.z+oz)),R3X.Rx(Math.PI/2)), {}); } } });
      // Blitz
      if(V.bolt && V.bolt.t>0){ V.bolt.t-=dt; E.add(true); E.dmask(false); for(let k=0;k<7;k++) E.draw(E.quad, bb(cdX(V.bolt.x)+(Math.random()-0.5)*0.4, 0.5+k*1.2, cdZ(V.bolt.z)+(Math.random()-0.5)*0.4, 1.1, Math.random()*3), {tex:E.soft, unlit:1, tint:[0.6,1,1.2], alpha:0.9}); E.add(false); E.dmask(true); }
      // Ringe
      E.dmask(false); V.rings=V.rings.filter(r=>{ r.t+=dt; const f=r.t/r.dur; if(f>=1) return false; const s=r.r*2*(1+(r.grow-1)*f); E.draw(E.flat, MM(R3X.T(r.x,r.y,r.z),R3X.Sv(s,1,s)), {tex:E.ring, unlit:1, tint:r.c, alpha:(1-f)*0.9}); return true; });
      // Partikel
      V.P=V.P.filter(p=>{ p.life+=dt; if(p.life>=p.max) return false; p.vy-=p.g*dt; p.x+=p.vx*dt; p.y=Math.max(0.05,p.y+p.vy*dt); p.z+=p.vz*dt; p.vx*=0.96; p.vz*=0.96; return true; });
      const drawP=add=>{ V.P.forEach(p=>{ if(!!p.add!==add) return; const f=p.life/p.max; E.draw(E.quad, bb(p.x,p.y,p.z,p.s*(1+p.grow*f)*(add?1.2:1),0), {tex:E.soft, unlit:1, tint:R3X.col(p.c), alpha:(1-f)*(add?0.9:0.85)}); }); };
      drawP(false); E.add(true); drawP(true); E.add(false); E.dmask(true);
      if(V.P.length>600) V.P.splice(0, V.P.length-600);
      V.overlay(B, dt);
    };
    // ---- 2D-Overlay ----
    const rr=(x,y,w,h,r)=>{ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); };
    V.overlay=(B, dt)=>{ g.clearRect(0,0,V.w,V.h);
      B.ents.forEach(e=>{ if(e.dead) return; const top=V.heads&&V.heads[e.id]; if(top==null) return; const isT=e.kind==='tower', q=V.toScreen(e.x, top+(isT?0.3:0.35), e.z+(isT?(e.team?-0.6:-0.2):0)); if(!q) return; const col=e.team?'#ff4d55':'#3d8bff';
        if(isT){ const w=e.tw==='k'?64:52, h=9, x=q[0]-w/2, y=q[1]; const f=Math.max(0,e.hp/e.max);
          g.fillStyle='rgba(10,12,30,.75)'; rr(x-1,y-1,w+2,h+2,4); g.fill(); g.fillStyle=col; rr(x,y,Math.max(2,w*f),h,3.5); g.fill(); g.fillStyle='rgba(255,255,255,.35)'; g.fillRect(x+2,y+1,Math.max(0,w*f-4),2);
          g.font='900 10px ui-rounded,system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.lineWidth=3; g.strokeStyle='#0b0f22'; g.strokeText(String(e.hp), q[0], y+h/2+0.5); g.fillStyle='#fff'; g.fillText(String(e.hp), q[0], y+h/2+0.5);
          // Level-Abzeichen
          const lx=x-11, ly=y+h/2; g.fillStyle=col; g.beginPath(); g.arc(lx,ly,8,0,7); g.fill(); g.lineWidth=2; g.strokeStyle='#0b0f22'; g.stroke(); g.fillStyle='#fff'; g.font='900 9px ui-rounded,system-ui,sans-serif'; g.fillText(String(B.tl[e.team]), lx, ly+0.5);
          if(e.tw==='k' && !e.active){ g.font='900 12px system-ui'; g.fillText('💤', q[0]+w/2+10, y-2); } return; }
        if(e.hp>=e.max && e.kind==='unit' && (e.dep||0)<=0 && e.max<600) return;
        const w=e.max>2000?38:e.max>600?30:22, h=5, x=q[0]-w/2, y=q[1]; const f=Math.max(0,e.hp/e.max);
        g.fillStyle='rgba(10,12,30,.7)'; rr(x-1,y-1,w+2,h+2,3); g.fill(); g.fillStyle=col; rr(x,y,Math.max(1.5,w*f),h,2.5); g.fill();
        if((e.dep||0)>0){ g.strokeStyle='#fff'; g.lineWidth=2.5; g.beginPath(); g.arc(q[0], y-9, 6, -Math.PI/2, -Math.PI/2+Math.PI*2*(1-e.dep)); g.stroke(); } });
      V.pops=V.pops.filter(p=>{ p.t+=dt; const f=p.t/p.dur; if(f>=1) return false; const q=V.toScreen(p.x, p.y+f*(p.big?2.5:1.2), p.z); if(!q) return true;
        g.globalAlpha=f<0.75?1:(1-f)/0.25; g.textAlign='center'; g.textBaseline='middle';
        if(p.big){ g.font='900 '+Math.round(30+Math.sin(Math.min(1,f*4)*Math.PI)*10)+'px system-ui'; g.fillText(p.txt, q[0], q[1]); }
        else { g.font='900 15px ui-rounded,system-ui,sans-serif'; g.lineWidth=4; g.strokeStyle='#2a0b3a'; g.strokeText(p.txt, q[0], q[1]); g.fillStyle=p.c; g.fillText(p.txt, q[0], q[1]); }
        g.globalAlpha=1; return true; });
    };
    V.dispose=()=>{ try{ E.dispose(); }catch(e){} try{ cv.remove(); ov.remove(); }catch(e){} V.ok=false; };
    V.fit();
    return V; }

  // ---------- Kartenbilder / Box-Bilder (einmal offscreen gerendert) ----------
  const CD_IMG={};
  function cdBoxMesh(E, type, open){ const B=CD_BOX[type], c0=B.c[0], c1=B.c[1];
    return E.mesh(G=>{ G.rbox(0,0,0,1.6,0.7,1.2,c0,0,0.08); G.box(0,0.02,0.605,1.62,0.1,0.02,c1); G.box(0,0.55,0.605,1.62,0.08,0.02,c1);
      for(const s of [-1,1]) G.box(s*0.805,0.02,0,0.02,0.6,1.22,R3X.shade(c0,0.85));
      G.box(0,0.28,0.62,0.34,0.26,0.04,'#ffd860'); G.box(0,0.3,0.645,0.12,0.12,0.02,c1);
      if(open){ G.box(0,0.62,0,1.45,0.06,1.05,'#ffe7b0'); for(let k=0;k<5;k++) G.ellip(-0.4+k*0.2,0.72,(k%2)*0.15-0.05,0.14,0.08,0.18,['#ff9f1c','#7cc24c','#ffffff','#e02424','#a0612d'][k],8); } }); }
  function cdBoxLid(E, type){ const B=CD_BOX[type]; return E.mesh(G=>{ G.rbox(0,0,0,1.7,0.18,1.3,B.c[0],0,0.07); G.box(0,0.14,0,1.72,0.06,1.32,B.c[1]);
      // Döner-Emblem auf dem Deckel
      G.cyl(0,0.2,0,0.3,0.04,'#d9dee3',14); for(let k=0;k<6;k++) G.cyl(0,0.24+k*0.07,0,0.13+k*0.018,0.07,k%2?'#8a4a1f':'#c8702a',12,0.13+(k+1)*0.018); G.tube([0,0.2,0],[0,0.8,0],0.018,0.018,'#d9dee3',6); G.ellip(0,0.82,0,0.04,0.04,0.04,'#ffd860',6);
      if(type==='mega'||type==='magie'){ G.ellip(0.55,0.22,0.35,0.12,0.04,0.12,'#ffffff',8); } if(type==='krone') G.cyl(0.5,0.18,0.35,0.15,0.12,'#ffd60a',8,0.2); }); }
  function cdMakeImages(done){ if(CD_IMG._ok){ if(done) done(); return; }
    const cv=document.createElement('canvas'), W=240, H=288; cv.width=W; cv.height=H; const E=cdEngine(cv,{alpha:1, keep:1}); if(!E.ok){ CD_IMG._ok=1; if(done) done(); return; }
    E.vw=W; E.vh=H; E.gl.viewport(0,0,W,H);
    const MOD=cdModels(E), L=CD_LOOKS(0), shot=(eye,tgt,fov,fn,box)=>{ E.setCam(eye,tgt,fov||0.5); E.begin('#000000',0); E.lights(box?[{x:1.5,y:2.5,z:3,c:[0.35,0.32,0.28]}]:[{x:1.2,y:2.2,z:2.2,c:[0.55,0.5,0.45]},{x:-1.6,y:1.6,z:-0.6,c:[0.35,0.45,0.7]}]); fn(); return cv.toDataURL('image/png'); };
    const MM=(...a)=>a.reduce((m,x)=>R3X.mul(m,x)); const hum=k=>cdHuman(E, L[k]);
    const pose=(F,M,o)=>cdHumanDraw(E,F,M,Object.assign({ph:0,move:false},o||{}));
    try{
      cdPortraits(E, MOD, L, shot, hum, pose, MM);
      // Boxen
      Object.keys(CD_BOX).forEach(k=>{ const body=cdBoxMesh(E,k,false), lid=cdBoxLid(E,k), bo=cdBoxMesh(E,k,true);
        CD_IMG['box_'+k]=shot([1.4,2.1,2.8],[0,0.45,0],0.66,()=>{ E.draw(body,R3X.Ry(-0.25),{}); E.draw(lid,MM(R3X.Ry(-0.25),R3X.T(0,0.68,0)),{}); },1);
        CD_IMG['boxo_'+k]=shot([1.4,2.3,2.8],[0,0.45,0],0.66,()=>{ E.draw(bo,R3X.Ry(-0.25),{emis:0.1}); E.draw(lid,MM(R3X.Ry(-0.25),R3X.T(0,0.7,-0.62),R3X.Rx(-1.9),R3X.T(0,0,0.62)),{}); },1); });
    }catch(e){ console.warn('cdImg', e); }
    E.dispose(); CD_IMG._ok=1; cd3Portraits(()=>{ if(done) done(); }); }
  // Arena-Vorschau (Lobby)
  function cdArenaShot(th){ const key='arena_'+th; if(CD_IMG[key]) return CD_IMG[key];
    const cv=document.createElement('canvas'), W=360, H=220; cv.width=W; cv.height=H; const E=cdEngine(cv,{keep:1}); if(!E.ok) return '';
    E.vw=W; E.vh=H; E.gl.viewport(0,0,W,H); const MOD=cdModels(E), ar=cdArenaMesh(E, th), HUM=[0,1].map(tm=>({g:cdHuman(E,CD_LOOKS(tm).guard), k:cdHuman(E,CD_LOOKS(tm).king)}));
    E.setCam([0,15,25],[0,0,1.5],0.62); E.begin(CD_THEME[th].sky, CD_THEME[th].lamps); E.lights([]); E.draw(ar,R3X.T(0,0,0),{}); const MM=(...a)=>a.reduce((m,x)=>R3X.mul(m,x));
    [[0,3.5,25.5,'p'],[0,14.5,25.5,'p'],[0,9,29,'k'],[1,3.5,6.5,'p'],[1,14.5,6.5,'p'],[1,9,3,'k']].forEach(([tm,x,z,tw])=>{ const k=tw==='k', X=cdX(x), Z=cdZ(z); const face=tm?0:Math.PI; E.draw(k?MOD.tower[tm].king:MOD.tower[tm].princess, MM(R3X.T(X,0,Z),R3X.Ry(face)), {}); if(k) E.draw(MOD.tower[tm].kcannon, MM(R3X.T(X+Math.sin(face)*0.85,2.93,Z+Math.cos(face)*0.85),R3X.Ry(face)), {});
      cdHumanDraw(E, k?HUM[tm].k:HUM[tm].g, MM(R3X.T(X-(k?Math.sin(face)*0.55:0),k?2.93:2.32,Z-(k?Math.cos(face)*0.55:0)),R3X.Ry(face),R3X.S(k?1.85*1.1:1.75*0.85)), {ph:0}); });
    const url=cv.toDataURL('image/jpeg',0.85); E.dispose(); CD_IMG[key]=url; return url; }

  // Karten-Portraits: Nahaufnahmen, damit man jede Karte sofort erkennt
  function cdPortraits(E, MOD, L, shot, hum, pose, MM){
    const fire=(pts,s,cols,a)=>{ E.add(true); E.dmask(false); pts.forEach((p,k)=>E.draw(E.quad,MM(R3X.T(p[0],p[1],p[2]),R3X.S(s*(p[3]||1))),{tex:E.soft,unlit:1,tint:R3X.col(cols[k%cols.length]),alpha:a||0.6})); E.add(false); E.dmask(true); };
    { const F=hum('skel'); CD_IMG.skel=shot([0,1.25,2.25],[0,0.95,0],0.62,()=>{ [[-0.5,-0.35,0.35],[0.5,-0.35,-0.35],[0,0.15,0]].forEach(([x,z,r],i)=>pose(F,MM(R3X.T(x,0,z),R3X.Ry(r),R3X.S(0.95)),{atk:i===2?0.3:null})); }); }
    { const F=hum('arch'); CD_IMG.arch=shot([0.15,1.35,1.75],[0,1.12,0],0.62,()=>{ pose(F,MM(R3X.T(0.55,0,-0.7),R3X.Ry(-0.25)),{ranged:1,atk:0.2}); pose(F,MM(R3X.T(-0.12,0,0),R3X.Ry(0.15)),{ranged:1,atk:0.2}); }); }
    { const F=hum('knight'); CD_IMG.knight=shot([0.15,1.3,2.15],[0,1.0,0],0.62,()=>pose(F,MM(R3X.Ry(0.25)),{atk:0.32})); }
    { const F=MOD.falafel[0]; CD_IMG.fly=shot([0,0.15,1.55],[0,0.02,0],0.62,()=>{ [[-0.5,0.25,-0.45,0.9],[0.5,0.32,-0.5,0.9],[0,-0.08,0.12,1.55]].forEach(([x,y,z,s])=>{ const Mb=MM(R3X.T(x,y,z),R3X.Ry(0.15),R3X.S(s)); E.draw(F.body,Mb,{}); E.draw(F.wing,MM(Mb,R3X.T(0.1,0.05,-0.02),R3X.Rz(0.55)),{}); E.draw(F.wing,MM(Mb,R3X.T(-0.1,0.05,-0.02),R3X.Ry(Math.PI),R3X.Rz(0.55)),{}); }); }); }
    { const F=hum('giant'); CD_IMG.giant=shot([0,1.55,1.85],[0,1.2,0],0.66,()=>pose(F,MM(R3X.Ry(0.2),R3X.Sv(1.25,1,1.25)),{atk:0.3})); }
    { const C=MOD.cannon[0]; CD_IMG.cannon=shot([0.2,1.55,2.3],[0,0.65,0],0.66,()=>{ E.draw(C.base,R3X.T(0,0,0),{}); E.draw(C.barrel,MM(R3X.T(0,0.78,0),R3X.Ry(1.15)),{}); fire([[0.86,0.9,0.36,1],[1.0,0.92,0.42,1.4]],0.3,['#ff8a1f','#ffd34d'],0.7); }); }
    CD_IMG.fireball=shot([0,0.1,2.3],[0,0,0],0.62,()=>{ fire(Array.from({length:16},(_,k)=>[-0.95+k*0.055, -0.6+k*0.045+Math.sin(k*1.7)*0.06, -0.3, 0.5+k*0.04]),0.5,['#ff3b1f','#ff8a1f','#ffd34d'],0.6); E.draw(MOD.chili,MM(R3X.T(0.15,0.15,0),R3X.Rz(0.65),R3X.Ry(Math.PI/2),R3X.S(0.95)),{emis:0.3}); fire([[0.42,0.38,0.1,1.2]],0.35,['#ffd34d'],0.5); });
    CD_IMG.arrows=shot([0,0.15,2.0],[0,0,0],0.62,()=>{ for(let k=0;k<9;k++) E.draw(MOD.skewer,MM(R3X.T(-0.8+k*0.2,0.45-((k*37)%5)*0.18,-((k*13)%3)*0.2),R3X.Rx(Math.PI/2-0.35),R3X.Rz(0.35),R3X.S(1.9)),{}); fire([[0,-0.75,0,2.5]],0.6,['#e8dcc0'],0.35); });
    CD_IMG.zap=shot([0,0,2.0],[0,0,0],0.62,()=>{ E.add(true); E.dmask(false); const pts=[[0.3,0.95],[-0.18,0.22],[0.14,0.16],[-0.3,-0.8],[0.24,0.02],[-0.06,0.06],[0.36,0.95]]; for(let k=0;k<pts.length-1;k++){ for(let q=0;q<7;q++){ const f=q/7, x=pts[k][0]+(pts[k+1][0]-pts[k][0])*f, y=pts[k][1]+(pts[k+1][1]-pts[k][1])*f; E.draw(E.quad,MM(R3X.T(x,y,0),R3X.S(0.5)),{tex:E.soft,unlit:1,tint:[0.5,1,1.2],alpha:0.85}); E.draw(E.quad,MM(R3X.T(x,y,0.05),R3X.S(0.18)),{tex:E.soft,unlit:1,tint:[1,1,1],alpha:1}); } } E.add(false); E.dmask(true); });
    { const F=hum('mage'); CD_IMG.mage=shot([0,1.5,1.85],[0,1.3,0],0.66,()=>pose(F,MM(R3X.Ry(0.3)),{cast:1})); }
    { const Gm=MOD.golem[0]; CD_IMG.golem=shot([0,1.75,3.3],[0,1.25,0],0.7,()=>{ const root=MM(R3X.Ry(0.3)); E.draw(Gm.body,root,{}); for(const sd of [-1,1]){ E.draw(Gm.leg,MM(root,R3X.T(sd*0.22,0.4,0.02)),{}); E.draw(Gm.arm,MM(root,R3X.T(sd*0.5,1.5,0),R3X.Rz(sd*0.15),R3X.Rx(sd>0?-1.2:0.2)),{}); } }); }
    { const F=hum('mega'); CD_IMG.mega=shot([0,1.45,1.9],[0,1.2,0],0.66,()=>pose(F,MM(R3X.Ry(-0.35)),{atk:0.25})); }
  }

  // ---------- Spielstand ----------
  const CD_KXP=[0,30,80,180,350,600,1000,1600,2500];
  const CD_UPXP=[4,5,6,10,25,50,100,200];
  const cdKLvl=xp=>{ let l=1; CD_KXP.forEach((v,i)=>{ if(xp>=v) l=i+1; }); return Math.min(9,l); };
  function codDefault(){ const c={v:1, tr:0, best:0, gold:150, gems:60, xp:0, cards:{}, deck:CD_ARENAS[0].unlock.slice(), boxes:[{t:'holz', id:'b0'},null,null,null], cyc:0, crowns:0, road:[], w:0, l:0, d:0, three:0, games:0, newC:[], arSeen:0};
    CD_ARENAS[0].unlock.forEach(id=>c.cards[id]={l:1,n:0});
    if(typeof MODDED!=='undefined' && MODDED){ c.gold=250000; c.gems=25000; }
    return c; }
  function codFix(c){ const d=codDefault(); if(!c||typeof c!=='object') return d; c=Object.assign(d, c);
    ['tr','best','gold','gems','xp','cyc','crowns','w','l','d','three','games','arSeen'].forEach(k=>{ c[k]=Math.max(0, Math.floor(+c[k]||0)); });
    if(!c.cards||typeof c.cards!=='object') c.cards={}; Object.keys(c.cards).forEach(id=>{ if(!cdCard(id)){ delete c.cards[id]; return; } const x=c.cards[id]; c.cards[id]={l:Math.max(1,Math.min(CD_MAXLVL, Math.floor(+x.l||1))), n:Math.max(0, Math.floor(+x.n||0))}; });
    CD_ARENAS[0].unlock.forEach(id=>{ if(!c.cards[id]) c.cards[id]={l:1,n:0}; });
    if(!Array.isArray(c.deck)) c.deck=[]; c.deck=c.deck.filter((id,i,a)=>c.cards[id] && a.indexOf(id)===i).slice(0,8); Object.keys(c.cards).forEach(id=>{ if(c.deck.length<8 && !c.deck.includes(id)) c.deck.push(id); });
    if(!Array.isArray(c.boxes)) c.boxes=[]; c.boxes=[0,1,2,3].map(i=>{ const b=c.boxes[i]; return b && CD_BOX[b.t] ? {t:b.t, id:String(b.id||('b'+i)), end:b.end?+b.end:undefined} : null; });
    c.kebux=Math.max(0, Math.floor(+c.kebux||0)); if(!Array.isArray(c.gc)) c.gc=[]; c.gc=c.gc.filter(g=>g && /^[A-Z0-9]{16}$/.test(g.c)).map(g=>({c:g.c, eur:+g.eur||10, kb:+g.kb||0, bonus:+g.bonus||0, t:+g.t||0, used:!!g.used, usedAt:g.usedAt}));
    if(!Array.isArray(c.road)) c.road=[]; if(!Array.isArray(c.newC)) c.newC=[]; c.crowns=Math.min(10,c.crowns); return c; }
  let cod=codDefault();
  const cdSave=()=>{ try{ saveCurrentAccount(); }catch(e){} };
  const cdAr=()=>cdArenaIdx(cod.tr);
  const cdRnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const cdNeed=id=>{ const c=cdCard(id), o=cod.cards[id]; if(!o||o.l>=CD_MAXLVL) return null; return {n:CD_RAR[c.rar].up[o.l-1], g:CD_GOLD[o.l-1]}; };
  // ---------- Icons ----------
  const CDI={
    gold:'<svg viewBox="0 0 24 24" class="cdI"><defs><radialGradient id="cdgG" cx="35%" cy="30%"><stop offset="0" stop-color="#fff6b0"/><stop offset=".55" stop-color="#ffc928"/><stop offset="1" stop-color="#c98a00"/></radialGradient></defs><circle cx="12" cy="12" r="10.5" fill="url(#cdgG)" stroke="#7a4d00" stroke-width="1.5"/><circle cx="12" cy="12" r="7" fill="none" stroke="#e0a400" stroke-width="1.4"/><path d="M9 8.5h4.2a2 2 0 010 4H10.5a2 2 0 000 4H15M12 7v10" stroke="#8a5a00" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
    gem:'<svg viewBox="0 0 24 24" class="cdI"><path d="M6 3h12l4 6-10 13L2 9z" fill="#36e07a" stroke="#0b5b2c" stroke-width="1.4" stroke-linejoin="round"/><path d="M2 9h20M8 3l4 6 4-6M12 9v13M6 3l-.5 6M18 3l.5 6" stroke="#0b5b2c" stroke-width=".9" fill="none" opacity=".55"/><path d="M7 4.5l-2.6 4h4z" fill="#c9ffd9" opacity=".8"/></svg>',
    tr:'<svg viewBox="0 0 24 24" class="cdI"><path d="M7 3h10v5a5 5 0 01-10 0z" fill="#ffcf2e" stroke="#7a4d00" stroke-width="1.4"/><path d="M7 5H3.5v1.5A3.5 3.5 0 007.5 10M17 5h3.5v1.5A3.5 3.5 0 0116.5 10" fill="none" stroke="#7a4d00" stroke-width="1.6"/><path d="M10.5 13h3l.5 4h-4z" fill="#e0a400" stroke="#7a4d00" stroke-width="1.2"/><rect x="7.5" y="17" width="9" height="4" rx="1" fill="#9a6a2a" stroke="#4a2a00" stroke-width="1.2"/><path d="M9 5v3" stroke="#fff7c2" stroke-width="1.6" stroke-linecap="round"/></svg>',
    elix:'<svg viewBox="0 0 24 30" class="cdI"><defs><radialGradient id="cdgE" cx="38%" cy="55%"><stop offset="0" stop-color="#ffb3ff"/><stop offset=".5" stop-color="#e13cff"/><stop offset="1" stop-color="#8a0fb0"/></radialGradient></defs><path d="M12 1.5C12 1.5 3 13 3 19a9 9 0 0018 0C21 13 12 1.5 12 1.5z" fill="url(#cdgE)" stroke="#3f0a4f" stroke-width="1.6"/><ellipse cx="8.5" cy="17" rx="2" ry="3.2" fill="#fff" opacity=".55"/></svg>',
    crown:(c)=>'<svg viewBox="0 0 24 20" class="cdI"><path d="M2 6l5 4 5-8 5 8 5-4-2 11H4z" fill="'+(c||'#ffd60a')+'" stroke="#1b1430" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="11" r="1.6" fill="#fff" opacity=".8"/><rect x="4" y="15" width="16" height="3" rx="1" fill="'+(c||'#ffd60a')+'" stroke="#1b1430" stroke-width="1.4"/></svg>'
  };
  const cdNum=n=>Number(n).toLocaleString('de-DE');
  // ---------- Karten-HTML ----------
  function cdCardHtml(id, o){ o=o||{}; const c=cdCard(id), own=cod.cards[id], img=CD_IMG[id], lvl=o.lvl||(own&&own.l)||1, need=own?cdNeed(id):null;
    const prog=own&&need?Math.min(1, own.n/need.n):own?1:0, up=own&&need&&own.n>=need.n;
    return '<div class="cdCard r-'+c.rar+(o.cls?' '+o.cls:'')+(o.locked?' locked':'')+(up&&!o.noUp?' canUp':'')+'" data-cid="'+id+'"'+(o.attr||'')+'>'+
      '<div class="cdArt" style="background:radial-gradient(circle at 50% 32%,'+CD_LOOK[id].bg[0]+' 0,'+CD_LOOK[id].bg[1]+' 100%)">'+(img?'<img src="'+img+'" alt="" draggable="false">':'<span class="cdEmo">'+c.ico+'</span>')+'<div class="cdName">'+CD_LOOK[id].sn+'</div></div>'+
      '<div class="cdCost">'+c.e+'</div>'+(o.noLvl?'':'<div class="cdLvl">'+(o.locked?'🔒':'Lv'+lvl)+'</div>')+
      (o.prog&&own?'<div class="cdProg'+(up?' full':'')+'"><i style="width:'+Math.round(prog*100)+'%"></i><span>'+(need?own.n+'/'+need.n:'MAX')+'</span></div>':'')+
      (o.newB?'<div class="cdNew">NEU!</div>':'')+'</div>'; }
  // ---------- App: Öffnen / Verlassen ----------
  const CDU={tab:'battle', open:false, swap:null};
  function cdOpen(){ try{ cod=codFix(cod); }catch(e){ cod=codDefault(); } CDU.open=true;
    if(CDB.B && !CDB.over){ cdBattleResume(); return; }
    cdLobby(); if(!CD_IMG._ok) setTimeout(()=>{ cdMakeImages(()=>{ const o=el('cdOver'); if(CDU.open && !CDB.B && (!o || !o.children.length)) cdLobby(); }); }, 60); }
  function cdLeave(){ CDU.open=false; if(CDB.B){ CDB.paused=true; cancelAnimationFrame(CDB.raf); CDB.raf=0; } }
  const cdRoot=()=>el('cdRoot');
  // ---------- Lobby ----------
  function cdTop(){ const k=cdKLvl(cod.xp), x0=CD_KXP[k-1]||0, x1=CD_KXP[k]||x0, pr=k>=9?1:(cod.xp-x0)/Math.max(1,x1-x0);
    return '<div class="cdTop"><button class="cdBack" id="cdBack">‹</button>'+
      '<div class="cdMe"><div class="cdKL">'+k+'</div><div class="cdMeT"><b>'+musEsc(agMyName())+'</b><div class="cdXp"><i style="width:'+Math.round(pr*100)+'%"></i></div></div></div>'+
      '<div class="cdRes"><span>'+CDI.gold+'<b>'+cdNum(cod.gold)+'</b></span><span>'+CDI.gem+'<b>'+cdNum(cod.gems)+'</b></span></div></div>'; }
  function cdNav(){ const T=[['shop','🛒','Shop'],['cards','🃏','Karten'],['battle','⚔️','Kampf'],['road','🏆','Pfad']];
    return '<div class="cdNav">'+T.map(t=>'<button class="'+(CDU.tab===t[0]?'on':'')+'" data-cdtab="'+t[0]+'"><i>'+t[1]+'</i><span>'+t[2]+'</span>'+(t[0]==='cards'&&(cod.newC.length||Object.keys(cod.cards).some(id=>{ const n=cdNeed(id); return n&&cod.cards[id].n>=n.n; }))?'<em></em>':'')+(t[0]==='road'&&CD_ROAD.some(r=>cod.best>=r.tr&&!cod.road.includes(r.tr))?'<em></em>':'')+'</button>').join('')+'</div>'; }
  function cdLobby(){ const R=cdRoot(); if(!R) return; const a=cdAr(), A=CD_ARENAS[a];
    let body='';
    if(CDU.tab==='battle') body=cdTabBattle(); else if(CDU.tab==='cards') body=cdTabCards(); else if(CDU.tab==='road') body=cdTabRoad(); else body=cdTabShop();
    R.innerHTML='<div class="cdLobby th-'+A.th+'">'+cdTop()+'<div class="cdBody" id="cdBody">'+body+'</div>'+cdNav()+'<div id="cdOver"></div></div>';
    el('cdBack').onclick=()=>openApp('home');
    R.querySelectorAll('[data-cdtab]').forEach(b=>b.onclick=()=>{ sfxTap(); CDU.tab=b.dataset.cdtab; CDU.swap=null; cdLobby(); });
    if(CDU.tab==='battle') cdBindBattle(); else if(CDU.tab==='cards') cdBindCards(); else if(CDU.tab==='road') cdBindRoad(); else cdBindShop();
    clearInterval(CDU.tick); CDU.tick=setInterval(()=>{ if(!CDU.open||CDB.B){ clearInterval(CDU.tick); return; } if(CDU.tab==='battle') cdBoxTick(); }, 1000); }
  function cdTabBattle(){ const a=cdAr(), A=CD_ARENAS[a], N=CD_ARENAS[a+1], img=CD_IMG._ok?cdArenaShot(A.th):'';
    const p=N?Math.max(0,Math.min(1,(cod.tr-A.tr)/(N.tr-A.tr))):1;
    let h='<div class="cdArena">'+(img?'<img src="'+img+'" alt="">':'<div class="cdArPh"></div>')+'<div class="cdBeta">BETA</div>'+
      '<div class="cdArInfo"><small>Arena '+(a+1)+'</small><b>'+A.n+'</b></div>'+
      '<div class="cdTrBar"><span class="cdTrN">'+CDI.tr+cdNum(cod.tr)+'</span><div class="cdTrP"><i style="width:'+Math.round(p*100)+'%"></i></div><span class="cdTrNext">'+(N?'Nächste Arena: '+N.tr:'Höchste Arena!')+'</span></div></div>';
    h+='<div class="cdTitle">Clash of Döner</div>'; try{ const x=evX('cod'); if(x>1) h+='<div class="cdEvChip">🔥 Event aktiv: <b>'+x+'X Trophäen</b> bei jedem Sieg!</div>'; }catch(e){}
    h+='<div class="cdBtns"><button class="cdBtn train" id="cdTrain"><i>🎯</i><span>Training</span><small>gegen leichte KI</small></button><button class="cdBtn go" id="cdGo"><span>KAMPF</span><small>'+CDI.tr+'Liga · Arena '+(a+1)+'</small></button></div>';
    // Kronen-Box
    h+='<div class="cdCrownBox'+(cod.crowns>=10?' ready':'')+'" id="cdCrownBox"><img src="'+(CD_IMG.box_krone||'')+'" alt=""><div><b>Kronen-Box</b><div class="cdCrP">'+Array.from({length:10},(_,i)=>'<i class="'+(i<cod.crowns?'on':'')+'">'+CDI.crown(i<cod.crowns?'#ffd60a':'#3a3f6a')+'</i>').join('')+'</div></div><span>'+(cod.crowns>=10?'ÖFFNEN!':cod.crowns+'/10')+'</span></div>';
    h+='<div class="cdSlots" id="cdSlots">'+cdSlotsHtml()+'</div>';
    h+='<div class="cdStats"><span>🏅 '+cod.w+' Siege</span><span>💀 '+cod.l+' Niederl.</span><span>👑👑👑 '+cod.three+'</span><span>🏆 Rekord '+cdNum(cod.best)+'</span></div>';
    if(typeof MODDED!=='undefined' && MODDED) h+='<div class="cdMod"><b>🛠 Test (Modded)</b><button data-cdmod="tr">🏆 +300</button><button data-cdmod="trm">🏆 −300</button><button data-cdmod="box">⏩ Boxen fertig</button><button data-cdmod="cards">🃏 Alle Karten</button><button data-cdmod="win">🎁 Box geben</button><button data-cdmod="reset">♻️ Reset</button></div>';
    return h; }
  function cdSlotsHtml(){ const now=Date.now(); const any=cod.boxes.some(b=>b&&b.end&&b.end>now);
    return cod.boxes.map((b,i)=>{ if(!b) return '<div class="cdSlot empty"><span>Freier Platz</span></div>'; const B=CD_BOX[b.t], img=CD_IMG['box_'+b.t]||'';
      let st; if(b.end && b.end<=now) st='<b class="open">ÖFFNEN!</b>'; else if(b.end) st='<b class="run">'+cdDur(b.end-now)+'</b><small>'+CDI.gem+cdGemCost(b.end-now)+'</small>'; else st=any?'<small>'+cdDur(B.min*60000)+'</small>':'<b class="tap">Freischalten</b><small>'+cdDur(B.min*60000)+'</small>';
      return '<div class="cdSlot b-'+b.t+(b.end&&b.end<=now?' ready':'')+(b.end&&b.end>now?' running':'')+'" data-slot="'+i+'"><img src="'+img+'" alt=""><div class="cdSlotN">'+B.n.replace(/-Box$/,'')+'</div><div class="cdSlotS">'+st+'</div></div>'; }).join(''); }
  function cdDur(ms){ const s=Math.max(0,Math.ceil(ms/1000)), h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60; return h?h+'h '+m+'m':m?m+'m'+(m<10&&x?' '+x+'s':''):x+'s'; }
  const cdGemCost=ms=>Math.max(1, Math.ceil(ms/60000/6));
  function cdBoxTick(){ const s=el('cdSlots'); if(s){ const h=cdSlotsHtml(); if(s._h!==h){ s._h=h; s.innerHTML=h; cdBindSlots(); } } }
  function cdBindSlots(){ document.querySelectorAll('#cdSlots [data-slot]').forEach(n=>n.onclick=()=>cdSlotTap(+n.dataset.slot)); }
  function cdBindBattle(){ el('cdGo').onclick=()=>cdMatch('ladder'); el('cdTrain').onclick=()=>cdMatch('train'); cdBindSlots(); el('cdSlots')._h=cdSlotsHtml();
    el('cdCrownBox').onclick=()=>{ if(cod.crowns<10){ showToast('👑 Sammle '+(10-cod.crowns)+' weitere Kronen in Kämpfen'); return; } cod.crowns=0; const r=cdBoxRoll('krone', cdAr()); cdSave(); cdBoxOpen('krone', r); };
    document.querySelectorAll('[data-cdmod]').forEach(b=>b.onclick=()=>{ const k=b.dataset.cdmod; sfxTap();
      if(k==='tr'){ cdTrophy(300); } if(k==='trm'){ cod.tr=Math.max(0,cod.tr-300); }
      if(k==='box') cod.boxes.forEach(x=>{ if(x){ x.end=Date.now()-1; } });
      if(k==='cards') CD_CARDS.forEach(c=>{ if(!cod.cards[c.id]) cod.cards[c.id]={l:1,n:0}; cod.cards[c.id].n+=40; });
      if(k==='win'){ const i=cod.boxes.findIndex(x=>!x); if(i<0) showToast('Alle Box-Plätze voll'); else cod.boxes[i]={t:CD_BOX_CYCLE[cod.cyc++%CD_BOX_CYCLE.length], id:'b'+Date.now()}; }
      if(k==='reset'){ clAsk('Clash of Döner zurücksetzen?','Trophäen, Karten und Boxen werden auf Anfang gesetzt.',[{label:'Zurücksetzen',cls:'danger',fn:()=>{ cod=codDefault(); cdSave(); cdLobby(); }},{label:'Abbrechen',cls:'ghost'}]); return; }
      cdSave(); cdLobby(); }); }
  function cdTrophy(d){ const a0=cdAr(); cod.tr=Math.max(0, cod.tr+d); cod.best=Math.max(cod.best, cod.tr); const a1=cdAr();
    if(a1>a0 && a1>cod.arSeen){ cod.arSeen=a1; const got=[]; for(let i=a0+1;i<=a1;i++) CD_ARENAS[i].unlock.forEach(id=>{ if(!cod.cards[id]){ cod.cards[id]={l:1,n:0}; got.push(id); if(!cod.newC.includes(id)) cod.newC.push(id); } }); CDU.newArena={a:a1, got}; } }
  function cdSlotTap(i){ const b=cod.boxes[i]; if(!b) return; const B=CD_BOX[b.t], now=Date.now();
    if(b.end && b.end<=now){ cod.boxes[i]=null; const r=cdBoxRoll(b.t, cdAr()); cdSave(); cdBoxOpen(b.t, r); return; }
    if(b.end){ const g=cdGemCost(b.end-now); clAsk(B.ico+' '+B.n, 'Noch '+cdDur(b.end-now)+'. Jetzt sofort für '+g+' 💎 öffnen?', [{label:'💎 '+g+' · Öffnen', cls:'gold', fn:()=>{ if(cod.gems<g){ showToast('💎 Nicht genug Edelsteine'); sfxError(); return; } cod.gems-=g; b.end=now-1; cdSlotTap(i); }},{label:'Abbrechen',cls:'ghost'}]); return; }
    const running=cod.boxes.some(x=>x&&x.end&&x.end>now);
    const g=cdGemCost(B.min*60000);
    clAsk(B.ico+' '+B.n, 'Freischalten dauert '+cdDur(B.min*60000)+'.'+(running?' Es wird schon eine andere Box freigeschaltet.':''), [
      ...(running?[]:[{label:'⏱️ Freischalten', cls:'gold', fn:()=>{ b.end=Date.now()+B.min*60000; sfxCoin(); cdSave(); cdBoxTick(); }}]),
      {label:'💎 '+g+' · Sofort öffnen', cls:running?'gold':'', fn:()=>{ if(cod.gems<g){ showToast('💎 Nicht genug Edelsteine'); sfxError(); return; } cod.gems-=g; b.end=Date.now()-1; cdSlotTap(i); }},{label:'Abbrechen',cls:'ghost'}]); }
  // ---------- Box-Inhalt ----------
  function cdBoxRoll(type, ar){ const B=CD_BOX[type], mul=1+ar*0.35, total=Math.max(4, Math.round(B.cards*mul*(0.9+Math.random()*0.2)));
    const gold=Math.round(cdRnd(B.gold[0],B.gold[1])*(1+ar*0.5)), gems=cdRnd(B.gems[0],B.gems[1]);
    const pool=cdUnlocked(cod.tr), by=r=>pool.filter(id=>cdCard(id).rar===r), pick=(arr,n)=>cdShuffle(arr).slice(0,n);
    const out=[]; const add=(id,n)=>{ if(n<=0) return; const o=out.find(x=>x.id===id); if(o) o.n+=n; else out.push({id,n}); };
    let rest=total; const L=by('l'), Ep=by('e'), Ra=by('r'), Co=by('c');
    if(L.length && (B.leg || Math.random()<(type==='magie'?0.05:type==='gold'?0.012:0.004))){ add(L[0],1); rest--; }
    const ep=(B.epic||0)+(Ep.length && Math.random()<(type==='gold'?0.35:type==='silber'?0.12:0.04)?1:0); if(Ep.length && ep){ add(pick(Ep,1)[0], ep); rest-=ep; }
    const ra=Math.round(rest*0.22); if(Ra.length && ra>0){ const s=pick(Ra, Math.min(Ra.length, ra>6?2:1)); s.forEach((id,i)=>add(id, i===s.length-1?ra-Math.floor(ra/s.length)*(s.length-1):Math.floor(ra/s.length))); rest-=ra; }
    if(Co.length && rest>0){ const k=Math.min(Co.length, rest>40?4:rest>15?3:2), s=pick(Co,k); let left=rest; s.forEach((id,i)=>{ const n=i===s.length-1?left:Math.max(1,Math.round(left*(0.3+Math.random()*0.25))); add(id,n); left-=n; }); }
    const R={gold, gems, cards:out.filter(x=>x.n>0), newIds:[]};
    // gleich gutschreiben (Animation ist nur Show)
    cod.gold+=gold; cod.gems+=gems; R.cards.forEach(x=>{ if(!cod.cards[x.id]){ cod.cards[x.id]={l:1,n:x.n-1}; R.newIds.push(x.id); if(!cod.newC.includes(x.id)) cod.newC.push(x.id); } else cod.cards[x.id].n+=x.n; });
    R.cards.sort((a,b)=>'clre'.indexOf(cdCard(a.id).rar)-'clre'.indexOf(cdCard(b.id).rar)); const ord={c:0,r:1,e:2,l:3}; R.cards.sort((a,b)=>ord[cdCard(a.id).rar]-ord[cdCard(b.id).rar]);
    return R; }
  function cdBoxOpen(type, R){ const O=el('cdOver')||cdRoot(); const B=CD_BOX[type]; let step=-1;
    const wrap=document.createElement('div'); wrap.className='cdBoxOv b-'+type; O.appendChild(wrap);
    const total=R.cards.reduce((s,x)=>s+x.n,0);
    const draw=()=>{ if(step<0){ wrap.innerHTML='<div class="cdRays"></div><div class="cdBoxT">'+B.n+'</div><img class="cdBoxImg shake" src="'+(CD_IMG['box_'+type]||'')+'" alt=""><div class="cdBoxHint">Tippen zum Öffnen</div>'; return; }
      if(step<R.cards.length){ const x=R.cards[step], c=cdCard(x.id), own=cod.cards[x.id], need=cdNeed(x.id), isNew=R.newIds.includes(x.id);
        wrap.innerHTML='<div class="cdRays r-'+c.rar+'"></div><img class="cdBoxImg open" src="'+(CD_IMG['boxo_'+type]||'')+'" alt=""><div class="cdBoxLeft">'+(R.cards.length-step-1)+'</div>'+
          '<div class="cdReveal r-'+c.rar+'">'+cdCardHtml(x.id,{noUp:1,newB:isNew})+'<div class="cdRvN">×'+x.n+'</div><div class="cdRvName">'+c.n+'</div><div class="cdRvRar">'+CD_RAR[c.rar].n+'</div>'+
          (need?'<div class="cdRvProg'+(own.n>=need.n?' full':'')+'"><i style="width:'+Math.min(100,Math.round(own.n/need.n*100))+'%"></i><span>'+own.n+'/'+need.n+(own.n>=need.n?' ⬆':'')+'</span></div>':'')+'</div>';
        if(c.rar==='l'||c.rar==='e') try{ sfxWin(); }catch(e){} else sfxOpen(); return; }
      wrap.innerHTML='<div class="cdRays"></div><div class="cdBoxT">Inhalt</div><div class="cdSum"><div class="cdSumR"><span>'+CDI.gold+'<b>+'+cdNum(R.gold)+'</b></span>'+(R.gems?'<span>'+CDI.gem+'<b>+'+R.gems+'</b></span>':'')+'<span>🃏 <b>'+total+'</b></span></div><div class="cdSumC">'+R.cards.map(x=>'<div class="cdSumI">'+cdCardHtml(x.id,{noUp:1,noLvl:1,newB:R.newIds.includes(x.id)})+'<b>×'+x.n+'</b></div>').join('')+'</div></div><button class="cdBtn go small" id="cdBoxOk"><span>Super!</span></button>';
      sfxCoin(); el('cdBoxOk').onclick=e=>{ e.stopPropagation(); wrap.remove(); cdLobby(); }; };
    wrap.onclick=()=>{ if(step>=R.cards.length) return; step++; draw(); };
    draw(); sfxOpen(); }
  // ---------- Karten / Deck ----------
  function cdAvg(){ return (cod.deck.reduce((s,id)=>s+cdCard(id).e,0)/Math.max(1,cod.deck.length)).toFixed(1); }
  function cdTabCards(){ const unl=cdUnlocked(cod.tr); let h='<div class="cdDeckH"><b>Dein Deck</b><span>'+CDI.elix+' Ø '+cdAvg()+'</span></div>';
    if(CDU.swap) h+='<div class="cdSwapHint">Tippe eine Karte im Deck an, um <b>'+cdCard(CDU.swap).n+'</b> einzusetzen <button id="cdSwapX">✕</button></div>';
    h+='<div class="cdDeck'+(CDU.swap?' swapping':'')+'">'+cod.deck.map(id=>cdCardHtml(id,{prog:1, newB:cod.newC.includes(id)})).join('')+'</div>';
    const coll=CD_CARDS.filter(c=>cod.cards[c.id] && !cod.deck.includes(c.id)), lock=CD_CARDS.filter(c=>!cod.cards[c.id]);
    h+='<div class="cdDeckH"><b>Sammlung</b><span>'+Object.keys(cod.cards).length+'/'+CD_CARDS.length+'</span></div><div class="cdColl">'+(coll.length?coll.map(c=>cdCardHtml(c.id,{prog:1, newB:cod.newC.includes(c.id)})).join(''):'<p class="cdEmpty">Alle deine Karten sind im Deck. Neue Karten gibt es in Döner-Boxen & neuen Arenen.</p>')+'</div>';
    if(lock.length) h+='<div class="cdDeckH"><b>Noch nicht gefunden</b></div><div class="cdColl">'+lock.map(c=>{ const ai=CD_ARENAS.findIndex(a=>a.unlock.includes(c.id)); return '<div class="cdLockW">'+cdCardHtml(c.id,{locked:1})+'<small>'+(unl.includes(c.id)?'In Boxen':'Arena '+(ai+1)+' · '+CD_ARENAS[ai].tr+'🏆')+'</small></div>'; }).join('')+'</div>';
    return h; }
  function cdBindCards(){ if(el('cdSwapX')) el('cdSwapX').onclick=()=>{ CDU.swap=null; cdLobby(); };
    document.querySelectorAll('#cdBody .cdCard[data-cid]').forEach(n=>n.onclick=()=>{ const id=n.dataset.cid; sfxTap();
      if(CDU.swap){ if(cod.deck.includes(id)){ const i=cod.deck.indexOf(id); cod.deck[i]=CDU.swap; CDU.swap=null; cdSave(); cdLobby(); showToast('🃏 Deck aktualisiert'); } return; }
      cdCardInfo(id); }); }
  function cdCardInfo(id){ const c=cdCard(id), own=cod.cards[id], need=own?cdNeed(id):null, lvl=own?own.l:1, m=cdLvlMul(lvl), m2=cdLvlMul(lvl+1);
    const ci=cod.newC.indexOf(id); if(ci>=0){ cod.newC.splice(ci,1); cdSave(); }
    const sp=c.sp>=1.7?'Sehr schnell':c.sp>=1.1?'Schnell':c.sp>=0.95?'Mittel':c.sp>0?'Langsam':'–', tg={ground:'Boden',air:'Luft',both:'Luft & Boden',bld:'Gebäude'}[c.tg]||'–';
    const up=v=>need?' <em>+'+Math.round(v*m2-v*m)+'</em>':'';
    const S=[]; if(c.t!=='spell'){ S.push(['❤️','Leben',Math.round(c.hp*m)+up(c.hp)]); S.push(['⚔️',c.splash?'Flächenschaden':'Schaden',Math.round(c.dmg*m)+up(c.dmg)]); S.push(['⏱️','Schlagtempo',c.hs+' s']); S.push(['🎯','Ziele',tg]); S.push(['📏','Reichweite',c.rng<1.5?'Nahkampf':c.rng]); if(c.t==='unit') S.push(['👟','Tempo',sp]); if(c.cnt>1) S.push(['👥','Anzahl','×'+c.cnt]); if(c.life) S.push(['⌛','Hält',c.life+' s']); if(c.dep) S.push(['🌙','Lande-Schaden',Math.round(c.dep.dmg*m)]); }
    else { S.push(['💥','Flächenschaden',Math.round(c.dmg*m)+up(c.dmg)]); S.push(['🏰','Turmschaden',Math.round(c.dmg*m*0.35)]); S.push(['⭕','Radius',c.rad]); if(c.stun) S.push(['⚡','Betäubung',c.stun+' s']); if(c.kb) S.push(['💨','Rückstoß','Ja']); }
    const O=document.createElement('div'); O.className='cdModal'; const inDeck=cod.deck.includes(id), canUp=own&&need&&own.n>=need.n;
    O.innerHTML='<div class="cdMBox r-'+c.rar+'"><button class="cdMX">✕</button><div class="cdMHead">'+cdCardHtml(id,{noUp:1, locked:!own})+'<div><div class="cdRar r-'+c.rar+'">'+CD_RAR[c.rar].n+'</div><h3>'+c.n+'</h3><div class="cdMLvl">'+(own?'Level '+lvl+(lvl>=CD_MAXLVL?' · MAX':''):'Noch nicht gefunden')+'</div>'+
      (own&&need?'<div class="cdRvProg'+(canUp?' full':'')+'"><i style="width:'+Math.min(100,Math.round(own.n/need.n*100))+'%"></i><span>'+own.n+'/'+need.n+'</span></div>':'')+'</div></div><p class="cdMDesc">'+c.desc+'</p>'+
      '<div class="cdMStats">'+S.map(s=>'<div><i>'+s[0]+'</i><small>'+s[1]+'</small><b>'+s[2]+'</b></div>').join('')+'</div>'+
      '<div class="cdMBtns">'+(own&&!inDeck?'<button class="cdBtn train small" id="cdUse"><span>Benutzen</span></button>':'')+(own&&need?'<button class="cdBtn '+(canUp?'go':'off')+' small" id="cdUp"><span>Verbessern</span><small>'+CDI.gold+cdNum(need.g)+'</small></button>':'')+'</div></div>';
    (el('cdOver')||cdRoot()).appendChild(O); const close=()=>O.remove(); O.onclick=e=>{ if(e.target===O) close(); }; O.querySelector('.cdMX').onclick=close;
    if(el('cdUse')) el('cdUse').onclick=()=>{ close(); CDU.swap=id; cdLobby(); };
    if(el('cdUp')) el('cdUp').onclick=()=>{ if(!canUp){ showToast('🃏 Du brauchst '+need.n+' Karten ('+own.n+' vorhanden)'); sfxError(); return; } if(cod.gold<need.g){ showToast('🪙 Nicht genug Gold'); sfxError(); return; }
      cod.gold-=need.g; own.n-=need.n; own.l++; const k0=cdKLvl(cod.xp); cod.xp+=CD_UPXP[own.l-2]||5; const k1=cdKLvl(cod.xp); sfxWin(); cdSave(); close(); cdLobby(); cdUpFx(id, k1>k0?k1:0); }; }
  function cdUpFx(id, kl){ const O=document.createElement('div'); O.className='cdUpFx'; O.innerHTML='<div class="cdRays"></div>'+cdCardHtml(id,{noUp:1})+'<b>Level '+cod.cards[id].l+'!</b>'+(kl?'<div class="cdKUp">👑 König-Level '+kl+'! Deine Türme sind stärker.</div>':''); (el('cdOver')||cdRoot()).appendChild(O); O.onclick=()=>O.remove(); setTimeout(()=>O.remove(), 2600); }
  // ---------- Trophäen-Pfad ----------
  function cdTabRoad(){ let h='<div class="cdRoadTop">'+CDI.tr+'<b>'+cdNum(cod.tr)+'</b><small>Rekord '+cdNum(cod.best)+'</small></div><div class="cdRoad">';
    const items=[]; CD_ARENAS.forEach((a,i)=>items.push({tr:a.tr, arena:i})); CD_ROAD.forEach(r=>{ if(!r.arena) items.push(Object.assign({},r)); }); items.sort((a,b)=>b.tr-a.tr||(a.arena!=null?-1:1));
    items.forEach(it=>{ const reached=cod.best>=it.tr;
      if(it.arena!=null){ const A=CD_ARENAS[it.arena]; h+='<div class="cdRA th-'+A.th+(reached?' on':'')+'"><div><small>Arena '+(it.arena+1)+' · '+A.tr+' 🏆</small><b>'+A.n+'</b><span>'+(A.unlock.length?'Neue Karten: '+A.unlock.map(id=>cdCard(id).ico+' '+cdCard(id).n).join(', '):'Die stärksten Gegner')+'</span></div>'+(reached?'<i>✔</i>':'<i>🔒</i>')+'</div>'; }
      else { const r=it.r, got=cod.road.includes(it.tr); const lab=r.gold?CDI.gold+cdNum(r.gold)+' Gold':r.gems?CDI.gem+r.gems+' Edelsteine':r.box?'<img src="'+(CD_IMG['box_'+r.box]||'')+'" alt="">'+CD_BOX[r.box].n:r.card?cdCard(r.card).ico+' '+cdCard(r.card).n:'';
        h+='<div class="cdRI'+(reached?' on':'')+(got?' got':'')+'"><span class="cdRT">'+it.tr+'</span><div class="cdRR">'+lab+'</div>'+(got?'<i>✔</i>':reached?'<button class="cdBtn go small" data-road="'+it.tr+'"><span>Holen</span></button>':'<i>🔒</i>')+'</div>'; } });
    return h+'</div>'; }
  function cdBindRoad(){ document.querySelectorAll('[data-road]').forEach(b=>b.onclick=()=>{ const tr=+b.dataset.road, R=CD_ROAD.find(x=>x.tr===tr); if(!R||cod.road.includes(tr)||cod.best<tr) return; cod.road.push(tr); const r=R.r; sfxCoin();
      if(r.gold){ cod.gold+=r.gold; showToast('🪙 +'+cdNum(r.gold)+' Gold'); } if(r.gems){ cod.gems+=r.gems; showToast('💎 +'+r.gems+' Edelsteine'); }
      if(r.card){ if(!cod.cards[r.card]){ cod.cards[r.card]={l:1,n:(r.n||1)-1}; cod.newC.push(r.card); } else cod.cards[r.card].n+=r.n||1; showToast('🃏 '+cdCard(r.card).n+' erhalten!'); }
      if(r.box){ cdSave(); cdBoxOpen(r.box, cdBoxRoll(r.box, cdAr())); }
      cdSave(); if(!r.box) cdLobby(); }); }
  // ---------- Shop ----------
  const CD_SHOP=[{k:'gold', box:'gold', gems:120},{k:'magie', box:'magie', gems:300},{k:'mega', box:'mega', gems:750},{k:'g1', gold:1000, gems:60},{k:'g2', gold:5000, gems:250},{k:'g3', gold:20000, gems:900}];
  function cdTabShop(){ let h=kbShopHtml()+'<div class="cdShopH">Döner-Boxen</div><div class="cdShop">'+CD_SHOP.filter(s=>s.box).map(s=>'<button class="cdOffer b-'+s.box+'" data-shop="'+s.k+'"><img src="'+(CD_IMG['box_'+s.box]||'')+'" alt=""><b>'+CD_BOX[s.box].n+'</b><span>'+CDI.gem+s.gems+'</span></button>').join('')+'</div>';
    h+='<div class="cdShopH">Gold</div><div class="cdShop">'+CD_SHOP.filter(s=>s.gold).map(s=>'<button class="cdOffer gold" data-shop="'+s.k+'"><div class="cdPile">'+CDI.gold+CDI.gold+CDI.gold+'</div><b>'+cdNum(s.gold)+' Gold</b><span>'+CDI.gem+s.gems+'</span></button>').join('')+'</div>';
    h+='<div class="cdShopH">Täglich gratis</div><div class="cdShop"><button class="cdOffer free" data-shop="free"><div class="cdPile">🎁</div><b>Gratis-Gold</b><span>'+(cdFreeReady()?'Abholen':'⏱️ '+cdDur(cod.freeAt-Date.now()))+'</span></button></div>';
    return h; }
  const cdFreeReady=()=>!cod.freeAt || Date.now()>=cod.freeAt;
  function cdBindShop(){ kbBind(); document.querySelectorAll('[data-shop]').forEach(b=>b.onclick=()=>{ const k=b.dataset.shop;
      if(k==='free'){ if(!cdFreeReady()){ showToast('⏱️ Morgen wieder'); return; } const g=50+cdAr()*40; cod.gold+=g; cod.freeAt=Date.now()+20*3600000; sfxCoin(); showToast('🪙 +'+g+' Gold'); cdSave(); cdLobby(); return; }
      const s=CD_SHOP.find(x=>x.k===k); if(!s) return; clAsk('Kaufen?', (s.box?CD_BOX[s.box].n:cdNum(s.gold)+' Gold')+' für '+s.gems+' 💎', [{label:'💎 '+s.gems+' · Kaufen', cls:'gold', fn:()=>{ if(cod.gems<s.gems){ showToast('💎 Nicht genug Edelsteine'); sfxError(); return; } cod.gems-=s.gems;
        if(s.box){ const r=cdBoxRoll(s.box, cdAr()); cdSave(); cdBoxOpen(s.box, r); } else { cod.gold+=s.gold; sfxCoin(); cdSave(); cdLobby(); } }},{label:'Abbrechen',cls:'ghost'}]); }); }

  // ---------- Matchmaking & Kampf ----------
  const CDB={B:null, V:null, raf:0, last:0, acc:0, sel:-1, drag:null, prev:null, over:false, paused:false, mode:'ladder', bot:null, hud:{}};
  function cdBotDeck(ar){ const pool=cdUnlocked(CD_ARENAS[ar].tr), pick=a=>a[Math.floor(Math.random()*a.length)], D=[];
    const tanks=pool.filter(id=>['giant','golem','mega','knight'].includes(id)), spells=pool.filter(id=>cdCard(id).t==='spell'), air=pool.filter(id=>['arch','fly','mage'].includes(id));
    [tanks, spells, air].forEach(a=>{ const x=pick(a.filter(id=>!D.includes(id))); if(x) D.push(x); });
    if(ar>=3 && pool.includes('mega') && !D.includes('mega') && Math.random()<0.6) D.push('mega');
    cdShuffle(pool).forEach(id=>{ if(D.length<8 && !D.includes(id) && !(cdCard(id).t==='spell' && D.filter(x=>cdCard(x).t==='spell').length>=2)) D.push(id); });
    cdShuffle(pool).forEach(id=>{ if(D.length<8 && !D.includes(id)) D.push(id); }); return D.slice(0,8); }
  function cdMatch(mode){ if(cod.deck.length<8){ showToast('🃏 Dein Deck braucht 8 Karten'); return; }
    const ar=cdAr(), A=CD_ARENAS[ar], train=mode==='train';
    const myK=cdKLvl(cod.xp), avg=cod.deck.reduce((t,id)=>t+cod.cards[id].l,0)/8, base=train?1:Math.max(1, Math.min(9, Math.round(avg)+(ar>=2&&Math.random()<0.35?1:0)));
    const eLvl={}; const deck=cdBotDeck(ar); deck.forEach(id=>eLvl[id]=Math.max(1,Math.min(9, base+(Math.random()<0.25?-1:0))));
    const skill=train?0.12:cod.games<3?0.2:Math.min(0.93, 0.28+ar*0.16+Math.random()*0.08);
    const pLvl={}; cod.deck.forEach(id=>pLvl[id]=cod.cards[id].l);
    const bot={name:train?'Trainer Tarik':CD_BOTS[Math.floor(Math.random()*CD_BOTS.length)], tr:train?0:Math.max(0, cod.tr+cdRnd(-60,60)), lvl:train?1:Math.max(1,Math.min(9,myK+(ar>=2&&Math.random()<0.35?1:0))), skill};
    CDB.mode=mode; CDB.bot=bot; CDB.theme=A.th;
    CDB.B=cdBattleNew({pDeck:cod.deck.slice(), eDeck:deck, pLvl, eLvl, pTower:myK, eTower:bot.lvl, skill});
    CDB.over=false; CDB.paused=false; CDB.sel=-1; CDB.drag=null; CDB.prev=null; CDB.acc=0; CDB.hud={}; CDB.banT=0; CDB.x2=false; CDB.result=null;
    cdBattleUi(); cdVs(); }
  function cdBattleUi(){ const R=cdRoot(), B=CDB.B, bot=CDB.bot;
    R.innerHTML='<div class="cdBattle th-'+CDB.theme+'">'+
      '<div class="cdBTop"><div class="cdPl red"><b>'+musEsc(bot.name)+'</b><small>'+(CDB.mode==='train'?'🎯 Training':CDI.tr+cdNum(bot.tr))+'</small></div><button class="cdPause" id="cdPause">⏸</button></div>'+
      '<div class="cdStage" id="cdStage"><div class="cdTime" id="cdTime"><small>Restzeit</small><b>3:00</b></div><div class="cdScore"><div class="red" id="cdCrR"></div><div class="blue" id="cdCrB"></div></div><div class="cdBanner" id="cdBanner"></div><div class="cdX2" id="cdX2"></div></div>'+
      '<div class="cdBBot"><div class="cdHand" id="cdHand"></div><div class="cdElix" id="cdElix"><div class="cdEDrop">'+CDI.elix+'<b id="cdEN">5</b></div><div class="cdEBar"><i id="cdEF"></i><div class="cdESeg">'+'<span></span>'.repeat(10)+'</div></div></div></div>'+
      '<div class="cdGhost" id="cdGhost"></div><div id="cdOver"></div></div>';
    const st=el('cdStage'); if(CDB.V) try{ CDB.V.dispose(); }catch(e){}
    CDB.V=cdView3(st, {theme:CDB.theme});
    if(!CDB.V.ok){ st.insertAdjacentHTML('beforeend','<div class="cdNoGl">⚠️ 3D (WebGL) wird auf diesem Gerät nicht unterstützt.</div>'); }
    el('cdPause').onclick=cdPauseMenu;
    st.addEventListener('pointerdown', cdStageDown);
    CDB.onRs=()=>{ if(CDB.V&&CDB.V.ok) CDB.V.fit(); }; window.removeEventListener('resize', CDB.onRsOld||(()=>{})); window.addEventListener('resize', CDB.onRs); CDB.onRsOld=CDB.onRs;
    cdHand(true); cdCrowns(); CDB.last=performance.now(); cancelAnimationFrame(CDB.raf); CDB.raf=requestAnimationFrame(cdLoop); }
  function cdBattleResume(){ if(!el('cdStage')){ cdBattleUi(); } CDB.paused=false; CDB.last=performance.now(); cancelAnimationFrame(CDB.raf); CDB.raf=requestAnimationFrame(cdLoop); }
  function cdVs(){ const O=el('cdOver'), bot=CDB.bot; if(!O) return; CDB.paused=true; const d=document.createElement('div'); d.className='cdVs';
    d.innerHTML='<div class="cdVsR"><b>'+musEsc(bot.name)+'</b><small>'+(CDB.mode==='train'?'Training':CDI.tr+cdNum(bot.tr))+' · Lvl '+bot.lvl+'</small></div><div class="cdVsX">VS</div><div class="cdVsB"><b>'+musEsc(agMyName())+'</b><small>'+CDI.tr+cdNum(cod.tr)+' · Lvl '+cdKLvl(cod.xp)+'</small></div>';
    O.appendChild(d);
    setTimeout(()=>{ d.classList.add('out'); setTimeout(()=>{ d.remove(); CDB.paused=false; cdBanner('KAMPF!', 'go'); cdSfx('start'); }, 380); }, 1700); }
  function cdBanner(t, cls){ const b=el('cdBanner'); if(!b) return; b.className='cdBanner show '+(cls||''); b.innerHTML=t; clearTimeout(CDB.banT); CDB.banT=setTimeout(()=>{ if(el('cdBanner')) el('cdBanner').className='cdBanner'; }, 1700); }
  function cdPauseMenu(){ if(CDB.over) return; CDB.paused=true; clAsk('⏸ Pause', CDB.mode==='train'?'Training verlassen?':'Wenn du aufgibst, zählt es als Niederlage.', [{label:'▶ Weiterspielen', cls:'gold', fn:()=>{ CDB.paused=false; CDB.last=performance.now(); }},{label:'🏳️ Aufgeben', cls:'danger', fn:()=>{ CDB.paused=false; cdKill(CDB.B, CDB.B.ents.find(e=>e.kind==='tower'&&e.tw==='k'&&e.team===0)); }}]); }
  // ---------- Hand, Elixier, Kronen ----------
  function cdHand(force){ const B=CDB.B, h=el('cdHand'); if(!h||!B) return; const sig=B.hand[0].join(',')+'|'+B.queue[0][0]+'|'+CDB.sel;
    if(!force && CDB.hud.hand===sig) return; CDB.hud.hand=sig; const nx=B.queue[0][0];
    h.innerHTML='<div class="cdNext"><small>Nächste</small>'+(nx?cdCardHtml(nx,{noUp:1,noLvl:1}):'')+'</div>'+B.hand[0].map((id,i)=>cdCardHtml(id,{noUp:1, lvl:B.lvl[0][id]||1, cls:'hc'+(CDB.sel===i?' sel':''), attr:' data-hi="'+i+'"'})+'').join('');
    h.querySelectorAll('[data-hi]').forEach(n=>{ n.addEventListener('pointerdown', e=>cdCardDown(e, +n.dataset.hi)); });
    CDB.hud.aff=null; cdElixHud(); }
  function cdElixHud(){ const B=CDB.B, e=B.elix[0], f=el('cdEF'); if(f) f.style.width=(e*10)+'%'; const n=Math.floor(e+1e-6);
    if(CDB.hud.en!==n){ CDB.hud.en=n; el('cdEN').textContent=n; }
    const full=e>=9.999; if(CDB.hud.full!==full){ CDB.hud.full=full; const X=el('cdElix'); if(X) X.classList.toggle('full', full); if(full) cdSfx('full'); }
    const aff=B.hand[0].map(id=>cdCard(id).e<=e+1e-6?1:0).join(''); if(CDB.hud.aff!==aff){ CDB.hud.aff=aff; document.querySelectorAll('#cdHand [data-hi]').forEach(c=>{ const i=+c.dataset.hi; c.classList.toggle('poor', aff[i]==='0'); }); }
    document.querySelectorAll('#cdHand [data-hi].poor').forEach(c=>{ const id=B.hand[0][+c.dataset.hi], need=cdCard(id).e; c.style.setProperty('--fill', Math.min(1,e/need)); }); }
  function cdCrowns(){ const B=CDB.B; const r=el('cdCrR'), b=el('cdCrB'); if(!r) return; const mk=(n,c)=>[0,1,2].map(i=>'<i class="'+(i<n?'on':'')+'">'+CDI.crown(i<n?c:'#2b2f4a')+'</i>').join('');
    r.innerHTML=mk(B.crowns[1],'#ff4d55')+'<b>'+B.crowns[1]+'</b>'; b.innerHTML='<b>'+B.crowns[0]+'</b>'+mk(B.crowns[0],'#3d8bff'); }
  // ---------- Eingabe: Karte ziehen oder antippen ----------
  function cdSnap(card, x, z){ if(card.t==='spell') return [Math.max(0.5,Math.min(CD_W-0.5,Math.round(x*4)/4)), Math.max(0.5,Math.min(CD_H-0.5,Math.round(z*4)/4))]; return [Math.max(0.5,Math.min(CD_W-0.5,Math.floor(x)+0.5)), Math.max(0.5,Math.min(CD_H-0.5,Math.floor(z)+0.5))]; }
  function cdBest(card, x, z){ const B=CDB.B; let [sx,sz]=cdSnap(card,x,z); if(cdCanPlace(B,0,card,sx,sz)) return {x:sx,z:sz,ok:true};
    if(card.t==='spell') return {x:sx,z:sz,ok:false};
    const tries=[]; const zz=Math.max(sz, CD_RIVER+1.5); tries.push([sx,zz]); for(const dx of [1,-1,2,-2]) tries.push([sx+dx,zz]); for(const dz of [1,-1,2,-2]) for(const dx of [0,1,-1]) tries.push([sx+dx,zz+dz]);
    const pk=[sx, Math.max(sz, 9.5)]; tries.unshift(pk);
    for(const [tx,tz] of tries){ const X=Math.max(0.5,Math.min(CD_W-0.5,tx)), Z=Math.max(0.5,Math.min(CD_H-0.5,tz)); if(cdCanPlace(B,0,card,X,Z)) return {x:X,z:Z,ok:true}; }
    return {x:sx,z:sz,ok:false}; }
  function cdStagePos(cx, cy){ const st=el('cdStage'); if(!st||!CDB.V||!CDB.V.ok) return null; const r=st.getBoundingClientRect(); if(cx<r.left||cx>r.right||cy<r.top||cy>r.bottom) return null; return CDB.V.toWorld(cx-r.left, cy-r.top); }
  function cdCardDown(e, hi){ if(CDB.over||CDB.paused) return; e.preventDefault(); e.stopPropagation(); try{ if(audioCtx && audioCtx.state==='suspended') audioCtx.resume(); }catch(_){}
    const B=CDB.B, card=cdCard(B.hand[0][hi]); CDB.sel=hi; CDB.drag={hi, sx:e.clientX, sy:e.clientY, moved:false, card}; cdHand(); sfxTap();
    const gh=el('cdGhost'); gh.innerHTML=cdCardHtml(card.id,{noUp:1,noLvl:1}); gh.style.display='none';
    const mv=ev=>cdPMove(ev), up=ev=>{ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); cdPUp(ev); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); }
  function cdPMove(e){ const d=CDB.drag; if(!d) return; if(Math.hypot(e.clientX-d.sx, e.clientY-d.sy)>10) d.moved=true; if(!d.moved) return;
    const w=cdStagePos(e.clientX, e.clientY-26), gh=el('cdGhost');
    if(w){ const b=cdBest(d.card, w[0], w[1]); CDB.prev=Object.assign({card:d.card}, b); gh.style.display='none'; }
    else { CDB.prev=null; const R=cdRoot().getBoundingClientRect(); gh.style.display='block'; gh.style.transform='translate('+(e.clientX-R.left-32)+'px,'+(e.clientY-R.top-48)+'px) rotate(-6deg)'; } }
  function cdPUp(e){ const d=CDB.drag; CDB.drag=null; const gh=el('cdGhost'); if(gh) gh.style.display='none'; if(!d) return;
    if(d.moved && CDB.prev){ const p=CDB.prev; CDB.prev=null; cdTryPlay(d.hi, p); return; }
    CDB.prev=null; if(d.moved){ CDB.sel=-1; cdHand(); } }
  function cdStageDown(e){ if(CDB.over||CDB.paused||CDB.sel<0||CDB.drag) return; const w=cdStagePos(e.clientX, e.clientY); if(!w) return; const card=cdCard(CDB.B.hand[0][CDB.sel]); cdTryPlay(CDB.sel, Object.assign({card}, cdBest(card, w[0], w[1]))); }
  function cdTryPlay(hi, p){ const B=CDB.B, card=p.card; if(!p.ok){ cdBanner('<small>Hier nicht möglich</small>', 'warn'); sfxError(); return; }
    if(B.elix[0]<card.e-1e-6){ const x=el('cdElix'); if(x){ x.classList.remove('nope'); void x.offsetWidth; x.classList.add('nope'); } sfxError(); return; }
    cdFlyCard(hi, p.x, p.z); if(cdPlay(B, 0, hi, p.x, p.z)){ CDB.sel=-1; cdHand(true); cdSfx(card.t==='spell'?'spell':'deploy'); } else sfxError(); }
  // ---------- Spielschleife ----------
  function cdLoop(ts){ const B=CDB.B; if(!B) return; CDB.raf=requestAnimationFrame(cdLoop); let dt=Math.min(0.1, Math.max(0,(ts-CDB.last)/1000)); CDB.last=ts; const run=!CDB.paused;
    if(run){ CDB.acc+=dt; let n=0; while(CDB.acc>=1/60 && n<8){ cdStep(B, 1/60); CDB.acc-=1/60; n++; cdEvents(); } }
    if(CDB.V && CDB.V.ok) CDB.V.render(B, run?dt:0, {drag:CDB.prev?{card:CDB.prev.card, x:CDB.prev.x, z:CDB.prev.z, ok:CDB.prev.ok}:CDB.sel>=0?{card:cdCard(B.hand[0][CDB.sel])}:null});
    cdElixHud(); cdHand();
    const tl=cdTimeLeft(B), s=Math.ceil(tl), tt=Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); if(CDB.hud.t!==tt){ CDB.hud.t=tt; const T=el('cdTime'); if(T){ T.innerHTML='<small>'+(B.phase==='ot'?'Verlängerung':'Restzeit')+'</small><b>'+tt+'</b>'; T.classList.toggle('hot', s<=10 || B.phase==='ot'); } if(s<=10 && s>0 && B.phase!=='end' && run) cdSfx('tick'); }
    const mul=cdElixMul(B); if(CDB.hud.mul!==mul){ CDB.hud.mul=mul; const X=el('cdX2'); if(X){ X.textContent=mul>1?'×'+mul+' Elixier':''; X.className='cdX2'+(mul>1?' on':''); } if(mul===2){ cdBanner('<small>60 Sekunden übrig</small>Elixier ×2!', 'x2'); } }
    if(B.phase==='end' && !CDB.over){ CDB.over=true; CDB.sel=-1; cdHand(true); setTimeout(cdBattleOver, 1600); } }
  function cdEvents(){ const B=CDB.B; if(!B.ev.length) return; B.ev.forEach(ev=>{ if(CDB.V&&CDB.V.ok) CDB.V.fx(ev, B);
      if(ev.t==='die' && ev.kind==='tower'){ cdSfx('tower'); setTimeout(()=>cdSfx(ev.team?'crown':'lost'), 500); cdFlyCrown(ev); if(ev.tw==='p' && CDB.B.phase!=='end') cdBanner(ev.team?'Turm zerstört! 👑':'<small>Dein Turm ist gefallen</small>', ev.team?'good':'bad'); if(ev.tw==='k') cdBanner(ev.team?'<small>König besiegt</small>3 KRONEN! 👑👑👑':'<small>Dein König ist gefallen</small>', ev.team?'go':'bad'); }
      if(ev.t==='ot') cdBanner('<small>Verlängerung · Elixier ×3</small>Nächster Turm gewinnt!', 'ot');
      if(ev.t==='boom') cdSfx(ev.card==='zap'?'zap':ev.card==='fireball'?'boom':'hit');
      if(ev.t==='land') cdSfx('land');
      if(ev.t==='cast' && ev.team===1) cdSfx('spell');
      if(ev.t==='deploy' && ev.team===1) cdSfx('deploy');
      if(ev.t==='impact') cdSfx(ev.kind==='ball'?'cannon':'shot');
      if(ev.t==='swing') cdSfx('hit'); }); B.ev.length=0; }
  // ---------- Ergebnis ----------
  function cdBattleOver(){ const B=CDB.B; if(!B) return; const w=B.winner, win=w===0, draw=w===-1, train=CDB.mode==='train', ar=cdAr();
    const res={win, draw, cr:B.crowns.slice(), dTr:0, gold:0, box:null, xp:0, crowns:0};
    if(!train){ cod.games++; if(win){ cod.w++; if(B.crowns[0]>=3) cod.three++; res.trX=(typeof evX==='function'?evX('cod'):1); res.dTr=Math.round(cdRnd(28,33)*res.trX); res.gold=10+ar*6+B.crowns[0]*3; const i=cod.boxes.findIndex(x=>!x); if(i>=0){ const t=CD_BOX_CYCLE[cod.cyc++%CD_BOX_CYCLE.length]; cod.boxes[i]={t, id:'b'+Date.now()}; res.box=t; } else res.boxFull=true; res.xp=5; }
      else if(draw){ cod.d++; res.gold=4+ar*2; } else { cod.l++; const floor=CD_ARENAS[ar].tr; res.dTr=-Math.min(Math.max(0,cod.tr-floor), ar===0?cdRnd(6,10):cdRnd(20,27)); res.gold=2; }
      const c0=cod.crowns; cod.crowns=Math.min(10, cod.crowns+B.crowns[0]); res.crowns=cod.crowns-c0; cdTrophy(res.dTr); }
    else { res.gold=win?5:1; }
    cod.gold+=res.gold; cod.xp+=res.xp; cdSave(); CDB.result=res;
    const O=el('cdOver'); if(!O) return; const d=document.createElement('div'); d.className='cdEnd '+(win?'win':draw?'draw':'lose');
    const crowns=(n,c)=>'<div class="cdEndCr">'+[0,1,2].map(i=>'<i class="'+(i<n?'on':'')+'" style="animation-delay:'+(0.5+i*0.25)+'s">'+CDI.crown(i<n?c:'#2b2f4a')+'</i>').join('')+'</div>';
    d.innerHTML='<div class="cdRays"></div><div class="cdEndT">'+(win?'SIEG!':draw?'UNENTSCHIEDEN':'NIEDERLAGE')+'</div>'+
      '<div class="cdEndP red"><b>'+musEsc(CDB.bot.name)+'</b>'+crowns(B.crowns[1],'#ff4d55')+'</div><div class="cdEndP blue"><b>'+musEsc(agMyName())+'</b>'+crowns(B.crowns[0],'#3d8bff')+'</div>'+
      '<div class="cdEndR">'+(train?'<span>🎯 Training – keine Trophäen</span>':'<span class="'+(res.dTr>=0?'up':'down')+'">'+CDI.tr+(res.dTr>=0?'+':'')+res.dTr+(res.trX>1?' <em class="cdX">'+res.trX+'X</em>':'')+'</span>')+'<span>'+CDI.gold+'+'+res.gold+'</span>'+(res.crowns?'<span>'+CDI.crown()+'+'+res.crowns+'</span>':'')+'</div>'+
      (res.box?'<div class="cdEndBox"><img src="'+(CD_IMG['box_'+res.box]||'')+'" alt=""><b>'+CD_BOX[res.box].n+'</b></div>':res.boxFull?'<div class="cdEndBox full">📦 Alle 4 Box-Plätze sind voll!</div>':'')+
      '<button class="cdBtn go small" id="cdEndOk"><span>OK</span></button>';
    O.appendChild(d); cdSfx(win?'win':draw?'tick':'lose');
    el('cdEndOk').onclick=()=>{ cdBattleClose(); }; }
  function cdBattleClose(){ cancelAnimationFrame(CDB.raf); CDB.raf=0; if(CDB.V) try{ CDB.V.dispose(); }catch(e){} CDB.V=null; CDB.B=null; CDB.over=false; window.removeEventListener('resize', CDB.onRs);
    CDU.tab='battle'; cdLobby(); if(CDU.newArena){ const n=CDU.newArena; CDU.newArena=null; cdArenaUp(n); } }
  function cdArenaUp(n){ const A=CD_ARENAS[n.a], O=document.createElement('div'); O.className='cdUpFx arena th-'+A.th;
    O.innerHTML='<div class="cdRays"></div><small>Neue Arena freigeschaltet!</small><b>Arena '+(n.a+1)+': '+A.n+'</b>'+(CD_IMG._ok?'<img class="cdArImg" src="'+cdArenaShot(A.th)+'" alt="">':'')+(n.got.length?'<div class="cdArNew">'+n.got.map(id=>cdCardHtml(id,{noUp:1,newB:1})).join('')+'</div><span>Neue Karten in deiner Sammlung!</span>':'')+'<button class="cdBtn go small"><span>Weiter</span></button>';
    (el('cdOver')||cdRoot()).appendChild(O); sfxWin(); O.querySelector('button').onclick=()=>O.remove(); }
  // ---------- Eigene Soundeffekte (WebAudio-Synthese, keine Fremd-Sounds) ----------
  const CDS={last:{}, nb:null};
  function cdSfx(k){ if(!soundOn) return; const now=performance.now(); if(CDS.last[k] && now-CDS.last[k]<({hit:70,shot:90,tick:300}[k]||40)) return; CDS.last[k]=now;
    try{ const c=ctx(), t=c.currentTime, out=c.createGain(); out.gain.value=0.9; out.connect(c.destination);
      const noise=(dur,f0,f1,vol,type)=>{ if(!CDS.nb){ const b=c.createBuffer(1,c.sampleRate*1.5,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; CDS.nb=b; }
        const s=c.createBufferSource(); s.buffer=CDS.nb; const f=c.createBiquadFilter(); f.type=type||'lowpass'; f.frequency.setValueAtTime(f0,t); f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur); const g=c.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t+dur+0.05); };
      const tone=(f0,f1,dur,vol,type,dl)=>{ const o=c.createOscillator(), g=c.createGain(), st=t+(dl||0); o.type=type||'sine'; o.frequency.setValueAtTime(f0,st); o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),st+dur); g.gain.setValueAtTime(0.0001,st); g.gain.linearRampToValueAtTime(vol,st+0.012); g.gain.exponentialRampToValueAtTime(0.0001,st+dur); o.connect(g); g.connect(out); o.start(st); o.stop(st+dur+0.05); };
      if(k==='deploy'){ tone(220,70,0.22,0.35,'sine'); noise(0.12,2400,300,0.18); }
      else if(k==='spell'){ noise(0.45,300,3800,0.22,'bandpass'); tone(500,900,0.3,0.06,'triangle'); }
      else if(k==='boom'){ noise(0.9,1600,60,0.55); tone(90,35,0.6,0.5,'sine'); }
      else if(k==='zap'){ noise(0.25,6000,1500,0.25,'highpass'); tone(1400,300,0.18,0.12,'sawtooth'); }
      else if(k==='land'){ tone(120,40,0.5,0.55,'sine'); noise(0.6,900,80,0.4); tone(660,1320,0.25,0.08,'triangle',0.05); }
      else if(k==='hit'){ noise(0.07,3200,900,0.12,'bandpass'); }
      else if(k==='shot'){ tone(900,500,0.07,0.07,'square'); }
      else if(k==='cannon'){ noise(0.25,900,120,0.3); tone(140,60,0.2,0.25,'sine'); }
      else if(k==='tower'){ noise(1.3,1200,50,0.6); tone(70,30,1.0,0.5,'sine'); }
      else if(k==='crown'){ [784,988,1175,1568].forEach((f,i)=>tone(f,f,0.22,0.16,'triangle',i*0.08)); }
      else if(k==='lost'){ [392,330,262].forEach((f,i)=>tone(f,f*0.98,0.3,0.15,'sawtooth',i*0.14)); }
      else if(k==='tick'){ tone(1800,1800,0.04,0.12,'square'); }
      else if(k==='full'){ tone(880,1320,0.12,0.06,'sine'); }
      else if(k==='win'){ [523,659,784,1047,1319].forEach((f,i)=>tone(f,f,0.32,0.17,'triangle',i*0.11)); tone(1047,1047,0.9,0.12,'sine',0.6); }
      else if(k==='lose'){ [494,440,392,311].forEach((f,i)=>tone(f,f*0.97,0.36,0.15,'triangle',i*0.18)); }
      else if(k==='start'){ [392,523,659].forEach((f,i)=>tone(f,f,0.18,0.15,'square',i*0.09)); tone(784,784,0.5,0.15,'triangle',0.3); }
    }catch(e){} }
  // Karte fliegt aus der Hand aufs Feld
  function cdFlyCard(hi, x, z){ try{ const src=document.querySelector('#cdHand [data-hi="'+hi+'"]'), st=el('cdStage'), R=cdRoot(); if(!src||!st||!CDB.V||!CDB.V.ok) return; const a=src.getBoundingClientRect(), r=R.getBoundingClientRect(), s=st.getBoundingClientRect(), q=CDB.V.toScreen(x,0.5,z); if(!q) return;
      const f=document.createElement('div'); f.className='cdFly'; f.innerHTML=src.outerHTML; f.style.left=(a.left-r.left)+'px'; f.style.top=(a.top-r.top)+'px'; f.style.width=a.width+'px'; R.appendChild(f);
      const dx=s.left-r.left+q[0]-(a.left-r.left)-a.width/2, dy=s.top-r.top+q[1]-(a.top-r.top)-a.height/2;
      requestAnimationFrame(()=>{ f.style.transform='translate('+dx+'px,'+dy+'px) scale(.25) rotate(8deg)'; f.style.opacity='0'; }); setTimeout(()=>f.remove(), 420); }catch(e){} }
  // Krone fliegt vom zerstörten Turm zur Anzeige
  function cdFlyCrown(ev){ try{ const st=el('cdStage'), R=cdRoot(), dst=el(ev.team?'cdCrB':'cdCrR'); if(!st||!dst||!CDB.V||!CDB.V.ok) return; const q=CDB.V.toScreen(ev.x,3,ev.z); if(!q) return; const r=R.getBoundingClientRect(), s=st.getBoundingClientRect(), d=dst.getBoundingClientRect();
      const f=document.createElement('div'); f.className='cdFlyCr'; f.innerHTML=CDI.crown(ev.team?'#3d8bff':'#ff4d55'); f.style.left=(s.left-r.left+q[0]-22)+'px'; f.style.top=(s.top-r.top+q[1]-22)+'px'; R.appendChild(f);
      setTimeout(()=>{ f.style.transform='translate('+(d.left-s.left-q[0]+d.width/2)+'px,'+(d.top-s.top-q[1]+d.height/2)+'px) scale(.45)'; }, 650); setTimeout(()=>{ f.remove(); cdCrowns(); dst.classList.remove('bump'); void dst.offsetWidth; dst.classList.add('bump'); }, 1400); }catch(e){} }
