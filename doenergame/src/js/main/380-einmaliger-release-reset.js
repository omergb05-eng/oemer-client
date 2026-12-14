  // ===== Einmaliger Release-Reset =====
  // Erhöhe RELEASE_VERSION, wenn wieder alle Spielstände (lokal + Datenbank) einmalig gelöscht werden sollen.
  const RELEASE_VERSION = 2;
  const RELEASE_KEY = SAVE_NS+'release';
  (function localReleaseReset(){
    try{
      if(localStorage.getItem(RELEASE_KEY) !== String(RELEASE_VERSION)){
        Object.keys(localStorage).filter(k=>k.startsWith(SAVE_NS)).forEach(k=>localStorage.removeItem(k));
        localStorage.setItem(RELEASE_KEY, String(RELEASE_VERSION));
        console.log('[Release] Lokale Spielstände zurückgesetzt (Version '+RELEASE_VERSION+').');
      }
    }catch(e){}
  })();
  let currentAccountId=null;

  // ---- Spielstand-Schutz: verschlüsselt + Prüfsumme (verhindert einfaches Bearbeiten im Browser) ----
  const SAVE_SALT='dP#7xK!q2Vm9$Lw4~Dnr';
  function saveHash(str){ const t=str+SAVE_SALT; let h=0x811c9dc5, h2=0x1234567; for(let i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,0x01000193)>>>0; } for(let i=t.length-1;i>=0;i--){ h2=Math.imul(h2^t.charCodeAt(i),0x5bd1e995)>>>0; h2^=h2>>>13; } return h.toString(36)+'x'+h2.toString(36); }
  function saveEncode(st){
    const json=JSON.stringify(st), bytes=new TextEncoder().encode(json); let k=0x5a, bin='';
    for(let i=0;i<bytes.length;i++){ k=(k*31+7)&255; bin+=String.fromCharCode(bytes[i]^k); }
    return 'DP1.'+saveHash(json)+'.'+btoa(bin);
  }
  function saveDecode(str){
    if(!str) return null;
    if(str.charAt(0)==='{') return {s:JSON.parse(str), ok:true, legacy:true};
    const p=str.split('.'); if(p[0]!=='DP1' || p.length<3) throw new Error('bad save');
    const bin=atob(p.slice(2).join('.')), bytes=new Uint8Array(bin.length); let k=0x5a;
    for(let i=0;i<bin.length;i++){ k=(k*31+7)&255; bytes[i]=bin.charCodeAt(i)^k; }
    const json=new TextDecoder().decode(bytes);
    return {s:JSON.parse(json), ok:saveHash(json)===p[1], legacy:false};
  }
  // Lädt einen Spielstand; wurde er von Hand verändert, wird der Account markiert (keine Rangliste, kein Senden)
  function loadSaveInto(raw, accId){
    const d=saveDecode(raw); if(!d) return false;
    const acc=loadAccountsList().find(a=>a.id===accId);
    let ok=d.ok; if(d.legacy && acc && acc.enc) ok=false;
    if(!ok) d.s.flagged=true;
    // Gekaufte Skins (und schon erstattete) vom aktuellen Stand übernehmen – nichts Gekauftes geht beim Laden verloren
    let keepOwn=null, keepRef=null; try{ if(SV.stAcc===accId && skins){ keepOwn=Object.assign({}, skins.own||{}); keepRef=Object.assign({}, skins.ref||{}); } }catch(e){}
    applyState(d.s);
    try{ if(keepOwn){ if(!skins.own || typeof skins.own!=='object') skins.own={}; if(!skins.ref || typeof skins.ref!=='object') skins.ref={};
      Object.keys(keepRef).forEach(k=>{ if(!skins.ref[k]) skins.ref[k]=keepRef[k]; });
      Object.keys(keepOwn).forEach(k=>{ if(!skins.own[k] && !skins.ref[k]) skins.own[k]=keepOwn[k]; }); } }catch(e){}
    return true;
  }
  function loadAccountsList(){ try{ return JSON.parse(localStorage.getItem(ACC_LIST_KEY)||'[]'); }catch(e){ return []; } }
  function saveAccountsList(list){ try{ localStorage.setItem(ACC_LIST_KEY, JSON.stringify(list)); }catch(e){} }

  function collectState(){
    return {
      money, lives, ordersDone, rebirthLevel, upgrades, cleanliness, employees,
      warehouse, activeListings, salesInbox, trend, activePromo, vinted,
      transactions, txAudit, cashbackPoints, holdings, ownedBusinesses,
      garage, savedCars, carCart,
      casinoHistory, selectedMachineKey: selectedMachine ? selectedMachine.key : SLOT_MACHINES[0].key,
      soundOn, tickets,
      darkwebUnlocked, dwOrders, dwInventory, dwListings, dwInbox, dwTestGranted,
      taxItems, taxLog, jail, jailStats, jailAsked, auditDaysLeft,
      subscribers, infStats, infP,
      musFans, musGenre, musTrend, musSongs, musStats, musP, adminGifts, p2pLog, flagged:saveFlagged, mp:mpState, tr, fbMode, re, ag, gx:gxState, cod,
      tipHistory, tipStats, tipActive, driveBest, driveStats, fb,
      market: (assets&&assets.length)?tradeStateForSave():tradeSavedState,
      gameDay, gameHour, daysSinceLastCoupon, shippingCoupon, econ, skins, season:S3_SEASON, om:omState,
      v2:(typeof DG!=='undefined'&&DG.collect)?DG.collect():undefined
    };
  }