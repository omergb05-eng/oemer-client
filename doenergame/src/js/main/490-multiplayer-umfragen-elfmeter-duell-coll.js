  // ================= MULTIPLAYER: Umfragen, Elfmeter-Duell, Collabs =================
  function mpWeek(){ const d=new Date(), t=new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())), day=t.getUTCDay()||7; t.setUTCDate(t.getUTCDate()+4-day); const y=new Date(Date.UTC(t.getUTCFullYear(),0,1)); return t.getUTCFullYear()+'-W'+Math.ceil(((t-y)/86400000+1)/7); }
  function mpMult(kind){ return ((mpState.boost && mpState.boost[kind]>Date.now()) ? 1.3 : 1)*evX(kind==='inf'?'inf':'mus'); }
  function mpReady(){ return clEnabled() && !!clLinkedAcc() && !!CL.username && !CL.banned && !saveFlagged; }
  function mpNeedHtml(what){ return '<div class="mpBox"><h4>🌐 '+what+'</h4><p>Dafür brauchst du einen verbundenen Account mit eigenem @username.</p><button class="mpBtn" data-mpset>⚙️ Zum Online-Konto</button></div>'; }
  async function mpFindUser(to){
    to=String(to||'').trim().replace(/^@/,'').toLowerCase();
    if(!CL_NAME_RE.test(to)) throw new Error('Ungültiger @username.');
    if(to===CL.username) throw new Error('Das bist du selbst 😄');
    const e=clCur(), u=await ON.fs.getDoc(ON.fs.doc(e.db,'usernames',to));
    if(!u.exists()) throw new Error('@'+to+' gibt es nicht.');
    return {name:to, uid:u.data().uid};
  }
  function mpStopAll(){ ['unsubIn','unsubOut'].forEach(k=>{ if(DU[k]){ try{ DU[k](); }catch(e){} DU[k]=null; } if(CO[k]){ try{ CO[k](); }catch(e){} CO[k]=null; } }); DU.inc=[]; DU.out=[]; CO.inc=[]; }

  // ---------- Live-Umfrage ----------
  const POLL={id:null, c:[0,0,0,0], min:false, fetched:null, mine:null, mineSynced:false, lastCount:0, counting:false};
  const POLL_COL=['#ff1f1f','#22e02a','#0a84ff','#ffd60a'];
  function pollCur(){ const p=ON.live&&ON.live.poll; return (p&&p.id&&Array.isArray(p.opts)&&p.opts.length>=2)?p:null; }
  function pollVotes(){ try{ return JSON.parse(localStorage.getItem(SAVE_NS+'pv_'+(currentAccountId||''))||'{}')||{}; }catch(e){ return {}; } }
  function pollSetVote(id,o){ const v=pollVotes(); v[id]=o; const k=Object.keys(v); while(k.length>30) delete v[k.shift()]; try{ localStorage.setItem(SAVE_NS+'pv_'+(currentAccountId||''), JSON.stringify(v)); }catch(e){} }
  // Stimmen = eigene Dokumente polls/{id}/votes/{uid}; gezählt wird per Zähl-Abfrage (kostet kaum Lesezugriffe)
  async function pollCount(){
    const p=pollCur(); if(!p || !ON.fs || !ON.db || POLL.counting) return;
    POLL.counting=true;
    try{
      const F=ON.fs, col=F.collection(ON.db,'polls',p.id,'votes');
      const res=await Promise.all(p.opts.map((o,i)=>F.getCountFromServer(F.query(col, F.where('o','==',i))).then(r=>r.data().count).catch(()=>null)));
      if(POLL.id===p.id) res.forEach((c,i)=>{ if(c!=null) POLL.c[i]=Math.max(c, POLL.mine===i && !POLL.mineSynced ? 1 : 0); });
      if(POLL.mine!=null && res[POLL.mine]>=1) POLL.mineSynced=true;
      POLL.lastCount=Date.now();
    }catch(e){}
    POLL.counting=false;
    pollRender(); if(currentApp==='admin' && admTab==='poll') admPollLive();
  }
  function pollWatch(){
    const p=pollCur(), id=p?p.id:null;
    if(id!==POLL.id){ POLL.id=id; POLL.c=[0,0,0,0]; POLL.min=false; POLL.fetched=null; POLL.mine=null; POLL.mineSynced=false; POLL.lastCount=0; if(id) pollCount(); }
    pollRender();
  }
  function pollRender(){
    const box=el('pollBox'); if(!box) return; const p=pollCur(), now=Date.now();
    const show = p && now<p.until+9000 && currentApp!=='admin' && !!currentAccountId && el('startScreen').classList.contains('hidden');
    if(!show){ box.classList.add('hidden'); box.innerHTML=''; return; }
    box.classList.remove('hidden');
    const esc=musEsc, ended=now>=p.until, my=pollVotes()[p.id], voted=my!=null, n=p.opts.length, tot=POLL.c.slice(0,n).reduce((a,b)=>a+b,0);
    const left=Math.max(0,Math.ceil((p.until-now)/1000));
    if(POLL.min && !ended){ box.className='mini'; box.innerHTML='<button class="pbPill" id="pbOpen">📊 Umfrage · '+left+'s</button>'; el('pbOpen').onclick=()=>{ POLL.min=false; pollRender(); }; return; }
    box.className='';
    const best=Math.max(...POLL.c.slice(0,n));
    let h='<div class="pbQ"><span class="pbTag">📊 '+(ended?'ERGEBNIS':'LIVE-UMFRAGE')+'</span>'+esc(p.q)+'<small>'+(ended?'Abstimmung beendet':'('+left+'s)')+'</small>'+(ended?'':'<button class="pbMin" id="pbMin" aria-label="Minimieren">–</button>')+'</div>';
    if(n===2){
      const a=POLL.c[0], b=POLL.c[1], pa=tot?a/tot*100:50;
      h+='<div class="pbBar"><span class="pbN'+(ended&&a===best&&a>b?' pbWin':'')+'">'+a.toLocaleString('en-US')+'</span><div class="pbTrack"><i class="r" style="width:'+pa+'%"></i><i class="g" style="width:'+(100-pa)+'%"></i></div><span class="pbN'+(ended&&b===best&&b>a?' pbWin':'')+'">'+b.toLocaleString('en-US')+'</span></div>';
      if(!ended) h+='<div class="pbBtns">'+p.opts.map((o,i)=>'<button data-pv="'+i+'" class="'+(i?'green':'red')+(voted?(my===i?' pick':' dim'):'')+'">'+esc(o)+'</button>').join('')+'</div>';
    } else {
      h+='<div class="pbMulti">'+p.opts.map((o,i)=>{ const c=POLL.c[i], pc=tot?c/tot*100:0;
        return '<button class="pbOpt'+(voted?(my===i?' pick':' dim'):'')+'" data-pv="'+i+'"'+(ended?' disabled':'')+'><i style="width:'+pc+'%;background:'+POLL_COL[i]+'"></i><span>'+(ended&&c===best&&c>0?'🏆 ':'')+esc(o)+'</span><b>'+c.toLocaleString('en-US')+'</b></button>'; }).join('')+'</div>';
    }
    if(!ended) h+='<div class="pbNote">'+(voted?'✓ Danke für deine Stimme!':clLinkedAcc()?'Tippe auf deine Antwort':'🔒 Abstimmen mit Online-Konto (Einstellungen)')+'</div>';
    box.innerHTML=h;
    if(el('pbMin')) el('pbMin').onclick=()=>{ POLL.min=true; pollRender(); };
    if(!ended) box.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>pollVote(+b.dataset.pv));
  }
  async function pollVote(i){
    const p=pollCur(); if(!p || Date.now()>=p.until) return;
    if(pollVotes()[p.id]!=null){ showToast('✓ Du hast schon abgestimmt'); return; }
    if(!clLinkedAcc()){ showToast('🔒 Zum Abstimmen: Einstellungen → Online-Konto verbinden'); sfxError(); return; }
    const e=clCur(), F=ON.fs, uid=e.user.uid, ref=F.doc(e.db,'polls',p.id,'votes',uid);
    pollSetVote(p.id, i); POLL.mine=i; POLL.mineSynced=false; POLL.c[i]++; pollRender(); sfxCoin();
    try{ await F.setDoc(ref, {o:i, at:Date.now()}); POLL.lastCount=0; setTimeout(pollCount, 400); }
    catch(err){
      let exists=false; try{ exists=(await F.getDoc(ref)).exists(); }catch(_){}
      if(!exists){
        const v=pollVotes(); delete v[p.id]; try{ localStorage.setItem(SAVE_NS+'pv_'+(currentAccountId||''), JSON.stringify(v)); }catch(_){}
        POLL.mine=null; POLL.c[i]=Math.max(0,POLL.c[i]-1);
        showToast(err&&err.code==='permission-denied' ? '⛔ Stimme abgelehnt – die Firestore-Regeln müssen aktualisiert werden' : '⚠️ Stimme nicht gezählt ('+((err&&err.code)||'offline')+')'); sfxError();
      }
      pollRender();
    }
  }
  setInterval(()=>{ try{
    const p=pollCur(), now=Date.now();
    if(p){
      const adminView=currentApp==='admin' && admTab==='poll', banner=!el('pollBox').classList.contains('hidden');
      const active=now<p.until, gap=adminView?2000:4000;
      if(active && (adminView||banner) && now-(POLL.lastCount||0)>gap) pollCount();
      if(!active && POLL.fetched!==p.id && (now-p.until<12000 || adminView)){ POLL.fetched=p.id; setTimeout(pollCount, 1200); }
      if(now<p.until+9500) pollRender(); else if(banner) pollRender();
    } else if(!el('pollBox').classList.contains('hidden')) pollRender();
  }catch(e){} }, 1000);
  // Admin-Teil
  const admPoll={q:'', opts:['Nein','Ja'], sec:60};
  const ADM_POLL_SEC=[{v:30,l:'30 Sek'},{v:60,l:'1 Min'},{v:120,l:'2 Min'},{v:300,l:'5 Min'},{v:600,l:'10 Min'}];
  function admPollResHtml(p){ const n=p.opts.length, tot=POLL.id===p.id?POLL.c.slice(0,n).reduce((a,b)=>a+b,0):0;
    return '<div class="admPollRes" id="admPollRes">'+p.opts.map((o,i)=>{ const c=POLL.id===p.id?POLL.c[i]:0, pc=tot?Math.round(c/tot*100):0; return '<div><i style="width:'+pc+'%;background:'+(n===2?(i?'#22e02a':'#ff1f1f'):POLL_COL[i])+'"></i><span>'+musEsc(o)+'</span><b>'+c.toLocaleString('de-DE')+' · '+pc+' %</b></div>'; }).join('')+'</div><p class="admHint" style="margin-top:0">'+tot.toLocaleString('de-DE')+' Stimmen</p>'; }
  function admPollLive(){ const p=pollCur(), r=el('admPollRes'); if(p && r) r.outerHTML=admPollResHtml(p); }
  function admPollHtml(){
    const p=pollCur(), now=Date.now(), esc=musEsc; let h='';
    if(p && p.until>now){
      h+='<div class="admSec">Läuft gerade</div><div class="admCard admCur"><b style="font-size:14px">'+esc(p.q)+'</b>'+admPollResHtml(p)+'<div class="admCurRow"><small>Noch '+admTimeHtml(p.until, p.start)+'</small><button class="admStop" id="admPollStop">Beenden</button></div></div>';
    } else if(p){
      h+='<div class="admSec">Letzte Umfrage</div><div class="admCard admCur"><b style="font-size:14px">'+esc(p.q)+'</b>'+admPollResHtml(p)+'</div>';
    }
    h+='<div class="admSec">Neue Umfrage <span id="admPollCnt">'+admPoll.q.length+'/140</span></div><textarea id="admPollQ" maxlength="140" placeholder="z. B. Soll heute Abend ein 4X Money Event kommen?">'+esc(admPoll.q)+'</textarea>'+
      '<div class="admSec">Antworten</div>'+admPoll.opts.map((o,i)=>'<div class="admOptRow"><i style="background:'+(admPoll.opts.length===2?(i?'#22e02a':'#ff1f1f'):POLL_COL[i])+'"></i><input data-popt="'+i+'" maxlength="24" value="'+esc(o)+'" placeholder="Antwort '+(i+1)+'">'+(admPoll.opts.length>2?'<button class="admMini red" data-pdel="'+i+'">✕</button>':'')+'</div>').join('')+
      (admPoll.opts.length<4?'<button class="admMini" id="admPollAdd" style="margin:2px 0 6px">＋ Antwort</button>':'')+
      '<div class="admSec">Dauer</div>'+admChips(ADM_POLL_SEC, admPoll.sec, 'psec')+
      '<p class="admHint">Alle Spieler sehen die Frage oben im Bild und stimmen live ab – der Balken bewegt sich in Echtzeit. Abstimmen geht mit verbundenem Online-Konto, jeder hat 1 Stimme.</p>'+
      '<button class="admGo" id="admPollGo">📊 Umfrage starten</button>';
    return h;
  }
  function admPollBind(){
    const p=pollCur(); if(p && POLL.id!==p.id) pollWatch(); else if(p) pollCount();
    el('admPollQ').oninput=()=>{ admPoll.q=el('admPollQ').value; el('admPollCnt').textContent=admPoll.q.length+'/140'; };
    document.querySelectorAll('[data-popt]').forEach(x=>x.oninput=()=>{ admPoll.opts[+x.dataset.popt]=x.value; });
    document.querySelectorAll('[data-pdel]').forEach(x=>x.onclick=()=>{ admPoll.opts.splice(+x.dataset.pdel,1); adminRender(); });
    if(el('admPollAdd')) el('admPollAdd').onclick=()=>{ admPoll.opts.push(''); adminRender(); };
    document.querySelectorAll('[data-psec]').forEach(b=>b.onclick=()=>{ admPoll.sec=+b.dataset.psec; document.querySelectorAll('[data-psec]').forEach(x=>x.classList.toggle('on', x===b)); });
    if(el('admPollStop')) el('admPollStop').onclick=async()=>{ const c=pollCur(); if(!c) return; const now=Date.now();
      try{ await ON.fs.setDoc(ON.fs.doc(ON.db,'polls',c.id), {until:now}, {merge:true}); }catch(e){}
      adminWrite({poll:Object.assign({}, c, {until:now})}, '⏹️ Umfrage beendet', '📊'); };
    el('admPollGo').onclick=async()=>{
      const q=admPoll.q.trim(), opts=admPoll.opts.map(o=>String(o||'').trim().slice(0,24)).filter(Boolean);
      if(!q){ showToast('✏️ Erst eine Frage eingeben'); return; }
      if(opts.length<2){ showToast('✏️ Mindestens 2 Antworten'); return; }
      const now=Date.now(), id='p'+now, until=now+admPoll.sec*1000, doc={q, opts, start:now, until};
      try{ await ON.fs.setDoc(ON.fs.doc(ON.db,'polls',id), doc); }
      catch(e){ showToast(e&&e.code==='permission-denied'?'⛔ Keine Rechte für Umfragen – Firestore-Regeln aktualisieren':'⚠️ Fehler: '+((e&&e.code)||'offline')); sfxError(); return; }
      admPoll.q='';
      adminWrite({poll:{id, q, opts, start:now, until}}, '📊 Umfrage gestartet: „'+q.slice(0,40)+'“', '📊');
    };
  }

  // ---------- Elfmeter-Duell (asynchron, mit Einsatz) ----------
  const DU={inc:[], out:[], unsubIn:null, unsubOut:null, busy:new Set(), run:null, seen:new Set(), to:'', stake:''};
  const DU_SHOTS=5, DU_MAX=100000000;
  function duStart(){
    if(!clReady() || DU.unsubIn) return;
    const e=clCur(), F=ON.fs, uid=e.user.uid;
    try{
      DU.unsubIn=F.onSnapshot(F.query(F.collection(e.db,'duels'), F.where('to','==',uid), F.where('paidB','==',false)), snap=>{
        DU.inc=snap.docs.map(d=>Object.assign({id:d.id, ref:d.ref}, d.data()));
        DU.inc.forEach(d=>{
          if(d.status==='open' && !DU.seen.has(d.id)){ DU.seen.add(d.id); if(Date.now()-(d.at||0)<6*3600000) onShoutQ('@'+d.fromName+' fordert dich zum Elfmeter-Duell heraus!'+(d.stake>0?' Einsatz: '+fmtMoney(d.stake):''), {kind:'duel', ms:6500}); }
          if((d.status==='cancelled') && !d.paidB) duSettleB(d);
        });
        if(currentApp==='fussball' && fbTabNow==='duel') duRender();
      }, ()=>{});
      DU.unsubOut=F.onSnapshot(F.query(F.collection(e.db,'duels'), F.where('from','==',uid), F.where('paidA','==',false)), snap=>{
        DU.out=snap.docs.map(d=>Object.assign({id:d.id, ref:d.ref}, d.data()));
        DU.out.forEach(d=>{ if(d.status==='done' || d.status==='declined') duSettleA(d); });
        if(currentApp==='fussball' && fbTabNow==='duel') duRender();
      }, ()=>{});
    }catch(err){}
  }
  function duLog(x){ mpState.duelLog.unshift(Object.assign({at:Date.now()}, x)); if(mpState.duelLog.length>12) mpState.duelLog.length=12; }
  async function duSettleA(d){
    if(DU.busy.has(d.id)) return; DU.busy.add(d.id);
    const e=clCur(), uid=e.user.uid;
    try{
      const x=await ON.fs.runTransaction(e.db, async t=>{ const s=await t.get(d.ref); if(!s.exists()||s.data().paidA) return null; t.update(d.ref, {paidA:true}); return s.data(); });
      if(x){
        let gain=0, txt='', res='';
        if(x.status==='declined'){ gain=x.stake; txt='@'+x.toName+' hat dein Duell abgelehnt'+(x.stake>0?' – Einsatz zurück':''); res='–'; }
        else if(x.winner===uid){ gain=x.stake*2; txt='🏆 Du hast das Duell gegen @'+x.toName+' gewonnen! ('+x.a+':'+x.b+')'+(x.stake>0?' +'+fmtMoney(x.stake*2):''); res='w'; }
        else if(x.winner==='draw'){ gain=x.stake; txt='🤝 Unentschieden gegen @'+x.toName+' ('+x.a+':'+x.b+')'+(x.stake>0?' – Einsatz zurück':''); res='d'; }
        else { txt='❌ @'+x.toName+' hat das Duell gewonnen ('+x.a+':'+x.b+')'; res='l'; }
        if(gain>0){ money=Math.round((money+gain)*100)/100; logTx(gain, 'Elfmeter-Duell vs @'+x.toName); updateHud(); }
        if(x.status==='done') duLog({vs:x.toName, my:x.a, th:x.b, res, stake:x.stake});
        saveCurrentAccount(); clSave(true);
        onShoutQ(txt, {kind:'duel', style:res==='w'?'green':res==='l'?'red':'gold', ms:6500});
      }
    }catch(err){}
    DU.busy.delete(d.id);
  }
  async function duSettleB(d){
    if(DU.busy.has(d.id)) return; DU.busy.add(d.id);
    const e=clCur();
    try{
      const x=await ON.fs.runTransaction(e.db, async t=>{ const s=await t.get(d.ref); if(!s.exists()||s.data().paidB) return null; t.update(d.ref, {paidB:true}); return s.data(); });
      if(x && x.bPaid && x.stake>0){ money=Math.round((money+x.stake)*100)/100; logTx(x.stake, 'Duell abgebrochen – Einsatz zurück'); updateHud(); saveCurrentAccount(); clSave(true); showToast('↩️ Duell mit @'+x.fromName+' abgebrochen – Einsatz zurück'); }
    }catch(err){}
    DU.busy.delete(d.id);
  }
  // 5 Elfmeter schießen, danach cb(tore, schüsse)
  function duShootout(title, vsName, cb){
    const shots=[]; DU.run={shots, cb, done:false};
    fbShowView('fbShoot');
    const keeper=78+Math.floor(Math.random()*6), sho=fb.stats?fb.stats.sho:60;
    const next=()=>{
      if(!DU.run || DU.run.done) return;
      if(shots.length>=DU_SHOTS){ const r=DU.run; r.done=true; DU.run=null; cb(shots.filter(Boolean).length, shots); return; }
      const dots=[...Array(DU_SHOTS)].map((_,i)=>'<i class="'+(shots[i]===true?'goal':shots[i]===false?'miss':i===shots.length?'cur':'')+'">'+(shots[i]===true?'✓':shots[i]===false?'✕':'')+'</i>').join('');
      fbOpenShot({type:'pen', keeper, sho, oppColor:'#7b5cff', title, sub:'gegen @'+vsName+' · Schuss '+(shots.length+1)+'/'+DU_SHOTS+' · Tore '+shots.filter(Boolean).length, dots,
        onDone:(goal)=>{ if(!DU.run) return; shots.push(goal); next(); }});
    };
    requestAnimationFrame(next);
  }
  function duAbortRun(){
    const r=DU.run; if(!r || r.done) return;
    if(fbShot){ cancelAnimationFrame(fbShot.raf); fbShot=null; }
    while(r.shots.length<DU_SHOTS) r.shots.push(false);
    r.done=true; DU.run=null; r.cb(r.shots.filter(Boolean).length, r.shots);
  }
  async function duChallenge(){
    if(DU.run) return;
    const err=t=>{ const x=el('duErr'); if(x) x.textContent=t; sfxError(); };
    if(!mpReady()) return err('Online-Konto mit @username nötig.');
    const stake=Math.max(0, Math.floor(parseAmt(DU.stake||'0')||0));
    if(stake>DU_MAX) return err('Maximaler Einsatz: '+fmtMoney(DU_MAX));
    if(stake>money) return err('So viel Geld hast du nicht.');
    let u; try{ u=await mpFindUser(DU.to); }catch(e){ return err(e.message); }
    if(DU.out.some(d=>d.to===u.uid && (d.status==='open'||d.status==='playing'))) return err('Du hast @'+u.name+' schon herausgefordert.');
    duShootout('⚔️ Elfmeter-Duell', u.name, async (goals, shots)=>{
      const e=clCur(), F=ON.fs;
      if(stake>money){ fbShowView('fbHub'); fbHubTab('duel'); return err('Nicht mehr genug Geld für den Einsatz.'); }
      money=Math.round((money-stake)*100)/100; updateHud();
      const id='d'+Date.now().toString(36)+'_'+e.user.uid.slice(0,6);
      try{
        await F.setDoc(F.doc(e.db,'duels',id), {from:e.user.uid, fromName:CL.username, to:u.uid, toName:u.name, stake, a:goals, aShots:shots, status:'open', paidA:false, paidB:false, bPaid:false, at:Date.now()});
        if(stake>0) logTx(-stake, 'Duell-Einsatz vs @'+u.name);
        saveCurrentAccount(); clSave(true);
        showToast('⚔️ Duell an @'+u.name+' geschickt – du hast '+goals+'/'+DU_SHOTS+' getroffen'); sfxWin();
        DU.to=''; DU.stake='';
      }catch(ex){ money=Math.round((money+stake)*100)/100; updateHud(); showToast('⚠️ Duell konnte nicht gesendet werden ('+((ex&&ex.code)||'offline')+')'); sfxError(); }
      fbShowView('fbHub'); fbHubTab('duel');
    });
  }
  async function duAccept(d){
    if(DU.run || DU.busy.has(d.id)) return;
    if(d.stake>money){ showToast('❌ Du brauchst '+fmtMoney(d.stake)+' für den Einsatz'); sfxError(); return; }
    const e=clCur(); DU.busy.add(d.id);
    let ok=false;
    try{ ok=await ON.fs.runTransaction(e.db, async t=>{ const s=await t.get(d.ref); if(!s.exists()) return false; const x=s.data(); if(x.status!=='open' && !(x.status==='playing' && x.bPaid)) return false; if(x.status==='open') t.update(d.ref, {status:'playing', bPaid:true, playAt:Date.now()}); return x.status==='open' ? 'new' : 'again'; }); }catch(err){}
    DU.busy.delete(d.id);
    if(!ok){ showToast('⚠️ Dieses Duell ist nicht mehr offen'); return; }
    if(ok==='new' && d.stake>0){ money=Math.round((money-d.stake)*100)/100; logTx(-d.stake, 'Duell-Einsatz vs @'+d.fromName); updateHud(); saveCurrentAccount(); }
    duShootout('⚔️ Duell gegen @'+d.fromName, d.fromName, async (goals, shots)=>{
      const uid=e.user.uid, a=d.a, winner= goals>a ? uid : goals<a ? d.from : 'draw';
      let gain= winner===uid ? d.stake*2 : winner==='draw' ? d.stake : 0;
      try{ await ON.fs.updateDoc(d.ref, {status:'done', b:goals, bShots:shots, winner, paidB:true, doneAt:Date.now()}); }
      catch(ex){ showToast('⚠️ Ergebnis konnte nicht gespeichert werden – versuch es nochmal'); fbShowView('fbHub'); fbHubTab('duel'); return; }
      if(gain>0){ money=Math.round((money+gain)*100)/100; logTx(gain, 'Elfmeter-Duell vs @'+d.fromName); updateHud(); }
      const res=winner===uid?'w':winner==='draw'?'d':'l';
      duLog({vs:d.fromName, my:goals, th:a, res, stake:d.stake}); saveCurrentAccount(); clSave(true);
      onShoutQ(res==='w'?'🏆 Sieg gegen @'+d.fromName+'! '+goals+':'+a+(gain?' +'+fmtMoney(gain):''):res==='d'?'🤝 Unentschieden gegen @'+d.fromName+' ('+goals+':'+a+')':'❌ @'+d.fromName+' gewinnt '+a+':'+goals, {kind:'duel', style:res==='w'?'green':res==='l'?'red':'gold', ms:6000});
      fbShowView('fbHub'); fbHubTab('duel');
    });
  }
  async function duDecline(d){ try{ await ON.fs.updateDoc(d.ref, {status:'declined', paidB:true}); showToast('Duell abgelehnt'); }catch(e){ showToast('⚠️ Fehler'); } }
  async function duCancel(d){
    const e=clCur(); if(DU.busy.has(d.id)) return; DU.busy.add(d.id);
    try{
      const x=await ON.fs.runTransaction(e.db, async t=>{ const s=await t.get(d.ref); if(!s.exists()) return null; const v=s.data(); if(v.paidA) return null;
        if(v.status==='open' || (v.status==='playing' && Date.now()-(v.playAt||0)>3600000)){ t.update(d.ref, {status:'cancelled', paidA:true}); return v; } return null; });
      if(x){ if(x.stake>0){ money=Math.round((money+x.stake)*100)/100; logTx(x.stake, 'Duell zurückgezogen'); updateHud(); } saveCurrentAccount(); clSave(true); showToast('↩️ Duell zurückgezogen'+(x.stake>0?' – Einsatz zurück':'')); }
      else showToast('⏳ Geht gerade nicht – @'+d.toName+' schießt schon');
    }catch(err){ showToast('⚠️ Fehler'); }
    DU.busy.delete(d.id);
  }
  function duRender(){
    const box=el('fbTabDuel'); if(!box) return; const esc=musEsc;
    if(!clEnabled()){ box.innerHTML='<div class="fbNote" style="color:#8ea3d9">Online-Funktionen sind in dieser Version aus.</div>'; return; }
    if(!mpReady()){ box.innerHTML=mpNeedHtml('Elfmeter-Duell gegen echte Spieler'); box.querySelector('[data-mpset]').onclick=()=>openApp('settings'); return; }
    let h='<div class="duHero"><span class="duVs">⚔️</span><b>Elfmeter-Duell</b><span>Fordere echte Spieler heraus: Jeder schießt '+DU_SHOTS+' Elfmeter. Wer mehr trifft, gewinnt den ganzen Pott. Unentschieden = Einsatz zurück.</span></div>';
    const inc=DU.inc.filter(d=>d.status==='open' || d.status==='playing');
    if(inc.length){
      h+='<div class="fbPanelHead" style="margin:4px 0 8px">HERAUSFORDERUNGEN AN DICH</div>';
      inc.forEach(d=>{ h+='<div class="fbOffer"><span class="fbFlag">⚔️</span><div class="fbOfInfo"><b>@'+esc(d.fromName)+'</b>'+(d.stake>0?'Einsatz '+fmtMoney(d.stake)+' · Pott '+fmtMoney(d.stake*2):'Freundschaftsduell')+'<br>Er/Sie hat schon geschossen: <b style="display:inline;color:#ffd76a">?/'+DU_SHOTS+'</b></div>'+
        '<div style="display:flex;flex-direction:column;gap:5px">'+(d.status==='playing'?'<button data-dua="'+d.id+'">Weiter</button>':'<button data-dua="'+d.id+'">Annehmen</button><button data-dud="'+d.id+'" style="background:#2a1a3a;color:#ff9a9a">Ablehnen</button>')+'</div></div>'; });
    }
    h+='<div class="fbPanel" style="margin:6px 0 12px"><div class="fbPanelHead">SPIELER HERAUSFORDERN</div>'+
      '<div class="fbInRow"><div class="olAt" style="flex:1;margin:0"><span>@</span><input id="duTo" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="username" value="'+esc(DU.to)+'"></div></div>'+
      '<div class="fbInRow"><input id="duStake" class="fbInput" style="margin:0" inputmode="decimal" autocomplete="off" placeholder="Einsatz (0 = nur Ehre)" value="'+esc(DU.stake)+'"></div>'+
      '<div class="admChips" style="margin-bottom:8px">'+['0','10k','100k','1M','10M'].map(q=>'<button class="admChip" data-dq="'+q+'">'+(q==='0'?'Nur Ehre':q)+'</button>').join('')+'</div>'+
      '<button class="fbBtn primary" id="duGo">⚔️ Elfmeter schießen & herausfordern</button><div class="clErr" id="duErr"></div></div>';
    const out=DU.out.filter(d=>d.status==='open' || d.status==='playing');
    if(out.length){
      h+='<div class="fbPanelHead" style="margin:4px 0 8px">DEINE OFFENEN DUELLE</div>';
      out.forEach(d=>{ h+='<div class="fbOffer"><span class="fbFlag">⏳</span><div class="fbOfInfo"><b>@'+esc(d.toName)+'</b>Du: '+d.a+'/'+DU_SHOTS+' · '+(d.stake>0?'Einsatz '+fmtMoney(d.stake):'Freundschaftsduell')+'<br>'+(d.status==='playing'?'⚽ @'+esc(d.toName)+' schießt gerade …':'wartet auf Antwort')+'</div><button data-duc="'+d.id+'" style="background:#2a1a3a;color:#ff9a9a">Zurückziehen</button></div>'; });
    }
    if(mpState.duelLog.length){
      h+='<div class="fbPanel"><div class="fbPanelHead">LETZTE DUELLE</div>'+mpState.duelLog.map(x=>'<div style="display:flex;justify-content:space-between;font-size:11.5px;padding:3px 0"><span>vs @'+esc(x.vs)+(x.stake>0?' · '+fmtMoney(x.stake):'')+'</span><span class="duScore '+x.res+'">'+x.my+':'+x.th+' '+(x.res==='w'?'SIEG':x.res==='l'?'NIEDERLAGE':'REMIS')+'</span></div>').join('')+'</div>';
    }
    box.innerHTML=h;
    el('duTo').oninput=()=>{ DU.to=el('duTo').value.replace(/^@/,''); };
    el('duStake').oninput=()=>{ DU.stake=el('duStake').value; };
    box.querySelectorAll('[data-dq]').forEach(b=>b.onclick=()=>{ DU.stake=b.dataset.dq; el('duStake').value=DU.stake==='0'?'':DU.stake; if(DU.stake==='0') DU.stake=''; });
    el('duGo').onclick=duChallenge;
    box.querySelectorAll('[data-dua]').forEach(b=>b.onclick=()=>{ const d=DU.inc.find(x=>x.id===b.dataset.dua); if(d) duAccept(d); });
    box.querySelectorAll('[data-dud]').forEach(b=>b.onclick=()=>{ const d=DU.inc.find(x=>x.id===b.dataset.dud); if(d) duDecline(d); });
    box.querySelectorAll('[data-duc]').forEach(b=>b.onclick=()=>{ const d=DU.out.find(x=>x.id===b.dataset.duc); if(d) duCancel(d); });
  }

  // ---------- Collabs mit echten Spielern (Influencer & Musiker) ----------
  const CO={inc:[], unsubIn:null, unsubOut:null, busy:new Set(), seen:new Set(), to:{inf:'', mus:''}, last:0};
  const CO_NAME={inf:'Collab-Stream', mus:'Feature-Song'}, CO_UNIT={inf:'Abos', mus:'Fans'};
  const coSize=kind=>kind==='inf'?subscribers:musFans;
  function coGain(kind, partner){ const own=coSize(kind); return Math.round(Math.min(Math.max(0,partner||0)*0.05+40, Math.max(400, own*0.25))); }
  function coApply(kind, partnerSize, partnerName){
    const now=Date.now(); mpState.coDone=mpState.coDone||{}; for(const k in mpState.coDone) if(now-mpState.coDone[k]>86400000) delete mpState.coDone[k];
    const key=kind+':'+partnerName, today=Object.keys(mpState.coDone).filter(k=>k.startsWith(kind+':')).length;
    const g=(mpState.coDone[key] || today>=5) ? 0 : coGain(kind, partnerSize);
    if(g>0) mpState.coDone[key]=now;
    if(kind==='inf') subscribers+=g; else musFans+=g;
    mpState.boost[kind]=Date.now()+20*60000;
    saveCurrentAccount(); clSave(true);
    onShoutQ((kind==='inf'?'🎥':'🎤')+' '+CO_NAME[kind]+' mit @'+partnerName+'! '+(g>0?'+'+g.toLocaleString('de-DE')+' '+CO_UNIT[kind]+' · ':'')+'20 Min ×1,3 Boost', {kind:'collab', ms:6500});
    if(currentApp==='influencer' || currentApp==='musiker'){ try{ mpCollabRender(kind); }catch(e){} }
  }
  function coStart(){
    if(!clReady() || CO.unsubIn) return;
    const e=clCur(), F=ON.fs, uid=e.user.uid;
    try{
      CO.unsubIn=F.onSnapshot(F.query(F.collection(e.db,'collabs'), F.where('to','==',uid), F.where('status','==','open')), snap=>{
        CO.inc=snap.docs.map(d=>Object.assign({id:d.id, ref:d.ref}, d.data()));
        CO.inc.forEach(d=>{ if(!CO.seen.has(d.id)){ CO.seen.add(d.id); if(Date.now()-(d.at||0)<6*3600000) onShoutQ('@'+d.fromName+' will einen '+CO_NAME[d.kind]+' mit dir! ('+(d.kind==='inf'?'Influencer':'Musiker')+'-App)', {kind:'collab', ms:6000}); } });
        if(currentApp==='influencer') mpCollabRender('inf'); if(currentApp==='musiker') mpCollabRender('mus');
      }, ()=>{});
      CO.unsubOut=F.onSnapshot(F.query(F.collection(e.db,'collabs'), F.where('from','==',uid), F.where('seenA','==',false)), snap=>{
        snap.docs.forEach(d=>{ const x=d.data(); if(x.status==='open' || CO.busy.has(d.id)) return; CO.busy.add(d.id);
          ON.fs.runTransaction(e.db, async t=>{ const s=await t.get(d.ref); if(!s.exists()||s.data().seenA) return null; t.update(d.ref, {seenA:true}); return s.data(); })
            .then(v=>{ if(!v) return; if(v.status==='accepted') coApply(v.kind, v.toSize, v.toName); else onShoutQ('@'+v.toName+' hat deine Collab-Anfrage abgelehnt', {kind:'collab', style:'white', ms:4500}); })
            .catch(()=>{}).finally(()=>CO.busy.delete(d.id)); });
      }, ()=>{});
    }catch(err){}
  }
  async function coRequest(kind){
    const err=t=>{ const x=el('coErr_'+kind); if(x) x.textContent=t; sfxError(); };
    if(!mpReady()) return err('Online-Konto mit @username nötig.');
    if(Date.now()-CO.last<30000) return err('Kurz warten – eine Anfrage alle 30 Sekunden.');
    let u; try{ u=await mpFindUser(CO.to[kind]); }catch(e){ return err(e.message); }
    const e=clCur();
    try{
      await ON.fs.setDoc(ON.fs.doc(e.db,'collabs','c'+Date.now().toString(36)+'_'+e.user.uid.slice(0,6)), {from:e.user.uid, fromName:CL.username, to:u.uid, toName:u.name, kind, fromSize:Math.floor(coSize(kind)), status:'open', seenA:false, at:Date.now()});
      CO.last=Date.now(); CO.to[kind]=''; showToast('🤝 Anfrage an @'+u.name+' gesendet'); sfxWin(); mpCollabRender(kind);
    }catch(ex){ err('Senden fehlgeschlagen ('+((ex&&ex.code)||'offline')+')'); }
  }
  async function coAnswer(d, yes){
    if(CO.busy.has(d.id)) return; CO.busy.add(d.id);
    try{
      await ON.fs.updateDoc(d.ref, yes ? {status:'accepted', toSize:Math.floor(coSize(d.kind)), accAt:Date.now()} : {status:'declined'});
      if(yes) coApply(d.kind, d.fromSize, d.fromName); else showToast('Anfrage abgelehnt');
    }catch(ex){ showToast('⚠️ Fehler ('+((ex&&ex.code)||'offline')+')'); }
    CO.busy.delete(d.id);
  }
  function mpCollabRender(kind){
    const box=el(kind==='inf'?'infMpBox':'musMpBox'); if(!box) return; const esc=musEsc;
    if(!clEnabled()){ box.innerHTML=''; return; }
    if(!mpReady()){ box.innerHTML=mpNeedHtml(kind==='inf'?'Collab mit echten Spielern':'Feature mit echten Spielern'); box.querySelector('[data-mpset]').onclick=()=>openApp('settings'); return; }
    const inc=CO.inc.filter(d=>d.kind===kind), bl=(mpState.boost[kind]||0)-Date.now();
    let h='<div class="mpBox"><h4>'+(kind==='inf'?'🎥 Collab mit echten Spielern':'🎤 Feature mit echten Spielern')+' <span class="mpLive">MULTIPLAYER</span></h4>'+
      '<p>Schick einem anderen Spieler eine Anfrage. Nimmt er an, bekommt ihr beide neue '+CO_UNIT[kind]+' (je größer der Partner, desto mehr) und 20 Minuten lang ×1,3 '+CO_UNIT[kind]+' bei allem, was ihr macht. Bonus-'+CO_UNIT[kind]+' gibt es mit jedem Partner 1× pro Tag (max. 5 Partner).</p>'+
      '<div class="mpRow"><div class="olAt"><span>@</span><input id="coTo_'+kind+'" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="username" value="'+esc(CO.to[kind])+'"></div><button class="mpBtn" id="coGo_'+kind+'">Anfragen</button></div><div class="clErr" id="coErr_'+kind+'"></div>';
    inc.forEach(d=>{ h+='<div class="mpReq"><span style="font-size:20px">'+(kind==='inf'?'🎥':'🎤')+'</span><div class="mpInf"><b>@'+esc(d.fromName)+'</b><small>'+(d.fromSize||0).toLocaleString('de-DE')+' '+CO_UNIT[kind]+' · Bonus für dich: +'+coGain(kind, d.fromSize).toLocaleString('de-DE')+'</small></div><button class="mpBtn green" data-coy="'+d.id+'">Annehmen</button><button class="mpBtn red" data-con="'+d.id+'">✕</button></div>'; });
    if(bl>0) h+='<div class="mpBoost">⚡ Collab-Boost aktiv: ×1,3 '+CO_UNIT[kind]+' · noch '+Math.ceil(bl/60000)+' Min</div>';
    box.innerHTML=h+'</div>';
    el('coTo_'+kind).oninput=()=>{ CO.to[kind]=el('coTo_'+kind).value.replace(/^@/,''); };
    el('coGo_'+kind).onclick=()=>coRequest(kind);
    box.querySelectorAll('[data-coy]').forEach(b=>b.onclick=()=>{ const d=CO.inc.find(x=>x.id===b.dataset.coy); if(d) coAnswer(d, true); });
    box.querySelectorAll('[data-con]').forEach(b=>b.onclick=()=>{ const d=CO.inc.find(x=>x.id===b.dataset.con); if(d) coAnswer(d, false); });
  }

  // ---- Rangliste (eigene App) ----
  const RK_TABS={money:{f:'money', t:'🏆 Reichste Spieler', s:'Top 50 nach Kontostand', b:'💰 Geld'}, kebab:{f:'kebabsW', t:'🥙 Döner-König der Woche', s:'Meiste verkaufte Döner diese Woche · Reset jeden Montag', b:'🥙 Döner'}, goals:{f:'fbGoals', t:'⚽ Torjäger', s:'Meiste Karriere-Tore im Fußballer-Modus', b:'⚽ Tore'}};
  let rkTab='money'; const rkCache={};
  async function clLoadRank(force){
    if(!clEnabled() || !ON.fs || !ON.db) return;
    const tab=rkTab, c=rkCache[tab];
    if(!force && c && Date.now()-c.at<9000){ CL.rank=c.list; return; }
    rkCache[tab]={list:c?c.list:null, at:Date.now()};
    try{
      const F=ON.fs, s=await F.getDocs(F.query(F.collection(ON.db,'leaderboard'), F.orderBy(RK_TABS[tab].f,'desc'), F.limit(tab==='kebab'?100:50)));
      let list=s.docs.map(d=>Object.assign({uid:d.id}, d.data()));
      if(tab==='kebab') list=list.filter(r=>r.kw===mpWeek() && r.kebabsW>0).slice(0,50);
      if(tab==='goals') list=list.filter(r=>r.fbGoals>0);
      rkCache[tab]={list, at:Date.now()}; if(rkTab===tab) CL.rank=list; CL.err='';
    }catch(err){ CL.rankErr=(err&&err.code)||'offline'; }
    if(currentApp==='rangliste') rkRender();
  }
  // ---- Globaler Chat ----
  const CH={unsub:null, list:[], last:0, sending:false, err:'', warn:0, warnFor:null};
  // Beleidigungen & rassistische Wörter (DE/EN). Erkennt auch 3-fache Buchstaben, Leetspeak (hur3n50hn) und Punkte/Leerzeichen dazwischen.
  const CH_W=['mongo','spast','spasti','spasten','spacko','fag','fags','spic','paki','gook','coon','kike','chink','tranny','dyke','hure','huren','kys','hoe','neger','negers','nigga','niga'];
  const CH_C=['hurensohn','hurenkind','hurentochter','wichser','fotze','missgeburt','schwuchtel','kanake','kanacke','zigeuner','nigger','niggah','nigga','faggot','motherfucker','cunt','retarded','judensau','kameltreiber','schlitzauge','wetback','beaner','towelhead','spastiker','bastard','huso','hurens','bitch','whore','slut','nutte','schlampe','retard'];
  const CH_J=['fickdich','fickdeine','fickeuch','heilhitler','siegheil','fuckyou','fucku','sonofabitch','killyourself','dubehindert','bistbehindert','duspast','duopfer','duhurensohn','dumissgeburt','duschlampe','dunutte','duhure','dubastard','deinemutteristeine'];
  const chRx=w=>new RegExp(w.split('').map(c=>c.replace(/[^a-z]/g,'')+'+').join(''));
  const CH_RX={w:CH_W.map(w=>new RegExp('^'+chRx(w).source+'$')), c:CH_C.map(chRx), j:CH_J.concat(CH_C.filter(w=>w.length>=7)).map(chRx)};
  function chNorm(t){ const n=String(t||'').toLowerCase().replace(/ß/g,'ss').normalize('NFD').replace(/[̀-ͯ]/g,'')
      .replace(/[0]/g,'o').replace(/[1!|]/g,'i').replace(/3/g,'e').replace(/[4@]/g,'a').replace(/[5$]/g,'s').replace(/7/g,'t');
    const words=n.split(/[^a-z]+/).filter(Boolean); return {words, joined:words.join('')}; }
  function chExtra(){ try{ const l=ON && ON.live && ON.live.chatBan; return Array.isArray(l)?l.map(x=>String(x).toLowerCase().replace(/[^a-z]/g,'')).filter(x=>x.length>=3):[]; }catch(e){ return []; } }
  function chBadHit(t){ const N=chNorm(t), ex=chExtra().map(chRx);
    for(const w of N.words){ if(CH_RX.w.some(r=>r.test(w)) || CH_RX.c.some(r=>r.test(w)) || ex.some(r=>r.test(w))) return true; }
    return CH_RX.j.some(r=>r.test(N.joined)) || ex.some(r=>r.source.length>=14 && r.test(N.joined)); }
  const CH_BAD=/$^/g;
  function chatWarnLocal(uid){ try{ return +localStorage.getItem(SAVE_NS+'chWarn_'+uid)||0; }catch(e){ return 0; } }
  async function chatLoadWarn(){ const e=clCur(); if(!e || !mpReady()) return; const uid=e.user.uid; if(CH.warnFor===uid) return; CH.warnFor=uid; CH.warn=chatWarnLocal(uid);
    try{ const d=await ON.fs.getDoc(ON.fs.doc(e.db,'chatWarn',uid)); if(d.exists()) CH.warn=Math.max(CH.warn, d.data().n||1); }catch(_){}
    chatRenderBar(); }
  function chatOpen(){ chatRenderBar(); chatRender(); chatSub(); chatLoadWarn(); }
  function chatPop(kind){ const o=document.createElement('div'); o.className='chPop '+kind;
    o.innerHTML=kind==='ban'?'<div class="chPopCard"><div class="chPopIco">🚫</div><h3>Gesperrt</h3><p>Du hast im Chat nach einer Mahnung erneut beleidigt.<br>Dein Online-Konto ist jetzt <b>gesperrt</b> – Chat, Rangliste und Senden gehen nicht mehr.</p><small>Nur der Admin kann die Sperre aufheben.</small><button>Verstanden</button></div>'
      :'<div class="chPopCard"><div class="chPopIco">⚠️</div><h3>Mahnung</h3><p>Beleidigungen und rassistische Wörter sind im Chat verboten. Deine Nachricht wurde <b>nicht</b> gesendet.</p><p class="chPopRed">Beim nächsten Mal wirst du automatisch <b>gesperrt</b>.</p><button>Okay, verstanden</button></div>';
    document.body.appendChild(o); o.querySelector('button').onclick=()=>o.remove(); try{ sfxError(); }catch(_){} }
  async function chatStrike(text){
    const e=clCur(); if(!e) return; const uid=e.user.uid, F=ON.fs; let n=Math.max(CH.warn||0, chatWarnLocal(uid));
    try{ const d=await F.getDoc(F.doc(e.db,'chatWarn',uid)); if(d.exists()) n=Math.max(n, d.data().n||1); }catch(_){}
    if(n<1){
      CH.warn=1; try{ localStorage.setItem(SAVE_NS+'chWarn_'+uid,'1'); }catch(_){}
      try{ await F.setDoc(F.doc(e.db,'chatWarn',uid), {n:1, at:Date.now(), name:CL.username||'', text:String(text).slice(0,80)}); }catch(_){}
      chatPop('warn'); chatRenderBar(); return;
    }
    try{ localStorage.setItem(SAVE_NS+'chWarn_'+uid,'2'); }catch(_){}
    try{ await F.setDoc(F.doc(e.db,'banned',uid), {username:CL.username||'', at:Date.now(), auto:true, reason:'Chat: Beleidigung nach Mahnung'}); }catch(_){}
    try{ await F.deleteDoc(F.doc(e.db,'leaderboard',uid)); }catch(_){}
    CL.banned=true; CH.warn=2; chatPop('ban'); chatRenderBar(); try{ clRenderAll(); }catch(_){}
  }
  function chatLeave(){ if(CH.unsub){ try{ CH.unsub(); }catch(e){} CH.unsub=null; } }
  function chatSub(){
    if(CH.unsub || !onEnabled()) return;
    onInit().then(()=>{ if(!ON.app || CH.unsub || currentApp!=='chat') return;
      try{ const F=ON.fs; CH.unsub=F.onSnapshot(F.query(F.collection(ON.db,'chat'), F.orderBy('at','desc'), F.limit(60)), snap=>{ CH.err=''; CH.list=snap.docs.map(d=>Object.assign({id:d.id}, d.data())).sort((a,b)=>(a.at||0)-(b.at||0)); chatRender(); }, err=>{ CH.err=(err&&err.code)||'Fehler'; chatRender(); }); }catch(e){ CH.err='offline'; chatRender(); } }).catch(()=>{});
  }
  function chatMyUid(){ try{ return clCur().user.uid; }catch(e){ return null; } }
  function chatRender(){
    const box=el('chatList'); if(!box) return; const esc=musEsc, me=chatMyUid(), atEnd=box.scrollHeight-box.scrollTop-box.clientHeight<80;
    if(!onEnabled()){ box.innerHTML='<div class="admCard admCenter"><div class="admBigIco">💬</div><h3>Chat nicht verfügbar</h3><p>'+(MODDED?'In der Testversion ist der Chat aus.':'Der Chat geht nur auf der offiziellen Seite.')+'</p></div>'; return; }
    if(CH.err && !CH.list.length){ box.innerHTML='<div class="admCard admCenter"><div class="admBigIco">📡</div><h3>Chat lädt nicht</h3><p>'+(CH.err==='permission-denied'?'Die Firestore-Regeln für den Chat fehlen noch.':'Keine Verbindung ('+esc(CH.err)+').')+'</p></div>'; return; }
    if(!CH.list.length){ box.innerHTML='<div class="chatEmpty">💬<b>Noch keine Nachrichten</b><small>Schreib als Erste/r etwas!</small></div>'; return; }
    let lastDay='';
    box.innerHTML=CH.list.map(m=>{ const d=new Date(m.at||0), day=d.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'}), mine=me && m.uid===me;
      let h=''; if(day!==lastDay){ lastDay=day; h+='<div class="chatDay">'+day+'</div>'; }
      return h+'<div class="chatMsg'+(mine?' me':'')+(m.adm?' adm':'')+'"><div class="chatHead"><b>'+(m.adm?'👑 ':'')+(gxMutOn()?'🌌 <span class="gxName">@'+esc(m.name||'?')+'</span>':'@'+esc(m.name||'?'))+'</b>'+(m.rb?'<i>R'+((+m.rb||0)%10000)+'</i>':'')+'<span>'+d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+'</span>'+(ON.admin||mine?'<button class="chatDel" data-chdel="'+esc(m.id)+'" aria-label="Löschen">✕</button>':'')+'</div><div class="chatText">'+esc(m.text||'')+'</div></div>'; }).join('');
    box.querySelectorAll('[data-chdel]').forEach(b=>b.onclick=()=>chatDelete(b.dataset.chdel));
    if(atEnd || !box.dataset.scrolled){ box.scrollTop=box.scrollHeight; box.dataset.scrolled='1'; }
  }
  function chatRenderBar(){
    const bar=el('chatBar'); if(!bar) return;
    if(!onEnabled()){ bar.innerHTML=''; return; }
    if(CL.banned){ bar.innerHTML='<div class="chatJoin ban"><span>🚫 Du bist gesperrt und kannst nicht mehr schreiben.</span></div>'; return; }
    if(!mpReady()){ bar.innerHTML='<div class="chatJoin"><span>Zum Schreiben brauchst du ein Online-Konto mit @username.</span><button id="chatToSet">⚙️ Verbinden</button></div>'; el('chatToSet').onclick=()=>openApp('settings'); return; }
    bar.innerHTML=(CH.warn>=1?'<div class="chatWarnLine">⚠️ Du hast eine Mahnung – noch eine Beleidigung und du wirst gesperrt.</div>':'')+'<input id="chatIn" maxlength="200" autocomplete="off" placeholder="Nachricht an alle als @'+musEsc(CL.username)+' …"><button id="chatGo" aria-label="Senden">➤</button>';
    el('chatGo').onclick=chatSend; el('chatIn').onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); chatSend(); } };
  }
  async function chatSend(){
    const inp=el('chatIn'); if(!inp || CH.sending) return; let t=inp.value.replace(/\s+/g,' ').trim().slice(0,200); if(!t) return;
    const wait=4000-(Date.now()-CH.last); if(wait>0){ showToast('⏳ Kurz warten ('+Math.ceil(wait/1000)+' s) – kein Spam'); return; }
    const e=clCur(); if(!e || !mpReady()){ chatRenderBar(); return; }
    if(chBadHit(t)){ inp.value=''; CH.last=Date.now(); CH.sending=true; try{ await chatStrike(t); }catch(_){} CH.sending=false; return; }
    CH.sending=true;
    try{ const msg={uid:e.user.uid, name:CL.username, text:t, at:Date.now(), rb:rebirthLevel||0}; if(ON.admin && ON.user && ON.user.uid===e.user.uid) msg.adm=true;
      await ON.fs.addDoc(ON.fs.collection(e.db,'chat'), msg); CH.last=Date.now(); inp.value=''; sfxTap(); }
    catch(err){ showToast(err&&err.code==='permission-denied'?'⛔ Senden nicht erlaubt (gesperrt oder Regeln fehlen)':'⚠️ Senden fehlgeschlagen'); sfxError(); }
    CH.sending=false;
  }
  async function chatDelete(id){
    try{ const m=CH.list.find(x=>x.id===id); const e=(!ON.admin && m && m.uid===chatMyUid())?clCur():null;
      if(e) await ON.fs.deleteDoc(ON.fs.doc(e.db,'chat',id)); else await ON.fs.deleteDoc(ON.fs.doc(ON.db,'chat',id)); showToast('🗑️ Nachricht gelöscht'); }
    catch(err){ showToast('⚠️ Löschen fehlgeschlagen'); }
  }
  function rkRender(){
    const box=el('rkBody'); if(!box) return; const esc=musEsc;
    if(!clEnabled()){ box.innerHTML='<div class="admCard admCenter"><div class="admBigIco">🏆</div><h3>Rangliste nicht verfügbar</h3><p>'+(MODDED?'In der Testversion ist die Rangliste aus.':'Online-Funktionen sind noch nicht eingerichtet.')+'</p></div>'; return; }
    if(!ON.app){ box.innerHTML='<div class="admCard admCenter"><div class="admBigIco">📡</div><h3>Offline</h3><p>Keine Verbindung. Die Rangliste lädt, sobald du wieder Internet hast.</p></div>'; onInit().then(()=>{ if(currentApp==='rangliste') rkRender(); }); return; }
    CL.rank=rkCache[rkTab]?rkCache[rkTab].list:null; clLoadRank(false);
    const acc=clLinkedAcc(), me=acc&&clCur()?clCur().user.uid:null, RT=RK_TABS[rkTab];
    const val=r=>rkTab==='kebab'?(r.kebabsW||0).toLocaleString('de-DE')+' 🥙':rkTab==='goals'?(r.fbGoals||0).toLocaleString('de-DE')+' ⚽':fmtMoney(r.money||0);
    let h='<div class="olHero"><div class="olHeroT">'+RT.t+'</div><div class="olHeroS">'+RT.s+' · aktualisiert sich alle 10 Sekunden</div></div>'+
      '<div class="rkTabs">'+Object.entries(RK_TABS).map(([k,v])=>'<button data-rk="'+k+'" class="'+(k===rkTab?'on':'')+'">'+v.b+'</button>').join('')+'</div>';
    if(!CL.rank) h+='<p class="admHint" style="text-align:center">Lade Rangliste …</p>';
    else if(!CL.rank.length) h+='<div class="admEmpty">Noch niemand auf der Rangliste.</div>';
    else {
      const myIdx=me?CL.rank.findIndex(r=>r.uid===me):-1;
      if(myIdx>=0) h+='<div class="rkMe"><span>Dein Platz</span><b>#'+(myIdx+1)+'</b><small>@'+esc(CL.rank[myIdx].username)+' · '+val(CL.rank[myIdx])+'</small></div>';
      h+='<div class="admList">'+CL.rank.map((r,i)=>{ const isMe=me && r.uid===me;
        return '<div class="olRow'+(isMe?' me':'')+(i<3?' top':'')+'"><span class="olPos">'+(i===0?'🥇':i===1?'🥈':i===2?'🥉':(i+1))+'</span><span class="olName"><b>'+(gxMutOn()?'🌌 <span class="gxName">@'+esc(r.username)+'</span>':'@'+esc(r.username))+'</b><small>'+(rkTab==='goals'&&r.fbOvr?'OVR '+r.fbOvr:'Rebirth '+(r.rebirth||0))+(isMe?' · Du':'')+'</small></span><span class="olMoney">'+val(r)+'</span>'+
          (!isMe && acc && CL.username ? '<button class="olSendTo" data-to="'+esc(r.username)+'" aria-label="Geld an @'+esc(r.username)+' senden">💸</button>':'')+'</div>'; }).join('')+'</div>';
      if(acc && CL.username && myIdx<0) h+='<p class="admHint" style="text-align:center">Du (@'+esc(CL.username)+') bist noch nicht in den Top 50.</p>';
    }
    if(!acc || !CL.username) h+='<div class="admCard rkJoin"><b>Selbst auf die Rangliste?</b><p>Verbinde deinen Account und wähle einen @username.</p><button class="admGo ghost" id="rkToSet">⚙️ Zum Online-Konto</button></div>';
    box.innerHTML=h;
    box.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>{ ppSendTo=b.dataset.to; openApp('paypal'); showPaypalTab('p2p'); });
    box.querySelectorAll('[data-rk]').forEach(b=>b.onclick=()=>{ rkTab=b.dataset.rk; sfxOpen(); rkRender(); });
    if(el('rkToSet')) el('rkToSet').onclick=()=>openApp('settings');
  }
  setInterval(()=>{ if(currentApp==='rangliste') clLoadRank(true); }, 10000);

  // ---- PayPal: Geld an Spieler senden ----
  let ppSendTo='', ppSendAmt='', ppSendNote='';
  function ppP2pRender(){
    const box=el('ppP2pBody'); if(!box) return; const esc=musEsc;
    if(!clEnabled()){ box.innerHTML='<div class="admCard admCenter"><div class="admBigIco">💸</div><h3>Nicht verfügbar</h3><p>'+(MODDED?'In der Testversion ist Senden aus.':'Online-Funktionen sind noch nicht eingerichtet.')+'</p></div>'; return; }
    const acc=clLinkedAcc();
    if(!acc || !CL.username){ box.innerHTML='<div class="admCard admCenter"><div class="admBigIco">💸</div><h3>Geld an Freunde senden</h3><p>Dafür brauchst du einen verbundenen Account mit eigenem @username.</p><button class="admGo" id="ppToSet">⚙️ Zum Online-Konto</button></div>'; el('ppToSet').onclick=()=>openApp('settings'); return; }
    let h='<div class="ppP2pFrom">Du sendest als <b>@'+esc(CL.username)+'</b></div>'+
      '<div class="admSec">Empfänger</div><div class="olAt"><span>@</span><input id="ppTo" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="username" value="'+esc(ppSendTo)+'"></div>'+
      '<div class="admSec">Betrag</div><input id="ppAmt" class="ppIn" autocomplete="off" placeholder="z. B. 50k oder 1M" value="'+esc(ppSendAmt)+'">'+
      '<div class="admChips">'+['1k','10k','100k','1M'].map(q=>'<button class="admChip" data-q="'+q+'">'+q+'</button>').join('')+'</div>'+
      '<div class="admSec">Nachricht (optional)</div><input id="ppNote" class="ppIn" maxlength="60" placeholder="z. B. Für das Auto 🚗" value="'+esc(ppSendNote)+'">'+
      '<button class="admGo ppSendBtn" id="ppSendBtn">💸 Senden</button><div class="clErr" id="ppSendErr"></div>';
    if(p2pLog.length) h+='<div class="admSec">Überweisungen</div><div class="admList">'+p2pLog.slice(0,15).map(x=>'<div class="olRow"><span class="olPos">'+(x.dir==='in'?'⬇️':'⬆️')+'</span><span class="olName"><b>'+(x.dir==='in'?'von':'an')+' @'+esc(x.name)+'</b><small>'+(x.note?esc(x.note)+' · ':'')+new Date(x.at).toLocaleDateString('de-DE')+'</small></span><span class="olMoney '+(x.dir==='in'?'in':'out')+'">'+(x.dir==='in'?'+':'−')+fmtMoney(x.amount)+'</span></div>').join('')+'</div>';
    box.innerHTML=h;
    el('ppTo').oninput=()=>{ ppSendTo=el('ppTo').value.replace(/^@/,''); };
    el('ppAmt').oninput=()=>{ ppSendAmt=el('ppAmt').value; };
    el('ppNote').oninput=()=>{ ppSendNote=el('ppNote').value; };
    box.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{ ppSendAmt=b.dataset.q; el('ppAmt').value=ppSendAmt; });
    el('ppSendBtn').onclick=()=>{
      const amt=parseAmt(ppSendAmt), to=ppSendTo.trim().replace(/^@/,'').toLowerCase();
      if(!to || !(amt>0)){ el('ppSendErr').textContent='Gib @username und Betrag ein.'; return; }
      clAsk('Geld senden?', fmtMoney(amt)+' an @'+to+' senden? Das kann nicht rückgängig gemacht werden.', [
        {label:'💸 Jetzt senden', cls:'green', fn:async()=>{ const sb=el('ppSendBtn'); if(sb){ sb.disabled=true; sb.textContent='⏳ Wird gesendet …'; } if(el('ppSendErr')) el('ppSendErr').textContent=''; try{ await clSend(to, amt, ppSendNote); showToast('💸 '+fmtMoney(amt)+' an @'+to+' gesendet'); ppSendAmt=''; ppSendNote=''; ppP2pRender(); updateHud(); }catch(e){ sfxError(); const sb2=el('ppSendBtn'); if(sb2){ sb2.disabled=false; sb2.textContent='💸 Senden'; } if(el('ppSendErr')) el('ppSendErr').textContent=e.message; } }},
        {label:'Abbrechen', cls:'ghost'}]);
    };
  }

  // ---- Einstellungen: Online-Konto des aktiven Accounts ----
  function clRenderSettings(){
    const box=el('setCloudBox'); if(!box) return; const esc=musEsc;
    if(!clEnabled()){ box.innerHTML=''; return; }
    const a=clCurAcc(); if(!a){ box.innerHTML=''; return; }
    let h='<h3>☁️ Online-Konto</h3>';
    const e=clCur(), linked=clLinkedAcc();
    if(!a.uid){
      h+='<div class="setCl"><p>„<b>'+esc(a.name)+'</b>“ ist nur auf diesem Gerät gespeichert. Verbinde ihn mit Google oder einer E-Mail, um auf Handy, iPad und PC weiterzuspielen. Jeder Account kann seine eigene E-Mail haben.</p><button class="admGo" id="setClLink">☁️ Account verbinden</button></div>';
    } else if(!linked){
      const loading = a.appKey && (!e || !e.ready);
      h+='<div class="setCl"><div class="setClRow"><span class="alDot"></span><div><b>'+(loading?(ON.app?'Verbinde …':'Offline'):'Abgemeldet')+'</b><small>'+esc(a.email||'')+'</small></div></div>'+(loading?'':'<button class="admGo" id="setClLink">Wieder anmelden</button>')+'</div>';
    } else {
      const ago=CL.savedAt?Math.max(0,Math.round((Date.now()-CL.savedAt)/1000)):null;
      h+='<div class="setCl"><div class="admHead"><div class="admAv cl">'+esc((CL.username||a.email||'?').charAt(0).toUpperCase())+'</div><div class="admWho"><b>'+(CL.username?'@'+esc(CL.username):'Noch kein @username')+'</b><small>'+esc(e.user.email||a.email||'')+'</small></div><button class="admLink" id="setClOut">Abmelden</button></div>'+
        '<div class="setClRow"><span class="alDot'+(CL.err?'':' ok')+'"></span><div><b>'+(CL.err?'Speichern gerade nicht möglich':'Cloud-Speicherung aktiv')+'</b><small>'+(CL.err?'Fehler: '+esc(CL.err):ago==null?'Wird gleich gespeichert':'Zuletzt gespeichert vor '+(ago<60?ago+' Sek.':Math.round(ago/60)+' Min.'))+'</small></div><button class="admStop olSave" id="setClSave">Speichern</button></div>'+
        (CL.banned?'<div class="setWarn">🚫 Dein Account ist gesperrt – Rangliste und Senden sind deaktiviert.</div>':'')+
        (saveFlagged?'<div class="setWarn">⚠️ Dein Spielstand wurde außerhalb des Spiels verändert. Rangliste und Senden sind gesperrt.</div>':'')+
        '<div class="admSec">@username</div><div class="olAt"><span>@</span><input id="setClName" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="16" placeholder="dein_name" value="'+esc(CL.nameDraft||CL.username||'')+'"></div>'+
        '<button class="admGo'+(CL.username?' ghost':'')+'" id="setClNameBtn">'+(CL.username?'@username ändern':'@username sichern')+'</button><div class="clErr" id="setClNameErr"></div>'+
        '<p class="admHint">Auf einem anderen Gerät: Startbildschirm → ☁️ Mit Account anmelden – mit derselben E-Mail.</p></div>';
    }
    box.innerHTML=h;
    if(el('setClLink')) el('setClLink').onclick=()=>clOpenLogin('link');
    if(el('setClOut')) el('setClOut').onclick=()=>clAsk('Abmelden?', 'Der Spielstand bleibt auf diesem Gerät und in der Cloud gespeichert. Du kannst dich jederzeit wieder anmelden.', [{label:'Abmelden', fn:async()=>{ await clSave(true); ON.au.signOut(clCur().auth); }},{label:'Abbrechen', cls:'ghost'}]);
    if(el('setClSave')) el('setClSave').onclick=async()=>{ await clSave(true); showToast(CL.err?'⚠️ Speichern fehlgeschlagen':'☁️ Gespeichert'); };
    if(el('setClName')){
      el('setClName').oninput=()=>{ CL.nameDraft=el('setClName').value.toLowerCase(); };
      el('setClNameBtn').onclick=async()=>{ el('setClNameBtn').disabled=true;
        try{ const n=await clClaimName(el('setClName').value); CL.nameDraft=''; showToast('✅ Du bist jetzt @'+n); clRenderSettings(); }
        catch(err){ el('setClNameErr').textContent=err.message||clErrText(err); el('setClNameBtn').disabled=false; } };
    }
  }
  function clRenderAll(){
    try{
      if(currentApp==='settings' && !(document.activeElement && document.activeElement.id==='setClName')) clRenderSettings();
      if(currentApp==='rangliste') rkRender();
      if(currentApp==='paypal' && !el('pTabP2p').classList.contains('hidden') && !(document.activeElement && /^pp(To|Amt|Note)$/.test(document.activeElement.id))) ppP2pRender();
    }catch(e){}
  }
  setInterval(()=>{ if(currentApp==='settings' && clLinkedAcc() && !(document.activeElement && document.activeElement.id==='setClName')) clRenderSettings(); }, 10000);
  el('clStartBtn').classList.toggle('hidden', !clEnabled());
  el('clStartBtn').addEventListener('click', ()=>clOpenLogin('new'));
  onStatus();
  onInit().then(()=>{ if(clEnabled()) clActivate(); });

  // Autosave: alle 5 Sekunden + beim Schließen der Seite
  setInterval(()=>{ if(currentAccountId) saveCurrentAccount(); }, 5000);
  window.addEventListener('beforeunload', ()=>{ if(currentAccountId) saveCurrentAccount(); });

  el('retryBtn').addEventListener('click', ()=>{
    el('overScreen').classList.add('hidden');
    resetGame();
    saveCurrentAccount();
    openApp('home');
  });
