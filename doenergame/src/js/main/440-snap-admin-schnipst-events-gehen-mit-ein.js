  // ================= 🫰 SNAP: Admin schnipst – Events gehen mit einer krassen Animation an =================
  const SNAP_DELAY=4600;
  function snapSeen(id){ try{ const l=JSON.parse(localStorage.getItem(SAVE_NS+'snapSeen')||'[]'); if(l.includes(id)) return true; l.push(id); localStorage.setItem(SAVE_NS+'snapSeen', JSON.stringify(l.slice(-30))); }catch(e){} return false; }
  function snapSound(){
    if(!soundOn) return; let c; try{ c=ctx(); if(c.state==='suspended') c.resume(); }catch(e){ return; }
    const t0=c.currentTime, out=c.createGain(); out.gain.value=0.9; out.connect(c.destination);
    const noise=(dur)=>{ const b=c.createBuffer(1, Math.floor(c.sampleRate*dur), c.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; const s=c.createBufferSource(); s.buffer=b; return s; };
    // Rauschen/Wind, das anschwillt (Rauch & Regenbogen)
    { const n=noise(2.7), f=c.createBiquadFilter(), g=c.createGain(); f.type='bandpass'; f.Q.value=0.8; f.frequency.setValueAtTime(300,t0); f.frequency.exponentialRampToValueAtTime(3800,t0+2.6); g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(0.35,t0+2.3); g.gain.exponentialRampToValueAtTime(0.0001,t0+2.72); n.connect(f); f.connect(g); g.connect(out); n.start(t0); }
    // Portal-Brummen
    { const o=c.createOscillator(), g=c.createGain(); o.type='sawtooth'; o.frequency.setValueAtTime(55,t0+0.9); o.frequency.exponentialRampToValueAtTime(220,t0+2.65); g.gain.setValueAtTime(0.0001,t0+0.9); g.gain.exponentialRampToValueAtTime(0.12,t0+2.4); g.gain.exponentialRampToValueAtTime(0.0001,t0+2.72); const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=900; o.connect(lp); lp.connect(g); g.connect(out); o.start(t0+0.9); o.stop(t0+2.8); }
    const T=t0+2.72;
    // SNAP – Fingerschnipsen (kurzer, harter Klick)
    { const n=noise(0.06), f=c.createBiquadFilter(), g=c.createGain(); f.type='highpass'; f.frequency.value=2500; g.gain.setValueAtTime(1.4,T); g.gain.exponentialRampToValueAtTime(0.001,T+0.06); n.connect(f); f.connect(g); g.connect(out); n.start(T); }
    // Boom
    { const o=c.createOscillator(), g=c.createGain(); o.type='sine'; o.frequency.setValueAtTime(120,T); o.frequency.exponentialRampToValueAtTime(28,T+1.4); g.gain.setValueAtTime(0.9,T); g.gain.exponentialRampToValueAtTime(0.001,T+1.6); o.connect(g); g.connect(out); o.start(T); o.stop(T+1.7); }
    // Donner-Knistern
    [0.25,0.9,1.5].forEach(d=>{ const n=noise(0.5), f=c.createBiquadFilter(), g=c.createGain(); f.type='lowpass'; f.frequency.value=1400; g.gain.setValueAtTime(0.0001,T+d); g.gain.exponentialRampToValueAtTime(0.5,T+d+0.03); g.gain.exponentialRampToValueAtTime(0.001,T+d+0.5); n.connect(f); f.connect(g); g.connect(out); n.start(T+d); });
    // Reveal-Akkord
    [261.6,329.6,392,523.3].forEach((fq,i)=>{ const o=c.createOscillator(), g=c.createGain(), R=t0+4.55+i*0.05; o.type='triangle'; o.frequency.value=fq; g.gain.setValueAtTime(0.0001,R); g.gain.exponentialRampToValueAtTime(0.09,R+0.05); g.gain.exponentialRampToValueAtTime(0.0001,R+1.6); o.connect(g); g.connect(out); o.start(R); o.stop(R+1.7); });
  }
  function snapPlay(sn){
    const old=document.getElementById('snapFx'); if(old) old.remove();
    const keys=(sn&&sn.keys)||[], evs=keys.map(k=>EV_ALL.find(e=>e.key===k)).filter(Boolean);
    const rnd=(a,b)=>a+Math.random()*(b-a);
    let smoke=''; for(let i=0;i<16;i++){ const a=i/16*Math.PI*2+rnd(-.2,.2), d=rnd(28,62); smoke+='<i style="--x:'+(Math.cos(a)*d).toFixed(1)+'vw;--y:'+(Math.sin(a)*d*0.9-10).toFixed(1)+'vh;--s:'+rnd(0.8,1.9).toFixed(2)+';--dl:'+rnd(0,0.35).toFixed(2)+'s"></i>'; }
    let sparks=''; for(let i=0;i<26;i++){ const a=rnd(0,Math.PI*2), d=rnd(20,75); sparks+='<i style="--x:'+(Math.cos(a)*d).toFixed(1)+'vw;--y:'+(Math.sin(a)*d).toFixed(1)+'vh;--dl:'+(2.75+rnd(0,0.5)).toFixed(2)+'s;--d:'+rnd(0.6,1.3).toFixed(2)+'s"></i>'; }
    const bolt=(x0,seed)=>{ let x=x0, y=0, p='M'+x+' 0'; for(let k=0;k<9;k++){ x+=((seed*(k+3)*37)%23)-11; y+=11+(k%3)*2; p+=' L'+x+' '+y; } return p; };
    const bolts='<svg class="snBolts" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="'+bolt(22,3)+'"/><path d="'+bolt(70,7)+'"/><path d="'+bolt(48,5)+'"/></svg>';
    const list=evs.length?evs.map((e,i)=>'<span style="--i:'+i+'">'+e.icon+' '+musEsc(e.name)+'</span>').join(''):'<span style="--i:0">⚡ Überraschung</span>';
    const f=document.createElement('div'); f.id='snapFx'; f.className='snapFx'+(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches?' calm':'');
    f.innerHTML='<div class="snSky"></div><div class="snBeam"></div><div class="snSmoke">'+smoke+'</div><div class="snPortal"><i></i><i></i></div><div class="snHand">🫰</div><div class="snWave"></div><div class="snWave w2"></div><div class="snFlash"></div><div class="snDark"></div>'+bolts+'<div class="snSparks">'+sparks+'</div><div class="snSkull">💀</div>'+
      '<div class="snReveal"><div class="snKick">'+musEsc(sn&&sn.text||'DER ADMIN HAT GESCHNIPST')+'</div><b class="snTitle" data-t="SNAP!">SNAP!</b><div class="snList">'+list+'</div>'+(sn&&sn.min?'<small>für '+sn.min+' Minuten · für alle Spieler</small>':'')+'</div>';
    document.body.appendChild(f);
    document.body.classList.add('snapShaking');
    snapSound(); try{ if(navigator.vibrate) navigator.vibrate([60,40,60,900,220]); }catch(e){}
    setTimeout(()=>{ document.body.classList.remove('snapShaking'); document.body.classList.add('snapDarkMode'); try{ if(navigator.vibrate) navigator.vibrate(260); }catch(e){} }, 2720);
    setTimeout(()=>{ document.body.classList.remove('snapDarkMode'); }, 4700);
    setTimeout(()=>{ f.classList.add('out'); }, 7400);
    setTimeout(()=>{ f.remove(); try{ evTick(); }catch(e){} }, 8100);
  }
  function snapCheckLive(d){
    const sn=d && d.snap; if(!sn || !sn.id || !sn.at) return;
    (sn.ids||[]).forEach(id=>{ if(!onSeenList().includes(id)) onMarkSeen(id); });
    if(Math.abs(Date.now()-sn.at)>20000) return;
    if(snapSeen(sn.id)) return;
    snapPlay(sn);
  }
  // Admin: Snap-Tab
  const admSnap={keys:['money4'], min:5, text:''};
  function admSnapHtml(){
    const esc=musEsc;
    let h=econCardHtml()+'<div class="admSec">🫰 Snap – Events mit Animation auslösen</div><p class="admHint" style="margin:0 0 10px">Bei allen Spielern läuft die Snap-Animation (Rauch, Regenbogen, Portal, Schnipsen, Blitze) – danach sind die gewählten Events sofort aktiv.</p>';
    h+='<div class="admSec">Events</div><div class="admChips">'+EV_ALL.map(e=>'<button class="admChip'+(admSnap.keys.includes(e.key)?' on':'')+'" data-snk="'+e.key+'">'+e.icon+' '+esc(e.name)+'</button>').join('')+'</div>';
    h+='<div class="admSec">Dauer</div>'+admChips([2,5,10,15,30].map(v=>({v, l:v+' Min'})), admSnap.min, 'snm');
    h+='<div class="admSec">Text (optional)</div><input id="admSnapTxt" maxlength="40" placeholder="DER ADMIN HAT GESCHNIPST" value="'+esc(admSnap.text)+'">';
    h+='<button class="admGo snapGo" id="admSnapGo"'+(admSnap.keys.length?'':' disabled')+'>🫰 SNAP für alle · '+admSnap.keys.length+' Event'+(admSnap.keys.length===1?'':'s')+'</button><button class="admGo ghost" id="admSnapPrev">👁️ Vorschau nur bei mir</button>';
    return h;
  }
  function admSnapBind(){
    try{ econCardBind(); }catch(e){}
    document.querySelectorAll('#adminBody [data-snk]').forEach(b=>b.onclick=()=>{ const k=b.dataset.snk, i=admSnap.keys.indexOf(k); if(i>=0) admSnap.keys.splice(i,1); else admSnap.keys.push(k); adminRender(); });
    document.querySelectorAll('#adminBody [data-snm]').forEach(b=>b.onclick=()=>{ admSnap.min=+b.dataset.snm; adminRender(); });
    el('admSnapTxt').oninput=()=>{ admSnap.text=el('admSnapTxt').value; };
    el('admSnapPrev').onclick=()=>snapPlay({keys:admSnap.keys, min:admSnap.min, text:admSnap.text.trim()});
    el('admSnapGo').onclick=()=>econGuard(admSnap.keys, admSnap.min, ()=>{ const keys=admSnap.keys.slice(); if(!keys.length) return; const now=Date.now();
      const add=keys.map((k,i)=>({id:'e'+now+'_'+i, key:k, start:now+SNAP_DELAY, end:now+SNAP_DELAY+admSnap.min*60000}));
      const cur=onLiveEvents(ON.live).filter(e=>!keys.includes(e.key));
      adminWrite({events:cur.concat(add), event:null, snap:{id:'s'+now, at:now, keys, ids:add.map(x=>x.id), min:admSnap.min, text:admSnap.text.trim().slice(0,40)}}, '🫰 SNAP! '+keys.length+' Event'+(keys.length===1?'':'s')+' für '+admSnap.min+' Min', '🫰'); });
  }
  // Admin: Auto-Events (Rotation)
  const admMini={init:false, on:true, every:90, dur:60, sets:[]};
  function admMiniInit(){ if(admMini.init) return; const c=miniCfg(); admMini.on=c.on!==false; admMini.every=c.every; admMini.dur=c.dur; admMini.sets=c.sets.map(s=>({n:s.n, keys:s.keys.slice()})); admMini.init=true; }
  function admMiniHtml(){ admMiniInit(); const esc=musEsc, m=admMini, c=miniCfg(), now=Date.now(), cur=miniNow(now), IV=c.every*60000, nxt=(Math.floor(now/IV)+1)*IV;
    let h='<div class="admCard"><p style="margin:0">'+(!miniOn()?'⏸️ Mini-Events sind <b>aus</b>':(cur?'🟢 Läuft: <b>'+esc(cur.set.n)+'</b> ('+cur.set.keys.map(k=>(EV_ALL.find(e=>e.key===k)||{}).icon).join(' ')+') – noch '+evMMSS(cur.end-now):'⏳ Nächstes Mini-Event in <b>'+evMMSS(nxt-now)+'</b>'))+'</p></div>';
    h+='<div class="admSec">Takt (alle … Minuten startet das nächste Set)</div>'+admChips([60,90,120,180,240].map(v=>({v,l:v+' Min'})), m.every, 'mie');
    h+='<div class="admSec">Dauer (so lange läuft ein Set)</div>'+admChips([30,45,60,90,120].map(v=>({v,l:v+' Min'})), m.dur, 'mid');
    h+='<div class="admSec">Sets <span>'+m.sets.length+'</span></div>';
    m.sets.forEach((s,i)=>{ h+='<div class="admMiniSet"><input data-msn="'+i+'" maxlength="24" value="'+esc(s.n)+'" placeholder="Name des Sets"><div class="admChips">'+EV_ALL.map(e=>'<button class="admChip'+(s.keys.includes(e.key)?' on':'')+'" data-msk="'+i+'|'+e.key+'">'+e.icon+' '+esc(e.name.replace(' (Sabrina)',''))+'</button>').join('')+'</div><div class="admPBtns"><button class="admPB take" data-msd="'+i+'">🗑️ Set löschen</button></div></div>'; });
    h+='<div class="admPBtns"><button class="admPB set" id="admMiniAdd">➕ Neues Set</button><button class="admPB give" id="admMiniSave">💾 Speichern</button></div>';
    h+='<div class="admPBtns"><button class="admPB '+(m.on?'zero':'give')+'" id="admMiniOnOff">'+(m.on?'⏸️ Mini-Events aus':'▶️ Mini-Events an')+'</button><button class="admPB take" id="admMiniStd">↩️ Standard</button></div>';
    h+='<p class="admHint">Die Sets laufen reihum: Set 1 → Set 2 → Set 3 → … Alle Events eines Sets starten gleichzeitig. Galaxy ist ein Spezial-Event und wird im Tab „Hack“ manuell gestartet.</p>';
    return h; }

  function omOrdered(){ try{ return ((omState&&omState.car&&omState.car.orders)||[]).filter(o=>o.state==='ordered'); }catch(e){ return []; } }
  function omDeliverAll(cb){ const n0=omOrdered().length; if(!n0){ showToast('🚘 Keine Bestellung unterwegs'); if(cb) cb(0); return; }
    omEnsure(f=>{ let n=0; try{ n=f.contentWindow.__omDeliver(); }catch(e){ console.warn(e); } showToast(n?('🚚 '+n+(n===1?' Auto':' Autos')+' geliefert – steht in der Garage'):'🚘 Nichts zu liefern'); try{ saveCurrentAccount(); }catch(e){} if(cb) cb(n); }); }
  function admCarsHtml(){ const L=omOrdered(), now=Date.now(), fmt=ms=>{ ms=Math.max(0,ms); const m=Math.ceil(ms/60000); return m>=1440?Math.floor(m/1440)+' d '+Math.floor(m%1440/60)+' h':m>=60?Math.floor(m/60)+' h '+m%60+' min':m+' min'; };
    return '<div class="admCard"><h3>🚘 Ömobile-Lieferungen</h3><p class="admHint">Setzt die Lieferzeit aller bestellten Autos auf „jetzt“. Sie landen sofort in der Garage und du bekommst die Liefer-Mail.</p>'+
      (L.length?'<div class="admList">'+L.map(o=>'<div class="admRow"><span>🚗 '+musEsc(String(o.car).toUpperCase())+'</span><b>noch '+fmt((o.eta||now)-now)+'</b></div>').join('')+'</div>':'<p class="admHint">Aktuell ist nichts unterwegs.</p>')+
      '<button class="admGo green" id="admCarGo"'+(L.length?'':' disabled')+'>🚚 Alle Autos jetzt liefern</button></div>'; }
  function admCarsBind(){ const b=el('admCarGo'); if(b) b.onclick=()=>{ b.disabled=true; b.textContent='Liefere…'; omDeliverAll(()=>setTimeout(adminRender,400)); }; }
  function admMiniBind(){ const box=el('adminBody'), m=admMini;
    box.querySelectorAll('[data-mie]').forEach(b=>b.onclick=()=>{ m.every=+b.dataset.mie; if(m.dur>m.every) m.dur=m.every; adminRender(); });
    box.querySelectorAll('[data-mid]').forEach(b=>b.onclick=()=>{ m.dur=Math.min(+b.dataset.mid, m.every); adminRender(); });
    box.querySelectorAll('[data-msn]').forEach(i=>i.oninput=()=>{ m.sets[+i.dataset.msn].n=i.value; });
    box.querySelectorAll('[data-msk]').forEach(b=>b.onclick=()=>{ const [i,k]=b.dataset.msk.split('|'), s=m.sets[+i], p=s.keys.indexOf(k); if(p>=0) s.keys.splice(p,1); else s.keys.push(k); adminRender(); });
    box.querySelectorAll('[data-msd]').forEach(b=>b.onclick=()=>{ m.sets.splice(+b.dataset.msd,1); adminRender(); });
    el('admMiniAdd').onclick=()=>{ m.sets.push({n:'Set '+(m.sets.length+1), keys:[]}); adminRender(); };
    el('admMiniOnOff').onclick=()=>{ m.on=!m.on; const sets=m.sets.filter(s=>s.keys.length); adminWrite({mini:{on:m.on, every:m.every, dur:m.dur, sets}}, m.on?'▶️ Mini-Events an':'⏸️ Mini-Events aus', '⏱️'); };
    el('admMiniStd').onclick=()=>{ admMini.init=false; adminWrite({mini:null}, '↩️ Standard-Sets wieder aktiv', '⏱️'); };
    el('admMiniSave').onclick=()=>{ const sets=m.sets.filter(s=>s.keys.length); if(!sets.length){ showToast('✏️ Mindestens ein Set mit Events füllen'); return; } m.sets=sets.map(s=>({n:s.n.trim()||'Set', keys:s.keys.slice()})); adminWrite({mini:{on:m.on, every:m.every, dur:m.dur, sets:m.sets}}, '⏱️ Mini-Events gespeichert: '+sets.length+' Set(s) alle '+m.every+' Min', '⏱️'); };
  }
  const admAuto={keys:null, every:30};
  function admAutoHtml(){
    const esc=musEsc, r=evRot(); if(admAuto.keys===null){ admAuto.keys = r ? r.keys.slice() : EVENTS.map(e=>e.key); admAuto.every = r ? r.every : 30; }
    let h='<div class="admSec">🔁 Automatische Events</div><p class="admHint" style="margin:0 0 8px">'+(r?(r.keys.length?'Eigene Rotation aktiv: '+r.keys.length+' Event'+(r.keys.length===1?'':'s')+' im Wechsel, alle '+r.every+' Min.':'⏸️ Automatische Events sind aus.'):'Standard-Rotation aktiv (Musik-Events zur vollen, andere zur halben Stunde).')+'</p>';
    h+='<div class="admSec">Welche Events kommen automatisch?</div><div class="admChips">'+EV_ALL.map(e=>'<button class="admChip'+(admAuto.keys.includes(e.key)?' on':'')+'" data-auk="'+e.key+'">'+e.icon+' '+esc(e.name)+(e.admin?' 👑':'')+'</button>').join('')+'</div>';
    h+='<div class="admSec">Alle wie viele Minuten?</div>'+admChips([{v:30,l:'Alle 30 Min'},{v:60,l:'Jede Stunde'}], admAuto.every, 'aue');
    const up=evUpcoming(4); h+='<div class="admSec">Als Nächstes</div>'+(up.length?up.map(u=>'<div class="evNext"><span>'+evClock(u.start)+' Uhr</span><span>'+u.ev.icon+' '+esc(u.ev.name)+'</span></div>').join(''):'<div class="admEmpty" style="padding:8px">Keine automatischen Events</div>');
    h+='<button class="admGo" id="admAutoSave">💾 Rotation speichern ('+admAuto.keys.length+')</button><div class="admPBtns"><button class="admPB set" id="admAutoStd">↩️ Standard</button><button class="admPB take" id="admAutoOff">⏸️ Alle aus</button></div>';
    return h;
  }
  function admAutoBind(){
    document.querySelectorAll('#adminBody [data-auk]').forEach(b=>b.onclick=()=>{ const k=b.dataset.auk, i=admAuto.keys.indexOf(k); if(i>=0) admAuto.keys.splice(i,1); else admAuto.keys.push(k); adminRender(); });
    document.querySelectorAll('#adminBody [data-aue]').forEach(b=>b.onclick=()=>{ admAuto.every=+b.dataset.aue; adminRender(); });
    el('admAutoSave').onclick=()=>{ const keys=EV_ALL.map(e=>e.key).filter(k=>admAuto.keys.includes(k)); adminWrite({rot:{keys, every:admAuto.every}}, keys.length?'🔁 Rotation gespeichert: '+keys.length+' Events alle '+admAuto.every+' Min':'⏸️ Automatische Events aus', '🔁'); };
    el('admAutoStd').onclick=()=>{ admAuto.keys=null; adminWrite({rot:null}, '↩️ Standard-Rotation wieder aktiv', '🔁'); };
    el('admAutoOff').onclick=()=>{ admAuto.keys=[]; adminWrite({rot:{keys:[], every:admAuto.every}}, '⏸️ Automatische Events aus', '⏸️'); };
  }
  async function adminWrite(patch, okText, logIcon){
    if(MODDED){ try{ Object.keys(patch).forEach(k=>{ MODLOC[k]=patch[k]; }); localStorage.setItem(SAVE_NS+'modloc', JSON.stringify(MODLOC)); onApplyLive(MODBASE); showToast(okText); sfxWin(); admLog(logIcon||'✅', okText.replace(/^\S+\s/,'')); }catch(e){ showToast('⚠️ Fehler: '+e.message); } return; }
    try{ await ON.fs.setDoc(ON.fs.doc(ON.db,'live','state'), patch, {merge:true}); showToast(okText); sfxWin(); admLog(logIcon||'✅', okText.replace(/^\S+\s/,'')); }
    catch(e){ showToast(e&&e.code==='permission-denied' ? '⛔ Keine Admin-Rechte' : '⚠️ Fehler: '+((e&&e.code)||'offline')); sfxError(); }
  }
  function admLiveSig(){ const d=ON.live||{}, now=Date.now(); return appsOffList().join(',')+'|'+JSON.stringify(d.rot||null)+JSON.stringify(d.mini||null)+'|'+onLiveEvents(d).map(e=>e.id).join(',')+'|'+(d.msg&&d.msg.until>now?d.msg.id:'')+'|'+(d.gift&&d.gift.until>now?d.gift.id:'')+'|'+(d.poll?d.poll.id+':'+d.poll.until:'')+'|'+abList().map(a=>a.id).join(',')+'|'+nwList().map(n=>n.id).join(',')+'|'+(d.evOff?1:0)+'|'+(d.skip?d.skip.until:'')+'|'+(d.equal?d.equal.id:''); }
  function admChips(list, cur, attr, cls){ return '<div class="admChips'+(cls?' '+cls:'')+'">'+list.map(x=>'<button class="admChip'+(String(x.v)===String(cur)?' on':'')+'" data-'+attr+'="'+x.v+'">'+x.l+'</button>').join('')+'</div>'; }
  function admTimeHtml(end, start){ const now=Date.now(), tot=Math.max(1,end-(start||now)); return '<span class="admT" data-end="'+end+'">'+evMMSS(end-now)+'</span><i class="admBar"><b data-end="'+end+'" data-tot="'+tot+'" style="width:'+Math.max(0,Math.min(100,(end-now)/tot*100))+'%"></b></i>'; }
  function adminTick(){
    if(currentApp!=='admin') return; const now=Date.now(); let expired=false;
    document.querySelectorAll('#adminBody .admT[data-end]').forEach(x=>{ const l=+x.dataset.end-now; if(l<=0) expired=true; x.textContent=evMMSS(l); });
    document.querySelectorAll('#adminBody .admBar b[data-end]').forEach(x=>{ x.style.width=Math.max(0,Math.min(100,(+x.dataset.end-now)/(+x.dataset.tot)*100))+'%'; });
    if(expired) adminRender();
  }
  setInterval(adminTick, 1000);
  // ---- Admin: Spieler verwalten (Geld geben / abziehen / setzen, sperren) ----
  const admP = {list:null, banned:new Set(), loading:false, sel:null, amt:'', note:'', q:'', at:0};
  async function admPLoad(force){
    if(admP.loading || (!force && admP.list && Date.now()-admP.at<30000)) return;
    admP.loading=true;
    try{
      const F=ON.fs;
      const [lb, bn]=await Promise.all([F.getDocs(F.query(F.collection(ON.db,'leaderboard'), F.orderBy('money','desc'), F.limit(100))), F.getDocs(F.collection(ON.db,'banned'))]);
      admP.list=lb.docs.map(d=>Object.assign({uid:d.id}, d.data()));
      admP.banned=new Set(bn.docs.map(d=>d.id)); admP.at=Date.now();
    }catch(e){ admP.at=Date.now(); admP.list=admP.list||[]; showToast('⚠️ Spielerliste: '+((e&&e.code)||'Fehler')); }
    admP.loading=false;
    if(currentApp==='admin' && admTab==='players') adminRender();
  }
  async function admPSearch(raw){
    const name=String(raw||'').trim().replace(/^@/,'').toLowerCase(); if(!name) return;
    try{
      const F=ON.fs, u=await F.getDoc(F.doc(ON.db,'usernames',name));
      if(!u.exists()){ showToast('🔍 @'+name+' nicht gefunden'); return; }
      const uid=u.data().uid, lb=await F.getDoc(F.doc(ON.db,'leaderboard',uid)), bn=await F.getDoc(F.doc(ON.db,'banned',uid));
      admP.sel=Object.assign({uid, username:name, money:null, rebirth:null}, lb.exists()?lb.data():{}, {banned:bn.exists()});
      adminRender();
    }catch(e){ showToast('⚠️ Suche fehlgeschlagen: '+((e&&e.code)||'')); }
  }
  async function admPOp(mode, amount){
    const p=admP.sel; if(!p) return; const F=ON.fs, note=admP.note.trim().slice(0,60);
    try{
      await F.addDoc(F.collection(ON.db,'adminOps'), {toUid:p.uid, toName:p.username, mode, amount, note, at:Date.now(), applied:false});
      const cur=p.money||0, nm = mode==='set' ? Math.max(0,amount) : Math.max(0, cur+amount);
      if(!p.banned && p.money!=null) await F.setDoc(F.doc(ON.db,'leaderboard',p.uid), {money:Math.floor(nm), updatedAt:Date.now()}, {merge:true}).catch(()=>{});
      p.money=nm; const row=(admP.list||[]).find(x=>x.uid===p.uid); if(row) row.money=nm;
      const txt = mode==='set' ? '@'+p.username+': Kontostand auf '+fmtMoney(amount)+' gesetzt' : amount>=0 ? '@'+p.username+' +'+fmtMoney(amount)+' gegeben' : '@'+p.username+' '+fmtMoney(-amount)+' abgezogen';
      showToast('👑 '+txt); admLog(mode==='set'?'🟰':amount>=0?'➕':'➖', txt+(note?' ('+note+')':'')); sfxWin();
      admP.amt=''; adminRender();
    }catch(e){ showToast(e&&e.code==='permission-denied'?'⛔ Keine Admin-Rechte (Regeln aktualisiert?)':'⚠️ Fehler: '+((e&&e.code)||'')); sfxError(); }
  }
  async function admPBan(ban){
    const p=admP.sel; if(!p) return; const F=ON.fs;
    try{
      if(ban){ await F.setDoc(F.doc(ON.db,'banned',p.uid), {username:p.username, at:Date.now()}); await F.deleteDoc(F.doc(ON.db,'leaderboard',p.uid)).catch(()=>{}); admP.banned.add(p.uid); admP.list=(admP.list||[]).filter(x=>x.uid!==p.uid); }
      else { await F.deleteDoc(F.doc(ON.db,'banned',p.uid)); await F.deleteDoc(F.doc(ON.db,'chatWarn',p.uid)).catch(()=>{}); admP.banned.delete(p.uid); }
      p.banned=ban; const txt='@'+p.username+(ban?' gesperrt & von der Rangliste entfernt':' entsperrt');
      showToast((ban?'🚫 ':'✅ ')+txt); admLog(ban?'🚫':'✅', txt); adminRender();
    }catch(e){ showToast(e&&e.code==='permission-denied'?'⛔ Keine Admin-Rechte (Regeln aktualisiert?)':'⚠️ Fehler: '+((e&&e.code)||'')); sfxError(); }
  }
  function admPlayersHtml(){
    const esc=musEsc, p=admP.sel; admPLoad(false);
    let h='<div class="admSec">Spieler suchen</div><div class="admSearch"><div class="olAt"><span>@</span><input id="admPq" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="username" value="'+esc(admP.q)+'"></div><button class="admMini gold" id="admPsearch">Suchen</button></div>';
    if(p){
      h+='<div class="admCard admPCard"><div class="admHead"><div class="admAv cl">'+esc(p.username.charAt(0).toUpperCase())+'</div><div class="admWho"><b>@'+esc(p.username)+(p.banned?' <span class="admBan">GESPERRT</span>':'')+'</b><small>'+(p.money!=null?'💰 '+fmtMoney(p.money)+' · Rebirth '+(p.rebirth||0):'Nicht auf der Rangliste')+'</small></div><button class="admLink muted" id="admPclose">✕</button></div>'+
        '<div class="admSec">Betrag</div><input id="admPamt" autocomplete="off" placeholder="z. B. 1M, 5B oder 0" value="'+esc(admP.amt)+'">'+
        '<div class="admChips">'+['100k','1M','100M','1B','1T'].map(q=>'<button class="admChip" data-pq="'+q+'">'+q+'</button>').join('')+'</div>'+
        '<input id="admPnote" maxlength="60" placeholder="Grund (optional, sieht der Spieler)" value="'+esc(admP.note)+'">'+
        '<div class="admPBtns"><button class="admPB give" data-pop="give">➕ Geben</button><button class="admPB take" data-pop="take">➖ Abziehen</button><button class="admPB set" data-pop="set">🟰 Setzen</button><button class="admPB zero" data-pop="zero">0 € setzen</button></div>'+
        '<div class="admPBtns"><button class="admPB give" data-psh="give">💎 + Shards</button><button class="admPB take" data-psh="take">💎 − Shards</button><button class="admPB set" data-psh="set">💎 = Shards</button></div>'+
        admInvHtml()+
        (p.banned?'<button class="admGo ghost" id="admPunban">✅ Entsperren</button>':'<button class="admGo danger" id="admPban">🚫 Sperren & von Rangliste entfernen</button>')+
        '<p class="admHint">Geld-Änderungen kommen an, sobald der Spieler online ist. Die Rangliste wird sofort angepasst.</p></div>';
    }
    h+='<div class="admSec">Rangliste · Top 100<button class="admMini" id="admPreload">↻</button></div>';
    if(!admP.list) h+='<div class="admEmpty">Lade …</div>';
    else if(!admP.list.length) h+='<div class="admEmpty">Noch keine Spieler</div>';
    else h+='<div class="admList">'+admP.list.map((r,i)=>'<button class="admPRow'+(p&&p.uid===r.uid?' on':'')+'" data-puid="'+esc(r.uid)+'"><span class="olPos">'+(i+1)+'</span><span class="olName"><b>@'+esc(r.username||'?')+'</b><small>Rebirth '+(r.rebirth||0)+'</small></span><span class="olMoney">'+fmtMoney(r.money||0)+'</span></button>').join('')+'</div>';
    if(admP.banned.size) h+='<p class="admHint">Gesperrt: '+admP.banned.size+' Spieler</p>';
    return h;
  }
  function admPlayersBind(){
    el('admPq').oninput=()=>{ admP.q=el('admPq').value; };
    el('admPq').onkeydown=ev=>{ if(ev.key==='Enter') admPSearch(admP.q); };
    el('admPsearch').onclick=()=>admPSearch(admP.q);
    el('admPreload').onclick=()=>admPLoad(true);
    document.querySelectorAll('#adminBody [data-psh]').forEach(b=>b.onclick=()=>admPShard(b.dataset.psh));
    document.querySelectorAll('#adminBody [data-puid]').forEach(b=>b.onclick=()=>{ const r=admP.list.find(x=>x.uid===b.dataset.puid); if(r){ admP.sel=Object.assign({}, r, {banned:admP.banned.has(r.uid)}); admP.amt=''; adminRender(); el('adminBody').scrollTop=0; } });
    if(!admP.sel) return;
    el('admPclose').onclick=()=>{ admP.sel=null; adminRender(); };
    admInvBind();
    el('admPamt').oninput=()=>{ admP.amt=el('admPamt').value; };
    el('admPnote').oninput=()=>{ admP.note=el('admPnote').value; };
    document.querySelectorAll('#adminBody [data-pq]').forEach(b=>b.onclick=()=>{ admP.amt=b.dataset.pq; el('admPamt').value=admP.amt; });
    document.querySelectorAll('#adminBody [data-pop]').forEach(b=>b.onclick=()=>{
      const k=b.dataset.pop, p=admP.sel, a=parseAmt(admP.amt);
      if(k==='zero') return clAsk('Kontostand auf 0 €?', '@'+p.username+' wird beim nächsten Online-Start auf 0 € gesetzt.', [{label:'Auf 0 € setzen', cls:'danger', fn:()=>admPOp('set',0)},{label:'Abbrechen', cls:'ghost'}]);
      if(!(a>=0) || (k!=='set' && !(a>0))){ showToast('✏️ Gültigen Betrag eingeben'); return; }
      const amt=Math.round(a*100)/100;
      const label = k==='give' ? '+'+fmtMoney(amt)+' an @'+p.username+' geben?' : k==='take' ? fmtMoney(amt)+' von @'+p.username+' abziehen?' : 'Kontostand von @'+p.username+' auf '+fmtMoney(amt)+' setzen?';
      clAsk('Bestätigen', label, [{label:'Ja, ausführen', cls:k==='give'?'green':k==='take'?'danger':'', fn:()=>admPOp(k==='set'?'set':'add', k==='take'?-amt:amt)},{label:'Abbrechen', cls:'ghost'}]);
    });
    if(el('admPban')) el('admPban').onclick=()=>clAsk('@'+admP.sel.username+' sperren?', 'Der Spieler wird von der Rangliste entfernt und kann nicht mehr auf die Rangliste oder Geld senden.', [{label:'🚫 Sperren', cls:'danger', fn:()=>admPBan(true)},{label:'Abbrechen', cls:'ghost'}]);
    if(el('admPunban')) el('admPunban').onclick=()=>admPBan(false);
  }

  function adminRender(){
    const box=el('adminBody'); if(!box || currentApp!=='admin') return;
    const esc=musEsc;
    if(MODDED){ ON.admin=true; if(!ON.user) ON.user={uid:'modded-local', displayName:'Modded-Admin', email:'ohne Anmeldung (lokal)'}; if(!ON.app) ON.app={}; if(!ON.auth) ON.auth={}; if(!ON.live){ ON.live=Object.assign({}, MODLOC); } }
    if(!onEnabled()){ box.innerHTML='<div class="admCard admCenter"><div class="admBigIco">🔌</div><h3>Noch nicht eingerichtet</h3><p>Trage deine Firebase-Daten oben im Skript bei ONLINE_CONFIG ein. Bis dahin läuft das Spiel normal offline.</p></div>'; return; }
    if(!ON.app || !ON.auth){ box.innerHTML='<div class="admCard admCenter"><div class="admBigIco">⏳</div><h3>Verbinde …</h3><p>'+(ON.err==='offline'?'Keine Verbindung – bist du online?':'Einen Moment.')+'</p></div>'; return; }
    if(!ON.user){
      box.innerHTML='<div class="admCard admCenter"><div class="admBigIco">👑</div><h3>Admin-Login</h3><p>Nur eingetragene Admins können Events starten.</p><button class="admGo" id="admLogin"><span class="gIco">G</span>Mit Google anmelden</button><p class="admHint">Funktioniert nur auf deiner Netlify-Seite.</p></div>';
      el('admLogin').onclick=()=>{ ON.au.signInWithPopup(ON.auth, new ON.au.GoogleAuthProvider()).catch(e=>showToast('⚠️ Login fehlgeschlagen: '+((e&&e.code)||''))); };
      return;
    }
    const nm=ON.user.displayName||ON.user.email||'Admin';
    const head='<div class="admHead"><div class="admAv">'+esc(nm.trim().charAt(0).toUpperCase())+'</div><div class="admWho"><b>'+esc(nm)+(ON.admin?' <span class="admBadge">👑 Admin</span>':'')+'</b><small>'+esc(ON.user.email||'')+'</small></div><button class="admLink" id="admLogout">Abmelden</button></div>';
    if(!ON.admin){
      box.innerHTML=head+'<div class="admCard"><h3>Noch kein Admin</h3><p>Lege in Firestore die Sammlung <b>admins</b> an und darin ein Dokument mit genau dieser ID. Danach die Seite neu laden.</p><div class="admUid">'+esc(ON.user.uid)+'</div><button class="admGo ghost" id="admCopy">UID kopieren</button></div>';
      el('admCopy').onclick=()=>{ try{ navigator.clipboard.writeText(ON.user.uid); showToast('📋 UID kopiert'); }catch(e){} };
      el('admLogout').onclick=()=>ON.au.signOut(ON.auth);
      return;
    }
    const d=ON.live||{}, now=Date.now(), evs=onLiveEvents(d), msg=d.msg&&d.msg.until>now?d.msg:null, gift=d.gift&&d.gift.until>now?d.gift:null;
    let h=head+'<div class="admStats">'+
      '<button class="admStat'+(evs.length?' on':'')+'" data-atab="events"><span>⚡</span><b>'+evs.length+'</b><small>Events live</small></button>'+
      '<button class="admStat'+(msg?' on':'')+'" data-atab="msg"><span>📢</span><b>'+(msg?'Aktiv':'—')+'</b><small>Nachricht</small></button>'+
      '<button class="admStat'+(gift?' on':'')+'" data-atab="gift"><span>🎁</span><b>'+(gift?fmtMoney(gift.amount):'—')+'</b><small>Geschenk</small></button>'+
      '<button class="admStat'+(pollCur()&&pollCur().until>now?' on':'')+'" data-atab="poll"><span>📊</span><b>'+(pollCur()&&pollCur().until>now?'Live':'—')+'</b><small>Umfrage</small></button></div>'+
      showRunBar()+admNavHtml();
    if(admTab==='events'){
      h+=admBoostHtml();
      { const all=evListAll().filter(c=>!c.own); h+='<div class="admSec">Alles, was gerade läuft <span>'+all.length+'</span></div>'+(all.length?'<div class="admChips">'+all.map(c=>'<span class="admChip on">'+c.ev.icon+' '+esc(c.ev.name)+' · '+evMMSS(c.end-Date.now())+(c.admin?' 👑':c.id&&String(c.id).startsWith('slot')?' 🔁':'')+'</span>').join('')+'</div>':'<div class="admEmpty" style="padding:8px">Gerade läuft kein Event</div>')+'<button class="admGo danger" id="admAllOff">⛔ Alle aktiven Events aus (auch automatische)</button>'+(evAllOff()?'<p class="admHint">⛔ Events sind komplett aus (Tab 📱 Apps)</p>':''); }
      h+='<div class="admSec">Gerade live'+(evs.length>1?'<button class="admMini red" id="admStopAll">Alle stoppen</button>':'')+'</div>';
      h+= evs.length ? '<div class="admList">'+evs.map(e=>{ const ev=EV_ALL.find(x=>x.key===e.key); return '<div class="admLiveEv"><span class="aiIco">'+ev.icon+'</span><span class="aiTxt"><b>'+esc(ev.name)+'</b><small>'+esc(ev.desc)+'</small>'+admTimeHtml(e.end, e.start)+'</span><button class="admStop" data-stop="'+esc(e.id)+'">Stopp</button></div>'; }).join('')+'</div>'
        : '<div class="admEmpty">Keine Admin-Events aktiv</div>';
      h+='<div class="admSec">Neue Events starten <span>'+admSel.evs.length+' gewählt</span></div>';
      ADM_GROUPS.forEach(g=>{
        h+='<div class="admGroup">'+g.t+(g.note?'<small>'+g.note+'</small>':'')+'</div><div class="admList">'+g.keys.map(k=>{ const e=EV_ALL.find(x=>x.key===k); const on=admSel.evs.includes(k), live=evs.some(x=>x.key===k);
          return '<button class="admItem'+(on?' on':'')+'" data-aev="'+k+'"><span class="aiIco">'+e.icon+'</span><span class="aiTxt"><b>'+esc(e.name)+(live?' <i class="live">LIVE</i>':'')+'</b><small>'+esc(e.desc)+'</small></span><span class="aiBox"></span></button>'; }).join('')+'</div>';
      });
      h+='<div class="admSec">Dauer</div>'+admChips(ADM_EV_MIN.map(m=>({v:m,l:admMinLabel(m)})), admSel.evMin, 'amin', 'scroll')+
        '<label class="admCustom"><span>Eigene Dauer</span><input type="number" id="admMinIn" min="1" max="240" inputmode="numeric" value="'+admSel.evMin+'"><span>Min</span></label>'+
        '<button class="admGo" id="admEvGo"'+(admSel.evs.length?'':' disabled')+'></button><p class="admHint">Läuft ein gewähltes Event schon, wird es mit der neuen Dauer neu gestartet. Mehrere Geld-Events: es zählt der höchste Multiplikator.</p>';
    } else if(admTab==='msg'){
      if(msg) h+='<div class="admSec">Aktuelle Nachricht</div><div class="admCard admCur"><div class="admPrev sm"><div class="asText st-'+esc(msg.style||'white')+'">'+asHtml(msg.text, msg.style||'white')+'</div></div><div class="admCurRow"><small>Empfangbar noch <span class="admT" data-end="'+msg.until+'">'+evMMSS(msg.until-now)+'</span></small><button class="admStop" id="admMsgStop">Löschen</button></div></div>';
      h+='<div class="admSec">Neue Nachricht <span id="admMsgCnt">'+admSel.msg.length+'/120</span></div><textarea id="admMsgText" maxlength="120" placeholder="z. B. Heute 20 Uhr: 4X Money für alle!">'+esc(admSel.msg)+'</textarea>'+
        '<div class="admSec">Farbe</div><div class="admSw">'+AS_STYLES.map(st=>'<button class="admSwB'+(admSel.style===st.k?' on':'')+'" data-ast="'+st.k+'" aria-label="'+st.l+'"><i class="sw-'+st.k+'"'+(st.c?' style="background:'+st.c+'"':'')+'></i><small>'+st.l+'</small></button>').join('')+'</div>'+
        '<div class="admSec">Vorschau</div><div class="admPrev"><span class="asTag">👑 ADMIN</span><div class="asText st-'+admSel.style+'" id="admPrevText">'+asHtml(admSel.msg||'Dein Text erscheint so im Spiel', admSel.style)+'</div></div>'+
        '<div class="admSec">Empfangbar für</div>'+admChips(ADM_MSG_MIN, admSel.msgMin, 'amsg')+
        '<p class="admHint">'+(+admSel.msgMin<1?'🔴 Live: Der Text erscheint ca. 6 Sekunden bei allen, die gerade im Spiel sind. Wer nicht online ist, verpasst ihn.':'Jeder Spieler sieht den Text einmal – auch wer das Spiel erst in dieser Zeit öffnet.')+'</p>'+
        '<button class="admGo" id="admMsgGo">📨 Senden</button>';
    } else if(admTab==='gift'){
      if(gift) h+='<div class="admSec">Aktuelles Geschenk</div><div class="admCard admCur"><div class="admCurRow"><b class="admGiftAmt">🎁 '+fmtMoney(gift.amount)+'</b>'+(gift.text?'<small>„'+esc(gift.text)+'“</small>':'')+'<button class="admStop" id="admGiftStop">Beenden</button></div></div>';
      h+='<div class="admSec">Betrag</div><input id="admGiftAmt" autocomplete="off" placeholder="z. B. 50k oder 1M" value="'+esc(admSel.giftAmt)+'">'+
        '<div class="admChips">'+ADM_GIFT_QUICK.map(q=>'<button class="admChip" data-aq="'+q+'">'+q+'</button>').join('')+'</div>'+
        '<div class="admSec">Text (optional)</div><input id="admGiftText" maxlength="60" placeholder="z. B. Danke fürs Spielen" value="'+esc(admSel.giftText)+'">'+
        '<div class="admSec">Vorschau</div><div class="admPrev"><span class="asTag">🎁 GESCHENK VOM ADMIN</span><div class="asText st-green gift" id="admGiftPrev"></div></div>'+
        '<p class="admHint">Wird jedem Account einmal automatisch gutgeschrieben – auch wer erst später online kommt.</p>'+
        '<button class="admGo green" id="admGiftGo">🎁 Verschenken</button>'+admEqHtml();
    } else if(admTab==='show'){
      h+=admShowHtml();
    } else if(admTab==='poll'){
      h+=admPollHtml();
    } else if(admTab==='cars'){
      h+=admCarsHtml();
    } else if(admTab==='mini'){
      h+=admMiniHtml();
    } else if(admTab==='auto'){
      h+=admAutoHtml();
    } else if(admTab==='snap'){
      h+=admSnapHtml();
    } else if(admTab==='filter'){
      h+=admFilterHtml();
    } else if(admTab==='news'){
      h+=admUpdHtml()+admWxHtml()+admNewsHtml();
    } else if(/^dev/.test(admTab)){
      h+=devHtml();
    } else if(admTab==='hack'){
      h+=admHackHtml();
    } else if(admTab==='apps'){
      h+=admAppsHtml();
    } else if(admTab==='players'){
      h+=admPlayersHtml();
    } else {
      const log=admLogList();
      h+='<div class="admSec">Letzte Aktionen'+(log.length?'<button class="admMini" id="admLogClr">Leeren</button>':'')+'</div>'+
        (log.length?'<div class="admList">'+log.slice(0,40).map(x=>'<div class="admLogRow"><span class="aiIco">'+esc(x.i)+'</span><span class="aiTxt"><b>'+esc(x.x)+'</b><small>'+new Date(x.t).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+' Uhr</small></span></div>').join('')+'</div>':'<div class="admEmpty">Noch keine Aktionen</div>');
    }
    box.innerHTML=h;
    el('admLogout').onclick=()=>ON.au.signOut(ON.auth);
    if(admTab==='hack') try{ admHackBind(); }catch(_){}
    if(admTab==='news') try{ admUpdBind(); admWxBind(); admNewsBind(); }catch(_){}
    if(/^dev/.test(admTab)) try{ devBind(); }catch(e){ console.warn('dev', e); }
    box.querySelectorAll('[data-atab]').forEach(b=>b.onclick=()=>{ admTab=b.dataset.atab; adminRender(); });
    showRunBind();
    if(admTab==='apps') admAppsBind();
    if(admTab==='filter') admFilterBind();
    if(admTab==='auto') admAutoBind();
    if(admTab==='mini') admMiniBind();
    if(admTab==='cars') admCarsBind();
    if(admTab==='snap') admSnapBind();
    if(admTab==='events'){
      const goTxt=()=>{ const n=admSel.evs.length; el('admEvGo').textContent = n ? (n===1?'Event':n+' Events')+' starten · '+admMinLabel(admSel.evMin) : 'Event auswählen'; el('admEvGo').disabled=!n; };
      goTxt();
      box.querySelectorAll('[data-aev]').forEach(b=>b.onclick=()=>{ const k=b.dataset.aev, i=admSel.evs.indexOf(k); if(i>=0) admSel.evs.splice(i,1); else admSel.evs.push(k); adminRender(); });
      box.querySelectorAll('[data-amin]').forEach(b=>b.onclick=()=>{ admSel.evMin=+b.dataset.amin; adminRender(); });
      el('admMinIn').oninput=()=>{ const v=Math.round(+el('admMinIn').value); if(v>=1 && v<=240){ admSel.evMin=v; goTxt(); box.querySelectorAll('[data-amin]').forEach(x=>x.classList.toggle('on', +x.dataset.amin===v)); } };
      el('admEvGo').onclick=()=>{
        const keys=admSel.evs.slice(); if(!keys.length) return; const now=Date.now();
        const cur=onLiveEvents(ON.live).filter(e=>!keys.includes(e.key));
        const add=keys.map((k,i)=>({id:'e'+now+'_'+i, key:k, start:now, end:now+admSel.evMin*60000}));
        const names=keys.map(k=>{ const e=EV_ALL.find(x=>x.key===k); return e.icon+' '+e.name; }).join(', ');
        adminWrite({events:cur.concat(add), event:null}, '⚡ '+names+' für '+admMinLabel(admSel.evMin)+' gestartet', '⚡');
      };
      box.querySelectorAll('[data-stop]').forEach(b=>b.onclick=()=>{ const id=b.dataset.stop, e=onLiveEvents(ON.live).find(x=>x.id===id), ev=e&&EV_ALL.find(x=>x.key===e.key);
        adminWrite({events:onLiveEvents(ON.live).filter(x=>x.id!==id), event:null}, '⏹️ '+(ev?ev.name:'Event')+' gestoppt', '⏹️'); });
      if(el('admStopAll')) el('admStopAll').onclick=()=>adminWrite({events:[], event:null}, '⏹️ Alle Events gestoppt', '⏹️');
      if(el('admAllOff')) el('admAllOff').onclick=admAllActiveOff;
    } else if(admTab==='msg'){
      el('admMsgText').oninput=()=>{ admSel.msg=el('admMsgText').value; el('admMsgCnt').textContent=admSel.msg.length+'/120'; el('admPrevText').innerHTML=asHtml(admSel.msg||'Dein Text erscheint so im Spiel', admSel.style); };
      box.querySelectorAll('[data-ast]').forEach(b=>b.onclick=()=>{ admSel.style=b.dataset.ast; box.querySelectorAll('[data-ast]').forEach(x=>x.classList.toggle('on', x===b)); const p=el('admPrevText'); p.className='asText st-'+admSel.style; p.innerHTML=asHtml(admSel.msg||'Dein Text erscheint so im Spiel', admSel.style); });
      box.querySelectorAll('[data-amsg]').forEach(b=>b.onclick=()=>{ admSel.msgMin=+b.dataset.amsg; box.querySelectorAll('[data-amsg]').forEach(x=>x.classList.toggle('on', x===b)); const h=box.querySelector('.admHint'); if(h && b.closest('.admChips') && box.querySelector('#admMsgGo')) h.textContent=(admSel.msgMin<1?'🔴 Live: Der Text erscheint ca. 6 Sekunden bei allen, die gerade im Spiel sind. Wer nicht online ist, verpasst ihn.':'Jeder Spieler sieht den Text einmal – auch wer das Spiel erst in dieser Zeit öffnet.'); });
      if(el('admMsgStop')) el('admMsgStop').onclick=()=>adminWrite({msg:null}, '🗑️ Nachricht gelöscht', '🗑️');
      el('admMsgGo').onclick=()=>{ const t=admSel.msg.trim(); if(!t){ showToast('✏️ Erst Text eingeben'); return; } admSel.msg=''; adminWrite({msg:{id:'m'+Date.now(), text:t.slice(0,120), style:admSel.style, until:Date.now()+admSel.msgMin*60000, live:admSel.msgMin<1}}, '📢 Nachricht gesendet: „'+t.slice(0,40)+'“', '📢'); };
    } else if(admTab==='gift'){
      const prev=()=>{ const a=parseAmt(admSel.giftAmt); el('admGiftPrev').textContent=(a>0?'+'+fmtMoney(a):'+0')+(admSel.giftText.trim()?' – '+admSel.giftText.trim():''); };
      prev();
      el('admGiftAmt').oninput=()=>{ admSel.giftAmt=el('admGiftAmt').value; prev(); };
      el('admGiftText').oninput=()=>{ admSel.giftText=el('admGiftText').value; prev(); };
      box.querySelectorAll('[data-aq]').forEach(b=>b.onclick=()=>{ admSel.giftAmt=b.dataset.aq; el('admGiftAmt').value=admSel.giftAmt; prev(); });
      if(el('admGiftStop')) el('admGiftStop').onclick=()=>adminWrite({gift:null}, '⏹️ Geschenk beendet', '⏹️');
      el('admGiftGo').onclick=()=>{ const a=parseAmt(admSel.giftAmt); if(!(a>0)){ showToast('✏️ Gültigen Betrag eingeben'); return; }
        const tx=admSel.giftText.trim().slice(0,60); admSel.giftAmt=''; admSel.giftText='';
        adminWrite({gift:{id:'g'+Date.now(), amount:Math.round(a*100)/100, text:tx, until:Date.now()+7*86400000}}, '🎁 '+fmtMoney(a)+' an alle verschenkt', '🎁'); };
      admEqBind();
    } else if(admTab==='show') admShowBind();
    else if(admTab==='poll') admPollBind();
    else if(admTab==='players') admPlayersBind();
    else if(el('admLogClr')) el('admLogClr').onclick=()=>{ try{ localStorage.removeItem(SAVE_NS+'admLog'); }catch(e){} adminRender(); };
  }

