  // ================= ONLINE: Live-Events & Nachrichten vom Admin (Firebase, kostenlos) =================
  // Läuft komplett optional: Ohne Internet oder ohne ONLINE_CONFIG spielt man ganz normal offline weiter.
  const FB_SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const ON = { A:null, app:null, db:null, fs:null, auth:null, au:null, user:null, admin:false, live:null, connected:false, loading:false, authLoading:false, err:'' };
  function onEnabled(){ return MODDED || (!!(ONLINE_CONFIG && ONLINE_CONFIG.apiKey && ONLINE_CONFIG.projectId) && hostOk()); }
  async function onInit(){
    if(!onEnabled() || ON.app) return;
    if(ON.loading){ while(ON.loading) await new Promise(r=>setTimeout(r,80)); return; }
    ON.loading=true;
    try{
      const [A,F]=await Promise.all([import(FB_SDK+'firebase-app.js'), import(FB_SDK+'firebase-firestore.js')]);
      ON.A=A; ON.app=A.initializeApp(ONLINE_CONFIG); ON.fs=F; ON.db=F.getFirestore(ON.app);
      F.onSnapshot(F.doc(ON.db,'live','state'),
        snap=>{ ON.connected=true; ON.err=''; onApplyLive(snap.exists()?snap.data():{}); onStatus(); },
        err=>{ ON.connected=false; ON.err=(err&&err.code)||'Fehler'; onStatus(); });
    }catch(e){ ON.app=null; ON.err='offline'; }
    ON.loading=false; onStatus();
  }
  window.addEventListener('online', ()=>{ if(!ON.app) onInit().then(()=>clActivate()); });
  async function onAuthMod(){
    await onInit(); if(!ON.app) return false;
    if(!ON.au){ try{ ON.au=await import(FB_SDK+'firebase-auth.js'); }catch(e){ return false; } }
    return true;
  }
  // Admin-Anmeldung (eigene Sitzung, unabhängig von den Spieler-Accounts)
  async function onAuthInit(){
    if(ON.auth || ON.authLoading) return;
    ON.authLoading=true;
    try{
      if(await onAuthMod()){
        ON.auth=ON.au.getAuth(ON.app);
        ON.au.onAuthStateChanged(ON.auth, async user=>{
          ON.user=user; ON.admin=false;
          if(user){ try{ const d=await ON.fs.getDoc(ON.fs.doc(ON.db,'admins',user.uid)); ON.admin=d.exists(); }catch(e){ ON.admin=false; } }
          adminRender();
        });
      }
    }catch(e){ ON.err='auth'; }
    ON.authLoading=false; adminRender();
  }
  // Admin-Events aus der Datenbank (mehrere gleichzeitig möglich)
  function onLiveEvents(d){
    const now=Date.now(); let arr=Array.isArray(d&&d.events)?d.events.slice():[];
    if(d && d.event && d.event.key && d.event.id) arr.push(Object.assign({}, d.event)); // altes Format
    try{ if(d===ON.live) arr=arr.concat(schedEvents()); }catch(_){}
    return arr.filter(e=>e && e.key && e.id && e.end>now && EV_ALL.some(x=>x.key===e.key));
  }
  let MODBASE={}; const MODLOC=(()=>{ try{ return JSON.parse(localStorage.getItem(SAVE_NS+'modloc')||'{}')||{}; }catch(e){ return {}; } })();
  function onApplyLive(d){
    if(MODDED){ MODBASE=d||{}; d=Object.assign({}, MODBASE, MODLOC); }
    const prevSig=admLiveSig(), prevOff=appsOffList().join(',');
    ON.live=d||{};
    try{ skOnLive(); }catch(_){}
    if(appsOffList().join(',')!==prevOff){ try{ applyAppLocks(); }catch(_){}
      const cur=currentApp==='karriere'?null:currentApp, inFolder=!el('careerFolder').classList.contains('hidden');
      if(!appOffBypass() && ((cur && appOff(cur)) || (inFolder && appOff('karriere')))){ try{ openApp('home'); }catch(_){} showToast('⛔ '+appOffName(appOff('karriere')&&inFolder?'karriere':cur)+' wurde vom Admin deaktiviert'); } }
    try{ snapCheckLive(ON.live); }catch(_){}
    const list=onLiveEvents(ON.live), prev=new Set(evAdmin.map(e=>e.id)), seen=onSeenList();
    evAdmin=list.map(e=>({id:e.id, key:e.key, end:e.end, start:e.start||null}));
    const fresh=list.filter(e=>!seen.includes(e.id) && (!e.start || e.start<=Date.now()+1500) && !evSkip(e.id) && !evAllOff());
    if(fresh.length){
      fresh.forEach(e=>onMarkSeen(e.id));
      const names=fresh.map(e=>{ const ev=EV_ALL.find(x=>x.key===e.key); return ev.icon+' '+ev.name; }).join(' + ');
      onShoutQ(names+' für alle – '+Math.max(1,Math.round((fresh[0].end-Date.now())/60000))+' Min!', {kind:'event', ms:6000});
    }
    try{ evTick(); }catch(_){}
    try{ pollWatch(); }catch(_){}
    try{ hkCheckLive(); }catch(_){}
    if(currentApp==='admin' && admLiveSig()!==prevSig) adminRender();
  }
  function onSeenList(){ try{ return JSON.parse(localStorage.getItem(SAVE_NS+'adminSeen')||'[]'); }catch(e){ return []; } }
  function onMarkSeen(id){ try{ const l=onSeenList(); l.push(id); localStorage.setItem(SAVE_NS+'adminSeen', JSON.stringify(l.slice(-60))); }catch(e){} }

  // ---- Großer Text quer über den Bildschirm (wie bei Roblox) – mit Farben & Rainbow ----
  const AS_STYLES=[{k:'white',l:'Weiß',c:'#ffffff'},{k:'gold',l:'Gold',c:'#ffd60a'},{k:'red',l:'Rot',c:'#ff453a'},{k:'green',l:'Grün',c:'#30d158'},
    {k:'blue',l:'Blau',c:'#5ac8fa'},{k:'pink',l:'Pink',c:'#ff5ea8'},{k:'purple',l:'Lila',c:'#bf5af2'},{k:'rainbow',l:'Rainbow'},{k:'neon',l:'Neon'}];
  const AS_RAINBOW=['#ff3b30','#ff9500','#ffd60a','#34c759','#00c7be','#0a84ff','#bf5af2','#ff2d92'];
  function asHtml(text, style){
    const esc=musEsc, st=AS_STYLES.find(x=>x.k===style)||AS_STYLES[0];
    if(st.k==='rainbow' || st.k==='neon'){
      let i=0; return Array.from(String(text)).map(ch=>{ if(/\s/.test(ch)) return ch; const c=AS_RAINBOW[(i++)%AS_RAINBOW.length]; return '<span style="--c:'+c+'">'+esc(ch)+'</span>'; }).join('');
    }
    return '<span style="color:'+st.c+'">'+esc(text)+'</span>';
  }
  let onShouting=false; const onShoutQueue=[];
  function onShoutQ(text, opt){ onShoutQueue.push({text, opt:opt||{}}); onShoutPump(); }
  function onShoutPump(){
    if(onShouting || !onShoutQueue.length || currentApp==='admin') return;
    if(!el('startScreen').classList.contains('hidden')) return;
    const it=onShoutQueue.shift(); onShout(it.text, it.opt);
  }
  function onShout(text, opt){
    opt=opt||{}; const kind=opt.kind||'', style=opt.style||(kind==='gift'||kind==='p2p'?'green':kind==='duel'?'gold':kind==='collab'?'purple':'white');
    const box=el('adminShout'), t=el('adminShoutText');
    onShouting=true;
    t.innerHTML=asHtml(text, style); t.className='asText st-'+style+(kind?' '+kind:'');
    el('adminShoutTag').textContent = opt.tag ? opt.tag : kind==='gift' ? '🎁 GESCHENK VOM ADMIN' : kind==='p2p' ? '💸 ÜBERWEISUNG' : kind==='duel' ? '⚔️ ELFMETER-DUELL' : kind==='collab' ? '🤝 COLLAB' : kind==='event' ? '👑 ADMIN-EVENT' : '👑 ADMIN';
    box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
    try{ beep(kind==='gift'||kind==='p2p'?990:784, 0.08); }catch(e){}
    const dur=opt.ms || Math.min(12000, 5000+String(text).length*55);
    clearTimeout(onShout._t);
    onShout._t=setTimeout(()=>{ box.classList.remove('show'); setTimeout(()=>{ onShouting=false; onShoutPump(); }, 450); }, dur);
  }
  setInterval(()=>{
    onShoutPump();
    const d=ON.live; if(!d || !currentAccountId) return;
    if(!el('startScreen').classList.contains('hidden')) return;
    const now=Date.now();
    if(d.msg && d.msg.id && d.msg.until>now && !onSeenList().includes(d.msg.id)){ onMarkSeen(d.msg.id); onShoutQ(d.msg.text||'', d.msg.live?{style:d.msg.style||'white',ms:6000}:{style:d.msg.style||'white'}); }
    if(d.gift && d.gift.id && d.gift.until>now && d.gift.amount>0 && !adminGifts.includes(d.gift.id)){
      adminGifts.push(d.gift.id); if(adminGifts.length>60) adminGifts=adminGifts.slice(-60);
      money=Math.round((money+d.gift.amount)*100)/100; logTx(d.gift.amount, 'Geschenk vom Admin'); updateHud(); try{ sfxCoin(); }catch(e){}
      try{ saveCurrentAccount(); }catch(e){}
      onShoutQ('+'+fmtMoney(d.gift.amount)+(d.gift.text?' – '+d.gift.text:''), {kind:'gift', ms:6500});
    }
  }, 1500);
  function onStatus(){
    const s=el('onStatusLine'); if(!s) return;
    s.textContent = !onEnabled() ? '⚪ Offline-Modus' : ON.connected ? '🟢 Online verbunden – Live-Events aktiv' : ON.loading ? '🟡 Verbinde …' : '⚪ Offline – Spiel läuft normal weiter';
  }
  // Versteckter Zugang: 5× schnell auf die Statuszeile in den Einstellungen tippen
  (function(){ let taps=[]; el('onStatusLine').addEventListener('click', ()=>{ const n=Date.now(); taps=taps.filter(t=>n-t<2500); taps.push(n); if(taps.length>=5){ taps=[]; openApp('admin'); } }); })();
