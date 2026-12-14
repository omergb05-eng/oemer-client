  // ======= Karriere ohne Pay-to-Win: Energie (lädt sich auf) + XP-Level + Skillpunkte =======
  const CAR_EN_MS = 3000;            // +1 Energie alle 3 Sekunden (wie Fitness beim Fußballer)
  const CAR_PTS_PER_LVL = 2, CAR_SK_MAX = 10;
  function carXpNeed(l){ return 30+20*l; }
  function carEn(p, max){
    const now=Date.now(); if(!(p.enTs>0)) p.enTs=now;
    if(!(p.en>=0)) p.en=max;
    if(p.en<max) p.en=Math.min(max, p.en+(now-p.enTs)/CAR_EN_MS); else p.en=max;
    p.enTs=now; return p.en;
  }
  function carGainXp(p, xp){ p.xp+=xp; let ups=0; while(p.xp>=carXpNeed(p.lvl)){ p.xp-=carXpNeed(p.lvl); p.lvl++; p.pts+=CAR_PTS_PER_LVL; ups++; } return ups; }
  function carHudUpdate(id, p, maxEn, enLabel, onPts){
    const box=el(id); if(!box) return;
    if(!box._r){
      box.innerHTML='<div class="chLvl"><b></b><small>LEVEL</small></div><div class="chBars"><div class="chRow"><span>⭐ XP</span><span class="cx"></span></div><div class="chBar xp"><i></i></div><div class="chRow"><span class="cel"></span><span class="ce"></span></div><div class="chBar en"><i></i></div></div><button class="chPts"></button>';
      box._r={lvl:box.querySelector('.chLvl'), b:box.querySelector('.chLvl b'), cx:box.querySelector('.cx'), xpI:box.querySelector('.chBar.xp i'),
        cel:box.querySelector('.cel'), ce:box.querySelector('.ce'), enI:box.querySelector('.chBar.en i'), pts:box.querySelector('.chPts')};
      box._r.pts.addEventListener('click', onPts);
    }
    const r=box._r, en=carEn(p,maxEn), need=carXpNeed(p.lvl);
    r.b.textContent=p.lvl; r.lvl.style.setProperty('--p', Math.round(p.xp/need*100));
    r.cx.textContent=Math.floor(p.xp)+' / '+need; r.xpI.style.width=Math.min(100,p.xp/need*100)+'%';
    r.cel.textContent=enLabel; r.ce.textContent=Math.floor(en)+' / '+maxEn; r.enI.style.width=Math.min(100,en/maxEn*100)+'%';
    r.pts.style.display=p.pts>0?'':'none'; r.pts.textContent='+'+p.pts+' Punkte';
  }
  function carSkillCard(sk, L, tier, pic, canUp, onUp, cls){
    const card=document.createElement('div'); card.className='skCard'+(cls?' '+cls:'');
    let seg=''; for(let i=0;i<CAR_SK_MAX;i++) seg+='<i class="'+(i<L?'on':'')+'"></i>';
    card.innerHTML='<div class="skIc">'+(pic||sk.icon)+'</div><div class="skInfo"><b>'+sk.icon+' '+sk.label+'</b><span class="skLv">Stufe '+L+'/'+CAR_SK_MAX+'</span>'+
      '<div class="skSeg">'+seg+'</div><div class="skTier">'+tier+'</div><div class="skDesc">'+sk.desc+'</div></div>';
    const b=document.createElement('button'); b.className='skBtn'; b.setAttribute('aria-label', sk.label+' verbessern');
    if(L>=CAR_SK_MAX){ b.textContent='✓'; b.disabled=true; } else { b.textContent='+'; b.disabled=!canUp; b.addEventListener('click', onUp); }
    card.appendChild(b); return card;
  }
  const carFmt = n=>Math.round(n).toLocaleString('de-DE');

  // ------- Influencer: Kanal aufbauen mit Energie, Level & Skills (kein Geld ausgeben) -------
  const HW_CATEGORIES = [
    {key:'gpu', label:'GPU', icon:'🎮'},
    {key:'cpu', label:'CPU', icon:'🧠'},
    {key:'mainboard', label:'Mainboard', icon:'🔌'},
    {key:'case', label:'Gehäuse', icon:'🖥️'},
    {key:'webcam', label:'Webcam', icon:'📷'},
    {key:'mic', label:'Mikrofon', icon:'🎙️'}
  ];
  const HARDWARE = {
    gpu: [
      {key:'gt1030', name:'GeForce GT 1030', price:60, power:5},
      {key:'gtx1650', name:'GeForce GTX 1650', price:150, power:12},
      {key:'rtx3050', name:'GeForce RTX 3050', price:220, power:20},
      {key:'rtx3060', name:'GeForce RTX 3060', price:320, power:30},
      {key:'rtx4060', name:'GeForce RTX 4060', price:380, power:38},
      {key:'rtx4070', name:'GeForce RTX 4070', price:600, power:50},
      {key:'rtx4070tis', name:'GeForce RTX 4070 Ti Super', price:850, power:62},
      {key:'rtx4080s', name:'GeForce RTX 4080 Super', price:1100, power:75},
      {key:'rtx4090', name:'GeForce RTX 4090', price:1800, power:90},
      {key:'rtx5090', name:'GeForce RTX 5090', price:2400, power:100}
    ],
    cpu: [
      {key:'pentiumg', name:'Intel Pentium Gold', price:60, power:5},
      {key:'ryzen3', name:'Ryzen 3 4100', price:90, power:12},
      {key:'ryzen5600', name:'Ryzen 5 5600', price:150, power:25},
      {key:'i5_13400f', name:'Core i5-13400F', price:210, power:32},
      {key:'ryzen7600x', name:'Ryzen 5 7600X', price:280, power:42},
      {key:'i7_13700k', name:'Core i7-13700K', price:400, power:55},
      {key:'ryzen7800x3d', name:'Ryzen 7 7800X3D', price:450, power:65},
      {key:'i9_14900k', name:'Core i9-14900K', price:600, power:78},
      {key:'ryzen7950x3d', name:'Ryzen 9 7950X3D', price:700, power:88},
      {key:'threadripper', name:'Threadripper 7970X', price:2200, power:100}
    ],
    mainboard: [
      {key:'h510', name:'H510', price:60, power:5},
      {key:'b450m', name:'B450M', price:80, power:10},
      {key:'b550', name:'B550', price:120, power:18},
      {key:'b660', name:'B660', price:150, power:25},
      {key:'x570', name:'X570', price:220, power:35},
      {key:'z690', name:'Z690', price:260, power:45},
      {key:'b650e', name:'B650E', price:300, power:55},
      {key:'z790', name:'Z790', price:380, power:65},
      {key:'x670e', name:'X670E', price:450, power:78},
      {key:'trx50', name:'TRX50', price:900, power:100}
    ],
    case: [
      {key:'basiccase', name:'Einfaches Tower-Gehäuse', price:30, power:5},
      {key:'h510case', name:'NZXT H510', price:70, power:15},
      {key:'c4000d', name:'Corsair 4000D', price:100, power:25},
      {key:'meshify', name:'Fractal Design Meshify', price:130, power:35},
      {key:'o11d', name:'Lian Li O11 Dynamic', price:160, power:45},
      {key:'h7flow', name:'NZXT H7 Flow', price:180, power:55},
      {key:'c5000d', name:'Corsair 5000D Airflow', price:220, power:65},
      {key:'hytey60', name:'Hyte Y60', price:280, power:78},
      {key:'o11vision', name:'Lian Li O11 Vision', price:350, power:90},
      {key:'customwk', name:'Custom-Wasserkühlung Case', price:600, power:100}
    ],
    webcam: [
      {key:'laptopcam', name:'Standard-Laptop-Cam', price:10, power:5},
      {key:'c270', name:'Logitech C270', price:25, power:15},
      {key:'c920', name:'Logitech C920', price:70, power:30},
      {key:'kiyo', name:'Razer Kiyo', price:90, power:40},
      {key:'brio500', name:'Logitech Brio 500', price:110, power:45},
      {key:'facecam', name:'Elgato Facecam', price:180, power:60},
      {key:'facecampro', name:'Elgato Facecam Pro (4K)', price:300, power:75},
      {key:'zv1', name:'Sony ZV-1 als Webcam', price:500, power:82},
      {key:'a6400', name:'Sony Alpha a6400 Setup', price:900, power:92},
      {key:'bmcc', name:'Blackmagic Cinema Camera Setup', price:2000, power:100}
    ],
    mic: [
      {key:'headsetmic', name:'Headset-Mikrofon', price:10, power:5},
      {key:'fifine', name:'Fifine K669', price:30, power:15},
      {key:'snowball', name:'Blue Snowball', price:50, power:25},
      {key:'yeti', name:'Blue Yeti', price:100, power:40},
      {key:'wave3', name:'Elgato Wave:3', price:130, power:50},
      {key:'ntusb', name:'Rode NT-USB+', price:170, power:62},
      {key:'mv7', name:'Shure MV7', price:250, power:75},
      {key:'podmic', name:'Rode PodMic + Interface', price:300, power:82},
      {key:'sm7b', name:'Shure SM7B + GoXLR', price:550, power:92},
      {key:'u87', name:'Neumann U87 Setup', price:3000, power:100}
    ]
  };
  const CONTENT_CATEGORIES = [
    {key:'justchatting', label:'Just Chatting', icon:'💬', mult:1.0},
    {key:'esports', label:'E-Sports', icon:'🎮', mult:1.3},
    {key:'irl', label:'IRL', icon:'🚶', mult:0.9},
    {key:'kochen', label:'Kochen', icon:'🍳', mult:0.95},
    {key:'musik', label:'Musik', icon:'🎵', mult:1.1},
    {key:'kunst', label:'Kunst', icon:'🎨', mult:0.85}
  ];
  const PLAY_BUTTON_ACHS = [
    {icon:'📻', label:'Erste 100 Abonnenten', req:100},
    {icon:'▶️', label:'Play-Button (1.000 Abos)', req:1000},
    {icon:'🥈', label:'Silberner Play-Button (10.000 Abos)', req:10000},
    {icon:'🥇', label:'Goldener Play-Button (100.000 Abos)', req:100000},
    {icon:'💎', label:'Diamant Play-Button (1.000.000 Abos)', req:1000000}
  ];
  const TROPHY_ACHS = [
    {icon:'🏆', label:'Erster Stream', check:s=>s.totalStreams>=1},
    {icon:'🎬', label:'Erstes Video', check:s=>s.totalVideos>=1},
    {icon:'🏅', label:'10 Streams gemacht', check:s=>s.totalStreams>=10},
    {icon:'🏅', label:'50 Streams gemacht', check:s=>s.totalStreams>=50},
    {icon:'🏆', label:'200 Streams gemacht', check:s=>s.totalStreams>=200},
    {icon:'🎥', label:'25 Videos hochgeladen', check:s=>s.totalVideos>=25},
    {icon:'👀', label:'10.000 Zuschauer insgesamt', check:s=>s.totalViewersEver>=10000},
    {icon:'👀', label:'100.000 Zuschauer insgesamt', check:s=>s.totalViewersEver>=100000}
  ];

  // Produktfotos (Unsplash) – teils ähnliche Modelle; ohne Treffer das neutrale Foto der Kategorie, offline das Emoji
  const HW_PHOTOS = {
    'rtx3050':'photo-1555618254-84e2cf498b01',
    'rtx3060':'photo-1555618565-9f2b0323a10d',
    'rtx4060':'photo-1706954867029-3798018ae194',
    'rtx4070':'photo-1706954867029-3798018ae194',
    'rtx4070tis':'photo-1706954777655-7cb60eb69f51',
    'rtx4080s':'photo-1706954777655-7cb60eb69f51',
    'rtx4090':'photo-1621164071312-67bb68821b3f',
    'rtx5090':'photo-1621164071312-67bb68821b3f',
    'generic_gpu':'photo-1662221222462-5ba29f257d0a',
    'pentiumg':'photo-1540829917886-91ab031b1764',
    'ryzen3':'photo-1629725413175-396025477a04',
    'ryzen5600':'photo-1645563258082-a6ba37e2a78b',
    'i5_13400f':'photo-1555617778-02518510b9fa',
    'ryzen7600x':'photo-1645563314118-e887c278209a',
    'i7_13700k':'photo-1555617981-dac3880eac6e',
    'ryzen7800x3d':'photo-1591799264318-7e6ef8ddb7ea',
    'i9_14900k':'photo-1555616635-96c8fef588c1',
    'ryzen7950x3d':'photo-1753097617151-b8994eb0bb3e',
    'generic_cpu':'photo-1494083306499-e22e4a457632',
    'b450m':'photo-1623181748498-f29149fd4214',
    'b550':'photo-1741392076086-397a784e6cf5',
    'b660':'photo-1555617766-c94804975da3',
    'x570':'photo-1589749807521-dd6bc0d4f75d',
    'z690':'photo-1678722262926-0e85e2f66963',
    'b650e':'photo-1742477012584-3f6114df1f2a',
    'z790':'photo-1678722262926-0e85e2f66963',
    'x670e':'photo-1650526569688-4a655df65834',
    'trx50':'photo-1759765004340-6a4174a451ae',
    'generic_mainboard':'photo-1712701815718-29f5fe510c0e',
    'basiccase':'photo-1756576630197-875e7632b19c',
    'h510case':'photo-1588587921053-453ee6651233',
    'c4000d':'photo-1597872200969-2b65d56bd16b',
    'o11d':'photo-1736457833722-35cf6dd38deb',
    'h7flow':'photo-1588587921053-453ee6651233',
    'c5000d':'photo-1597872200969-2b65d56bd16b',
    'o11vision':'photo-1736457833722-35cf6dd38deb',
    'customwk':'photo-1587202372775-e229f172b9d7',
    'generic_case':'photo-1755182528946-1dad8a79f44d',
    'laptopcam':'photo-1612853326077-435706dfd0c3',
    'c270':'photo-1626581806599-d12b0bbd4225',
    'c920':'photo-1626581795188-8efb9a00eeec',
    'brio500':'photo-1626581795188-8efb9a00eeec',
    'a6400':'photo-1614272660397-487cf606be4a',
    'bmcc':'photo-1589872307379-0ffdf9829123',
    'generic_webcam':'photo-1760348213920-d2a90ed705fd',
    'headsetmic':'photo-1747399113235-8f0a9b87a0af',
    'fifine':'photo-1674644859619-a290ef8c70e4',
    'snowball':'photo-1617977469931-5fc2a0cd2d41',
    'yeti':'photo-1650564416148-41a34875cc2b',
    'ntusb':'photo-1586894608265-bc4474cc34ae',
    'mv7':'photo-1662459109819-bda9990664c6',
    'podmic':'photo-1645959227834-05f9bab8d38a',
    'sm7b':'photo-1643561168149-c87b14f3abd7',
    'u87':'photo-1776938734330-0115e71fa69d',
    'generic_mic':'photo-1660631228116-b3643559f611'
  };
  const hwImgFailed=new Set();
  function hwPicHtml(cat, item){
    const catObj=HW_CATEGORIES.find(c=>c.key===cat); const icon=catObj?catObj.icon:'🖥️';
    let k=item&&HW_PHOTOS[item.key] ? item.key : 'generic_'+cat;
    if(!HW_PHOTOS[k] || hwImgFailed.has(k)) return icon;
    return '<img src="https://images.unsplash.com/'+HW_PHOTOS[k]+'?auto=format&fit=crop&crop=entropy&w=200&h=200&q=70" alt="'+(item?item.name:cat)+'" loading="lazy" decoding="async" data-ic="'+icon+'" data-hw="'+k+'">';
  }
  function findHw(cat,key){ return (HARDWARE[cat]||[]).find(h=>h.key===key); }
  function subscriberRankTitle(){
    if(subscribers>=1000000) return '👑 Meistabonnierter Creator!';
    if(subscribers>=250000) return '🌍 Weltweit bekannt';
    if(subscribers>=50000) return '⭐ Star-Status';
    if(subscribers>=10000) return '📈 Bekannt in der Szene';
    if(subscribers>=1000) return '🚀 Aufsteiger';
    if(subscribers>=100) return '🌱 Anfänger';
    return 'Unbekannt';
  }

  const INF_SKILLS = [
    {key:'setup', icon:'🖥️', label:'Streaming-PC', desc:'Mehr Leistung = flüssigerer Stream und mehr neue Zuschauer.'},
    {key:'cam', icon:'🎥', label:'Kamera & Ton', desc:'Besseres Bild & Ton: mehr Zuschauer werden zu Abonnenten.'},
    {key:'edit', icon:'✂️', label:'Schnitt & Thumbnails', desc:'Videos werden deutlich öfter geklickt.'},
    {key:'charisma', icon:'💬', label:'Charisma', desc:'Mehr Spenden und mehr Abos aus dem Chat.'},
    {key:'stamina', icon:'🔋', label:'Ausdauer', desc:'+10 maximale Energie pro Stufe.'}
  ];
  const INF_EDIT_TIERS=['Handy-App-Schnitt','CapCut-Basics','Premiere-Grundkurs','Eigene Thumbnails','Jump-Cuts & Memes','Color Grading','Motion Graphics','Storytelling-Profi','Viral-Thumbnail-Formel','Top-Creator-Workflow'];
  const INF_CHA_TIERS=['Locker','Unterhaltsam','Schlagfertig','Community-Liebling','Hype-Master','Entertainer','Rampensau','Chat-Legende','Kult-Streamer','Internet-Ikone'];
  const INF_ACT = {
    stream:{en:20, dur:5200, xp:12, label:'Stream'},
    video:{en:30, dur:6500, xp:18, label:'Video'},
    collab:{en:40, dur:6000, xp:25, label:'Collab'}
  };
  const INF_CAT_BG = {
    justchatting:'radial-gradient(120% 90% at 30% 15%,#4a2f8a,#140f2a 70%)',
    esports:'radial-gradient(120% 90% at 70% 10%,#0f6b7a,#071a24 70%)',
    irl:'radial-gradient(120% 90% at 30% 10%,#4f7a2a,#121f0c 70%)',
    kochen:'radial-gradient(120% 90% at 40% 10%,#8a4a1f,#24120a 70%)',
    musik:'radial-gradient(120% 90% at 60% 10%,#8a1f6b,#220a1c 70%)',
    kunst:'radial-gradient(120% 90% at 40% 10%,#1f4f8a,#0a1424 70%)'
  };
  function infDefault(){ return {lvl:0, xp:0, pts:3, sk:{setup:0,cam:0,edit:0,charisma:0,stamina:0}, en:100, enTs:Date.now(), trend:'esports'}; }
  let infP=infDefault();
  let subscribers=0, activeContentCategory='justchatting', streamRunning=false, infAct=null, infLoop=null;
  let infStats={totalStreams:0, totalVideos:0, totalViewersEver:0};
  function infMaxEn(){ return 100+(infP.sk.stamina||0)*10; }
  function infMigrate(s){
    const p=infDefault();
    try{
      const eq=s.equipped||{}; const pw=c=>{ const it=eq[c]&&findHw(c,eq[c]); return it?it.power:0; };
      const st={cutter1:20,cutter2:45,cutter3:70,cutter4:95,designer1:20,designer2:45,designer3:70,designer4:95};
      p.sk.setup=Math.min(10, Math.round((pw('gpu')+pw('cpu')+pw('mainboard')+pw('case'))/40));
      p.sk.cam=Math.min(10, Math.round((pw('webcam')+pw('mic'))/20));
      p.sk.edit=Math.min(10, Math.round((((s.hiredCutter&&st[s.hiredCutter.key])||0)+((s.hiredDesigner&&st[s.hiredDesigner.key])||0))/20));
    }catch(e){}
    return p;
  }
  function infAbort(){ if(infAct){ clearTimeout(infAct.timer); infAct=null; } streamRunning=false; clearInterval(infLoop); infLoop=null; }
  function infSkTier(k, L){
    if(L<=0) return {name:{setup:'Alter Laptop', cam:'Handy-Kamera & Headset', edit:'Noch kein Schnitt', charisma:'Etwas schüchtern', stamina:'Max. Energie 100'}[k], pic:null};
    if(k==='setup'){ const g=HARDWARE.gpu[L-1], c=HARDWARE.cpu[L-1]; return {name:g.name+' · '+c.name, pic:hwPicHtml('gpu',g)}; }
    if(k==='cam'){ const w=HARDWARE.webcam[L-1], m=HARDWARE.mic[L-1]; return {name:w.name+' · '+m.name, pic:hwPicHtml('mic',m)}; }
    if(k==='edit') return {name:INF_EDIT_TIERS[L-1], pic:null};
    if(k==='charisma') return {name:INF_CHA_TIERS[L-1], pic:null};
    return {name:'Max. Energie '+(100+L*10), pic:null};
  }

  function showInfTab(tab){
    document.querySelectorAll('#infTabs button').forEach(b=>b.classList.toggle('active', b.dataset.itab===tab));
    ['home','live','skills','collab','achievements'].forEach(t=>el('infTab'+t.charAt(0).toUpperCase()+t.slice(1)).classList.toggle('hidden', t!==tab));
    infHud();
    if(tab==='collab'){ renderCollabs(); mpCollabRender('inf'); }
    if(tab==='home') renderInfHome();
    if(tab==='live') renderInfLive();
    if(tab==='skills') renderInfSkills();
    if(tab==='achievements') renderInfAchievements();
  }
  document.querySelectorAll('#infTabs button').forEach(b=>b.addEventListener('click', ()=>{ showInfTab(b.dataset.itab); sfxOpen(); }));
  function infHud(){
    carHudUpdate('infHud', infP, infMaxEn(), '🔋 Energie · +1 alle 3 Sek.', ()=>showInfTab('skills'));
    const en=carEn(infP, infMaxEn());
    const sb=el('startStreamBtn'), vb=el('uploadVideoBtn');
    if(sb){ sb.disabled=!!infAct || en<INF_ACT.stream.en; vb.disabled=!!infAct || en<INF_ACT.video.en; }
  }
  function infTrendCat(){ return CONTENT_CATEGORIES.find(c=>c.key===infP.trend)||CONTENT_CATEGORIES[1]; }

  function renderInfHome(){
    infHud();
    el('infSubCount').textContent=subscribers.toLocaleString('de-DE');
    el('infRankTitle').textContent=subscriberRankTitle();
    const t=infTrendCat();
    el('infTrendHome').innerHTML='🔥 Trend gerade: <b>'+t.icon+' '+t.label+'</b> – Streams & Videos in dieser Kategorie bringen 1,5× Zuschauer';
    const sl=el('infSetupList'); sl.innerHTML='';
    INF_SKILLS.forEach(sk=>{
      const L=infP.sk[sk.key]||0, tr=infSkTier(sk.key,L);
      const row=document.createElement('div'); row.className='slotCard';
      row.innerHTML='<div class="slotIcon">'+(tr.pic||sk.icon)+'</div><div class="slotInfo"><b>'+sk.label+'</b> <span class="skLv">Stufe '+L+'</span><br>'+tr.name+'</div>';
      sl.appendChild(row);
    });
    el('infStatGrid').innerHTML=[
      ['🔴','Streams',infStats.totalStreams],['🎬','Videos',infStats.totalVideos],
      ['👀','Zuschauer gesamt',infStats.totalViewersEver],['⭐','Level',infP.lvl]
    ].map(x=>'<div class="carStat"><span>'+x[0]+'</span><b>'+carFmt(x[2])+'</b><small>'+x[1]+'</small></div>').join('');
  }
  function renderInfAchievements(){
    const playList=el('achPlayList'); playList.innerHTML='';
    PLAY_BUTTON_ACHS.forEach(a=>{
      const unlocked=subscribers>=a.req;
      const card=document.createElement('div'); card.className='achCard'+(unlocked?' unlocked':'');
      card.innerHTML='<div class="achIcon">'+a.icon+'</div><div class="achInfo"><b>'+a.label+'</b><br>'+(unlocked?'✅ Freigeschaltet':'🔒 Ab '+a.req.toLocaleString('de-DE')+' Abos')+'</div>';
      playList.appendChild(card);
    });
    const trophyList=el('achTrophyList'); trophyList.innerHTML='';
    TROPHY_ACHS.forEach(a=>{
      const unlocked=a.check(infStats);
      const card=document.createElement('div'); card.className='achCard'+(unlocked?' unlocked':'');
      card.innerHTML='<div class="achIcon">'+a.icon+'</div><div class="achInfo"><b>'+a.label+'</b><br>'+(unlocked?'✅ Freigeschaltet':'🔒 Noch nicht erreicht')+'</div>';
      trophyList.appendChild(card);
    });
  }

  function renderInfSkills(){
    infHud();
    el('infPtsInfo').innerHTML='Du hast <b>'+infP.pts+'</b> Skillpunkt'+(infP.pts===1?'':'e')+'. Pro Level-Up gibt es '+CAR_PTS_PER_LVL+' Punkte – XP sammelst du mit Streams, Videos und Collabs.';
    const list=el('infSkillList'); list.innerHTML='';
    INF_SKILLS.forEach(sk=>{
      const L=infP.sk[sk.key]||0, next=infSkTier(sk.key, Math.min(CAR_SK_MAX,L)), tr=infSkTier(sk.key,L);
      list.appendChild(carSkillCard(sk, L, tr.name, tr.pic, infP.pts>0, ()=>{
        if(infP.pts<1 || (infP.sk[sk.key]||0)>=CAR_SK_MAX) return;
        infP.pts--; infP.sk[sk.key]=(infP.sk[sk.key]||0)+1; sfxWin();
        showToast(sk.icon+' '+sk.label+' jetzt Stufe '+infP.sk[sk.key]+' – '+infSkTier(sk.key, infP.sk[sk.key]).name);
        renderInfSkills();
      }));
    });
  }
  function renderContentCatRow(){
    const row=el('contentCatRow'); row.innerHTML='';
    CONTENT_CATEGORIES.forEach(cat=>{
      const btn=document.createElement('button'); btn.textContent=cat.icon+' '+cat.label+(cat.key===infP.trend?' 🔥':'');
      btn.className = cat.key===activeContentCategory ? 'active' : '';
      btn.addEventListener('click', ()=>{ activeContentCategory=cat.key; renderContentCatRow(); if(!infAct) infSceneIdle(); });
      row.appendChild(btn);
    });
  }
  function renderInfLive(){
    renderContentCatRow();
    el('startStreamBtn').innerHTML='🔴 Live gehen<small>'+INF_ACT.stream.en+' 🔋</small>';
    el('uploadVideoBtn').innerHTML='🎬 Video drehen<small>'+INF_ACT.video.en+' 🔋</small>';
    if(!infAct && el('infScene').dataset.mode!=='done') infSceneIdle();
    el('infSkipBtn').style.display=infAct?'':'none';
    infHud();
  }

  // ---- Collab-Streams (Spielfiguren, Rang 1 = größter) ----
  const COLLAB_NAMES = ['Kai Cenat','IShowSpeed','xQc','Madison Beer','Pokimane','Ninja','Ludwig','HasanAbi','Ibai','Adin Ross',
    'Clix','Jynxzi','CaseOh','Dr Disrespect','Tarik','Asmongold','Shroud','Sykkuno','Valkyrae','Fuslie',
    'Mizkif','Amouranth','NICKMERCS','RiceGum','Trainwreckstv','TommyInnit','Tubbo','Quackity','xQcOW','TheGrefg',
    'NorwichNinja','SunderlandSol','AberdeenAce','DundeeDrift','BathBubbles','KentKraken','EssexEmber','SurreySparks','DevonDuke','WelshWizard',
    'MidlandsMax','NorthernNix','ThamesTitan','HighlandHex','CockneyCleo','GeordieGus','MancMilo','BrixtonBea','CamdenCruz','ShoreditchShay'];
  const COLLAB_CATS = ['Just Chatting','Gaming','Musik','IRL','Gaming','Just Chatting','Sport','Gaming','Kunst','Gaming'];
  const COLLAB_AVATARS = ['🦁','🦊','🐺','🐯','🐻','🦄','🐲','🦅','🐼','🐸'];
  const COLLAB_COLORS = ['#9146ff','#ff5ea8','#0a84ff','#2fe08a','#ffb300','#ff6a5a','#5ad1ff','#c9a24a'];
  const COLLABS = COLLAB_NAMES.map((name,i)=>{
    const followers=Math.round(10000000*Math.pow(0.88,i)/1000)*1000;
    const f=followers/10000000;
    return { rank:i+1, name, followers,
      cat:COLLAB_CATS[i%COLLAB_CATS.length], av:COLLAB_AVATARS[i%COLLAB_AVATARS.length], color:COLLAB_COLORS[i%COLLAB_COLORS.length],
      viewers:Math.round(25+1300*Math.pow(f,0.6)),                 // Bonus-Zuschauer (bewusst nicht riesig)
      fee:Math.round((300+45000*Math.pow(f,0.8))/50)*50,            // Gage
      minSubs:(m=>m<50?0:m)(Math.round(20000*Math.pow(f,1.2)/10)*10) }; // Mindest-Abos (kleine Streamer: sofort)
  });
  // Profilbilder: zuerst direktes Twitch-Bild, sonst über unavatar.io; klappt beides nicht -> Tier-Emoji
  const COLLAB_PICS = {
    'Kai Cenat':['https://static-cdn.jtvnw.net/jtv_user_pictures/bf6a04cf-3f44-4986-8eed-5c36bfad542b-profile_image-300x300.png','https://unavatar.io/twitch/kaicenat?fallback=false'],
    'IShowSpeed':['https://static-cdn.jtvnw.net/jtv_user_pictures/46a38d3a-a39c-4c43-ac12-c331b1c469c2-profile_image-300x300.png','https://unavatar.io/twitch/ishowspeed?fallback=false'],
    'xQc':['https://static-cdn.jtvnw.net/jtv_user_pictures/xqc-profile_image-9298dca608632101-300x300.jpeg','https://unavatar.io/twitch/xqc?fallback=false'],
    'xQcOW':['https://static-cdn.jtvnw.net/jtv_user_pictures/xqc-profile_image-9298dca608632101-300x300.jpeg','https://unavatar.io/twitch/xqc?fallback=false'],
    'Madison Beer':['data:image/jpeg;base64,{{asset:images/main-karriere-ohne-pay-to-Madison_Beer}}'],
    'Pokimane':['https://static-cdn.jtvnw.net/jtv_user_pictures/912232e8-9e53-4fb7-aac4-14aed07869ca-profile_image-300x300.png','https://unavatar.io/twitch/pokimane?fallback=false'],
    'Ninja':['https://static-cdn.jtvnw.net/jtv_user_pictures/90d40495-f467-4911-9035-72d8d10a49c5-profile_image-300x300.png','https://unavatar.io/twitch/ninja?fallback=false'],
    'Ludwig':['https://static-cdn.jtvnw.net/jtv_user_pictures/bde8aaf5-35d4-4503-9797-842401da900f-profile_image-300x300.png','https://unavatar.io/twitch/ludwig?fallback=false'],
    'HasanAbi':['https://static-cdn.jtvnw.net/jtv_user_pictures/0347a9aa-e396-49a5-b0f1-31261704bab8-profile_image-300x300.jpeg','https://unavatar.io/twitch/hasanabi?fallback=false'],
    'Ibai':['https://static-cdn.jtvnw.net/jtv_user_pictures/574228be-01ef-4eab-bc0e-a4f6b68bedba-profile_image-300x300.png','https://unavatar.io/twitch/ibai?fallback=false'],
    'Adin Ross':['https://static-cdn.jtvnw.net/jtv_user_pictures/10c197cb-295f-4d40-8a6c-26a0a5da22ee-profile_image-300x300.png','https://unavatar.io/twitch/adinross?fallback=false'],
    'Clix':['https://static-cdn.jtvnw.net/jtv_user_pictures/f700cd74-e74c-42a4-ba5b-18efb486eb92-profile_image-300x300.png','https://unavatar.io/twitch/clix?fallback=false'],
    'Jynxzi':['https://static-cdn.jtvnw.net/jtv_user_pictures/645d98a0-a2eb-48a3-b687-cfbc55243e4a-profile_image-300x300.png','https://unavatar.io/twitch/jynxzi?fallback=false'],
    'CaseOh':['https://static-cdn.jtvnw.net/jtv_user_pictures/ef28ba12-c8ed-46d4-838b-a4c95ef5b469-profile_image-300x300.png','https://unavatar.io/twitch/caseoh_?fallback=false'],
    'Dr Disrespect':['https://static-cdn.jtvnw.net/jtv_user_pictures/72a69c72-14b9-4be8-b8cb-802bc3e5f8ed-profile_image-300x300.png','https://unavatar.io/x/drdisrespect?fallback=false'],
    'Tarik':['https://static-cdn.jtvnw.net/jtv_user_pictures/f04d2a14-8d63-4cd5-a469-7ec2cd6e5ce3-profile_image-300x300.png','https://unavatar.io/twitch/tarik?fallback=false'],
    'Asmongold':['https://static-cdn.jtvnw.net/jtv_user_pictures/asmongold-profile_image-f7ddcbd0332f5d28-300x300.png','https://unavatar.io/twitch/asmongold?fallback=false'],
    'Shroud':['https://static-cdn.jtvnw.net/jtv_user_pictures/c754eebf-745b-4e0a-814a-10bcaecaabbc-profile_image-300x300.png','https://unavatar.io/twitch/shroud?fallback=false'],
    'Sykkuno':['https://static-cdn.jtvnw.net/jtv_user_pictures/feea7bcc-6e6c-489d-9a58-20058fc8be7a-profile_image-300x300.png','https://unavatar.io/twitch/sykkuno?fallback=false'],
    'Valkyrae':['https://static-cdn.jtvnw.net/jtv_user_pictures/a1507999-a5ea-4dd1-911c-63fc493894e6-profile_image-300x300.png','https://unavatar.io/twitch/valkyrae?fallback=false'],
    'Fuslie':['https://static-cdn.jtvnw.net/jtv_user_pictures/01446d6a-1841-465f-9664-d92b8704b870-profile_image-300x300.png','https://unavatar.io/twitch/fuslie?fallback=false'],
    'Mizkif':['https://static-cdn.jtvnw.net/jtv_user_pictures/0b0601ac-1ec9-4d63-89a4-f8d3d14e6e78-profile_image-300x300.png','https://unavatar.io/twitch/mizkif?fallback=false'],
    'Amouranth':['https://static-cdn.jtvnw.net/jtv_user_pictures/7f349bf3-ada7-4486-a0f1-a6e055b68fca-profile_image-300x300.png','https://unavatar.io/twitch/amouranth?fallback=false'],
    'NICKMERCS':['https://static-cdn.jtvnw.net/jtv_user_pictures/b04e20be-6c0b-4379-b163-7f9a928e03f0-profile_image-300x300.png','https://unavatar.io/twitch/nickmercs?fallback=false'],
    'RiceGum':['https://static-cdn.jtvnw.net/jtv_user_pictures/ricegum-profile_image-f71f2c4fb046645a-300x300.png','https://unavatar.io/twitch/ricegum?fallback=false'],
    'Trainwreckstv':['https://static-cdn.jtvnw.net/jtv_user_pictures/1f47965f-7961-4b64-ad6f-71808d7d7fe9-profile_image-300x300.png','https://unavatar.io/twitch/trainwreckstv?fallback=false'],
    'TommyInnit':['https://static-cdn.jtvnw.net/jtv_user_pictures/48cb9093-a729-418e-ae3a-347c2b814ee6-profile_image-300x300.png','https://unavatar.io/twitch/tommyinnit?fallback=false'],
    'Tubbo':['https://static-cdn.jtvnw.net/jtv_user_pictures/905af69a-4fd8-42c7-b842-bf4ee4d51b3b-profile_image-300x300.png','https://unavatar.io/twitch/tubbo?fallback=false'],
    'Quackity':['https://static-cdn.jtvnw.net/jtv_user_pictures/4c2864d1-2739-4e10-ac60-7f74f30feef4-profile_image-300x300.png','https://unavatar.io/twitch/quackity?fallback=false'],
    'TheGrefg':['https://static-cdn.jtvnw.net/jtv_user_pictures/bc9e7c87-c85a-45a6-9e45-0eb1e87eb47a-profile_image-300x300.png','https://unavatar.io/twitch/thegrefg?fallback=false']
  };
  const avImgFailed=new Set();
  // Streamer ohne Foto: buntes Profilbild mit Initialen + Kategorie-Emoji
  function collabIniHtml(c){
    const parts=c.name.replace(/([a-z])([A-Z])/g,'$1 $2').split(/\s+/).filter(Boolean);
    const ini=(parts.length>1 ? parts[0][0]+parts[1][0] : c.name.slice(0,2)).toUpperCase();
    return '<span class="cIni" style="background:linear-gradient(135deg,'+c.color+','+c.color+'66 60%,#111);">'+ini+'<i>'+c.av+'</i></span>';
  }
  function collabAvHtml(c){
    const srcs=COLLAB_PICS[c.name];
    if(!srcs || avImgFailed.has(c.name)) return collabIniHtml(c);
    return '<img src="'+srcs[0]+'" alt="'+c.name+'" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-ic="'+c.av+'" data-av="'+c.name+'"'+(srcs.length>1?' data-next="'+srcs.slice(1).join('|')+'"':'')+'>';
  }
  let pendingCollab=null;
  const fmtFollowers = n=> n>=1000000 ? (n/1000000).toLocaleString('de-DE',{maximumFractionDigits:1})+' Mio.' : Math.round(n/1000).toLocaleString('de-DE')+'K';
  function renderCollabs(){
    infHud();
    const list=el('collabList'); list.innerHTML='';
    const en=carEn(infP, infMaxEn());
    COLLABS.forEach(c=>{
      const card=document.createElement('div'); card.className='collabCard';
      card.innerHTML='<div class="cAv" style="background:'+c.color+'33; border:2px solid '+c.color+';">'+collabAvHtml(c)+'</div>'+
        '<div class="cInfo"><span class="cRank">#'+c.rank+'</span> <b>'+c.name+'</b><br>'+fmtFollowers(c.followers)+' Follower · '+c.cat+'<br>'+
        '<span class="badgeGood">+~'+c.viewers.toLocaleString('de-DE')+' Zuschauer</span>'+(c.minSubs>0?' · ab '+c.minSubs.toLocaleString('de-DE')+' Abos':'')+'</div>';
      const btn=document.createElement('button');
      const locked=subscribers<c.minSubs;
      btn.textContent = locked ? '🔒 '+c.minSubs.toLocaleString('de-DE')+' Abos' : INF_ACT.collab.en+' 🔋';
      btn.disabled = locked || en<INF_ACT.collab.en || !!infAct; btn.dataset.min=c.minSubs;
      btn.addEventListener('click', ()=>{ if(!infAct && subscribers>=c.minSubs) infStart('collab', c); });
      card.appendChild(btn); list.appendChild(card);
    });
  }

  // ---- Ergebnis wird beim Start berechnet, die Szene zählt dann live darauf hoch ----
  function infCalc(kind, collab){
    const sk=infP.sk, cat=CONTENT_CATEGORIES.find(c=>c.key===activeContentCategory)||CONTENT_CATEGORIES[0];
    const trend = cat.key===infP.trend ? 1.5 : 1;
    let fresh=(10+sk.setup*7+sk.cam*3)*cat.mult*trend*(0.8+Math.random()*0.4);
    if(kind==='video') fresh*=1.35*(1+sk.edit*0.12);
    const subV=(Math.sqrt(subscribers)*4+subscribers*0.02)*(0.8+Math.random()*0.4)*(kind==='video'?1+sk.edit*0.05:1);
    const colV=collab ? collab.viewers*(0.75+Math.random()*0.5) : 0;
    const viewers=Math.max(1, Math.round(fresh+subV+colV));
    const subs=Math.max(0, Math.round((fresh*0.035*(1+sk.cam*0.08)*(1+sk.charisma*0.05) + subV*0.004 + colV*0.04*(1+sk.charisma*0.05) + Math.random()*0.6)*mpMult('inf')*1.3));   // Buff: +30 % Abos
    const cash=Math.round(viewers*0.7*(1+sk.charisma*0.06)*evMoneyMult()*100)/100;   // Buff: 0,70 € statt 0,50 € pro Zuschauer
    const xp=Math.round(INF_ACT[kind].xp*1.25)+Math.floor(Math.log10(viewers+1)*4);
    return {viewers, subs, cash, xp, colV:Math.round(colV), trend:trend>1, cat};
  }
  function infMsg(t){ el('streamResult').textContent=t; }
  function infStart(kind, collab){
    if(infAct) return;
    const A=INF_ACT[kind];
    if(carEn(infP, infMaxEn())<A.en){ infMsg('🔋 Zu wenig Energie – sie lädt sich automatisch wieder auf (+1 alle 3 Sek.).'); sfxError(); return; }
    infP.en-=A.en;
    infAct={kind, collab:collab||null, res:infCalc(kind, collab), start:Date.now(), dur:A.dur, nextChat:0, nextHeart:0, done:false};
    streamRunning=true;
    infAct.timer=setTimeout(infFinish, A.dur);
    showInfTab('live'); el('infTabLive').scrollTop=0;
    infMsg('');
    infSceneStart();
    clearInterval(infLoop); infLoop=setInterval(infSceneTick, 120);
    beep(kind==='video'?660:880, 0.06);
  }
  function infFinish(){
    const a=infAct; if(!a || a.done) return; a.done=true; clearTimeout(a.timer); clearInterval(infLoop); infLoop=null;
    const r=a.res;
    subscribers+=r.subs; infStats.totalViewersEver+=r.viewers;
    if(a.kind==='video') infStats.totalVideos++; else infStats.totalStreams++;
    if(r.cash>0){ money=Math.round((money+r.cash)*100)/100; logTx(r.cash, a.kind==='video'?'YouTube-Video: Werbeeinnahmen':(a.collab?'Collab-Stream mit '+a.collab.name:'Stream: Spenden & Werbung')); updateHud(); }
    const ups=carGainXp(infP, r.xp);
    infAct=null; streamRunning=false;
    infSceneDone(a, ups);
    sfxWin();
    if(ups) showToast('⭐ Influencer Level '+infP.lvl+'! +'+(ups*CAR_PTS_PER_LVL)+' Skillpunkte');
    infHud();
    if(currentApp==='influencer' && !el('infTabCollab').classList.contains('hidden')) renderCollabs();
  }

  // ---- Live-/Video-Szene ----
  const INF_CHAT_NAMES=['luca_07','mia.gg','xXSniperXx','dönerfan99','lena_live','KevinTV','ayse.cl','noobmaster','jonas_hd','sophie.x','emre1903','tim_plays','hannah.mp4','BigBoss','nina_ok','ali.k','maxi_w','zoe.vibes','kebab_king','lara.png'];
  const INF_CHAT_COL=['#ff6a5a','#5ad1ff','#ffd60a','#30d158','#bf5af2','#ff9f0a','#64d2ff','#ff375f'];
  const INF_CHAT_MSG=['W Stream 🔥','LOL 😂','Pog','Hallo aus Berlin 👋','gg','Wie heißt der Song?','🔥🔥🔥','Bester Streamer','KEKW','Clip das!','Lets gooo','Chat ist heute wild','First 😎','❤️❤️','Hype!','Was für ein Play 😮','Grüße an Mama','Mehr davon!','😂😂😂','Ich bin seit Tag 1 dabei'];
  const INF_VID_LOG=['🎬 Szene 1 im Kasten','🎬 Szene 2 im Kasten','💡 Licht angepasst','🎤 Ton-Check ok','✂️ Jump-Cuts gesetzt','🎵 Musik untergelegt','🖼️ Thumbnail gestaltet','📝 Titel & Tags','📤 Upload läuft …'];
  function infChatAdd(html){
    const box=el('infChat'); const d=document.createElement('div'); d.innerHTML=html; box.appendChild(d);
    while(box.children.length>6) box.removeChild(box.firstChild);
  }
  function infChatRandom(){
    const n=INF_CHAT_NAMES[Math.floor(Math.random()*INF_CHAT_NAMES.length)], c=INF_CHAT_COL[Math.floor(Math.random()*INF_CHAT_COL.length)];
    const r=Math.random();
    if(r<0.1) return '<span class="don">💸 '+n+' hat '+(1+Math.floor(Math.random()*20))+' € gespendet!</span>';
    if(r<0.18) return '<span class="sub">⭐ '+n+' hat abonniert!</span>';
    return '<b style="color:'+c+'">'+n+'</b>'+musEsc(INF_CHAT_MSG[Math.floor(Math.random()*INF_CHAT_MSG.length)]);
  }
  function infTc(sec){ const m=Math.floor(sec/60), s=Math.floor(sec%60); return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0'); }
  function infSceneIdle(){
    const sc=el('infScene'), cat=CONTENT_CATEGORIES.find(c=>c.key===activeContentCategory)||CONTENT_CATEGORIES[0];
    sc.dataset.mode='idle'; sc.classList.remove('on');
    el('infScreen').style.background=INF_CAT_BG[cat.key]||INF_CAT_BG.justchatting;
    el('infLiveTag').textContent='OFFLINE'; el('infViewTag').textContent='👁 0'; el('infTimeTag').textContent='00:00';
    el('infCenter').innerHTML='<span class="lvBig">📡</span><small>Bereit · '+cat.icon+' '+cat.label+(cat.key===infP.trend?' 🔥 Trend':'')+'</small>';
    el('infChat').innerHTML='<div class="sys">Chat ist offline – starte einen Stream oder dreh ein Video.</div>';
    el('infProg').style.width='0%'; el('infCam2').innerHTML=''; el('infCam2').style.display='none';
    el('infSkipBtn').style.display='none';
  }
  function infSceneStart(){
    const a=infAct, sc=el('infScene'), cat=a.res.cat;
    el('infScreen').style.background=INF_CAT_BG[cat.key]||INF_CAT_BG.justchatting;
    sc.classList.add('on');
    sc.dataset.mode = a.kind==='video' ? 'rec' : 'stream';
    el('infLiveTag').textContent = a.kind==='video' ? '● REC' : '● LIVE';
    el('infCenter').innerHTML='<span class="lvBig lvFloat">'+cat.icon+'</span><small>'+cat.label+(a.res.trend?' · 🔥 Trend':'')+'</small>';
    el('infChat').innerHTML='';
    el('infSubj').textContent=cat.icon;
    if(a.collab){
      el('infCam2').innerHTML='<div class="lvCamAv">'+collabAvHtml(a.collab)+'</div><span>'+musEsc(a.collab.name)+'</span>';
      el('infCam2').style.display='flex';
      infChatAdd('<span class="sub">🤝 '+musEsc(a.collab.name)+' ist jetzt im Stream!</span>');
    } else { el('infCam2').innerHTML=''; el('infCam2').style.display='none'; }
    if(a.kind==='video') infChatAdd('<span class="sys">🎥 Aufnahme gestartet …</span>');
    el('infSkipBtn').style.display='';
    el('startStreamBtn').disabled=true; el('uploadVideoBtn').disabled=true;
    infSceneTick();
  }
  function infSceneTick(){
    const a=infAct; if(!a) return;
    if(currentApp!=='influencer' || el('infTabLive').classList.contains('hidden')) return;
    const now=Date.now(), t=Math.min(1,(now-a.start)/a.dur), sc=el('infScene');
    el('infProg').style.width=(t*100)+'%';
    if(a.kind==='video'){
      const m=t<0.5?'rec':'edit'; if(sc.dataset.mode!==m){ sc.dataset.mode=m; if(m==='edit') el('infLiveTag').textContent='✂️ SCHNITT'; }
      el('infTimeTag').textContent=infTc(t*600);
      el('infTc').textContent='00:'+infTc(t*1200)+':'+String(Math.floor(Math.random()*25)).padStart(2,'0');
      if(m==='edit') el('infRender').textContent='Rendering '+Math.min(100,Math.round((t-0.5)/0.5*100))+' %';
      el('infViewTag').textContent='🎞️ '+Math.round(t*100)+' %';
      if(now>=a.nextChat){ a.vi=(a.vi||0); if(a.vi<INF_VID_LOG.length){ infChatAdd('<span class="sys">'+INF_VID_LOG[a.vi]+'</span>'); a.vi++; } a.nextChat=now+a.dur/INF_VID_LOG.length; }
      return;
    }
    const shown=Math.round(a.res.viewers*(1-Math.pow(1-t,2.2)));
    el('infViewTag').textContent='👁 '+carFmt(shown);
    el('infTimeTag').textContent=infTc(t*3*3600/60);
    if(now>=a.nextChat){ infChatAdd(infChatRandom()); a.nextChat=now+220+Math.random()*320; }
    if(now>=a.nextHeart){
      const h=el('infHearts'); if(h.children.length<6){ const s=document.createElement('span'); s.textContent=['❤️','💜','🔥','😂','👏'][Math.floor(Math.random()*5)]; s.style.setProperty('--dx',(Math.random()*30-15)+'px'); s.addEventListener('animationend',()=>s.remove()); h.appendChild(s); }
      a.nextHeart=now+380+Math.random()*400;
    }
  }
  function infSceneDone(a, ups){
    const r=a.res, sc=el('infScene');
    sc.classList.remove('on'); sc.dataset.mode='done';
    el('infProg').style.width='100%';
    el('infLiveTag').textContent = a.kind==='video' ? '✓ ONLINE' : 'OFFLINE';
    el('infViewTag').textContent='👁 '+carFmt(r.viewers);
    el('infDoneT').textContent = a.kind==='video' ? '🎬 Video hochgeladen!' : a.collab ? '🤝 Collab mit '+a.collab.name+' beendet' : '🔴 Stream beendet';
    el('infDoneChips').innerHTML='<span>👀 '+carFmt(r.viewers)+(a.kind==='video'?' Views':' Zuschauer')+'</span><span class="g">+'+carFmt(r.subs)+' Abos</span><span class="g">+'+fmtMoney(r.cash)+'</span><span class="x">+'+r.xp+' XP</span>'+(ups?'<span class="x">⭐ Level '+infP.lvl+'!</span>':'')+(r.colV?'<span>🤝 +'+carFmt(r.colV)+'</span>':'');
    el('infSkipBtn').style.display='none';
    if(a.kind==='video') infChatAdd('<span class="sub">✅ Video ist online – die ersten Kommentare kommen rein!</span>');
    else infChatAdd('<span class="sys">Stream beendet. Danke fürs Zuschauen! 💜</span>');
  }
  el('startStreamBtn').addEventListener('click', ()=>infStart('stream'));
  el('uploadVideoBtn').addEventListener('click', ()=>infStart('video'));
  el('infSkipBtn').addEventListener('click', ()=>{ if(infAct) infFinish(); });
  el('infBackBtn').addEventListener('click', ()=>{ openApp('home'); if(isAppUnlocked('karriere')) openApp('karriere'); });
  el('careerFolder').addEventListener('click', e=>{ if(e.target===el('careerFolder') || e.target.classList.contains('fHint') || e.target.classList.contains('fTitle')) el('careerFolder').classList.add('hidden'); });
  function infDayTick(){
    if(gameDay%3===0){ const o=CONTENT_CATEGORIES.filter(c=>c.key!==infP.trend); infP.trend=o[Math.floor(Math.random()*o.length)].key; }
  }
  setInterval(()=>{
    if(currentApp==='influencer'){ infHud();
      if(!el('infTabCollab').classList.contains('hidden')){ const en=carEn(infP, infMaxEn());
        document.querySelectorAll('#collabList button').forEach(b=>{ if(subscribers>=+b.dataset.min) b.disabled = en<INF_ACT.collab.en || !!infAct; }); } }
    if(currentApp==='musiker') musHud();
  }, 1000);

  // ------- Musiker/in: Skills statt Kaufen – Songs, Live-Auftritte, Musikvideos -------
  const MUS_GEAR_CATS = [
    {key:'keys', label:'Piano', icon:'🎹'},
    {key:'guitar', label:'Gitarre', icon:'🎸'},
    {key:'drums', label:'Drums', icon:'🥁'},
    {key:'mic', label:'Gesangsmikro', icon:'🎙️'},
    {key:'studio', label:'Studio', icon:'🎛️'}
  ];
  const MUS_GEAR = {
    keys:[
      {key:'ctS1', name:'Casio CT-S1 Keyboard', price:120, power:10, pic:'photo-1523297554394-dc159677ffe1'},
      {key:'p45', name:'Yamaha P-45 Digitalpiano', price:450, power:25, pic:'photo-1786540601481-60eab83a2e23'},
      {key:'fp30', name:'Roland FP-30X', price:700, power:40, pic:'photo-1786540601481-60eab83a2e23'},
      {key:'k300', name:'Kawai K-300 Klavier', price:2800, power:55, pic:'photo-1760491900404-9beb0d216869'},
      {key:'nord4', name:'Nord Stage 4', price:4200, power:70, pic:'photo-1629096193181-89aa83f523cb'},
      {key:'c3x', name:'Yamaha C3X Flügel', price:9000, power:85, pic:'photo-1700420546802-30e0703ed37c'},
      {key:'steinway', name:'Steinway Model D Konzertflügel', price:18000, power:100, pic:'photo-1700420546802-30e0703ed37c'}
    ],
    guitar:[
      {key:'hbst20', name:'Harley Benton ST-20', price:90, power:10, pic:'photo-1674824043348-7dd35ef520e7'},
      {key:'squier', name:'Squier Classic Vibe Strat', price:400, power:25, pic:'photo-1617256578880-2a48efc3c2ba'},
      {key:'revstar', name:'Yamaha Revstar', price:650, power:40, pic:'photo-1617160200035-78bef54b8b74'},
      {key:'fenderplayer', name:'Fender Player Stratocaster', price:800, power:55, pic:'photo-1617256578880-2a48efc3c2ba'},
      {key:'lespaul', name:'Gibson Les Paul Standard', price:2900, power:70, pic:'photo-1617150522665-46440b0001cb'},
      {key:'taylor814', name:'Taylor 814ce Akustik', price:3800, power:85, pic:'photo-1589471861110-1144cd568519'},
      {key:'customshop', name:'Fender Custom Shop Strat', price:6500, power:100, pic:'photo-1617256578880-2a48efc3c2ba'}
    ],
    drums:[
      {key:'cajon', name:'Cajón', price:60, power:10, pic:'photo-1646667006850-a576c3e9016f'},
      {key:'nitro', name:'Alesis Nitro E-Drum', price:350, power:25, pic:'photo-1738539949295-e56480138445'},
      {key:'pearlexport', name:'Pearl Export Set', price:800, power:40, pic:'photo-1623915336389-8fe7758d9785'},
      {key:'td17', name:'Roland TD-17 E-Drum', price:1600, power:55, pic:'photo-1738539949295-e56480138445'},
      {key:'starclassic', name:'Tama Starclassic', price:3500, power:70, pic:'photo-1623771859039-e435068f39d7'},
      {key:'td50', name:'Roland TD-50X', price:8000, power:85, pic:'photo-1738539949295-e56480138445'},
      {key:'dwcollector', name:"DW Collector's Series", price:12000, power:100, pic:'photo-1637243373051-1ba661ef3d57'}
    ],
    mic:[
      {key:'xm8500', name:'Behringer XM8500', price:25, power:10, pic:'photo-1720842439237-eb01659b52bf'},
      {key:'sm58', name:'Shure SM58', price:100, power:25, pic:'photo-1720842439237-eb01659b52bf'},
      {key:'nt1', name:'Rode NT1 5th Gen', price:250, power:40, pic:'photo-1585102651425-8caf7848e44b'},
      {key:'c414', name:'AKG C414', price:1000, power:55, pic:'photo-1585102651425-8caf7848e44b'},
      {key:'tlm103', name:'Neumann TLM 103', price:1100, power:70, pic:'photo-1776938734330-0115e71fa69d'},
      {key:'u87ai', name:'Neumann U87 Ai', price:3200, power:85, pic:'photo-1776938734330-0115e71fa69d'},
      {key:'c800g', name:'Sony C-800G', price:10000, power:100, pic:'photo-1776938734330-0115e71fa69d'}
    ],
    studio:[
      {key:'laptopfl', name:'Laptop + FL Studio', price:300, power:10, pic:'photo-1583492207605-884991f34b2b'},
      {key:'scarlett', name:'Focusrite Scarlett + Kopfhörer', price:350, power:25, pic:'photo-1648578964839-0a07fc2774aa'},
      {key:'ableton', name:'Ableton Live + KRK-Monitore', price:900, power:40, pic:'photo-1615375834706-98afda0d534f'},
      {key:'homestudio', name:'Heimstudio mit Akustik', price:2500, power:55, pic:'photo-1574882225022-9e0e447e9662'},
      {key:'apollo', name:'Universal Audio Apollo Rack', price:4500, power:70, pic:'photo-1574882225022-9e0e447e9662'},
      {key:'ssl', name:'SSL-Mischpult Studio', price:15000, power:85, pic:'photo-1678841826322-0cc33f55dfd3'},
      {key:'abbeyroad', name:'Abbey Road Studio (Miete)', price:30000, power:100, pic:'photo-1678841826322-0cc33f55dfd3'}
    ]
  };
  const MUS_GENRES = [
    {key:'dance',  label:'Dance-Pop',   icon:'💃', mult:1.15, w:{studio:.4, drums:.3, mic:.2, keys:.1}},
    {key:'synth',  label:'Synth-Pop',   icon:'🌆', mult:1.0,  w:{keys:.4, studio:.4, mic:.2}},
    {key:'ballad', label:'Pop-Ballade', icon:'🌹', mult:1.05, w:{keys:.5, mic:.4, studio:.1}},
    {key:'rock',   label:'Pop-Rock',    icon:'🤘', mult:0.95, w:{guitar:.4, drums:.35, mic:.25}},
    {key:'latin',  label:'Latin-Pop',   icon:'🌴', mult:1.1,  w:{guitar:.35, drums:.35, mic:.3}},
    {key:'kpop',   label:'K-Pop',       icon:'🇰🇷', mult:1.2,  w:{studio:.35, mic:.35, drums:.3}},
    {key:'indie',  label:'Indie-Pop',   icon:'🌿', mult:0.9,  w:{guitar:.45, keys:.25, mic:.3}},
    {key:'rap',    label:'Pop-Rap',     icon:'🎧', mult:1.1,  w:{studio:.5, mic:.35, drums:.15}}
  ];
  const MUS_SKILLS = [
    {key:'keys', icon:'🎹', label:'Piano', desc:'Wichtig für Balladen, Synth- & Indie-Pop.'},
    {key:'guitar', icon:'🎸', label:'Gitarre', desc:'Wichtig für Pop-Rock, Latin & Indie.'},
    {key:'drums', icon:'🥁', label:'Drums', desc:'Wichtig für Dance, Rock, Latin & K-Pop.'},
    {key:'mic', icon:'🎙️', label:'Stimme', desc:'Wichtig für fast jeden Song – und für die Live-Gage.'},
    {key:'studio', icon:'🎛️', label:'Produktion', desc:'Mixing & Mastering – wichtig für Dance, K-Pop & Rap.'},
    {key:'writing', icon:'✍️', label:'Songwriting', desc:'Bessere Texte und höhere Hit-Chance.'}
  ];
  const MUS_WRITE_TIERS=['Notizbuch-Reime','Erste Hooks','Ohrwurm-Gespür','Story-Texte','Chart-Refrains','Co-Writing-Sessions','Hitfabrik','Platin-Feder','Grammy-Niveau','Legendäre Songwriterin'];
  const MUS_ACT={record:{en:25, dur:6500, xp:15}, gig:{en:20, dur:6000, xp:10}, video:{en:35, dur:6500, xp:20}};
  const MUS_VIDEO = [
    {label:'Handyvideo', icon:'📱', minFans:0, mult:1.0, q:20},
    {label:'Low-Budget-Dreh', icon:'🎥', minFans:1000, mult:2.0, q:45},
    {label:'Profi-Regisseur', icon:'🎬', minFans:25000, mult:3.5, q:75},
    {label:'Hollywood-Produktion', icon:'🌟', minFans:250000, mult:6.0, q:100}
  ];
  const MUS_VENUES=[{min:0,icon:'🛣️',name:'Straßenecke'},{min:100,icon:'🍺',name:'Bar um die Ecke'},{min:1000,icon:'🪩',name:'Club'},{min:10000,icon:'🏛️',name:'Konzerthalle'},{min:100000,icon:'🏟️',name:'Arena'},{min:1000000,icon:'🌍',name:'Stadion-Tour'}];
  const MUS_GENRE_COL={dance:['#ff2d75','#ffb347'],synth:['#5a2bff','#ff5ec4'],ballad:['#7a1f3d','#ff8fa3'],rock:['#2b2b2b','#ff3b30'],latin:['#ff9f0a','#30d158'],kpop:['#ff5ec4','#5ad1ff'],indie:['#2f5d3a','#c9e265'],rap:['#111','#ffd60a']};
  const MUS_STREAM_PAY = 0.02;
  // Fans verstärken die Reichweite nur abgeschwächt (Wurzel) – kein Schneeball-Effekt
  function musFanBoost(){ return 1+Math.sqrt(Math.max(0,musFans))/40; }
  const MUS_FAN_AWARDS = [
    {icon:'🎵', label:'Erste 100 Fans', req:100},
    {icon:'📀', label:'Goldene Schallplatte (1.000 Fans)', req:1000},
    {icon:'💿', label:'Platin-Schallplatte (10.000 Fans)', req:10000},
    {icon:'🏆', label:'Grammy (100.000 Fans)', req:100000},
    {icon:'💎', label:'Diamant-Grammy (1.000.000 Fans)', req:1000000}
  ];
  const MUS_GRAMMYS = [
    {icon:'🎵', label:'Erster Song veröffentlicht', check:()=>musStats.songs>=1},
    {icon:'🎤', label:'Erster Live-Auftritt', check:()=>musStats.gigs>=1},
    {icon:'🎬', label:'Erstes Musikvideo', check:()=>musStats.videos>=1},
    {icon:'🏆', label:'Grammy: Best New Artist (5.000 Fans)', check:()=>musFans>=5000},
    {icon:'🏆', label:'Grammy: Bestes Pop-Solo (Song-Qualität 90+)', check:()=>musSongs.some(s=>s.q>=90)},
    {icon:'🏆', label:'Grammy: Bestes Musikvideo (Profi-Video, Qualität 80+)', check:()=>musSongs.some(s=>s.video>=2 && s.q>=80)},
    {icon:'🏆', label:'Grammy: Song des Jahres (1 Mio. Streams)', check:()=>musSongs.some(s=>s.streams>=1000000)},
    {icon:'🏆', label:'Grammy: Album des Jahres (12 Songs, Ø Qualität 75+)', check:()=>musSongs.length>=12 && musSongs.slice(0,12).reduce((a,s)=>a+s.q,0)/12>=75},
    {icon:'🎸', label:'50 Live-Auftritte', check:()=>musStats.gigs>=50}
  ];
  const MUS_TITLE_A = ['Midnight','Neon','Golden','Electric','Summer','Broken','Paper','Velvet','Crystal','Wild','Sugar','Lonely','Cherry','Silver','Endless'];
  const MUS_TITLE_B = ['Heart','Dreams','Lights','Love','Sky','Fire','City','Waves','Kiss','Hearts','Rain','Nights','Paradise','Echo','Roses'];

  function musDefault(){ return {lvl:0, xp:0, pts:3, sk:{keys:0,guitar:0,drums:0,mic:0,studio:0,writing:0}, en:100, enTs:Date.now()}; }
  let musP=musDefault();
  let musFans=0, musGenre='dance', musTrend='kpop', musBusy=false, musAct=null, musLoop=null;
  let musSongs=[]; // {id,title,genre,q,streams,daily,video,views,hit,day}
  let musStats={songs:0, gigs:0, videos:0, earned:0};
  const musEsc = s=>String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const musFmt = n=>Math.round(n).toLocaleString('de-DE');
  const musR2 = n=>Math.round(n*100)/100;
  function musRandTitle(){ return MUS_TITLE_A[Math.floor(Math.random()*MUS_TITLE_A.length)]+' '+MUS_TITLE_B[Math.floor(Math.random()*MUS_TITLE_B.length)]; }
  function musFindGear(cat,key){ return (MUS_GEAR[cat]||[]).find(g=>g.key===key); }
  function musGearPower(cat){ return (musP.sk[cat]||0)*10; }
  function musGearAvg(){ return Math.round(MUS_GEAR_CATS.reduce((a,c)=>a+musGearPower(c.key),0)/MUS_GEAR_CATS.length); }
  function musGenreGear(gk){ const g=MUS_GENRES.find(x=>x.key===gk)||MUS_GENRES[0]; let s=0; for(const c in g.w) s+=musGearPower(c)*g.w[c]; return Math.round(s); }
  function musQuality(gk){ return Math.max(1, Math.min(100, Math.round(8 + musGenreGear(gk)*0.6 + (musP.sk.writing||0)*3))); }
  function musStage(){ return Math.round(musGearPower('mic')*0.5 + (musGearPower('keys')+musGearPower('guitar')+musGearPower('drums'))/3*0.5); }
  function musVenue(n){ let v=MUS_VENUES[0]; MUS_VENUES.forEach(x=>{ if(n>=x.min) v=x; }); return v; }
  function musVideoTier(){ let t=0; MUS_VIDEO.forEach((v,i)=>{ if(musFans>=v.minFans) t=i; }); return t; }
  function musMigrate(s){
    const p=musDefault();
    try{
      const eq=s.musEquip||{};
      ['keys','guitar','drums','mic','studio'].forEach(c=>{ const g=eq[c]&&musFindGear(c,eq[c]); p.sk[c]=g?Math.min(10,Math.round(g.power/10)):0; });
      const st={p1:20,p2:45,p3:70,p4:95,w1:20,w2:45,w3:70,w4:95}, h=s.musHired||{};
      if(h.producer) p.sk.studio=Math.max(p.sk.studio, Math.round((st[h.producer.key]||0)/10));
      if(h.writer) p.sk.writing=Math.round((st[h.writer.key]||0)/10);
      p.sk.mic=Math.max(p.sk.mic, Math.min(10, s.musVocal||0));
    }catch(e){}
    return p;
  }
  function musAbort(){
    if(musAct){ clearTimeout(musAct.timer); if(musAct.song && musAct.song.video===-2) musAct.song.video=-1; musAct=null; }
    musBusy=false; clearInterval(musLoop); musLoop=null;
  }
  function musSkTier(k, L){
    if(k==='writing') return {name:L>0?MUS_WRITE_TIERS[L-1]:'Noch keine Texte', pic:null};
    if(L<=0) return {name:{keys:'Kein Piano',guitar:'Keine Gitarre',drums:'Keine Drums',mic:'Untrainierte Stimme',studio:'Handy-Aufnahmen'}[k], pic:null};
    const g=MUS_GEAR[k][Math.min(MUS_GEAR[k].length-1, Math.ceil(L*MUS_GEAR[k].length/CAR_SK_MAX)-1)];
    return {name:g.name, pic:musPicHtml(k,g)};
  }
  function musRank(){
    if(musFans>=1000000) return '👑 Pop-Ikone';
    if(musFans>=100000) return '🌍 Weltstar';
    if(musFans>=10000) return '⭐ Superstar';
    if(musFans>=1000) return '📈 Chart-Stürmer';
    if(musFans>=100) return '🎤 Lokaler Star';
    if(musFans>=10) return '🌱 Newcomer';
    return '🎸 Straßenmusiker';
  }
  function musRecordBadge(s){ return s.streams>=10000000?'💎':s.streams>=1000000?'💿':s.streams>=100000?'📀':''; }
  function musPicHtml(cat,item){
    const icon=(MUS_GEAR_CATS.find(c=>c.key===cat)||{}).icon||'🎵';
    if(!item || !item.pic || hwImgFailed.has('mus_'+item.key)) return icon;
    return '<img src="https://images.unsplash.com/'+item.pic+'?auto=format&fit=crop&crop=entropy&w=200&h=200&q=70" alt="'+musEsc(item.name)+'" loading="lazy" decoding="async" data-ic="'+icon+'" data-hw="mus_'+item.key+'">';
  }

  function musShowTab(tab){
    document.querySelectorAll('#musTabs button').forEach(b=>b.classList.toggle('active', b.dataset.mtab===tab));
    ['home','studio','stage','skills','awards'].forEach(t=>el('musTab'+t.charAt(0).toUpperCase()+t.slice(1)).classList.toggle('hidden', t!==tab));
    musHud();
    if(tab==='home') musRenderHome();
    if(tab==='studio') musRenderStudio();
    if(tab==='stage') musRenderStage();
    if(tab==='skills') musRenderSkills();
    if(tab==='awards') musRenderAwards();
  }
  document.querySelectorAll('#musTabs button').forEach(b=>b.addEventListener('click', ()=>{ musShowTab(b.dataset.mtab); sfxOpen(); }));
  el('musBackBtn').addEventListener('click', ()=>{ openApp('home'); if(isAppUnlocked('karriere')) openApp('karriere'); });
  function musHud(){
    carHudUpdate('musHud', musP, 100, '🎵 Kreativität · +1 alle 3 Sek.', ()=>musShowTab('skills'));
    const en=carEn(musP,100);
    const rb=el('musRecordBtn'), gb=el('musGigBtn'), vb=el('musVideoBtn');
    if(rb){ rb.disabled=!!musAct || en<MUS_ACT.record.en; gb.disabled=!!musAct || en<MUS_ACT.gig.en || !musSongs.length;
      vb.disabled=!!musAct || en<MUS_ACT.video.en || !musSongs.some(s=>s.video===-1); }
  }
  function musTrendHtml(){
    const t=MUS_GENRES.find(g=>g.key===musTrend);
    return '🔥 Trend gerade: <b>'+t.icon+' '+t.label+'</b> – Songs in dieser Richtung bekommen 1,5× Streams';
  }
  function musRenderHome(){
    musHud(); try{ mpCollabRender('mus'); }catch(e){}
    el('musFanCount').textContent=musFmt(musFans);
    el('musRankTitle').textContent=musRank();
    el('musTrendHome').innerHTML=musTrendHtml();
    const sl=el('musSlotList'); sl.innerHTML='';
    MUS_SKILLS.forEach(sk=>{
      const L=musP.sk[sk.key]||0, tr=musSkTier(sk.key,L);
      const row=document.createElement('div'); row.className='slotCard';
      row.innerHTML='<div class="slotIcon">'+(tr.pic||sk.icon)+'</div><div class="slotInfo"><b>'+sk.label+'</b> <span class="skLv">Stufe '+L+'</span><br>'+musEsc(tr.name)+'</div>';
      sl.appendChild(row);
    });
    el('musStatGrid').innerHTML=[
      ['💿','Songs',musStats.songs],['🎤','Auftritte',musStats.gigs],['🎬','Videos',musStats.videos],['⭐','Level',musP.lvl]
    ].map(x=>'<div class="carStat"><span>'+x[0]+'</span><b>'+carFmt(x[2])+'</b><small>'+x[1]+'</small></div>').join('');
    const dl=el('musDiscList');
    if(!musSongs.length){ dl.innerHTML='<p class="musEmpty">Noch keine Songs. Geh ins 🎙️ Studio und nimm deinen ersten Song auf.</p>'; return; }
    dl.innerHTML=musSongs.slice(0,15).map(s=>{
      const g=MUS_GENRES.find(x=>x.key===s.genre)||MUS_GENRES[0], col=MUS_GENRE_COL[s.genre]||['#444','#888'];
      return '<div class="songCard"><div class="songIcon songCov" style="background:linear-gradient(135deg,'+col[0]+','+col[1]+')">'+g.icon+'</div><div class="songInfo"><b>'+musEsc(s.title)+'</b> '+musRecordBadge(s)+(s.hit?' 🔥':'')+(s.video>=0?' '+MUS_VIDEO[s.video].icon:'')+
        '<br>'+g.label+' · Qualität '+s.q+' · '+musFmt(s.streams)+' Streams'+(s.video>=0?' · '+musFmt(s.views)+' Views':'')+'</div></div>';
    }).join('')+(musSongs.length>15?'<p class="musEmpty">… und '+(musSongs.length-15)+' ältere Songs</p>':'');
  }
  function musRenderSkills(){
    musHud();
    el('musPtsInfo').innerHTML='Du hast <b>'+musP.pts+'</b> Skillpunkt'+(musP.pts===1?'':'e')+'. Pro Level-Up gibt es '+CAR_PTS_PER_LVL+' Punkte – XP gibt es für Songs, Auftritte und Musikvideos. Jede Pop-Richtung braucht andere Instrumente!';
    const list=el('musSkillList'); list.innerHTML='';
    MUS_SKILLS.forEach(sk=>{
      const L=musP.sk[sk.key]||0, tr=musSkTier(sk.key,L);
      list.appendChild(carSkillCard(sk, L, musEsc(tr.name), tr.pic, musP.pts>0, ()=>{
        if(musP.pts<1 || (musP.sk[sk.key]||0)>=CAR_SK_MAX) return;
        musP.pts--; musP.sk[sk.key]=(musP.sk[sk.key]||0)+1; sfxWin();
        showToast(sk.icon+' '+sk.label+' jetzt Stufe '+musP.sk[sk.key]+' – '+musSkTier(sk.key, musP.sk[sk.key]).name);
        musRenderSkills();
      }, 'mus'));
    });
  }
  function musRenderStudio(){
    musHud();
    const row=el('musGenreRow'); row.innerHTML='';
    MUS_GENRES.forEach(g=>{
      const b=document.createElement('button'); b.textContent=g.icon+' '+g.label+(g.key===musTrend?' 🔥':''); b.className=g.key===musGenre?'active':'';
      b.addEventListener('click', ()=>{ musGenre=g.key; musRenderStudio(); });
      row.appendChild(b);
    });
    const g=MUS_GENRES.find(x=>x.key===musGenre);
    const need=Object.keys(g.w).sort((a,b)=>g.w[b]-g.w[a]).map(c=>{ const s=MUS_SKILLS.find(x=>x.key===c); return s.icon+' '+s.label+' '+Math.round(g.w[c]*100)+'% (Stufe '+(musP.sk[c]||0)+')'; }).join(' · ');
    el('musGenreInfo').innerHTML='<b>Wichtig für '+g.label+':</b> '+need+(g.key===musTrend?'<br>🔥 Gerade im Trend: 1,5× Streams!':'');
    if(!el('musTitleInput').value) el('musTitleInput').value=musRandTitle();
    const q=musQuality(musGenre);
    el('musQualPrev').textContent='~'+q+'/100'; el('musQualPrevBar').style.width=q+'%';
    el('musRecordBtn').innerHTML='🎙️ Song aufnehmen<small>'+MUS_ACT.record.en+' 🎵</small>';
    // Musikvideo
    const sel=el('musVideoSong'), prev=sel.value, open=musSongs.filter(s=>s.video===-1);
    sel.innerHTML=open.length ? open.map(s=>'<option value="'+s.id+'">'+musEsc(s.title)+' (Qualität '+s.q+')</option>').join('') : '<option value="">Kein Song ohne Video – nimm erst einen Song auf</option>';
    if(prev && open.some(s=>String(s.id)===prev)) sel.value=prev;
    const ti=musVideoTier(), t=MUS_VIDEO[ti], nx=MUS_VIDEO[ti+1];
    el('musVideoTierInfo').innerHTML='<div class="hwCard"><div class="hwPic">'+t.icon+'</div><div class="hwInfo"><b>'+t.label+'</b><br><span class="hwStat">'+t.mult+'× Views · Bild '+t.q+'/100</span><br><span class="hwStat">'+(nx?'Nächste Stufe: '+nx.icon+' '+nx.label+' ab '+musFmt(nx.minFans)+' Fans':'Höchste Stufe erreicht ✨')+'</span></div></div>';
    el('musVideoBtn').innerHTML='🎬 Musikvideo drehen<small>'+MUS_ACT.video.en+' 🎵</small>';
    if(!musAct || musAct.kind==='gig'){ if(el('musStudioScene').dataset.mode!=='done') musStudioIdle(); }
    el('musStudioSkip').style.display=(musAct && musAct.kind!=='gig')?'':'none';
    musHud();
  }
  function musRenderStage(){
    musHud();
    const v=musVenue(musFans);
    el('musVenueInfo').innerHTML='Aktuelle Location: <b>'+v.icon+' '+v.name+'</b>'+(MUS_VENUES[MUS_VENUES.indexOf(v)+1]?' · nächste ab '+musFmt(MUS_VENUES[MUS_VENUES.indexOf(v)+1].min)+' Fans':'')+'<br>Bühnenpräsenz: <b>'+musStage()+'/100</b> (Stimme + Instrumente)';
    el('musGigBtn').innerHTML='🎤 Live auftreten<small>'+MUS_ACT.gig.en+' 🎵</small>';
    if(!musAct || musAct.kind!=='gig'){ if(el('musStage').dataset.mode!=='done') musStageIdle(); }
    el('musStageSkip').style.display=(musAct && musAct.kind==='gig')?'':'none';
    musHud();
  }
  el('musTitleDice').addEventListener('click', ()=>{ el('musTitleInput').value=musRandTitle(); });

  // ---- Aktionen ----
  function musNoEnergy(resId){ el(resId).textContent='🎵 Zu wenig Kreativität – sie lädt sich automatisch auf (+1 alle 3 Sek.).'; sfxError(); }
  function musBegin(kind, extra){
    const A=MUS_ACT[kind];
    musP.en-=A.en; musBusy=true;
    musAct=Object.assign({kind, start:Date.now(), dur:A.dur, done:false}, extra);
    musAct.timer=setTimeout(musFinish, A.dur);
    clearInterval(musLoop); musLoop=setInterval(musSceneTick, 120);
    beep(kind==='gig'?520:740, 0.06);
  }
  function musRecord(){
    if(musAct) return;
    if(carEn(musP,100)<MUS_ACT.record.en) return musNoEnergy('musResult');
    const title=(el('musTitleInput').value||'').trim().slice(0,28) || musRandTitle();
    const gk=musGenre, g=MUS_GENRES.find(x=>x.key===gk);
    let q=Math.max(1, Math.min(100, Math.round(musQuality(gk)*(0.85+Math.random()*0.3))));
    const hit=Math.random() < 0.03 + (musP.sk.writing||0)*0.012;
    const trend= gk===musTrend ? 1.5 : 1;
    const streams=Math.max(20, Math.round(Math.pow(q,1.5)*12*g.mult*trend*musFanBoost()*(0.8+Math.random()*0.4)*(hit?2.5:1)));
    const fans=Math.max(0, Math.round((streams*0.004 + Math.random())*mpMult('mus')));
    const earn=musR2(streams*MUS_STREAM_PAY*evMoneyMult());
    const xp=MUS_ACT.record.xp+Math.floor(q/10)+(hit?10:0);
    musShowTab('studio'); el('musTabStudio').scrollTop=0;
    el('musResult').textContent='';
    musBegin('record', {res:{title, gk, q, hit, streams, fans, earn, xp}});
    musStudioStart();
  }
  function musGig(){
    if(musAct) return;
    if(!musSongs.length){ el('musGigResult').textContent='⚠️ Du brauchst mindestens einen Song für einen Auftritt.'; sfxError(); return; }
    if(carEn(musP,100)<MUS_ACT.gig.en) return musNoEnergy('musGigResult');
    const st=musStage();
    const audience=Math.max(5, Math.round((15+Math.sqrt(musFans)*6+musFans*0.01)*(0.6+st/100*0.9)*(0.8+Math.random()*0.4)));
    const earn=musR2(audience*0.8*(1+(musP.sk.mic||0)*0.05)*evMoneyMult());
    const fans=Math.max(0, Math.round((audience*0.02*(0.5+st/100)+Math.random())*mpMult('mus')));
    const xp=MUS_ACT.gig.xp+Math.floor(Math.log10(audience+1)*3);
    musShowTab('stage'); el('musTabStage').scrollTop=0;
    el('musGigResult').textContent='';
    musBegin('gig', {res:{audience, earn, fans, xp, venue:musVenue(musFans)}});
    musStageStart();
  }
  function musShootVideo(){
    if(musAct) return;
    const song=musSongs.find(s=>String(s.id)===el('musVideoSong').value && s.video===-1);
    if(!song){ el('musVidResult').textContent='⚠️ Wähle einen Song ohne Musikvideo.'; sfxError(); return; }
    if(carEn(musP,100)<MUS_ACT.video.en) return musNoEnergy('musVidResult');
    const ti=musVideoTier(), t=MUS_VIDEO[ti];
    song.video=-2; // reserviert: dieser Song kann kein zweites Video bekommen
    const views=Math.max(10, Math.round(Math.min(song.streams, 5e7)*(0.3+t.q/250)*t.mult*(0.8+Math.random()*0.4)));
    const fans=Math.round((views*0.002+Math.random())*mpMult('mus'));
    const earn=musR2(views*0.05*evMoneyMult());
    el('musVidResult').textContent=''; el('musTabStudio').scrollTop=0;
    musBegin('video', {song, res:{tier:ti, views, fans, earn, xp:MUS_ACT.video.xp, title:song.title, gk:song.genre}});
    musStudioStart();
  }
  function musFinish(){
    const a=musAct; if(!a || a.done) return; a.done=true; clearTimeout(a.timer); clearInterval(musLoop); musLoop=null;
    const r=a.res;
    if(a.kind==='record'){
      musSongs.unshift({id:Date.now()+Math.floor(Math.random()*1000), title:r.title, genre:r.gk, q:r.q, streams:r.streams, daily:Math.round(r.streams*0.25), video:-1, views:0, hit:r.hit, day:gameDay});
      if(musSongs.length>60) musSongs.length=60;
      musStats.songs++;
      if(r.earn>0) logTx(r.earn, 'Streams: '+r.title);
      el('musResult').innerHTML=(r.hit?'🔥 HIT! ':'')+'„'+musEsc(r.title)+'“ ist draußen!';
      el('musTitleInput').value=musRandTitle();
    } else if(a.kind==='gig'){
      musStats.gigs++;
      if(r.earn>0) logTx(r.earn, 'Live-Auftritt (Gage)');
    } else {
      a.song.video=r.tier; a.song.views=r.views; a.song.daily=Math.round(a.song.daily+r.views*0.2);
      musStats.videos++;
      if(r.earn>0) logTx(r.earn, 'Musikvideo-Views: '+r.title);
    }
    musFans+=r.fans; musStats.earned=musR2(musStats.earned+r.earn);
    if(r.earn>0){ money=musR2(money+r.earn); logTx(r.earn, 'Musik: Session'); updateHud(); }
    const ups=carGainXp(musP, r.xp);
    musAct=null; musBusy=false;
    if(a.kind==='gig') musStageDone(a, ups); else musStudioDone(a, ups);
    sfxWin();
    if(ups) showToast('⭐ Musiker Level '+musP.lvl+'! +'+(ups*CAR_PTS_PER_LVL)+' Skillpunkte');
    musHud();
  }
  el('musRecordBtn').addEventListener('click', musRecord);
  el('musGigBtn').addEventListener('click', musGig);
  el('musVideoBtn').addEventListener('click', musShootVideo);
  el('musStudioSkip').addEventListener('click', ()=>{ if(musAct && musAct.kind!=='gig') musFinish(); });
  el('musStageSkip').addEventListener('click', ()=>{ if(musAct && musAct.kind==='gig') musFinish(); });

  // ---- Studio-Szene (Aufnahme / Mixing / Videodreh) ----
  (function(){
    let w=''; for(let i=0;i<34;i++) w+='<i style="animation-delay:-'+((i*137)%900)/1000+'s; --h:'+(0.35+((i*53)%60)/100)+'"></i>';
    el('musWave').innerHTML=w;
    let f=''; for(let i=0;i<8;i++) f+='<span><i style="animation-delay:-'+(i*0.23).toFixed(2)+'s"></i></span>';
    el('musFaders').innerHTML=f;
  })();
  function musCoverHtml(title, gk){
    const g=MUS_GENRES.find(x=>x.key===gk)||MUS_GENRES[0], c=MUS_GENRE_COL[gk]||['#444','#888'];
    return '<div class="msCover" style="background:linear-gradient(135deg,'+c[0]+','+c[1]+')"><span>'+g.icon+'</span><b>'+musEsc(title)+'</b><small>'+'Single'+' · '+g.label+'</small></div>';
  }
  function musStudioIdle(){
    const sc=el('musStudioScene'); sc.dataset.mode='idle'; sc.classList.remove('on');
    const g=MUS_GENRES.find(x=>x.key===musGenre);
    el('musScTitle').textContent='Bereit für die Aufnahme'; el('musScSub').textContent=g.icon+' '+g.label+(musGenre===musTrend?' · 🔥 Trend':'');
    el('musScTc').textContent='00:00:00'; el('musScProg').style.width='0%';
    el('musStudioSkip').style.display='none';
  }
  function musStudioStart(){
    const a=musAct, sc=el('musStudioScene');
    sc.classList.add('on'); sc.dataset.mode = a.kind==='video' ? 'video' : 'rec';
    const g=MUS_GENRES.find(x=>x.key===a.res.gk)||MUS_GENRES[0];
    el('musScTitle').textContent='„'+a.res.title+'“';
    el('musScSub').textContent = a.kind==='video' ? MUS_VIDEO[a.res.tier].icon+' '+MUS_VIDEO[a.res.tier].label : g.icon+' '+g.label+' · Take 1';
    el('musStudioSkip').style.display='';
    musSceneTick();
  }
  function musStudioDone(a, ups){
    const r=a.res, sc=el('musStudioScene');
    sc.classList.remove('on'); sc.dataset.mode='done'; el('musScProg').style.width='100%';
    el('musCoverWrap').innerHTML=musCoverHtml(r.title, r.gk)+(a.kind==='video'?'<div class="msPlay">▶</div>':'');
    el('musStudioChips').innerHTML = (a.kind==='video'
      ? '<span>📺 '+musFmt(r.views)+' Views</span>'
      : (r.hit?'<span class="x">🔥 HIT</span>':'')+'<span>⭐ Qualität '+r.q+'</span><span>🎧 '+musFmt(r.streams)+' Streams</span>')+
      '<span class="g">+'+musFmt(r.fans)+' Fans</span><span class="g">+'+fmtMoney(r.earn)+'</span><span class="x">+'+r.xp+' XP</span>'+(ups?'<span class="x">⭐ Level '+musP.lvl+'!</span>':'');
    el('musStudioSkip').style.display='none';
    if(currentApp==='musiker' && !el('musTabStudio').classList.contains('hidden')) musRenderStudio();
  }
  // ---- Bühnen-Szene (Live-Auftritt) ----
  const MUS_CROWD=['🙌','🙋','🤘','🧍','🙆','💃','🕺','👐'];
  function musCrowd(n){
    let h=''; for(let i=0;i<n;i++) h+='<span style="animation-delay:-'+((i*173)%700)/1000+'s">'+MUS_CROWD[(i*5+3)%MUS_CROWD.length]+'</span>';
    return h;
  }
  function musStageIdle(){
    const sc=el('musStage'); sc.dataset.mode='idle'; sc.classList.remove('on');
    const v=musVenue(musFans);
    el('musVenue').textContent=v.icon+' '+v.name; el('musAud').textContent='👥 0';
    el('musCrowd').innerHTML=musCrowd(Math.min(14, 2+Math.floor(Math.log10(musFans+1)*2.4)));
    el('musStageProg').style.width='0%'; el('musStageSkip').style.display='none';
  }
  function musStageStart(){
    const a=musAct, sc=el('musStage');
    sc.classList.add('on'); sc.dataset.mode='live';
    el('musVenue').textContent=a.res.venue.icon+' '+a.res.venue.name+' · LIVE';
    el('musCrowd').innerHTML=musCrowd(Math.min(22, 4+Math.floor(Math.log2(a.res.audience+1)*1.6)));
    el('musStageSkip').style.display='';
    musSceneTick();
  }
  function musStageDone(a, ups){
    const r=a.res, sc=el('musStage');
    sc.classList.remove('on'); sc.dataset.mode='done'; el('musStageProg').style.width='100%';
    el('musAud').textContent='👥 '+musFmt(r.audience);
    el('musStageChips').innerHTML='<span>👥 '+musFmt(r.audience)+' Zuschauer</span><span class="g">+'+musFmt(r.fans)+' Fans</span><span class="g">+'+fmtMoney(r.earn)+' Gage</span><span class="x">+'+r.xp+' XP</span>'+(ups?'<span class="x">⭐ Level '+musP.lvl+'!</span>':'');
    el('musStageSkip').style.display='none';
    if(currentApp==='musiker' && !el('musTabStage').classList.contains('hidden')) musRenderStage();
  }
  function musSceneTick(){
    const a=musAct; if(!a || currentApp!=='musiker') return;
    const t=Math.min(1,(Date.now()-a.start)/a.dur);
    if(a.kind==='gig'){
      if(el('musTabStage').classList.contains('hidden')) return;
      el('musStageProg').style.width=(t*100)+'%';
      el('musAud').textContent='👥 '+musFmt(a.res.audience*(1-Math.pow(1-t,2)));
      return;
    }
    if(el('musTabStudio').classList.contains('hidden')) return;
    const sc=el('musStudioScene');
    el('musScProg').style.width=(t*100)+'%';
    const phase2=t>=0.6;
    const m = phase2 ? 'mix' : (a.kind==='video'?'video':'rec');
    if(sc.dataset.mode!==m){ sc.dataset.mode=m; if(phase2) el('musScSub').textContent = a.kind==='video' ? '🎞️ Schnitt & Color Grading …' : '🎚️ Mixing & Mastering …'; }
    const sec=t*(a.kind==='video'?95:210);
    el('musScTc').textContent='00:'+infTc(sec)+':'+String(Math.floor(sec*24)%24).padStart(2,'0');
  }

  function musRenderAwards(){
    el('musFanAwards').innerHTML=MUS_FAN_AWARDS.map(a=>{ const u=musFans>=a.req;
      return '<div class="achCard'+(u?' unlocked':'')+'"><div class="achIcon">'+a.icon+'</div><div class="achInfo"><b>'+a.label+'</b><br>'+(u?'✅ Gewonnen':'🔒 Ab '+musFmt(a.req)+' Fans')+'</div></div>'; }).join('');
    el('musGrammyList').innerHTML=MUS_GRAMMYS.map(a=>{ const u=a.check();
      return '<div class="achCard'+(u?' unlocked':'')+'"><div class="achIcon">'+a.icon+'</div><div class="achInfo"><b>'+a.label+'</b><br>'+(u?'✅ Gewonnen':'🔒 Noch nicht erreicht')+'</div></div>'; }).join('');
  }

  // Jeden Spieltag: Streams laufen weiter, Trend wechselt alle 3 Tage
  function musDayTick(){
    let income=0, newFans=0;
    musSongs.forEach(s=>{
      if(s.daily<1) return;
      s.streams+=s.daily; income+=s.daily*MUS_STREAM_PAY; newFans+=s.daily*0.001;
      s.daily=Math.floor(s.daily*0.8);
    });
    income=musR2(income*evMoneyMult());
    if(income>=0.01){ money=musR2(money+income); musStats.earned=musR2(musStats.earned+income); logTx(income, 'Musik: Streaming-Einnahmen'); }
    musFans+=Math.round(newFans);
    if(gameDay%3===0){
      const others=MUS_GENRES.filter(g=>g.key!==musTrend);
      musTrend=others[Math.floor(Math.random()*others.length)].key;
    }
    if(currentApp==='musiker' && !el('musTabHome').classList.contains('hidden')) musRenderHome();
  }

  // ------- Straßenrennen: mit Garagen-Autos fahren (ab Rebirth 5) -------
  const DRV_REBIRTH = 5;
  let driveBest = {score:0, carKey:null}, driveStats = {runs:0, earned:0, coins:0, bestDist:0};
  function driveUnlocked(){ return true; }
  function carHp(car){ return car.hp==null ? 100 : Math.max(0, Math.min(100, car.hp)); }
  function carHpFactor(car){ return 0.5+0.5*carHp(car)/100; }
  function carHpRepairCost(car){ const miss=100-carHp(car); return miss<=0 ? 0 : Math.max(50, Math.round(carValueBase(car)*miss/100*0.03/10)*10); }
  function driveBodyType(model){ return model.icon==='🏎️' ? 'sport' : model.icon==='🚙' ? 'suv' : model.icon==='🚐' ? 'van' : 'sedan'; }
  // Coin-Wert: schnelle Autos verdienen deutlich mehr (Topspeed hoch 3), Tuning +15 % pro Stufe
  function driveCoinBase(car, model){ return Math.round(4*Math.pow(model.top/150,3)*(1+(car.tuning||0)*0.15)*100)/100; }

  // ---- Sprites (von oben, werden einmal vorgerendert) ----
  const DRV_SPR = {};
  function drvShade(hex, amt){
    let c=String(hex||'#888').replace('#',''); if(c.length===3) c=c.split('').map(x=>x+x).join('');
    const n=parseInt(c,16); let r=(n>>16)&255, g=(n>>8)&255, b=n&255;
    const f=v=>Math.max(0,Math.min(255, Math.round(amt<0 ? v*(1+amt) : v+(255-v)*amt)));
    return 'rgb('+f(r)+','+f(g)+','+f(b)+')';
  }
  function drvRR(x, X, Y, W, H, R){ x.beginPath(); x.moveTo(X+R,Y); x.arcTo(X+W,Y,X+W,Y+H,R); x.arcTo(X+W,Y+H,X,Y+H,R); x.arcTo(X,Y+H,X,Y,R); x.arcTo(X,Y,X+W,Y,R); x.closePath(); }
  function drvCarSprite(type, color, spoiler){
    const key='car|'+type+'|'+color+'|'+(spoiler?1:0); if(DRV_SPR[key]) return DRV_SPR[key];
    const dims={sport:[56,108], sedan:[54,104], suv:[58,108], van:[58,118], truck:[62,150]}[type]||[54,104];
    const W=dims[0], H=dims[1], S=2, pad=6;
    const c=document.createElement('canvas'); c.width=(W+pad*2)*S; c.height=(H+pad*2)*S;
    const x=c.getContext('2d'); x.scale(S,S); x.translate(pad,pad);
    // Schatten
    x.fillStyle='rgba(0,0,0,.38)'; drvRR(x,3,6,W-2,H-2,14); x.fill();
    // Räder
    x.fillStyle='#0d0d0f';
    const wy=type==='truck'?[H*0.1,H*0.62,H*0.84]:[H*0.17,H*0.72];
    wy.forEach(y=>{ drvRR(x,-2,y,8,H*0.15,3); x.fill(); drvRR(x,W-6,y,8,H*0.15,3); x.fill(); });
    const body=x.createLinearGradient(0,0,W,0);
    body.addColorStop(0,drvShade(color,-0.35)); body.addColorStop(0.5,drvShade(color,0.12)); body.addColorStop(1,drvShade(color,-0.35));
    if(type==='truck'){
      // Fahrerhaus + Container
      x.fillStyle=body; drvRR(x,2,0,W-4,H*0.24,10); x.fill();
      x.fillStyle='#1b2430'; drvRR(x,7,H*0.04,W-14,H*0.08,4); x.fill();
      x.fillStyle='#d9dde3'; drvRR(x,1,H*0.27,W-2,H*0.73,4); x.fill();
      x.strokeStyle='#b5bbc4'; x.lineWidth=1.5; for(let i=1;i<6;i++){ x.beginPath(); x.moveTo(4,H*0.27+i*H*0.12); x.lineTo(W-4,H*0.27+i*H*0.12); x.stroke(); }
      x.fillStyle='#ff3b3b'; x.fillRect(4,H-4,8,3); x.fillRect(W-12,H-4,8,3);
      x.fillStyle='#fff6c8'; x.fillRect(5,1,9,3); x.fillRect(W-14,1,9,3);
      DRV_SPR[key]={c, w:W+pad*2, h:H+pad*2}; return DRV_SPR[key];
    }
    // Karosserie
    x.fillStyle=body;
    if(type==='sport'){
      x.beginPath(); x.moveTo(W*0.28,0); x.quadraticCurveTo(W*0.5,-3,W*0.72,0); x.quadraticCurveTo(W,H*0.05,W-1,H*0.3);
      x.lineTo(W-1,H*0.86); x.quadraticCurveTo(W-2,H,W*0.78,H); x.lineTo(W*0.22,H); x.quadraticCurveTo(2,H,1,H*0.86);
      x.lineTo(1,H*0.3); x.quadraticCurveTo(0,H*0.05,W*0.28,0); x.closePath(); x.fill();
    } else { drvRR(x,1,0,W-2,H,type==='sedan'?16:11); x.fill(); }
    // Glanzlinie
    x.fillStyle='rgba(255,255,255,.13)'; drvRR(x,W*0.44,H*0.04,W*0.12,H*0.9,4); x.fill();
    // Scheiben & Dach
    const ws={sport:[0.36,0.15], sedan:[0.27,0.15], suv:[0.24,0.14], van:[0.16,0.13]}[type];
    const rear={sport:[0.7,0.1], sedan:[0.74,0.1], suv:[0.8,0.1], van:[0.86,0.08]}[type];
    x.fillStyle='#16202c';
    x.beginPath(); x.moveTo(W*0.18,H*(ws[0]+ws[1])); x.lineTo(W*0.24,H*ws[0]); x.lineTo(W*0.76,H*ws[0]); x.lineTo(W*0.82,H*(ws[0]+ws[1])); x.closePath(); x.fill();
    x.fillStyle='rgba(120,170,220,.35)'; x.beginPath(); x.moveTo(W*0.3,H*ws[0]+2); x.lineTo(W*0.46,H*ws[0]+2); x.lineTo(W*0.38,H*(ws[0]+ws[1])-2); x.lineTo(W*0.24,H*(ws[0]+ws[1])-2); x.closePath(); x.fill();
    x.fillStyle=drvShade(color, type==='sport'?-0.15:0.05);
    drvRR(x,W*0.2,H*(ws[0]+ws[1]),W*0.6,H*(rear[0]-ws[0]-ws[1]),6); x.fill();
    x.fillStyle='#16202c'; drvRR(x,W*0.22,H*rear[0],W*0.56,H*rear[1],4); x.fill();
    // Seitenfenster
    x.fillStyle='#1d2835'; x.fillRect(W*0.15,H*(ws[0]+ws[1])+3,W*0.05,H*(rear[0]-ws[0]-ws[1])-6); x.fillRect(W*0.8,H*(ws[0]+ws[1])+3,W*0.05,H*(rear[0]-ws[0]-ws[1])-6);
    if(type==='suv'||type==='van'){ x.strokeStyle='rgba(220,220,230,.7)'; x.lineWidth=1.6; x.beginPath(); x.moveTo(W*0.26,H*(ws[0]+ws[1])+4); x.lineTo(W*0.26,H*rear[0]-4); x.moveTo(W*0.74,H*(ws[0]+ws[1])+4); x.lineTo(W*0.74,H*rear[0]-4); x.stroke(); }
    if(type==='sport'){ x.fillStyle='rgba(255,255,255,.85)'; x.fillRect(W*0.42,0,W*0.05,H*ws[0]); x.fillRect(W*0.53,0,W*0.05,H*ws[0]); }
    // Spiegel
    x.fillStyle=drvShade(color,-0.3); drvRR(x,-4,H*(ws[0]+0.02),6,5,2); x.fill(); drvRR(x,W-2,H*(ws[0]+0.02),6,5,2); x.fill();
    // Lichter
    x.fillStyle='#fffbe0'; drvRR(x,W*0.1,1.5,W*0.18,4,2); x.fill(); drvRR(x,W*0.72,1.5,W*0.18,4,2); x.fill();
    x.fillStyle='#ff2d2d'; drvRR(x,W*0.08,H-5,W*0.2,3.5,2); x.fill(); drvRR(x,W*0.72,H-5,W*0.2,3.5,2); x.fill();
    if(spoiler){ x.fillStyle='#111'; drvRR(x,-1,H-11,W+2,6,2); x.fill(); }
    DRV_SPR[key]={c, w:W+pad*2, h:H+pad*2}; return DRV_SPR[key];
  }
  function drvItemSprite(kind){
    const key='item|'+kind; if(DRV_SPR[key]) return DRV_SPR[key];
    const S=2, size={coin:30, cone:30, barrier:[78,26], oil:[58,40], repair:34, nitro:34, tree:56, bush:34}[kind];
    const w=Array.isArray(size)?size[0]:size, h=Array.isArray(size)?size[1]:size;
    const c=document.createElement('canvas'); c.width=w*S; c.height=h*S; const x=c.getContext('2d'); x.scale(S,S);
    if(kind==='coin'){
      const g=x.createRadialGradient(w*0.38,h*0.35,2,w/2,h/2,w/2); g.addColorStop(0,'#fff6b0'); g.addColorStop(0.5,'#ffd400'); g.addColorStop(1,'#c98a00');
      x.fillStyle=g; x.beginPath(); x.arc(w/2,h/2,w/2-1,0,Math.PI*2); x.fill();
      x.strokeStyle='#a86f00'; x.lineWidth=2; x.beginPath(); x.arc(w/2,h/2,w/2-5,0,Math.PI*2); x.stroke();
      x.fillStyle='#8a5a00'; x.font='bold 15px sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('€',w/2,h/2+1);
    } else if(kind==='cone'){
      x.fillStyle='rgba(0,0,0,.3)'; x.beginPath(); x.arc(w/2+2,h/2+3,w/2-2,0,Math.PI*2); x.fill();
      x.fillStyle='#ff7a00'; drvRR(x,2,2,w-4,h-4,5); x.fill();
      x.fillStyle='#ff9a2e'; x.beginPath(); x.arc(w/2,h/2,w*0.33,0,Math.PI*2); x.fill();
      x.strokeStyle='#fff'; x.lineWidth=3; x.beginPath(); x.arc(w/2,h/2,w*0.22,0,Math.PI*2); x.stroke();
      x.fillStyle='#ffb45e'; x.beginPath(); x.arc(w/2,h/2,w*0.1,0,Math.PI*2); x.fill();
    } else if(kind==='barrier'){
      x.fillStyle='rgba(0,0,0,.3)'; drvRR(x,3,5,w-3,h-4,4); x.fill();
      x.save(); drvRR(x,0,2,w-3,h-6,4); x.clip();
      for(let i=-2;i<12;i++){ x.fillStyle=i%2?'#ffffff':'#e3001b'; x.beginPath(); x.moveTo(i*10,2); x.lineTo(i*10+10,2); x.lineTo(i*10+2,h); x.lineTo(i*10-8,h); x.closePath(); x.fill(); }
      x.restore(); x.fillStyle='#ffd400'; x.beginPath(); x.arc(6,h/2,3,0,7); x.arc(w-9,h/2,3,0,7); x.fill();
    } else if(kind==='oil'){
      x.fillStyle='rgba(10,10,14,.85)'; x.beginPath(); x.ellipse(w/2,h/2,w/2-2,h/2-3,0.2,0,Math.PI*2); x.fill();
      x.beginPath(); x.ellipse(w*0.25,h*0.3,8,6,0,0,7); x.ellipse(w*0.78,h*0.72,9,6,0,0,7); x.fill();
      x.fillStyle='rgba(120,90,200,.35)'; x.beginPath(); x.ellipse(w*0.45,h*0.4,10,4,0.3,0,7); x.fill();
      x.fillStyle='rgba(60,200,180,.25)'; x.beginPath(); x.ellipse(w*0.6,h*0.6,8,3,-0.2,0,7); x.fill();
    } else if(kind==='repair' || kind==='nitro'){
      const col=kind==='repair'?['#2fe08a','#0e7a45']:['#4da3ff','#1745b8'];
      const g=x.createRadialGradient(w*0.4,h*0.35,2,w/2,h/2,w/2); g.addColorStop(0,'#fff'); g.addColorStop(0.35,col[0]); g.addColorStop(1,col[1]);
      x.fillStyle=g; x.beginPath(); x.arc(w/2,h/2,w/2-1,0,7); x.fill();
      x.font='18px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign='center'; x.textBaseline='middle';
      x.fillText(kind==='repair'?'🔧':'⚡', w/2, h/2+1);
    } else if(kind==='tree'){
      x.fillStyle='rgba(0,0,0,.25)'; x.beginPath(); x.arc(w/2+4,h/2+5,w/2-4,0,7); x.fill();
      const g=x.createRadialGradient(w*0.38,h*0.35,3,w/2,h/2,w/2); g.addColorStop(0,'#5fc35a'); g.addColorStop(1,'#1f6b2a');
      x.fillStyle=g; x.beginPath(); x.arc(w/2,h/2,w/2-4,0,7); x.fill();
      x.fillStyle='rgba(255,255,255,.08)'; x.beginPath(); x.arc(w*0.38,h*0.36,w*0.16,0,7); x.fill();
    } else if(kind==='bush'){
      x.fillStyle='#2f7d32'; [[0.35,0.5],[0.62,0.42],[0.55,0.66]].forEach(([a,b])=>{ x.beginPath(); x.arc(w*a,h*b,w*0.26,0,7); x.fill(); });
      x.fillStyle='#e84a8a'; x.beginPath(); x.arc(w*0.5,h*0.45,2.2,0,7); x.arc(w*0.36,h*0.6,2,0,7); x.fill();
    }
    DRV_SPR[key]={c, w, h}; return DRV_SPR[key];
  }


  // ---- Jahreszeiten: wechseln alle 25 echten Minuten, ohne Ankündigung ----
  const DRV_SEASON_MS = 25*60*1000;
  const DRV_SEASONS = [
    {key:'fruehling', grass:'#4f9a45', stripe:'rgba(255,255,255,.05)', scen:['blossom','blossom','bush'], hazard:'puddle', fall:'petals',
     tires:{allwetter:1, sommer:0.9, sport:0.75, winter:0.7, offroad:0.75}},
    {key:'sommer', grass:'#6aa83f', stripe:'rgba(255,240,180,.06)', scen:['palm','tree','bush'], hazard:'oil', fall:null,
     tires:{sommer:1, sport:1, allwetter:0.8, offroad:0.7, winter:0.5}},
    {key:'herbst', grass:'#7d7537', stripe:'rgba(255,160,60,.06)', scen:['autumn','autumn2','bush'], hazard:'leaves', fall:'leaves',
     tires:{allwetter:1, winter:0.85, offroad:0.8, sommer:0.6, sport:0.5}},
    {key:'winter', grass:'#e9eff6', stripe:'rgba(140,170,210,.08)', scen:['pine','pine','snowbush'], hazard:'ice', fall:'snow',
     tires:{winter:1, offroad:0.75, allwetter:0.7, sommer:0.4, sport:0.35}}
  ];
  function drvSeason(){ return DRV_SEASONS[Math.floor(Date.now()/DRV_SEASON_MS)%4]; }
  function drvGrip(season, tire){ return season.tires[tire||'sommer'] || 0.6; }
  function drvSeasonSprite(kind){
    const key='item|'+kind; if(DRV_SPR[key]) return DRV_SPR[key];
    const S=2, w={blossom:56, palm:64, autumn:56, autumn2:50, pine:56, snowbush:36, puddle:60, leaves:60, ice:66}[kind], h=({puddle:38, leaves:40, ice:40})[kind]||w;
    const c=document.createElement('canvas'); c.width=w*S; c.height=h*S; const x=c.getContext('2d'); x.scale(S,S);
    const shadow=()=>{ x.fillStyle='rgba(0,0,0,.22)'; x.beginPath(); x.arc(w/2+4,h/2+5,w/2-5,0,7); x.fill(); };
    const crown=(c1,c2)=>{ const g=x.createRadialGradient(w*0.38,h*0.35,3,w/2,h/2,w/2); g.addColorStop(0,c1); g.addColorStop(1,c2); x.fillStyle=g; x.beginPath(); x.arc(w/2,h/2,w/2-4,0,7); x.fill(); };
    if(kind==='blossom'){ shadow(); crown('#ffd6ea','#e46aa3');
      x.fillStyle='#fff'; for(let i=0;i<9;i++){ const a=i*0.7, r=w*0.12+(i%3)*w*0.08; x.beginPath(); x.arc(w/2+Math.cos(a)*r, h/2+Math.sin(a)*r, 2.2,0,7); x.fill(); } }
    else if(kind==='autumn'||kind==='autumn2'){ shadow(); kind==='autumn'?crown('#ffc04d','#c4501a'):crown('#ff8a4d','#8f2d14'); }
    else if(kind==='palm'){
      x.fillStyle='rgba(0,0,0,.2)'; x.beginPath(); x.arc(w/2+5,h/2+6,w*0.36,0,7); x.fill();
      for(let i=0;i<7;i++){ const a=i/7*Math.PI*2; x.save(); x.translate(w/2,h/2); x.rotate(a);
        const g=x.createLinearGradient(0,0,w*0.46,0); g.addColorStop(0,'#2e7d32'); g.addColorStop(1,'#7cc85a'); x.fillStyle=g;
        x.beginPath(); x.moveTo(0,-2); x.quadraticCurveTo(w*0.25,-9,w*0.47,0); x.quadraticCurveTo(w*0.25,9,0,2); x.closePath(); x.fill(); x.restore(); }
      x.fillStyle='#8d6e3f'; x.beginPath(); x.arc(w/2,h/2,4,0,7); x.fill(); }
    else if(kind==='pine'){
      x.fillStyle='rgba(30,50,80,.18)'; x.beginPath(); x.arc(w/2+4,h/2+5,w/2-6,0,7); x.fill();
      for(let ring=0; ring<3; ring++){ const R=(w/2-4)*(1-ring*0.28); x.fillStyle=['#1f4d2e','#2b6a3d','#3f8a52'][ring];
        x.beginPath(); for(let i=0;i<16;i++){ const a=i/16*Math.PI*2, r=i%2?R:R*0.72; x.lineTo(w/2+Math.cos(a)*r, h/2+Math.sin(a)*r); } x.closePath(); x.fill(); }
      x.fillStyle='rgba(255,255,255,.85)'; for(let i=0;i<8;i++){ const a=i*0.8, r=w*(0.1+(i%3)*0.09); x.beginPath(); x.arc(w/2+Math.cos(a)*r,h/2+Math.sin(a)*r,2.6,0,7); x.fill(); } }
    else if(kind==='snowbush'){ x.fillStyle='#cfdbe8'; [[0.35,0.5],[0.62,0.42],[0.55,0.66]].forEach(([a,b])=>{ x.beginPath(); x.arc(w*a,h*b,w*0.27,0,7); x.fill(); });
      x.fillStyle='#fff'; x.beginPath(); x.arc(w*0.45,h*0.42,w*0.16,0,7); x.fill(); }
    else if(kind==='puddle'){ const g=x.createRadialGradient(w*0.45,h*0.45,2,w/2,h/2,w/2); g.addColorStop(0,'rgba(170,210,255,.75)'); g.addColorStop(1,'rgba(60,110,170,.6)');
      x.fillStyle=g; x.beginPath(); x.ellipse(w/2,h/2,w/2-2,h/2-3,0.1,0,7); x.fill(); x.strokeStyle='rgba(255,255,255,.5)'; x.lineWidth=1.5; x.beginPath(); x.ellipse(w*0.42,h*0.42,w*0.18,h*0.14,0,0,7); x.stroke(); }
    else if(kind==='leaves'){ const cols=['#d9531e','#f2a03d','#b8321a','#e6c35c','#8f4a1c'];
      for(let i=0;i<34;i++){ x.fillStyle=cols[i%5]; x.save(); x.translate(w*0.12+Math.random()*w*0.76, h*0.15+Math.random()*h*0.7); x.rotate(Math.random()*6); x.beginPath(); x.ellipse(0,0,4.5,2.4,0,0,7); x.fill(); x.restore(); } }
    else if(kind==='ice'){ const g=x.createLinearGradient(0,0,w,h); g.addColorStop(0,'rgba(225,245,255,.92)'); g.addColorStop(1,'rgba(150,200,240,.85)');
      x.fillStyle=g; x.beginPath(); x.moveTo(w*0.1,h*0.4); x.lineTo(w*0.3,h*0.08); x.lineTo(w*0.75,h*0.12); x.lineTo(w*0.95,h*0.5); x.lineTo(w*0.7,h*0.92); x.lineTo(w*0.22,h*0.86); x.closePath(); x.fill();
      x.strokeStyle='rgba(255,255,255,.9)'; x.lineWidth=1.2; x.beginPath(); x.moveTo(w*0.3,h*0.3); x.lineTo(w*0.55,h*0.55); x.lineTo(w*0.7,h*0.4); x.moveTo(w*0.55,h*0.55); x.lineTo(w*0.45,h*0.8); x.stroke(); }
    DRV_SPR[key]={c, w, h}; return DRV_SPR[key];
  }
  function drvSpriteFor(kind){ return ['blossom','palm','autumn','autumn2','pine','snowbush','puddle','leaves','ice'].includes(kind) ? drvSeasonSprite(kind) : drvItemSprite(kind); }
  // Motorsound: Tonhöhe folgt dem Tempo
  const drvEngine = el('engineAudio');
  function drvEngineSet(on, rate){
    try{
      if(!on || !soundOn){ if(!drvEngine.paused) drvEngine.pause(); return; }
      drvEngine.volume=0.55; drvEngine.preservesPitch=false; drvEngine.mozPreservesPitch=false; drvEngine.webkitPreservesPitch=false;
      drvEngine.playbackRate=Math.max(0.7, Math.min(1.6, rate||1));
      if(drvEngine.paused){ const pr=drvEngine.play(); if(pr && pr.catch) pr.catch(()=>{}); }
    }catch(e){}
  }

  // ---- Spielzustand ----
  let drv=null, drvCarId=null;
  const DRV_HITS = {traffic:{hp:25, label:'Auffahrunfall'}, truck:{hp:35, label:'LKW gerammt'}, barrier:{hp:30, label:'Absperrung'}, cone:{hp:12, label:'Pylone'}, oil:{hp:6, label:'Ölfleck'}, puddle:{hp:4, label:'Aquaplaning'}, leaves:{hp:5, label:'Rutschiges Laub'}, ice:{hp:8, label:'Glatteis'}};
  const DRV_SLIP = {oil:1, puddle:1, leaves:1, ice:1};
  const DRV_TRAFFIC_COLORS = ['#e63946','#1d3557','#f1faee','#2a9d8f','#f4a261','#6c757d','#264653','#ffb703','#8338ec','#3a86ff','#adb5bd','#222'];
  function drvLaneX(l){ return drv.roadX + drv.laneW*(l+0.5); }
  function drvSetup(){
    const st=el('drvStage'), cv=el('drvCanvas');
    const W=st.clientWidth||360, H=st.clientHeight||600, dpr=Math.min(2, window.devicePixelRatio||1);
    cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr);
    const x=cv.getContext('2d'); x.setTransform(dpr,0,0,dpr,0,0);
    const roadW=Math.min(W*0.8, 330);
    return {W, H, x, roadW, roadX:(W-roadW)/2, laneW:roadW/3};
  }
  function openDrive(carId){
    const car=findOwnedCar(carId); if(!car) return;
    if(!driveUnlocked()){ showToast('🔒 Fahren ab Rebirth '+DRV_REBIRTH); sfxError(); return; }
    drvCarId=carId; openApp('drive');
  }
  function drvRenderStart(){
    drvStopLoop();
    const car=findOwnedCar(drvCarId); if(!car){ openApp('garage'); return; }
    const model=findCarModel(car.carKey), hp=carHp(car);
    ['drvPausePanel','drvEndPanel'].forEach(i=>el(i).classList.add('hidden'));
    el('drvStartPanel').classList.remove('hidden');
    ['drvHud','drvLeft','drvRight'].forEach(i=>el(i).classList.add('hidden'));
    const pv=el('drvPreview'), px=pv.getContext('2d'); px.clearRect(0,0,pv.width,pv.height);
    const sp=drvCarSprite(driveBodyType(model), car.color, car.spoiler);
    const sc=Math.min(pv.width/sp.w, pv.height/sp.h); px.drawImage(sp.c,(pv.width-sp.w*sc)/2,(pv.height-sp.h*sc)/2,sp.w*sc,sp.h*sc);
    el('drvCarName').textContent=car.nickname;
    el('drvCarModel').textContent=model.brand+' '+model.model+' · '+carTunedPs(car,model)+' PS';
    const coin=driveCoinBase(car,model);
    el('drvStats').innerHTML='<div><b>'+model.top+' km/h</b>Topspeed</div><div><b>'+fmtMoney(coin)+' €</b>pro Coin</div>'+
      '<div><b>'+hp+' / 100</b>Auto-HP</div><div><b>'+((TIRE_STYLES.find(t=>t.key===car.tire)||TIRE_STYLES[0]).label)+'</b>Reifen</div><div><b>'+fmtMoney(driveStats.earned)+' €</b>insgesamt verdient</div><div><b>'+(car.best||0).toLocaleString('de-DE')+'</b>Bestwert (🏆 '+driveBest.score.toLocaleString('de-DE')+')</div>';
    let warn='';
    if(carInRepair(car)) warn='🔧 Das Auto ist gerade in der Werkstatt.';
    else if(hp<=0) warn='💥 Totalschaden – lass die Karosserie in der Werkstatt reparieren.';
    else if(hp<40) warn='⚠️ Wenig HP: Coins sind weniger wert. Reparieren lohnt sich.';
    el('drvWarn').textContent=warn;
    el('drvGoBtn').disabled = carInRepair(car) || hp<=0;
    const g=drvSetup(); drv=Object.assign(g,{idle:true, car, model, scroll:0, time:0, objs:[], scen:[], fx:[], flakes:[], shake:0, hitFlash:0, season:drvSeason()});
    drvInitScenery(); drvDraw();
  }
  function drvInitScenery(){
    drv.scen=[];
    for(let y=-80; y<drv.H+80; y+=70) drvAddScenery(y);
  }
  function drvAddScenery(y){
    const side=Math.random()<0.5?0:1, edge=side?drv.roadX+drv.roadW+14:drv.roadX-14, room=side?drv.W-edge:edge;
    if(room<18) return;
    const sc=(drv.season||drvSeason()).scen, kind=sc[Math.floor(Math.random()*sc.length)];
    const xx = side ? edge+8+Math.random()*Math.max(4,room-30) : edge-8-Math.random()*Math.max(4,room-30);
    drv.scen.push({kind, x:xx, y});
  }
  function drvStart(){
    const car=findOwnedCar(drvCarId); if(!car || carInRepair(car) || carHp(car)<=0) return;
    const model=findCarModel(car.carKey);
    const g=drvSetup();
    drv=Object.assign(g,{car, model, type:driveBodyType(model), lane:1, px:0, tilt:0, scroll:0, time:0, dist:0, coins:0, cash:0,
      hp:carHp(car), hpStart:carHp(car), objs:[], scen:[], fx:[], nextRow:520, prevFree:[0,1,2], inv:0, hitFlash:0, shake:0, wobble:0,
      nitro:0, paused:false, over:false, last:0, raf:0, baseSpeed:260+(model.top-150)*0.8, coinVal:driveCoinBase(car,model), hits:0,
      season:drvSeason(), flakes:[], slip:0, slipT:3+Math.random()*4});
    drv.grip=drvGrip(drv.season, car.tire);
    drv.px=drvLaneX(1); drvInitScenery();
    ['drvStartPanel','drvPausePanel','drvEndPanel'].forEach(i=>el(i).classList.add('hidden'));
    ['drvHud','drvLeft','drvRight'].forEach(i=>el(i).classList.remove('hidden'));
    el('drvBestLive').textContent='🏆 '+driveBest.score.toLocaleString('de-DE');
    sfxOpen(); drvHud(); drvEngineSet(true, 0.85); musicSync(); drv.raf=requestAnimationFrame(drvFrame);
  }
  function drvStopLoop(){ drvEngineSet(false); if(drv && drv.raf){ cancelAnimationFrame(drv.raf); drv.raf=0; } setTimeout(musicSync, 50); }
  function drvSpeedMult(){ return (1+Math.min(0.5, drv.time/100))*(drv.nitro>0?1.3:1); }
  function drvMove(d){
    if(!drv || drv.idle || drv.paused || drv.over) return;
    const nl=Math.max(0,Math.min(2,drv.lane+d)); if(nl!==drv.lane){ drv.lane=nl; beep(520,0.04,'triangle',0.05); }
  }
  function drvSpawnRow(y){
    // mindestens eine Spur bleibt frei – und zwar eine, die auch in der vorherigen Reihe frei war
    const lanes=[0,1,2], freeCand=drv.prevFree.length?drv.prevFree:lanes;
    const free=freeCand[Math.floor(Math.random()*freeCand.length)];
    const blockN = Math.random()<0.35+Math.min(0.35, drv.time/200) ? 2 : 1;
    const others=lanes.filter(l=>l!==free).sort(()=>Math.random()-0.5).slice(0,blockN);
    others.forEach(l=>{
      const r=Math.random(); let kind;
      if(r<0.48) kind='traffic'; else if(r<0.56) kind='truck'; else if(r<0.74) kind='cone'; else if(r<0.86) kind='barrier'; else kind=(drv.season||drvSeason()).hazard;
      const o={kind, lane:l, x:drvLaneX(l), y, vf: kind==='traffic'||kind==='truck' ? 0.82 : 1};
      if(kind==='traffic'){ const types=['sedan','sport','suv','van']; o.spr=drvCarSprite(types[Math.floor(Math.random()*types.length)], DRV_TRAFFIC_COLORS[Math.floor(Math.random()*DRV_TRAFFIC_COLORS.length)], false); }
      else if(kind==='truck') o.spr=drvCarSprite('truck', DRV_TRAFFIC_COLORS[Math.floor(Math.random()*DRV_TRAFFIC_COLORS.length)], false);
      else o.spr=drvSpriteFor(kind);
      drv.objs.push(o);
    });
    drv.prevFree=lanes.filter(l=>!others.includes(l));
    // Coins in der freien Spur
    if(Math.random()<0.75){
      const n=3+Math.floor(Math.random()*4);
      for(let i=0;i<n;i++) drv.objs.push({kind:'coin', lane:free, x:drvLaneX(free), y:y-30-i*44, vf:1, spr:drvItemSprite('coin')});
    }
    if(Math.random()<0.05 && drv.hp<100) drv.objs.push({kind:'repair', lane:free, x:drvLaneX(free), y:y+70, vf:1, spr:drvItemSprite('repair')});
    else if(Math.random()<0.04) drv.objs.push({kind:'nitro', lane:free, x:drvLaneX(free), y:y+70, vf:1, spr:drvItemSprite('nitro')});
  }
  function drvFx(txt, x, y, col){ drv.fx.push({txt, x, y, col, life:0.9}); if(drv.fx.length>12) drv.fx.shift(); }
  function drvStep(dt){
    const d=drv; d.time+=dt;
    const sp=d.baseSpeed*drvSpeedMult(), dy=sp*dt;
    d.scroll+=dy; d.dist+=dy/12;
    if(d.nitro>0) d.nitro-=dt;
    if(d.inv>0) d.inv-=dt;
    d.hitFlash=Math.max(0,d.hitFlash-dt*2.5); d.shake=Math.max(0,d.shake-dt*30); d.wobble=Math.max(0,d.wobble-dt);
    // Spurwechsel weich
    if(d.grip<0.8){ d.slipT-=dt; if(d.slipT<=0){ d.slip=(Math.random()<0.5?-1:1)*(1-d.grip)*34; d.slipT=2.5+Math.random()*4*d.grip; d.wobble=Math.max(d.wobble,0.4); } }
    d.slip*=Math.exp(-dt*3);
    const tx=drvLaneX(d.lane)+d.slip; const vx=(tx-d.px)*Math.min(1,dt*14*(0.35+0.65*d.grip)); d.px+=vx;
    if(d.season.fall){ while(d.flakes.length<(d.season.fall==='snow'?36:18)) d.flakes.push({x:Math.random()*d.W, y:-10-Math.random()*d.H, v:40+Math.random()*60, r:Math.random()*6, s:1+Math.random()*2.2});
      for(const f of d.flakes){ f.y+=(f.v+dy*0.25)*dt; f.x+=Math.sin((f.y+f.r*40)*0.02)*dt*22; f.r+=dt*2; if(f.y>d.H+10){ f.y=-10; f.x=Math.random()*d.W; } } } d.tilt=Math.max(-0.3,Math.min(0.3, vx*0.05));
    // Objekte bewegen + spawnen
    d.nextRow-=dy;
    if(d.nextRow<=0){ drvSpawnRow(-120); d.nextRow=Math.max(170, 270-d.time*1.1)*(0.9+Math.random()*0.25); }
    for(const o of d.objs) o.y+=dy*o.vf;
    for(const s of d.scen) s.y+=dy;
    d.objs=d.objs.filter(o=>o.y<d.H+160 && !o.gone);
    d.scen=d.scen.filter(s=>s.y<d.H+60);
    while(d.scen.length<Math.ceil(d.H/70)+3){ const top=d.scen.reduce((m,s)=>Math.min(m,s.y), d.H); drvAddScenery(top-60-Math.random()*30); }
    // Kollisionen
    const car=drvCarSprite(d.type, d.car.color, d.car.spoiler), cw=car.w*0.62, ch=car.h*0.7, cy=d.H-150;
    for(const o of d.objs){
      if(o.gone) continue;
      const ow=o.spr.w*(o.kind==='coin'?0.9:0.62), oh=o.spr.h*(o.kind==='coin'?0.9:0.7);
      if(Math.abs(o.x-d.px)<(cw+ow)/2 && Math.abs(o.y-cy)<(ch+oh)/2){
        if(o.kind==='coin'){
          o.gone=true; d.coins++;
          const v=Math.round(d.coinVal*(0.5+0.5*d.hp/100)*(0.55+0.45*d.grip)*evMoneyMult()*(d.nitro>0?2:1)*100)/100;
          d.cash=Math.round((d.cash+v)*100)/100; if(d.coins%2===1 || v>=100) drvFx('+'+fmtMoney(v)+' €', o.x+(Math.random()-0.5)*30, o.y-10, '#ffd400'); beep(1300+Math.random()*200,0.05,'triangle',0.07);
        } else if(o.kind==='repair'){ o.gone=true; d.hp=Math.min(100,d.hp+20); drvFx('+20 HP', o.x, o.y, '#2fe08a'); beep(700,0.1,'sine',0.1); }
        else if(o.kind==='nitro'){ o.gone=true; d.nitro=4; drvFx('NITRO!', o.x, o.y, '#4da3ff'); beep(900,0.15,'sawtooth',0.06); }
        else if(d.inv<=0){
          const h=DRV_HITS[o.kind], dmg=Math.round(h.hp*(d.grip<1?1+(1-d.grip)*0.8:1)); d.hp=Math.max(0, d.hp-dmg); d.hits++; d.inv=1.2; d.hitFlash=DRV_SLIP[o.kind]?0.4:1; d.shake=DRV_SLIP[o.kind]?4:10;
          if(DRV_SLIP[o.kind]){ d.wobble=0.6+(1-d.grip)*1.2; d.slip=(Math.random()<0.5?-1:1)*(1-d.grip)*60; } else o.gone=o.kind==='cone';
          drvFx('-'+dmg+' HP · '+h.label, d.px, cy-60, '#ff5b5b'); beep(130,0.25,'sawtooth',0.14);
          if(navigator.vibrate) try{ navigator.vibrate(60); }catch(e){}
          if(d.hp<=0){ drvEnd(true); return; }
        }
      }
    }
    for(const f of d.fx){ f.life-=dt; f.y-=40*dt; }
    d.fx=d.fx.filter(f=>f.life>0);
  }
  function drvDraw(){
    const d=drv; if(!d) return; const x=d.x, W=d.W, H=d.H;
    x.save();
    if(d.shake>0) x.translate((Math.random()-0.5)*d.shake,(Math.random()-0.5)*d.shake*0.5);
    // Rasen
    const sea=d.season||drvSeason();
    x.fillStyle=sea.grass; x.fillRect(-20,-20,W+40,H+40);
    x.fillStyle=sea.stripe; const gs=80, go=d.scroll%(gs*2);
    for(let y=-gs*2+go; y<H; y+=gs*2) x.fillRect(-20,y,W+40,gs);
    // Bordstein rot/weiß
    const kh=26, ko=d.scroll%(kh*2);
    for(let y=-kh*2+ko; y<H; y+=kh){ const i=Math.round((y-ko)/kh); x.fillStyle=i%2?'#f2f2f2':'#d62828'; x.fillRect(d.roadX-9,y,9,kh); x.fillRect(d.roadX+d.roadW,y,9,kh); }
    // Asphalt
    const ag=x.createLinearGradient(d.roadX,0,d.roadX+d.roadW,0); ag.addColorStop(0,'#2a2d33'); ag.addColorStop(0.5,'#34383f'); ag.addColorStop(1,'#2a2d33');
    x.fillStyle=ag; x.fillRect(d.roadX,0,d.roadW,H);
    if(sea.key==='winter'){ x.fillStyle='rgba(255,255,255,.55)'; x.fillRect(d.roadX,0,14,H); x.fillRect(d.roadX+d.roadW-14,0,14,H); x.fillStyle='rgba(200,225,250,.12)'; x.fillRect(d.roadX,0,d.roadW,H); }
    if(sea.key==='herbst'){ x.fillStyle='rgba(217,83,30,.18)'; x.fillRect(d.roadX,0,10,H); x.fillRect(d.roadX+d.roadW-10,0,10,H); }
    // Randlinien + Spurmarkierungen
    x.fillStyle='#e8e8e8'; x.fillRect(d.roadX+4,0,3,H); x.fillRect(d.roadX+d.roadW-7,0,3,H);
    const dl=34, dg=30, off=d.scroll%(dl+dg);
    x.fillStyle='rgba(255,255,255,.75)';
    for(let l=1;l<3;l++){ const lx=d.roadX+d.laneW*l-2; for(let y=-dl-dg+off; y<H; y+=dl+dg) x.fillRect(lx,y,4,dl); }
    // Landschaft
    for(const s of d.scen){ const sp=drvSpriteFor(s.kind); x.drawImage(sp.c, s.x-sp.w/2, s.y-sp.h/2, sp.w, sp.h); }
    // Objekte
    for(const o of d.objs){ if(o.gone) continue;
      let yy=o.y;
      if(o.kind==='coin'){ const s=0.85+0.15*Math.sin(d.time*8+o.y*0.05); x.drawImage(o.spr.c, o.x-o.spr.w*s/2, yy-o.spr.h/2, o.spr.w*s, o.spr.h); }
      else x.drawImage(o.spr.c, o.x-o.spr.w/2, yy-o.spr.h/2, o.spr.w, o.spr.h);
    }
    // Spielerauto
    if(!d.idle){
      const sp=drvCarSprite(d.type, d.car.color, d.car.spoiler), cy=H-150;
      if(d.nitro>0){ x.fillStyle='rgba(77,163,255,.55)'; for(let i=0;i<3;i++){ const fl=18+Math.random()*16; x.beginPath(); x.moveTo(d.px-10+i*10,cy+sp.h/2-8); x.lineTo(d.px-6+i*10,cy+sp.h/2-8+fl); x.lineTo(d.px-2+i*10,cy+sp.h/2-8); x.fill(); } }
      if(!(d.inv>0 && Math.floor(d.inv*12)%2===0)){
        x.save(); x.translate(d.px, cy); x.rotate(d.tilt + (d.wobble>0?Math.sin(d.time*30)*0.12:0));
        x.drawImage(sp.c, -sp.w/2, -sp.h/2, sp.w, sp.h); x.restore();
      }
      if(d.nitro>0){ x.strokeStyle='rgba(255,255,255,.25)'; x.lineWidth=2; for(let i=0;i<6;i++){ const lx=d.roadX+Math.random()*d.roadW, ly=Math.random()*H; x.beginPath(); x.moveTo(lx,ly); x.lineTo(lx,ly+40); x.stroke(); } }
    }
    if(sea.fall && d.flakes){ for(const f of d.flakes){
      if(sea.fall==='snow'){ x.fillStyle='rgba(255,255,255,.9)'; x.beginPath(); x.arc(f.x,f.y,f.s,0,7); x.fill(); }
      else { x.save(); x.translate(f.x,f.y); x.rotate(f.r); x.fillStyle = sea.fall==='leaves' ? ['#d9531e','#f2a03d','#b8321a'][Math.floor(f.s*10)%3] : '#ffc2df'; x.beginPath(); x.ellipse(0,0,f.s*2.2,f.s*1.2,0,0,7); x.fill(); x.restore(); } } }
    // Einblendungen
    x.font='bold 13px sans-serif'; x.textAlign='center';
    for(const f of d.fx){ x.globalAlpha=Math.min(1,f.life*1.6); x.fillStyle='#000'; x.fillText(f.txt,f.x+1,f.y+1); x.fillStyle=f.col; x.fillText(f.txt,f.x,f.y); }
    x.globalAlpha=1;
    x.restore();
    if(d.hitFlash>0){ x.fillStyle='rgba(255,40,40,'+(d.hitFlash*0.28)+')'; x.fillRect(0,0,W,H); }
  }
  function drvScore(){ return Math.floor(drv.dist)+drv.coins*10; }
  function drvHud(){
    const d=drv;
    el('drvScore').textContent=drvScore().toLocaleString('de-DE');
    el('drvCash').textContent='+'+fmtMoney(d.cash);
    el('drv2x').classList.toggle('hidden', evMoneyMult()<2);
    el('drvHpVal').textContent=Math.round(d.hp);
    const f=el('drvHpFill'); f.style.width=d.hp+'%'; f.classList.toggle('mid', d.hp<60 && d.hp>=30); f.classList.toggle('low', d.hp<30);
    el('drvKmh').textContent=Math.min(d.model.top+(d.nitro>0?60:0), Math.round(d.model.top*0.62*drvSpeedMult()));
    el('drvNitro').classList.toggle('hidden', !(d.nitro>0));
  }
  function drvFrame(ts){
    const d=drv; if(!d || d.over || d.idle) return;
    d.raf=requestAnimationFrame(drvFrame);
    if(d.paused){ d.last=ts; return; }
    const dt=Math.min(0.05, d.last?(ts-d.last)/1000:0.016); d.last=ts;
    drvStep(dt); if(d.over) return;
    drvDraw(); drvHud();
    if((d.engT=(d.engT||0)+dt)>0.25){ d.engT=0; drvEngineSet(true, 0.8+0.45*(drvSpeedMult()-1)/0.8+(d.nitro>0?0.15:0)); }
  }
  function drvPause(on){
    if(!drv || drv.idle || drv.over) return;
    drv.paused=on; el('drvPausePanel').classList.toggle('hidden', !on); drvEngineSet(!on, 0.85);
  }
  // Fahrt abrechnen: Geld gutschreiben, HP aufs Auto übertragen, Highscore
  function drvEnd(crashed, silent){
    const d=drv; if(!d || d.idle || d.over) return;
    d.over=true; drvStopLoop();
    const car=d.car, score=drvScore();
    const distBonus=Math.round(d.dist*d.coinVal*0.01*evMoneyMult()*100)/100;
    const total=Math.round((d.cash+distBonus)*100)/100;
    car.hp=Math.max(0, Math.round(d.hp));
    if(total>0){ money=Math.round((money+total)*100)/100; logTx(total, 'Straßenrennen: '+car.nickname); }
    driveStats.runs++; driveStats.earned=Math.round((driveStats.earned+total)*100)/100; driveStats.coins+=d.coins; driveStats.bestDist=Math.max(driveStats.bestDist, Math.floor(d.dist));
    const newBest=score>driveBest.score; if(newBest) driveBest={score, carKey:car.carKey};
    car.best=Math.max(car.best||0, score);
    updateHud();
    if(silent) return;
    d.hitFlash=0; d.shake=0; drvDraw();
    el('drvEndTitle').textContent = crashed ? '💥 Totalschaden!' : '🏁 Fahrt beendet';
    el('drvNewBest').classList.toggle('hidden', !newBest);
    const hpLost=d.hpStart-car.hp;
    el('drvEndRows').innerHTML=
      '<div><span>Strecke</span><b>'+Math.floor(d.dist).toLocaleString('de-DE')+' m</b></div>'+
      '<div><span>Coins</span><b>'+d.coins+' · '+fmtMoney(d.cash)+' €</b></div>'+
      '<div><span>Streckenbonus</span><b>'+fmtMoney(distBonus)+' €</b></div>'+
      '<div><span>Gesamt verdient</span><b>+'+fmtMoney(total)+' €</b></div>'+
      '<div><span>Score</span><b>'+score.toLocaleString('de-DE')+'</b></div>'+
      '<div><span>Auto-HP</span><b class="'+(hpLost>0?'neg':'')+'">'+car.hp+' / 100'+(hpLost>0?' (−'+hpLost+')':'')+'</b></div>'+
      '<div><span>Reifen-Grip</span><b class="'+(d.grip<0.8?'neg':'')+'">'+Math.round(d.grip*100)+' %</b></div>';
    el('drvAgainBtn').disabled = car.hp<=0;
    el('drvAgainBtn').textContent = car.hp<=0 ? '🔧 Erst reparieren' : '🔁 Nochmal';
    ['drvHud','drvLeft','drvRight'].forEach(i=>el(i).classList.add('hidden'));
    el('drvEndPanel').classList.remove('hidden');
    if(crashed) sfxError(); else sfxWin();
  }
  function driveLeave(){ if(drv && !drv.idle && !drv.over) drvEnd(false, true); drvStopLoop(); }
  // Steuerung: Tippen links/rechts, Wischen, Pfeiltasten
  (function(){
    const st=el('drvStage'); let sx=null, sy=null;
    st.addEventListener('pointerdown', e=>{ if(e.target.closest('button')) return; sx=e.clientX; sy=e.clientY; });
    st.addEventListener('pointerup', e=>{
      if(sx==null) return; const dx=e.clientX-sx, dy=e.clientY-sy; sx=null;
      if(Math.abs(dx)>24 && Math.abs(dx)>Math.abs(dy)) drvMove(dx>0?1:-1);
      else if(Math.abs(dx)<12 && Math.abs(dy)<12){ const r=st.getBoundingClientRect(); drvMove(e.clientX-r.left<r.width/2?-1:1); }
    });
    document.addEventListener('keydown', e=>{
      if(currentApp!=='drive' || !drv || drv.idle) return;
      if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A'){ drvMove(-1); e.preventDefault(); }
      else if(e.key==='ArrowRight'||e.key==='d'||e.key==='D'){ drvMove(1); e.preventDefault(); }
      else if(e.key==='Escape'||e.key==='p'){ drvPause(!drv.paused); }
    });
    document.addEventListener('visibilitychange', ()=>{ if(document.hidden) drvPause(true); });
  })();
  el('drvGoBtn').addEventListener('click', drvStart);
  el('drvPauseBtn').addEventListener('click', ()=>drvPause(true));
  el('drvResumeBtn').addEventListener('click', ()=>drvPause(false));
  el('drvQuitBtn').addEventListener('click', ()=>{ el('drvPausePanel').classList.add('hidden'); drvEnd(false); });
  el('drvAgainBtn').addEventListener('click', ()=>{ drvStart(); });
  el('drvGarageBtn').addEventListener('click', ()=>openApp('garage'));

  // ------- Tipico: Sportwetten mit Live-Spielsimulation (90 Spielminuten = ca. 1 echte Minute) -------
  const TIP_TEAMS = [
    {n:'Real Madrid',sh:'RMA',id:86,r:94,c1:'#ffffff',c2:'#febe10'},
    {n:'Manchester City',sh:'MCI',id:382,r:93,c1:'#6cabdd',c2:'#1c2c5b'},
    {n:'FC Barcelona',sh:'BAR',id:83,r:92,c1:'#a50044',c2:'#004d98'},
    {n:'Bayern München',sh:'FCB',id:132,r:92,c1:'#dc052d',c2:'#ffffff'},
    {n:'Liverpool',sh:'LIV',id:364,r:91,c1:'#c8102e',c2:'#f6eb61'},
    {n:'Arsenal',sh:'ARS',id:359,r:91,c1:'#ef0107',c2:'#ffffff'},
    {n:'Paris Saint-Germain',sh:'PSG',id:160,r:90,c1:'#004170',c2:'#da291c'},
    {n:'Inter',sh:'INT',id:110,r:89,c1:'#0068a8',c2:'#000000'},
    {n:'Chelsea',sh:'CHE',id:363,r:86,c1:'#034694',c2:'#ffffff'},
    {n:'Atlético Madrid',sh:'ATM',id:1068,r:86,c1:'#cb3524',c2:'#ffffff'},
    {n:'Bayer Leverkusen',sh:'B04',id:131,r:86,c1:'#e32221',c2:'#000000'},
    {n:'Borussia Dortmund',sh:'BVB',id:124,r:85,c1:'#fde100',c2:'#000000'},
    {n:'Juventus',sh:'JUV',id:111,r:85,c1:'#ffffff',c2:'#000000'},
    {n:'Napoli',sh:'NAP',id:114,r:85,c1:'#12a0d7',c2:'#ffffff'},
    {n:'AC Milan',sh:'MIL',id:103,r:84,c1:'#fb090b',c2:'#000000'},
    {n:'Tottenham',sh:'TOT',id:367,r:83,c1:'#ffffff',c2:'#132257'},
    {n:'Newcastle United',sh:'NEW',id:361,r:83,c1:'#241f20',c2:'#ffffff'},
    {n:'Aston Villa',sh:'AVL',id:362,r:83,c1:'#670e36',c2:'#95bfe5'},
    {n:'Manchester United',sh:'MUN',id:360,r:82,c1:'#da291c',c2:'#000000'},
    {n:'Atalanta',sh:'ATA',id:105,r:82,c1:'#1e71b8',c2:'#000000'},
    {n:'RB Leipzig',sh:'RBL',id:11420,r:82,c1:'#ffffff',c2:'#dd0741'},
    {n:'Benfica',sh:'SLB',id:1929,r:82,c1:'#e83030',c2:'#ffffff'},
    {n:'Galatasaray',sh:'GS',id:432,r:81,c1:'#a90432',c2:'#fdb912'},
    {n:'Sporting CP',sh:'SCP',id:2250,r:81,c1:'#00805f',c2:'#ffffff'},
    {n:'FC Porto',sh:'POR',id:437,r:81,c1:'#00428c',c2:'#ffffff'},
    {n:'Fenerbahçe',sh:'FB',id:436,r:80,c1:'#163962',c2:'#ffed00'},
    {n:'AS Roma',sh:'ROM',id:104,r:80,c1:'#8e1f2f',c2:'#f0bc42'},
    {n:'Eintracht Frankfurt',sh:'SGE',id:125,r:80,c1:'#e1000f',c2:'#000000'},
    {n:'VfB Stuttgart',sh:'VFB',id:134,r:80,c1:'#ffffff',c2:'#e32219'},
    {n:'PSV Eindhoven',sh:'PSV',id:148,r:79,c1:'#ed1c24',c2:'#ffffff'},
    {n:'Olympique Marseille',sh:'OM',id:176,r:79,c1:'#2faee0',c2:'#ffffff'},
    {n:'AS Monaco',sh:'ASM',id:174,r:79,c1:'#e51b22',c2:'#ffffff'},
    {n:'Villarreal',sh:'VIL',id:102,r:79,c1:'#fff200',c2:'#005187'},
    {n:'Beşiktaş',sh:'BJK',id:1895,r:78,c1:'#000000',c2:'#ffffff'},
    {n:'Feyenoord',sh:'FEY',id:142,r:78,c1:'#e4002b',c2:'#ffffff'},
    {n:'Ajax',sh:'AJA',id:139,r:77,c1:'#d2122e',c2:'#ffffff'},
    {n:'Club Brügge',sh:'CLU',id:570,r:77,c1:'#0059a4',c2:'#000000'},
    {n:'Lille',sh:'LIL',id:166,r:77,c1:'#e01e13',c2:'#1b2b5b'},
    {n:'Celtic',sh:'CEL',id:256,r:76,c1:'#018749',c2:'#ffffff'},
    {n:'Trabzonspor',sh:'TS',id:997,r:74,c1:'#8b1538',c2:'#4fa3d1'}
  ];
  const TIP_WIN_MAX = 100, TIP_EXACT_MAX = 50000, TIP_DERBY = ['Fenerbahçe','Galatasaray'];
  let tipFixtures=[], tipHistory=[], tipStats={bets:0, won:0, staked:0, paid:0};
  let tipSel=null, tipBetType='win', tipPickSide=0, tipScH=1, tipScA=0, tipActive=null;
  const tipTeam = n=>TIP_TEAMS.find(t=>t.n===n) || TIP_TEAMS[0];
  const tipEsc = s=>String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const tipFmt = n=>(Math.round(n*100)/100).toLocaleString('de-DE',{minimumFractionDigits:2, maximumFractionDigits:2});
  const tipLogoFailed = new Set();
  function tipBadge(t, cls){ return '<span class="tipBadge '+(cls||'')+'" style="background:'+t.c1+'; color:'+t.c2+'; border-color:'+t.c2+';">'+t.sh+'</span>'; }
  function tipLogo(t, cls){
    if(tipLogoFailed.has(t.id)) return tipBadge(t, cls);
    return '<img class="tipLogo '+(cls||'')+'" src="https://a.espncdn.com/i/teamlogos/soccer/500/'+t.id+'.png" alt="'+tipEsc(t.n)+'" loading="lazy" decoding="async" data-tl="'+t.id+'">';
  }
  document.addEventListener('error', e=>{
    const t=e.target; if(!t || t.tagName!=='IMG' || !t.dataset || !t.dataset.tl) return;
    const id=+t.dataset.tl; tipLogoFailed.add(id);
    const team=TIP_TEAMS.find(x=>x.id===id); if(!team) return;
    const w=document.createElement('span'); w.innerHTML=tipBadge(team, t.className.replace('tipLogo','').trim());
    t.replaceWith(w.firstChild);
  }, true);

  // ---- Wahrscheinlichkeiten (Poisson) ----
  function tipLambdas(h,a){
    const d=(h.r-a.r)/28;
    return [Math.max(0.25, 1.45*Math.exp(d)+0.12), Math.max(0.2, 1.2*Math.exp(-d))];
  }
  const tipFact = n=>{ let f=1; for(let i=2;i<=n;i++) f*=i; return f; };
  const tipPois = (k,l)=>Math.exp(-l)*Math.pow(l,k)/tipFact(k);
  function tipProbs(h,a){
    const [lh,la]=tipLambdas(h,a); let ph=0, pd=0, pa=0;
    for(let i=0;i<=10;i++) for(let j=0;j<=10;j++){ const p=tipPois(i,lh)*tipPois(j,la); if(i>j) ph+=p; else if(i===j) pd+=p; else pa+=p; }
    return {lh, la, ph, pd, pa};
  }
  // Sieger-Wette ohne Unentschieden (Unentschieden = Einsatz zurück), ca. 5 % Buchmacher-Marge
  function tipWinQuotes(fx){
    const p=tipProbs(tipTeam(fx.h), tipTeam(fx.a)); const s=p.ph+p.pa;
    const q=x=>Math.min(12, Math.max(1.08, Math.round(0.95/x*100)/100));
    return [q(p.ph/s), q(p.pa/s)];
  }
  function tipExactQuote(fx, sh, sa){
    const [lh,la]=tipLambdas(tipTeam(fx.h), tipTeam(fx.a));
    const p=tipPois(sh,lh)*tipPois(sa,la);
    return Math.min(500, Math.max(3, Math.round(0.85/p*10)/10));
  }
  function tipSamplePois(l){ let k=0, p=Math.exp(-l), s=p; const u=Math.random(); while(u>s && k<10){ k++; p*=l/k; s+=p; } return k; }

  function tipNewFixtures(){
    const pool=TIP_TEAMS.map(t=>t.n).sort(()=>Math.random()-0.5);
    const list=[];
    if(Math.random()<0.6){ const d=Math.random()<0.5?TIP_DERBY:[TIP_DERBY[1],TIP_DERBY[0]]; list.push({h:d[0], a:d[1], derby:true}); }
    for(const n of pool){
      if(list.length>=7) break;
      if(list.some(f=>f.h===n||f.a===n)) continue;
      const opp=pool.find(m=>m!==n && !list.some(f=>f.h===m||f.a===m));
      if(!opp) break;
      list.push({h:n, a:opp});
    }
    tipFixtures=list.map((f,i)=>Object.assign({id:Date.now()+i}, f));
  }

  function tipShowTab(tab){
    document.querySelectorAll('#tipTabs button').forEach(b=>b.classList.toggle('active', b.dataset.ttab===tab));
    el('tipTabGames').classList.toggle('hidden', tab!=='games');
    el('tipTabBets').classList.toggle('hidden', tab!=='bets');
    if(tab==='games') tipRenderGames();
    if(tab==='bets') tipRenderBets();
  }
  document.querySelectorAll('#tipTabs button').forEach(b=>b.addEventListener('click', ()=>{ tipShowTab(b.dataset.ttab); sfxOpen(); }));
  function tipView(v){ ['List','Bet','Sim'].forEach(x=>el('tip'+x+'View').classList.toggle('hidden', x!==v)); }
  function tipRenderGames(){
    if(tipActive){ tipView('Sim'); return; }
    if(tipSel){ tipView('Bet'); tipRenderBet(); return; }
    tipView('List');
    if(!tipFixtures.length) tipNewFixtures();
    el('tipFixtures').innerHTML=tipFixtures.map(f=>{
      const h=tipTeam(f.h), a=tipTeam(f.a), q=tipWinQuotes(f);
      return '<button class="tipFx" data-fx="'+f.id+'">'+(f.derby?'<div class="tipDerby">🔥 Derby · Kıtalararası Derbi</div>':'')+
        '<div class="tipFxRow"><div class="tipFxTeam">'+tipLogo(h)+'<span>'+tipEsc(h.n)+'</span></div><div class="tipVs">vs</div><div class="tipFxTeam right"><span>'+tipEsc(a.n)+'</span>'+tipLogo(a)+'</div></div>'+
        '<div class="tipFxQuotes"><span>1 · <b>'+q[0].toFixed(2)+'</b></span><span>2 · <b>'+q[1].toFixed(2)+'</b></span><span>🎯 Ergebnis</span></div></button>';
    }).join('');
  }
  el('tipFixtures').addEventListener('click', e=>{
    const b=e.target.closest('[data-fx]'); if(!b) return;
    tipSel=tipFixtures.find(f=>String(f.id)===b.dataset.fx); tipBetType='win'; tipPickSide=0; tipScH=1; tipScA=0;
    el('tipStake').value=10; sfxOpen(); tipRenderGames();
  });
  el('tipRefreshBtn').addEventListener('click', ()=>{ tipNewFixtures(); tipRenderGames(); sfxOpen(); });
  el('tipBetBack').addEventListener('click', ()=>{ tipSel=null; tipRenderGames(); });

  function tipStakeVal(){ const v=parseAmt(el('tipStake').value); return isFinite(v)?Math.round(v*100)/100:0; }
  function tipCurrentQuote(){
    if(!tipSel) return 0;
    return tipBetType==='win' ? tipWinQuotes(tipSel)[tipPickSide] : tipExactQuote(tipSel, tipScH, tipScA);
  }
  function tipRenderBet(){
    const f=tipSel, h=tipTeam(f.h), a=tipTeam(f.a), q=tipWinQuotes(f);
    el('tipBetHead').innerHTML='<div class="tipMhTeam">'+tipLogo(h,'big')+'<b>'+tipEsc(h.n)+'</b></div><div class="tipVs">vs</div><div class="tipMhTeam">'+tipLogo(a,'big')+'<b>'+tipEsc(a.n)+'</b></div>';
    document.querySelectorAll('#tipTypeSeg button').forEach(b=>b.classList.toggle('active', b.dataset.btype===tipBetType));
    el('tipWinBox').classList.toggle('hidden', tipBetType!=='win');
    el('tipExactBox').classList.toggle('hidden', tipBetType!=='exact');
    el('tipWinBox').innerHTML=[h,a].map((t,i)=>'<button class="tipPick'+(tipPickSide===i?' active':'')+'" data-side="'+i+'">'+tipLogo(t)+'<span>'+tipEsc(t.n)+'</span><b>'+q[i].toFixed(2)+'</b></button>').join('')+
      '<div class="tipSmall">Unentschieden: Einsatz zurück</div>';
    el('tipScH').textContent=tipScH; el('tipScA').textContent=tipScA;
    el('tipExactQuote').textContent=tipExactQuote(f, tipScH, tipScA).toFixed(1).replace('.',',');
    const chips = tipBetType==='win' ? [5,10,25,50,100] : [100,500,1000,5000,10000,50000];
    el('tipChips').innerHTML=chips.map(c=>'<button data-chip="'+c+'">'+c.toLocaleString('de-DE')+' €</button>').join('');
    tipUpdatePotential();
  }
  function tipUpdatePotential(){
    const st=tipStakeVal(), q=tipCurrentQuote(), max=tipBetType==='win'?TIP_WIN_MAX:TIP_EXACT_MAX;
    let msg='', ok=true;
    if(st<1){ msg='Mindesteinsatz 1 €'; ok=false; }
    else if(st>max){ msg = tipBetType==='win' ? '⚠️ Über 100 € nur mit exaktem Ergebnis möglich' : '⚠️ Maximal '+max.toLocaleString('de-DE')+' € pro Wette'; ok=false; }
    else if(st>money){ msg='⚠️ Nicht genug Geld'; ok=false; }
    else msg='Möglicher Gewinn: <b>'+tipFmt(st*q)+' €</b> (Quote '+q.toFixed(2).replace('.',',')+')';
    el('tipPotential').innerHTML=msg; el('tipPlaceBtn').disabled=!ok;
  }
  el('tipTypeSeg').addEventListener('click', e=>{ const b=e.target.closest('[data-btype]'); if(!b) return; tipBetType=b.dataset.btype; if(tipBetType==='win' && tipStakeVal()>TIP_WIN_MAX) el('tipStake').value=TIP_WIN_MAX; tipRenderBet(); });
  el('tipWinBox').addEventListener('click', e=>{ const b=e.target.closest('[data-side]'); if(!b) return; tipPickSide=+b.dataset.side; tipRenderBet(); });
  el('tipExactBox').addEventListener('click', e=>{ const b=e.target.closest('[data-sc]'); if(!b) return;
    const d=+b.dataset.d; if(b.dataset.sc==='h') tipScH=Math.max(0,Math.min(9,tipScH+d)); else tipScA=Math.max(0,Math.min(9,tipScA+d)); tipRenderBet(); });
  el('tipChips').addEventListener('click', e=>{ const b=e.target.closest('[data-chip]'); if(!b) return; el('tipStake').value=b.dataset.chip; tipUpdatePotential(); });
  el('tipStake').addEventListener('input', tipUpdatePotential);

  // ---- Spiel vorab auswürfeln, dann live abspielen ----
  function tipPlace(){
    const st=tipStakeVal(), q=tipCurrentQuote(), max=tipBetType==='win'?TIP_WIN_MAX:TIP_EXACT_MAX;
    if(!tipSel || st<1 || st>max || st>money){ sfxError(); tipUpdatePotential(); return; }
    const f=tipSel, h=tipTeam(f.h), a=tipTeam(f.a), [lh,la]=tipLambdas(h,a);
    const gh=tipSamplePois(lh), ga=tipSamplePois(la);
    const goals=[]; for(let i=0;i<gh;i++) goals.push(0); for(let i=0;i<ga;i++) goals.push(1);
    goals.sort(()=>Math.random()-0.5);
    const mins=goals.map(()=>2+Math.floor(Math.random()*84)).sort((x,y)=>x-y);
    for(let i=1;i<mins.length;i++) if(mins[i]-mins[i-1]<3) mins[i]=Math.min(88, mins[i-1]+3);
    const bet = tipBetType==='win' ? {type:'win', side:tipPickSide} : {type:'exact', h:tipScH, a:tipScA};
    spend(st, 'Tipico-Wette: '+f.h+' – '+f.a, ()=>{
      tipActive={h:f.h, a:f.a, derby:!!f.derby, stake:st, quote:q, bet, final:[gh,ga], goals:goals.map((t,i)=>({team:t, min:mins[i]})), id:f.id};
      tipStats.bets++; tipStats.staked=Math.round((tipStats.staked+st)*100)/100;
      tipFixtures=tipFixtures.filter(x=>x.id!==f.id); tipSel=null;
      tipStartSim(); tipRenderGames();
    }, null, {noBonus:true});
  }
  el('tipPlaceBtn').addEventListener('click', tipPlace);

  function tipBetLabel(m){
    if(m.bet.type==='win') return '🏆 Sieg '+(m.bet.side===0?m.h:m.a);
    return '🎯 Ergebnis '+m.bet.h+':'+m.bet.a;
  }
  // Auszahlung berechnen (auch ohne Animation, z. B. nach Neuladen)
  function tipSettle(m){
    const [gh,ga]=m.final; let payout=0, status='lost';
    if(m.bet.type==='win'){
      if(gh===ga){ payout=m.stake; status='push'; }
      else if((gh>ga?0:1)===m.bet.side){ payout=m.stake*m.quote; status='won'; }
    } else if(m.bet.h===gh && m.bet.a===ga){ payout=m.stake*m.quote; status='won'; }
    payout=Math.round(payout*100)/100;
    if(payout>0){ money=Math.round((money+payout)*100)/100; logTx(payout, status==='push'?'Tipico: Einsatz zurück':'Tipico-Gewinn: '+m.h+' '+gh+':'+ga+' '+m.a); }
    if(status==='won') tipStats.won++;
    tipStats.paid=Math.round((tipStats.paid+payout)*100)/100;
    tipHistory.unshift({h:m.h, a:m.a, score:gh+':'+ga, tip:tipBetLabel(m), stake:m.stake, quote:m.quote, payout, status, day:gameDay});
    if(tipHistory.length>40) tipHistory.length=40;
    updateHud();
    return {payout, status};
  }

  // ---- Live-Simulation auf dem Canvas ----
  const TIP_FORM = [[0.05,0.5],[0.2,0.15],[0.18,0.38],[0.18,0.62],[0.2,0.85],[0.36,0.25],[0.34,0.5],[0.36,0.75],[0.5,0.18],[0.53,0.5],[0.5,0.82]];
  const TIP_SIM_SEC = 60; // 90 Minuten in 60 Sekunden
  let tipSim=null;
  function tipStartSim(){
    const m=tipActive, h=tipTeam(m.h), a=tipTeam(m.a);
    el('tipSbHome').innerHTML=tipLogo(h)+'<span>'+h.sh+'</span>';
    el('tipSbAway').innerHTML=tipLogo(a)+'<span>'+a.sh+'</span>';
    el('tipSbScore').textContent='0 : 0'; el('tipSbMin').textContent="0'";
    el('tipBetNote').innerHTML='Dein Tipp: <b>'+tipEsc(tipBetLabel(m))+'</b> · Einsatz '+tipFmt(m.stake)+' € · Quote '+m.quote.toFixed(2).replace('.',',');
    el('tipTicker').innerHTML='<div>⏱️ Anpfiff: '+tipEsc(m.h)+' gegen '+tipEsc(m.a)+'</div>';
    el('tipResult').classList.add('hidden'); el('tipDoneBtn').classList.add('hidden');
    el('tipSpeedBtn').disabled=false; el('tipSkipBtn').disabled=false; el('tipSpeedBtn').textContent='⏩ 2×';
    const players=[];
    for(let t=0;t<2;t++) TIP_FORM.forEach((p,i)=>players.push({t, i, bx:p[0], by:p[1], x:t?1-p[0]:p[0], y:p[1]}));
    tipSim={min:0, score:[0,0], gi:0, speed:1, poss:0, carrier:9, ball:{x:0.5,y:0.5}, pass:null, hold:0.4, pause:0, half:false, last:0, done:false, players, flash:0, cols:[h,a]};
    tipKickoff(0);
    if(tipSim.raf) cancelAnimationFrame(tipSim.raf);
    tipSim.raf=requestAnimationFrame(tipFrame);
  }
  const tipPl = (t,i)=>tipSim.players[t*11+i];
  function tipKickoff(team){
    const S=tipSim; S.poss=team; S.carrier=9; S.pass=null; S.ball={x:0.5,y:0.5}; S.hold=0.6;
    S.players.forEach(p=>{ p.x=p.t?1-p.bx*0.95:p.bx*0.95; p.y=p.by; });
    const c=tipPl(team,9); c.x=0.5; c.y=0.5;
  }
  const tipDir = t=>t===0?1:-1; // Heim spielt nach rechts
  const tipAtk = (t,x)=>t===0?x:1-x; // Fortschritt Richtung gegnerisches Tor (0..1)
  function tipDue(){ const g=tipActive.goals[tipSim.gi]; return g && tipSim.min>=g.min ? g : null; }
  function tipNearest(t, x, y){ let best=null, bd=9; for(let i=1;i<11;i++){ const p=tipPl(t,i), d=(p.x-x)**2+(p.y-y)**2; if(d<bd){ bd=d; best=i; } } return best; }
  function tipChoosePass(){
    const S=tipSim, t=S.poss, c=tipPl(t,S.carrier), due=tipDue(), push=due&&due.team===t;
    let best=null, bw=-1;
    for(let i=1;i<11;i++){ if(i===S.carrier) continue;
      const p=tipPl(t,i), fwd=tipAtk(t,p.x)-tipAtk(t,c.x), dist=Math.hypot(p.x-c.x,(p.y-c.y)*0.65);
      if(dist>0.45) continue;
      const w=Math.random()*(1+Math.max(-0.3,fwd)*(push?6:2.5));
      if(w>bw){ bw=w; best=i; } }
    return best==null ? (S.carrier===9?10:9) : best;
  }
  function tipStep(dt){
    const S=tipSim, m=tipActive;
    if(S.pause>0){ S.pause-=dt; if(S.pause<=0 && S.after){ const f=S.after; S.after=null; f(); } return; }
    S.min=Math.min(90, S.min + dt*90/TIP_SIM_SEC);
    if(!S.half && S.min>=45){ S.half=true; S.pause=1.2; tipTick('⏸️ Halbzeit · '+S.score[0]+':'+S.score[1]); S.after=()=>tipKickoff(1); return; }
    // Spieler verschieben sich mit dem Ball
    const shiftX=(S.ball.x-0.5)*0.55;
    S.players.forEach(p=>{
      const isC = !S.pass && p.t===S.poss && p.i===S.carrier;
      if(isC) return;
      let tx=(p.t?1-p.bx:p.bx)+shiftX+(p.t===S.poss?tipDir(p.t)*0.07:-tipDir(p.t)*0.03), ty=p.by+(S.ball.y-0.5)*0.25;
      if(p.i===0){ tx=p.t?0.95:0.05; ty=0.5+(S.ball.y-0.5)*0.3; }
      tx=Math.max(0.03,Math.min(0.97,tx)); ty=Math.max(0.05,Math.min(0.95,ty));
      p.x+=(tx-p.x)*Math.min(1,dt*1.8); p.y+=(ty-p.y)*Math.min(1,dt*1.8);
    });
    const due=tipDue();
    if(due && S.min>due.min+3 && !S.pass && S.poss===due.team){ // Tor wird jetzt erzwungen
      const c=tipPl(due.team,9); c.x=due.team?0.2:0.8; c.y=0.45+Math.random()*0.1; S.carrier=9; S.ball={x:c.x,y:c.y}; S.hold=0;
    } else if(due && S.min>due.min+3 && S.poss!==due.team && !S.pass){ S.poss=due.team; S.carrier=tipNearest(due.team,S.ball.x,S.ball.y); }
    if(S.pass){
      const P=S.pass; P.t+=dt/P.dur; const k=Math.min(1,P.t);
      S.ball.x=P.x0+(P.x1-P.x0)*k; S.ball.y=P.y0+(P.y1-P.y0)*k;
      if(k>=1){
        S.pass=null;
        if(P.shot){
          if(P.goal){
            S.score[P.team]++; S.gi++;
            el('tipSbScore').textContent=S.score[0]+' : '+S.score[1];
            tipTick('⚽ '+Math.max(1,Math.round(S.min))+"' TOR für "+(P.team?m.a:m.h)+'! '+S.score[0]+':'+S.score[1]);
            S.flash=1.4; el('tipGoalFlash').textContent='⚽ TOOOR! '+tipTeam(P.team?m.a:m.h).sh; el('tipGoalFlash').classList.add('show');
            if(typeof beep==='function'){ beep(600,0.1); setTimeout(()=>beep(900,0.18),120); }
            S.pause=1.3; S.after=()=>{ el('tipGoalFlash').classList.remove('show'); tipKickoff(1-P.team); };
          } else {
            const gk=1-P.team; S.poss=gk; S.carrier=0; const g=tipPl(gk,0); S.ball={x:g.x,y:g.y}; S.hold=0.7;
            if(Math.random()<0.5) tipTick('🧤 '+Math.round(S.min)+"' Parade vom Torwart ("+tipTeam(gk?m.a:m.h).sh+')');
          }
          return;
        }
        // Ballannahme oder Ballverlust
        const dueNow=tipDue(); let lose=Math.random()<0.17;
        if(dueNow) lose = dueNow.team!==P.team ? Math.random()<0.6 : false;
        if(lose){ const o=1-P.team; S.poss=o; S.carrier=tipNearest(o,S.ball.x,S.ball.y); }
        else { S.poss=P.team; S.carrier=P.to; }
        S.hold=0.25+Math.random()*0.45;
      }
    } else {
      const c=tipPl(S.poss,S.carrier);
      // Dribbling: Ballführer läuft leicht Richtung Tor
      c.x=Math.max(0.03,Math.min(0.97,c.x+tipDir(S.poss)*dt*0.06)); S.ball.x=c.x+tipDir(S.poss)*0.012; S.ball.y=c.y;
      S.hold-=dt;
      if(S.hold<=0){
        const prog=tipAtk(S.poss,c.x), dueNow=tipDue(), mine=dueNow&&dueNow.team===S.poss;
        if(prog>0.72 && (mine || Math.random()<0.35)){
          const gy=0.5+(Math.random()-0.5)*(mine?0.08:0.5);
          S.pass={x0:S.ball.x,y0:S.ball.y,x1:S.poss?0.005:0.995,y1:gy,t:0,dur:0.45,shot:true,goal:!!mine,team:S.poss};
          if(!mine && Math.abs(gy-0.5)>0.12) S.pass.goal=false;
        } else {
          const to=tipChoosePass(), p=tipPl(S.poss,to);
          const d=Math.hypot(p.x-S.ball.x,p.y-S.ball.y);
          S.pass={x0:S.ball.x,y0:S.ball.y,x1:p.x,y1:p.y,t:0,dur:0.25+d*1.3,team:S.poss,to};
        }
      }
    }
  }
  function tipTick(txt){ const tk=el('tipTicker'); const d=document.createElement('div'); d.textContent=txt; tk.insertBefore(d, tk.firstChild); while(tk.children.length>8) tk.lastChild.remove(); }
  let tipPitchCache=null;
  function tipDrawPitch(W,H){
    if(tipPitchCache && tipPitchCache.width===W && tipPitchCache.height===H) return tipPitchCache;
    const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d');
    for(let i=0;i<10;i++){ x.fillStyle=i%2?'#2f8f3a':'#33993f'; x.fillRect(i*W/10,0,W/10+1,H); }
    x.strokeStyle='rgba(255,255,255,.85)'; x.lineWidth=Math.max(1.5,W/240);
    const m=W*0.025; x.strokeRect(m,m,W-2*m,H-2*m);
    x.beginPath(); x.moveTo(W/2,m); x.lineTo(W/2,H-m); x.stroke();
    x.beginPath(); x.arc(W/2,H/2,H*0.15,0,Math.PI*2); x.stroke();
    const bw=W*0.13, bh=H*0.5, sw=W*0.05, sh=H*0.24;
    x.strokeRect(m,(H-bh)/2,bw,bh); x.strokeRect(W-m-bw,(H-bh)/2,bw,bh);
    x.strokeRect(m,(H-sh)/2,sw,sh); x.strokeRect(W-m-sw,(H-sh)/2,sw,sh);
    x.fillStyle='rgba(255,255,255,.9)'; x.fillRect(m-W*0.018,H*0.42,W*0.018,H*0.16); x.fillRect(W-m,H*0.42,W*0.018,H*0.16);
    tipPitchCache=c; return c;
  }
  function tipDraw(){
    const cv=el('tipPitch'); if(!cv || currentApp!=='tipico') return;
    const W=cv.width, H=cv.height, x=cv.getContext('2d'), S=tipSim;
    x.drawImage(tipDrawPitch(W,H),0,0);
    const m=W*0.025, px=v=>m+v*(W-2*m), py=v=>m+v*(H-2*m), r=Math.max(4,W/62);
    S.players.forEach(p=>{
      const t=S.cols[p.t];
      x.beginPath(); x.arc(px(p.x),py(p.y),r,0,Math.PI*2);
      x.fillStyle=p.i===0?(p.t?'#222':'#ffd400'):t.c1; x.fill();
      x.lineWidth=2; x.strokeStyle=p.i===0?'#fff':t.c2; x.stroke();
      if(p.t===S.poss && p.i===S.carrier && !S.pass){ x.beginPath(); x.arc(px(p.x),py(p.y),r+3,0,Math.PI*2); x.strokeStyle='rgba(255,255,255,.7)'; x.lineWidth=1.5; x.stroke(); }
    });
    x.beginPath(); x.arc(px(S.ball.x)+1.5,py(S.ball.y)+2,r*0.55,0,Math.PI*2); x.fillStyle='rgba(0,0,0,.35)'; x.fill();
    x.beginPath(); x.arc(px(S.ball.x),py(S.ball.y),r*0.6,0,Math.PI*2); x.fillStyle='#fff'; x.fill(); x.strokeStyle='#111'; x.lineWidth=1; x.stroke();
  }
  function tipFrame(ts){
    const S=tipSim; if(!S || S.done) return;
    S.raf=requestAnimationFrame(tipFrame);
    if(S.last && ts-S.last<30) return;
    const dt=Math.min(0.1, S.last?(ts-S.last)/1000:0.033)*S.speed; S.last=ts;
    tipStep(dt);
    el('tipSbMin').textContent=Math.floor(S.min)+"'";
    tipDraw();
    if(S.min>=90 && !S.pass && S.pause<=0){
      if(S.gi<tipActive.goals.length){ // fehlende Tore als Nachspielzeit-Treffer
        const g=tipActive.goals[S.gi]; g.min=85; S.min=89.5; return;
      }
      tipFinish();
    }
  }
  function tipFinish(skipped){
    const S=tipSim, m=tipActive; if(!m) return;
    if(S){ S.done=true; if(S.raf) cancelAnimationFrame(S.raf); }
    const [gh,ga]=m.final;
    if(skipped){ el('tipSbScore').textContent=gh+' : '+ga; m.goals.slice(S?S.gi:0).forEach(g=>tipTick('⚽ '+g.min+"' TOR für "+(g.team?m.a:m.h))); el('tipGoalFlash').classList.remove('show'); }
    el('tipSbMin').textContent='Ende'; tipTick('🏁 Abpfiff · '+gh+':'+ga);
    const r=tipSettle(m); tipActive=null;
    const box=el('tipResult'); box.classList.remove('hidden','won','lost','push');
    box.classList.add(r.status);
    box.innerHTML = r.status==='won' ? '🎉 Gewonnen! +'+tipFmt(r.payout)+' €' : r.status==='push' ? '🤝 Unentschieden – Einsatz zurück ('+tipFmt(r.payout)+' €)' : '❌ Verloren · Endstand '+gh+':'+ga;
    if(r.status==='won') sfxWin(); else if(r.status==='lost') sfxError();
    el('tipDoneBtn').classList.remove('hidden'); el('tipSpeedBtn').disabled=true; el('tipSkipBtn').disabled=true;
    tipDraw();
  }
  el('tipSpeedBtn').addEventListener('click', ()=>{ if(!tipSim) return; tipSim.speed = tipSim.speed===1?2:1; el('tipSpeedBtn').textContent = tipSim.speed===1?'⏩ 2×':'▶️ 1×'; });
  el('tipSkipBtn').addEventListener('click', ()=>{ if(tipActive) tipFinish(true); });
  el('tipDoneBtn').addEventListener('click', ()=>{ tipSim=null; if(tipFixtures.length<3) tipNewFixtures(); tipRenderGames(); });

  function tipRenderBets(){
    const profit=tipStats.paid-tipStats.staked;
    el('tipStats').innerHTML='<div><b>'+tipStats.bets+'</b><span>Wetten</span></div><div><b>'+tipStats.won+'</b><span>gewonnen</span></div><div><b class="'+(profit>=0?'pos':'neg')+'">'+(profit>=0?'+':'')+tipFmt(profit)+' €</b><span>Bilanz</span></div>';
    el('tipHistory').innerHTML = tipHistory.length ? tipHistory.map(b=>'<div class="tipHist '+b.status+'"><div class="tipHistTop"><b>'+tipEsc(b.h)+' '+b.score+' '+tipEsc(b.a)+'</b><span>'+(b.status==='won'?'✅':b.status==='push'?'🤝':'❌')+'</span></div><div class="tipHistSub">'+tipEsc(b.tip)+' · Einsatz '+tipFmt(b.stake)+' € · Quote '+b.quote.toFixed(2).replace('.',',')+(b.payout>0?' · <b>+'+tipFmt(b.payout)+' €</b>':'')+'</div></div>').join('') : '<p class="musEmpty">Noch keine Wetten. Such dir unter ⚽ Spiele ein Match aus.</p>';
  }
  function tipOpen(){
    if(tipActive && !tipSim){ tipStartSim(); }
    tipShowTab('games');
  }

  // ------- Fußballer: Karriere-Modus (Probetraining, Vertrag, 4 Ligen, Europapokal, Nationalteam, Auszeichnungen) -------
  const FB_LEAGUES = {
    bl:{name:'Bundesliga', short:'Bundesliga', flag:'🇩🇪', teams:[
      {n:'Bayern München',sh:'FCB',id:132,r:90,c1:'#dc052d',c2:'#ffffff'},
      {n:'Bayer Leverkusen',sh:'B04',id:131,r:84,c1:'#e32221',c2:'#000000'},
      {n:'Borussia Dortmund',sh:'BVB',id:124,r:84,c1:'#fde100',c2:'#000000'},
      {n:'RB Leipzig',sh:'RBL',id:11420,r:82,c1:'#ffffff',c2:'#dd0741'},
      {n:'VfB Stuttgart',sh:'VFB',id:134,r:80,c1:'#ffffff',c2:'#e32219'},
      {n:'Eintracht Frankfurt',sh:'SGE',id:125,r:80,c1:'#e1000f',c2:'#000000'},
      {n:'SC Freiburg',sh:'SCF',id:126,r:76,c1:'#da0308',c2:'#ffffff'},
      {n:'TSG Hoffenheim',sh:'TSG',id:7911,r:75,c1:'#1c63b7',c2:'#ffffff'},
      {n:'Werder Bremen',sh:'SVW',id:137,r:74,c1:'#1d9053',c2:'#ffffff'},
      {n:'Borussia Mönchengladbach',sh:'BMG',id:268,r:74,c1:'#ffffff',c2:'#03915c'},
      {n:'1. FSV Mainz 05',sh:'M05',id:2950,r:74,c1:'#c3141e',c2:'#ffffff'},
      {n:'FC Augsburg',sh:'FCA',id:3841,r:72,c1:'#ba3733',c2:'#46714d'},
      {n:'1. FC Union Berlin',sh:'FCU',id:598,r:72,c1:'#da0308',c2:'#ffd100'},
      {n:'Hamburger SV',sh:'HSV',id:127,r:71,c1:'#ffffff',c2:'#0a3f86'},
      {n:'1. FC Köln',sh:'KOE',id:122,r:71,c1:'#ffffff',c2:'#ed1c24'},
      {n:'FC Schalke 04',sh:'S04',id:133,r:70,c1:'#004d9d',c2:'#ffffff'},
      {n:'SC Paderborn 07',sh:'SCP',id:3307,r:67,c1:'#005ca9',c2:'#000000'},
      {n:'SV Elversberg',sh:'SVE',id:10388,r:66,c1:'#000000',c2:'#ffffff'}
    ]},
    sl:{name:'Süper Lig', short:'Süper Lig', flag:'🇹🇷', teams:[
      {n:'Galatasaray',sh:'GS',id:432,r:84,c1:'#a90432',c2:'#fdb912'},
      {n:'Fenerbahçe',sh:'FB',id:436,r:83,c1:'#163962',c2:'#ffed00'},
      {n:'Beşiktaş',sh:'BJK',id:1895,r:79,c1:'#000000',c2:'#ffffff'},
      {n:'Trabzonspor',sh:'TS',id:997,r:76,c1:'#8b1538',c2:'#5699eb'},
      {n:'Başakşehir',sh:'IBFK',id:7914,r:74,c1:'#ff6600',c2:'#091453'},
      {n:'Samsunspor',sh:'SAM',id:11429,r:72,c1:'#e30613',c2:'#ffffff'},
      {n:'Göztepe',sh:'GÖZ',id:789,r:71,c1:'#ffd200',c2:'#e30613'},
      {n:'Kasımpaşa',sh:'KAS',id:6870,r:70,c1:'#14284b',c2:'#ffffff'},
      {n:'Alanyaspor',sh:'ALA',id:9078,r:70,c1:'#ff7f00',c2:'#00843d'},
      {n:'Konyaspor',sh:'KON',id:7648,r:69,c1:'#00843d',c2:'#ffffff'},
      {n:'Çaykur Rizespor',sh:'RİZ',id:7656,r:69,c1:'#00843d',c2:'#1d4f9a'},
      {n:'Gaziantep FK',sh:'GFK',id:20070,r:68,c1:'#d00027',c2:'#000000'},
      {n:'Eyüpspor',sh:'EYP',id:20729,r:68,c1:'#5b2c86',c2:'#ffd200'},
      {n:'Kocaelispor',sh:'KOC',id:995,r:67,c1:'#00843d',c2:'#000000'},
      {n:'Gençlerbirliği',sh:'GB',id:996,r:66,c1:'#e91b23',c2:'#000000'},
      {n:'Amed SFK',sh:'AMD',id:132335,r:65,c1:'#00843d',c2:'#c60000'},
      {n:'Erzurumspor',sh:'ERZ',id:19267,r:65,c1:'#1d4f9a',c2:'#ffffff'},
      {n:'Çorum FK',sh:'ÇOR',id:132334,r:64,c1:'#c60000',c2:'#000000'}
    ]},
    pl:{name:'Premier League', short:'Premier L.', flag:'🏴󠁧󠁢󠁥󠁮󠁧󠁿', teams:[
      {n:'Liverpool',sh:'LIV',id:364,r:89,c1:'#c8102e',c2:'#f6eb61'},
      {n:'Arsenal',sh:'ARS',id:359,r:89,c1:'#ef0107',c2:'#ffffff'},
      {n:'Manchester City',sh:'MCI',id:382,r:89,c1:'#6cabdd',c2:'#1c2c5b'},
      {n:'Chelsea',sh:'CHE',id:363,r:85,c1:'#034694',c2:'#ffffff'},
      {n:'Newcastle United',sh:'NEW',id:361,r:82,c1:'#241f20',c2:'#ffffff'},
      {n:'Manchester United',sh:'MUN',id:360,r:82,c1:'#da291c',c2:'#000000'},
      {n:'Tottenham Hotspur',sh:'TOT',id:367,r:81,c1:'#ffffff',c2:'#132257'},
      {n:'Aston Villa',sh:'AVL',id:362,r:81,c1:'#670e36',c2:'#95bfe5'},
      {n:'Nottingham Forest',sh:'NFO',id:393,r:78,c1:'#dd0000',c2:'#ffffff'},
      {n:'Brighton & Hove Albion',sh:'BHA',id:331,r:78,c1:'#0057b8',c2:'#ffffff'},
      {n:'Crystal Palace',sh:'CRY',id:384,r:77,c1:'#1b458f',c2:'#c4122e'},
      {n:'AFC Bournemouth',sh:'BOU',id:349,r:76,c1:'#da291c',c2:'#000000'},
      {n:'Brentford',sh:'BRE',id:337,r:76,c1:'#e30613',c2:'#ffffff'},
      {n:'Everton',sh:'EVE',id:368,r:75,c1:'#003399',c2:'#ffffff'},
      {n:'Fulham',sh:'FUL',id:370,r:75,c1:'#ffffff',c2:'#000000'},
      {n:'Leeds United',sh:'LEE',id:357,r:74,c1:'#ffffff',c2:'#1d428a'},
      {n:'Sunderland',sh:'SUN',id:366,r:73,c1:'#eb172b',c2:'#ffffff'},
      {n:'Coventry City',sh:'COV',id:388,r:71,c1:'#87cced',c2:'#ffffff'},
      {n:'Ipswich Town',sh:'IPS',id:373,r:70,c1:'#0044a9',c2:'#ffffff'},
      {n:'Hull City',sh:'HUL',id:306,r:69,c1:'#f28800',c2:'#000000'}
    ]},
    ll:{name:'La Liga', short:'La Liga', flag:'🇪🇸', teams:[
      {n:'Real Madrid',sh:'RMA',id:86,r:91,c1:'#ffffff',c2:'#febe10'},
      {n:'FC Barcelona',sh:'BAR',id:83,r:90,c1:'#a50044',c2:'#004d98'},
      {n:'Atlético Madrid',sh:'ATM',id:1068,r:85,c1:'#cb3524',c2:'#ffffff'},
      {n:'Athletic Club',sh:'ATH',id:93,r:80,c1:'#ee2523',c2:'#ffffff'},
      {n:'Villarreal',sh:'VIL',id:102,r:80,c1:'#fff200',c2:'#005187'},
      {n:'Real Betis',sh:'BET',id:244,r:78,c1:'#0bb363',c2:'#ffffff'},
      {n:'Real Sociedad',sh:'RSO',id:89,r:78,c1:'#0067b1',c2:'#ffffff'},
      {n:'Valencia',sh:'VAL',id:94,r:75,c1:'#ffffff',c2:'#ee3524'},
      {n:'Sevilla',sh:'SEV',id:243,r:75,c1:'#ffffff',c2:'#d81022'},
      {n:'Celta Vigo',sh:'CEL',id:85,r:75,c1:'#8ac3ee',c2:'#ffffff'},
      {n:'Osasuna',sh:'OSA',id:97,r:74,c1:'#d91a21',c2:'#0a346f'},
      {n:'Getafe',sh:'GET',id:2922,r:73,c1:'#005999',c2:'#ffffff'},
      {n:'Rayo Vallecano',sh:'RAY',id:101,r:73,c1:'#ffffff',c2:'#e53027'},
      {n:'Espanyol',sh:'ESP',id:88,r:72,c1:'#007fc8',c2:'#ffffff'},
      {n:'Alavés',sh:'ALA',id:96,r:72,c1:'#0761af',c2:'#ffffff'},
      {n:'Elche',sh:'ELC',id:3751,r:71,c1:'#ffffff',c2:'#05642c'},
      {n:'Levante',sh:'LEV',id:1538,r:71,c1:'#b4053f',c2:'#004d98'},
      {n:'Málaga',sh:'MAL',id:99,r:70,c1:'#7ab6e2',c2:'#ffffff'},
      {n:'Deportivo La Coruña',sh:'DEP',id:90,r:70,c1:'#0067b1',c2:'#ffffff'},
      {n:'Racing Santander',sh:'RAC',id:87,r:69,c1:'#ffffff',c2:'#007f3e'}
    ]},
    sa:{name:'Serie A', short:'Serie A', flag:'🇮🇹', teams:[
      {n:'Inter',sh:'INT',id:110,r:88,c1:'#00239c',c2:'#000000'},
      {n:'SSC Neapel',sh:'NAP',id:114,r:86,c1:'#0677d2',c2:'#ffffff'},
      {n:'AC Mailand',sh:'MIL',id:103,r:84,c1:'#e4002b',c2:'#000000'},
      {n:'Juventus',sh:'JUV',id:111,r:84,c1:'#000000',c2:'#ffffff'},
      {n:'Atalanta',sh:'ATA',id:105,r:82,c1:'#1157bf',c2:'#000000'},
      {n:'AS Rom',sh:'ROM',id:104,r:81,c1:'#990a2c',c2:'#f0bc42'},
      {n:'Como 1907',sh:'COM',id:2572,r:80,c1:'#4169e1',c2:'#ffffff'},
      {n:'Lazio',sh:'LAZ',id:112,r:79,c1:'#74bde7',c2:'#ffffff'},
      {n:'Bologna',sh:'BOL',id:107,r:79,c1:'#a21c26',c2:'#04043d'},
      {n:'Fiorentina',sh:'FIO',id:109,r:77,c1:'#4c1d84',c2:'#ffffff'},
      {n:'Torino',sh:'TOR',id:239,r:75,c1:'#9f0000',c2:'#ffffff'},
      {n:'Udinese',sh:'UDI',id:118,r:74,c1:'#19161d',c2:'#ffffff'},
      {n:'Genua',sh:'GEN',id:3263,r:73,c1:'#08305d',c2:'#c8102e'},
      {n:'Sassuolo',sh:'SAS',id:3997,r:73,c1:'#0fa653',c2:'#000000'},
      {n:'Cagliari',sh:'CAG',id:2925,r:72,c1:'#282846',c2:'#c8102e'},
      {n:'Parma',sh:'PAR',id:115,r:72,c1:'#ffdd30',c2:'#19161d'},
      {n:'Lecce',sh:'LEC',id:113,r:71,c1:'#fced0b',c2:'#c8102e'},
      {n:'Monza',sh:'MON',id:4007,r:70,c1:'#c8142f',c2:'#ffffff'},
      {n:'Venezia',sh:'VEN',id:17530,r:69,c1:'#000000',c2:'#f37021'},
      {n:'Frosinone',sh:'FRO',id:4057,r:68,c1:'#facf08',c2:'#004e9e'}
    ]},
    spl:{name:'Saudi Pro League', short:'Saudi PL', flag:'🇸🇦', teams:[
      {n:'Al-Hilal',sh:'HIL',id:929,r:84,c1:'#1c31ce',c2:'#ffffff'},
      {n:'Al-Nassr',sh:'NSR',id:817,r:84,c1:'#f7f316',c2:'#1c31ce'},
      {n:'Al-Ittihad',sh:'ITT',id:2276,r:83,c1:'#ffff00',c2:'#000000'},
      {n:'Al-Ahli',sh:'AHL',id:8346,r:82,c1:'#078543',c2:'#ffffff'},
      {n:'Al-Qadsiah',sh:'QAD',id:22022,r:79,c1:'#ffd700',c2:'#c60000'},
      {n:'Al-Ettifaq',sh:'ETT',id:8363,r:76,c1:'#00b32c',c2:'#e40010'},
      {n:'Al-Shabab',sh:'SHA',id:793,r:75,c1:'#ffac1c',c2:'#ffffff'},
      {n:'Al-Taawoun',sh:'TAA',id:18459,r:74,c1:'#eef209',c2:'#000000'},
      {n:'Neom SC',sh:'NEOM',id:130899,r:73,c1:'#259eee',c2:'#ff9300'},
      {n:'Al-Khaleej',sh:'KHA',id:21829,r:72,c1:'#196f3d',c2:'#ffee58'},
      {n:'Al-Fateh',sh:'FAT',id:13033,r:71,c1:'#26ba09',c2:'#0999ba'},
      {n:'Al-Kholood',sh:'KHO',id:22028,r:70,c1:'#008000',c2:'#c60000'},
      {n:'Al-Fayha',sh:'FAY',id:21827,r:70,c1:'#fa8228',c2:'#0000ff'},
      {n:'Al-Riyadh',sh:'RIY',id:21965,r:69,c1:'#000000',c2:'#c60000'},
      {n:'Al-Hazem',sh:'HAZ',id:21964,r:68,c1:'#ffd700',c2:'#333333'},
      {n:'Abha',sh:'ABH',id:21833,r:67,c1:'#aed6f1',c2:'#0d47a1'},
      {n:'Al-Faisaly',sh:'ALF',id:21446,r:66,c1:'#70111c',c2:'#ffffff'},
      {n:'Al-Diriyah',sh:'DIR',id:131746,r:65,c1:'#000000',c2:'#d4af37'}
    ]},
    mls:{name:'Major League Soccer', short:'MLS', flag:'🇺🇸', teams:[
      {n:'Inter Miami',sh:'MIA',id:20232,r:79,c1:'#f7b5cd',c2:'#231f20'},
      {n:'LAFC',sh:'LAFC',id:18966,r:78,c1:'#000000',c2:'#c7a36f'},
      {n:'Columbus Crew',sh:'CLB',id:183,r:76,c1:'#fedd00',c2:'#000000'},
      {n:'FC Cincinnati',sh:'CIN',id:18267,r:76,c1:'#003087',c2:'#fe5000'},
      {n:'Philadelphia Union',sh:'PHI',id:10739,r:75,c1:'#051f31',c2:'#e0d0a6'},
      {n:'LA Galaxy',sh:'LA',id:187,r:75,c1:'#00235d',c2:'#ffffff'},
      {n:'Orlando City',sh:'ORL',id:12011,r:74,c1:'#60269e',c2:'#f0d283'},
      {n:'New York City FC',sh:'NYC',id:17606,r:74,c1:'#9fd2ff',c2:'#000229'},
      {n:'Charlotte FC',sh:'CLT',id:21300,r:73,c1:'#0085ca',c2:'#000000'},
      {n:'Nashville SC',sh:'NSH',id:18986,r:73,c1:'#ece83a',c2:'#1f1646'},
      {n:'Minnesota United',sh:'MIN',id:17362,r:73,c1:'#000000',c2:'#9bcde4'},
      {n:'Atlanta United',sh:'ATL',id:18418,r:72,c1:'#9d2235',c2:'#aa9767'},
      {n:'Austin FC',sh:'ATX',id:20906,r:72,c1:'#00b140',c2:'#000000'},
      {n:'Portland Timbers',sh:'POR',id:9723,r:72,c1:'#2c5234',c2:'#c99700'},
      {n:'Real Salt Lake',sh:'RSL',id:4771,r:71,c1:'#a32035',c2:'#daa900'},
      {n:'Houston Dynamo',sh:'HOU',id:6077,r:71,c1:'#ff6b00',c2:'#101820'},
      {n:'Colorado Rapids',sh:'COL',id:184,r:70,c1:'#8a2432',c2:'#8ab7e9'},
      {n:'Chicago Fire',sh:'CHI',id:182,r:70,c1:'#7ccdef',c2:'#ff0000'},
      {n:'New England Revolution',sh:'NE',id:189,r:69,c1:'#022166',c2:'#ce0e2d'},
      {n:'FC Dallas',sh:'DAL',id:185,r:69,c1:'#c6093b',c2:'#001f5b'}
    ]}
  };
  const FB_LEAGUE_ORDER = ['bl','pl','ll','sa','sl','spl','mls'];
  // Pro Liga: Pokal, Supercup, Europa-Plätze (q), Absteiger, Gehalts-Faktor
  const FB_LEAGUE_META = {
    bl:{cup:'DFB-Pokal', sup:'DFL-Supercup', q:[['cl',4],['el',6],['ecl',7]], releg:3, pay:1},
    pl:{cup:'FA Cup', sup:'Community Shield', q:[['cl',4],['el',6],['ecl',7]], releg:3, pay:1.1},
    ll:{cup:'Copa del Rey', sup:'Supercopa', q:[['cl',4],['el',6],['ecl',7]], releg:3, pay:1},
    sa:{cup:'Coppa Italia', sup:'Supercoppa', q:[['cl',4],['el',6],['ecl',7]], releg:3, pay:1},
    sl:{cup:'Türkiye Kupası', sup:'Süper Kupa', q:[['cl',2],['el',3],['ecl',4]], releg:4, pay:1},
    spl:{cup:"King's Cup", sup:'Saudi Super Cup', q:[['acl',3]], releg:3, pay:1.6},
    mls:{cup:'U.S. Open Cup', sup:'Campeones Cup', q:[['ccc',4]], releg:0, pay:1.15}
  };
  const fbMeta = lk=>FB_LEAGUE_META[lk]||FB_LEAGUE_META.bl;
  const FB_UEFA_LEAGUES = ['bl','pl','ll','sa','sl'];
  // Gegner aus anderen Ländern für AFC / CONCACAF (Wappen-Badge statt Logo)
  const FB_AFC_EXTRA = [
    {n:'Al Ain',sh:'AIN',r:76,c1:'#5b2c86',c2:'#ffffff'},{n:'Al Sadd',sh:'SAD',r:75,c1:'#ffffff',c2:'#111111'},
    {n:'Ulsan HD',sh:'ULS',r:74,c1:'#004ea2',c2:'#ffcc00'},{n:'Yokohama F. Marinos',sh:'YFM',r:74,c1:'#004098',c2:'#e60012'},
    {n:'Kawasaki Frontale',sh:'KAW',r:74,c1:'#26a0da',c2:'#000000'},{n:'Shanghai Port',sh:'SHP',r:73,c1:'#c8102e',c2:'#ffffff'},
    {n:'Persepolis',sh:'PRS',r:72,c1:'#d2001f',c2:'#ffffff'},{n:'Buriram United',sh:'BUR',r:71,c1:'#1d3c8f',c2:'#ffcc00'},
    {n:'Johor Darul Ta\'zim',sh:'JDT',r:70,c1:'#e2001a',c2:'#004b93'},{n:'Shabab Al-Ahli',sh:'SAA',r:73,c1:'#c8102e',c2:'#000000'}
  ];
  const FB_CC_EXTRA = [
    {n:'Club América',sh:'AME',r:78,c1:'#ffe600',c2:'#002e5d'},{n:'CF Monterrey',sh:'MTY',r:77,c1:'#002d72',c2:'#ffffff'},
    {n:'Tigres UANL',sh:'TIG',r:77,c1:'#fdb913',c2:'#003b7a'},{n:'Cruz Azul',sh:'CAZ',r:76,c1:'#003b8e',c2:'#ffffff'},
    {n:'Toluca',sh:'TOL',r:76,c1:'#d6001c',c2:'#ffffff'},{n:'Pachuca',sh:'PAC',r:74,c1:'#002f6c',c2:'#ffffff'},
    {n:'Seattle Sounders',sh:'SEA',r:73,c1:'#5d9741',c2:'#005595'},{n:'Club León',sh:'LEO',r:73,c1:'#006341',c2:'#ffcd00'},
    {n:'Alajuelense',sh:'ALA',r:68,c1:'#c8102e',c2:'#000000'},{n:'CS Herediano',sh:'HER',r:67,c1:'#d0021b',c2:'#ffcd00'}
  ];
  // Unterklassige Pokalgegner (frühe Runden)
  const FB_CUP_LOW = {
    bl:['Dynamo Dresden','TSV 1860 München','Rot-Weiss Essen','1. FC Saarbrücken','SV Sandhausen','Hansa Rostock'],
    pl:['Wrexham','Bolton Wanderers','Plymouth Argyle','Stockport County','Wigan Athletic','Exeter City'],
    ll:['Real Zaragoza','Sporting Gijón','Racing Ferrol','Burgos CF','CD Tenerife','UD Logroñés'],
    sa:['Sampdoria','Bari','Palermo','Spezia','Salernitana','Reggiana'],
    sl:['Bursaspor','Sakaryaspor','Bandırmaspor','Manisa FK','Ankaragücü','Altay'],
    spl:['Al-Wehda','Al-Orobah','Al-Tai','Al-Jabalain','Al-Ain (KSA)','Ohod'],
    mls:['Sacramento Republic','Louisville City','Tampa Bay Rowdies','Detroit City','Pittsburgh Riverhounds','Charleston Battery']
  };
  const FB_CUP_STAGES = [
    {k:'R1',label:'1. Runde',at:0.07},{k:'R2',label:'2. Runde',at:0.2},{k:'AF',label:'Achtelfinale',at:0.36},
    {k:'VF',label:'Viertelfinale',at:0.52},{k:'HF',label:'Halbfinale',at:0.68},{k:'F',label:'Finale',at:0.88}
  ];
  // Derbys (ESPN-IDs) – doppelte Spannung, Extra-Prämie
  const FB_DERBIES = [
    [124,133,'Revierderby'],[132,124,'Der Klassiker'],[127,137,'Nordderby'],[122,268,'Rheinderby'],[125,126,'Südwest-Duell'],
    [364,368,'Merseyside-Derby'],[360,382,'Manchester-Derby'],[359,367,'North London Derby'],[364,360,'Nordwest-Derby'],[363,359,'London-Derby'],
    [86,83,'El Clásico'],[86,1068,'Madrider Derby'],[243,244,'Sevilla-Derby'],[83,88,'Derbi barceloní'],[93,89,'Baskisches Derby'],
    [110,103,'Derby della Madonnina'],[104,112,'Derby della Capitale'],[111,110,"Derby d'Italia"],[111,239,'Derby della Mole'],[114,104,'Derby del Sole'],
    [432,436,'Kıtalararası Derbi'],[432,1895,'Istanbul-Derby'],[436,1895,'Istanbul-Derby'],
    [929,817,'Riad-Derby'],[2276,8346,'Dschidda-Derby'],[929,2276,'Clásico Saudi'],
    [187,18966,'El Tráfico'],[17606,189,'Northeast Derby'],[20232,12011,'Florida-Derby']
  ];
  function fbDerby(a,b){ const d=FB_DERBIES.find(x=>(x[0]===a&&x[1]===b)||(x[0]===b&&x[1]===a)); return d?d[2]:null; }
  // ---- Charakter (Persönlichkeit) & Spielstile wie in EA FC ----
  const FB_TRAITS = {
    hot:{icon:'🔥', name:'Hitzköpfig', pro:'Wuchtige Schüsse – der Torwart kommt schwerer an den Ball (−8 %)', con:'8 % Risiko auf eine Rote Karte pro Spiel'},
    disc:{icon:'🧘', name:'Diszipliniert', pro:'Training klappt öfter (+20 %) und kostet 2 % weniger Fitness', con:'Wenig Show: −0,1 Note pro Tor'},
    leader:{icon:'©️', name:'Führungsspieler', pro:'Dein Team spielt stärker (+2) · Siegprämie +20 %', con:'Bei Niederlagen −0,3 Note – du trägst die Verantwortung'},
    clutch:{icon:'🧊', name:'Nervenstark', pro:'Elfmeter & Elfmeterschießen deutlich präziser', con:'Etwas weniger Torszenen im Spiel'},
    show:{icon:'🌟', name:'Showman', pro:'+15 % Prämie pro Tor · Spieler des Spiels schon ab Note 7,8', con:'Freistöße streuen mehr (+12 %)'},
    pro:{icon:'🏋️', name:'Profi', pro:'Fitness lädt 30 % schneller auf', con:'Kein Bonus im Spiel selbst'}
  };
  // Spielstile: lvl 1 = normal (1 SP, Wert ab 60), lvl 2 = Plus (+2 SP, Wert ab 80)
  const FB_SKILL_CATS = [['sc','Abschluss'],['pa','Passspiel'],['bc','Ballkontrolle'],['ph','Physis']];
  const FB_SKILLS = {
    finesse:{cat:'sc', icon:'🎯', name:'Finesse Shot', de:'Gefühlvoll in die Ecke', stat:'sho', d:['Schüsse in die Ecken streuen 15 % weniger','… 28 % weniger']},
    power:{cat:'sc', icon:'💥', name:'Power Shot', de:'Voller Spann', stat:'sho', d:['Ab 70 % Kraft: Torwart −10 % Reichweite','… −18 %']},
    deadball:{cat:'sc', icon:'🦶', name:'Dead Ball', de:'Standard-Spezialist', stat:'sho', d:['Freistöße 20 % genauer, Mauer leichter zu überwinden','… 35 % genauer']},
    chip:{cat:'sc', icon:'🥄', name:'Chip Shot', de:'Lupfer', stat:'sho', d:['Hoch in die Mitte gezielt: Torwart −35 %','… −55 %']},
    gamechanger:{cat:'sc', icon:'⚡', name:'Gamechanger', de:'Entscheidet Spiele', stat:'sho', d:['+0,2 Note pro Tor','+0,35 Note pro Tor']},
    incisive:{cat:'pa', icon:'🔑', name:'Incisive Pass', de:'Tödlicher Steilpass', stat:'pas', d:['Dein Team schießt 8 % mehr Tore','… 15 % mehr']},
    tikitaka:{cat:'pa', icon:'🔁', name:'Tiki Taka', de:'Ballbesitz', stat:'pas', d:['Gegner schießt 5 % weniger Tore','… 10 % weniger']},
    rapid:{cat:'bc', icon:'🏎️', name:'Rapid', de:'Tempodribbling', stat:'pac', d:['15 % Chance auf eine Extra-Torszene','30 % Chance']},
    trickster:{cat:'bc', icon:'🌀', name:'Trickster', de:'Tricks & Finten', stat:'dri', d:['+0,15 Note in jedem Spiel','+0,3 Note']},
    firsttouch:{cat:'bc', icon:'🧲', name:'First Touch', de:'Ballannahme', stat:'dri', d:['Alle Schüsse 8 % genauer','… 15 % genauer']},
    relentless:{cat:'ph', icon:'🔋', name:'Relentless', de:'Unermüdlich', stat:'phy', d:['Spiele kosten 20 % weniger Fitness','… 35 % weniger']},
    bruiser:{cat:'ph', icon:'💪', name:'Bruiser', de:'Zweikampfmonster', stat:'phy', d:['Gegner schießt 4 % weniger Tore','… 8 % weniger']},
    quickstep:{cat:'ph', icon:'🏃', name:'Quick Step', de:'Explosiver Antritt', stat:'pac', d:['Tempo- & Dribbel-Training 25 % erfolgreicher','… 45 %']}
  };
  const fbSk = k=>(fb.skills&&fb.skills[k])||0;
  const fbSkv = (k,a,b)=>{ const l=fbSk(k); return l===2?b:l===1?a:0; };
  const fbTr = k=>fb.trait===k;
  function fbGiveSp(n, why, extra){ fb.sp=(fb.sp||0)+n; if(extra) extra.push('⭐ +'+n+' Skillpunkt'+(n>1?'e':'')+(why?' ('+why+')':'')); }
  const FB_TRY = {pen:10, fk:5, needPen:7, needFk:3}, FB_TRY_CD = 5*60*1000;
  const FB_MATCH_FIT = 25, FB_TRAIN_FIT = 12, FB_FIT_REGEN_MS = 7000;
  const FB_STATS = [['pac','TEM'],['sho','SCH'],['pas','PAS'],['dri','DRI'],['def','DEF'],['phy','PHY']];
  const FB_DRILLS = [
    {key:'sho', icon:'🎯', name:'Abschlusstraining', desc:'Schüsse aufs Tor'},
    {key:'pac', icon:'⚡', name:'Sprinttraining', desc:'Antritt & Tempo'},
    {key:'dri', icon:'🌀', name:'Dribbling-Parcours', desc:'Ballkontrolle'},
    {key:'pas', icon:'🔁', name:'Passspiel', desc:'Kurz- und Langpässe'},
    {key:'phy', icon:'🏋️', name:'Kraftraum', desc:'Zweikampf & Ausdauer'},
    {key:'def', icon:'🛡️', name:'Defensivtraining', desc:'Pressing & Tackling'}
  ];
  // Nationalmannschaften: r = Stärke, req = nötiges OVR für eine Nominierung
  const FB_NATIONS = [
    {n:'Deutschland',sh:'GER',flag:'🇩🇪',r:85,req:80,c1:'#ffffff',c2:'#000000'},
    {n:'Türkei',sh:'TUR',flag:'🇹🇷',r:79,req:73,c1:'#e30a17',c2:'#ffffff'},
    {n:'England',sh:'ENG',flag:'🏴󠁧󠁢󠁥󠁮󠁧󠁿',r:86,req:81,c1:'#ffffff',c2:'#1d2f6f'},
    {n:'Spanien',sh:'ESP',flag:'🇪🇸',r:87,req:82,c1:'#c60b1e',c2:'#ffc400'},
    {n:'Frankreich',sh:'FRA',flag:'🇫🇷',r:87,req:82,c1:'#1d2f6f',c2:'#ffffff'},
    {n:'Portugal',sh:'POR',flag:'🇵🇹',r:85,req:80,c1:'#c8102e',c2:'#046a38'},
    {n:'Brasilien',sh:'BRA',flag:'🇧🇷',r:86,req:81,c1:'#ffdf00',c2:'#009c3b'},
    {n:'Argentinien',sh:'ARG',flag:'🇦🇷',r:87,req:82,c1:'#75aadb',c2:'#ffffff'},
    {n:'Niederlande',sh:'NED',flag:'🇳🇱',r:84,req:79,c1:'#ff6b00',c2:'#ffffff'},
    {n:'Italien',sh:'ITA',flag:'🇮🇹',r:83,req:78,c1:'#0064aa',c2:'#ffffff'},
    {n:'Belgien',sh:'BEL',flag:'🇧🇪',r:81,req:76,c1:'#e30613',c2:'#000000'},
    {n:'Kroatien',sh:'CRO',flag:'🇭🇷',r:81,req:76,c1:'#ffffff',c2:'#ff0000'},
    {n:'Marokko',sh:'MAR',flag:'🇲🇦',r:80,req:74,c1:'#c1272d',c2:'#006233'},
    {n:'Schweiz',sh:'SUI',flag:'🇨🇭',r:78,req:72,c1:'#d52b1e',c2:'#ffffff'},
    {n:'Österreich',sh:'AUT',flag:'🇦🇹',r:78,req:72,c1:'#ed2939',c2:'#ffffff'},
    {n:'Polen',sh:'POL',flag:'🇵🇱',r:76,req:70,c1:'#ffffff',c2:'#dc143c'},
    {n:'USA',sh:'USA',flag:'🇺🇸',r:76,req:70,c1:'#ffffff',c2:'#0a3161'},
    {n:'Japan',sh:'JPN',flag:'🇯🇵',r:77,req:71,c1:'#000080',c2:'#ffffff'},
    {n:'Bosnien-Herzegowina',sh:'BIH',flag:'🇧🇦',r:72,req:66,c1:'#002395',c2:'#fecb00'},
    {n:'Albanien',sh:'ALB',flag:'🇦🇱',r:71,req:64,c1:'#e41e20',c2:'#000000'},
    {n:'Kosovo',sh:'KOS',flag:'🇽🇰',r:69,req:62,c1:'#244aa5',c2:'#d0a650'},
    {n:'Aserbaidschan',sh:'AZE',flag:'🇦🇿',r:66,req:58,c1:'#00b5e2',c2:'#ef3340'}
  ];
  const FB_EU = {
    cl:{name:'Champions League', short:'CL', icon:'🏆', color:'#1e40ff', min:79, max:99, prize:10, win:1.0},
    el:{name:'Europa League', short:'EL', icon:'🥈', color:'#ff7a00', min:72, max:86, prize:5, win:0.6},
    ecl:{name:'Conference League', short:'ECL', icon:'🥉', color:'#18c46f', min:64, max:80, prize:3, win:0.4},
    acl:{name:'AFC Champions League Elite', short:'ACL', icon:'🌏', color:'#00b3a4', min:68, max:90, prize:6, win:0.8, region:'afc'},
    ccc:{name:'CONCACAF Champions Cup', short:'CCC', icon:'🌎', color:'#d4af37', min:66, max:86, prize:4, win:0.6, region:'cc'}
  };
  const FB_EU_STAGES = [
    {k:'LP1',label:'Ligaphase 1',at:0.06},{k:'LP2',label:'Ligaphase 2',at:0.12},{k:'LP3',label:'Ligaphase 3',at:0.18},
    {k:'LP4',label:'Ligaphase 4',at:0.24},{k:'LP5',label:'Ligaphase 5',at:0.3},{k:'LP6',label:'Ligaphase 6',at:0.36},
    {k:'PO',label:'Play-off',at:0.44},{k:'R16',label:'Achtelfinale',at:0.56},{k:'QF',label:'Viertelfinale',at:0.66},
    {k:'SF',label:'Halbfinale',at:0.76},{k:'F',label:'Finale',at:0.9}
  ];
  const FB_NT_SLOTS = [0.2, 0.5, 0.8];
  function fbDefault(){ return {v:2, stage:'none', name:'', pos:'ST', nation:null, stats:null, league:null, team:null, season:1, fitness:100, fitAt:Date.now(),
    tryoutAt:0, apps:0, goals:0, sApps:0, sGoals:0, sRatings:[], ratings:[], history:[], leagues:null, earned:0,
    eu:null, nt:{caps:0, goals:0, done:[]}, prevTables:null, monthR:[], monthG:0, awards:{motm:0, totw:0, potm:0, league:0, cl:0, el:0, ecl:0, acl:0, ccc:0, ballon:0, tsk:0, cup:0, sup:0, tots:0, toty:0, derby:0}, cards:[], lastEvent:null, tour:null,
    cup:null, sup:null, supNext:null, trait:null, skills:{}, sp:2}; }
  let fb = fbDefault();
  const fbTeam = (lk, i)=>FB_LEAGUES[lk].teams[i];
  const fbMyTeam = ()=>fb.stage==='career' ? fbTeam(fb.league, fb.team) : null;
  const fbEsc = s=>String(s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fbClamp = (v,a,b)=>Math.max(a,Math.min(b,v));
  const fbNation = ()=>FB_NATIONS.find(n=>n.sh===fb.nation)||null;
  function fbLogo(t, cls){
    if(t.flag) return '<span class="fbFlag '+(cls||'')+'">'+t.flag+'</span>';
    if(!t.id || tipLogoFailed.has(t.id)) return '<span class="fbBadge '+(cls||'')+'" style="background:'+t.c1+'; color:'+t.c2+'; border-color:'+t.c2+';">'+t.sh+'</span>';
    return '<img class="fbLogo '+(cls||'')+'" src="https://a.espncdn.com/i/teamlogos/soccer/500/'+t.id+'.png" alt="'+fbEsc(t.n)+'" loading="lazy" decoding="async" data-fbl="'+t.id+'" data-sh="'+t.sh+'" data-c1="'+t.c1+'" data-c2="'+t.c2+'">';
  }
  document.addEventListener('error', e=>{
    const t=e.target; if(!t || t.tagName!=='IMG' || !t.dataset || !t.dataset.fbl) return;
    tipLogoFailed.add(+t.dataset.fbl);
    const sp=document.createElement('span'); sp.className='fbBadge '+t.className.replace('fbLogo','').trim();
    sp.style.cssText='background:'+t.dataset.c1+'; color:'+t.dataset.c2+'; border-color:'+t.dataset.c2+';'; sp.textContent=t.dataset.sh; t.replaceWith(sp);
  }, true);
  function fbOvr(st, pos){
    if(!st) return 0;
    const w = pos==='ZOM' ? {pas:.35,dri:.25,sho:.2,pac:.1,phy:.1,def:0} : pos==='LF' ? {pac:.35,dri:.3,sho:.2,pas:.1,phy:.05,def:0} : {sho:.35,pac:.2,dri:.2,phy:.15,pas:.1,def:0};
    let s=0; for(const k in w) s+=st[k]*w[k]; return Math.round(s);
  }
  const fbMyOvr = ()=>fbOvr(fb.stats, fb.pos);
  function fbSalary(lk, i, ovr){ const r=fbTeam(lk,i).r; return Math.round(1200*Math.exp((r-64)*0.2)*(0.7+(ovr||fbMyOvr())/200)*fbMeta(lk).pay/50)*50; }
  const fbMySalary = ()=>fbSalary(fb.league, fb.team);
  function fbFitness(){
    const now=gNow(); const add=Math.max(0, now-(fb.fitAt||now))/FB_FIT_REGEN_MS*(fbTr('pro')?1.3:1)*evFitMult();
    fb.fitness=fbClamp((fb.fitness||0)+add, 0, 100); fb.fitAt=now; return fb.fitness;
  }
  function fbForm(){ const r=fb.ratings.slice(-5); return r.length ? r.reduce((a,b)=>a+b,0)/r.length : 6.0; }
  // Spielplan (Rundenturnier, Hin- und Rückrunde)
  function fbSchedule(n){
    const t=[...Array(n).keys()], rounds=[];
    for(let r=0;r<n-1;r++){
      const pairs=[];
      for(let i=0;i<n/2;i++){ const a=t[i], b=t[n-1-i]; pairs.push(r%2 ? [b,a] : [a,b]); }
      rounds.push(pairs); t.splice(1,0,t.pop());
    }
    return rounds.concat(rounds.map(rd=>rd.map(([a,b])=>[b,a])));
  }
  const FB_SCHED = {}; for(const k in FB_LEAGUES) FB_SCHED[k]=fbSchedule(FB_LEAGUES[k].teams.length);
  const fbRounds = lk=>FB_SCHED[lk].length;
  function fbRoundPairs(lk, r){ return FB_SCHED[lk][r].map(([h,a])=>fb.season%2===0?[a,h]:[h,a]); }
  function fbNewLeagues(){
    const L={};
    for(const k in FB_LEAGUES) L[k]={table:FB_LEAGUES[k].teams.map(()=>({p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0})), results:[], round:0};
    return L;
  }
  function fbLambdas(rh, ra){ const d=(rh-ra)/28; return [Math.max(0.25,1.45*Math.exp(d)+0.12), Math.max(0.2,1.2*Math.exp(-d))]; }
  function fbAddResult(lk, h, a, gh, ga){
    const T=fb.leagues[lk].table, H=T[h], A=T[a];
    H.p++; A.p++; H.gf+=gh; H.ga+=ga; A.gf+=ga; A.ga+=gh;
    if(gh>ga){ H.w++; A.l++; H.pts+=3; } else if(gh<ga){ A.w++; H.l++; A.pts+=3; } else { H.d++; A.d++; H.pts++; A.pts++; }
  }
  function fbSorted(lk){
    const T=fb.leagues[lk].table;
    return T.map((row,i)=>Object.assign({i},row)).sort((x,y)=>y.pts-x.pts || (y.gf-y.ga)-(x.gf-x.ga) || y.gf-x.gf || FB_LEAGUES[lk].teams[y.i].r-FB_LEAGUES[lk].teams[x.i].r);
  }
  // Einen Spieltag einer Liga simulieren (optional mit festem Ergebnis für dein Spiel)
  function fbPlayRound(lk, mine){
    const L=fb.leagues[lk]; if(L.round>=fbRounds(lk)) return;
    const rr=[];
    fbRoundPairs(lk, L.round).forEach(([h,a])=>{
      let gh, ga;
      if(mine && lk===fb.league && (h===fb.team||a===fb.team)){ gh=mine[0]; ga=mine[1]; }
      else { const [lh,la]=fbLambdas(FB_LEAGUES[lk].teams[h].r+3*(Math.random()-0.5), FB_LEAGUES[lk].teams[a].r); gh=tipSamplePois(lh); ga=tipSamplePois(la); }
      fbAddResult(lk,h,a,gh,ga); rr.push([h,a,gh,ga]);
    });
    L.results[L.round]=rr; L.round++;
  }
  const fbMyRound = ()=>fb.leagues[fb.league].round;
  const fbFrac = ()=>fbMyRound()/fbRounds(fb.league);
  function fbLeagueFixture(){
    const lk=fb.league, r=fbMyRound(); if(r>=fbRounds(lk)) return null;
    const pr=fbRoundPairs(lk, r).find(([h,a])=>h===fb.team||a===fb.team);
    return {h:pr[0], a:pr[1], home:pr[0]===fb.team};
  }
  // Transferfenster: Sommerpause (erste 2 Spieltage) und Winterpause (Saisonmitte)
  function fbWindow(){
    if(fb.stage!=='career') return null;
    const r=fbMyRound(), R=fbRounds(fb.league), half=Math.floor(R/2);
    if(r<2) return 'Sommerpause';
    if(r>=half && r<half+2) return 'Winterpause';
    return null;
  }
  function fbWindowInfo(){
    const r=fbMyRound(), R=fbRounds(fb.league), half=Math.floor(R/2);
    if(fbWindow()) return null;
    return r<half ? 'Winterpause in '+(half-r)+' Spieltagen' : 'Sommerpause in '+(R-r)+' Spieltagen';
  }
  // ---- Europapokal ----
  function fbEuroPool(){
    const pool=[], seen=new Set();
    for(const lk in FB_LEAGUES) FB_LEAGUES[lk].teams.forEach(t=>{ if(!seen.has(t.id)){ seen.add(t.id); pool.push(t); } });
    TIP_TEAMS.forEach(t=>{ if(!seen.has(t.id)){ seen.add(t.id); pool.push(t); } });
    return pool;
  }
  function fbRegionPool(reg){
    if(reg==='afc') return FB_LEAGUES.spl.teams.concat(FB_AFC_EXTRA);
    if(reg==='cc') return FB_LEAGUES.mls.teams.concat(FB_CC_EXTRA);
    const pool=[], seen=new Set();
    FB_UEFA_LEAGUES.forEach(lk=>FB_LEAGUES[lk].teams.forEach(t=>{ if(!seen.has(t.id)){ seen.add(t.id); pool.push(t); } }));
    TIP_TEAMS.forEach(t=>{ if(!seen.has(t.id)){ seen.add(t.id); pool.push(t); } });
    return pool;
  }
  function fbEuroOpp(comp, stageIdx){
    const c=FB_EU[comp], me=fbMyTeam(), boost=stageIdx>=7?(stageIdx-6)*2:0;
    const reg=c.region||'uefa', base=fbRegionPool(reg).filter(t=>t.n!==me.n);
    const pool=base.filter(t=>t.r>=c.min+boost && t.r<=c.max+boost);
    const t=pool[Math.floor(Math.random()*pool.length)]||base.sort((p,q)=>q.r-p.r)[Math.min(base.length-1, Math.floor(Math.random()*6))];
    return {n:t.n, sh:t.sh, id:t.id, r:t.r, c1:t.c1, c2:t.c2};
  }
  function fbQualify(lk, idx){
    // Platzierung der Vorsaison (oder Stärke-Rangliste in Saison 1)
    let order = fb.prevTables && fb.prevTables[lk] ? fb.prevTables[lk] : FB_LEAGUES[lk].teams.map((t,i)=>i).sort((a,b)=>FB_LEAGUES[lk].teams[b].r-FB_LEAGUES[lk].teams[a].r);
    const pos=order.indexOf(idx)+1;
    for(const [comp,upTo] of fbMeta(lk).q) if(pos<=upTo) return comp;
    return null;
  }
  function fbSetupEuro(midSeason){
    const comp=fbQualify(fb.league, fb.team);
    if(!comp){ fb.eu=null; return; }
    fb.eu={comp, si:0, pts:0, out:false, won:false, log:[]};
    if(midSeason){
      // Wechsel im Winter: der neue Verein ist eventuell schon in der K.-o.-Phase
      const reached=FB_EU_STAGES.findIndex(s=>s.at>fbFrac());
      const surv=fbClamp(0.35+(fbMyTeam().r-FB_EU[comp].min)*0.04,0.15,0.9);
      if(Math.random()<surv){ fb.eu.si=Math.max(7, reached); fb.eu.log.push('Eingestiegen vor '+FB_EU_STAGES[fb.eu.si].label); }
      else { fb.eu.out=true; fb.eu.log.push('Der Verein war schon ausgeschieden'); }
    }
  }
  function fbNewSeason(){
    fb.leagues=fbNewLeagues(); fb.sGoals=0; fb.sApps=0; fb.sRatings=[]; fb.monthR=[]; fb.monthG=0;
    fb.nt=Object.assign({caps:0, goals:0}, fb.nt||{}, {done:[]});
    fbSetupEuro(false);
    fb.cup={si:0, out:false, won:false, log:[]};
    fb.sup=null;
    if(fb.supNext && fb.prevTables && fb.prevTables[fb.league]){
      const order=fb.prevTables[fb.league], oppIdx=order.find(i=>i!==fb.team);
      if(oppIdx!=null) fb.sup={opp:oppIdx, done:false, why:fb.supNext};
    }
    fb.supNext=null;
  }
  function fbCupOpp(si){
    const lk=fb.league, me=fbMyTeam(), teams=FB_LEAGUES[lk].teams.filter(t=>t.id!==me.id);
    if(si<=1 && Math.random()<0.75){
      const names=FB_CUP_LOW[lk]||FB_CUP_LOW.bl, n=names[Math.floor(Math.random()*names.length)];
      const cols=[['#1d4f9a','#ffffff'],['#c8102e','#ffffff'],['#0b6b45','#ffffff'],['#111111','#ffd200'],['#5b2c86','#ffffff']][Math.floor(Math.random()*5)];
      return {n, sh:n.replace(/[^A-Za-zÄÖÜ]/g,'').slice(0,3).toUpperCase(), id:null, r:60+Math.floor(Math.random()*6)+si*2, c1:cols[0], c2:cols[1]};
    }
    const lo=[60,64,68,72,74,76][si], pool=teams.filter(t=>t.r>=lo);
    const t=(pool.length?pool:teams)[Math.floor(Math.random()*(pool.length?pool:teams).length)];
    return {n:t.n, sh:t.sh, id:t.id, r:t.r, c1:t.c1, c2:t.c2};
  }
  // Nächster Termin im Kalender: Europapokal / Länderspiel / Liga
  function fbNextEvent(){
    if(fb.stage!=='career') return null;
    const f=fbFrac(), me=fbMyTeam(), N=fbNation();
    if(fb.tour && !fb.tour.done && N && fbMyRound()===0){ const tev=tourEvent(fb.tour, N); if(tev) return tev; }
    if(fb.eu && !fb.eu.out && !fb.eu.won && fb.eu.si<FB_EU_STAGES.length && FB_EU_STAGES[fb.eu.si].at<=f){
      const st=FB_EU_STAGES[fb.eu.si];
      if(!fb.eu.opp || fb.eu.oppFor!==fb.eu.si){ fb.eu.opp=fbEuroOpp(fb.eu.comp, fb.eu.si); fb.eu.oppFor=fb.eu.si; fb.eu.home=Math.random()<0.5; }
      const o=fb.eu.opp, home=st.k==='F'?true:fb.eu.home;
      return {kind:'eu', comp:fb.eu.comp, stage:st.k, title:FB_EU[fb.eu.comp].icon+' '+FB_EU[fb.eu.comp].name+' · '+st.label, h:home?me:o, a:home?o:me, myT:home?0:1, ko:fb.eu.si>=6};
    }
    const M=fbMeta(fb.league);
    if(fb.sup && !fb.sup.done && fbMyRound()===0){
      const o=fbTeam(fb.league, fb.sup.opp);
      return {kind:'sup', title:'🛡️ '+M.sup, h:me, a:o, myT:0, ko:true};
    }
    if(fb.cup && !fb.cup.out && !fb.cup.won && fb.cup.si<FB_CUP_STAGES.length && FB_CUP_STAGES[fb.cup.si].at<=f){
      const st=FB_CUP_STAGES[fb.cup.si];
      if(!fb.cup.opp || fb.cup.oppFor!==fb.cup.si){ fb.cup.opp=fbCupOpp(fb.cup.si); fb.cup.oppFor=fb.cup.si; fb.cup.home=fb.cup.si<=1?false:Math.random()<0.5; }
      const o=fb.cup.opp, home=st.k==='F'?true:fb.cup.home;
      return {kind:'cup', stage:st.k, title:'🏆 '+M.cup+' · '+st.label, h:home?me:o, a:home?o:me, myT:home?0:1, ko:true};
    }
    const slot=FB_NT_SLOTS.findIndex((x,i)=>x<=f && !fb.nt.done.includes(i));
    if(N && slot>=0){
      if(fbMyOvr()>=N.req && fbForm()>=6.2){
        if(!fb.nt.opp || fb.nt.oppFor!==slot){ const pool=FB_NATIONS.filter(x=>x.sh!==N.sh); fb.nt.opp=pool[Math.floor(Math.random()*pool.length)]; fb.nt.oppFor=slot; }
        return {kind:'nt', slot, title:N.flag+' Länderspiel · '+N.n, h:N, a:fb.nt.opp, myT:0};
      }
      fb.nt.done.push(slot); // nicht nominiert
      fb.nt.lastSkip=true;
    }
    const fx=fbLeagueFixture(); if(!fx) return null;
    const L=FB_LEAGUES[fb.league];
    const dz=fbDerby(L.teams[fx.h].id, L.teams[fx.a].id);
    return {kind:'lg', derby:dz, title:L.flag+' '+L.name+' · Spieltag '+(fbMyRound()+1)+(dz?' · 🔥 '+dz:''), h:L.teams[fx.h], a:L.teams[fx.a], myT:fx.home?0:1};
  }
  // ---- Schuss-Minispiel (Elfmeter / Freistoß) ----
  const FBS = {W:360, H:300, gx0:72, gx1:288, gy:170, gh:76};
  let fbShot=null, fbShotBg=null;
  const fbGauss = ()=>{ let u=0,v=0; while(!u) u=Math.random(); while(!v) v=Math.random(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); };
  function fbUV(u,v){ return [FBS.gx0+u*(FBS.gx1-FBS.gx0), FBS.gy-v*FBS.gh]; }
  function fbShotBackground(){
    if(fbShotBg) return fbShotBg;
    const {W,H}=FBS, S=2, c=document.createElement('canvas'); c.width=W*S; c.height=H*S; const x=c.getContext('2d'); x.scale(S,S);
    // Stadion
    const sky=x.createLinearGradient(0,0,0,130); sky.addColorStop(0,'#050914'); sky.addColorStop(1,'#16224a'); x.fillStyle=sky; x.fillRect(0,0,W,130);
    for(let tier=0;tier<3;tier++){ const y0=18+tier*34; x.fillStyle=['#0d1530','#111b3c','#152248'][tier]; x.fillRect(0,y0,W,32);
      for(let i=0;i<150;i++){ x.fillStyle=['#ffffff','#ffd166','#ef476f','#06d6a0','#118ab2','#e9ecef'][i%6]; x.globalAlpha=0.18+Math.random()*0.35;
        x.fillRect(Math.random()*W, y0+3+Math.random()*26, 2, 2); } x.globalAlpha=1; }
    [[30,8],[W-30,8]].forEach(([lx,ly])=>{ const g=x.createRadialGradient(lx,ly,1,lx,ly,90); g.addColorStop(0,'rgba(255,255,255,.55)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,W,140); });
    // LED-Banden
    const led=x.createLinearGradient(0,0,W,0); led.addColorStop(0,'#00c2ff'); led.addColorStop(0.5,'#2bffa0'); led.addColorStop(1,'#00c2ff');
    x.fillStyle='#0a0f22'; x.fillRect(0,118,W,16); x.fillStyle=led; x.globalAlpha=0.85; x.fillRect(0,120,W,12); x.globalAlpha=1;
    x.fillStyle='#04101f'; x.font='bold 9px sans-serif'; x.textAlign='center'; x.textBaseline='middle';
    for(let i=0;i<4;i++) x.fillText(['DÖNERPHONE','KARRIERE','⚽ LIGA','DÖNERPHONE'][i], W*(0.125+i*0.25), 126);
    // Rasen in Perspektive
    let y=134, hgt=8, k=0;
    while(y<H){ x.fillStyle=k%2?'#2f8f3a':'#38a345'; x.fillRect(0,y,W,hgt+1); y+=hgt; hgt*=1.18; k++; }
    const g2=x.createLinearGradient(0,134,0,H); g2.addColorStop(0,'rgba(0,0,0,.25)'); g2.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g2; x.fillRect(0,134,W,H-134);
    // Linien: Torlinie, 5-Meter-Raum, Strafraum, Elfmeterpunkt
    x.strokeStyle='rgba(255,255,255,.85)'; x.lineWidth=2;
    x.beginPath(); x.moveTo(0,FBS.gy); x.lineTo(W,FBS.gy); x.stroke();
    x.beginPath(); x.moveTo(42,FBS.gy); x.lineTo(28,192); x.lineTo(W-28,192); x.lineTo(W-42,FBS.gy); x.stroke();
    x.beginPath(); x.moveTo(-10,FBS.gy); x.lineTo(-60,248); x.lineTo(W+60,248); x.lineTo(W+10,FBS.gy); x.stroke();
    x.beginPath(); x.ellipse(W/2,272,5,2.5,0,0,7); x.fillStyle='#fff'; x.fill();
    x.beginPath(); x.ellipse(W/2,248,40,10,0,0,Math.PI); x.stroke();
    fbShotBg={c, W, H}; return fbShotBg;
  }
  function fbDrawPerson(x, px, py, h, jersey, shorts, opts){
    opts=opts||{};
    x.save(); x.translate(px,py); if(opts.rot) x.rotate(opts.rot);
    const s=h/50;
    x.fillStyle='rgba(0,0,0,.25)'; if(!opts.rot){ x.beginPath(); x.ellipse(0,0,12*s,3*s,0,0,7); x.fill(); }
    x.fillStyle='#1b1b1b'; x.fillRect(-7*s,-14*s,5*s,14*s); x.fillRect(2*s,-14*s,5*s,14*s);
    x.fillStyle=shorts; x.fillRect(-8*s,-22*s,16*s,9*s);
    x.fillStyle=jersey; x.beginPath(); x.moveTo(-10*s,-22*s); x.lineTo(-11*s,-38*s); x.lineTo(11*s,-38*s); x.lineTo(10*s,-22*s); x.closePath(); x.fill();
    const armUp=opts.armsUp?-1:0;
    x.strokeStyle=jersey; x.lineWidth=5*s; x.lineCap='round';
    x.beginPath(); x.moveTo(-10*s,-36*s); x.lineTo(-17*s,armUp?-50*s:-24*s); x.moveTo(10*s,-36*s); x.lineTo(17*s,armUp?-50*s:-24*s); x.stroke();
    if(opts.gloves){ x.fillStyle='#ffffff'; x.beginPath(); x.arc(-17*s,armUp?-51*s:-23*s,3.4*s,0,7); x.arc(17*s,armUp?-51*s:-23*s,3.4*s,0,7); x.fill(); }
    x.fillStyle='#e0ac7e'; x.beginPath(); x.arc(0,-43*s,5.5*s,0,7); x.fill();
    x.fillStyle='#2b1d12'; x.beginPath(); x.arc(0,-45*s,5.5*s,Math.PI,0); x.fill();
    x.restore();
  }
  function fbDrawBall(x, bx, by, r, spin){
    x.save(); x.translate(bx,by); x.rotate(spin||0);
    x.fillStyle='rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(r*0.3,r*0.9,r*0.9,r*0.3,0,0,7); x.fill();
    const g=x.createRadialGradient(-r*0.35,-r*0.35,r*0.1,0,0,r); g.addColorStop(0,'#ffffff'); g.addColorStop(1,'#cfd6e3');
    x.fillStyle=g; x.beginPath(); x.arc(0,0,r,0,7); x.fill();
    x.fillStyle='#1b2236'; x.beginPath(); for(let i=0;i<5;i++){ const a=i/5*Math.PI*2-Math.PI/2; x.lineTo(Math.cos(a)*r*0.35, Math.sin(a)*r*0.35); } x.closePath(); x.fill();
    for(let i=0;i<5;i++){ const a=i/5*Math.PI*2-Math.PI/2; x.beginPath(); x.arc(Math.cos(a)*r*0.82, Math.sin(a)*r*0.82, r*0.2, 0, 7); x.fill(); }
    x.restore();
  }
  function fbDrawGoal(x, bulge){
    const {gx0,gx1,gy,gh}=FBS, top=gy-gh, bx0=gx0+14, bx1=gx1-14, btop=top-10, bbot=gy-14;
    x.strokeStyle='rgba(255,255,255,.35)'; x.lineWidth=1;
    for(let i=0;i<=16;i++){ const t=i/16, fx=gx0+(gx1-gx0)*t, bx=bx0+(bx1-bx0)*t+(bulge?bulge.dx*Math.exp(-Math.pow((t-bulge.u)*4,2)):0);
      x.beginPath(); x.moveTo(fx,top); x.lineTo(bx,btop); x.lineTo(bx,bbot); x.stroke(); }
    for(let j=0;j<=7;j++){ const t=j/7, y1=btop+(bbot-btop)*t; x.beginPath(); x.moveTo(bx0,y1); x.lineTo(bx1,y1); x.stroke(); }
    x.beginPath(); x.moveTo(gx0,gy); x.lineTo(bx0,bbot); x.moveTo(gx1,gy); x.lineTo(bx1,bbot); x.stroke();
  }
  function fbDrawPosts(x){
    const {gx0,gx1,gy,gh}=FBS; x.fillStyle='#ffffff'; x.shadowColor='rgba(0,0,0,.35)'; x.shadowBlur=4;
    x.fillRect(gx0-3,gy-gh-3,4,gh+3); x.fillRect(gx1-1,gy-gh-3,4,gh+3); x.fillRect(gx0-3,gy-gh-3,gx1-gx0+6,4); x.shadowBlur=0;
  }
  function fbShotDraw(){
    const S=fbShot; if(!S) return; const cv=el('fbShotCanvas'), x=cv.getContext('2d');
    const bg=fbShotBackground(); x.setTransform(cv.width/FBS.W,0,0,cv.height/FBS.H,0,0);
    x.drawImage(bg.c,0,0,FBS.W,FBS.H);
    const a=S.anim, t=a?Math.min(1,a.t/a.dur):0;
    fbDrawGoal(x, a && a.result==='goal' && t>0.85 ? {u:a.u, dx:6*(1-Math.abs(a.u-0.5))} : null);
    // Torwart
    let kx=FBS.W/2, ky=FBS.gy, krot=0, armsUp=false;
    if(a){ const kt=fbClamp((t-0.12)/0.6,0,1), e=1-Math.pow(1-kt,3); const [tx,ty]=fbUV(a.ku, a.kv);
      kx=FBS.W/2+(tx-FBS.W/2)*e; ky=FBS.gy+(Math.min(FBS.gy, ty+26)-FBS.gy)*e; krot=a.ku<0.4?-1.1*e:a.ku>0.6?1.1*e:0; armsUp=true; }
    else { kx+=Math.sin(Date.now()/260)*6; }
    fbDrawPerson(x, kx, ky, 54, S.kJersey, '#111', {gloves:true, armsUp, rot:krot});
    // Mauer beim Freistoß
    if(S.type==='fk'){ const jump=a?Math.sin(fbClamp(t/0.5,0,1)*Math.PI)*10:0; S.wall.forEach(wx=>fbDrawPerson(x, wx, 216-jump, 62, S.oppJersey, '#fff', {})); }
    // Ball
    let bx=S.bx, by=S.by, br=S.br, spin=0;
    if(a){
      const [tx,ty]=fbUV(a.u, a.v);
      let pt=t;
      if(a.result==='save' && t>0.7){ pt=0.7; }
      const e=pt, cx=(S.bx+tx)/2+a.curve, cy=Math.min(S.by,ty)-30-a.lift;
      bx=(1-e)*(1-e)*S.bx+2*(1-e)*e*cx+e*e*tx; by=(1-e)*(1-e)*S.by+2*(1-e)*e*cy+e*e*ty; br=S.br*(1-e*0.55); spin=t*14;
      if(a.result==='save' && t>0.7){ const bt=(t-0.7)/0.3; bx+= (a.u<0.5?-1:1)*bt*40; by+= bt*50; }
      if(a.result==='wall' && t>0.55){ const bt=(t-0.55)/0.45; bx=a.wallX+(a.u<0.5?-1:1)*bt*30; by=196+bt*60; br=S.br*0.7; }
    }
    if(!a || a.result!=='wall' || t<=0.55) fbDrawBall(x, bx, by, br, spin); else fbDrawBall(x, bx, by, br, spin);
    fbDrawPosts(x);
    // Zielkreuz
    if(S.aim && (!a || t<0.2)){ const [ax,ay]=fbUV(S.aim.u,S.aim.v); x.strokeStyle='#2bffa0'; x.lineWidth=2; x.beginPath(); x.arc(ax,ay,9,0,7); x.moveTo(ax-14,ay); x.lineTo(ax-5,ay); x.moveTo(ax+5,ay); x.lineTo(ax+14,ay); x.moveTo(ax,ay-14); x.lineTo(ax,ay-5); x.moveTo(ax,ay+5); x.lineTo(ax,ay+14); x.stroke(); }
  }
  function fbShotLoop(ts){
    const S=fbShot; if(!S) return;
    S.raf=requestAnimationFrame(fbShotLoop);
    const dt=S.last?Math.min(0.05,(ts-S.last)/1000):0.016; S.last=ts;
    if(S.phase==='power'){ S.pt+=dt; S.power=(1-Math.cos(S.pt*S.pSpeed))*50; el('fbPowerMark').style.left=S.power+'%'; }
    if(S.anim){ S.anim.t+=dt; if(S.anim.t>=S.anim.dur && !S.anim.done){ S.anim.done=true; fbShotShowResult(); } }
    fbShotDraw();
  }
  // opts: {type:'pen'|'fk', keeper, sho, title, sub, dots, oppColor, onDone(goal)}
  function fbOpenShot(opts){
    const cv=el('fbShotCanvas'), w=cv.clientWidth||340, dpr=Math.min(2,window.devicePixelRatio||1);
    cv.width=Math.round(w*dpr); cv.height=Math.round(w*FBS.H/FBS.W*dpr);
    const fk=opts.type==='fk', off=fk?(Math.random()<0.5?-1:1)*(20+Math.random()*40):0;
    const wallC=0.5+(fk?-off/360:0);
    fbShot={type:opts.type, keeper:opts.keeper||72, sho:opts.sho||60, onDone:opts.onDone, phase:'aim', aim:null, power:0, pt:0, pSpeed:fk?3.3:2.7,
      bx:FBS.W/2+off, by:fk?284:272, br:fk?10:11, kJersey:'#c6ff3a', oppJersey:opts.oppColor||'#d62828',
      wallU:[wallC-0.19, wallC+0.19], wall:[0,1,2,3].map(i=>fbUV(wallC-0.15+i*0.1,0)[0]*0.82+FBS.W/2*0.18), anim:null, last:0};
    el('fbShootTitle').textContent=opts.title||(fk?'Freistoß':'Elfmeter');
    el('fbShootSub').textContent=opts.sub||'';
    el('fbDots').innerHTML=opts.dots||'';
    el('fbShotMsg').className='fbShotMsg'; el('fbPowerMark').style.left='0%';
    el('fbShotBtn').textContent='Schießen'; el('fbShotBtn').disabled=true;
    el('fbShotHint').textContent = fk ? '① Tippe ins Tor – über die Mauer zielen (oben in die Ecke) · ② Schießen & im grünen Bereich stoppen' : '① Tippe ins Tor, wohin du schießen willst · ② „Schießen“ drücken und im grünen Bereich stoppen';
    if(fbShot.raf) cancelAnimationFrame(fbShot.raf);
    fbShot.raf=requestAnimationFrame(fbShotLoop);
  }
  function fbShotAim(e){
    const S=fbShot; if(!S || S.phase!=='aim') return;
    const cv=el('fbShotCanvas'), r=cv.getBoundingClientRect();
    const lx=(e.clientX-r.left)/r.width*FBS.W, ly=(e.clientY-r.top)/r.height*FBS.H;
    S.aim={u:fbClamp((lx-FBS.gx0)/(FBS.gx1-FBS.gx0), -0.25, 1.25), v:fbClamp((FBS.gy-ly)/FBS.gh, -0.05, 1.35)};
    el('fbShotBtn').disabled=false; beep(800,0.03,'triangle',0.05);
  }
  el('fbShotCanvas').addEventListener('pointerdown', fbShotAim);
  el('fbShotBtn').addEventListener('click', ()=>{
    const S=fbShot; if(!S) return;
    if(S.phase==='aim' && S.aim){ S.phase='power'; S.pt=0; el('fbShotBtn').textContent='Stopp!'; return; }
    if(S.phase==='power'){ S.phase='anim'; el('fbShotBtn').disabled=true; fbShotResolve(); }
  });
  function fbShotResolve(){
    const S=fbShot, p=S.power, fk=S.type==='fk';
    let sd=(0.03+(1-S.sho/100)*0.08+(p<45?0.025:0)+(p>85?(p-85)*0.004:0))*(fk?1.6:1);
    const car=fb.stage==='career';
    if(car){
      sd*=1-fbSkv('firsttouch',0.08,0.15);
      if(S.aim.u<0.22 || S.aim.u>0.78) sd*=1-fbSkv('finesse',0.15,0.28);
      if(fk){ sd*=1-fbSkv('deadball',0.2,0.35); if(fbTr('show')) sd*=1.12; }
      if(!fk && fbTr('clutch')) sd*=0.72;
    }
    let u=S.aim.u+fbGauss()*sd, v=S.aim.v+fbGauss()*sd*0.8;
    if(p>85) v+=(p-85)*0.03;
    if(fk) v+=0.04;
    if(p<40) v-=(40-p)*0.006;
    v=Math.max(-0.02, v);
    let result='goal';
    // Keeper-Entscheidung
    const zone=u<0.36?0:u>0.64?2:1, guess=0.33+(S.keeper-65)*0.008*(fk?0.8:1);
    let ku, kv;
    if(Math.random()<guess){ ku=fbClamp(u+fbGauss()*0.11,0.05,0.95); kv=fbClamp(v+fbGauss()*0.14,0.1,0.85); }
    else { const z=[0,1,2].filter(q=>q!==zone)[Math.floor(Math.random()*2)]; ku=[0.16,0.5,0.84][z]; kv=0.35; }
    let R=0.17+(S.keeper-70)*0.003; if(p<45) R*=1.7; if(p>80) R*=0.9; if(fk) R*=1.15; if(zone===1) R*=1.35;
    R*=1-0.55*fbClamp(Math.hypot((u-0.5)*1.6, v*0.7),0,1); // Ecken sind für den Keeper schwerer zu erreichen
    if(v>0.72 && (u<0.16||u>0.84)) R*=0.7;
    if(car){
      if(p>=70) R*=1-fbSkv('power',0.10,0.18);
      if(fbTr('hot')) R*=0.92;
      if(S.aim.v>0.62 && zone===1) R*=1-fbSkv('chip',0.35,0.55);
    }
    const inFrame = u>=0 && u<=1 && v<=1;
    if(!inFrame) result = (Math.abs(u)<0.025||Math.abs(u-1)<0.025||(Math.abs(v-1)<0.04 && u>-0.03 && u<1.03)) ? 'post' : 'miss';
    else if(fk && u>S.wallU[0] && u<S.wallU[1] && v<0.52-(car?fbSkv('deadball',0.06,0.1):0)) result='wall';
    else if(Math.hypot(u-ku,(v-kv)*0.8)<R) result='save';
    const wallX=fbUV(fbClamp(u,S.wallU[0],S.wallU[1]),0)[0]*0.82+FBS.W/2*0.18;
    S.anim={t:0, dur:0.85, u, v, ku, kv, result, curve: fk ? (S.bx<FBS.W/2?28:-28) : (u-0.5)*10, lift: fk?40:8, wallX};
    if(result!=='save'){ /* Keeper springt trotzdem */ }
    sfxOpen();
  }
  function fbShotShowResult(){
    const S=fbShot, r=S.anim.result, goal=r==='goal';
    const msg={goal:'TOOOR!', save:'GEHALTEN!', miss:'DANEBEN!', post:'PFOSTEN!', wall:'MAUER!'}[r];
    const m=el('fbShotMsg'); m.textContent=msg; m.className='fbShotMsg show '+(goal?'goal':'miss');
    if(goal){ sfxWin(); if(navigator.vibrate) try{ navigator.vibrate(40); }catch(e){} } else beep(160,0.25,'sawtooth',0.1);
    setTimeout(()=>{ const cb=S.onDone; if(fbShot===S){ cancelAnimationFrame(S.raf); fbShot=null; } if(cb) cb(goal, r); }, 1300);
  }

  // ---- Live-Spiel auf dem Feld (gleicher Simulator wie bei Tipico) ----
  let fbM=null;
  const fbPl=(t,i)=>fbM.players[t*11+i];
  function fbKick(team){
    const S=fbM; S.poss=team; S.carrier=9; S.pass=null; S.ball={x:0.5,y:0.5}; S.hold=0.6;
    S.players.forEach(p=>{ p.x=p.t?1-p.bx*0.95:p.bx*0.95; p.y=p.by; }); const c=fbPl(team,9); c.x=0.5; c.y=0.5;
  }
  function fbDue(){ const g=fbM.goals[fbM.gi]; return g && fbM.min>=g.min ? g : null; }
  function fbNearest(t,x,y){ let b=1,bd=9; for(let i=1;i<11;i++){ const p=fbPl(t,i), d=(p.x-x)**2+(p.y-y)**2; if(d<bd){ bd=d; b=i; } } return b; }
  function fbChoosePass(){
    const S=fbM, t=S.poss, c=fbPl(t,S.carrier), due=fbDue(), push=due&&due.team===t; let best=null, bw=-1;
    for(let i=1;i<11;i++){ if(i===S.carrier) continue; const p=fbPl(t,i), fwd=tipAtk(t,p.x)-tipAtk(t,c.x), dist=Math.hypot(p.x-c.x,(p.y-c.y)*0.65);
      if(dist>0.45) continue; const w=Math.random()*(1+Math.max(-0.3,fwd)*(push?6:2.5)); if(w>bw){ bw=w; best=i; } }
    return best==null?(S.carrier===9?10:9):best;
  }
  function fbTick(txt){ const tk=el('fbTicker'), d=document.createElement('div'); d.textContent=txt; tk.insertBefore(d,tk.firstChild); while(tk.children.length>8) tk.lastChild.remove(); }
  function fbScoreUi(){ el('fbSbScore').textContent=fbM.score[0]+' : '+fbM.score[1]; }
  function fbGoalFx(team, label){
    const S=fbM, t=S.teams[team]; fbScoreUi();
    el('fbGoalFlash').textContent='⚽ TOR! '+t.sh+(label?' · '+label:''); el('fbGoalFlash').classList.add('show');
    beep(600,0.1); setTimeout(()=>beep(900,0.18),120);
    S.pause=1.3; S.after=()=>{ el('fbGoalFlash').classList.remove('show'); fbKick(1-team); };
  }
  function fbStep(dt){
    const S=fbM;
    if(S.pause>0){ S.pause-=dt; if(S.pause<=0 && S.after){ const f=S.after; S.after=null; f(); } return; }
    if(S.wait) return;
    S.min=Math.min(90, S.min+dt*90/60);
    // Highlight für den Spieler
    const hl=S.hls[S.hi];
    if(S.red && !S.redDone && S.min>=S.red){ fbRedCard(); }
    if(hl && S.min>=hl.min && !S.pass){ S.wait=true; fbHighlight(hl); return; }
    if(!S.half && S.min>=45){ S.half=true; S.pause=1.2; fbTick('⏸️ Halbzeit · '+S.score[0]+':'+S.score[1]); S.after=()=>fbKick(1); return; }
    const shiftX=(S.ball.x-0.5)*0.55;
    S.players.forEach(p=>{
      if(!S.pass && p.t===S.poss && p.i===S.carrier) return;
      let tx=(p.t?1-p.bx:p.bx)+shiftX+(p.t===S.poss?tipDir(p.t)*0.07:-tipDir(p.t)*0.03), ty=p.by+(S.ball.y-0.5)*0.25;
      if(p.i===0){ tx=p.t?0.95:0.05; ty=0.5+(S.ball.y-0.5)*0.3; }
      tx=fbClamp(tx,0.03,0.97); ty=fbClamp(ty,0.05,0.95);
      p.x+=(tx-p.x)*Math.min(1,dt*1.8); p.y+=(ty-p.y)*Math.min(1,dt*1.8);
    });
    const due=fbDue();
    if(due && S.min>due.min+3 && !S.pass && S.poss===due.team){ const c=fbPl(due.team,9); c.x=due.team?0.2:0.8; c.y=0.45+Math.random()*0.1; S.carrier=9; S.ball={x:c.x,y:c.y}; S.hold=0; }
    else if(due && S.min>due.min+3 && S.poss!==due.team && !S.pass){ S.poss=due.team; S.carrier=fbNearest(due.team,S.ball.x,S.ball.y); }
    if(S.pass){
      const P=S.pass; P.t+=dt/P.dur; const k=Math.min(1,P.t);
      S.ball.x=P.x0+(P.x1-P.x0)*k; S.ball.y=P.y0+(P.y1-P.y0)*k;
      if(k>=1){
        S.pass=null;
        if(P.shot){
          if(P.goal){ S.score[P.team]++; S.gi++; fbTick('⚽ '+Math.max(1,Math.round(S.min))+"' Tor für "+S.teams[P.team].n+' · '+S.score[0]+':'+S.score[1]); fbGoalFx(P.team); }
          else { const gk=1-P.team; S.poss=gk; S.carrier=0; const g=fbPl(gk,0); S.ball={x:g.x,y:g.y}; S.hold=0.7; }
          return;
        }
        const dn=fbDue(); let lose=Math.random()<0.17; if(dn) lose = dn.team!==P.team ? Math.random()<0.6 : false;
        if(lose){ const o=1-P.team; S.poss=o; S.carrier=fbNearest(o,S.ball.x,S.ball.y); } else { S.poss=P.team; S.carrier=P.to; }
        S.hold=0.25+Math.random()*0.45;
      }
    } else {
      const c=fbPl(S.poss,S.carrier);
      c.x=fbClamp(c.x+tipDir(S.poss)*dt*0.06,0.03,0.97); S.ball.x=c.x+tipDir(S.poss)*0.012; S.ball.y=c.y;
      S.hold-=dt;
      if(S.hold<=0){
        const prog=tipAtk(S.poss,c.x), dn=fbDue(), mine=dn&&dn.team===S.poss;
        if(prog>0.72 && (mine || Math.random()<0.35)){ const gy=0.5+(Math.random()-0.5)*(mine?0.08:0.5);
          S.pass={x0:S.ball.x,y0:S.ball.y,x1:S.poss?0.005:0.995,y1:gy,t:0,dur:0.45,shot:true,goal:!!mine,team:S.poss}; }
        else { const to=fbChoosePass(), p=fbPl(S.poss,to), d=Math.hypot(p.x-S.ball.x,p.y-S.ball.y);
          S.pass={x0:S.ball.x,y0:S.ball.y,x1:p.x,y1:p.y,t:0,dur:0.25+d*1.3,team:S.poss,to}; }
      }
    }
  }
  function fbDraw(){
    const cv=el('fbPitch'); if(!cv || !fbM || currentApp!=='fussball') return;
    const W=cv.width, H=cv.height, x=cv.getContext('2d'), S=fbM;
    x.drawImage(tipDrawPitch(W,H),0,0);
    const m=W*0.025, px=v=>m+v*(W-2*m), py=v=>m+v*(H-2*m), r=Math.max(4,W/62);
    S.players.forEach(p=>{
      const t=S.teams[p.t], me=S.meIdx!=null && p.t===S.myT && p.i===S.meIdx;
      x.beginPath(); x.arc(px(p.x),py(p.y),me?r+1.5:r,0,Math.PI*2);
      x.fillStyle=p.i===0?(p.t?'#222':'#c6ff3a'):t.c1; x.fill(); x.lineWidth=2; x.strokeStyle=p.i===0?'#fff':t.c2; x.stroke();
      if(me){ x.beginPath(); x.arc(px(p.x),py(p.y),r+5,0,Math.PI*2); x.strokeStyle='#2bffa0'; x.lineWidth=2; x.stroke();
        x.fillStyle='#2bffa0'; x.font='bold '+Math.round(r*1.6)+'px sans-serif'; x.textAlign='center'; x.fillText('▼',px(p.x),py(p.y)-r-6); }
    });
    x.beginPath(); x.arc(px(S.ball.x),py(S.ball.y),r*0.6,0,Math.PI*2); x.fillStyle='#fff'; x.fill(); x.strokeStyle='#111'; x.lineWidth=1; x.stroke();
  }
  function fbMatchFrame(ts){
    const S=fbM; if(!S || S.done) return;
    S.raf=requestAnimationFrame(fbMatchFrame);
    if(S.last && ts-S.last<30) return;
    const dt=Math.min(0.1, S.last?(ts-S.last)/1000:0.033)*S.speed; S.last=ts;
    fbStep(dt); el('fbSbMin').textContent=Math.floor(S.min)+"'"; fbDraw();
    if(S.min>=90 && !S.pass && S.pause<=0 && !S.wait){
      if(S.gi<S.goals.length){ S.goals[S.gi].min=85; S.min=89.5; return; }
      if(S.hi<S.hls.length){ S.hls[S.hi].min=89; S.min=88.9; return; }
      fbFinishMatch();
    }
  }
  // Highlight: Das Spiel stoppt, du schießt selbst
  function fbHighlight(hl){
    const S=fbM, opp=S.teams[1-S.myT];
    fbShowView('fbShoot');
    fbOpenShot({type:hl.type, keeper:opp.r, sho:fb.stats.sho, oppColor:opp.c1,
      title:(hl.type==='fk'?'Freistoß':'Elfmeter')+' · '+Math.round(S.min)+"'", sub:'⚡ Highlight · '+S.teams[0].sh+' '+S.score[0]+':'+S.score[1]+' '+S.teams[1].sh,
      onDone:(goal)=>{
        if(S.done || fbM!==S) return;
        fbShowView('fbMatch'); S.wait=false; S.hi++; hl.done=true; hl.goal=goal;
        if(goal){ S.score[S.myT]++; S.myGoals++; fbTick('⚽ '+Math.round(S.min)+"' TOR von "+fb.name+' ('+(hl.type==='fk'?'Freistoß':'Elfmeter')+')! '+S.score[0]+':'+S.score[1]); fbGoalFx(S.myT, fb.name); }
        else { fbTick('❌ '+Math.round(S.min)+"' "+fb.name+' vergibt den '+(hl.type==='fk'?'Freistoß':'Elfmeter')); S.missed++; fbKick(1-S.myT); }
        S.last=0;
      }});
  }
  function fbStartMatch(){
    const ev=fbNextEvent(); if(!ev) return;
    if(fbFitness()<fbMatchCost()){ showToast('😮‍💨 Zu wenig Fitness für ein Spiel'); sfxError(); return; }
    const h=ev.h, a=ev.a, myT=ev.myT, ovr=fbMyOvr(), me=myT===0?h:a, eff=me.r+(ovr-me.r)*(ev.kind==='nt'||ev.kind==='tour'?0.1:0.15)+(fbTr('leader')?2:0);
    let [lh,la]=fbLambdas(myT===0?eff:h.r, myT===0?a.r:eff);
    if(myT===0) lh*=0.8; else la*=0.8; // deine Highlights bringen zusätzliche Tore
    { const atk=1+fbSkv('incisive',0.08,0.15), dfn=(1-fbSkv('tikitaka',0.05,0.10))*(1-fbSkv('bruiser',0.04,0.08));
      if(myT===0){ lh*=atk; la*=dfn; } else { la*=atk; lh*=dfn; } }
    const gh=tipSamplePois(lh), ga=tipSamplePois(la);
    const goals=[]; for(let i=0;i<gh;i++) goals.push(0); for(let i=0;i<ga;i++) goals.push(1); goals.sort(()=>Math.random()-0.5);
    const mins=goals.map(()=>2+Math.floor(Math.random()*84)).sort((p,q)=>p-q); for(let i=1;i<mins.length;i++) if(mins[i]-mins[i-1]<3) mins[i]=Math.min(88,mins[i-1]+3);
    let nH=1+(Math.random()<(ovr-55)/80?1:0)+(Math.random()<0.12?1:0);
    if(Math.random()<fbSkv('rapid',0.15,0.30)) nH++;
    if(fbTr('clutch') && nH>1 && Math.random()<0.25) nH--;
    const hls=[...Array(nH)].map(()=>({min:8+Math.floor(Math.random()*78), type:Math.random()<0.55?'pen':'fk'})).sort((p,q)=>p.min-q.min);
    for(let i=1;i<hls.length;i++) if(hls[i].min-hls[i-1].min<6) hls[i].min=Math.min(88,hls[i-1].min+6);
    const players=[]; for(let t=0;t<2;t++) TIP_FORM.forEach((p,i)=>players.push({t,i,bx:p[0],by:p[1],x:t?1-p[0]:p[0],y:p[1]}));
    fbM={ev, teams:[h,a], myT, meIdx: fb.pos==='ZOM'?6:fb.pos==='LF'?8:9, goals:goals.map((t,i)=>({team:t,min:mins[i]})), gi:0, hls, hi:0,
      min:0, score:[0,0], speed:1, poss:0, carrier:9, ball:{x:0.5,y:0.5}, pass:null, hold:0.4, pause:0, half:false, last:0, done:false, wait:false,
      players, myGoals:0, missed:0, red:(fbTr('hot') && Math.random()<0.08) ? 25+Math.floor(Math.random()*60) : null, redDone:false};
    fbKick(0);
    el('fbSbHome').innerHTML=fbLogo(h,'mini')+'<span>'+h.sh+'</span>'; el('fbSbAway').innerHTML=fbLogo(a,'mini')+'<span>'+a.sh+'</span>';
    fbScoreUi(); el('fbSbMin').textContent="0'"; el('fbTicker').innerHTML='<div>⏱️ Anpfiff · '+fbEsc(ev.title)+'</div>';
    el('fbMatchTitle').textContent=ev.title; el('fbMatchTitle').className='fbMatchTitle '+ev.kind+(ev.comp?' '+ev.comp:'');
    el('fbSpeedBtn').textContent='⏩ 2×'; el('fbGoalFlash').classList.remove('show');
    fb.fitness=fbFitness()-fbMatchCost();
    fbShowView('fbMatch'); fbM.raf=requestAnimationFrame(fbMatchFrame);
  }
  function fbMatchCost(){ return Math.round(FB_MATCH_FIT*(1-fbSkv('relentless',0.2,0.35))); }
  function fbRedCard(){
    const S=fbM; if(!S || !S.red || S.redDone) return; S.redDone=true;
    S.hls=S.hls.slice(0,S.hi);
    fbTick('🟥 '+Math.round(S.min)+"' ROTE KARTE für "+fb.name+'! Hitzkopf …');
    const rest=S.goals.slice(S.gi); if(Math.random()<0.5) rest.push({team:1-S.myT, min:Math.min(89, S.min+3+Math.random()*12)});
    rest.sort((p,q)=>p.min-q.min); S.goals=S.goals.slice(0,S.gi).concat(rest);
    beep(220,0.3,'square',0.12);
  }
  el('fbSpeedBtn').addEventListener('click', ()=>{ if(!fbM) return; fbM.speed=fbM.speed===1?2:1; el('fbSpeedBtn').textContent=fbM.speed===1?'⏩ 2×':'▶️ 1×'; });
  el('fbSkipBtn').addEventListener('click', ()=>{ if(fbM && !fbM.done && !fbM.wait) fbFinishMatch(true); });
  function fbPay(amount, label){
    amount=Math.round(amount*0.5*evMoneyMult()*(evActive('fussfieber')?2:1)); if(amount<=0) return 0;   // Balancing: halbe Gehälter & Prämien
    money=Math.round((money+amount)*100)/100; logTx(amount, 'Fußball: '+label); fb.earned+=amount; updateHud(); return amount;
  }
  // Spezialkarten & Auszeichnungen
  function fbAddCard(type, label){
    fb.cards.unshift({type, label, ovr:fbMyOvr(), season:fb.season, stats:Object.assign({}, fb.stats), team:fbMyTeam()?fbMyTeam().id:null});
    if(fb.cards.length>40) fb.cards.length=40;
  }
  function fbBoost(n){ for(let i=0;i<n;i++){ const k=['sho','pac','dri','pas','phy'][Math.floor(Math.random()*5)]; fb.stats[k]=Math.min(99, fb.stats[k]+1); } }
  function fbFinishMatch(skipped, shootoutDone){
    const S=fbM; if(!S || S.done) return; S.done=true; if(S.raf) cancelAnimationFrame(S.raf);
    if(skipped){
      if(S.red && !S.redDone){ S.hls=S.hls.filter((hl,i)=>i<S.hi || hl.min<S.red); S.min=S.red; fbRedCard(); }
      S.goals.slice(S.gi).forEach(g=>{ S.score[g.team]++; }); S.gi=S.goals.length;
      S.hls.slice(S.hi).forEach(hl=>{ const p = (hl.type==='pen' ? 0.3+fb.stats.sho/220+(fbTr('clutch')?0.08:0) : 0.1+fb.stats.sho/400+fbSkv('deadball',0.05,0.09)) + fbSkv('finesse',0.02,0.04) + fbSkv('firsttouch',0.02,0.04); const goal=Math.random()<p; hl.goal=goal; if(goal){ S.score[S.myT]++; S.myGoals++; } else S.missed++; });
      S.hi=S.hls.length;
    }
    const ev=S.ev, my=S.score[S.myT], th=S.score[1-S.myT];
    // K.-o.-Spiel unentschieden: Elfmeterschießen – du schießt den entscheidenden Elfmeter
    if(ev.ko && my===th && S.so==null){
      if(skipped){ S.so = Math.random() < 0.45+fb.stats.sho/400+(fbTr('clutch')?0.1:0); }
      else {
        fbShowView('fbShoot'); S.awaitSO=true;
        fbOpenShot({type:'pen', keeper:S.teams[1-S.myT].r+2, sho:fb.stats.sho, oppColor:S.teams[1-S.myT].c1, title:'Elfmeterschießen', sub:'Der entscheidende Schuss – triffst du, seid ihr weiter!',
          onDone:(goal)=>{ if(fbM!==S || !S.awaitSO) return; S.awaitSO=false; S.so=goal; S.done=false; fbFinishMatch(false, true); }});
        return;
      }
    }
    const res=my>th?'w':my<th?'l':(S.so===true?'w':S.so===false?'l':'d');
    let rating=6.0+S.myGoals*1.1-S.missed*0.4+(res==='w'?0.5:res==='l'?-0.4:0)+(fbMyOvr()-70)*0.02+(Math.random()-0.4)*0.8;
    rating+=S.myGoals*fbSkv('gamechanger',0.2,0.35)+fbSkv('trickster',0.15,0.3);
    if(fbTr('disc')) rating-=0.1*S.myGoals;
    if(fbTr('leader') && res==='l') rating-=0.3;
    if(S.redDone) rating-=1.5;
    rating=Math.round(fbClamp(rating,3,10)*10)/10;
    const sal=fbMySalary(), rows=[], extra=[];
    let pay=0;
    if(ev.kind==='tour'){
      const T=fb.tour, r=tourResult(T, S.score[0], S.score[1], S.so);
      pay+=fbPay((15000+fbMyOvr()*500+S.myGoals*25000)*(1+T.si*0.15), T.n+'-Prämie');
      fb.nt.caps++; fb.nt.goals+=S.myGoals; extra.push(...r.lines);
      if(T.won){ fb.awards.tour=(fb.awards.tour||0)+1; fbAddCard('wc', T.n); fbBoost(3); fbGiveSp(3, T.n, extra); pay+=fbPay(3000000, T.n+'-Titel'); }
    } else if(ev.kind==='nt'){
      pay+=fbPay(5000+fbMyOvr()*300+S.myGoals*10000, 'Länderspiel-Prämie');
      fb.nt.caps++; fb.nt.goals+=S.myGoals; fb.nt.done.push(ev.slot); fb.nt.opp=null;
      fb.nt.log=(fb.nt.log||[]); fb.nt.log.unshift({season:fb.season, opp:ev.a.n, score:S.score[0]+':'+S.score[1], goals:S.myGoals}); fb.nt.log.length=Math.min(fb.nt.log.length,10);
    } else {
      const euM = ev.kind==='eu' ? 1.5 : ev.kind==='cup' ? 1.3 : ev.kind==='sup' ? 1.6 : ev.derby ? 1.4 : 1;
      const gB = fbTr('show') ? 0.4 : 0.25, wB = fbTr('leader') ? 0.36 : 0.3;
      const pre = ev.kind==='eu' ? FB_EU[ev.comp].short+'-' : ev.kind==='cup' ? 'Pokal-' : ev.kind==='sup' ? 'Supercup-' : ev.derby ? 'Derby-' : '';
      pay+=fbPay(sal*euM + sal*gB*S.myGoals + (res==='w'?sal*wB*euM:0), pre+'Gehalt & Prämien ('+S.teams[0].sh+' '+S.score[0]+':'+S.score[1]+' '+S.teams[1].sh+')');
    }
    if(S.redDone) extra.push('🟥 Rote Karte – Note −1,5');
    if(ev.derby && res==='w'){ fb.awards.derby=(fb.awards.derby||0)+1; extra.push('🔥 '+ev.derby+' gewonnen! +'+fmtMoney(fbPay(sal*0.6,'Derbysieg: '+ev.derby))+' €'); }
    // Pokal
    if(ev.kind==='cup'){
      const C=fb.cup, st=FB_CUP_STAGES[C.si], cn=fbMeta(fb.league).cup;
      C.log.unshift(st.label+': '+S.teams[0].sh+' '+S.score[0]+':'+S.score[1]+' '+S.teams[1].sh+(S.so!=null&&my===th?(S.so?' (n.E. weiter)':' (n.E. raus)'):''));
      if(res==='w'){
        if(st.k==='F'){ C.won=true; fb.awards.cup++; extra.push('🏆 '+cn.toUpperCase()+' GEWONNEN!'); pay+=fbPay(sal*8, cn+'-Sieg'); fbAddCard('cup', cn); fbBoost(1); fbGiveSp(1,'Pokalsieg',extra); }
        else { C.si++; extra.push('✅ '+cn+': weiter ins '+FB_CUP_STAGES[C.si].label); }
      } else { C.out=true; extra.push('❌ '+cn+': Aus im '+st.label); }
      C.opp=null;
    }
    if(ev.kind==='sup'){
      fb.sup.done=true;
      if(res==='w'){ fb.awards.sup++; extra.push('🛡️ '+fbMeta(fb.league).sup.toUpperCase()+' GEWONNEN!'); pay+=fbPay(sal*3, fbMeta(fb.league).sup); }
      else extra.push('🛡️ '+fbMeta(fb.league).sup+' verloren');
    }
    fb.apps++; fb.sApps++; if(fb.apps%20===0) fbGiveSp(1, fb.apps+' Einsätze', extra); fb.goals+=S.myGoals; fb.sGoals+=S.myGoals; fb.ratings.push(rating); if(fb.ratings.length>20) fb.ratings.shift(); fb.sRatings.push(rating);
    // Europapokal-Fortschritt
    if(ev.kind==='eu'){
      const E=fb.eu, st=FB_EU_STAGES[E.si];
      E.log.unshift(st.label+': '+S.teams[0].sh+' '+S.score[0]+':'+S.score[1]+' '+S.teams[1].sh+(S.so!=null&&my===th?(S.so?' (n.E. weiter)':' (n.E. raus)'):''));
      if(E.si<6){
        E.pts+= res==='w'?3:res==='d'?1:0; E.si++;
        if(E.si===6){
          if(E.pts>=10){ E.si=7; extra.push('✅ '+FB_EU[E.comp].short+': '+E.pts+' Punkte – direkt im Achtelfinale!'); }
          else if(E.pts>=7) extra.push('➡️ '+FB_EU[E.comp].short+': '+E.pts+' Punkte – Play-off!');
          else { E.out=true; extra.push('❌ '+FB_EU[E.comp].short+': '+E.pts+' Punkte – ausgeschieden'); }
        }
      } else {
        if(res==='w'){
          if(st.k==='F'){ E.won=true; fb.awards[E.comp]++; extra.push('🏆 '+FB_EU[E.comp].name+' GEWONNEN!'); pay+=fbPay(sal*FB_EU[E.comp].prize*3, FB_EU[E.comp].name+'-Sieg'); fbAddCard(E.comp==='cl'?'ucl':'uel', FB_EU[E.comp].short+'-Sieger'); fbBoost(2); }
          else { E.si = st.k==='PO' ? 7 : E.si+1; extra.push('✅ Weiter: '+FB_EU_STAGES[E.si].label); }
        } else { E.out=true; extra.push('❌ Aus im '+st.label); }
      }
      E.opp=null;
    }
    // Liga: alle Ligen spielen ihren Spieltag
    let seasonEnd=null;
    if(ev.kind==='lg'){
      const target=fbMyRound()+1;
      for(const lk in FB_LEAGUES){
        if(lk===fb.league) fbPlayRound(lk, S.score);
        else while(fb.leagues[lk].round<Math.min(target, fbRounds(lk))) fbPlayRound(lk);
      }
      fb.monthR.push(rating); fb.monthG+=S.myGoals;
      if(fb.monthR.length>=4){
        const avg=fb.monthR.reduce((p,q)=>p+q,0)/fb.monthR.length;
        if(avg>=7.4 || fb.monthG>=4){ fb.awards.potm++; fbAddCard('potm','Spieler des Monats'); fbBoost(2); pay+=fbPay(sal*2,'Spieler des Monats'); extra.push('🟣 SPIELER DES MONATS! +2 Werte'); fbGiveSp(1,'POTM',extra); }
        fb.monthR=[]; fb.monthG=0;
      }
    }
    if(S.myGoals>0 && Math.random()<0.25) fb.stats.sho=Math.min(99,fb.stats.sho+1);
    if(Math.random()<0.08) fbBoost(1);
    if(rating>=(fbTr('show')?7.8:8.0)){ fb.awards.motm++; pay+=fbPay(Math.max(5000,sal*0.2),'Spieler des Spiels'); extra.push('⭐ SPIELER DES SPIELS'); if(fb.awards.motm%5===0) fbAddCard('motm','Man of the Match'); }
    if(rating>=8.7){ fb.awards.totw++; fbAddCard('totw','Team der Woche'); fbBoost(1); pay+=fbPay(Math.max(10000,sal*0.5),'Team der Woche'); extra.push('⚫ TEAM DER WOCHE – neue TOTW-Karte!'); if(fb.awards.totw%3===0) fbGiveSp(1,'3× TOTW',extra); }
    if(ev.kind==='lg' && fbMyRound()>=fbRounds(fb.league)) seasonEnd=fbEndSeason();
    // Ergebnis-Bildschirm
    const h=S.teams[0], a=S.teams[1];
    el('fbPostTitle').textContent=ev.title;
    el('fbPostScore').innerHTML=fbLogo(h,'big')+'<span>'+S.score[0]+' : '+S.score[1]+'</span>'+fbLogo(a,'big');
    el('fbPostRating').innerHTML='<b>'+rating.toFixed(1).replace('.',',')+'</b><span>Deine Spielnote · '+(res==='w'?'Sieg':res==='d'?'Unentschieden':'Niederlage')+(S.so!=null&&my===th?(S.so?' im Elfmeterschießen':' im Elfmeterschießen verloren'):'')+'</span>';
    el('fbPostRows').innerHTML='<div><b>'+S.myGoals+'</b>Tore</div><div><b>+'+fmtMoney(pay)+' €</b>Einnahmen</div><div><b>'+Math.round(fb.fitness)+'</b>Fitness</div>'+
      extra.map(x=>'<div style="flex-basis:100%"><b style="font-size:13px">'+x+'</b></div>').join('')+
      (seasonEnd?'<div style="flex-basis:100%"><b>🏁 Saison '+seasonEnd.season+' beendet: Platz '+seasonEnd.pos+'</b>'+seasonEnd.lines.join('<br>')+'</div>':'');
    fbM=null; fbShowView('fbPost'); if(res==='w') sfxWin();
  }
  function fbEndSeason(){
    // restliche Ligen zu Ende spielen
    for(const lk in FB_LEAGUES) while(fb.leagues[lk].round<fbRounds(lk)) fbPlayRound(lk);
    const tbl=fbSorted(fb.league), pos=tbl.findIndex(r=>r.i===fb.team)+1, sal=fbMySalary(), lines=[];
    lines.push('Saisonprämie +'+fmtMoney(fbPay(sal*(pos===1?20:pos<=4?8:pos<=8?4:2), 'Saisonprämie (Platz '+pos+')'))+' €');
    let titles=0;
    if(pos===1){ fb.awards.league++; titles++; lines.push('🏆 MEISTER der '+FB_LEAGUES[fb.league].name+'!'); fbAddCard('champ','Meister'); fbGiveSp(2,'Meisterschaft',lines); }
    if(fb.cup && fb.cup.won){ titles++; lines.push('🏆 '+fbMeta(fb.league).cup+'-Sieger!'); }
    fb.supNext = (pos===1 || (fb.cup&&fb.cup.won)) ? (pos===1?'Meister':'Pokalsieger') : null;
    fbGiveSp(1,'Saisonende',lines);
    // Torschützenkönig
    const R=fbRounds(fb.league), topRival=Math.round(R*(0.55+Math.random()*0.25));
    if(fb.sGoals>=topRival && fb.sGoals>0){ fb.awards.tsk++; fbAddCard('tsk','Torschützenkönig'); lines.push('👟 Torschützenkönig mit '+fb.sGoals+' Toren! +'+fmtMoney(fbPay(sal*5,'Torschützenkönig'))+' €'); }
    else lines.push('👟 Torjäger der Liga: '+topRival+' Tore · du: '+fb.sGoals);
    // Ballon d'Or
    const avg=fb.sRatings.length ? fb.sRatings.reduce((p,q)=>p+q,0)/fb.sRatings.length : 6;
    if(fb.eu && fb.eu.won) titles+= fb.eu.comp==='cl'?2:1;
    const score=fb.sGoals*2.5+avg*12+titles*30+(fbMyTeam().r-70)*2+(pos<=4?15:0);
    let bd;
    if(score>=235){ bd=1; fb.awards.ballon++; fbAddCard('ballon',"Ballon d'Or"); fbBoost(3); lines.push("🥇 BALLON D'OR GEWONNEN! +"+fmtMoney(fbPay(5000000,"Ballon d'Or"))+' €'); }
    else if(score>=160){ bd=Math.max(2, Math.round(2+(235-score)/4)); lines.push("🌟 Ballon d'Or: Platz "+bd); }
    else lines.push("Ballon d'Or: nicht nominiert");
    if(fb.eu) lines.push(FB_EU[fb.eu.comp].icon+' '+FB_EU[fb.eu.comp].name+': '+(fb.eu.won?'Sieger!':fb.eu.out?(fb.eu.log[0]||'ausgeschieden'):'—'));
    { const N=fbNation(); fb.tour=null; if(N && fbMyOvr()>=N.req-2 && avg>=6.2){ fb.tour=tourNew(fb.season%2===0?'WM':'EM', N.sh); lines.push(fb.tour.i+' Nominiert für die '+fb.tour.n+' im Sommer!'); } else if(N) lines.push('Turnier im Sommer: nicht nominiert (OVR '+(N.req-2)+' & Ø 6,2 nötig)'); }
    // Team der Saison (TOTS) & Team des Jahres (TOTY)
    if(fb.sApps>=8 && (avg>=7.2 || fb.sGoals>=Math.round(R*0.6))){
      fb.awards.tots++; fbAddCard('tots','Team der Saison'); fbBoost(2); fbGiveSp(2,'TOTS',lines);
      lines.push('🔷 TEAM DER SAISON ('+FB_LEAGUES[fb.league].short+') – neue TOTS-Karte! +'+fmtMoney(fbPay(sal*6,'Team der Saison'))+' €');
    }
    if(fb.sApps>=8 && (bd && bd<=3 || avg>=7.7)){
      fb.awards.toty++; fbAddCard('toty','Team des Jahres'); fbBoost(3); fbGiveSp(3,'TOTY',lines);
      lines.push('💠 TEAM DES JAHRES – neue TOTY-Karte! +'+fmtMoney(fbPay(sal*10,'Team des Jahres'))+' €');
    }
    const sum={season:fb.season, league:fb.league, team:fbMyTeam().n, pos, goals:fb.sGoals, apps:fb.sApps, avg:Math.round(avg*10)/10, ballon:bd||null, lines};
    fb.history.unshift(sum); if(fb.history.length>15) fb.history.length=15;
    fb.prevTables={}; for(const lk in FB_LEAGUES) fb.prevTables[lk]=fbSorted(lk).map(r=>r.i);
    fb.season++; fbNewSeason();
    return sum;
  }

  // ---- Karten (Bronze / Silber / Gold + Spezialkarten) ----
  const FB_CARD_IMG = {bronze:'data:image/webp;base64,{{asset:images/main-karriere-ohne-pay-to-bronze}}', silver:'data:image/webp;base64,{{asset:images/main-karriere-ohne-pay-to-silver}}', gold:'data:image/webp;base64,{{asset:images/main-karriere-ohne-pay-to-gold}}'};
  const FB_CARD_TYPES = {
    motm:{label:'MOTM', name:'Man of the Match'}, totw:{label:'TOTW', name:'Team der Woche'}, potm:{label:'POTM', name:'Spieler des Monats'},
    tsk:{label:'TORJÄGER', name:'Torschützenkönig'}, ballon:{label:"BALLON D'OR", name:"Ballon d'Or"}, champ:{label:'MEISTER', name:'Meister'},
    ucl:{label:'UCL', name:'Champions-League-Sieger'}, uel:{label:'EUROPA', name:'Europapokal-Sieger'},
    tots:{label:'TOTS', name:'Team der Saison'}, toty:{label:'TOTY', name:'Team des Jahres'}, cup:{label:'POKAL', name:'Pokalsieger'}, wc:{label:'CHAMPION', name:'Turniersieger'}
  };
  // Eigene Kartenkunst (SVG), auf die Kartenform maskiert
  const FB_ART_TYPES={totw:1, tots:1, toty:1};
  const fbArtCache={}; let fbArtN=0;
  function fbRng(seed){ let x=seed; return ()=>{ x=(x*1664525+1013904223)%4294967296; return x/4294967296; }; }
  function fbArt(type){
    if(fbArtCache[type]) return fbArtCache[type];
    const W=300, H=477, r=fbRng(type==='toty'?7:type==='tots'?11:3); let g='', d='';
    const gold='<linearGradient id="gd_'+type+'§" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff4c4"/><stop offset=".45" stop-color="#e2b23a"/><stop offset="1" stop-color="#8d6416"/></linearGradient>';
    if(type==='totw'){
      d+=gold+'<linearGradient id="bg_totw§" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1c21"/><stop offset=".55" stop-color="#0d0d10"/><stop offset="1" stop-color="#050506"/></linearGradient>'+
        '<pattern id="pt_totw§" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><rect width="10" height="10" fill="none"/><rect width="1.2" height="10" fill="#ffffff" opacity=".035"/></pattern>';
      g+='<rect width="300" height="477" fill="url(#bg_totw§)"/><rect width="300" height="477" fill="url(#pt_totw§)"/>';
      [[150,0.95,26],[175,0.7,14],[198,0.55,9],[128,0.45,7],[214,0.35,5]].forEach(([y,o,w],i)=>{
        g+='<path d="M -20 '+(y+70)+' C 70 '+(y+20)+', 150 '+(y+46)+', 330 '+(y-70+i*6)+' L 330 '+(y-70+w+i*6)+' C 160 '+(y+46+w*1.4)+', 80 '+(y+28+w)+', -20 '+(y+70+w*1.6)+' Z" fill="url(#gd_totw§)" opacity="'+o+'"/>';
      });
      g+='<path d="M 40 300 L 260 300" stroke="url(#gd_totw§)" stroke-width="1.2" opacity=".55"/>';
    } else if(type==='toty'){
      d+=gold+'<radialGradient id="bg_toty§" cx=".5" cy=".28" r=".85"><stop offset="0" stop-color="#2a3fd6"/><stop offset=".45" stop-color="#0d1a7a"/><stop offset="1" stop-color="#030722"/></radialGradient>'+
        '<linearGradient id="bl_toty§" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b74ff"/><stop offset="1" stop-color="#1424a8"/></linearGradient>';
      g+='<rect width="300" height="477" fill="url(#bg_toty§)"/>';
      for(let i=0;i<70;i++){ const x=r()*300, y=r()*477, rr=r()*1.6+0.3; g+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+rr.toFixed(2)+'" fill="#ffe7a3" opacity="'+(0.25+r()*0.6).toFixed(2)+'"/>'; }
      for(let i=0;i<17;i++){
        const t=i/16, cx=-10+t*320, cy=250-Math.sin(t*Math.PI)*120, s=46+Math.sin(t*Math.PI)*22, a=-0.9+t*1.6, isG=(i%4===1||i%5===3);
        const p=[[0,-s],[s*0.55,s*0.35],[-s*0.55,s*0.35]].map(([px,py])=>[cx+px*Math.cos(a)-py*Math.sin(a), cy+px*Math.sin(a)+py*Math.cos(a)].map(v=>v.toFixed(1)).join(' ')).join(' L ');
        g+='<path d="M '+p+' Z" fill="url('+(isG?'#gd_toty§':'#bl_toty§')+')" stroke="#ffffff" stroke-opacity=".7" stroke-width="1.4" opacity="'+(isG?0.95:0.9)+'"/>';
      }
    } else {
      d+=gold+'<linearGradient id="bg_tots§" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#0a2bb8"/><stop offset=".5" stop-color="#06176a"/><stop offset="1" stop-color="#020a30"/></linearGradient>'+
        '<filter id="gl_tots§" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'+
        '<filter id="bz_tots§"><feGaussianBlur stdDeviation="14"/></filter>';
      g+='<rect width="300" height="477" fill="url(#bg_tots§)"/>';
      g+='<ellipse cx="70" cy="120" rx="90" ry="60" fill="#1f5bff" opacity=".55" filter="url(#bz_tots§)"/><ellipse cx="240" cy="330" rx="80" ry="50" fill="#00c8ff" opacity=".25" filter="url(#bz_tots§)"/>';
      g+='<path d="M -10 230 L 120 150 L 170 175 L 320 70 L 320 110 L 180 205 L 128 182 L -10 270 Z" fill="url(#gd_tots§)" opacity=".92"/>';
      g+='<path d="M -10 262 L 110 205 L 150 222 L 320 140 L 320 152 L 152 238 L 112 220 L -10 280 Z" fill="url(#gd_tots§)" opacity=".55"/>';
      for(let k=0;k<5;k++){
        const side=k%2; let x=side?232+r()*50:14+r()*40, y=40+r()*90, pts='M '+x.toFixed(1)+' '+y.toFixed(1);
        for(let j=0;j<6;j++){ x=Math.max(8,Math.min(292,x+(r()-0.5)*34)); y+=10+r()*16; pts+=' L '+x.toFixed(1)+' '+y.toFixed(1); }
        g+='<path d="'+pts+'" fill="none" stroke="'+(k%2?'#bff4ff':'#ffffff')+'" stroke-width="'+(k%2?1.3:2)+'" stroke-linejoin="round" filter="url(#gl_tots§)" opacity=".9"/>';
      }
      [[30,96,150],[60,452,240]].forEach(([x1,y,x2])=>g+='<path d="M '+x1+' '+y+' L '+x2+' '+y+'" stroke="#38e1ff" stroke-width="1.4" opacity=".75"/>');
    }
    return fbArtCache[type]='<svg class="futArtSvg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><defs>'+d+'</defs>'+g+'</svg>';
  }
  try{ document.documentElement.style.setProperty('--futMask', 'url('+FB_CARD_IMG.gold+')'); }catch(e){}
  function fbFace(c1,c2){
    return '<svg viewBox="0 0 100 100" class="futFace" aria-hidden="true"><defs><linearGradient id="fg'+c1.slice(1)+'" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>'+
      '<path d="M8 100 C10 76 26 66 50 66 C74 66 90 76 92 100 Z" fill="'+c1+'" stroke="'+c2+'" stroke-width="2"/>'+
      '<path d="M40 66 L50 78 L60 66" fill="none" stroke="'+c2+'" stroke-width="3"/>'+
      '<rect x="42" y="52" width="16" height="16" rx="6" fill="#d9a77a"/>'+
      '<ellipse cx="50" cy="38" rx="17" ry="20" fill="#e0b086"/>'+
      '<path d="M32 36 C32 18 44 13 52 14 C64 15 70 24 68 37 C64 28 58 25 50 25 C42 25 36 29 32 36 Z" fill="#2a1d14"/>'+
      '<rect x="0" y="0" width="100" height="100" fill="url(#fg'+c1.slice(1)+')"/></svg>';
  }
  function fbCard(o){
    // o: {type, ovr, pos, name, stats, nation, team, small}
    const base = o.type==='bronze'||o.type==='silver'||o.type==='gold' ? o.type : (o.type==='ballon'||o.type==='champ'?'gold':'gold');
    const team=o.team, N=o.nation;
    const spec=FB_CARD_TYPES[o.type];
    const art=FB_ART_TYPES[o.type];
    return '<div class="fut fut-'+o.type+(o.small?' small':'')+(art?' fut-art':'')+'">'+(art?'<div class="futRim"></div><div class="futArt">'+fbArt(o.type).replace(/§/g,'_'+(++fbArtN))+'</div>':'<img src="'+FB_CARD_IMG[base]+'" alt="">')+
      '<div class="futOvr">'+o.ovr+'</div><div class="futPos">'+o.pos+'</div>'+
      '<div class="futNat">'+(N?N.flag:'🏳️')+'</div><div class="futClub">'+(team?fbLogo(team,'mini'):'')+'</div>'+
      fbFace(team?team.c1:'#2a3c74', team?team.c2:'#ffffff')+
      '<div class="futName">'+fbEsc(o.name||'')+'</div>'+
      '<div class="futStats">'+FB_STATS.map(([k,l])=>'<div><b>'+o.stats[k]+'</b>'+l+'</div>').join('')+'</div>'+
      (spec?'<div class="futTag">'+spec.label+'</div>':'')+'</div>';
  }
  function fbBaseType(ovr){ return ovr>=75?'gold':ovr>=65?'silver':'bronze'; }
  function fbMyCard(small){ const o=fbMyOvr(); return fbCard({type:fbBaseType(o), ovr:o, pos:fb.pos, name:fb.name, stats:fb.stats, nation:fbNation(), team:fbMyTeam(), small}); }

  // ---- Ansichten ----
  const FB_VIEWS=['fbIntro','fbShoot','fbTryoutEnd','fbHub','fbMatch','fbPost'];
  function fbShowView(v){ FB_VIEWS.forEach(x=>el(x).classList.toggle('hidden', x!==v)); el('fbBody').scrollTop=0; fbHeader(); }
  function fbHeader(){
    if(fbMode==='trainer') return;
    const t=fbMyTeam();
    el('fbHdrInfo').textContent = t ? FB_LEAGUES[fb.league].flag+' Saison '+fb.season+' · ST '+Math.min(fbRounds(fb.league),fbMyRound()+1)+'/'+fbRounds(fb.league) : '';
  }
  function fbOpen(){
    document.querySelectorAll('#fbModeSeg button').forEach(b=>b.classList.toggle('on', b.dataset.mode===fbMode));
    const h2=document.querySelector('#screen-fussball .appHeader h2'); if(h2) h2.textContent = fbMode==='trainer' ? '📋 Trainer' : '⚽ Fußballer';
    if(fbMode==='trainer'){ trOpen(); return; }
    el('trRoot').classList.add('hidden');
    if(fbM && !fbM.done){ fbShowView(fbM.wait?'fbShoot':'fbMatch'); return; }
    if(fbM && fbM.awaitSO){ fbShowView('fbShoot'); return; }
    if(fb.stage==='career'){ fbShowView('fbHub'); fbHubTab(fbTabNow||'home'); return; }
    fbShowView('fbIntro'); fbRenderIntro();
  }
  function fbLeave(){
    try{ trLeave(); }catch(e){}
    if(DU.run){ try{ duAbortRun(); }catch(e){} }
    if(fbShot && fbTry && !fbM){ cancelAnimationFrame(fbShot.raf); fbShot=null; fbTry=null; fb.tryoutAt=Date.now(); }
    if(fbM && fbM.awaitSO){ if(fbShot){ cancelAnimationFrame(fbShot.raf); fbShot=null; } fbM.awaitSO=false; fbM.so=Math.random()<0.5; fbM.done=false; fbFinishMatch(false, true); return; }
    if(fbM && !fbM.done){ if(fbShot){ cancelAnimationFrame(fbShot.raf); fbShot=null; } fbM.wait=false; fbFinishMatch(true); }
  }
  document.querySelectorAll('#fbModeSeg button').forEach(b=>b.addEventListener('click', ()=>fbModeSet(b.dataset.mode)));
  el('fbBackBtn').addEventListener('click', ()=>{ openApp('home'); if(isAppUnlocked('karriere')) openApp('karriere'); });

  // ---- Probetraining ----
  let fbTry=null;
  function fbRenderIntro(){
    el('fbNameInput').value=fb.name||'';
    document.querySelectorAll('#fbPosSeg button').forEach(b=>b.classList.toggle('active', b.dataset.pos===(fb.pos||'ST')));
    const sel=el('fbNationSel'); if(!sel.options.length) sel.innerHTML=FB_NATIONS.map(n=>'<option value="'+n.sh+'">'+n.flag+' '+n.n+'</option>').join('');
    sel.value=fb.nation||'GER';
    const left=(fb.tryoutAt||0)+FB_TRY_CD-Date.now();
    el('fbTryoutBtn').disabled = left>0;
    el('fbTryoutNote').textContent = left>0 ? '⏳ Nächstes Probetraining in '+Math.ceil(left/60000)+' Min. – die Scouts müssen erst wiederkommen.' : '';
  }
  document.querySelectorAll('#fbPosSeg button').forEach(b=>b.addEventListener('click', ()=>{ fb.pos=b.dataset.pos; fbRenderIntro(); }));
  el('fbNationSel').addEventListener('change', ()=>{ fb.nation=el('fbNationSel').value; });
  function fbTryDots(){
    const d=fbTry; let h='';
    for(let i=0;i<FB_TRY.pen;i++){ const r=d.pen[i]; h+='<i class="'+(r===true?'goal':r===false?'miss':(i===d.pen.length&&d.stage==='pen'?'cur':''))+'">'+(r===true?'✓':r===false?'✕':'')+'</i>'; }
    h+='<i class="sep"></i>';
    for(let i=0;i<FB_TRY.fk;i++){ const r=d.fk[i]; h+='<i class="'+(r===true?'goal':r===false?'miss':(i===d.fk.length&&d.stage==='fk'?'cur':''))+'">'+(r===true?'✓':r===false?'✕':'')+'</i>'; }
    return h;
  }
  function fbTryNext(){
    const d=fbTry;
    if(d.stage==='pen' && d.pen.length>=FB_TRY.pen) d.stage='fk';
    if(d.stage==='fk' && d.fk.length>=FB_TRY.fk){ fbTryEnd(); return; }
    const pg=d.pen.filter(Boolean).length, fg=d.fk.filter(Boolean).length;
    const sub = d.stage==='pen' ? 'Elfmeter '+(d.pen.length+1)+'/'+FB_TRY.pen+' · Tore '+pg+' (nötig '+FB_TRY.needPen+')' : 'Freistoß '+(d.fk.length+1)+'/'+FB_TRY.fk+' · Tore '+fg+' (nötig '+FB_TRY.needFk+')';
    fbOpenShot({type:d.stage, keeper:74, sho:58, oppColor:'#3a4a7a', title:'Probetraining', sub, dots:fbTryDots(),
      onDone:(goal)=>{ if(!fbTry) return; (d.stage==='pen'?d.pen:d.fk).push(goal); fbTryNext(); }});
  }
  el('fbTryoutBtn').addEventListener('click', ()=>{
    const nm=(el('fbNameInput').value||'').trim().slice(0,18);
    if(!nm){ el('fbTryoutNote').textContent='Bitte gib zuerst deinen Spielernamen ein.'; sfxError(); return; }
    fb.name=nm; fb.nation=el('fbNationSel').value||'GER'; fbTry={stage:'pen', pen:[], fk:[]}; fbShowView('fbShoot'); requestAnimationFrame(fbTryNext);
  });
  function fbTryEnd(){
    const d=fbTry, pg=d.pen.filter(Boolean).length, fg=d.fk.filter(Boolean).length, pass=pg>=FB_TRY.needPen && fg>=FB_TRY.needFk;
    fbTry=null; fbShowView('fbTryoutEnd');
    el('fbTryoutTitle').innerHTML = pass ? '🎉 Bestanden!' : '❌ Nicht bestanden';
    el('fbTryoutStats').innerHTML='<div><b>'+pg+'/'+FB_TRY.pen+'</b>Elfmeter</div><div><b>'+fg+'/'+FB_TRY.fk+'</b>Freistöße</div><div><b>'+(pass?'✅':'⛔')+'</b>'+(pass?'Scouts überzeugt':'zu wenig Tore')+'</div>';
    const off=el('fbOffers'); off.innerHTML='';
    if(!pass){ fb.tryoutAt=Date.now(); off.innerHTML='<div class="fbNote" style="color:#8ea3d9">Die Scouts wollen mindestens '+FB_TRY.needPen+' Elfmeter- und '+FB_TRY.needFk+' Freistoß-Tore sehen. In 5 Minuten kannst du es erneut versuchen.</div>'; return; }
    const base=50+(pg-FB_TRY.needPen)*2+(fg-FB_TRY.needFk)*2.5, rnd=()=>Math.round(base+(Math.random()-0.5)*6);
    const st={pac:rnd(), sho:rnd(), pas:rnd(), dri:rnd(), def:Math.round(base-14+Math.random()*6), phy:rnd()};
    if(fb.pos==='ST'){ st.sho+=4; st.phy+=2; } else if(fb.pos==='ZOM'){ st.pas+=4; st.dri+=2; } else { st.pac+=4; st.dri+=2; }
    fb.pendingStats=st;
    off.innerHTML='<div class="fbCardRow">'+fbCard({type:fbBaseType(fbOvr(st,fb.pos)), ovr:fbOvr(st,fb.pos), pos:fb.pos, name:fb.name, stats:st, nation:fbNation(), team:null})+'</div><div class="fbPanelHead" style="margin:10px 0 8px">VERTRAGSANGEBOTE</div>';
    const cand=[];
    FB_LEAGUE_ORDER.forEach(lk=>{ const ts=FB_LEAGUES[lk].teams.map((t,i)=>({lk,i,t})).sort((p,q)=>p.t.r-q.t.r).slice(0,4).sort(()=>Math.random()-0.5).slice(0,1); cand.push(...ts); });
    cand.forEach(c=>{
      const sal=fbSalary(c.lk, c.i, fbOvr(st, fb.pos));
      const row=document.createElement('div'); row.className='fbOffer';
      row.innerHTML=fbLogo(c.t)+'<div class="fbOfInfo"><b>'+fbEsc(c.t.n)+'</b>'+FB_LEAGUES[c.lk].flag+' '+FB_LEAGUES[c.lk].name+' · '+fmtMoney(sal)+' € pro Spiel</div>';
      const b=document.createElement('button'); b.textContent='Unterschreiben';
      b.addEventListener('click', ()=>fbSign(c.lk, c.i, true));
      row.appendChild(b); off.appendChild(row);
    });
  }
  el('fbTryoutBack').addEventListener('click', ()=>{ fbOpen(); });
  function fbSign(lk, idx, first){
    const t=fbTeam(lk, idx);
    if(first){ fb.stats=fb.pendingStats; delete fb.pendingStats; fb.stage='career'; fb.season=1; fb.fitness=100; fb.fitAt=gNow(); fb.league=lk; fb.team=idx; fb.prevTables=null; fbNewSeason(); }
    else {
      if(!fbWindow()){ showToast('🔒 Wechsel nur in der Sommer- oder Winterpause'); sfxError(); return; }
      const wkey=fb.season+':'+fbWindow();
      if(fb.moveKey===wkey){ showToast('🔒 Nur ein Wechsel pro Transferfenster'); sfxError(); return; }
      fb.moveKey=wkey;
      const prevRound=fbMyRound(), bonus=fbSalary(lk, idx)*4;
      fb.league=lk; fb.team=idx;
      if(prevRound>=2) fbSetupEuro(true); else fbSetupEuro(false);
      if(prevRound>=2 && fb.cup && !fb.cup.won){ fb.cup={si:0, out:true, won:false, log:['Pokal: mit dem neuen Verein nicht mehr spielberechtigt']}; }
      fb.sup=null;
      fbPay(bonus, 'Handgeld '+t.n);
    }
    sfxWin(); showToast('✍️ Vertrag bei '+t.n+' unterschrieben!');
    fbTabNow='home'; fbShowView('fbHub'); fbHubTab('home');
  }

  // ---- Hub ----
  let fbTabNow='home', fbTableLeague=null, fbEndAsk=false;
  const FB_TABS=['home','cal','table','player','train','transfer','duel','nation','awards'];
  function fbHubTab(tab){
    fbTabNow=tab;
    document.querySelectorAll('#fbTabs button').forEach(b=>b.classList.toggle('active', b.dataset.ft===tab));
    FB_TABS.forEach(t=>el('fbTab'+t.charAt(0).toUpperCase()+t.slice(1)).classList.toggle('hidden', t!==tab));
    ({home:fbRenderHome, cal:fbRenderCal, table:fbRenderTable, player:fbRenderPlayer, train:fbRenderTrain, transfer:fbRenderTransfer, duel:duRender, nation:fbRenderNation, awards:fbRenderAwards})[tab]();
    fbHeader();
  }
  document.querySelectorAll('#fbTabs button').forEach(b=>b.addEventListener('click', ()=>{ fbHubTab(b.dataset.ft); sfxOpen(); }));
  function fbRenderHome(){
    const t=fbMyTeam(), fit=Math.round(fbFitness()), ev=fbNextEvent(), tbl=fbSorted(fb.league), pos=tbl.findIndex(r=>r.i===fb.team)+1, win=fbWindow();
    let h='<div class="fbHomeTop"><div class="fbCardCol">'+fbMyCard(true)+'</div><div class="fbClubBox">'+
      '<div class="fbPanel"><div class="fbPanelHead">VEREIN</div><div class="fbClubLine">'+fbLogo(t)+'<div><b>'+fbEsc(t.n)+'</b><br>'+FB_LEAGUES[fb.league].flag+' '+FB_LEAGUES[fb.league].name+' · Platz '+pos+'</div></div></div>'+
      '<div class="fbPanel"><div class="fbPanelHead">VERTRAG</div><div style="font-size:12px;"><b>'+fmtMoney(fbMySalary())+' €</b> pro Spiel<br><span style="color:#8ea3d9">+25 % pro Tor · +30 % bei Sieg</span></div></div>'+
      '<div class="fbPanel"><div class="fbPanelHead">FITNESS · '+fit+'%</div><div class="fbFitness"><div style="width:'+fit+'%; background-position:'+(100-fit)+'% 0"></div></div></div>'+
      (fb.cup?'<div class="fbPanel"><div class="fbPanelHead">POKAL</div><div style="font-size:11.5px"><b>🏆 '+fbEsc(fbMeta(fb.league).cup)+'</b><br><span style="color:#8ea3d9">'+(fb.cup.won?'🏆 Sieger!':fb.cup.out?'ausgeschieden':'nächste Runde: '+FB_CUP_STAGES[fb.cup.si].label)+'</span></div></div>':'')+
      (fb.eu?'<div class="fbPanel"><div class="fbPanelHead">'+(FB_EU[fb.eu.comp].region?'KONTINENT':'EUROPA')+'</div><div style="font-size:11.5px"><b>'+FB_EU[fb.eu.comp].icon+' '+FB_EU[fb.eu.comp].name+'</b><br><span style="color:#8ea3d9">'+(fb.eu.won?'🏆 Sieger!':fb.eu.out?'ausgeschieden':(fb.eu.si<6?'Ligaphase · '+fb.eu.pts+' Pkt':FB_EU_STAGES[fb.eu.si].label))+'</span></div></div>':'')+
      '</div></div>';
    if(win) h+='<div class="fbWindow">🔁 '+win+' – das Transferfenster ist offen!</div>';
    { const T=fb.trait?FB_TRAITS[fb.trait]:null, ks=Object.keys(fb.skills||{}).filter(k=>fb.skills[k]>0&&FB_SKILLS[k]);
      h+='<button class="fbTypeBar" id="fbTypeBar"><span class="fbTypeTr">'+(T?T.icon+' '+T.name:'🧬 Charakter wählen')+'</span><span class="fbTypePs">'+(ks.length?ks.map(k=>'<i class="'+(fb.skills[k]===2?'plus':'')+'" title="'+FB_SKILLS[k].name+'">'+FB_SKILLS[k].icon+'</i>').join(''):'<small>noch keine Spielstile</small>')+'</span>'+((fb.sp||0)>0?'<b class="fbSpBadge">⭐ '+fb.sp+'</b>':'')+'</button>'; }
    if(ev){
      h+='<div class="fbNext '+ev.kind+(ev.comp?' '+ev.comp:'')+(ev.derby?' derby':'')+'"><div class="fbNextLabel">NÄCHSTES SPIEL · '+fbEsc(ev.title).toUpperCase()+'</div><div class="fbNextTeams">'+
        '<div class="fbNextTeam">'+fbLogo(ev.h,'big')+'<span>'+fbEsc(ev.h.n)+'</span></div><div class="fbNextVs">VS</div><div class="fbNextTeam">'+fbLogo(ev.a,'big')+'<span>'+fbEsc(ev.a.n)+'</span></div></div>'+
        '<button class="fbBtn primary" id="fbPlayBtn"'+(fit<fbMatchCost()?' disabled':'')+'>'+(fit<fbMatchCost()?'Erholung läuft … ('+fbMatchCost()+'% Fitness nötig)':'▶ Zum Spiel')+'</button></div>';
    }
    if(fb.nt.lastSkip && fbNation()){ h+='<div class="fbNote" style="color:#8ea3d9; margin-bottom:8px">'+fbNation().flag+' Für das letzte Länderspiel wurdest du nicht nominiert (OVR '+fbNation().req+' und Form 6,2 nötig).</div>'; }
    h+='<div class="fbMini"><div><b>'+fb.sApps+'</b>Spiele</div><div><b>'+fb.sGoals+'</b>Tore</div><div><b>'+fbForm().toFixed(1).replace('.',',')+'</b>Form Ø</div><div><b>'+fmtMoney(fb.earned)+'</b>verdient €</div></div>';
    if(fb.history.length) h+='<div class="fbPanel" style="margin-bottom:10px"><div class="fbPanelHead">KARRIERE</div>'+fb.history.slice(0,5).map(x=>'<div style="font-size:11.5px; padding:3px 0;">Saison '+x.season+' · '+fbEsc(x.team)+' · Platz '+x.pos+' · '+x.goals+' Tore'+(x.ballon===1?" · 🥇 Ballon d'Or":'')+'</div>').join('')+'</div>';
    h+= fbEndAsk ? '<div class="fbPanel fbDanger"><b>Karriere wirklich beenden?</b><br><span>Dein Spieler, Verein und alle Titel werden gelöscht. Danach kannst du mit einem neuen Probetraining starten.</span><div style="display:flex; gap:8px; margin-top:8px"><button class="fbBtn small" id="fbEndNo">Abbrechen</button><button class="fbBtn small danger" id="fbEndYes">Ja, beenden</button></div></div>'
      : '<button class="fbBtn ghost" id="fbEndBtn">Karriere beenden</button>';
    el('fbTabHome').innerHTML=h;
    const pb=el('fbPlayBtn'); if(pb) pb.addEventListener('click', fbStartMatch);
    if(el('fbTypeBar')) el('fbTypeBar').addEventListener('click', ()=>{ fbHubTab('player'); sfxOpen(); });
    if(el('fbEndBtn')) el('fbEndBtn').addEventListener('click', ()=>{ fbEndAsk=true; fbRenderHome(); });
    if(el('fbEndNo')) el('fbEndNo').addEventListener('click', ()=>{ fbEndAsk=false; fbRenderHome(); });
    if(el('fbEndYes')) el('fbEndYes').addEventListener('click', ()=>{ fbEndAsk=false; const nm=fb.name, nat=fb.nation; fb=fbDefault(); fb.name=nm; fb.nation=nat; showToast('👋 Karriere beendet – Zeit für einen Neuanfang'); fbShowView('fbIntro'); fbRenderIntro(); });
  }
  function fbRenderCal(){
    const lk=fb.league, L=FB_LEAGUES[lk], R=fbRounds(lk); let h='';
    const euAt=fb.eu?FB_EU_STAGES.map((s,i)=>({i, r:Math.ceil(s.at*R)})) : [];
    for(let r=0;r<R;r++){
      euAt.filter(x=>x.r===r && (x.i<6 || x.i>=7 || (fb.eu.pts>=7 && fb.eu.pts<10))).forEach(x=>{
        const st=FB_EU_STAGES[x.i], past=fb.eu.si>x.i||fb.eu.out&&fb.eu.si<=x.i;
        h+='<div class="fbCalRow eu"><span class="md">'+FB_EU[fb.eu.comp].short+'</span><span class="ha">🌍</span><span class="opp">'+st.label+'</span><span class="fbRes'+(fb.eu.si===x.i&&!fb.eu.out?' nextEu':'')+'">'+(fb.eu.won&&x.i===10?'🏆':past?'✓':'–')+'</span></div>';
      });
      if(r===0 && fb.sup) h+='<div class="fbCalRow cup"><span class="md">SUP</span><span class="ha">🛡️</span>'+fbLogo(fbTeam(lk,fb.sup.opp),'mini')+'<span class="opp">'+fbEsc(fbMeta(lk).sup)+'</span><span class="fbRes">'+(fb.sup.done?'✓':'–')+'</span></div>';
      if(fb.cup) FB_CUP_STAGES.forEach((st,i)=>{ if(Math.ceil(st.at*R)!==r) return; const past=fb.cup.si>i || (fb.cup.out && fb.cup.si<=i);
        h+='<div class="fbCalRow cup"><span class="md">POKAL</span><span class="ha">🏆</span><span class="opp">'+fbEsc(fbMeta(lk).cup)+' · '+st.label+'</span><span class="fbRes">'+(fb.cup.won&&i===FB_CUP_STAGES.length-1?'🏆':fb.cup.out&&fb.cup.si===i?'✕':past?'✓':'–')+'</span></div>'; });
      FB_NT_SLOTS.forEach((sl,i)=>{ if(Math.ceil(sl*R)===r && fbNation()) h+='<div class="fbCalRow nt"><span class="md">LS</span><span class="ha">'+fbNation().flag+'</span><span class="opp">Länderspielpause</span><span class="fbRes">'+(fb.nt.done.includes(i)?'✓':'–')+'</span></div>'; });
      if(r===Math.floor(R/2)) h+='<div class="fbCalRow win"><span class="md">❄️</span><span class="opp">Winterpause · Transferfenster</span></div>';
      const pr=fbRoundPairs(lk,r).find(([a,b])=>a===fb.team||b===fb.team), home=pr[0]===fb.team, opp=L.teams[home?pr[1]:pr[0]];
      const res=(fb.leagues[lk].results[r]||[]).find(x=>x[0]===fb.team||x[1]===fb.team);
      let rh='<span class="fbRes">–</span>';
      if(res){ const my=home?res[2]:res[3], th=home?res[3]:res[2]; rh='<span class="fbRes '+(my>th?'w':my<th?'l':'d')+'">'+res[2]+':'+res[3]+'</span>'; }
      const dz=fbDerby(fbMyTeam().id, opp.id);
      h+='<div class="fbCalRow'+(r===fbMyRound()?' next':'')+(dz?' derby':'')+'"><span class="md">ST '+(r+1)+'</span><span class="ha">'+(home?'H':'A')+'</span>'+fbLogo(opp,'mini')+'<span class="opp">'+fbEsc(opp.n)+(dz?' <em>🔥 '+fbEsc(dz)+'</em>':'')+'</span>'+rh+'</div>';
    }
    el('fbTabCal').innerHTML='<div class="fbPanelHead" style="margin-bottom:8px">SAISON '+fb.season+' · '+L.flag+' '+L.name.toUpperCase()+'</div>'+h;
  }
  function fbRenderTable(){
    const lk=fbTableLeague||fb.league, L=FB_LEAGUES[lk], tbl=fbSorted(lk), n=tbl.length;
    let h='<div class="fbLeagueSeg">'+FB_LEAGUE_ORDER.map(k=>'<button data-tl="'+k+'" class="'+(k===lk?'active':'')+'">'+FB_LEAGUES[k].flag+' '+FB_LEAGUES[k].short+'</button>').join('')+'</div>';
    const M=fbMeta(lk), qc={cl:'cl',el:'el',ecl:'ecl',acl:'cl',ccc:'cl'};
    const zone=i=>{ for(const [c,u] of M.q) if(i<u) return qc[c]; return (M.releg && i>=n-M.releg) ? 'ab' : ''; };
    h+='<table class="fbTable"><tr><th>#</th><th style="text-align:left">Verein</th><th>Sp</th><th>S</th><th>U</th><th>N</th><th>Tore</th><th>Pkt</th></tr>';
    tbl.forEach((r,i)=>{ const t=L.teams[r.i], cls=(lk===fb.league&&r.i===fb.team?'me ':'')+zone(i);
      h+='<tr class="'+cls+'"><td>'+(i+1)+'</td><td class="team">'+fbLogo(t,'mini')+t.sh+'</td><td>'+r.p+'</td><td>'+r.w+'</td><td>'+r.d+'</td><td>'+r.l+'</td><td>'+r.gf+':'+r.ga+'</td><td class="pts">'+r.pts+'</td></tr>'; });
    h+='</table><div class="fbLegend">'+M.q.map(([c])=>'<span class="l '+qc[c]+'"></span>'+FB_EU[c].name).join(' ')+(M.releg?' <span class="l ab"></span>Abstieg':' · kein Abstieg')+'</div>';
    el('fbTabTable').innerHTML=h;
    el('fbTabTable').querySelectorAll('[data-tl]').forEach(b=>b.addEventListener('click', ()=>{ fbTableLeague=b.dataset.tl; fbRenderTable(); }));
  }
  function fbRenderPlayer(){
    const T=fb.trait?FB_TRAITS[fb.trait]:null, canTrait=!fb.trait || fbWindow()==='Sommerpause';
    let h='<div class="fbSpHead"><div><b>⭐ '+(fb.sp||0)+'</b><span>Skillpunkte</span></div><p>Skillpunkte gibt es für jedes 20. Spiel, jede 3. TOTW, Spieler des Monats, Titel, Saisonende, TOTS (+2) und TOTY (+3).</p></div>';
    h+='<div class="fbPanelHead" style="margin:12px 0 8px">CHARAKTER'+(T?' · '+T.icon+' '+T.name.toUpperCase():'')+'</div>';
    if(T && !canTrait) h+='<div class="fbNote" style="color:#8ea3d9;margin:-2px 0 8px">Den Charakter kannst du in der Sommerpause ändern.</div>';
    h+='<div class="fbTraitGrid">'+Object.entries(FB_TRAITS).map(([k,t])=>'<button class="fbTrait'+(fb.trait===k?' on':'')+'" data-trait="'+k+'"'+(!canTrait&&fb.trait!==k?' disabled':'')+'><span class="ti">'+t.icon+'</span><b>'+t.name+'</b><small class="pro">＋ '+t.pro+'</small><small class="con">－ '+t.con+'</small></button>').join('')+'</div>';
    h+='<div class="fbPanelHead" style="margin:14px 0 8px">SPIELSTILE</div><div class="fbNote" style="color:#8ea3d9;margin:0 0 8px">Normal: 1 Skillpunkt (Wert ab 60) · <b style="color:#ffd76a">Plus+</b>: 2 weitere Skillpunkte (Wert ab 80). Alle Spielstile wirken in deinen Spielen.</div>';
    FB_SKILL_CATS.forEach(([cat,label])=>{
      h+='<div class="fbSkCat">'+label+'</div>';
      Object.entries(FB_SKILLS).filter(([k,x])=>x.cat===cat).forEach(([k,x])=>{
        const lv=fbSk(k), sv=fb.stats[x.stat], sl=FB_STATS.find(q=>q[0]===x.stat)[1];
        let btn;
        if(lv===0) btn='<button data-sk="'+k+'"'+(sv<60||(fb.sp||0)<1?' disabled':'')+'>'+(sv<60?sl+' 60 nötig':'Lernen · 1 ⭐')+'</button>';
        else if(lv===1) btn='<button class="gold" data-sk="'+k+'"'+(sv<80||(fb.sp||0)<2?' disabled':'')+'>'+(sv<80?sl+' 80 für Plus':'Plus+ · 2 ⭐')+'</button>';
        else btn='<span class="fbSkMax">PLUS+</span>';
        h+='<div class="fbSkill lv'+lv+'"><div class="ps"><span>'+x.icon+'</span>'+(lv===2?'<i>+</i>':'')+'</div><div class="inf"><b>'+x.name+(lv===2?'+':'')+'</b><em>'+x.de+' · '+sl+' '+sv+'</em><small>'+(lv===2?x.d[1]:x.d[0])+(lv===1?' → Plus: '+x.d[1]:'')+'</small></div>'+btn+'</div>';
      });
    });
    el('fbTabPlayer').innerHTML=h;
    el('fbTabPlayer').querySelectorAll('[data-trait]').forEach(b=>b.addEventListener('click', ()=>{
      const k=b.dataset.trait; if(fb.trait===k) return;
      if(fb.trait && fbWindow()!=='Sommerpause'){ showToast('🔒 Charakter nur in der Sommerpause änderbar'); sfxError(); return; }
      fb.trait=k; sfxWin(); showToast(FB_TRAITS[k].icon+' Du bist jetzt: '+FB_TRAITS[k].name); fbRenderPlayer();
    }));
    el('fbTabPlayer').querySelectorAll('[data-sk]').forEach(b=>b.addEventListener('click', ()=>{
      const k=b.dataset.sk, x=FB_SKILLS[k], lv=fbSk(k), cost=lv===0?1:2, need=lv===0?60:80;
      if(lv>=2 || (fb.sp||0)<cost || fb.stats[x.stat]<need){ sfxError(); return; }
      fb.sp-=cost; fb.skills=Object.assign({}, fb.skills, {[k]:lv+1});
      sfxWin(); showToast(x.icon+' '+x.name+(lv===1?'+':'')+' gelernt!'); fbRenderPlayer();
    }));
  }
  function fbRenderTrain(){
    const fit=Math.round(fbFitness());
    let h='<div class="fbPanel" style="margin-bottom:10px"><div class="fbPanelHead">FITNESS · '+fit+'%</div><div class="fbFitness"><div style="width:'+fit+'%; background-position:'+(100-fit)+'% 0"></div></div>'+
      '<div style="font-size:10.5px; color:#8ea3d9; margin-top:6px;">Fitness erholt sich von selbst (+1 % alle 7 Sek.). Training kostet '+fbTrainCost()+' %, ein Spiel '+FB_MATCH_FIT+' %. Fortschritt gibt es nur durch Fleiß – kaufen kann man ihn nicht.</div></div>';
    h+='<div class="fbPanelHead" style="margin:4px 0 8px">TRAINING · OVR '+fbMyOvr()+'</div>';
    FB_DRILLS.forEach(d=>{
      const v=fb.stats[d.key];
      h+='<div class="fbDrill"><div class="ico">'+d.icon+'</div><div class="inf"><b>'+d.name+'</b>'+d.desc+
        '<div class="fbStatBar"><span>'+FB_STATS.find(s=>s[0]===d.key)[1]+'</span><div class="bar"><div style="width:'+v+'%"></div></div><b>'+v+'</b></div></div>'+
        '<button data-tr="'+d.key+'"'+(fit<fbTrainCost()||v>=99?' disabled':'')+'>Trainieren</button></div>';
    });
    el('fbTabTrain').innerHTML=h;
    el('fbTabTrain').querySelectorAll('[data-tr]').forEach(b=>b.addEventListener('click', ()=>fbTrain(b.dataset.tr)));
  }
  function fbTrainCost(){ return FB_TRAIN_FIT-(fbTr('disc')?2:0); }
  function fbTrain(key){
    const v=fb.stats[key]; if(v>=99) return;
    const cost=fbTrainCost();
    if(fbFitness()<cost){ sfxError(); return; }
    fb.fitness-=cost;
    let gain=0; let p=fbClamp((100-v)/45, 0.05, 1);
    if(fbTr('disc')) p*=1.2;
    if(key==='pac'||key==='dri') p*=1+fbSkv('quickstep',0.25,0.45);
    p=Math.min(1,p);
    if(Math.random()<p) gain = v<65 && Math.random()<0.4 ? 2 : 1;
    const before=fbMyOvr(); fb.stats[key]=Math.min(99, v+gain); const after=fbMyOvr();
    showToast(gain ? '💪 '+FB_DRILLS.find(d=>d.key===key).name+': +'+gain+(after>before?' · OVR '+after+'!':'') : '😓 Kein Fortschritt diesmal – dranbleiben!');
    if(gain) sfxWin(); else sfxError();
    fbRenderTrain();
  }
  function fbRenderTransfer(){
    const ovr=fbMyOvr(), form=fbForm(), cur=fbMyTeam(), win=fbWindow();
    let h='<div class="fbPanel" style="margin-bottom:10px"><div class="fbPanelHead">WECHSEL ANFORDERN</div><div style="font-size:11.5px; line-height:1.5;">Dein OVR <b>'+ovr+'</b> · Form <b>'+form.toFixed(1).replace('.',',')+'</b>'+
      (win?'<br><span style="color:#2bffa0">🔁 '+win+': Transferfenster offen</span>':'<br><span style="color:#ffb020">🔒 Fenster geschlossen · '+fbWindowInfo()+'</span>')+
      '<br><span style="color:#8ea3d9">Große Klubs wollen ein hohes OVR und eine Form von mindestens 6,8. Beim Wechsel gibt es 4 Spielgehälter Handgeld – nur ein Wechsel pro Transferfenster.</span>'+(win && fb.moveKey===fb.season+':'+win?'<br><span style="color:#ffb020">✔ In diesem Fenster bist du schon gewechselt.</span>':'')+'</div></div>';
    const list=[];
    FB_LEAGUE_ORDER.forEach(lk=>FB_LEAGUES[lk].teams.forEach((t,i)=>{ if(lk===fb.league && i===fb.team) return; list.push({lk,i,t}); }));
    list.sort((a,b)=>b.t.r-a.t.r);
    list.forEach(c=>{
      const need=c.t.r-2, bigJump=c.t.r>cur.r+6, ok=ovr>=need && (!bigJump || form>=6.8) && !!win && fb.moveKey!==fb.season+':'+win, sal=fbSalary(c.lk,c.i);
      h+='<div class="fbOffer">'+fbLogo(c.t)+'<div class="fbOfInfo"><b>'+fbEsc(c.t.n)+'</b>'+FB_LEAGUES[c.lk].flag+' '+fmtMoney(sal)+' € pro Spiel · Stärke '+c.t.r+
        (ovr<need?'<br><span style="color:#ff9a9a">braucht OVR '+need+'</span>':bigJump&&form<6.8?'<br><span style="color:#ffb020">braucht Form 6,8</span>':'')+'</div>'+
        '<button data-tf="'+c.lk+':'+c.i+'"'+(ok?'':' disabled')+'>Wechseln</button></div>';
    });
    el('fbTabTransfer').innerHTML=h;
    el('fbTabTransfer').querySelectorAll('[data-tf]').forEach(b=>b.addEventListener('click', ()=>{ const [lk,i]=b.dataset.tf.split(':'); fbSign(lk, +i, false); }));
  }
  function fbRenderNation(){
    const N=fbNation(), ovr=fbMyOvr();
    let h='<div class="fbPanel" style="margin-bottom:10px"><div class="fbPanelHead">NATIONALMANNSCHAFT</div>';
    if(N) h+='<div class="fbClubLine"><span class="fbFlag big">'+N.flag+'</span><div><b>'+N.n+'</b><br><span style="color:#8ea3d9">'+(ovr>=N.req?'✅ Nominierbar (Form ab 6,2)':'Nominierung ab OVR '+N.req+' · du: '+ovr)+'</span><br>'+fb.nt.caps+' Länderspiele · '+fb.nt.goals+' Tore</div></div>';
    h+='<div style="font-size:10.5px; color:#8ea3d9; margin-top:6px">Pro Saison gibt es 3 Länderspielpausen. Länderspiele bringen Prämien und Punkte für den Ballon d\'Or.'+(fb.nt.caps>0?' Nach deinem ersten Länderspiel kannst du die Nation nicht mehr wechseln.':'')+'</div></div>';
    if(fb.nt.log && fb.nt.log.length) h+='<div class="fbPanel" style="margin-bottom:10px"><div class="fbPanelHead">LETZTE LÄNDERSPIELE</div>'+fb.nt.log.map(x=>'<div style="font-size:11.5px; padding:2px 0">Saison '+x.season+' · gegen '+fbEsc(x.opp)+' · '+x.score+(x.goals?' · ⚽×'+x.goals:'')+'</div>').join('')+'</div>';
    h+='<div class="fbPanelHead" style="margin:4px 0 8px">NATION WÄHLEN</div>';
    FB_NATIONS.forEach(n=>{
      const cur=N&&N.sh===n.sh, locked=fb.nt.caps>0 && !cur;
      h+='<div class="fbOffer"><span class="fbFlag">'+n.flag+'</span><div class="fbOfInfo"><b>'+n.n+'</b>Stärke '+n.r+' · Nominierung ab OVR '+n.req+'</div><button data-nat="'+n.sh+'"'+(cur||locked?' disabled':'')+'>'+(cur?'Gewählt':'Wählen')+'</button></div>';
    });
    el('fbTabNation').innerHTML=h;
    el('fbTabNation').querySelectorAll('[data-nat]').forEach(b=>b.addEventListener('click', ()=>{ fb.nation=b.dataset.nat; fb.nt.opp=null; sfxOpen(); fbRenderNation(); }));
  }
  function fbRenderAwards(){
    const A=fb.awards;
    const items=[['🏆','Meisterschaften',A.league],['🏅','Pokalsiege',A.cup],['🛡️','Supercups',A.sup],['⭐','Champions League',A.cl],['🥈','Europa League',A.el],['🥉','Conference League',A.ecl],['🌏','AFC Champions L.',A.acl],['🌎','CONCACAF Cup',A.ccc],["🥇","Ballon d'Or",A.ballon],['🌍','WM/EM-Titel',A.tour||0],['💠','TOTY',A.toty],['🔷','TOTS',A.tots],['⚫','TOTW',A.totw],['🟣','Spieler des Monats',A.potm],['👟','Torschützenkönig',A.tsk],['🔥','Derbysiege',A.derby],['🎖️','Spieler des Spiels',A.motm]];
    let h='<div class="fbTrophies">'+items.map(([i,l,v])=>'<div class="'+(v?'got':'')+'"><span>'+i+'</span><b>'+v+'</b><small>'+l+'</small></div>').join('')+'</div>';
    h+='<div class="fbPanelHead" style="margin:12px 0 8px">DEINE KARTEN</div><div class="fbCardGrid">'+fbMyCard(true);
    fb.cards.forEach(c=>{ const t=c.team?fbEuroPool().find(x=>x.id===c.team):null; h+='<div class="fbCardItem">'+fbCard({type:c.type, ovr:c.ovr, pos:fb.pos, name:fb.name, stats:c.stats, nation:fbNation(), team:t, small:true})+'<small>'+FB_CARD_TYPES[c.type].name+' · Saison '+c.season+'</small></div>'; });
    h+='</div>';
    if(!fb.cards.length) h+='<div class="fbNote" style="color:#8ea3d9">Spezialkarten bekommst du für starke Leistungen: Note 8,7+ (TOTW), starke Saison (TOTS: Ø 7,2 oder viele Tore), Weltklasse-Jahr (TOTY: Ballon d\'Or Top 3 oder Ø 7,7), Spieler des Monats, Titel und Pokalsiege.</div>';
    el('fbTabAwards').innerHTML=h;
  }
  el('fbPostBtn').addEventListener('click', ()=>{ fbTabNow='home'; fbShowView('fbHub'); fbHubTab('home'); });

