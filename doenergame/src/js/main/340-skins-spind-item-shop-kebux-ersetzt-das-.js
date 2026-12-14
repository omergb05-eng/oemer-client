  // =====================================================================================
  // ============ SKINS – Spind · Item-Shop · Kebux (ersetzt das alte „Avatar Studio“) ============
  // =====================================================================================
  // ── EIGENE 3D-SKINS VOM SERVER ───────────────────────────────────────────────────────────
  // Lade deine .glb-Dateien in den Ordner  models/skins/  (neben der HTML-Datei) hoch und trage sie hier ein.
  //   id   = interner Schlüssel (nur a–z, 0–9, _)      n    = Anzeigename im Shop
  //   file = Pfad zur .glb-Datei                       p    = Preis in Kebux (5.000 – 10.000)
  //   leg  = true → goldener „Legendär“-Rahmen          c    = Kartenfarbe: blue, purple, orange, green, pink, red, gold, teal, black, brown
  // Fehlt eine Datei, erscheint der Skin einfach nicht im Shop. Name, Preis, Datei und weitere Slots lassen sich
  // auch live im Admin-Panel ändern (🛠️ Entwickler → 🧥 Skins), ohne den Code anzufassen.
  // Der Lader erkennt die gängigen Rigs (Mixamo, Unreal, Blender/Rigify, VRM, MakeHuman …), richtet Größe und
  // Blickrichtung automatisch aus und überträgt alle Spiel-Animationen (Laufen, Sitzen, Tanzen, Posen …).
  var SKIN_EXT=[];   // leer: Slots legst du im Admin-Panel an (🛠️ Entwickler → 🧥 Skins)
  // ── Eingebaute Skins ───────────────────────────────────────────────────────────────────
  const SK_D1={fem:true, skin:'#f1c7a5', hair:'#2a1a14', hs:'long', eye:'#4a2e1a', face:'oval', body:'normal', topT:'tee', top:'#2bd36b', botT:'pants', bot:'#24324f', shoeT:'sneaker', shoe:'#ffffff', glasses:0, expr:'smile'};
  const SK_DEFS=[
    {id:'d1', n:'Standard 1', cat:'def', c:'blue', pose:'wave', L:SK_D1},
    {id:'d2', n:'Standard 2', cat:'def', c:'green', pose:'hero', L:{fem:false, skin:'#e6b08a', hair:'#3b2a1a', hs:'short', eye:'#2f6fb5', face:'square', body:'athletic', topT:'hoodie', top:'#3aa0ff', botT:'pants', bot:'#24324f', shoeT:'sneaker', shoe:'#ffffff', glasses:0, expr:'smile'}},
    {id:'d3', n:'Standard 3', cat:'def', c:'pink', pose:'peace', L:{fem:true, skin:'#c18a62', hair:'#0f0f10', hs:'pony', eye:'#4a2e1a', face:'oval', body:'athletic', topT:'tank', top:'#ff6fae', botT:'shorts', bot:'#1c1f26', shoeT:'sneaker', shoe:'#00d4ff', glasses:0, expr:'happy'}},
    {id:'d4', n:'Standard 4', cat:'def', c:'orange', pose:'cross', L:{fem:false, skin:'#8a5636', hair:'#0f0f10', hs:'curly', eye:'#4a2e1a', face:'round', body:'muscle', topT:'tee', top:'#ffd60a', botT:'cargo', bot:'#2b2f36', shoeT:'boot', shoe:'#5a3a26', cap:'#0f1014', chain:'#e6b440', glasses:0, expr:'smile'}}
  ];
  // Shop-Skins fügst du selbst hinzu: Admin-Panel → 🛠️ Entwickler → 🧥 Skins (eigene .glb-Dateien).
  const SK_LIST=[];
  const SK_STATIC=new Set(['hero','cross','model','think','peace']);
  const SK_SIL="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 130"><g fill="#ffffff" opacity=".22"><circle cx="50" cy="34" r="17"/><path d="M18 130c0-30 12-52 32-52s32 22 32 52z"/></g></svg>');
  const SKI_CRATE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-5 9 5v9l-9 4-9-4z"/><path d="M3 9l9 4 9-4M12 13v9"/><path d="M7.5 6.8l9 4.6"/></svg>';
  const SKI={crate:SKI_CRATE,
    hanger:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9.7 5.6A2.3 2.3 0 1 1 12 7.9v1.3"/><path d="M12 9.2 3.3 15.3c-.9.6-.5 2.1.6 2.1h16.2c1.1 0 1.5-1.5.6-2.1L12 9.2z"/></svg>',
    bag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5.2 8h13.6l-1.1 12.1a1.7 1.7 0 0 1-1.7 1.5H8a1.7 1.7 0 0 1-1.7-1.5L5.2 8z"/><path d="M9 10.4V6.9a3 3 0 0 1 6 0v3.5"/></svg>',
    clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg>'
  };
  // ── Zustand (wird mit dem Konto gespeichert) ─────────────────────────────────────────────
  var skins={};
  const skClean=L=>{ const o=Object.assign({}, L||{}); ['sk','ext','real','unit','props','anim'].forEach(k=>delete o[k]); return o; };
  const skFmt=n=>Math.floor(+n||0).toLocaleString('de-DE');
  const skEsc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  // Shop-Einstellungen (Preise, Dateien …) kommen aus Firestore und werden zusätzlich lokal gemerkt:
  // so sind sie beim nächsten Start sofort da – auch bevor die Datenbank antwortet oder wenn man offline ist.
  const skCfgGet=k=>{ try{ return JSON.parse(localStorage.getItem(k)||'null'); }catch(e){ return null; } };
  const skCfgPut=(k,v)=>{ try{ const j=JSON.stringify(v||{}); if(localStorage.getItem(k)!==j) localStorage.setItem(k, j); }catch(e){} };
  const skLiveShop=()=>{ try{ if(typeof ON!=='undefined' && ON && ON.live){ const L=ON.live.shop||{}; skCfgPut('dpShopCfg', L); return L; } }catch(e){} return skCfgGet('dpShopCfg')||{}; };
  function skFix(){ if(!skins || typeof skins!=='object') skins={};
    ['own','def','st'].forEach(k=>{ if(!skins[k] || typeof skins[k]!=='object') skins[k]={}; });
    SK_DEFS.forEach(d=>{ if(!skins.def[d.id] || typeof skins.def[d.id]!=='object'){ let L=null;
      if(d.id==='d1'){ try{ if(typeof re!=='undefined' && re && re.look && Object.keys(re.look).length && !re.look.sk) L=re.look; }catch(e){} }
      skins.def[d.id]=skClean(L||d.L); } });
    if(!skins.eq || (skById(skins.eq) ? !skHas(skins.eq) : !(skins.own && skins.own[skins.eq]))) skins.eq='d1';
    skins.v=1; return skins; }
  const skPrice=p=>Math.max(500, Math.min(100000, Math.round(+p||8000)));
  function skExtList(all){ const live=skLiveShop().ext||{}; const out=[], seen=new Set();
    SKIN_EXT.forEach(x=>{ seen.add(x.id); out.push(Object.assign({}, x, live[x.id]||{})); });
    Object.keys(live).forEach(id=>{ if(!seen.has(id) && /^[a-z0-9_\-]{1,40}$/i.test(id)) out.push(Object.assign({id, n:id, file:'./models/skins/'+id+'.glb', p:8000, c:'blue'}, live[id])); });
    return out.filter(o=>all || o.on!==false).map(o=>Object.assign({cat:'ext', d:'', pose:'idle'}, o, {id:o.id, p:skPrice(o.p), leg:!!o.leg, neu:!!o.neu, c:SK_COLS[o.c]?o.c:'blue', d:String(o.d||'').slice(0,160)})); }
  const SK_COLS={blue:1, purple:1, orange:1, green:1, pink:1, red:1, gold:1, teal:1, black:1, brown:1};
  let SK_MAP=null, SK_SIG='';
  function skAll(){ const ex=skExtList(true); const sig=JSON.stringify(ex); if(SK_MAP && sig===SK_SIG) return SK_MAP; SK_SIG=sig;
    SK_MAP=new Map(); SK_DEFS.concat(SK_LIST, ex).forEach(S=>SK_MAP.set(S.id, S)); skRegExt(ex); return SK_MAP; }
  const skById=id=>skAll().get(id)||null;
  function skRegExt(ex){ if(typeof DP3==='undefined' || !DP3 || !DP3.extReg) return; (ex||skExtList(true)).forEach(o=>{ if(o.file) DP3.extReg(o.id, o.file); }); }
  const skHas=id=>{ const S=skById(id); if(!S) return false; return S.cat==='def' || !!(skins.own && skins.own[id]); };
  function skLook(id, st){ const S=skById(id); const d1=(skins.def&&skins.def.d1)||SK_D1;
    if(!S) return Object.assign(skClean(d1), id?{sk:id}:{});
    if(S.cat==='def') return Object.assign(skClean((skins.def&&skins.def[id])||S.L), {sk:id});
    if(S.cat==='ext') return Object.assign(skClean(d1), {ext:id, sk:id});
    const si=st==null?((skins.st&&skins.st[id])|0):st; const v=S.st && S.st[si] ? S.st[si].L : null;
    return Object.assign({}, S.L, v||{}, {sk:id}); }
  function skOwnedList(){ const A=skAll(); const out=[]; SK_DEFS.forEach(d=>out.push(A.get(d.id)));
    Object.keys(skins.own||{}).sort((a,b)=>(skins.own[b]||0)-(skins.own[a]||0)).forEach(id=>{ const S=A.get(id); if(S && S.cat!=='def') out.push(S); });
    return out; }
  function skShopPool(all){ return SK_LIST.concat(skExtList(false).filter(o=>all || (DP3 && DP3.extReady(o.id)))).map(S=>skById(S.id)||S); }
  // Wenn die Shop-Daten (neu) ankommen: Look des ausgerüsteten Skins auffrischen, Modelle vorladen, offene App neu zeichnen
  let skLiveSig='';
  function skOnLive(){ try{ const sig=JSON.stringify(skLiveShop()); if(sig===skLiveSig) return; skLiveSig=sig; SK_MAP=null; skAll();
      if(typeof re!=='undefined' && re && skins && skins.eq){ const L=skLook(skins.eq); if(!re.look || JSON.stringify(re.look)!==JSON.stringify(L)){ re.look=L; try{ if(RE.room && RE.room.hzNet) RE.room.hzNet.push(true); }catch(e){} } }
      skPreload();
      if(SK.on && SK.host){ if(SK.tab==='shop' && !SK.det) skShop(); else if(SK.tab==='spind') try{ skSpind(); }catch(e){} }
    }catch(e){} }
  // Ausgerüsteten + gekaufte eigene Skins im Hintergrund vorladen (Datei kommt beim 2. Start aus dem Gerätespeicher)
  function skPreload(){ if(typeof DP3==='undefined' || !DP3 || !DP3.extLoad || !skins || !skins.own) return;
    const ids=[]; if(skins.eq) ids.push(skins.eq); Object.keys(skins.own).forEach(id=>{ if(ids.indexOf(id)<0) ids.push(id); });
    const go=()=>{ ids.forEach((id,i)=>{ const S=skById(id); if(!S || S.cat!=='ext' || DP3.extState(id)!==null) return;
      if(i===0) DP3.extLoad(id).catch(()=>{}); else if(DP3.extWarm) DP3.extWarm(id); }); };
    if(window.requestIdleCallback) requestIdleCallback(go, {timeout:2500}); else setTimeout(go, 800); }
  function skEquip(id, quiet){ if(!skHas(id)) return false; skins.eq=id; const L=skLook(id);
    try{ if(typeof re!=='undefined' && re) re.look=L; }catch(e){}
    try{ saveCurrentAccount(); }catch(e){}
    try{ if(typeof RE!=='undefined' && RE.room && RE.room.hzNet) RE.room.hzNet.push(true); }catch(e){}
    if(!quiet){ showToast('✅ '+skById(id).n+' ausgerüstet – so siehst du jetzt im Haus & online aus!'); try{ sfxCoin(); }catch(e){} }
    return true; }
  function skBal(){ try{ cod=codFix(cod); }catch(e){} return Math.max(0, Math.floor((cod && cod.kebux)||0)); }
  function skBuy(id){ const S=skById(id); if(!S || S.cat==='def' || skHas(id)) return false; const bal=skBal(); if(bal<S.p) return false;
    cod.kebux=bal-S.p; skins.own[id]=Date.now(); try{ cdSave(); }catch(e){} try{ saveCurrentAccount(); }catch(e){} return true; }
  // ── Shop-Rotation (für alle gleich, Wechsel um Mitternacht deutscher Zeit) ─────────────────
  const skDay=()=>Math.floor((Date.now()+3600000)/86400000);
  function skRng(seed){ let s=seed>>>0; return ()=>{ s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
  function skRot(){ const day=skDay(), pool=skShopPool(), live=skLiveShop(); const r=skRng(day*7919+13); const sh=pool.slice();
    for(let i=sh.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); const t=sh[i]; sh[i]=sh[j]; sh[j]=t; }
    const feat=[]; (Array.isArray(live.feat)?live.feat:[]).forEach(id=>{ const S=pool.find(x=>x.id===id); if(S && feat.length<2 && feat.indexOf(S)<0) feat.push(S); });
    sh.filter(S=>(S.leg || S.cat==='ext') && feat.indexOf(S)<0).forEach(S=>{ if(feat.length<2) feat.push(S); });
    sh.forEach(S=>{ if(feat.length<2 && feat.indexOf(S)<0) feat.push(S); });
    const daily=sh.filter(S=>feat.indexOf(S)<0).slice(0,6);
    return {feat, daily, next:(day+1)*86400000-3600000}; }
  function skLeft(t){ const ms=Math.max(0, t-Date.now()), h=Math.floor(ms/3600000), m=Math.floor(ms%3600000/60000); return h>0?h+' Std '+m+' Min':m+' Min'; }
  // ── Vorschaubilder (offscreen gerendert, im Speicher gecacht) ─────────────────────────────
  const SKT={V:null, cache:new Map(), wait:new Set(), q:[], busy:false, chOk:false, pend:new Set(), pc:null};
  const SKT_C='dp-thumbs-v1', sktUrl=k=>location.href.split('#')[0].split('?')[0].replace(/[^/]*$/,'')+'__dpthumb/'+encodeURIComponent(k);
  // Gespeicherte Vorschaubilder einmal beim Start in den Speicher holen → Spind & Shop sind sofort bebildert
  function sktBoot(){ if(SKT.pc) return SKT.pc;
    SKT.pc=(async()=>{ try{ if(!window.caches || location.protocol==='file:') return; const c=await caches.open(SKT_C); const ks=await c.keys();
      const keep=ks.slice(-220); for(const r of ks.slice(0, Math.max(0, ks.length-220))) c.delete(r).catch(()=>{});
      await Promise.all(keep.map(async r=>{ const k=decodeURIComponent(r.url.split('/__dpthumb/')[1]||''); if(!k || SKT.cache.has(k)) return; const res=await c.match(r); if(!res) return; const b=await res.blob(); const u=URL.createObjectURL(b);
        SKT.cache.set(k, u); document.querySelectorAll('img[data-skimg="'+k+'"]').forEach(i=>{ i.src=u; i.classList.remove('wait'); }); })); }catch(e){} })();
    return SKT.pc; }
  function sktPut(k, b){ try{ if(!b || !window.caches || location.protocol==='file:') return; caches.open(SKT_C).then(c=>c.put(sktUrl(k), new Response(b, {headers:{'content-type':b.type||'image/webp'}}))).catch(()=>{}); }catch(e){} }
  function skHash(s){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0).toString(36); }
  function skPrep(S){ return DP3.charLoad().then(()=>{ if(S.cat==='ext') return DP3.extLoad(S.id); if(S.L && S.L.real) return DP3.madLoad(); }); }
  function skThumb(S, fr, st){ const si=st!=null?st:(S.cat==='def'?0:((skins.st&&skins.st[S.id])|0));
    const key=S.id+'_'+si+'_'+fr+(S.cat==='def'?'_'+skHash(JSON.stringify(skins.def[S.id]||{})):'')+(S.cat==='ext'?'_'+skHash(S.file||''):'');
    const u=SKT.cache.get(key); if(u) return {key, url:u}; sktBoot();
    if(typeof DP3!=='undefined' && DP3 && DP3.webgl2 && !SKT.wait.has(key)){ SKT.wait.add(key); if(fr==='full') SKT.q.unshift({key, S, st:si, fr}); else SKT.q.push({key, S, st:si, fr}); setTimeout(sktRun, 30); }
    return {key, url:null}; }
  const skArt=th=>'<img class="skArt'+(th.url?'':' wait')+'" data-skimg="'+th.key+'" src="'+(th.url||SK_SIL)+'" alt="" draggable="false">';
  function sktInit(){ if(SKT.V) return SKT.V; const THREE=DP3.THREE; const h=document.createElement('div'); h.className='skThumbHost'; document.body.appendChild(h);
    const V=DP3.view(h, {alpha:true, post:false, shadows:false, fov:24, near:0.05, far:40, w:220, h:280, keep:true, dprMul:0.9, cls:'skThumbCv'}); V.renderer.setClearColor(0x000000, 0);
    const sc=V.scene; sc.background=null; sc.environment=DP3.env(V.renderer); sc.environmentIntensity=0.75;
    const key=new THREE.DirectionalLight(0xfff2e4, 2.6); key.position.set(1.6,3.2,3.4); sc.add(key);
    const rim=new THREE.DirectionalLight(0xa8d8ff, 2.4); rim.position.set(-2.8,2.4,-2.2); sc.add(rim);
    const rim2=new THREE.DirectionalLight(0xffc6e6, 1.4); rim2.position.set(2.8,1.6,-2.0); sc.add(rim2);
    sc.add(new THREE.HemisphereLight(0xe4ecff, 0x3a2f48, 0.65));
    SKT.V=V; return V; }
  // Ein Auftrag ist „bereit“, wenn sein Modell schon geladen ist. Standard-Skins brauchen nur die Grundfigur.
  function sktReady(j){ if(!SKT.chOk) return false; if(j.S.cat==='ext'){ const st=DP3.extState(j.S.id); return st==='ok' || st==='err'; } if(j.S.L && j.S.L.real) return DP3.madReady(); return true; }
  function sktKick(j){ const k=j.S.id; if(SKT.pend.has(k)) return; SKT.pend.add(k); skPrep(j.S).catch(()=>{}).then(()=>{ SKT.pend.delete(k); setTimeout(sktRun, 16); }); }
  function sktRun(){ if(SKT.busy || !SKT.q.length) return;
    if(!SKT.chOk){ if(!SKT.chP) SKT.chP=DP3.charLoad().then(()=>{ SKT.chOk=true; setTimeout(sktRun, 0); }, ()=>{ SKT.chP=null; }); return; }
    let ix=SKT.q.findIndex(sktReady); if(SKT.pc && SKT.cache.size){ for(let i=SKT.q.length-1;i>=0;i--){ const jj=SKT.q[i]; const uu=SKT.cache.get(jj.key); if(uu){ SKT.q.splice(i,1); SKT.wait.delete(jj.key); } } ix=SKT.q.findIndex(sktReady); }
    if(ix<0){ SKT.q.forEach(sktKick); return; }
    const j=SKT.q.splice(ix,1)[0]; SKT.busy=true; SKT.q.forEach(x=>{ if(!sktReady(x)) sktKick(x); });
    const done=(url, blob)=>{ SKT.busy=false; SKT.wait.delete(j.key); if(url){ SKT.cache.set(j.key, url); if(blob && !(j.S.cat==='ext' && DP3.extState(j.S.id)!=='ok')) sktPut(j.key, blob); document.querySelectorAll('img[data-skimg="'+j.key+'"]').forEach(i=>{ i.src=url; i.classList.remove('wait'); }); } setTimeout(sktRun, 16); };
    skPrep(j.S).catch(()=>{}).then(()=>{ const V=sktInit(), THREE=DP3.THREE; let L=skLook(j.S.id, j.st); if(L.ext && !DP3.extReady(L.ext)){ L=Object.assign({}, L); delete L.ext; }
      const pose=j.S.pose||'idle'; const C=DP3.charMake(L, {anim:pose, shadow:false}); if(!C){ done(null); return; }
      C.root.rotation.y=0.3; V.scene.add(C.root); C.play(pose,0); C.mixer.update(pose==='idle'?0.4:0.9); C.root.updateMatrixWorld(true);
      const hp=C.headPos(new THREE.Vector3()); const full=j.fr==='full'; const cam=V.camera; cam.fov=24; cam.aspect=220/280; cam.updateProjectionMatrix();
      const top=hp.y+0.3, tn=Math.tan(12*Math.PI/180);
      if(full){ const ty=top/2, dist=(top/2+0.1)/tn; cam.position.set(0.25, ty+0.6, dist); cam.lookAt(0, ty, 0); }
      else { const ty=hp.y-0.26, dist=0.62/tn; cam.position.set(0.22, hp.y+0.16, dist); cam.lookAt(0, ty, 0); }
      V.render();
      const fin=b=>{ try{ C.dispose(); }catch(e){} done(b?URL.createObjectURL(b):null, b); };
      try{ V.canvas.toBlob(b=>{ if(b) fin(b); else { try{ fin(null); }catch(e){} } }, 'image/webp', 0.86); }catch(e){ try{ const u=V.canvas.toDataURL('image/png'); C.dispose(); done(u); }catch(_){ fin(null); } }
    }).catch(e=>{ console.warn('Skin-Vorschau', e); done(null); }); }
  // ── 3D-Bühne (Spind & Detail-Ansicht) ─────────────────────────────────────────────────────
  function skStageMk(host){ const THREE=DP3.THREE;
    const V=DP3.view(host, {fov:27, near:0.05, far:60, bloomS:0.32, bloomT:1.15, aoI:0.01, aoScale:3, cls:'dp3cv skCv'});
    const sc=V.scene; const c=DP3.cvs(8,256), g=c.getContext('2d'), gr=g.createLinearGradient(0,0,0,256); gr.addColorStop(0,'#2a6df0'); gr.addColorStop(0.5,'#1546b8'); gr.addColorStop(1,'#08184a'); g.fillStyle=gr; g.fillRect(0,0,8,256);
    const bt=new THREE.CanvasTexture(c); bt.colorSpace=THREE.SRGBColorSpace; sc.background=bt;
    sc.environment=DP3.env(V.renderer); sc.environmentIntensity=0.6;
    const key=new THREE.DirectionalLight(0xfff1e0, 2.1); key.position.set(2.2,4.2,3.2); key.castShadow=true; key.shadow.mapSize.set(1024,1024); key.shadow.camera.near=0.5; key.shadow.camera.far=12; key.shadow.camera.left=-1.6; key.shadow.camera.right=1.6; key.shadow.camera.top=2.6; key.shadow.camera.bottom=-0.6; key.shadow.radius=4; key.shadow.bias=-0.0004; sc.add(key);
    const rim=new THREE.DirectionalLight(0x8fd0ff, 1.9); rim.position.set(-3,2.5,-3.5); sc.add(rim);
    const rim2=new THREE.PointLight(0xffd36b, 5, 6); rim2.position.set(2.4,1.3,-1.6); sc.add(rim2);
    sc.add(new THREE.HemisphereLight(0xd6e4ff, 0x1a2350, 0.4));
    const disc=new THREE.Mesh(new THREE.CylinderGeometry(1.2,1.3,0.1,64), new THREE.MeshStandardMaterial({color:'#0e1f55', roughness:0.32, metalness:0.45})); disc.position.y=-0.05; disc.receiveShadow=true; sc.add(disc);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1.25,0.014,8,96), new THREE.MeshStandardMaterial({color:'#9fe3ff', emissive:'#6fd6ff', emissiveIntensity:2.4})); ring.rotation.x=Math.PI/2; ring.position.y=0.003; sc.add(ring);
    const fl=new THREE.Mesh(new THREE.CircleGeometry(10,48), new THREE.MeshStandardMaterial({color:'#0a1745', roughness:0.85})); fl.rotation.x=-Math.PI/2; fl.position.y=-0.1; fl.receiveShadow=true; sc.add(fl);
    const S={V, C:null, on:true, yaw:0.32, spin:false, raf:0, lt:0, tok:0, dist:4.7, ty:0.98, dist0:4.7, ty0:0.98, fz:false, host, ring, pt:0};
    S.cam=near=>{ const g2=DP3.T3.gsap; const w=near?{dist:1.5, ty:(S.hy||1.55)-0.02}:{dist:S.dist0, ty:S.ty0}; if(g2) g2.to(S, Object.assign({duration:0.7, ease:'power2.inOut', overwrite:true}, w)); else Object.assign(S,w); };
    S.show=(id, st)=>{ const sk=skById(id); if(!sk) return; const tok=++S.tok; host.classList.add('ld');
      skPrep(sk).catch(()=>{}).then(()=>{ if(!S.on || tok!==S.tok) return; let L=skLook(id, st); S.miss=false;
        if(L.ext && !DP3.extReady(L.ext)){ L=Object.assign({}, L); delete L.ext; S.miss=true; }
        const pose=sk.pose||'idle'; const C=DP3.charMake(L, {anim:pose}); host.classList.remove('ld'); if(!C) return;
        if(S.C){ try{ S.C.dispose(); }catch(e){} } S.C=C; C.root.rotation.y=S.yaw; V.scene.add(C.root); C.play(pose,0);
        C.root.updateMatrixWorld(true); S.hy=C.headPos(new THREE.Vector3()).y;
        if(pose!=='idle' && !SK_STATIC.has(pose)) setTimeout(()=>{ if(S.on && S.C===C) C.play('idle',0.45); }, 3200);
        host.classList.toggle('miss', S.miss); }); };
    S.play=p=>{ if(S.C){ S.C.play(p,0.3); } };
    S.loop=t=>{ if(!S.on) return; S.raf=requestAnimationFrame(S.loop); const dt=Math.min(0.05, S.lt?(t-S.lt)/1000:0.016); S.lt=t; if(document.hidden) return;
      if(S.spin) S.yaw+=dt*0.7; if(S.C){ S.C.root.rotation.y=S.yaw; S.C.update(dt); }
      const cam=V.camera; cam.position.set(0, S.ty+0.3+S.dist*0.04, S.dist); cam.lookAt(0, S.ty, 0);
      ring.material.emissiveIntensity=2.2+0.7*Math.sin(t/480); V.render(); };
    const cv=V.canvas, P=new Map(); let drag=null, pinch=0, moved=0;
    cv.addEventListener('pointerdown', e=>{ try{ cv.setPointerCapture(e.pointerId); }catch(_){} P.set(e.pointerId,[e.clientX,e.clientY]); if(P.size===1){ drag={x:e.clientX}; moved=0; S.spin=false; } else { const v=[...P.values()]; pinch=Math.hypot(v[0][0]-v[1][0], v[0][1]-v[1][1]); drag=null; } });
    cv.addEventListener('pointermove', e=>{ if(!P.has(e.pointerId)) return; P.set(e.pointerId,[e.clientX,e.clientY]);
      if(P.size>=2){ const v=[...P.values()], d=Math.hypot(v[0][0]-v[1][0], v[0][1]-v[1][1]); if(pinch && d>0) S.dist=Math.max(1.1, Math.min(7, S.dist*pinch/d)); pinch=d; return; }
      if(drag){ const dx=e.clientX-drag.x; moved+=Math.abs(dx); S.yaw+=dx*0.012; drag.x=e.clientX; } });
    const up=e=>{ P.delete(e.pointerId); if(P.size<2) pinch=0; if(!P.size) drag=null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e=>{ e.preventDefault(); S.dist=Math.max(1.1, Math.min(7, S.dist*(e.deltaY>0?1.1:0.9))); }, {passive:false});
    cv.addEventListener('dblclick', ()=>{ S.fz=!S.fz; S.cam(S.fz); });
    S.dispose=()=>{ S.on=false; cancelAnimationFrame(S.raf); try{ if(S.C) S.C.dispose(); }catch(e){} S.C=null; try{ V.dispose(); }catch(e){} };
    S.raf=requestAnimationFrame(S.loop); return S; }
  // ── App ───────────────────────────────────────────────────────────────────────────────
  const SK={on:false, host:null, tab:'spind', sel:null, filt:'all', afilt:'all', stage:null, det:null, opt:{}, tmr:0, day:0};
  const skCoin=cls=>'<img class="skCoin'+(cls?' '+cls:'')+'" src="'+SK_COIN48+'" alt="">';
  function skMount(host, opt){ opt=opt||{}; skLeave(); SK.host=host; SK.opt=opt; SK.on=true; skFix(); skAll(); sktBoot(); SK.tab=opt.tab||'spind';
    if(!SK.sel || !skHas(SK.sel)) SK.sel=skins.eq;
    host.innerHTML='<div class="skApp" data-tab="'+SK.tab+'"><div class="skBg"></div>'+
      '<header class="skTop"><button class="skIco" id="skBack" aria-label="Zurück">‹</button><div class="skTitle"><b id="skTT"></b><small id="skTS"></small></div><button class="skBal" id="skBal">'+skCoin()+'<b id="skBalV">0</b></button></header>'+
      '<main class="skMain" id="skMain"></main>'+
      '<nav class="skNav" id="skNav"><i class="skNavInd"></i>'+[['spind',SKI.hanger,'Spind'],['shop',SKI.bag,'Shop'],['kisten',SKI.crate,'Kisten'],['kebux',skCoin('nav'),'Kebux']].map(([k,ic,n])=>'<button data-skt="'+k+'">'+ic+'<span>'+n+'</span></button>').join('')+'</nav></div>';
    el('skBack').onclick=()=>{ try{ sfxTap(); }catch(e){} if(opt.onClose) opt.onClose(); else { skLeave(); try{ goHome(); }catch(e){ try{ openApp('home'); }catch(_){} } } };
    el('skBal').onclick=()=>{ skTab('kebux'); try{ sfxTap(); }catch(e){} };
    host.querySelectorAll('[data-skt]').forEach(b=>b.onclick=()=>{ if(b.dataset.skt!==SK.tab){ skTab(b.dataset.skt); try{ sfxTap(); }catch(e){} } });
    skTab(SK.tab); SK.day=skDay(); clearInterval(SK.tmr); SK.tmr=setInterval(skTick, 1000); }
  function skLeave(){ SK.on=false; clearInterval(SK.tmr); skDetClose(); skStageOff(); if(SK.host) SK.host.innerHTML=''; SK.host=null; }
  function skStageOff(){ if(SK.stage){ try{ SK.stage.dispose(); }catch(e){} SK.stage=null; } }
  function skTab(t){ SK.tab=t; const app=SK.host && SK.host.querySelector('.skApp'); if(!app) return; app.dataset.tab=t; skDetClose();
    SK.host.querySelectorAll('[data-skt]').forEach(b=>b.classList.toggle('on', b.dataset.skt===t));
    const ind=SK.host.querySelector('.skNavInd'); if(ind) ind.style.transform='translateX('+(['spind','shop','kisten','kebux'].indexOf(t)*100)+'%)';
    if(t!=='spind') skStageOff();
    const T={spind:['SPIND','Deine Skins · wähle deinen Look'], shop:['ITEM-SHOP','Jeden Tag neue Skins'], kisten:['KISTEN','Öffne Kisten · Skins & Kebux'], kebux:['KEBUX','Guthaben für Skins & Clash']}[t];
    el('skTT').textContent=T[0]; el('skTS').textContent=T[1]; skBalUi();
    const M=el('skMain'); if(M) M.scrollTop=0;
    if(t==='spind') skSpind(); else if(t==='shop') skShop(); else if(t==='kisten') skKisten(); else skKebux(); }
  function skBalUi(){ const b=el('skBalV'); if(b) b.textContent=skFmt(skBal()); }
  function skTick(){ if(!SK.on || !SK.host || !document.body.contains(SK.host)){ if(SK.on && SK.host && !document.body.contains(SK.host)) skLeave(); return; }
    skBalUi(); const R=SK.tab==='shop'?skRot():null; if(R) SK.host.querySelectorAll('.skTimer em').forEach(e=>e.textContent=skLeft(R.next));
    if(skDay()!==SK.day){ SK.day=skDay(); if(SK.tab==='shop' && !SK.det) skShop(); } }
  // ---------- Spind ----------
  const skTypeTxt=S=>S.cat==='def'?'Standard-Skin · frei bearbeitbar':S.cat==='ext'?'Skin':S.cat==='promi'?'Promi-Skin'+(S.st&&S.st.length>1?' · '+S.st.length+' Stile':''):'Skin'+(S.st&&S.st.length>1?' · '+S.st.length+' Stile':'');
  function skSpind(){ const M=el('skMain'); if(!M) return; if(!skHas(SK.sel)) SK.sel=skins.eq;
    M.innerHTML='<div class="skSpind"><div class="skStage" id="skStage"><div class="skStLoad"><i></i></div><div class="skMiss">⚠️ Modell-Datei nicht gefunden – Ersatz-Look</div>'+
      '<div class="skPlate" id="skPlate"></div><div class="skStBtns"><button class="skIco sm" id="skTurn" title="Drehen">⟳</button><button class="skIco sm" id="skFace" title="Gesicht">👤</button></div></div>'+
      '<div class="skActs"><button class="skBt ghost" id="skStyleB">🎨 Stil bearbeiten</button><button class="skBt prim" id="skEqB"></button></div>'+
      '<div class="skChips" id="skChips">'+[['all','Alle'],['def','Standard'],['own','Gekauft'],['leg','Legendär']].map(([k,n])=>'<button data-skf="'+k+'" class="'+(SK.filt===k?'on':'')+'">'+n+'</button>').join('')+'</div>'+
      '<div class="skGrid" id="skGrid"></div></div>';
    M.querySelectorAll('[data-skf]').forEach(b=>b.onclick=()=>{ SK.filt=b.dataset.skf; M.querySelectorAll('[data-skf]').forEach(x=>x.classList.toggle('on', x===b)); skGridUi(); try{ sfxTap(); }catch(e){} });
    el('skEqB').onclick=()=>{ if(skins.eq===SK.sel) return; if(skEquip(SK.sel)){ skSpindSel(SK.sel); skGridUi(); if(SK.stage) SK.stage.play('cheer'); setTimeout(()=>{ if(SK.stage && SK.stage.C) SK.stage.C.play('idle',0.4); }, 2200); } };
    el('skStyleB').onclick=()=>skStyleOpen(SK.sel);
    el('skTurn').onclick=()=>{ if(SK.stage){ SK.stage.spin=!SK.stage.spin; el('skTurn').classList.toggle('on', SK.stage.spin); } };
    el('skFace').onclick=()=>{ if(SK.stage){ SK.stage.fz=!SK.stage.fz; SK.stage.cam(SK.stage.fz); } };
    skGridUi();
    if(typeof DP3!=='undefined' && DP3 && DP3.webgl2){ skStageOff(); SK.stage=skStageMk(el('skStage')); } else { const st=el('skStage'); if(st) st.classList.add('no3d'); }
    skSpindSel(SK.sel, true); }
  function skGridUi(){ const G=el('skGrid'); if(!G) return; const f=SK.filt;
    const L=skOwnedList().filter(S=>f==='all' || (f==='def'&&S.cat==='def') || (f==='own'&&S.cat!=='def') || (f==='leg'&&S.leg));
    G.innerHTML=L.map(S=>{ const th=skThumb(S,'bust'); return '<button class="skTile c-'+S.c+(S.leg?' leg':'')+(S.id===SK.sel?' sel':'')+(S.id===skins.eq?' eq':'')+'" data-sk="'+S.id+'">'+skArt(th)+'<span>'+skEsc(S.n)+'</span>'+(S.id===skins.eq?'<i class="skEqT">'+SKI.check+'</i>':'')+'</button>'; }).join('')+
      (f!=='def'?'<button class="skTile more" data-skmore="1"><b>+</b><span>Mehr im Shop</span></button>':'')+
      (!L.length?'<p class="skEmpty">Noch keine Skins in dieser Kategorie.</p>':'');
    G.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{ skSpindSel(b.dataset.sk); try{ sfxTap(); }catch(e){} });
    const m=G.querySelector('[data-skmore]'); if(m) m.onclick=()=>skTab('shop'); }
  function skSpindSel(id, first){ const S=skById(id); if(!S) return; SK.sel=id;
    const P=el('skPlate'); if(P) P.innerHTML=(S.leg?'<u class="skLegTag">LEGENDÄR</u>':'')+'<b>'+skEsc(S.n)+'</b><small>'+skTypeTxt(S)+((S.st&&S.st.length>1)?' · '+skEsc(S.st[(skins.st[id]|0)].n):'')+'</small>';
    const eb=el('skEqB'); if(eb){ const on=skins.eq===id; eb.innerHTML=on?'AUSGERÜSTET '+SKI.check:'AUSRÜSTEN'; eb.classList.toggle('done', on); }
    const sb=el('skStyleB'); if(sb){ const can=S.cat==='def' || (S.st && S.st.length>1); sb.classList.toggle('dis', !can); }
    const G=el('skGrid'); if(G) G.querySelectorAll('[data-sk]').forEach(b=>b.classList.toggle('sel', b.dataset.sk===id));
    const st=el('skStage'); if(st){ st.className='skStage c-'+S.c+(S.leg?' leg':''); }
    if(SK.stage) SK.stage.show(id); }
  const skSw=(S,i)=>{ const L=Object.assign({}, S.L, (S.st&&S.st[i]&&S.st[i].L)||{}); const a=L.armorC&&L.armor?L.armorC:(L.top||'#888'), b=L.cloth||L.bot||L.glow||L.top||'#444'; return 'linear-gradient(135deg,'+a+' 0 52%,'+b+' 52% 100%)'; };
  function skStyleOpen(id){ const S=skById(id); if(!S) return;
    if(S.cat==='def'){ skEditDef(id); return; }
    if(!S.st || S.st.length<2){ showToast('🎨 Für diesen Skin gibt es nur einen Stil'); return; }
    const app=SK.host.querySelector('.skApp'); const cur=(skins.st[id]|0); let pick=cur;
    const ov=document.createElement('div'); ov.className='skSheet';
    ov.innerHTML='<div class="skSheetIn"><div class="skSheetH"><b>STIL WÄHLEN</b><button class="skIco sm" data-x="1">✕</button></div><div class="skStyles">'+S.st.map((v,i)=>'<button data-sti="'+i+'" class="'+(i===cur?'on':'')+'"><i style="background:'+skSw(S,i)+'"></i><span>'+skEsc(v.n)+'</span></button>').join('')+'</div><button class="skBt prim wide" id="skStSave">SPEICHERN</button></div>';
    app.appendChild(ov); requestAnimationFrame(()=>ov.classList.add('in'));
    const close=()=>{ ov.classList.remove('in'); setTimeout(()=>ov.remove(), 220); if(SK.stage) SK.stage.show(id); };
    ov.onclick=e=>{ if(e.target===ov) close(); }; ov.querySelector('[data-x]').onclick=close;
    ov.querySelectorAll('[data-sti]').forEach(b=>b.onclick=()=>{ pick=+b.dataset.sti; ov.querySelectorAll('[data-sti]').forEach(x=>x.classList.toggle('on', x===b)); if(SK.stage) SK.stage.show(id, pick); try{ sfxTap(); }catch(e){} });
    el('skStSave').onclick=()=>{ skins.st[id]=pick; if(skins.eq===id) skEquip(id, true); try{ saveCurrentAccount(); }catch(e){} showToast('🎨 Stil gespeichert: '+S.st[pick].n); try{ sfxCoin(); }catch(e){} ov.remove(); skSpindSel(id); skGridUi(); }; }
  function skEditDef(id){ const S=skById(id); skStageOff(); const ov=document.createElement('div'); ov.className='avOverlay skEdOv'; (el('phone')||document.body).appendChild(ov);
    avMount(ov, {tab:'pre', look:skins.def[id], title:'Stil bearbeiten', sub:S.n+' · so siehst du im Spiel aus',
      onSave:L=>{ skins.def[id]=skClean(L); if(skins.eq===id) skEquip(id, true); try{ saveCurrentAccount(); }catch(e){} },
      onClose:()=>{ avLeave(); ov.remove(); if(SK.on && SK.tab==='spind') skSpind(); }}); }
  // ---------- Item-Shop ----------
  function skExtProbe(){ if(!DP3 || !DP3.extLoad) return; skExtList(false).forEach(o=>{ if(DP3.extState(o.id)===null) DP3.extLoad(o.id).then(()=>{ if(SK.on && SK.tab==='shop' && !SK.det) skShop(); }).catch(()=>{}); }); }
  function skCrd(S, big){ const own=skHas(S.id); const th=skThumb(S, big?'full':'bust');
    return '<button class="skCrd c-'+S.c+(big?' big':'')+(S.leg?' leg':'')+(own?' own':'')+'" data-skd="'+S.id+'"><div class="skCardArt">'+skArt(th)+'</div>'+
      (S.leg?'<u class="skRib gold">LEGENDÄR</u>':S.neu?'<u class="skRib">NEU</u>':'')+
      '<div class="skCardInfo"><b>'+skEsc(S.n)+'</b><small>'+(S.cat==='promi'?'Promi-Skin':'Skin')+'</small></div>'+
      '<div class="skPrice">'+(own?'<span class="ok">GEKAUFT '+SKI.check+'</span>':skCoin()+'<span>'+skFmt(S.p)+'</span>')+'</div></button>'; }
  function skShop(){ const M=el('skMain'); if(!M) return; skExtProbe(); const R=skRot(); const all=skShopPool(); if(SK.afilt!=='leg') SK.afilt='all';
    if(!all.length){ M.innerHTML='<div class="skShop"><div class="skEmptyShop"><b>🛒</b><strong>Der Shop wird gerade aufgefüllt</strong><span>Neue Skins kommen bald – schau später wieder vorbei. Kebux kannst du schon jetzt sammeln.</span><button class="skBt prim" id="skEmKb">'+skCoin()+' KEBUX HOLEN</button></div></div>'; el('skEmKb').onclick=()=>skTab('kebux'); return; }
    M.innerHTML='<div class="skShop">'+
      '<div class="skSecH"><b>HIGHLIGHTS</b><span class="skTimer">'+SKI.clock+'<em>'+skLeft(R.next)+'</em></span></div><div class="skFeat">'+R.feat.map(S=>skCrd(S,1)).join('')+'</div>'+
      (R.daily.length?'<div class="skSecH"><b>TAGESANGEBOT</b><span class="skTimer">'+SKI.clock+'<em>'+skLeft(R.next)+'</em></span></div><div class="skDaily">'+R.daily.map(S=>skCrd(S)).join('')+'</div>':'')+
      (all.length>R.feat.length+R.daily.length?'<div class="skSecH"><b>ALLE SKINS</b><span>'+all.length+' Skins</span></div>'+
      '<div class="skChips" id="skAllF">'+[['all','Alle'],['leg','Legendär']].map(([k,n])=>'<button data-saf="'+k+'" class="'+(SK.afilt===k?'on':'')+'">'+n+'</button>').join('')+'</div><div class="skAllG" id="skAllG"></div>':'')+
      '<p class="skNote">Hinweis: Skins sind rein kosmetisch und bringen keinen Vorteil im Spiel. Bezahlt wird mit Kebux.</p></div>';
    M.querySelectorAll('[data-saf]').forEach(b=>b.onclick=()=>{ SK.afilt=b.dataset.saf; M.querySelectorAll('[data-saf]').forEach(x=>x.classList.toggle('on', x===b)); skAllUi(); try{ sfxTap(); }catch(e){} });
    M.querySelectorAll('.skFeat [data-skd], .skDaily [data-skd]').forEach(b=>b.onclick=()=>skDetail(b.dataset.skd));
    skAllUi(); }
  function skAllUi(){ const G=el('skAllG'); if(!G) return; const f=SK.afilt;
    const L=skShopPool().filter(S=>f==='all' || S.cat===f || (f==='leg'&&S.leg)).sort((a,b)=>(b.leg?1:0)-(a.leg?1:0) || b.p-a.p);
    G.innerHTML=L.map(S=>skCrd(S)).join(''); G.querySelectorAll('[data-skd]').forEach(b=>b.onclick=()=>skDetail(b.dataset.skd)); }
  // ---------- Detail-Ansicht & Kauf ----------
  function skDetClose(){ const D=SK.det; if(!D) return; SK.det=null; try{ if(D.stage) D.stage.dispose(); }catch(e){} try{ D.ov.remove(); }catch(e){} clearTimeout(D.ct); }
  function skDetail(id){ const S=skById(id); if(!S || !SK.host) return; skDetClose(); const app=SK.host.querySelector('.skApp'); try{ sfxTap(); }catch(e){}
    const ov=document.createElement('div'); ov.className='skDet c-'+S.c+(S.leg?' leg':'');
    ov.innerHTML='<div class="skDetStage" id="skDetStage"><div class="skStLoad"><i></i></div><div class="skMiss">⚠️ Modell-Datei nicht gefunden</div><button class="skIco skDetX" id="skDetX">✕</button></div>'+
      '<div class="skDetInfo">'+(S.leg?'<u class="skLegTag">LEGENDÄR</u>':'')+'<b class="skDetN">'+skEsc(S.n)+'</b><small>'+skTypeTxt(S)+'</small><p>'+skEsc(S.d||'')+'</p>'+
      (S.st&&S.st.length>1?'<div class="skDetSt">'+S.st.map((v,i)=>'<button data-dst="'+i+'" class="'+(i===0?'on':'')+'" title="'+skEsc(v.n)+'"><i style="background:'+skSw(S,i)+'"></i></button>').join('')+'<span id="skDetStN">'+skEsc(S.st[0].n)+'</span></div>':'')+
      '<div class="skDetBuy" id="skDetBuy"></div></div>';
    app.appendChild(ov); requestAnimationFrame(()=>ov.classList.add('in'));
    const D={ov, id, st:0, conf:false, stage:null}; SK.det=D;
    el('skDetX').onclick=()=>{ skDetClose(); try{ sfxTap(); }catch(e){} if(SK.tab==='shop') skShop(); };
    ov.querySelectorAll('[data-dst]').forEach(b=>b.onclick=()=>{ D.st=+b.dataset.dst; ov.querySelectorAll('[data-dst]').forEach(x=>x.classList.toggle('on', x===b)); const n=el('skDetStN'); if(n) n.textContent=S.st[D.st].n; if(D.stage) D.stage.show(id, D.st); try{ sfxTap(); }catch(e){} });
    if(typeof DP3!=='undefined' && DP3 && DP3.webgl2){ D.stage=skStageMk(el('skDetStage')); D.stage.dist0=D.stage.dist=5.6; D.stage.ty0=D.stage.ty=1.06; D.stage.spin=true; D.stage.show(id, 0); }
    skDetBuyUi(); }
  function skDetBuyUi(){ const D=SK.det; if(!D) return; const S=skById(D.id), B=el('skDetBuy'); if(!B) return; const own=skHas(D.id), bal=skBal();
    if(own){ const on=skins.eq===D.id; B.innerHTML='<div class="skOwnRow">'+SKI.check+' Im Spind</div><button class="skBt prim wide'+(on?' done':'')+'" id="skDetEq">'+(on?'AUSGERÜSTET '+SKI.check:'AUSRÜSTEN')+'</button>';
      el('skDetEq').onclick=()=>{ if(S.st && S.st.length>1 && D.st!==(skins.st[D.id]|0)) skins.st[D.id]=D.st; if(skEquip(D.id)){ skDetBuyUi(); if(D.stage) D.stage.play('cheer'); } }; return; }
    const ok=bal>=S.p;
    B.innerHTML='<div class="skPriceBig">'+skCoin('big')+'<b>'+skFmt(S.p)+'</b>'+(ok?'':'<small>Dir fehlen '+skFmt(S.p-bal)+' Kebux</small>')+'</div>'+
      (ok?'<button class="skBt buy wide'+(D.conf?' conf':'')+'" id="skDetBuyB">'+(D.conf?'TIPPEN ZUM BESTÄTIGEN':'KAUFEN')+'</button>':'<button class="skBt prim wide" id="skDetKb">'+skCoin()+' KEBUX HOLEN</button>');
    const kb=el('skDetKb'); if(kb) kb.onclick=()=>{ skDetClose(); skTab('kebux'); };
    const bb=el('skDetBuyB'); if(bb) bb.onclick=()=>{ if(!D.conf){ D.conf=true; skDetBuyUi(); clearTimeout(D.ct); D.ct=setTimeout(()=>{ if(SK.det===D){ D.conf=false; skDetBuyUi(); } }, 3500); try{ sfxTap(); }catch(e){} return; }
      clearTimeout(D.ct); D.conf=false;
      if(skBuy(D.id)){ if(S.st && S.st.length>1){ skins.st[D.id]=D.st; try{ saveCurrentAccount(); }catch(e){} } skBalUi(); try{ sfxWin(); }catch(e){} skFx(S); skDetBuyUi(); if(D.stage) D.stage.play('cheer'); }
      else { showToast('💸 Nicht genug Kebux'); try{ sfxError(); }catch(e){} skDetBuyUi(); } }; }
  function skFx(S){ const app=SK.host && SK.host.querySelector('.skApp'); if(!app) return; const O=document.createElement('div'); O.className='skFx c-'+(S&&S.c||'blue');
    O.innerHTML='<div class="skRays"></div>'+(S&&S.n?'<b>GEKAUFT!</b><span>'+skEsc(S.n)+' ist jetzt in deinem Spind</span>':'<b>'+skEsc(arguments[1]||'')+'</b><span>'+skEsc(arguments[2]||'')+'</span>')+'<div class="skConf">'+Array.from({length:26},(_,i)=>'<i style="--i:'+i+';--h:'+((i*47)%360)+'"></i>').join('')+'</div>';
    app.appendChild(O); O.onclick=()=>O.remove(); setTimeout(()=>O.remove(), 2300); }
  // ---------- Kebux ----------

  // ═══════════ Kisten (Loot-Boxen im Item-Shop) ═══════════
  const CR_T=[
    {id:'bronze', n:'Bronze-Kiste', p:120,  c:'#cd7f32', c2:'#7a4a1c', glow:'#ff9a4a', t:[[55,'kb',40,90],[26,'kb',100,150],[13,'kb',200,300],[5,'skin'],[1,'leg']]},
    {id:'silber', n:'Silber-Kiste', p:400,  c:'#cfd6e2', c2:'#68738a', glow:'#9fd0ff', t:[[34,'kb',150,300],[30,'kb',350,500],[16,'kb',600,900],[16,'skin'],[4,'leg']]},
    {id:'gold',   n:'Gold-Kiste',   p:1000, c:'#ffd24a', c2:'#a8730a', glow:'#ffd24a', t:[[24,'kb',500,800],[30,'kb',900,1400],[13,'kb',1600,2500],[25,'skin'],[8,'leg']]},
    {id:'galaxy', n:'Galaxy-Kiste', p:2500, c:'#c58bff', c2:'#4b1f8f', glow:'#ff5ce1', gx:1, t:[[25,'kb',1500,2500],[20,'kb',3000,4500],[35,'skin'],[20,'leg']]}];
  const CR_RAR={common:['Gewöhnlich','#9db4d8'], rare:['Selten','#4aa8ff'], epic:['Episch','#c05aff'], legendary:['Legendär','#ffc21a']};
  function crOn(t){ if(!t.gx) return true; try{ return MODDED || evActive('galaxy') || gxUnlocked(); }catch(e){ return MODDED; } }
  function crSvg(t,big){ const id='cg'+t.id+(big?'b':''); return '<svg class="crSvg" viewBox="0 0 160 150"><defs><linearGradient id="'+id+'a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+t.c+'"/><stop offset="1" stop-color="'+t.c2+'"/></linearGradient><linearGradient id="'+id+'b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#00000055"/><stop offset=".5" stop-color="#ffffff22"/><stop offset="1" stop-color="#00000066"/></linearGradient></defs>'+
      '<ellipse cx="80" cy="140" rx="58" ry="8" fill="#0007"/>'+
      '<g class="crBody"><path d="M20 62 L80 90 L140 62 L140 118 L80 142 L20 118 Z" fill="url(#'+id+'a)" stroke="#0008" stroke-width="2"/><path d="M20 62 L80 90 L80 142 L20 118 Z" fill="#0003"/><path d="M80 90 L140 62 L140 118 L80 142 Z" fill="url(#'+id+'b)" opacity=".5"/>'+
      '<path d="M50 76 L50 130 M110 76 L110 130" stroke="#0006" stroke-width="5"/><path d="M20 90 L80 118 L140 90" stroke="#0005" stroke-width="3" fill="none"/></g>'+
      '<g class="crLid"><path d="M16 58 L80 30 L144 58 L144 70 L80 98 L16 70 Z" fill="url(#'+id+'a)" stroke="#0008" stroke-width="2"/><path d="M16 58 L80 86 L144 58" stroke="#fff6" stroke-width="2" fill="none"/><path d="M16 58 L80 86 L80 98 L16 70 Z" fill="#0003"/>'+
      '<path d="M44 44 L44 82 M116 44 L116 82" stroke="#0006" stroke-width="6"/><rect x="70" y="80" width="20" height="22" rx="4" fill="#ffe27a" stroke="#6b4a00" stroke-width="2"/><circle cx="80" cy="90" r="3.4" fill="#6b4a00"/></g></svg>'; }
  function crRoll(t){
    const c=(skins.cr=skins.cr||{n:0,pity:{}}); c.pity=c.pity||{}; const pool=skShopPool().filter(S=>S.cat!=='def'), own=S=>skHas(S.id), fresh=pool.filter(S=>!own(S)), freshLeg=fresh.filter(S=>S.leg);
    const pit=(c.pity[t.id]|0)+1; let row=null;
    if(pit>=8 && fresh.length) row=[0,'skin']; else { const tot=t.t.reduce((s,r)=>s+r[0],0); let x=Math.random()*tot; row=t.t.find(r=>(x-=r[0])<0)||t.t[0]; }
    let out;
    if(row[1]==='kb'){ const v=Math.round((row[2]+Math.random()*(row[3]-row[2]))/5)*5, rar=v>=t.p*1.4?'epic':v>=t.p*.6?'rare':'common'; out={k:'kb', kb:v, rar}; }
    else { let list=row[1]==='leg'?(freshLeg.length?freshLeg:fresh):fresh; if(!list.length) list=pool; if(!list.length){ const v=Math.round(t.p*(.5+Math.random())/5)*5; out={k:'kb',kb:v,rar:'rare'}; }
      else { const S=list[Math.floor(Math.random()*list.length)]; out={k:'skin', S, dup:own(S), rar:S.leg?'legendary':'epic'}; } }
    c.pity[t.id]=(out.k==='skin' && !out.dup)?0:pit; return out; }
  function crOpen(t){
    if(!crOn(t)){ showToast('🌌 Die Galaxy-Kiste gibt es nur während Galaxy'); try{ sfxError(); }catch(e){} return; }
    const bal=skBal(); if(bal<t.p){ showToast('💎 Zu wenig Kebux – lade sie im Tab „Kebux“ auf'); try{ sfxError(); }catch(e){} return; }
    cod.kebux=bal-t.p; const out=crRoll(t); let gain=0, refund=0;
    if(out.k==='kb'){ gain=out.kb; cod.kebux+=gain; }
    else if(out.dup){ refund=Math.round(Math.max(t.p*.5, (out.S.p||t.p)*.5)); cod.kebux+=refund; }
    else { skins.own[out.S.id]=Date.now(); }
    const c=(skins.cr=skins.cr||{n:0,pity:{}}); c.n=(c.n|0)+1; c.last=Date.now();
    try{ cdSave(); }catch(e){} try{ saveCurrentAccount(); }catch(e){}
    skBalUi(); crShow(t,out,gain,refund); }
  function crShow(t,out,gain,refund){
    const app=SK.host&&SK.host.querySelector('.skApp'); if(!app) return; const ov=document.createElement('div'); ov.className='crOv'; const R=CR_RAR[out.rar];
    ov.style.setProperty('--cg',t.glow); ov.style.setProperty('--cr',R[1]);
    ov.innerHTML='<div class="crRays"></div><div class="crStage"><div class="crBox">'+crSvg(t,1)+'</div><div class="crFlash"></div><div class="crReward"></div><div class="crTap">Tippe zum Öffnen</div></div>';
    app.appendChild(ov); let step=0, done=false; const stage=ov.querySelector('.crStage'), tap=ov.querySelector('.crTap');
    const reward=()=>{ const r=ov.querySelector('.crReward'); let h;
      if(out.k==='kb') h='<div class="crCard r-'+out.rar+'"><small>'+R[0]+'</small><div class="crKb">'+skCoin()+'<b>+'+skFmt(out.kb)+'</b></div><span>Kebux</span></div>';
      else h='<div class="crCard r-'+out.rar+'"><small>'+R[0]+(out.dup?' · schon im Spind':'')+'</small><div class="crSkin">'+skArt(skThumb(out.S,'full'))+'</div><b>'+musEsc(out.S.n)+'</b>'+(out.dup?'<span>Doppelt – du bekommst '+skCoin()+' '+skFmt(refund)+' zurück</span>':'<span>Neu im Spind!</span>')+'</div>';
      r.innerHTML=h+'<div class="crBtns"><button class="skBt prim" data-again>Nochmal '+skCoin()+skFmt(t.p)+'</button><button class="skBt ghost" data-close>Fertig</button></div>';
      r.querySelector('[data-close]').onclick=()=>{ ov.classList.add('out'); setTimeout(()=>{ ov.remove(); skKisten(); },260); try{ sfxTap(); }catch(e){} };
      r.querySelector('[data-again]').onclick=()=>{ ov.remove(); crOpen(t); }; };
    const burst=()=>{ stage.classList.add('boom'); for(let i=0;i<26;i++){ const s=document.createElement('i'); s.className='crConf'; const a=Math.random()*Math.PI*2, d=90+Math.random()*130; s.style.cssText='--x:'+Math.cos(a)*d+'px;--y:'+(Math.sin(a)*d-40)+'px;--r:'+(Math.random()*720-360)+'deg;background:'+[t.c,R[1],'#fff',t.glow][i%4]+';animation-delay:'+(Math.random()*.08)+'s'; stage.appendChild(s); setTimeout(()=>s.remove(),1400); }
      try{ out.rar==='legendary'||out.rar==='epic'?sfxWin():sfxCoin(); }catch(e){} setTimeout(reward,420); };
    const go=()=>{ if(done) return; done=true; tap.remove(); try{ sfxTap(); }catch(e){} stage.classList.add('shake'); setTimeout(()=>{ stage.classList.remove('shake'); stage.classList.add('pop'); setTimeout(burst,260); },1000); };
    ov.addEventListener('click',e=>{ if(!done && !e.target.closest('.crReward')) go(); }); setTimeout(()=>{ if(!done) go(); },1600); }
  function skKisten(){ const M=el('skMain'); if(!M) return; const bal=skBal(), c=skins.cr||{n:0,pity:{}};
    M.innerHTML='<div class="skKb crTab"><div class="skKbHero"><img src="'+SK_COIN160+'" alt=""><div><small>DEIN GUTHABEN</small><b>'+skFmt(bal)+'</b><span>Kebux · '+(c.n|0)+' Kisten geöffnet</span></div></div>'+
      '<div class="skSecH"><b>KISTEN</b><span>Skins, Kebux & Legendäres</span></div><div class="crGrid">'+CR_T.map(t=>{ const on=crOn(t), pit=(c.pity&&c.pity[t.id])|0;
        return '<div class="crCardT'+(on?'':' lock')+'" style="--cg:'+t.glow+'"><div class="crArt">'+crSvg(t)+'</div><b>'+t.n+'</b><small>'+(on?(skShopPool().some(S=>S.cat!=='def'&&!skHas(S.id))?'Skin garantiert in spätestens '+Math.max(1,8-pit)+' Kisten':'Kebux-Gewinne bis ×'+Math.round(t.t.filter(r=>r[1]==='kb').slice(-1)[0][3]/t.p*10)/10):'🌌 Nur während Galaxy')+'</small><button class="skBt prim" data-crb="'+t.id+'">'+skCoin()+skFmt(t.p)+'</button><button class="crOdds" data-cro="'+t.id+'">Chancen</button></div>'; }).join('')+'</div>'+
      '<p class="skNote">Kisten sind rein kosmetisch. Doppelte Skins werden zur Hälfte in Kebux erstattet – die Chancen siehst du bei jeder Kiste unter „Chancen“.</p></div>';
    M.querySelectorAll('[data-crb]').forEach(b=>b.onclick=()=>crOpen(CR_T.find(t=>t.id===b.dataset.crb)));
    M.querySelectorAll('[data-cro]').forEach(b=>b.onclick=()=>{ const t=CR_T.find(x=>x.id===b.dataset.cro), tot=t.t.reduce((s,r)=>s+r[0],0);
      const lab=r=>r[1]==='kb'?skFmt(r[2])+'–'+skFmt(r[3])+' Kebux':r[1]==='skin'?'Skin':'Legendärer Skin';
      clAsk(t.n+' – Chancen', t.t.map(r=>lab(r)+': '+(r[0]/tot*100).toFixed(r[0]/tot<.1?1:0)+' %').join('  ·  ')+'  ·  Nach 8 Kisten ohne neuen Skin ist einer garantiert (solange es neue gibt).', [{label:'OK',cls:'ghost'}]); }); }
  function skKebux(){ const M=el('skMain'); if(!M) return; const bal=skBal(); const open=(typeof gcList==='function'?gcList():[]).filter(g=>!g.used);
    M.innerHTML='<div class="skKb"><div class="skKbHero"><img src="'+SK_COIN160+'" alt=""><div><small>DEIN GUTHABEN</small><b>'+skFmt(bal)+'</b><span>Kebux · für Skins & ⚔️ Clash of Döner</span></div></div>'+
      '<div class="skSecH"><b>KEBUX KAUFEN</b><span>Zahlung über 🅿️ PayPal</span></div><div class="skPacks">'+
      GC_VALS.map((v,i)=>{ const kb=v.kb+v.bonus, pct=v.bonus?Math.round(v.bonus/v.kb*100):0, price=v.eur*GC_RATE, n=[1,2,3,5][i]||1;
        return '<button class="skPack" data-pk="'+i+'">'+(pct?'<u class="skX">+'+pct+' % EXTRA</u>':'')+'<div class="skPile n'+n+'">'+SK_PILE[n].map(q=>'<img src="'+SK_COIN96+'" style="transform:translate('+q[0]+'px,'+q[1]+'px) rotate('+q[2]+'deg)" alt="">').join('')+'</div><b>'+skFmt(kb)+'</b><small>KEBUX</small><div class="skPackP'+(money<price?' no':'')+'">'+fmtMoney(price)+' €</div></button>'; }).join('')+'</div>'+
      '<button class="skBt ghost wide" id="skRedeem">🔑 Code einlösen</button>'+
      (open.length?'<div class="skSecH"><b>DEINE OFFENEN CODES</b><span>'+open.length+'</span></div><div class="skCodes">'+open.map(g=>'<div class="skCode"><div><b>'+gcFmt(g.c)+'</b><small>'+skFmt(g.kb+(g.bonus||0))+' Kebux</small></div><button data-cgo="'+g.c+'">Einlösen</button></div>').join('')+'</div>':'')+
      '<p class="skNote">Kebux sind die Fantasie-Währung von DönerPhone. Pakete werden mit deinem Spielgeld bezahlt – Guthabenkarten aus PayPal → 🎴 Karten kannst du hier oder in Clash of Döner einlösen.</p></div>';
    M.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>skPackBuy(+b.dataset.pk));
    el('skRedeem').onclick=()=>skRedeemUi('');
    M.querySelectorAll('[data-cgo]').forEach(b=>b.onclick=()=>skRedeemCode(b.dataset.cgo)); }
  const SK_PILE={1:[[0,0,0]], 2:[[-13,5,-12],[13,-2,12]], 3:[[-19,7,-15],[0,-4,0],[19,7,15]], 5:[[-25,11,-18],[25,11,18],[-12,2,-8],[12,2,8],[0,-7,0]]};
  function skPackBuy(i){ const v=GC_VALS[i]; if(!v) return; const price=v.eur*GC_RATE, kb=v.kb+v.bonus;
    if(money<price){ showToast('💸 Nicht genug Guthaben – du brauchst '+fmtMoney(price)+' €'); try{ sfxError(); }catch(e){} return; }
    spend(price, '🪙 Kebux-Paket: '+skFmt(kb)+' Kebux', ()=>{ const g={c:gcNewCode(), eur:v.eur, kb:v.kb, bonus:v.bonus, t:Date.now(), used:true, usedAt:Date.now(), via:'skins'}; gcList().push(g);
      const b0=skBal(); cod.kebux=b0+kb; try{ cdSave(); }catch(e){} try{ sfxWin(); }catch(e){} skBalUi(); if(SK.on && SK.tab==='kebux') skKebux(); skFx(null, '+'+skFmt(kb)+' KEBUX', 'Guthaben aufgeladen!'); }, null, {noBonus:true}); }
  function skRedeemCode(c){ c=gcNorm(c); const g=gcList().find(x=>x.c===c); if(!g) return '❌ Ungültiger Code'; if(g.used) return '⚠️ Dieser Code wurde schon eingelöst';
    g.used=true; g.usedAt=Date.now(); const add=g.kb+(g.bonus||0); const b0=skBal(); cod.kebux=b0+add; try{ cdSave(); }catch(e){} try{ sfxWin(); }catch(e){} skBalUi(); if(SK.on && SK.tab==='kebux') skKebux(); skFx(null, '+'+skFmt(add)+' KEBUX', 'Code eingelöst!'); return ''; }
  function skRedeemUi(pre){ const app=SK.host && SK.host.querySelector('.skApp'); if(!app) return; const O=document.createElement('div'); O.className='skSheet in';
    O.innerHTML='<div class="skSheetIn"><div class="skSheetH"><b>CODE EINLÖSEN</b><button class="skIco sm" data-x="1">✕</button></div><p class="skNote" style="margin:0 0 10px">16-stelliger Code von deiner Kebux-Guthabenkarte (PayPal → 🎴 Karten).</p><input class="skInp" id="skCodeI" maxlength="19" placeholder="XXXX-XXXX-XXXX-XXXX" autocomplete="off" spellcheck="false" value="'+gcFmt(gcNorm(pre))+'"><div class="skErr" id="skCodeE"></div><button class="skBt prim wide" id="skCodeGo">EINLÖSEN</button></div>';
    app.appendChild(O); const inp=el('skCodeI'); const close=()=>O.remove(); O.querySelector('[data-x]').onclick=close; O.onclick=e=>{ if(e.target===O) close(); };
    inp.oninput=()=>{ inp.value=gcFmt(gcNorm(inp.value).slice(0,16)); el('skCodeE').textContent=''; };
    el('skCodeGo').onclick=()=>{ const c=gcNorm(inp.value); if(c.length!==16){ el('skCodeE').textContent='Der Code hat 16 Zeichen.'; try{ sfxError(); }catch(e){} return; } const r=skRedeemCode(c); if(r){ el('skCodeE').textContent=r; try{ sfxError(); }catch(e){} } else close(); };
    setTimeout(()=>{ try{ inp.focus(); }catch(e){} }, 60); }
  // ── Einstieg: App, Overlay (aus dem Haus), Schnellwahl im Haus ─────────────────────────────
  function skOverlay(tab, onDone){ const ov=document.createElement('div'); ov.className='avOverlay skOv'; (el('phone')||document.body).appendChild(ov);
    skMount(ov, {tab:tab||'spind', onClose:()=>{ skLeave(); ov.remove(); if(onDone) onDone(); }}); }
  function skQuick(P, onChange){ skFix(); const L=skOwnedList();
    P.innerHTML='<div class="hzSub">🧥 Deine Skins – antippen zum Ausrüsten</div><div class="skQ">'+L.map(S=>{ const th=skThumb(S,'bust'); return '<button data-skq="'+S.id+'" class="c-'+S.c+(S.id===skins.eq?' on':'')+(S.leg?' leg':'')+'">'+skArt(th)+'<span>'+skEsc(S.n)+'</span></button>'; }).join('')+'</div>'+
      '<div class="hzRoofT"><button id="skQSp">🧥 Spind öffnen</button><button id="skQSh">🛒 Item-Shop</button></div>';
    P.querySelectorAll('[data-skq]').forEach(b=>b.onclick=ev=>{ ev.stopPropagation(); if(skEquip(b.dataset.skq)){ skQuick(P, onChange); if(onChange) onChange(); } });
    el('skQSp').onclick=ev=>{ ev.stopPropagation(); P.classList.add('hidden'); skOverlay('spind', onChange); };
    el('skQSh').onclick=ev=>{ ev.stopPropagation(); P.classList.add('hidden'); skOverlay('shop', onChange); }; }
  // Früher eingebaute Shop-Skins wurden entfernt → Käufer bekommen ihre Kebux einmalig zurück
  const SK_OLD={madison:10000, beast:9500, speed:9000, kai:8500, travis:9500, sabrina:9000, drake:8500, marlon:7500, clix:7000, king:10000, mega:10000, golem:10000, knight:8500, wizard:8000, skel:7500, chef:6000, agent:7000, neon:6500, frost:5500, gold:8000, beach:5000, swat:6500, archer:7000};
  function skRefundOld(){ let r=0; const A=skAll(); if(!skins.ref || typeof skins.ref!=='object') skins.ref={};
    Object.keys(skins.own||{}).forEach(id=>{ if(SK_OLD[id] && !A.has(id)){ if(!skins.ref[id]){ r+=SK_OLD[id]; skins.ref[id]=Date.now(); } delete skins.own[id]; } });
    if(r>0){ try{ const b0=skBal(); cod.kebux=b0+r; }catch(e){} if(!skHas(skins.eq)) skins.eq='d1';
      setTimeout(()=>{ try{ showToast('🔄 Der Item-Shop wurde neu gestartet – du hast '+skFmt(r)+' Kebux zurückbekommen!'); }catch(e){} }, 2500); } return r; }
  function skAfterLoad(){ skFix(); skAll(); try{ skRefundOld(); }catch(e){} skLiveSig=''; try{ skPreload(); }catch(e){} try{ sktBoot(); }catch(e){}
    // gespeicherter Look passt nicht (mehr) zum ausgerüsteten Skin → neu setzen
    try{ if(typeof re!=='undefined' && re){ const L=skLook(skins.eq); if(!re.look || re.look.sk!==skins.eq || JSON.stringify(re.look)!==JSON.stringify(L)) re.look=L; } }catch(e){} }
