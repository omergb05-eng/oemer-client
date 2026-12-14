  // =====================================================================================
  // ============ 💾 SPEICHERSYSTEM 2.0 – doppelt gesichert, mit Backups & Wiederherstellen ============
  // =====================================================================================
  // 1) localStorage (wie bisher, schnell)  2) IndexedDB-Spiegel (größer, robuster, überlebt volle localStorage)
  // 3) Backups: alle 10 Min. ein Ring aus 6 Ständen + 1 Stand pro Tag (3 Tage)  4) Cloud wie bisher.
  // Beim Laden gewinnt immer der NEUESTE gültige Stand – ein kaputter oder älterer Stand überschreibt nie einen guten.
  // Gekaufte Skins gehen beim Laden eines anderen/älteren Stands (z. B. vom zweiten Gerät) nie verloren.
  const SV={dbP:null, idb:{}, ready:false, stAcc:null, lastT:0, lastOk:0, quota:false, warned:false, bakT:{}, err:''};
  function svIdb(){ if(SV.dbP) return SV.dbP;
    SV.dbP=new Promise(res=>{ try{ if(!window.indexedDB) return res(null); const r=indexedDB.open('dpSaves', 1);
      r.onupgradeneeded=()=>{ try{ r.result.createObjectStore('s'); }catch(e){} }; r.onsuccess=()=>res(r.result); r.onerror=()=>res(null); r.onblocked=()=>res(null);
      setTimeout(()=>res(null), 4000); }catch(e){ res(null); } });
    return SV.dbP; }
  function svTx(mode, fn){ return svIdb().then(db=>new Promise(res=>{ if(!db) return res(null); try{ const tx=db.transaction('s', mode), st=tx.objectStore('s'); let out=null;
    const r=fn(st, v=>{ out=v; }); tx.oncomplete=()=>res(out); tx.onerror=tx.onabort=()=>res(null); }catch(e){ res(null); } })); }
  const svPut=(k,v)=>svTx('readwrite', (st,set)=>{ st.put(v,k); set(true); }).then(r=>r===true);
  const svDel=k=>svTx('readwrite', (st,set)=>{ st.delete(k); set(true); }).then(r=>r===true);
  function svAll(prefix){ return svTx('readonly', (st,set)=>{ const out=[]; const rq=st.openCursor(); rq.onsuccess=()=>{ const c=rq.result; if(!c){ set(out); return; } if(String(c.key).indexOf(prefix)===0) out.push({k:String(c.key), v:c.value}); c.continue(); }; }).then(x=>x||[]); }
  const svK=(kind, id, slot)=>SAVE_NS+kind+':'+id+(slot!=null?':'+slot:'');
  // Beim Start: gespiegelte Stände vorladen (damit das Laden synchron bleibt)
  function svBoot(){ try{ if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(()=>{}); }catch(e){}
    return svAll(SAVE_NS+'cur:').then(L=>{ L.forEach(x=>{ const id=x.k.slice((SAVE_NS+'cur:').length); if(x.v && x.v.raw) SV.idb[id]=x.v; }); SV.ready=true; }); }
  // Zeitstempel/Geld aus einem Stand lesen (ohne ihn anzuwenden)
  function svMeta(raw){ try{ const d=saveDecode(raw); if(!d || !d.s) return null; return {t:+d.s._t||0, money:+d.s.money||0, ok:d.ok, rb:+d.s.rebirthLevel||0}; }catch(e){ return null; } }
  // Bester lokaler Stand eines Accounts: der neueste gültige aus localStorage oder IndexedDB
  function svLocal(id){ let ls=null; try{ ls=localStorage.getItem(ACC_SAVE_PREFIX+id); }catch(e){}
    const db=SV.idb[id] && SV.idb[id].raw; const a=ls?svMeta(ls):null, b=db?svMeta(db):null;
    if(a && b) return (b.t>a.t) ? db : ls; if(a) return ls; if(b) return db;
    return ls || null; }   // beides unlesbar → altes Verhalten (Fehler wird beim Laden abgefangen)
  function svWarn(msg){ if(SV.warned) return; SV.warned=true; try{ showToast(msg); }catch(e){} }
  function svMirror(id, raw, t){ SV.idb[id]={raw, t};
    svPut(svK('cur', id), {raw, t}).then(ok=>{ if(!ok && SV.quota) SV.err='Speicher voll – bitte Platz schaffen'; else if(ok && SV.err) SV.err=''; });
    // Backups: Ring alle 10 Min. (6 Plätze ≈ 1 Std.) + Tages-Stand (3 Tage)
    const slot=Math.floor(t/600000), last=SV.bakT[id]||0;
    if(slot!==last){ SV.bakT[id]=slot;
      svPut(svK('bak', id, slot%6), {raw, t, money:SV.lastMoney||0, rb:SV.lastRb||0});
      const day=new Date(t).toISOString().slice(0,10); svPut(svK('day', id, day), {raw, t, money:SV.lastMoney||0, rb:SV.lastRb||0});
      svAll(svK('day', id)+':').then(L=>{ L.sort((a,b)=>(b.v.t||0)-(a.v.t||0)).slice(3).forEach(x=>svDel(x.k)); }); } }
  function svSaveNow(){ if(!currentAccountId) return false; const id=currentAccountId;
    if(SV.stAcc && SV.stAcc!==id) return false;   // Sicherheitsnetz: nie fremden Stand unter diesem Account speichern
    let raw, t=Date.now();
    try{ const st=collectState(); st._t=t; raw=saveEncode(st); SV.lastMoney=Math.floor(+money||0); SV.lastRb=rebirthLevel|0; }catch(e){ console.warn('Speichern', e); SV.err='Fehler beim Speichern'; return false; }
    let ok=false;
    try{ localStorage.setItem(ACC_SAVE_PREFIX+id, raw); ok=true; SV.quota=false; }
    catch(e){ SV.quota=true; svWarn('⚠️ Browser-Speicher fast voll – dein Spielstand wird in der Ersatz-Datenbank gesichert.'); }
    if(ok){ try{ const l=loadAccountsList(), a=l.find(x=>x.id===id); if(a && !a.enc){ a.enc=true; saveAccountsList(l); } }catch(e){} }
    svMirror(id, raw, t); SV.lastT=t; if(ok) SV.lastOk=t; SV.err=ok?'':SV.err;
    return true; }
  // Backups für die Einstellungen
  async function svBackups(id){ const L=(await svAll(svK('bak', id)+':')).concat(await svAll(svK('day', id)+':'));
    const seen=new Set(); return L.map(x=>({k:x.k, t:x.v.t||0, money:x.v.money||0, rb:x.v.rb||0, raw:x.v.raw, day:x.k.indexOf(':day:')>0||x.k.indexOf('day:')>=0}))
      .filter(x=>x.raw && !seen.has(x.t) && seen.add(x.t)).sort((a,b)=>b.t-a.t); }
  function svAgo(t){ const s=Math.max(0, Math.round((Date.now()-t)/1000)); return s<60?'gerade eben':s<3600?'vor '+Math.round(s/60)+' Min.':s<86400?'vor '+Math.round(s/3600)+' Std.':new Date(t).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})+' '+new Date(t).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}); }
  function svRender(){ const B=el('svBox'); if(!B) return; const cl=(typeof CL!=='undefined' && CL.savedAt)?CL.savedAt:0;
    B.innerHTML='<div class="svCard"><div class="svRow"><span class="svDot'+(SV.err?' bad':'')+'"></span><div><b>'+(SV.err?'⚠️ '+musEsc(SV.err):'Automatisch gespeichert')+'</b><small>'+(SV.lastT?'Gerät: '+svAgo(SV.lastT):'Gerät: –')+(SV.quota?' (Ersatz-Datenbank)':'')+' · '+(cl?'Cloud: '+svAgo(cl):'Cloud: nicht verbunden')+'</small></div></div>'+
      '<div class="svBtns"><button class="btn" id="svNow">💾 Jetzt speichern</button><button class="btn" id="svBak">🛟 Backups</button></div></div>';
    el('svNow').onclick=()=>{ const ok=svSaveNow(); try{ clSave(true); }catch(e){} showToast(ok?'💾 Gespeichert':'⚠️ Speichern nicht möglich'); svRender(); };
    el('svBak').onclick=()=>svBakOpen(); }
  async function svBakOpen(){ if(!currentAccountId) return; svSaveNow(); const id=currentAccountId; const L=await svBackups(id);
    const O=document.createElement('div'); O.className='svOv';
    O.innerHTML='<div class="svPanel"><div class="svHead"><b>🛟 Backups</b><button id="svX">✕</button></div><p>Automatische Sicherungen dieses Accounts (alle 10 Min. + einmal pro Tag). Tippe auf einen Stand, um ihn wiederherzustellen. Dein aktueller Stand wird vorher selbst noch einmal gesichert.</p>'+
      (L.length?'<div class="svList">'+L.map((b,i)=>'<button data-svb="'+i+'"><i>'+(b.day?'📅':'🕑')+'</i><span><b>'+svAgo(b.t)+'</b><small>'+fmtMoney(b.money)+' € · Rebirth '+b.rb+'</small></span><em>Laden</em></button>').join('')+'</div>':'<div class="svEmpty">Noch keine Backups – das erste entsteht in den nächsten Minuten.</div>')+'</div>';
    (el('phone')||document.body).appendChild(O);
    O.querySelector('#svX').onclick=()=>O.remove(); O.onclick=e=>{ if(e.target===O) O.remove(); };
    O.querySelectorAll('[data-svb]').forEach(b=>b.onclick=()=>{ const x=L[+b.dataset.svb]; if(b.dataset.sure!=='1'){ b.dataset.sure='1'; b.querySelector('em').textContent='Sicher?'; return; }
      // aktuellen Stand als extra Backup sichern, dann laden
      try{ svPut(svK('day', id, 'vor-wiederherstellen'), {raw:localStorage.getItem(ACC_SAVE_PREFIX+id)||'', t:Date.now()-1, money:Math.floor(+money||0), rb:rebirthLevel|0}); }catch(e){}
      try{ SV.stAcc=null; loadSaveInto(x.raw, id); startSystemsAfterLoad(); svSaveNow(); try{ clSave(true); }catch(e){} O.remove(); openApp('home'); showToast('🛟 Backup von '+svAgo(x.t)+' wiederhergestellt'); }
      catch(e){ showToast('⚠️ Dieses Backup ist beschädigt'); } }); }
  // Speichern auch beim Wegwischen/Minimieren (iPhone feuert kein „beforeunload“)
  document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='hidden') try{ svSaveNow(); }catch(e){} });
  window.addEventListener('pagehide', ()=>{ try{ svSaveNow(); }catch(e){} });
  setInterval(()=>{ try{ if(currentApp==='settings') svRender(); }catch(e){} }, 10000);
  svBoot();

