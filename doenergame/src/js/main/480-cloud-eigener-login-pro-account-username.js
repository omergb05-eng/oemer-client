  // ================= CLOUD: eigener Login pro Account, @username, Rangliste, Geld senden =================
  // Jeder lokale Account (max. 5) kann mit einer EIGENEN E-Mail / Google-Konto verbunden werden.
  // Technisch bekommt jeder Account eine eigene Firebase-Sitzung, damit mehrere Logins parallel funktionieren.
  const CL = { banned:false, unsubOps:null, opsBusy:new Set(), apps:{}, appKey:null, username:null, profile:null, lastSave:'', savedAt:0, saving:false, unsubTx:null, claiming:new Set(), rank:null, rankAt:0, err:'', login:null, nameDraft:'' };
  const CL_DEVICE = (()=>{ try{ let d=localStorage.getItem(SAVE_NS+'device'); if(!d){ d=Math.random().toString(36).slice(2,10); localStorage.setItem(SAVE_NS+'device', d); } return d; }catch(e){ return 'dev'; } })();
  const CL_NAME_RE = /^[a-z0-9_.]{3,16}$/;
  function clEnabled(){ return onEnabled() && !MODDED; }
  function clCurAcc(){ return currentAccountId ? (loadAccountsList().find(a=>a.id===currentAccountId)||null) : null; }
  function clUpdateAcc(fn, id){ const list=loadAccountsList(); const a=list.find(x=>x.id===(id||currentAccountId)); if(a){ fn(a, list); saveAccountsList(list); } }
  function clEntry(appKey){
    if(!appKey || !ON.A || !ON.au || !ON.fs) return null;
    let e=CL.apps[appKey]; if(e) return e;
    const app=ON.A.initializeApp(ONLINE_CONFIG, appKey);
    e={key:appKey, app, auth:ON.au.getAuth(app), db:ON.fs.getFirestore(app), user:null, ready:false};
    CL.apps[appKey]=e;
    ON.au.onAuthStateChanged(e.auth, u=>{ e.user=u; e.ready=true; if(CL.appKey===appKey) clOnUser(); });
    return e;
  }
  function clCur(){ return CL.appKey ? (CL.apps[CL.appKey]||null) : null; }
  function clLinkedAcc(){ const a=clCurAcc(), e=clCur(); return (a && e && e.user && a.appKey===e.key && a.uid===e.user.uid) ? a : null; }
  function clReady(){ return clEnabled() && !!clLinkedAcc(); }
  async function clActivate(){
    if(!clEnabled()) return;
    if(CL.unsubTx){ try{ CL.unsubTx(); }catch(e){} CL.unsubTx=null; }
    try{ mpStopAll(); }catch(e){}
    if(CL.unsubOps){ try{ CL.unsubOps(); }catch(e){} CL.unsubOps=null; }
    const a=clCurAcc(), newKey = a && a.appKey ? a.appKey : null;
    if(newKey!==CL.appKey){ CL.banned=false; CL.username=null; CL.profile=null; CL.savedAt=0; CL.err=''; CL.nameDraft=''; }
    CL.lastSave=''; CL.appKey=newKey;
    clRenderAll();
    if(!CL.appKey) return;
    const key=CL.appKey;
    if(!(await onAuthMod())){ clRenderAll(); return; }
    if(CL.appKey!==key) return;
    const e=clEntry(key);
    if(e && e.ready) clOnUser();
    clRenderAll();
  }
  async function clOnUser(){
    if(clLinkedAcc()){ await clCheckRemote(); clStartTransfers(); }
    clRenderAll();
  }
  async function clFetchProfile(e, uid){ const s=await ON.fs.getDoc(ON.fs.doc(e.db,'users',uid)); return s.exists()?s.data():null; }

  // ---- Anmelde-Fenster (Google oder E-Mail) ----
  function clErrText(e){
    const c=(e&&e.code)||'';
    return ({'auth/invalid-credential':'E-Mail oder Passwort falsch.','auth/wrong-password':'E-Mail oder Passwort falsch.','auth/user-not-found':'Kein Konto mit dieser E-Mail.',
      'auth/email-already-in-use':'Für diese E-Mail gibt es schon ein Konto – melde dich an.','auth/weak-password':'Passwort zu kurz (mind. 6 Zeichen).',
      'auth/invalid-email':'Ungültige E-Mail-Adresse.','auth/missing-password':'Bitte Passwort eingeben.','auth/operation-not-allowed':'E-Mail-Login ist in Firebase noch nicht aktiviert.',
      'auth/popup-closed-by-user':'Anmeldung abgebrochen.','auth/cancelled-popup-request':'Anmeldung abgebrochen.','auth/popup-blocked':'Pop-up blockiert – bitte Pop-ups erlauben.','auth/unauthorized-domain':'Diese Seite ist in Firebase nicht freigegeben.',
      'auth/network-request-failed':'Keine Internetverbindung.','auth/too-many-requests':'Zu viele Versuche – kurz warten.'})[c] || ('Fehler: '+(c||(e&&e.message)||'unbekannt'));
  }
  async function clOpenLogin(mode){
    if(!clEnabled()){ showToast('☁️ In dieser Version nicht verfügbar'); return; }
    const a=clCurAcc();
    if(mode==='new' && loadAccountsList().length>=5){ showToast('⚠️ Maximal 5 Accounts – lösche erst einen in den Einstellungen'); return; }
    if(mode==='link' && !a) return;
    el('clErr').textContent=''; el('clEmail').value=''; el('clPass').value='';
    el('clLoginTitle').textContent = mode==='new' ? 'Mit Account anmelden' : '„'+a.name+'“ verbinden';
    el('clLoginSub').textContent = mode==='new' ? 'Lade deinen Spielstand auf dieses Gerät – mit derselben E-Mail wie auf deinem anderen Gerät.' : 'Jeder Account bekommt seine eigene E-Mail. Danach spielst du ihn auf Handy, iPad und PC weiter.';
    el('clLoginOv').classList.remove('hidden');
    CL.login=null;
    if(!(await onAuthMod())){ el('clErr').textContent='Keine Verbindung – bist du online?'; return; }
    const nid=Math.random().toString(36).slice(2);
    CL.login = mode==='new' ? {mode, appKey:'acc_'+nid, newId:nid} : {mode, appKey:(a.appKey||('acc_'+a.id)), accId:a.id};
    clEntry(CL.login.appKey);
  }
  function clCloseLogin(){ el('clLoginOv').classList.add('hidden'); }
  function clDo(fn){
    const L=CL.login; if(!L){ el('clErr').textContent='Einen Moment …'; return; }
    const e=clEntry(L.appKey); el('clErr').textContent='';
    let p; try{ p=fn(e.auth); }catch(err){ el('clErr').textContent=clErrText(err); return; }
    document.querySelectorAll('#clLoginOv button').forEach(b=>b.disabled=true);
    Promise.resolve(p).then(async()=>{ clCloseLogin(); await clAfterLogin(e, L); })
      .catch(err=>{ el('clErr').textContent=clErrText(err); })
      .finally(()=>{ document.querySelectorAll('#clLoginOv button').forEach(b=>b.disabled=false); });
  }
  el('clGoogleBtn').addEventListener('click', ()=>clDo(auth=>ON.au.signInWithPopup(auth, new ON.au.GoogleAuthProvider())));
  el('clLoginBtn').addEventListener('click', ()=>clDo(auth=>ON.au.signInWithEmailAndPassword(auth, el('clEmail').value.trim(), el('clPass').value)));
  el('clSignupBtn').addEventListener('click', ()=>clDo(auth=>ON.au.createUserWithEmailAndPassword(auth, el('clEmail').value.trim(), el('clPass').value)));
  el('clForgot').addEventListener('click', async()=>{
    const m=el('clEmail').value.trim(); if(!m){ el('clErr').textContent='Gib zuerst deine E-Mail ein.'; return; }
    const L=CL.login; if(!L) return;
    try{ await ON.au.sendPasswordResetEmail(clEntry(L.appKey).auth, m); el('clErr').textContent='📧 Link zum Zurücksetzen wurde an '+m+' geschickt.'; }catch(e){ el('clErr').textContent=clErrText(e); }
  });
  el('clCancel').addEventListener('click', ()=>{ CL.login=null; clCloseLogin(); });

  // ---- Auswahl-Dialog ----
  function clAsk(title, text, buttons){
    el('clAskTitle').textContent=title; el('clAskText').textContent=text;
    const box=el('clAskBtns'); box.innerHTML='';
    buttons.forEach(b=>{ const x=document.createElement('button'); x.className='admGo'+(b.cls?' '+b.cls:''); x.textContent=b.label;
      x.onclick=()=>{ el('clAskOv').classList.add('hidden'); if(b.fn) b.fn(); }; box.appendChild(x); });
    el('clAskOv').classList.remove('hidden');
  }

  // ---- Nach dem Login ----
  async function clAfterLogin(e, L){
    const user=e.auth.currentUser; if(!user) return;
    const list=loadAccountsList();
    if(L.mode==='link'){
      const other=list.find(a=>a.uid===user.uid && a.id!==L.accId);
      if(other){
        await ON.au.signOut(e.auth);
        clAsk('Schon verbunden', 'Diese E-Mail gehört auf diesem Gerät schon zum Account „'+other.name+'“. Jede E-Mail kann nur mit einem Account verbunden sein.', [
          {label:'Zu „'+other.name+'“ wechseln', fn:()=>switchAccount(other.id)}, {label:'OK', cls:'ghost'}]);
        return;
      }
      if(currentAccountId!==L.accId) return;
      let prof=null; try{ prof=await clFetchProfile(e, user.uid); }catch(err){}
      clUpdateAcc(a=>{ a.uid=user.uid; a.email=user.email||''; a.appKey=e.key; a.rev=(prof&&prof.rev)||0; });
      CL.appKey=e.key; e.user=user; CL.profile=prof; CL.username=(prof&&prof.username)||null;
      if(prof && prof.save){
        clAsk('Spielstand gefunden', 'Auf diesem Konto liegt schon ein Spielstand'+(prof.username?' von @'+prof.username:'')+' ('+fmtMoney(prof.money||0)+', Rebirth '+(prof.rebirth||0)+'). Welchen willst du behalten?', [
          {label:'☁️ Cloud-Spielstand laden', fn:()=>{ clApplyCloud(prof); clAfterLink(); }},
          {label:'📱 Diesen Spielstand behalten', cls:'ghost', fn:async()=>{ await clSave(true); clAfterLink(); }}]);
      } else { await clSave(true); clAfterLink(); }
      return;
    }
    // Neues Gerät: Account aus der Cloud holen
    let acc=list.find(a=>a.uid===user.uid);
    let prof=null; try{ prof=await clFetchProfile(e, user.uid); }catch(err){}
    if(acc){ acc.appKey=e.key; acc.email=user.email||''; saveAccountsList(list); }
    else {
      if(list.length>=5){ await ON.au.signOut(e.auth); showToast('⚠️ Maximal 5 Accounts – lösche erst einen'); return; }
      acc={id:L.newId, name:(prof&&prof.username)||String(user.email||'Spieler').split('@')[0].slice(0,16), uid:user.uid, email:user.email||'', appKey:e.key, rev:0};
      list.push(acc); saveAccountsList(list);
    }
    if(currentAccountId && currentAccountId!==acc.id) saveCurrentAccount();
    currentAccountId=acc.id; localStorage.setItem(ACC_ACTIVE_KEY, acc.id);
    if(prof && prof.save && (prof.rev||0)>=(acc.rev||0)){
      clUpdateAcc(a=>{ a.rev=prof.rev||0; }, acc.id);
      try{ loadSaveInto(prof.save, acc.id); }catch(err){ rebirthLevel=0; resetGame(); }
      showToast('☁️ Willkommen zurück'+(prof.username?', @'+prof.username:'')+'!');
    } else {
      const raw=svLocal(acc.id);
      if(raw){ try{ loadSaveInto(raw, acc.id); }catch(err){ rebirthLevel=0; resetGame(); } } else { rebirthLevel=0; resetGame(); }
    }
    startSystemsAfterLoad(); saveCurrentAccount();
    el('startScreen').classList.add('hidden'); renderAccountPicker(); renderSettingsAccounts();
    openApp('home');
    if(!prof || !prof.username) setTimeout(()=>{ openApp('settings'); showToast('👤 Wähle jetzt deinen @username'); }, 600);
  }
  function clAfterLink(){ clStartTransfers(); renderAccountPicker(); renderSettingsAccounts(); clRenderAll(); if(!CL.username){ if(currentApp!=='settings') openApp('settings'); showToast('👤 Wähle jetzt deinen @username'); } }

  // ---- Spielstand laden / speichern ----
  function clApplyCloud(prof, quiet){
    clUpdateAcc(a=>{ a.rev=prof.rev||0; if(prof.username) a.name=prof.username; });
    try{ loadSaveInto(prof.save, currentAccountId); }catch(e){ showToast('⚠️ Cloud-Spielstand beschädigt'); return; }
    startSystemsAfterLoad(); saveCurrentAccount();
    renderAccountPicker(); renderSettingsAccounts();
    if(!quiet) showToast('☁️ Spielstand aus der Cloud geladen');
  }
  async function clSave(force){
    if(!clReady()) return; const acc=clLinkedAcc(), e=clCur(); if(!acc) return; if(CL.saving){ CL.saveAgain=true; return; }
    const save=saveEncode(collectState());
    if(!force && save===CL.lastSave) return;
    CL.saving=true;
    const rev=(acc.rev||0)+1, now=Date.now(), F=ON.fs, uid=e.user.uid;
    try{
      await F.setDoc(F.doc(e.db,'users',uid), {save, rev, updatedAt:now, device:CL_DEVICE, money:Math.floor(money), rebirth:rebirthLevel, username:CL.username||null, email:e.user.email||''}, {merge:true});
      CL.lastSave=save; CL.savedAt=now; CL.err='';
      clUpdateAcc(a=>{ a.rev=rev; });
      if(CL.username && !CL.banned && !saveFlagged) F.setDoc(F.doc(e.db,'leaderboard',uid), {username:CL.username, money:Math.min(Math.floor(money), 999999999999999), rebirth:rebirthLevel, updatedAt:now, kw:mpWeek(), kebabsW:Math.min(999999, mpState.kw===mpWeek()?mpState.kn:0), fbGoals:Math.min(99999, (fb&&fb.goals)||0), fbOvr:(fb&&fb.stage==='career')?fbMyOvr():0, agentEarned:agLbEarned(), agentLvl:agLbLvl(), ...econLbFields()}).catch(()=>{});
    }catch(err){ CL.err=(err&&err.code)||'offline'; }
    CL.saving=false;
    if(CL.saveAgain){ CL.saveAgain=false; setTimeout(()=>clSave(true), 50); }
    if(currentApp==='settings') clRenderSettings();
  }
  setInterval(()=>clSave(false), 60000);
  document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='hidden') clSave(true); else clCheckRemote(); });
  window.addEventListener('pagehide', ()=>clSave(true));
  async function clCheckRemote(){
    const acc=clLinkedAcc(), e=clCur(); if(!acc || !clEnabled()) return;
    let prof=null; try{ prof=await clFetchProfile(e, e.user.uid); }catch(err){ return; }
    CL.profile=prof; CL.username=(prof&&prof.username)||null;
    try{ const b=await ON.fs.getDoc(ON.fs.doc(e.db,'banned',e.user.uid)); CL.banned=b.exists(); }catch(err){}
    if(!prof || !prof.save){ clSave(true); return; }
    if((prof.rev||0)>(acc.rev||0) && prof.device!==CL_DEVICE){
      try{ if(focusBusy()) return; }catch(err){}
      clApplyCloud(prof, true); showToast('☁️ Neuerer Spielstand vom anderen Gerät geladen');
    }
    clRenderAll();
  }

  // ---- @username ----
  async function clClaimName(raw){
    const name=String(raw||'').trim().replace(/^@/,'').toLowerCase();
    if(!CL_NAME_RE.test(name)) throw new Error('3–16 Zeichen: a–z, 0–9, _ oder .');
    const e=clCur(), F=ON.fs, uid=e.user.uid, old=CL.username;
    if(name===old) return name;
    await F.runTransaction(e.db, async t=>{
      const ref=F.doc(e.db,'usernames',name); const s=await t.get(ref);
      if(s.exists() && s.data().uid!==uid) throw new Error('@'+name+' ist schon vergeben');
      if(!s.exists()) t.set(ref, {uid});
      if(old) t.delete(F.doc(e.db,'usernames',old));
      t.set(F.doc(e.db,'users',uid), {username:name}, {merge:true});
    });
    CL.username=name; clUpdateAcc(a=>{ a.name=name; }); renderSettingsAccounts(); renderAccountPicker();
    clSave(true); CL.rankAt=0;
    return name;
  }

  // ---- Geld senden / empfangen ----
  // Offene Überweisungen: Geld ist schon abgezogen, Bestätigung vom Server fehlt noch.
  // Bleibt eine davon nach einem Neustart unbestätigt, wird geprüft, ob sie angekommen ist – sonst Geld zurück.
  function clPendKey(){ return SAVE_NS+'p2pPend_'+(currentAccountId||''); }
  function clPendList(){ try{ return JSON.parse(localStorage.getItem(clPendKey())||'[]')||[]; }catch(e){ return []; } }
  function clPendSet(l){ try{ localStorage.setItem(clPendKey(), JSON.stringify(l)); }catch(e){} }
  CL.inflight=new Set(); CL.sending=false;
  async function clResolvePending(){
    const e=clCur(); if(!e || !e.db || !clLinkedAcc()) return;
    const F=ON.fs; let l=clPendList(); if(!l.length) return;
    for(const p of l.slice()){
      if(CL.inflight.has(p.id)) continue;
      try{
        const d=await F.getDoc(F.doc(e.db,'transfers',p.id));
        if(!d.exists()){
          money=Math.round((money+p.amount)*100)/100; logTx(p.amount, 'Rückbuchung: Überweisung an @'+p.to+' nicht angekommen');
          showToast('↩️ '+fmtMoney(p.amount)+' zurückgebucht – Überweisung an @'+p.to+' ist nicht angekommen');
        }
        l=clPendList().filter(x=>x.id!==p.id); clPendSet(l);
      }catch(err){ return; }
    }
    updateHud(); saveCurrentAccount(); clSave(true);
  }
  async function clSend(toRaw, amount, note){
    const to=String(toRaw||'').trim().replace(/^@/,'').toLowerCase();
    if(CL.sending) throw new Error('Eine Überweisung läuft gerade noch – bitte kurz warten.');
    if(!clLinkedAcc()) throw new Error('Verbinde zuerst deinen Account (Einstellungen → Online-Konto).');
    if(!CL.username) throw new Error('Wähle zuerst deinen eigenen @username.');
    if(CL.banned) throw new Error('Dein Account ist gesperrt.');
    if(saveFlagged) throw new Error('Dein Spielstand wurde verändert – Senden ist gesperrt.');
    if(!CL_NAME_RE.test(to)) throw new Error('Ungültiger @username.');
    if(to===CL.username) throw new Error('Du kannst dir nicht selbst Geld senden.');
    const amt=Math.round(amount*100)/100;
    if(!(amt>=1)) throw new Error('Mindestens 1 €.');
    if(amt>money) throw new Error('Nicht genug Geld.');
    const e=clCur(), F=ON.fs, uid=e.user.uid;
    CL.sending=true;
    // Geld SOFORT reservieren – vor jedem Warten auf das Internet. So kann ein zweiter Klick nicht doppelt senden.
    money=Math.round((money-amt)*100)/100; updateHud();
    const refund=()=>{ money=Math.round((money+amt)*100)/100; updateHud(); saveCurrentAccount(); };
    let toUid;
    try{
      const u=await Promise.race([F.getDoc(F.doc(e.db,'usernames',to)), new Promise((_,rej)=>setTimeout(()=>rej({code:'Zeitüberschreitung'}),12000))]);
      if(!u.exists()){ CL.sending=false; refund(); throw new Error('@'+to+' gibt es nicht.'); }
      toUid=u.data().uid;
    }catch(err){ if(err instanceof Error) throw err; CL.sending=false; refund(); throw new Error('Keine Verbindung ('+((err&&err.code)||'offline')+') – nichts gesendet, Geld ist zurück.'); }
    if(toUid===uid){ CL.sending=false; refund(); throw new Error('Du kannst dir nicht selbst Geld senden.'); }
    const id='t'+Date.now().toString(36)+'_'+uid.slice(0,8)+'_'+Math.random().toString(36).slice(2,8);
    const pend={id, to, amount:amt, at:Date.now()};
    clPendSet(clPendList().concat([pend])); CL.inflight.add(id); saveCurrentAccount();
    try{
      await F.setDoc(F.doc(e.db,'transfers',id), {from:uid, fromName:CL.username, to:toUid, toName:to, amount:amt, note:String(note||'').slice(0,60), at:Date.now(), claimed:false});
    }catch(err){
      CL.inflight.delete(id); CL.sending=false;
      // Prüfen, ob sie trotz Fehler angekommen ist – sonst zurückbuchen
      let arrived=false; try{ arrived=(await F.getDoc(F.doc(e.db,'transfers',id))).exists(); }catch(e2){ throw new Error('Verbindung unterbrochen – wird beim nächsten Start geprüft und ggf. zurückgebucht.'); }
      if(!arrived){ clPendSet(clPendList().filter(x=>x.id!==id)); refund(); throw new Error('Senden fehlgeschlagen ('+((err&&err.code)||'offline')+') – Geld zurückgebucht.'); }
    }
    CL.inflight.delete(id); clPendSet(clPendList().filter(x=>x.id!==id)); CL.sending=false;
    logTx(-amt, 'Überweisung an @'+to);
    p2pLog.unshift({dir:'out', name:to, amount:amt, note:String(note||'').slice(0,60), at:Date.now()}); if(p2pLog.length>30) p2pLog.length=30;
    saveCurrentAccount(); clSave(true); sfxCoin();
  }
  // Admin-Aktionen für diesen Spieler (Geld geben / abziehen / setzen)
  function clStartAdminOps(){
    if(!clReady() || CL.unsubOps) return;
    const e=clCur(), F=ON.fs, uid=e.user.uid;
    try{
      CL.unsubOps=F.onSnapshot(F.query(F.collection(e.db,'adminOps'), F.where('toUid','==',uid), F.where('applied','==',false)), snap=>{
        snap.docs.forEach(d=>clApplyOp(d.ref, d.id));
      }, ()=>{});
    }catch(err){}
  }
  async function clApplyOp(ref, id){
    if(CL.opsBusy.has(id) || !clLinkedAcc()) return; CL.opsBusy.add(id);
    const e=clCur();
    try{
      const op=await ON.fs.runTransaction(e.db, async t=>{ const x=await t.get(ref); if(!x.exists() || x.data().applied) return null; t.update(ref, {applied:true, appliedAt:Date.now()}); return x.data(); });
      if(op){
        const before=money; let text='';
        if(op.mode==='add'){ money=Math.max(0, Math.round((money+op.amount)*100)/100); text = op.amount>=0 ? '👑 Der Admin hat dir +'+fmtMoney(op.amount)+' gegeben!' : '👑 Der Admin hat dir '+fmtMoney(-op.amount)+' abgezogen'; }
        else if(op.mode==='set'){ money=Math.max(0, Math.round(op.amount*100)/100); text='👑 Der Admin hat deinen Kontostand auf '+fmtMoney(money)+' gesetzt'; }
        else if(op.mode==='sh'){ const b=gxState.sh||0; gxState.sh=Math.max(0, op.set?Math.floor(op.amount):b+Math.floor(op.amount)); const d=gxState.sh-b; text='👑 Admin: Shards '+(op.set?'auf '+gxState.sh.toLocaleString('de-DE')+' gesetzt':(d>=0?'+':'')+d.toLocaleString('de-DE')); }
        else if(op.mode==='unflag'){ saveFlagged=false; text='👑 Dein Account wurde vom Admin freigegeben'; }
        else if(op.mode==='tk'){ const b=tickets; tickets = op.set ? Math.max(0,Math.floor(op.amount)) : Math.max(0, tickets+Math.floor(op.amount)); const d=tickets-b; text='👑 Admin: Casino-Tickets '+(d>=0?'+':'')+d.toLocaleString('de-DE'); try{ renderTicketKiosk(); renderBetRow(); }catch(e){} }
        else if(op.mode==='rb'){ rebirthLevel=Math.max(0,Math.min(REBIRTH_LEVELS.length,Math.floor(op.amount))); text='👑 Admin: Deine Rebirth-Stufe ist jetzt '+rebirthLevel; try{ applyAppLocks(); }catch(e){} }
        else if(op.mode==='stkAdd'){ const a=assets.find(x=>x.key===op.key), def=ASSET_DEFS.find(x=>x.key===op.key), px=a?a.price:(def?def.start:0); if(px>0){ const u=op.amount/px; if(holdings[op.key]){ const h=holdings[op.key], tu=h.units+u; h.avgPrice=(h.avgPrice*h.units+op.amount)/tu; h.units=tu; } else holdings[op.key]={units:u, avgPrice:px}; text='👑 Admin: Aktien '+(def?def.symbol:op.key)+' im Wert von '+fmtMoney(op.amount)+' erhalten'; } try{ refreshTradingView(); }catch(e){} }
        else if(op.mode==='stkDel'){ if(holdings[op.key]){ delete holdings[op.key]; text='👑 Admin: Aktien '+op.key.toUpperCase()+' entfernt'; } try{ refreshTradingView(); }catch(e){} }
        else if(op.mode==='carDel'){ const c=garage.find(x=>x.id===op.carId); if(c){ garage=garage.filter(x=>x.id!==op.carId); text='👑 Admin: '+(c.nickname||'Auto')+' wurde aus deiner Garage entfernt'; } }
        else if(op.mode==='reTake'){ const r=reAdminTake(op.pid, !!op.refund), nm=r.names.length?r.names.join(', '):'deine Immobilie';
          text = op.refund ? '👑 Admin hat '+nm+' verkauft'+(r.gain>0?' – +'+fmtMoney(r.gain)+' gutgeschrieben':'') : '👑 Admin hat '+nm+' entfernt'; }
        else if(op.mode==='wipe'){ const W=Array.isArray(op.parts)?op.parts:[]; const N={money:'Geld',tickets:'Casino-Tickets',stocks:'Aktien',cars:'Autos',estate:'Immobilien',biz:'Firmen',fb:'Fußballer-Karriere',tr:'Trainer-Karriere',inf:'Influencer',mus:'Musiker',dw:'Darkweb',fish:'Angeln & Golf',tx:'PayPal-Verlauf'};
          if(W.includes('money')) money=0;
          if(W.includes('tickets')){ tickets=0; casinoHistory=[]; try{ renderTicketKiosk(); renderBetRow(); }catch(e){} }
          if(W.includes('stocks')){ holdings={}; try{ refreshTradingView(); }catch(e){} }
          if(W.includes('cars')){ garage=[]; savedCars=[]; carCart=[]; }
          if(W.includes('biz')){ ownedBusinesses=[]; currentBusinessId=null; bizEventQueue=[]; }
          if(W.includes('fb')){ try{ if(fbM){ fbM.done=true; if(fbM.raf) cancelAnimationFrame(fbM.raf); } fbM=null; }catch(e){} fb=fbDefault(); }
          if(W.includes('tr')){ trM=null; tr=trDefault(); }
          if(W.includes('inf')){ try{ infAbort(); }catch(e){} infP=infDefault(); subscribers=0; infStats={totalStreams:0, totalVideos:0, totalViewersEver:0}; }
          if(W.includes('mus')){ try{ musAbort(); }catch(e){} musP=musDefault(); musFans=0; musSongs=[]; musStats={songs:0, gigs:0, videos:0, earned:0}; }
          if(W.includes('dw')){ dwOrders=[]; dwInventory=[]; dwListings=[]; dwInbox=[]; }
          if(W.includes('estate')||W.includes('fish')) reAdminWipe(W);
          if(W.includes('tx')){ transactions=[]; txAudit=[]; }
          text='👑 Admin hat Daten zurückgesetzt: '+W.map(k=>N[k]||k).join(', ');
          if(currentApp!=='home' && currentApp!=='admin'){ try{ openApp('home'); }catch(e){} } }
        else if(op.mode==='carAdd'){ const m=findCarModel(op.carKey); if(m){ garage.push({id:Math.random().toString(36).slice(2), carKey:m.key, nickname:m.brand+' '+m.model, color:'#e63946', rim:'sport', tire:'sommer', spoiler:false, tuning:0, purchasePrice:m.price, km:0, year:new Date().getFullYear(), marketBase:m.price, reduction:0, dmgKey:'none', dmgLabel:'', dmgSev:'gut', repairUntil:0}); try{ el('garageIcon').classList.remove('hidden'); }catch(e){} text='👑 Admin hat dir einen '+m.brand+' '+m.model+' geschenkt! 🚗'; } }
        const diff=Math.round((money-before)*100)/100;
        if(diff) logTx(diff, 'Admin'+(op.note?': '+op.note:''));
        updateHud(); saveCurrentAccount(); clSave(true);
        if(text) onShoutQ(text+(op.note?' – '+op.note:''), {kind:diff>=0?'gift':'', style:diff>=0?'green':'red', ms:6500});
        clRenderAll();
      }
    }catch(err){}
    CL.opsBusy.delete(id);
  }
  function clStartTransfers(){
    clStartAdminOps(); try{ duStart(); coStart(); }catch(e){} setTimeout(()=>{ try{ clResolvePending(); }catch(e){} }, 1500);
    if(!clReady() || CL.unsubTx) return;
    const e=clCur(), F=ON.fs, uid=e.user.uid;
    try{
      CL.unsubTx=F.onSnapshot(F.query(F.collection(e.db,'transfers'), F.where('to','==',uid), F.where('claimed','==',false)), snap=>{
        snap.docs.forEach(d=>clClaim(d.ref, d.id));
      }, ()=>{});
    }catch(err){}
  }
  async function clClaim(ref, id){
    if(CL.claiming.has(id) || !clLinkedAcc()) return; CL.claiming.add(id);
    const e=clCur();
    try{
      const data=await ON.fs.runTransaction(e.db, async t=>{ const s=await t.get(ref); if(!s.exists() || s.data().claimed) return null; t.update(ref, {claimed:true, claimedAt:Date.now()}); return s.data(); });
      if(data && data.amount>0){
        money=Math.round((money+data.amount)*100)/100; logTx(data.amount, 'Geld von @'+data.fromName); updateHud(); try{ sfxCoin(); }catch(err){}
        p2pLog.unshift({dir:'in', name:data.fromName, amount:data.amount, note:data.note||'', at:Date.now()}); if(p2pLog.length>30) p2pLog.length=30;
        saveCurrentAccount(); clSave(true);
        onShoutQ('💸 @'+data.fromName+' hat dir '+fmtMoney(data.amount)+' geschickt!'+(data.note?' – '+data.note:''), {kind:'p2p', ms:6500});
        clRenderAll();
      }
    }catch(err){}
    CL.claiming.delete(id);
  }
