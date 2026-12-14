  // ===== Mini-Events: alle 90 Min. laufen 60 Min. lang mehrere Events gleichzeitig (Sets im Admin-Panel einstellbar) =====
  const MINI_DEF={on:true, every:90, dur:60, sets:[{n:'Set A',keys:['brazil','concert','fussfieber']},{n:'Set B',keys:['xmas','money','stocks']},{n:'Set C',keys:['crab','deadline','norebirth']}]};
  function miniCfg(){ let m=null; try{ m=ON&&ON.live&&ON.live.mini; }catch(e){}
    const c=Object.assign({}, MINI_DEF, (m&&typeof m==='object')?m:{});
    c.sets=(Array.isArray(c.sets)?c.sets:MINI_DEF.sets).map(s=>({n:String((s&&s.n)||'Set').slice(0,24), keys:((s&&s.keys)||[]).filter(k=>EV_ALL.some(e=>e.key===k))})).filter(s=>s.keys.length);
    c.every=Math.max(30,Math.min(720,+c.every||90)); c.dur=Math.max(5,Math.min(c.every,+c.dur||60)); return c; }
  function miniOn(){ return false; }
  function miniNow(now){ if(!miniOn()) return null; const c=miniCfg(), IV=c.every*60000, slot=Math.floor(now/IV), start=slot*IV; if(now-start>=c.dur*60000) return null;
    const n=c.sets.length; return {slot, start, end:start+c.dur*60000, set:c.sets[((slot%n)+n)%n]}; }
  const EV_TINT={brazil:'#1fd15a',concert:'#ff5ca8',crab:'#ff4d2e',xmas:'#ff3b3b',halloween:'#ff8a00',galaxy:'#9d4dff',chipi:'#ff7ac8',gatito:'#ff7ac8',oiia:'#ffb02e',russia:'#ff2d2d',espresso:'#ff4fa3',prime:'#ffd60a',vertiy:'#ffe14d',tjr:'#ff453a',stocks:'#30d158',money:'#30d158',fussfieber:'#32d74b',norebirth:'#64d2ff',deadline:'#ff9f0a'};
  function s3Tint(list){ try{ const b=document.body; let key=null; if(list && list.length){ const g=list.find(x=>x.ev.key==='galaxy'); key=(g||list[0]).ev.key; }
      const col=key?(EV_TINT[key]||'#ffd60a'):null; const cur=b.dataset.evt||''; if((col||'')===cur) return; b.dataset.evt=col||''; if(col){ b.style.setProperty('--evTint',col); b.classList.add('evTinted'); b.classList.toggle('evGalaxy', key==='galaxy'); } else { b.classList.remove('evTinted','evGalaxy'); } }catch(e){} }
  function evForSlot(slot){
    const r=evRot(); if(r){ if(!r.keys.length) return null; const n=r.keys.length; return EV_ALL.find(e=>e.key===r.keys[((slot%n)+n)%n])||null; }
    return evForSlotStd(slot);
  }
  function evForSlotStd(slot){
    const m=(a,n)=>((a%n)+n)%n;
    if(m(slot,2)===0) return EV_MUSIC[m(Math.floor(slot/2), EV_MUSIC.length)];
    return EV_OTHER[m(Math.floor((slot-1)/2), EV_OTHER.length)];
  }
  // Alle gerade laufenden Events: normales 30-Min-Event + Test-Event + beliebig viele Admin-Events gleichzeitig
  function evListAll(){
    const now=Date.now(), out=[];
    const IV=evIntv(), slot=Math.floor(now/IV), start=slot*IV, sev=evForSlot(slot);
    if(!miniOn() && sev && now-start < sev.dur*1000) out.push({ev:sev, end:start+sev.dur*1000, start, admin:false, id:'slot'+slot});
    { const mn=miniNow(now); if(mn) mn.set.keys.forEach(k=>{ const me=EV_ALL.find(x=>x.key===k); if(me) out.push({ev:me, end:mn.end, start:mn.start, admin:false, mini:true, id:'mini'+mn.slot+k}); }); }
    if(evForced){ if(now<evForced.end){ const fe=EV_ALL.find(e=>e.key===evForced.key); if(fe) out.push({ev:fe, end:evForced.end, start:evForced.end-fe.dur*1000, admin:false, id:'test'+evForced.end}); } else evForced=null; }
    evAdmin=evAdmin.filter(e=>e.end>now);
    evAdmin.forEach(e=>{ if(e.start && e.start>now) return; const ae=EV_ALL.find(x=>x.key===e.key); if(ae) out.push({ev:ae, end:e.end, start:e.start||now, admin:true, id:e.id}); });
    try{ const gw=gxWindow(); if(gw && !gw.admin) out.push({ev:GX_EV, end:gw.end, start:gw.start, admin:false, id:'gx'+gw.start}); }catch(_){}
    try{ (gxState.pev||[]).forEach(e=>{ if(e.start>now || e.end<=now) return; const pe=EV_ALL.find(x=>x.key===e.key); if(pe) out.push({ev:pe, end:e.end, start:e.start, admin:false, own:true, id:e.id}); }); }catch(_){}
    if(evAllOff()) return out.filter(c=>c.own);
    return out.filter(c=>c.own || !evSkip(c.id));
  }
  // "Haupt"-Event für Musik & Lichteffekte: ein Musik-Event hat Vorrang
  function evCurrent(){ const l=evListAll(); if(!l.length) return null; return l.find(x=>x.ev.song) || l[0]; }
  function evActive(key){ return evListAll().some(c=>c.ev.key===key || (key==='stocks' && !!c.ev.stk) || (!!c.ev.all && (key==='money'||key==='stocks'||key==='norebirth')) || (key==='money' && !!c.ev.mult)); }
  // Mehrere Geld-Events gleichzeitig: es zählt der höchste Multiplikator
  function evStockMult(){ let m=0, add=0; evListAll().forEach(c=>{ if(c.ev.add){ add+=c.ev.stk||0; return; } const x=c.ev.stk || ((c.ev.key==='stocks'||c.ev.all)?2:0); if(x>m) m=x; }); return add ? (m?m+add:add) : (m||2); }
  function evFitMult(){ let m=1; evListAll().forEach(c=>{ if(c.ev.fit>m) m=c.ev.fit; }); return m; }
  function evMoneyMult(){ let m=1, add=0; evListAll().forEach(c=>{ if(c.ev.add){ add+=c.ev.mult||0; return; } const x=c.ev.mult || ((c.ev.key==='money'||c.ev.all)?2:1); if(x>m) m=x; }); return add ? (m>1?m+add:add) : m; }
  function evUpcoming(n){
    const now=Date.now(), IV=evIntv(); let slot=Math.floor(now/IV)+1; const out=[];
    if(evRot() && !evRot().keys.length) return out;
    for(let i=0;i<n;i++,slot++){ const ev=evForSlot(slot); if(ev) out.push({ev, start:slot*IV}); }
    return out;
  }
  const evClock = t=>new Date(t).toLocaleTimeString('de-DE',{hour:'2-digit', minute:'2-digit'});
  const evMMSS = ms=>{ const sec=Math.max(0,Math.ceil(ms/1000)); return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'); };
  const EV_PARENT = {'asset-chart':'trading', 'business':'weg'};

  // ---- Licht-Effekte für Musik-Events (reagieren live auf die Musik) ----
  let fxKey=null;
  const laser=(l,c,d,r)=>'<div class="fxLaser" style="left:'+l+'%;background:'+c+';box-shadow:0 0 10px '+c+',0 0 26px '+c+';animation:fxLaserSweep '+d+'s ease-in-out infinite alternate'+(r?'-reverse':'')+';"></div>';
  const FX_HTML = {
    brazil: '<div class="fxWash"></div><div class="fxBeam b1"></div><div class="fxBeam b2"></div><div class="fxBeam b3"></div><div class="fxBeam b4"></div><div class="fxPulse"></div>'+
            '<div class="fxFloat"><span>🇧🇷</span><span>⚽</span><span>🎶</span><span>💚</span><span>💛</span><span>🇧🇷</span><span>🎵</span><span>💙</span></div>',
    concert:'<div class="fxWash"></div><div class="fxBeam c1"></div><div class="fxBeam c2"></div><div class="fxBeam c3"></div><div class="fxBeam c4"></div><div class="fxBeam c5"></div><div class="fxPulse"></div>'+
            '<div class="fxSparkles">'+'<i></i>'.repeat(18)+'</div>'+
            '<div class="fxFloat"><span>💖</span><span>✨</span><span>🎤</span><span>💜</span><span>🎶</span><span>💖</span><span>✨</span><span>💗</span></div>',
    crab:   '<div class="fxWash"></div><div class="fxLaser l1"></div><div class="fxLaser l2"></div><div class="fxLaser l3"></div><div class="fxLaser l4"></div>'+
            '<div class="fxPulse"></div>'+
            '<div class="fxCrabs"><div class="crabRow">'+'<span>🦀</span>'.repeat(10)+'</div></div>',
    prime: '<div class="fxWash"></div><div class="fxBeam g1"></div><div class="fxBeam g2"></div><div class="fxBeam g3"></div><div class="fxBeam g4"></div><div class="fxPulse"></div><div class="fxSparkles">'+'<i></i>'.repeat(14)+'</div><div class="fxFloat"><span>👑</span><span>💎</span><span>⚡</span><span>🎶</span><span>✨</span><span>🔥</span><span>👑</span><span>💎</span></div>',
    vertiy: '<div class="fxWash"></div><div class="fxBeam g1"></div><div class="fxBeam g2"></div><div class="fxBeam g3"></div><div class="fxBeam g4"></div><div class="fxPulse"></div><div class="fxSparkles">'+'<i></i>'.repeat(14)+'</div><div class="fxFloat"><span>🟡</span><span>😁</span><span>💛</span><span>⚡</span><span>🎶</span><span>✨</span><span>🟡</span><span>😁</span></div><div class="vtBall b0"><div class="vtFace smile"><i></i><i></i><svg viewBox="0 0 100 100"><path d="M24 58 Q50 84 76 58" fill="none" stroke="#1a1200" stroke-width="5" stroke-linecap="round"/></svg></div><div class="vtFace grin"><i></i><i></i><svg viewBox="0 0 100 100"><path d="M16 54 Q50 70 84 54 Q78 86 50 88 Q22 86 16 54Z" fill="#120c00"/><g fill="#fff"><rect x="20" y="58" width="6.5" height="9" rx="2"/><rect x="27" y="57" width="6.5" height="11" rx="2"/><rect x="35" y="57" width="6.5" height="11" rx="2"/><rect x="42" y="57" width="6.5" height="11" rx="2"/><rect x="50" y="57" width="6.5" height="11" rx="2"/><rect x="58" y="57" width="6.5" height="11" rx="2"/><rect x="65" y="57" width="6.5" height="11" rx="2"/><rect x="73" y="57" width="6.5" height="11" rx="2"/><rect x="80" y="58" width="6.5" height="9" rx="2"/><rect x="26" y="74" width="6" height="9" rx="2"/><rect x="33" y="74" width="6" height="9" rx="2"/><rect x="40" y="74" width="6" height="9" rx="2"/><rect x="47" y="74" width="6" height="9" rx="2"/><rect x="54" y="74" width="6" height="9" rx="2"/><rect x="62" y="74" width="6" height="9" rx="2"/><rect x="69" y="74" width="6" height="9" rx="2"/></g></svg></div></div><div class="vtBall b1"><div class="vtFace smile"><i></i><i></i><svg viewBox="0 0 100 100"><path d="M24 58 Q50 84 76 58" fill="none" stroke="#1a1200" stroke-width="5" stroke-linecap="round"/></svg></div><div class="vtFace grin x"><i></i><i></i><svg viewBox="0 0 100 100"><path d="M16 54 Q50 70 84 54 Q78 86 50 88 Q22 86 16 54Z" fill="#120c00"/><g fill="#fff"><rect x="20" y="58" width="6.5" height="9" rx="2"/><rect x="27" y="57" width="6.5" height="11" rx="2"/><rect x="35" y="57" width="6.5" height="11" rx="2"/><rect x="42" y="57" width="6.5" height="11" rx="2"/><rect x="50" y="57" width="6.5" height="11" rx="2"/><rect x="58" y="57" width="6.5" height="11" rx="2"/><rect x="65" y="57" width="6.5" height="11" rx="2"/><rect x="73" y="57" width="6.5" height="11" rx="2"/><rect x="80" y="58" width="6.5" height="9" rx="2"/><rect x="26" y="74" width="6" height="9" rx="2"/><rect x="33" y="74" width="6" height="9" rx="2"/><rect x="40" y="74" width="6" height="9" rx="2"/><rect x="47" y="74" width="6" height="9" rx="2"/><rect x="54" y="74" width="6" height="9" rx="2"/><rect x="62" y="74" width="6" height="9" rx="2"/><rect x="69" y="74" width="6" height="9" rx="2"/></g></svg></div></div><div class="vtBall b2"><div class="vtFace smile"><i></i><i></i><svg viewBox="0 0 100 100"><path d="M24 58 Q50 84 76 58" fill="none" stroke="#1a1200" stroke-width="5" stroke-linecap="round"/></svg></div><div class="vtFace grin"><i></i><i></i><svg viewBox="0 0 100 100"><path d="M16 54 Q50 70 84 54 Q78 86 50 88 Q22 86 16 54Z" fill="#120c00"/><g fill="#fff"><rect x="20" y="58" width="6.5" height="9" rx="2"/><rect x="27" y="57" width="6.5" height="11" rx="2"/><rect x="35" y="57" width="6.5" height="11" rx="2"/><rect x="42" y="57" width="6.5" height="11" rx="2"/><rect x="50" y="57" width="6.5" height="11" rx="2"/><rect x="58" y="57" width="6.5" height="11" rx="2"/><rect x="65" y="57" width="6.5" height="11" rx="2"/><rect x="73" y="57" width="6.5" height="11" rx="2"/><rect x="80" y="58" width="6.5" height="9" rx="2"/><rect x="26" y="74" width="6" height="9" rx="2"/><rect x="33" y="74" width="6" height="9" rx="2"/><rect x="40" y="74" width="6" height="9" rx="2"/><rect x="47" y="74" width="6" height="9" rx="2"/><rect x="54" y="74" width="6" height="9" rx="2"/><rect x="62" y="74" width="6" height="9" rx="2"/><rect x="69" y="74" width="6" height="9" rx="2"/></g></svg></div></div>',
    tjr: '<div class="fxWash"></div><div class="fxBeam g1"></div><div class="fxBeam g2"></div><div class="fxBeam g3"></div><div class="fxBeam g4"></div><div class="fxPulse"></div><div class="fxSparkles">'+'<i></i>'.repeat(14)+'</div><div class="fxFloat"><span>💵</span><span>💸</span><span>🏎️</span><span>💰</span><span>🚗</span><span>🤑</span><span>💵</span><span>💸</span></div><div class="tjCar c0"><span class="car">🏎️</span><i style="--d:0">💵</i><i style="--d:1">💵</i><i style="--d:2">💵</i><i style="--d:3">💵</i></div><div class="tjCar c1"><span class="car">🚗</span><i style="--d:0">💵</i><i style="--d:1">💵</i><i style="--d:2">💵</i><i style="--d:3">💵</i></div><div class="tjCar c2"><span class="car">🏎️</span><i style="--d:0">💵</i><i style="--d:1">💵</i><i style="--d:2">💵</i><i style="--d:3">💵</i></div><div class="tjCar c3"><span class="car">🚙</span><i style="--d:0">💵</i><i style="--d:1">💵</i><i style="--d:2">💵</i><i style="--d:3">💵</i></div><div class="tjRain"><b style="--x:5;--t:3.2;--dl:0.0">💸</b><b style="--x:14;--t:3.9;--dl:0.5">💵</b><b style="--x:23;--t:4.6;--dl:1.1">💵</b><b style="--x:32;--t:5.3;--dl:1.6">💸</b><b style="--x:41;--t:3.2;--dl:2.1">💵</b><b style="--x:50;--t:3.9;--dl:2.7">💵</b><b style="--x:59;--t:4.6;--dl:3.2">💸</b><b style="--x:68;--t:5.3;--dl:0.2">💵</b><b style="--x:77;--t:3.2;--dl:0.7">💵</b><b style="--x:86;--t:3.9;--dl:1.3">💸</b><b style="--x:95;--t:4.6;--dl:1.8">💵</b></div>',
    badenough: '<div class="fxWash"></div><div class="fxBeam g1"></div><div class="fxBeam g2"></div><div class="fxBeam g3"></div><div class="fxBeam g4"></div><div class="fxPulse"></div><div class="fxSparkles">'+'<i></i>'.repeat(14)+'</div><div class="fxFloat"><span>💔</span><span>🖤</span><span>❤️‍🔥</span><span>🥀</span><span>⚡</span><span>🎶</span><span>💔</span><span>🖤</span></div><div class="beWord" data-t="BAD ENOUGH">BAD ENOUGH<small>x M</small></div><div class="beHearts"><b style="--x:4;--t:4.2;--dl:0.0">💔</b><b style="--x:14;--t:5.1;--dl:0.6">🖤</b><b style="--x:24;--t:6.0;--dl:1.2">💔</b><b style="--x:34;--t:4.2;--dl:1.8">❤️‍🔥</b><b style="--x:44;--t:5.1;--dl:2.4">💔</b><b style="--x:54;--t:6.0;--dl:3.0">🖤</b><b style="--x:64;--t:4.2;--dl:3.7">💔</b><b style="--x:74;--t:5.1;--dl:0.3">❤️‍🔥</b><b style="--x:84;--t:6.0;--dl:0.9">💔</b><b style="--x:94;--t:4.2;--dl:1.5">🖤</b></div><div class="beVig"></div>',
    xmas: '<div class="fxWash"></div><div class="fxBeam g1"></div><div class="fxBeam g2"></div><div class="fxBeam g3"></div><div class="fxBeam g4"></div><div class="fxPulse"></div><div class="fxSparkles">'+'<i></i>'.repeat(14)+'</div><div class="fxFloat"><span>🎄</span><span>🎁</span><span>❄️</span><span>⛄</span><span>🎅</span><span>✨</span><span>🎄</span><span>🎁</span></div><div class="xmSnow"><b style="--x:0;--t:5.0;--dl:0.0;--s:12">❅</b><b style="--x:37;--t:6.3;--dl:0.5;--s:18">❄️</b><b style="--x:74;--t:7.6;--dl:0.9;--s:24">❄️</b><b style="--x:11;--t:8.9;--dl:1.4;--s:30">❅</b><b style="--x:48;--t:10.2;--dl:1.9;--s:12">❄️</b><b style="--x:85;--t:5.0;--dl:2.3;--s:18">❄️</b><b style="--x:22;--t:6.3;--dl:2.8;--s:24">❅</b><b style="--x:59;--t:7.6;--dl:3.3;--s:30">❄️</b><b style="--x:96;--t:8.9;--dl:3.8;--s:12">❄️</b><b style="--x:33;--t:10.2;--dl:4.2;--s:18">❅</b><b style="--x:70;--t:5.0;--dl:4.7;--s:24">❄️</b><b style="--x:7;--t:6.3;--dl:5.2;--s:30">❄️</b><b style="--x:44;--t:7.6;--dl:5.6;--s:12">❅</b><b style="--x:81;--t:8.9;--dl:0.1;--s:18">❄️</b><b style="--x:18;--t:10.2;--dl:0.6;--s:24">❄️</b><b style="--x:55;--t:5.0;--dl:1.0;--s:30">❅</b><b style="--x:92;--t:6.3;--dl:1.5;--s:12">❄️</b><b style="--x:29;--t:7.6;--dl:2.0;--s:18">❄️</b></div><div class="xmSleigh">🛷🦌🦌</div><div class="xmLights"><i style="--c:#ff3b30;--d:0.00"></i><i style="--c:#ffd60a;--d:0.25"></i><i style="--c:#34c759;--d:0.50"></i><i style="--c:#0a84ff;--d:0.75"></i><i style="--c:#ff3b30;--d:0.00"></i><i style="--c:#ffd60a;--d:0.25"></i><i style="--c:#34c759;--d:0.50"></i><i style="--c:#0a84ff;--d:0.75"></i><i style="--c:#ff3b30;--d:0.00"></i><i style="--c:#ffd60a;--d:0.25"></i><i style="--c:#34c759;--d:0.50"></i><i style="--c:#0a84ff;--d:0.75"></i><i style="--c:#ff3b30;--d:0.00"></i><i style="--c:#ffd60a;--d:0.25"></i><i style="--c:#34c759;--d:0.50"></i><i style="--c:#0a84ff;--d:0.75"></i></div><div class="xmGifts"><span>🎁</span><span>🎄</span><span>🎁</span></div>',
    halloween: '<div class="fxWash"></div><div class="fxBeam g1"></div><div class="fxBeam g2"></div><div class="fxBeam g3"></div><div class="fxBeam g4"></div><div class="fxPulse"></div><div class="fxSparkles">'+'<i></i>'.repeat(14)+'</div><div class="fxFloat"><span>🎃</span><span>👻</span><span>🦇</span><span>💀</span><span>🕸️</span><span>🕯️</span><span>🎃</span><span>👻</span></div><div class="hwBats"><b style="--y:8;--t:4.0;--dl:0.0">🦇</b><b style="--y:19;--t:5.4;--dl:0.9">🦇</b><b style="--y:30;--t:6.8;--dl:1.8">🦇</b><b style="--y:41;--t:4.0;--dl:2.7">🦇</b><b style="--y:52;--t:5.4;--dl:3.6">🦇</b><b style="--y:63;--t:6.8;--dl:4.5">🦇</b><b style="--y:74;--t:4.0;--dl:5.4">🦇</b></div><div class="hwGhost g1">👻</div><div class="hwGhost g2">👻</div><div class="hwFog"></div><div class="hwPumps"><span>🎃</span><span>💀</span><span>🎃</span><span>🕸️</span><span>🎃</span></div>',
    chipi: '<div class="fxWash"></div><div class="fxBeam g1"></div><div class="fxBeam g2"></div><div class="fxBeam g3"></div><div class="fxBeam g4"></div><div class="fxPulse"></div><div class="fxSparkles">'+'<i></i>'.repeat(14)+'</div><div class="fxFloat"><span>🐱</span><span>😺</span><span>🐾</span><span>😸</span><span>✨</span><span>🎶</span><span>🐱</span><span>😺</span></div><div class="cpRain"><b style="--x:7;--t:3.6;--dl:0.0">🐱</b><b style="--x:36;--t:4.4;--dl:0.4">😺</b><b style="--x:65;--t:5.2;--dl:0.9">🐾</b><b style="--x:94;--t:6.0;--dl:1.3">😸</b><b style="--x:27;--t:3.6;--dl:1.7">🐱</b><b style="--x:56;--t:4.4;--dl:2.1">😺</b><b style="--x:85;--t:5.2;--dl:2.6">🐾</b><b style="--x:18;--t:6.0;--dl:3.0">😸</b><b style="--x:47;--t:3.6;--dl:3.4">🐱</b><b style="--x:76;--t:4.4;--dl:0.3">😺</b></div><div class="cpCard"><div class="cpSprite"></div><div class="cpRing"></div></div><div class="cpWord"><b>CHIPI CHIPI</b></div>',
    gatito: '<div class="fxWash"></div><div class="fxBeam g1"></div><div class="fxBeam g2"></div><div class="fxBeam g3"></div><div class="fxBeam g4"></div><div class="fxPulse"></div><div class="fxSparkles">'+'<i></i>'.repeat(14)+'</div><div class="fxFloat"><span>😺</span><span>🐾</span><span>💕</span><span>🎵</span><span>🐟</span><span>✨</span><span>😺</span><span>🐾</span></div><div class="gtNotes"><b style="--x:5;--t:4.0;--dl:0.0">🎵</b><b style="--x:36;--t:5.1;--dl:0.6">🐾</b><b style="--x:67;--t:6.2;--dl:1.1">💕</b><b style="--x:4;--t:4.0;--dl:1.7">🎶</b><b style="--x:35;--t:5.1;--dl:2.3">🐟</b><b style="--x:66;--t:6.2;--dl:2.8">🎵</b><b style="--x:3;--t:4.0;--dl:3.4">🐾</b><b style="--x:34;--t:5.1;--dl:4.0">💕</b><b style="--x:65;--t:6.2;--dl:0.6">🎶</b></div><div class="gtStage"><div class="gtSpot"></div><div class="gtCat p0"><svg class="gtSvg" viewBox="0 0 200 250"><g class="gtTail" style="transform-origin:140px 210px"><path d="M140 212 C 190 210, 196 160, 172 138" stroke="#7c818c" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M178 146 C 176 140, 173 136, 170 134" stroke="#4b505a" stroke-width="13" stroke-linecap="round"/></g><ellipse cx="78" cy="236" rx="18" ry="9" fill="#e9ebef"/><ellipse cx="122" cy="236" rx="18" ry="9" fill="#e9ebef"/><ellipse cx="100" cy="190" rx="46" ry="50" fill="#8a8f99"/><ellipse cx="100" cy="200" rx="27" ry="34" fill="#eef0f3"/><path d="M64 175 q8 -4 14 2 M60 195 q9 -4 15 2 M136 175 q-8 -4 -14 2 M140 195 q-9 -4 -15 2" stroke="#5d626c" stroke-width="4" fill="none" stroke-linecap="round"/><g class="gtHead" style="transform-origin:100px 140px"><g class="gtEar L" style="transform-origin:62px 60px"><path d="M50 74 L44 18 L90 46 Z" fill="#8a8f99"/><path d="M55 64 L52 32 L78 48 Z" fill="#ffb3c4"/></g><g class="gtEar R" style="transform-origin:138px 60px"><path d="M150 74 L156 18 L110 46 Z" fill="#8a8f99"/><path d="M145 64 L148 32 L122 48 Z" fill="#ffb3c4"/></g><ellipse cx="100" cy="92" rx="60" ry="50" fill="#8a8f99"/><path d="M92 46 q2 10 0 16 M100 44 q2 11 0 19 M108 46 q-2 10 0 16" stroke="#5d626c" stroke-width="4.5" fill="none" stroke-linecap="round"/><ellipse cx="100" cy="112" rx="34" ry="24" fill="#eef0f3"/><g class="gtEyes"><ellipse cx="76" cy="90" rx="12" ry="14" fill="#1b1d22"/><ellipse cx="124" cy="90" rx="12" ry="14" fill="#1b1d22"/><circle cx="80" cy="85" r="4.5" fill="#fff"/><circle cx="128" cy="85" r="4.5" fill="#fff"/><circle cx="73" cy="95" r="2" fill="#fff"/><circle cx="121" cy="95" r="2" fill="#fff"/></g><path class="gtHappy" d="M64 92 q12 -12 24 0 M112 92 q12 -12 24 0" stroke="#1b1d22" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="66" cy="110" rx="9" ry="5" fill="#ff9fb5" opacity=".7"/><ellipse cx="134" cy="110" rx="9" ry="5" fill="#ff9fb5" opacity=".7"/><path d="M95 104 L105 104 L100 110 Z" fill="#ff7f9c"/><path class="gtMouthC" d="M100 110 q-6 8 -12 2 M100 110 q6 8 12 2" stroke="#1b1d22" stroke-width="3" fill="none" stroke-linecap="round"/><g class="gtMouthO"><ellipse cx="100" cy="120" rx="10" ry="12" fill="#5a1222"/><ellipse cx="100" cy="126" rx="6" ry="5" fill="#ff7f9c"/></g><path d="M40 104 L66 108 M38 116 L66 114 M160 104 L134 108 M162 116 L134 114" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/></g><g class="gtArm L" style="transform-origin:68px 146px"><path d="M68 146 L68 176" stroke="#7c818c" stroke-width="17" stroke-linecap="round"/><g class="gtFore" style="transform-origin:68px 176px"><path d="M68 176 L68 204" stroke="#7c818c" stroke-width="16" stroke-linecap="round"/><circle cx="68" cy="206" r="10.5" fill="#e9ebef"/><circle cx="68" cy="209" r="3.2" fill="#ff9fb5"/></g></g><g class="gtArm R" style="transform-origin:132px 146px"><path d="M132 146 L132 176" stroke="#7c818c" stroke-width="17" stroke-linecap="round"/><g class="gtFore" style="transform-origin:132px 176px"><path d="M132 176 L132 204" stroke="#7c818c" stroke-width="16" stroke-linecap="round"/><circle cx="132" cy="206" r="10.5" fill="#e9ebef"/><circle cx="132" cy="209" r="3.2" fill="#ff9fb5"/></g></g></svg><div class="gtBub l">MIAU!</div><div class="gtBub r">MIAU!</div></div><div class="gtLine">ay mi gatito 🐱</div></div>',
    oiia: '<div class="fxWash"></div><div class="fxBeam g1"></div><div class="fxBeam g2"></div><div class="fxBeam g3"></div><div class="fxBeam g4"></div><div class="fxPulse"></div><div class="fxSparkles">'+'<i></i>'.repeat(14)+'</div><div class="fxFloat"><span>🌀</span><span>🐱</span><span>💫</span><span>😵‍💫</span><span>✨</span><span>🎶</span><span>🌀</span><span>🐱</span></div><div class="oiSwirl"></div><div class="oiCat big"></div><div class="oiCat sm a"></div><div class="oiCat sm b"></div><div class="oiTxt"><b>O</b><b>I</b><b>I</b><b>A</b><b>&nbsp;</b><b>O</b><b>I</b><b>I</b><b>A</b></div>',
    russia: '<div class="fxWash"></div><div class="fxBeam g1"></div><div class="fxBeam g2"></div><div class="fxBeam g3"></div><div class="fxBeam g4"></div><div class="fxPulse"></div><div class="fxSparkles">'+'<i></i>'.repeat(14)+'</div><div class="fxFloat"><span>🪆</span><span>❄️</span><span>🐻</span><span>⭐</span><span>🎶</span><span>🔥</span><span>🪆</span><span>❄️</span></div><div class="ruSnow"><b style="--x:0;--t:4.5;--dl:0.0;--s:12">❅</b><b style="--x:41;--t:5.6;--dl:0.4;--s:19">❄️</b><b style="--x:82;--t:6.7;--dl:0.9;--s:26">❅</b><b style="--x:23;--t:7.8;--dl:1.3;--s:33">❄️</b><b style="--x:64;--t:8.9;--dl:1.7;--s:12">❅</b><b style="--x:5;--t:4.5;--dl:2.1;--s:19">❄️</b><b style="--x:46;--t:5.6;--dl:2.6;--s:26">❅</b><b style="--x:87;--t:6.7;--dl:3.0;--s:33">❄️</b><b style="--x:28;--t:7.8;--dl:3.4;--s:12">❅</b><b style="--x:69;--t:8.9;--dl:3.9;--s:19">❄️</b><b style="--x:10;--t:4.5;--dl:4.3;--s:26">❅</b><b style="--x:51;--t:5.6;--dl:4.7;--s:33">❄️</b><b style="--x:92;--t:6.7;--dl:0.2;--s:12">❅</b><b style="--x:33;--t:7.8;--dl:0.6;--s:19">❄️</b><b style="--x:74;--t:8.9;--dl:1.0;--s:26">❅</b><b style="--x:15;--t:4.5;--dl:1.5;--s:33">❄️</b></div><div class="ruDolls"><span style="--d:0.00">🪆</span><span style="--d:0.18">🪆</span><span style="--d:0.36">🪆</span><span style="--d:0.54">🪆</span><span style="--d:0.72">🪆</span></div><div class="ruStar">⭐</div>',
    espresso: '<div class="fxWash"></div><div class="fxBeam g1"></div><div class="fxBeam g2"></div><div class="fxBeam g3"></div><div class="fxBeam g4"></div><div class="fxPulse"></div><div class="fxSparkles">'+'<i></i>'.repeat(14)+'</div><div class="fxFloat"><span>☕</span><span>💖</span><span>✨</span><span>💋</span><span>🤎</span><span>🎶</span><span>☕</span><span>💖</span></div><div class="esWord">Espresso</div><div class="esBeans"><b style="--x:2;--t:4.0;--dl:0.0;--r:0"></b><b style="--x:39;--t:5.2;--dl:0.6;--r:53"></b><b style="--x:76;--t:6.4;--dl:1.1;--r:106"></b><b style="--x:17;--t:7.6;--dl:1.7;--r:159"></b><b style="--x:54;--t:4.0;--dl:2.3;--r:212"></b><b style="--x:91;--t:5.2;--dl:2.8;--r:265"></b><b style="--x:32;--t:6.4;--dl:3.4;--r:318"></b><b style="--x:69;--t:7.6;--dl:4.0;--r:11"></b><b style="--x:10;--t:4.0;--dl:0.1;--r:64"></b><b style="--x:47;--t:5.2;--dl:0.6;--r:117"></b><b style="--x:84;--t:6.4;--dl:1.2;--r:170"></b><b style="--x:25;--t:7.6;--dl:1.8;--r:223"></b><b style="--x:62;--t:4.0;--dl:2.3;--r:276"></b><b style="--x:3;--t:5.2;--dl:2.9;--r:329"></b></div><div class="esHearts"><i style="--x:8;--t:5.0;--dl:0.0">💖</i><i style="--x:22;--t:6.1;--dl:0.8">🤎</i><i style="--x:36;--t:7.2;--dl:1.6">💋</i><i style="--x:50;--t:5.0;--dl:2.4">✨</i><i style="--x:64;--t:6.1;--dl:3.2">💗</i><i style="--x:78;--t:7.2;--dl:0.0">🤍</i><i style="--x:92;--t:5.0;--dl:0.8">💖</i></div><div class="esCup"><div class="esSteam"><i></i><i></i><i></i></div><span>☕</span></div>'
  };
  const FX_CFG = {
    brazil: {bpm:128, title:'🇧🇷 PASSO BEM SOLTO 🇧🇷', edge:'#00e676', edge2:'#ffdf00', flash:'#fff6b0',
             cols:['#009c3b','#ffdf00','#1e5bff','#ffffff','#00e676'], emo:['🇧🇷','⚽','💚','💛','🎶','🔥']},
    concert:{bpm:96,  title:'🎤 MADISON BEER LIVE 🎤', edge:'#ff5ea8', edge2:'#b388ff', flash:'#ffc2e6',
             cols:['#ff5ea8','#b388ff','#ffffff','#ff9ad5','#9146ff'], emo:['💖','💜','✨','💗','🎤','🌹']},
    crab:   {bpm:125, title:'🦀 CRAB RAVE 🦀', edge:'#00e5ff', edge2:'#ff00d4', flash:'#ffffff',
             cols:['#00e5ff','#ff00d4','#76ff03','#ff3d00','#ffea00'], emo:['🦀','🦀','🦀','🔥','🎵','⚡']},
    prime: {bpm:153, title:"\ud83d\udc51 PRIME SAB \ud83d\udc51", edge:'#ffd60a', edge2:'#b14dff', flash:'#fff3c4', cols:["#ffd60a", "#b14dff", "#00e5ff", "#ffffff", "#ff4fd8"], emo:["👑", "💎", "⚡", "🎶", "✨", "🔥"]},
    vertiy: {bpm:126, title:"\ud83d\udfe1 VERTIY \ud83d\udfe1", edge:'#ffd60a', edge2:'#7cc35a', flash:'#fff6a8', cols:["#ffd60a", "#7cc35a", "#5ec2ff", "#ffffff", "#ffea00"], emo:["🟡", "😁", "💛", "⚡", "🎶", "✨"]},
    tjr: {bpm:128, title:"\ud83c\udfce\ufe0f TJR \ud83d\udcb8", edge:'#2bff88', edge2:'#ffd60a', flash:'#d9ffe8', cols:["#2bff88", "#ffd60a", "#00c2ff", "#ffffff", "#ff3b6b"], emo:["💵", "💸", "🏎️", "💰", "🚗", "🤑"]},
    badenough: {bpm:146, title:"\ud83d\udc94 BAD ENOUGH x M \ud83d\udc94", edge:'#ff2d55', edge2:'#7a0019', flash:'#ffd1dc', cols:["#ff2d55", "#ff00c8", "#00e5ff", "#ffffff", "#ff6b8b"], emo:["💔", "🖤", "❤️‍🔥", "🥀", "⚡", "🎶"]},
    xmas: {bpm:108, title:"\ud83c\udf84 LAST CHRISTMAS \ud83c\udf84", edge:'#ff3b30', edge2:'#34c759', flash:'#ffffff', cols:["#ff3b30", "#34c759", "#ffd60a", "#ffffff", "#0a84ff"], emo:["🎄", "🎁", "❄️", "⛄", "🎅", "✨"]},
    halloween: {bpm:120, title:"\ud83c\udf83 HALLOWEEN \ud83c\udf83", edge:'#ff7a00', edge2:'#8b5cf6', flash:'#ffb36b', cols:["#ff7a00", "#8b5cf6", "#39ff14", "#ffffff", "#ff2d55"], emo:["🎃", "👻", "🦇", "💀", "🕸️", "🕯️"]},
    chipi: {bpm:150, title:"\ud83d\udc31 CHIPI CHAPA \ud83d\udc31", edge:'#ff4fd8', edge2:'#ffd60a', flash:'#ffe1f6', cols:["#ff4fd8", "#ffd60a", "#2bff88", "#ffffff", "#00e5ff"], emo:["🐱", "😺", "🐾", "😸", "✨", "🎶"]},
    gatito: {bpm:120, title:"\ud83d\ude3a AY MI GATITO \ud83d\ude3a", edge:'#ff8fc7', edge2:'#b14dff', flash:'#ffe1f0', cols:["#ff8fc7", "#b14dff", "#ffd60a", "#ffffff", "#5ad1ff"], emo:["😺", "🐾", "💕", "🎵", "🐟", "✨"]},
    oiia: {bpm:140, title:"\ud83c\udf00 OIIA OIIA \ud83c\udf00", edge:'#00e5ff', edge2:'#2bff88', flash:'#d9fbff', cols:["#00e5ff", "#2bff88", "#ffd60a", "#ffffff", "#ff4fd8"], emo:["🌀", "🐱", "💫", "😵‍💫", "✨", "🎶"]},
    russia: {bpm:152, title:"🪆 RUSSIA MINIMUM 🪆", edge:'#1e5bff', edge2:'#ff2d2d', flash:'#ffffff', cols:["#ffffff", "#1e5bff", "#ff2d2d", "#9fd3ff", "#ffd60a"], emo:["🪆", "❄️", "🐻", "⭐", "🎶", "🔥"]},
    espresso: {bpm:104, title:"☕ ESPRESSO ☕", edge:'#ff8fc7', edge2:'#8b5a2b', flash:'#ffe1f0', cols:["#ff8fc7", "#c8a27a", "#ffffff", "#ff4fa3", "#ffd6a5"], emo:["☕", "💖", "✨", "💋", "🤎", "🎶"]}
  };
  let fxStrong=true;
  const fxReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : {matches:false};
  const FX = {raf:0, parts:[], cv:null, cx:null, w:0, h:0, dpr:1, b:0, lv:0, avg:0, drop:0, lastBeat:0, lastT:0, beats:0,
              bins:null, bars:[], flash:null, flashA:0, shake:0, emo:{}};
  function fxEmoji(ch){
    if(FX.emo[ch]) return FX.emo[ch];
    const c=document.createElement('canvas'); c.width=c.height=64;
    const x=c.getContext('2d'); x.font='52px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign='center'; x.textBaseline='middle';
    x.fillText(ch,32,36); FX.emo[ch]=c; return c;
  }
  function fxResize(){
    const L=el('fxLayer'); if(!FX.cv) return;
    FX.dpr=1; FX.w=L.clientWidth; FX.h=L.clientHeight;
    FX.cv.width=Math.round(FX.w*FX.dpr); FX.cv.height=Math.round(FX.h*FX.dpr);
    FX.cx.setTransform(FX.dpr,0,0,FX.dpr,0,0);
  }
  window.addEventListener('resize', fxResize);
  const fxR=(a,b)=>a+Math.random()*(b-a);
  const fxPick=a=>a[Math.floor(Math.random()*a.length)];
  function fxAdd(p){ if(FX.parts.length<(fxStrong?70:35)) FX.parts.push(p); }
  // Partikel, die im Beat losgeschossen werden
  function fxBurst(k, power){
    const C=FX_CFG[k], W=FX.w, H=FX.h, n=Math.round((fxStrong?5:3)*(0.7+power));
    if(FX.beats%2===0) fxAdd({kind:'ring', x:W/2, y:k==='concert'?H*0.82:H*0.55, r:10, vr:300, life:0, max:.5, col:C.edge, w:3});
    if(k==='brazil'){
      { const s=FX.beats%2, x0=s?W+10:-10;
        for(let i=0;i<n;i++) fxAdd({kind:Math.random()<.15?'emo':'conf', ch:fxPick(C.emo), x:x0, y:H*0.9, vx:(s?-1:1)*fxR(120,380), vy:-fxR(420,820),
          g:620, life:0, max:fxR(1.6,2.6), size:Math.random()<.15?fxR(22,32):fxR(6,11), rot:fxR(0,6), vr:fxR(-9,9), col:fxPick(C.cols)}); }
    } else if(k==='concert'){
      for(let i=0;i<n;i++) { const em=Math.random()<.6; fxAdd({kind:em?'emo':'spark', ch:fxPick(C.emo), x:W/2+fxR(-40,40), y:H*0.85, vx:fxR(-260,260), vy:-fxR(260,640),
        g:180, life:0, max:fxR(1.6,2.8), size:em?fxR(18,32):fxR(2.5,5), rot:fxR(-.4,.4), vr:fxR(-1.5,1.5), col:fxPick(C.cols)}); }
    } else {
      for(let i=0;i<Math.ceil(n/3);i++) fxAdd({kind:'emo', ch:k==='crab'?'🦀':fxPick(C.emo), x:fxR(20,W-20), y:H+20, vx:fxR(-60,60), vy:-fxR(420,760), g:900,
        life:0, max:2, size:fxR(26,44), rot:0, vr:fxR(-6,6), col:'#fff'});
      for(let i=0;i<n;i++){ const a=fxR(0,Math.PI*2), sp=fxR(180,520);
        fxAdd({kind:'conf', x:W/2, y:H*0.55, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp, g:120, life:0, max:fxR(.7,1.3), size:fxR(4,8), rot:a, vr:fxR(-10,10), col:fxPick(C.cols)}); }
    }
  }
  // ständiger "Regen" je nach Lautstärke
  function fxAmbient(k, dt){
    const C=FX_CFG[k], W=FX.w, H=FX.h, rate=(fxStrong?6:3)*(0.3+FX.lv)*dt;
    const cnt=Math.min(1, Math.floor(rate)+(Math.random()<rate%1?1:0));
    for(let i=0;i<cnt;i++){
      if(k==='brazil') fxAdd({kind:'conf', x:fxR(0,W), y:-10, vx:fxR(-30,30), vy:fxR(60,160), g:60, life:0, max:6, size:fxR(5,9), rot:fxR(0,6), vr:fxR(-6,6), col:fxPick(C.cols)});
      else if(k==='concert') fxAdd({kind:'spark', x:fxR(0,W), y:H+5, vx:fxR(-15,15), vy:-fxR(60,150), g:0, life:0, max:fxR(3,6), size:fxR(2,4.5), rot:0, vr:0, col:fxPick(C.cols)});
      else fxAdd({kind:'conf', x:fxR(0,W), y:-10, vx:0, vy:fxR(400,700), g:0, life:0, max:2, size:fxR(2,3), rot:0, vr:0, col:fxPick(C.cols), streak:true});
    }
  }

  // Katzen-Events: Animation läuft synchron zum Song
  const CAT_ST={};
  function catFx(k, a, t){
    if(k!=='chipi' && k!=='gatito') return;
    const L=el('fxLayer'), at=(a && !a.paused && a.readyState>=2) ? a.currentTime : t/1000;
    if(k==='chipi'){
      const sp=L.querySelector('.cpSprite'); if(!sp) return;
      const f=((Math.floor((at+0.2)*30)-30)%24+24)%24;
      if(CAT_ST.cf!==f){ CAT_ST.cf=f; sp.style.backgroundPosition=(f*100/23).toFixed(3)+'% 0'; }
      const w=Math.floor((at+0.2)/0.4)%4, wb=L.querySelector('.cpWord b');
      if(wb && CAT_ST.cw!==w){ CAT_ST.cw=w; wb.textContent=['CHIPI CHIPI','CHAPA CHAPA','DUBI DUBI','DABA DABA'][w]; wb.classList.remove('pop'); void wb.offsetWidth; wb.classList.add('pop'); }
      return;
    }
    const cat=L.querySelector('.gtCat'); if(!cat) return;
    const tt=((at%16)+16)%16, bar=Math.floor(tt/2), pos=tt%2, pause=tt>=6 && tt<8, meow=!pause && pos>=1;
    const pose=pause?'pz':meow?['p1','p2','p3'][bar%3]:'p0', mw=meow && ((pos<1.32) || (pos>=1.5 && pos<1.82));
    const sig=pose+(mw?'m':'');
    if(CAT_ST.gs!==sig){ CAT_ST.gs=sig; cat.className='gtCat '+pose+(mw?' mw':'');
      L.querySelectorAll('.gtBub').forEach((b,i)=>b.classList.toggle('on', mw && (i===0 ? pos<1.5 : pos>=1.5)));
      const ln=L.querySelector('.gtLine'); if(ln){ ln.textContent = pause ? '🐾 …' : meow ? 'MIAU MIAU! 😹' : 'ay mi gatito 🐱'; ln.classList.toggle('big', meow); } }
  }
  function fxFrame(t){
    FX.raf=requestAnimationFrame(fxFrame);
    const k=fxKey, C=FX_CFG[k]; if(!C || !FX.cv) return;
    if(FX.cv.width===0 || FX.w!==el('fxLayer').clientWidth) fxResize();
    if(FX.lastT && t-FX.lastT<32) return; // max. ~30 FPS für die Effekte
    const dt=Math.min(.08, Math.max(0,(t-(FX.lastT||t))/1000)); FX.lastT=t;
    const reduce=fxReduce.matches, strong=fxStrong && !reduce;
    // --- Musik analysieren ---
    const c=evCurrent(), a=c && c.ev.song ? el(c.ev.song) : null, an=a ? musicAnalysers[a.id] : null;
    let bass=0, lv=0, live=false, B=null;
    if(an && a && !a.paused){
      if(!FX.bins || FX.bins.length!==an.frequencyBinCount) FX.bins=new Uint8Array(an.frequencyBinCount);
      an.getByteFrequencyData(FX.bins); B=FX.bins;
      for(let i=1;i<6;i++) bass+=B[i]; bass/=5*255;
      let sm=0; for(let i=0;i<80;i++) sm+=B[i]; lv=sm/(80*255);
      live = lv>0.02;
    }
    const period=60000/C.bpm;
    let beat=false;
    if(live){
      FX.avg = FX.avg*0.9 + bass*0.1;
      if((bass>0.35 && bass>FX.avg*1.12 && t-FX.lastBeat>240) || (bass>0.3 && t-FX.lastBeat>period*1.9)) beat=true;
    } else {
      if(t-FX.lastBeat>=period) beat=true;
      lv = 0.5 + 0.3*Math.sin(t/1400) * Math.sin(t/530);
    }
    FX.lv += (lv-FX.lv)*Math.min(1, dt*10);
    FX.drop += ((FX.lv>0.55?1:0)-FX.drop)*Math.min(1, dt*1.5);
    if(beat){
      FX.lastBeat=t; FX.beats++; FX.b=1;
      const power=Math.min(1, FX.drop*0.8 + (live?bass:0.5)*0.5);
      fxBurst(k, power);
      if(strong){
        FX.flashA = Math.max(FX.flashA, k==='crab' ? 0.12 : 0.08);
      }
    }
    FX.b *= Math.exp(-dt*(k==='concert'?5:8));
    FX.flashA *= Math.exp(-dt*14);
    FX.shake *= Math.exp(-dt*12);
    const L=el('fxLayer');
    L.style.setProperty('--b', FX.b.toFixed(3)); L.style.setProperty('--lv', FX.lv.toFixed(3));
    try{ catFx(k, a, t); }catch(_){}
    if(FX.flash) FX.flash.style.opacity = FX.flashA.toFixed(3);
    // --- Equalizer ---
    const n=FX.bars.length;
    for(let i=0;i<n;i++){
      let v;
      if(live && B){ const lo=Math.floor(1+Math.pow(i/n,1.7)*120), hi=Math.max(lo+1, Math.floor(1+Math.pow((i+1)/n,1.7)*120)); let m=0; for(let q=lo;q<hi;q++) m=Math.max(m,B[q]); v=m/255; }
      else v=Math.max(0.05, FX.b*(0.6+0.4*Math.sin(i*1.7+t/180)) + 0.25*Math.random()*FX.lv);
      FX.bars[i].style.transform='scaleY('+Math.max(0.03,v).toFixed(3)+')';
    }
    // --- Partikel ---
    if(!reduce) fxAmbient(k, dt);
    const x=FX.cx; x.clearRect(0,0,FX.w,FX.h);
    const P=FX.parts;
    for(let i=P.length-1;i>=0;i--){
      const p=P[i]; p.life+=dt;
      if(p.life>=p.max || p.y>FX.h+60 || p.x<-80 || p.x>FX.w+80){ P[i]=P[P.length-1]; P.pop(); continue; }
      const f=1-p.life/p.max;
      if(p.kind==='ring'){
        p.r+=p.vr*dt; x.globalAlpha=f*0.8; x.strokeStyle=p.col; x.lineWidth=p.w*f+1;
        x.beginPath(); x.arc(p.x,p.y,p.r,0,Math.PI*2); x.stroke(); continue;
      }
      p.vy+=p.g*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.rot+=p.vr*dt;
      x.globalAlpha=Math.min(1, f*1.6);
      if(p.kind==='emo'){
        const s=p.size;
        x.save(); x.translate(p.x,p.y); x.rotate(p.rot); x.drawImage(fxEmoji(p.ch),-s/2,-s/2,s,s); x.restore();
      } else if(p.kind==='spark'){
        x.fillStyle=p.col; x.beginPath(); x.arc(p.x,p.y,p.size,0,Math.PI*2); x.fill();
      } else if(p.streak){
        x.fillStyle=p.col; x.fillRect(p.x,p.y,p.size,p.size*10);
      } else {
        x.fillStyle=p.col; x.save(); x.translate(p.x,p.y); x.rotate(p.rot); x.scale(1,Math.abs(Math.cos(p.rot*1.3))+0.15);
        x.fillRect(-p.size/2,-p.size/3,p.size,p.size*0.66); x.restore();
      }
    }
    x.globalAlpha=1; x.globalCompositeOperation='source-over';
  }
  function fxStop(){
    if(FX.raf) cancelAnimationFrame(FX.raf); FX.raf=0; FX.parts.length=0; FX.cv=null; FX.cx=null; FX.flash=null; FX.bars=[];
    const S=el('screens'); S.style.transform=''; S.style.filter='';
  }
  function fxApply(c){
    const k = c && c.ev.fx ? c.ev.fx : null;
    if(k===fxKey) return;
    fxStop();
    fxKey=k;
    const L=el('fxLayer');
    L.className = k ? 'fx-'+k : 'hidden';
    if(!k){ L.innerHTML=''; return; }
    const C=FX_CFG[k];
    L.innerHTML = FX_HTML[k] + '<canvas class="fxCanvas"></canvas><div class="fxEdge"></div><div class="fxEq">'+'<i></i>'.repeat(14)+'</div>'+
      '<div class="fxFlash"></div><div class="fxIntro"><b>'+C.title+(k==='concert'&&concertCur()?'<small style="display:block;font-size:.55em;margin-top:6px;letter-spacing:1px">♪ '+concertCur().n+'</small>':'')+'</b></div>';
    L.style.setProperty('--fxc', C.edge); L.style.setProperty('--fxc2', C.edge2); L.style.setProperty('--fxf', C.flash);
    FX.cv=L.querySelector('.fxCanvas'); FX.cx=FX.cv.getContext('2d'); FX.flash=L.querySelector('.fxFlash');
    FX.bars=[...L.querySelectorAll('.fxEq i')]; FX.b=1; FX.lv=0.6; FX.drop=0; FX.lastBeat=0; FX.lastT=0;
    fxResize();
    FX.flashA = fxStrong && !fxReduce.matches ? 0.25 : 0;
    FX.raf=requestAnimationFrame(fxFrame);
  }
  function evTick(){
    if(typeof carRepairTick==='function') carRepairTick();
    const list=evListAll(), sig=list.map(x=>x.id).sort().join('|');
    if(sig!==evLastSig){
      const prevIds=new Set(evLastList.map(x=>x.id)), nowIds=new Set(list.map(x=>x.id));
      if(evLastSig!==null){
        const fresh=list.filter(x=>!prevIds.has(x.id)), gone=evLastList.filter(x=>!nowIds.has(x.id));
        if(fresh.length){ const x=fresh[0]; showToast((x.admin?'👑 Admin-Event: ':'EVENT: ')+fresh.map(f=>f.ev.icon+' '+f.ev.name).join(' + ')+' für '+Math.max(1,Math.round((x.end-Date.now())/60000))+' Min!'); sfxWin(); }
        else if(gone.length) showToast(gone.map(g=>g.ev.icon).join(' ')+' Event vorbei');
      }
      evLastSig=sig; evLastList=list;
      applyAppLocks();
      const appNow=EV_PARENT[currentApp]||currentApp;
      if(!isAppUnlocked(appNow)){ openApp('home'); showToast('🔒 Event vorbei – App wieder gesperrt'); }
      if(currentApp==='darkweb') renderDarkweb();
    }
    evRenderBar(list);
    const c = currentApp==='admin' ? null : evCurrent();   // im Admin-Panel: keine Event-Musik, keine Effekte
    fxApply(c);
    s3Tint(currentApp==='admin'?[]:list);
    musicSync(c);
    if(currentApp==='paypal') renderEventCard();
  }
  // Event-Leiste unten links: Icons nebeneinander mit Restzeit (wie bei Roblox)
  function evRenderBar(list){
    const bar=el('eventBar'); if(!bar) return;
    if(currentApp==='admin' || !list.length){ if(bar.childElementCount) bar.innerHTML=''; bar.classList.remove('show'); return; }
    bar.classList.add('show');
    const now=Date.now(), keySig=list.map(x=>x.id).join('|');
    if(bar.dataset.sig!==keySig){
      bar.dataset.sig=keySig;
      bar.innerHTML=list.map(x=>'<button class="evTile'+(x.admin?' admin':'')+(x.ev.song?' music':'')+'" data-ev="'+x.ev.key+'" aria-label="'+x.ev.name+'"><span class="evTi">'+x.ev.icon+'</span><span class="evTt"></span><i class="evTp"></i></button>').join('');
      bar.querySelectorAll('.evTile').forEach(b=>b.addEventListener('click', ()=>{ if(!jail) openApp('paypal'); }));
    }
    const tiles=bar.querySelectorAll('.evTile');
    list.forEach((x,i)=>{ const t=tiles[i]; if(!t) return; t.querySelector('.evTt').textContent=evMMSS(x.end-now);
      const tot=Math.max(1,x.end-x.start); t.querySelector('.evTp').style.transform='scaleX('+Math.max(0,Math.min(1,(x.end-now)/tot)).toFixed(3)+')'; });
  }
  function renderEventCard(){
    const card=el('ppEventCard'); if(!card) return;
    const list=evListAll(), up=evUpcoming(3), now=Date.now();
    let html='';
    if(list.length){
      html+='<div class="evLiveHd">'+(list.length>1?list.length+' Events gleichzeitig live':'Jetzt live')+'</div>';
      list.forEach(c=>{ html+='<div class="evTop evLiveRow"><div class="evBig">'+c.ev.icon+'</div><div><div class="evTitle">'+c.ev.name+(c.admin?' <span class="evAdm">👑 Admin</span>':'')+'</div><div class="evSub">'+c.ev.desc+'</div></div><div class="evTime">'+evMMSS(c.end-now)+'</div></div>'; });
    } else {
      const n=up[0];
      if(!n) html='<div class="evTop"><div class="evBig">⏸️</div><div><div class="evTitle">Gerade keine automatischen Events</div><div class="evSub">Der Admin startet Events live.</div></div></div>'; else
      html='<div class="evTop"><div class="evBig">'+n.ev.icon+'</div><div><div class="evTitle">Nächstes Event: '+n.ev.name+'</div><div class="evSub">um '+evClock(n.start)+' Uhr · dauert '+Math.round(n.ev.dur/60)+' Min · '+n.ev.desc+'</div></div><div class="evTime">'+evMMSS(n.start-now)+'</div></div>';
    }
    (list.length?up:up.slice(1)).forEach(u=>{ html+='<div class="evNext"><span>'+evClock(u.start)+' Uhr</span><span>'+u.ev.icon+' '+u.ev.name+' · '+Math.round(u.ev.dur/60)+' Min</span></div>'; });
    card.innerHTML=html;
    card.classList.toggle('live', !!list.length);
  }
  function applyAppLocks(){
    document.querySelectorAll('#screen-home [data-app]').forEach(btn=>{
      const need=APP_UNLOCKS[btn.dataset.app]||0, off=appOff(btn.dataset.app), locked=!isAppUnlocked(btn.dataset.app);
      btn.classList.toggle('locked', locked); btn.classList.toggle('appOff', off && !locked);
      { const g0=btn.querySelector('.glyph'); let ob=g0.querySelector('.offBadge'); if(off && !locked && !ob){ ob=document.createElement('span'); ob.className='offBadge'; ob.textContent='⛔'; g0.appendChild(ob); } if(!(off && !locked) && ob) ob.remove(); }
      const glyph=btn.querySelector('.glyph'); let badge=glyph.querySelector('.lockBadge');
      if(locked && !badge){ badge=document.createElement('span'); badge.className='lockBadge'; badge.textContent='🔒'; glyph.appendChild(badge); }
      if(!locked && badge) badge.remove();
      const lbl=btn.querySelector('.lbl');
      if(lbl){ if(!lbl.dataset.orig) lbl.dataset.orig=lbl.textContent; lbl.textContent = locked ? ((typeof DG!=='undefined'&&DG.lockLabel&&DG.lockLabel(btn.dataset.app))||('Rebirth '+need)) : off ? 'Deaktiviert' : lbl.dataset.orig; }
    });
  }
  const EMPLOYEES = [
    {key:'cleaner',name:'Reinigungskraft',cost:60,desc:'Theke bleibt immer sauber, kein Ausmisten nötig.'},
    {key:'cashier',name:'Kassierer',cost:80,desc:'+1€ Bonus bei jedem Verkauf.'},
    {key:'grillmaster',name:'Grillmeister',cost:100,desc:'Fleisch ist noch schneller geschnitten.'}
  ];
  const AGENTS = [
    {key:'litbuy',name:'Litbuy',mult:1.0,wait:5,chances:{top:0.15,ok:0.55,trash:0.30}},
    {key:'obbuy',name:'Obbuy',mult:1.5,wait:3,chances:{top:0.35,ok:0.50,trash:0.15}},
    {key:'cnfans',name:'Cnfans',mult:2.5,wait:1,chances:{top:0.70,ok:0.25,trash:0.05}}
  ];
  const BRANDS = ['Ralph Lauren','Nike','Adidas','Moncler','Gucci','Puma'];
  const CATEGORIES = ['Jacke','Schuhe','Hoodie','Shirt','Hose','Cap'];
  const QUALITY_MULT = {top:2.5, ok:1.2, trash:0.3};
  const PROMOS = [
    {key:'flyer',name:'Flyer',cost:15,mult:1.3,orders:4,desc:'+30% Umsatz für 4 Verkäufe'},
    {key:'tiktok',name:'TikTok Hype',cost:40,mult:1.6,orders:5,desc:'+60% Umsatz für 5 Verkäufe'},
    {key:'radio',name:'Radio Spot',cost:70,mult:2.0,orders:6,desc:'Doppelter Umsatz für 6 Verkäufe'}
  ];
  const SLOT_MACHINES = [
    {key:'cherry', name:'Cherry Rush', icon:'🍒', theme:'theme-cherry', bets:[5,10,20],
      pool:['🍒','🍒','🍒','🍋','🍋','🔔','⭐','💤','💤','💤'],
      mult:{'🍒':10,'🍋':15,'🔔':24,'⭐':39}, twoMult:1.4},
    {key:'diamond', name:'Diamond Machine', icon:'💎', theme:'theme-diamond', bets:[15,30,60],
      pool:['🍒','🍋','🍋','🔔','⭐','💎','💤','💤','💤','💤'],
      mult:{'🍒':16,'🍋':24,'🔔':39,'⭐':69,'💎':196}, twoMult:1.6},
    {key:'sevens', name:'Lucky Sevens', icon:'7️⃣', theme:'theme-sevens', bets:[50,100,200],
      pool:['🍋','🔔','⭐','💎','7️⃣','💤','💤','💤','💤','💤'],
      mult:{'🍋':14,'🔔':25,'⭐':42,'💎':84,'7️⃣':352}, twoMult:1.8},
    {key:'platin', name:'Platin Room', icon:'👑', theme:'theme-platin', bets:[1000,2500,5000],
      pool:['🔔','⭐','💎','💎','👑','💤','💤','💤','💤','💤','💤'],
      mult:{'🔔':9,'⭐':25,'💎':56,'👑':251}, twoMult:1.5},
    {key:'vip', name:'High Roller VIP', icon:'🃏', theme:'theme-vip', bets:[5000,10000,25000],
      pool:['⭐','💎','👑','🃏','💤','💤','💤','💤','💤','💤','💤','💤'],
      mult:{'⭐':24,'💎':64,'👑':240,'🃏':799}, twoMult:1.3}
  ];
  const BJ_RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const BJ_SUITS = ['♠','♥','♦','♣'];
  const BJ_CHIPS = [25,50,100,250];
  const ASSET_DEFS = [
    {key:'btc',name:'Bitcoin',symbol:'BTC',icon:'₿',start:180,vol:0.032},
    {key:'eth',name:'Ethereum',symbol:'ETH',icon:'Ξ',start:95,vol:0.038},
    {key:'bnb',name:'BNB',symbol:'BNB',icon:'🔶',start:40,vol:0.032},
    {key:'sol',name:'Solana',symbol:'SOL',icon:'◎',start:22,vol:0.052},
    {key:'xrp',name:'XRP',symbol:'XRP',icon:'✕',start:3,vol:0.045},
    {key:'ada',name:'Cardano',symbol:'ADA',icon:'🔷',start:2.5,vol:0.045},
    {key:'doge',name:'Dogecoin',symbol:'DOGE',icon:'🐕',start:1.2,vol:0.075},
    {key:'dot',name:'Polkadot',symbol:'DOT',icon:'⚫',start:8,vol:0.045},
    {key:'avax',name:'Avalanche',symbol:'AVAX',icon:'🔺',start:14,vol:0.052},
    {key:'ltc',name:'Litecoin',symbol:'LTC',icon:'Ⓛ',start:26,vol:0.038},
    {key:'shd',name:'Shadow Coin',symbol:'SHD',icon:'🧅',start:80,vol:0.035}
  ];
