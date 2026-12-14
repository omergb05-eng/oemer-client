  // ===== Season 3 (Vorbereitung): S2-Geld 1:1 übernehmen, S1-Geld + Rebirths zurücksetzen =====
  const S3_SEASON=3;
  function s3Hash(str){ let h=2166136261; str=String(str); for(let i=0;i<str.length;i++){ h^=str.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
  function s3S2Dec(raw){ try{ const o=JSON.parse(raw); if(!o||!o.d||s3Hash(o.d+'|dp2')!==o.c) return null; const st=JSON.parse(o.d); return (st&&st.v&&st.money>=0)?st:null; }catch(e){ return null; } }
  const S3_CLAIM=SAVE_NS+'s2claim';
  function s3Claimed(){ try{ return !!localStorage.getItem(S3_CLAIM); }catch(e){ return false; } }
  function s3S2Money(){ try{ if(s3Claimed()) return 0; const st=s3S2Dec(localStorage.getItem(MODDED?'dp2mod_save':'dp2_save')); if(st){ localStorage.setItem(S3_CLAIM,'1'); return Math.round((+st.money||0)*100)/100; } }catch(e){} return 0; }
  function s3Migrate(s){
    if(!s || (s.season||0)>=S3_SEASON) return s;
    s=Object.assign({}, s); s.season=S3_SEASON;
    s.money=0; s.rebirthLevel=0; s.ordersDone=0; s.upgrades={knife:0,patience:0,tip:0}; s.holdings={}; s.cashbackPoints=0;
    const m=s3S2Money(); if(m>0){ s.money=m; s.s2in=m; }
    setTimeout(()=>{ try{ showToast(m>0?'🔄 Season-Wechsel: Geld & Rebirths zurückgesetzt – dein Season-2-Geld ('+fmtMoney(m)+') wurde 1:1 übernommen':'🔄 Season-Wechsel: Geld & Rebirths wurden zurückgesetzt'); }catch(e){} }, 2500);
    return s;
  }
  // Fallback: Season-2-Spielstand liegt (nur) in der IndexedDB
  (function s3Late(){ let tries=0; const iv=setInterval(()=>{ if(++tries>12 || s3Claimed()){ clearInterval(iv); return; } if(!currentAccountId) return;
    { const m0=s3S2Money(); if(m0>0){ money=Math.round((money+m0)*100)/100; showToast('🔄 Season-2-Geld übernommen: +'+fmtMoney(m0)); try{ saveCurrentAccount(); }catch(e){} clearInterval(iv); return; } }
    try{ const r=indexedDB.open(MODDED?'dp2mod_db':'dp2_db'); r.onerror=()=>{}; r.onsuccess=()=>{ try{ const db=r.result; if(!db.objectStoreNames.contains('kv')){ db.close(); return; } const q=db.transaction('kv').objectStore('kv').get('save'); q.onsuccess=()=>{ try{ db.close(); const st=s3S2Dec(q.result); if(st && !s3Claimed()){ localStorage.setItem(S3_CLAIM,'1'); const m=Math.round((+st.money||0)*100)/100; if(m>0){ money=Math.round((money+m)*100)/100; showToast('🔄 Season-2-Geld übernommen: +'+fmtMoney(m)); try{ saveCurrentAccount(); }catch(e){} } } }catch(e){} }; }catch(e){} }; }catch(e){} }, 3000); })();
  function applyState(s){
    s=s3Migrate(s);
    omState=(s.om&&typeof s.om==='object')?s.om:null; omReset(); setTimeout(omSyncGarage,400);
    econ=(s.econ && typeof s.econ==='object')?s.econ:{};
    skins=(s.skins && typeof s.skins==='object')?s.skins:{};
    money=s.money||0; lives=s.lives!=null?s.lives:3; ordersDone=s.ordersDone||0;
    rebirthLevel=Math.min(s.rebirthLevel||0, REBIRTH_LEVELS.length);
    upgrades=s.upgrades||{knife:0,patience:0,tip:0};
    cleanliness=s.cleanliness!=null?s.cleanliness:100;
    employees=s.employees||{cleaner:false,cashier:false,grillmaster:false};
    warehouse=s.warehouse||[]; activeListings=s.activeListings||[]; salesInbox=s.salesInbox||[];
    trend=s.trend||null; activePromo=s.activePromo||null; vinted=s.vinted||[];
    transactions=s.transactions||[]; cashbackPoints=s.cashbackPoints||0; txAudit=Array.isArray(s.txAudit)?s.txAudit:[]; txAuLast=null;
    holdings=s.holdings||{};
    tradeSavedState=Array.isArray(s.market)?s.market:null;
    ownedBusinesses=s.ownedBusinesses||[];
    garage=s.garage||[]; savedCars=s.savedCars||[]; carCart=s.carCart||[];
    casinoHistory=s.casinoHistory||[];
    selectedMachine = SLOT_MACHINES.find(m=>m.key===s.selectedMachineKey) || SLOT_MACHINES[0];
    soundOn = s.soundOn!==undefined ? s.soundOn : true;
    tickets = s.tickets||0;
    darkwebUnlocked=!!s.darkwebUnlocked; dwOrders=s.dwOrders||[]; dwInventory=s.dwInventory||[]; dwListings=s.dwListings||[]; dwInbox=s.dwInbox||[]; dwTestGranted=!!s.dwTestGranted; dwMarket=[]; dwDraft=null;
    dwListings.forEach(l=>{ if(!l.readyAt){ l.readyAt=Date.now()+300000; l.risk=0.05; } });
    if(!MODDED && dwTestGranted){
      // Test-Geld aus der alten Testversion wieder abziehen
      money=Math.max(0, Math.round((money-DW_TEST_MONEY)*100)/100);
      if(holdings.shd){ holdings.shd.units-=25; if(holdings.shd.units<1e-6) delete holdings.shd; }
      darkwebUnlocked=false; dwTestGranted=false;
    }
    taxItems=s.taxItems||[]; taxLog=s.taxLog||[]; jail=s.jail||null; jailQuiz=null;
    jailStats=Object.assign({stays:0, escapes:0, paidTax:0, lastReason:''}, s.jailStats||{});
    jailAsked=s.jailAsked||[]; auditDaysLeft=s.auditDaysLeft!=null?s.auditDaysLeft:4; taxPopupQueue=[]; taxPopupOpen=null;
    el('taxPopup').classList.add('hidden'); el('jailScreen').classList.add('hidden');
    infAbort(); musAbort();
    infP = (s.infP && s.infP.sk) ? Object.assign(infDefault(), s.infP, {sk:Object.assign(infDefault().sk, s.infP.sk)}) : infMigrate(s);
    subscribers = s.subscribers||0;
    infStats = s.infStats || {totalStreams:0, totalVideos:0, totalViewersEver:0};
    musP = (s.musP && s.musP.sk) ? Object.assign(musDefault(), s.musP, {sk:Object.assign(musDefault().sk, s.musP.sk)}) : musMigrate(s);
    musFans=s.musFans||0; musGenre=s.musGenre||'dance'; musTrend=s.musTrend||'kpop';
    adminGifts=Array.isArray(s.adminGifts)?s.adminGifts:[];
    p2pLog=Array.isArray(s.p2pLog)?s.p2pLog:[];
    mpState=Object.assign({kw:'', kn:0, boost:{inf:0, mus:0}, duelLog:[]}, s.mp||{}); if(!mpState.boost) mpState.boost={inf:0,mus:0}; if(!Array.isArray(mpState.duelLog)) mpState.duelLog=[];
    saveFlagged=!!s.flagged;
    musSongs=Array.isArray(s.musSongs)?s.musSongs:[]; musSongs.forEach(x=>{ if(x.video===-2) x.video=-1; }); musStats=Object.assign({songs:0, gigs:0, videos:0, earned:0}, s.musStats||{});
    if(tipSim){ tipSim.done=true; tipSim=null; }
    if(fbM){ fbM.done=true; if(fbM.raf) cancelAnimationFrame(fbM.raf); fbM=null; } if(fbShot){ cancelAnimationFrame(fbShot.raf); fbShot=null; } fbTry=null;
    try{ tr=Object.assign(trDefault(), s.tr||{}); tr.trophies=Object.assign(trDefault().trophies, (s.tr&&s.tr.trophies)||{}); if(!Array.isArray(tr.squad)) tr.squad=[]; if(!Array.isArray(tr.log)) tr.log=[]; if(!Array.isArray(tr.offers)) tr.offers=[]; if(!Array.isArray(tr.gone)) tr.gone=[]; fbMode=s.fbMode==='trainer'?'trainer':'player'; trM=null; trView='hub'; }catch(e){ tr=trDefault(); }
    try{ ag=agFix(s.ag); }catch(e){ ag=agDefault(); }
    try{ gxState=gxFix(s.gx); }catch(e){}
    try{ cod=codFix(s.cod); }catch(e){ cod=codDefault(); }
    try{ re=Object.assign(reDefault(), s.re||{}); ['owned','builds','trend'].forEach(k=>{ if(!re[k]||typeof re[k]!=='object'||Array.isArray(re[k])) re[k]={}; }); if(!Array.isArray(re.log)) re.log=[]; if(!Array.isArray(re.offersSeen)) re.offersSeen=[]; if(!RE_NODES[re.loc]) re.loc='F'; if(!Array.isArray(re.pos)||!(re.pos[0]>=0&&re.pos[0]<=RE_W&&re.pos[1]>=0&&re.pos[1]<=RE_H)||re.v!==2){ re.pos=null; re.v=2; } if(!re.bell||typeof re.bell!=='object') re.bell={}; if(!Array.isArray(re.golfSeen)) re.golfSeen=[]; reResetRuntime(); }catch(e){ re=reDefault(); }
    { const D=fbDefault(); fb=Object.assign(D, s.fb||{}); fb.awards=Object.assign(fbDefault().awards, (s.fb&&s.fb.awards)||{}); fb.nt=Object.assign({caps:0,goals:0,done:[]}, (s.fb&&s.fb.nt)||{}); if(!Array.isArray(fb.nt.done)) fb.nt.done=[]; if(!Array.isArray(fb.cards)) fb.cards=[]; if(!Array.isArray(fb.sRatings)) fb.sRatings=[]; if(!Array.isArray(fb.monthR)) fb.monthR=[];
      if(!fb.skills || typeof fb.skills!=='object') fb.skills={};
      if(s.fb && s.fb.sp==null) fb.sp=2+Math.floor((fb.apps||0)/10);
      if(fb.leagues && fb.stage==='career' && FB_LEAGUES[fb.league]){ const tgt=fb.leagues[fb.league].round||0;
        for(const lk in FB_LEAGUES){ if(!fb.leagues[lk]){ fb.leagues[lk]={table:FB_LEAGUES[lk].teams.map(()=>({p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0})), results:[], round:0}; while(fb.leagues[lk].round<Math.min(tgt,fbRounds(lk))) fbPlayRound(lk); } }
        if(!fb.cup) fb.cup={si:0, out:false, won:false, log:[]}; }
      if(fb.stage==='career' && (!fb.leagues || !fb.leagues.pl || (s.fb && s.fb.v!==2))){ fb.v=2; fbNewSeason(); } }
    driveLeave(); drv=null; driveBest=Object.assign({score:0, carKey:null}, s.driveBest||{}); driveStats=Object.assign({runs:0, earned:0, coins:0, bestDist:0}, s.driveStats||{});
    tipHistory=Array.isArray(s.tipHistory)?s.tipHistory:[]; tipStats=Object.assign({bets:0, won:0, staked:0, paid:0}, s.tipStats||{});
    tipSel=null; tipFixtures=[]; tipActive=null;
    if(s.tipActive && s.tipActive.final){ const r=tipSettle(s.tipActive); setTimeout(()=>showToast('⚽ Offene Tipico-Wette ausgewertet: '+s.tipActive.final.join(':')+(r.payout>0?' · +'+tipFmt(r.payout)+' €':' · verloren')), 800); }
    gameDay = s.gameDay||0; gameHour = s.gameHour||0; daysSinceLastCoupon = s.daysSinceLastCoupon||0;
    shippingCoupon = s.shippingCoupon||null;
    el('soundToggle').classList.toggle('on', soundOn);
    bj=null; currentBusinessId=null; currentCarId=null; pendingSpend=null; pendingCancel=null;
    cart=[]; activeCategory='alle'; activeVCategory='alle'; activeCarCategory='alle'; listingDraftItem=null;
    bizEventQueue=[]; el('bizEventScreen').classList.add('hidden');
    selectedAgent=AGENTS[0]; couponApplied=false;
    try{ if(typeof DG!=='undefined'&&DG.apply) DG.apply(s); }catch(e){ console.warn('v2 apply', e); }
  }
  function saveCurrentAccount(){ try{ svSaveNow(); }catch(e){ console.warn('save', e); } }
  function startSystemsAfterLoad(){
    SV.stAcc=currentAccountId;
    applyAppLocks();
    refreshMarket();
    if(!trend) pickTrend();
    initAssets();
    clearInterval(tradeInterval); tradeInterval=setInterval(tickPrices, 100);
    dwGrantTest();
    clearInterval(dwInterval); dwInterval=setInterval(dwTick, 1000); dwUpdateBadges();
    clearInterval(knInterval); knInterval=setInterval(knTick, 1000); knUpdateBadges();
    clearInterval(evInterval); { const l=evListAll(); evLastList=l; evLastSig=l.map(x=>x.id).sort().join('|'); evInterval=setInterval(evTick, 1000); evTick();
      if(l.length) showToast('Event läuft gerade: '+l.map(c=>c.ev.icon+' '+c.ev.name).join(' + ')+' (noch '+evMMSS(Math.min(...l.map(c=>c.end))-Date.now())+')'); }
    el('testSection').classList.toggle('hidden', !MODDED);
    if(jail){ openApp('home'); showJail(); }
    clearInterval(dayInterval); startDayTicker();
    refreshCarFeed();
    el('garageIcon').classList.toggle('hidden', garage.length===0);
    updateMobileBadges(); updateHud(); renderHomeBusinessIcons();
    arriveCustomer();
    try{ clActivate(); }catch(e){}
    try{ skAfterLoad(); }catch(e){}
    try{ econAfterLoad(); }catch(e){}
    try{ if(typeof DG!=='undefined'&&DG.afterLoad) DG.afterLoad(); }catch(e){ console.warn('v2 afterLoad', e); }
  }

  function createAccount(name){
    const list=loadAccountsList();
    if(list.length>=5) return;
    const id=Math.random().toString(36).slice(2);
    list.push({id, name: name || ('Spieler '+(list.length+1))});
    saveAccountsList(list);
    if(currentAccountId) saveCurrentAccount();
    currentAccountId=id;
    localStorage.setItem(ACC_ACTIVE_KEY, id);
    rebirthLevel=0;
    resetGame();
    startSystemsAfterLoad();
    renderAccountPicker(); renderSettingsAccounts();
  }
  function switchAccount(id){
    if(id===currentAccountId) return;
    if(currentAccountId) saveCurrentAccount();
    currentAccountId=id;
    localStorage.setItem(ACC_ACTIVE_KEY, id);
    const raw=svLocal(id);
    if(raw){ try{ loadSaveInto(raw, id); }catch(e){ rebirthLevel=0; resetGame(); } } else { rebirthLevel=0; resetGame(); }
    startSystemsAfterLoad();
    renderAccountPicker(); renderSettingsAccounts();
    openApp('home');
  }
  function deleteAccount(id){
    try{ const da=loadAccountsList().find(a=>a.id===id); if(da && da.appKey && CL.apps[da.appKey]) ON.au.signOut(CL.apps[da.appKey].auth); }catch(e){}
    let list=loadAccountsList().filter(a=>a.id!==id);
    saveAccountsList(list);
    try{ localStorage.removeItem(ACC_SAVE_PREFIX+id); }catch(e){}
    if(currentAccountId===id){
      currentAccountId=null;
      if(list.length>0){ switchAccount(list[0].id); }
      else { resetGame(); el('startScreen').classList.remove('hidden'); }
    }
    renderAccountPicker(); renderSettingsAccounts();
  }

  function renderAccountPicker(){
    const wrap=el('accountPicker'); wrap.innerHTML='';
    const list=loadAccountsList();
    list.forEach(acc=>{
      const btn=document.createElement('button'); btn.className='accBtn';
      btn.innerHTML='<span>👤 '+musEsc(acc.name)+(acc.email?'<span class="accMail">☁️ '+musEsc(acc.email)+'</span>':'')+'</span><span class="accSub">Fortsetzen ›</span>';
      btn.addEventListener('click', ()=>{
        currentAccountId=acc.id; localStorage.setItem(ACC_ACTIVE_KEY, acc.id);
        const raw=svLocal(acc.id);
        if(raw){ try{ loadSaveInto(raw, acc.id); }catch(e){ resetGame(); } } else resetGame();
        startSystemsAfterLoad();
        el('startScreen').classList.add('hidden'); openApp('home');
      });
      wrap.appendChild(btn);
    });
    const atLimit = list.length>=5;
    el('newAccountRow').style.display = atLimit ? 'none' : 'flex';
    el('accountLimitMsg').style.display = atLimit ? 'block' : 'none';
  }
  function renderSettingsAccounts(){
    const list=loadAccountsList(); try{ svRender(); }catch(e){}
    el('accCountLabel').textContent=list.length+'/5';
    const box=el('settingsAccountList'); box.innerHTML='';
    list.forEach(acc=>{
      const isActive = acc.id===currentAccountId;
      const row=document.createElement('div'); row.className='accountRow';
      row.innerHTML='<div class="arInfo"><b>👤 '+musEsc(acc.name)+'</b>'+(acc.email?'<span class="accMail">☁️ '+musEsc(acc.email)+'</span>':'')+(isActive?'<br><span class="arActive">Aktiv</span>':'')+'</div>';
      const switchBtn=document.createElement('button'); switchBtn.className='arSwitch'; switchBtn.textContent='Wechseln'; switchBtn.disabled=isActive;
      switchBtn.addEventListener('click', ()=>switchAccount(acc.id));
      const delBtn=document.createElement('button'); delBtn.className='arDelete'; delBtn.textContent='Löschen';
      delBtn.addEventListener('click', ()=>{ if(confirm('Account "'+acc.name+'" wirklich löschen? Der Fortschritt geht verloren.')) deleteAccount(acc.id); });
      row.appendChild(switchBtn); row.appendChild(delBtn); box.appendChild(row);
    });
    const atLimit = list.length>=5;
    el('settingsCreateAccBtn').disabled=atLimit;
    el('settingsNewAccName').disabled=atLimit;
  }
  el('createAccountBtn').addEventListener('click', ()=>{
    const name=el('newAccountName').value.trim();
    createAccount(name);
    el('newAccountName').value='';
    el('startScreen').classList.add('hidden'); openApp('home');
  });
  el('settingsCreateAccBtn').addEventListener('click', ()=>{
    const name=el('settingsNewAccName').value.trim();
    if(!name) return;
    createAccount(name);
    el('settingsNewAccName').value='';
    openApp('home');
  });
