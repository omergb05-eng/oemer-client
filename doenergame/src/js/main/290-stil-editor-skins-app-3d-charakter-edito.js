  // =====================================================================================
  // ============ STIL-EDITOR (SKINS-App) – 3D-Charakter-Editor für Standard-Skins (Blender-Modell) ============
  // =====================================================================================
  const AV_SKIN=['#f8dcc8','#f1c7a5','#e6b08a','#d9a27c','#c18a62','#a8714c','#8a5636','#6b3f25','#4a2b19'];
  const AV_HAIRC=['#0f0f10','#2a1a14','#3b2a1a','#5c3a22','#8a5a2b','#b07a3a','#d8a24a','#f2d27a','#ece6da','#9aa0a8','#b5523b','#ff6fae','#b14dff','#3aa0ff','#2bd36b'];
  const AV_EYE=['#4a2e1a','#7a5230','#2f6fb5','#5fa8d3','#3f8f5b','#8a9a5b','#5a6470','#8b5cf6'];
  const AV_COL=['#0f1014','#1c1f26','#2b2f36','#4a4f57','#ffffff','#f4f2ee','#e7dcc8','#c8a27a','#8a5a2b','#5a3a26','#d0102b','#ff4d6d','#ff6f61','#ff9f1c','#ffd60a','#c6f432','#2bd36b','#2f6f4e','#00d4ff','#3aa0ff','#24324f','#4a6fd1','#8b5cf6','#ff6fae','#ff8fbf','#b5523b'];
  const AV_HS=[['short','Kurz'],['buzz','Buzz'],['long','Lang'],['bob','Bob'],['pony','Zopf'],['bun','Dutt'],['curly','Locken'],['afro','Afro'],['mohawk','Iro'],['spiky','Stachelig'],['bald','Glatze']];
  const AV_TOPS=[['tee','👕','T-Shirt'],['long','🧥','Langarm'],['tank','🎽','Top'],['tact','🪖','Taktik-Shirt'],['hoodie','🧶','Hoodie'],['crop','✂️','Crop-Top'],['dress','👗','Kleid']];
  const AV_BOTS=[['pants','👖','Jeans'],['cargo','🪖','Cargo'],['shorts','🩳','Shorts'],['skirt','🩰','Rock'],['swim','🩲','Badehose']];
  const AV_SHOES=[['sneaker','👟','Sneaker'],['boot','🥾','Stiefel'],['none','🦶','Barfuß']];
  const AV_FACE=[['oval','🥚','Oval'],['round','🌕','Rund'],['long','🍐','Lang'],['square','🟧','Eckig'],['slim','🌙','Schmal']];
  const AV_BODY=[['normal','Normal'],['athletic','Athletisch'],['muscle','Muskulös'],['curvy','Kurvig'],['heavy','Kräftig']];
  const AV_EXPR=[['none','😐','Neutral'],['smile','🙂','Lächeln'],['happy','😄','Fröhlich'],['surprised','😮','Überrascht'],['angry','😠','Grimmig'],['sad','🥺','Traurig'],['blink','😌','Augen zu']];
  const AV_POSES=[['idle','🧍','Stehen'],['wave','👋','Winken'],['hero','🦸','Hände in die Hüfte'],['cross','🙅','Arme verschränkt'],['model','💃','Model-Pose'],['think','🤔','Nachdenken'],['peace','🤳','Selfie'],['phone','📱','Am Handy'],['dance','🕺','Tanzen'],['cheer','🙌','Jubeln'],['walk','🚶','Laufen'],['run','🏃','Rennen'],['sit','🪑','Sitzen'],['chill','🏖️','Chillen'],['sleep','😴','Schlafen']];
  const AV_ACC=[['cap','🧢','Cap',1],['beanie','🧶','Mütze',1],['chain','📿','Kette',1],['belt','🪢','Gürtel',1],['glove','🧤','Handschuhe',1],['harness','🪖','Taktik-Gurt',0],['holster','🔫','Holster',0],['vest','🦺','Weste',0]];
  const AV_PRE=[
    {k:'tact', i:'🪖', n:'Taktisch', d:'Madison-Stil: dunkles Shirt, Taktik-Gurt, Holster, Stiefel', L:{topT:'tact', top:'#1c1f26', botT:'cargo', bot:'#2b2f36', shoeT:'boot', shoe:'#141414', harness:true, holster:true, belt:'#2a1d15', glove:'#141414', lea:'#22170f', vest:false, cap:null, beanie:null, chain:null, glasses:0}},
    {k:'casual', i:'😎', n:'Casual', d:'Shirt, Jeans, weiße Sneaker', L:{topT:'tee', top:'#f4f2ee', botT:'pants', bot:'#4a6fd1', shoeT:'sneaker', shoe:'#ffffff', harness:false, holster:false, belt:'#5a3a26', glove:null, vest:false, cap:null, beanie:null, chain:null}},
    {k:'sport', i:'🏃', n:'Sport', d:'Tank-Top, Shorts, Laufschuhe', L:{topT:'tank', top:'#ff4d6d', botT:'shorts', bot:'#1c1f26', shoeT:'sneaker', shoe:'#00d4ff', harness:false, holster:false, belt:null, glove:null, vest:false, cap:'#1c1f26', beanie:null, chain:null}},
    {k:'street', i:'🧢', n:'Streetwear', d:'Hoodie, Cargo, Kette, Cap', L:{topT:'hoodie', top:'#8b5cf6', botT:'cargo', bot:'#0f1014', shoeT:'sneaker', shoe:'#ffffff', harness:false, holster:false, belt:null, glove:null, vest:false, cap:'#0f1014', beanie:null, chain:'#e6b440'}},
    {k:'beach', i:'🏖️', n:'Strand', d:'Crop-Top, Badehose, barfuß, Sonnenbrille', L:{topT:'crop', top:'#ffd60a', botT:'swim', bot:'#ff6fae', shoeT:'none', harness:false, holster:false, belt:null, glove:null, vest:false, cap:null, beanie:null, chain:null, glasses:2}},
    {k:'party', i:'🪩', n:'Party', d:'Kleid oder Langarm in Glitzer-Farben', L:{topT:'dress', top:'#ff8fbf', botT:'skirt', bot:'#0f1014', shoeT:'sneaker', shoe:'#ffffff', harness:false, holster:false, belt:null, glove:null, vest:false, cap:null, beanie:null, chain:'#e6b440'}},
    {k:'winter', i:'❄️', n:'Winter', d:'Langarm, Mütze, Stiefel, Handschuhe', L:{topT:'long', top:'#2f6f4e', botT:'pants', bot:'#2b2f36', shoeT:'boot', shoe:'#5a3a26', harness:false, holster:false, belt:null, glove:'#8a5a2b', vest:false, cap:null, beanie:'#d0102b', chain:null}},
    {k:'swat', i:'🦺', n:'Einsatz', d:'Taktik-Shirt, Plattenträger-Weste, Stiefel', L:{topT:'tact', top:'#2b2f36', top2:'#3a3f2e', botT:'cargo', bot:'#3a3f2e', shoeT:'boot', shoe:'#141414', harness:false, holster:true, vest:true, belt:'#1c1f26', glove:'#141414', cap:null, beanie:'#1c1f26', chain:null}}
  ];
  const AV={on:false, L:null, tab:'pre', pose:'idle', V:null, C:null, raf:0, yaw:0.35, dist:4.2, ty:0.98, fz:0, host:null, build:0};
  function avDefault(){ return {fem:true, skin:'#f1c7a5', hair:'#2a1a14', hs:'long', eye:'#4a2e1a', face:'oval', body:'normal', topT:'tee', top:'#2bd36b', botT:'pants', bot:'#24324f', shoeT:'sneaker', shoe:'#ffffff', glasses:0, expr:'smile'}; }
  function avLoad(opt){ let L=null; if(opt && opt.look) L=Object.assign({}, opt.look); else { try{ if(typeof re!=='undefined' && re && re.look && Object.keys(re.look).length) L=Object.assign({}, re.look); }catch(e){} }
    if(!L){ try{ L=JSON.parse(localStorage.getItem('dpAvatar')||'null'); }catch(e){} }
    return DP3 ? DP3.norm(Object.assign(avDefault(), L||{})) : Object.assign(avDefault(), L||{}); }
  function avSave(){ const L=Object.assign({}, AV.L); delete L.anim;
    if(AV.opt && AV.opt.onSave){ AV.opt.onSave(L); showToast('✅ Stil gespeichert – so siehst du jetzt im Haus & online aus!'); try{ sfxCoin(); }catch(e){} return; }
    try{ localStorage.setItem('dpAvatar', JSON.stringify(L)); }catch(e){}
    try{ if(typeof re!=='undefined' && re){ re.look=L; saveCurrentAccount(); } }catch(e){}
    try{ if(typeof RE!=='undefined' && RE.room && RE.room.hzNet) RE.room.hzNet.push(true); }catch(e){}
    showToast('✅ Avatar gespeichert – so siehst du jetzt im Haus & online aus!'); try{ sfxCoin(); }catch(e){} }
  function avEsc(s){ return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  function avHtml(){
    return '<div class="avWrap">'+
      '<div class="avStage" id="avStage"><div class="avGlow"></div><div class="avLoad" id="avLoad"><i></i><span>3D-Modell wird geladen …</span></div>'+
        '<div class="avTopBar"><button class="avIco" id="avBack">‹</button><div class="avTitle"><b id="avTi">Stil bearbeiten</b><small id="avSub">Blender-Rig · PBR · live</small></div><button class="avIco" id="avQ" title="Grafik">⚙️</button></div>'+
        '<div class="avStageBtns"><button class="avIco sm" id="avFace" title="Gesicht">👤</button><button class="avIco sm" id="avTurn" title="Drehen">⟳</button><button class="avIco sm" id="avShot" title="Foto">📸</button></div>'+
        '<div class="avQPop hidden" id="avQPop"></div>'+
      '</div>'+
      '<div class="avTabs" id="avTabs">'+[['pre','✨','Looks'],['body','🧍','Körper'],['face','🙂','Gesicht'],['hair','💇','Haare'],['top','👕','Oberteil'],['bot','👖','Unten'],['acc','🕶️','Extras'],['pose','🎭','Posen']].map(([k,i,n])=>'<button data-avt="'+k+'"><i>'+i+'</i><span>'+n+'</span></button>').join('')+'</div>'+
      '<div class="avPanel" id="avPanel"></div>'+
      '<div class="avBar"><button id="avRand">🎲 Zufall</button><button id="avReset">↺ Verwerfen</button><button id="avSave" class="gold">💾 Speichern</button></div>'+
    '</div>'; }
  function avSw(arr, key, cur, round){ return '<div class="avSw">'+arr.map(c=>'<button data-avk="'+key+'" data-avv="'+c+'" class="'+(String(cur)===c?'on':'')+'" style="background:'+c+'"></button>').join('')+'</div>'; }
  function avChips(arr, key, cur){ return '<div class="avChips">'+arr.map(a=>'<button data-avk="'+key+'" data-avv="'+a[0]+'" class="'+(String(cur)===a[0]?'on':'')+'">'+(a.length>2?'<i>'+a[1]+'</i>'+a[2]:a[1])+'</button>').join('')+'</div>'; }
  function avSec(t){ return '<div class="avSec">'+t+'</div>'; }
  function avPanel(){ const P=el('avPanel'); if(!P) return; const L=AV.L; let h='';
    document.querySelectorAll('#avTabs [data-avt]').forEach(b=>b.classList.toggle('on', b.dataset.avt===AV.tab));
    if(AV.tab==='pre'){ h=avSec('✨ Komplett-Looks <small>(Körper, Gesicht & Haare bleiben)</small>')+'<div class="avPre">'+AV_PRE.map(p=>'<button data-avpre="'+p.k+'"><i>'+p.i+'</i><b>'+p.n+'</b><small>'+avEsc(p.d)+'</small></button>').join('')+'</div>'; }
    if(AV.tab==='body'){ h=avSec('Figur')+avChips([['f','♀️','Weiblich'],['m','♂️','Männlich']],'sex',L.fem?'f':'m')+avSec('Statur')+avChips(AV_BODY,'body',L.body)+avSec('Hautton')+avSw(AV_SKIN,'skin',L.skin); }
    if(AV.tab==='face'){ h=avSec('Gesichtsform')+avChips(AV_FACE,'face',L.face)+avSec('Augenfarbe')+avSw(AV_EYE,'eye',L.eye||AV_EYE[0])+avSec('Ausdruck')+avChips(AV_EXPR,'expr',L.expr||'none')+avSec('Brille')+avChips([['0','🚫','Keine'],['1','👓','Brille'],['2','🕶️','Sonnenbrille']],'glasses',String(L.glasses||0)); }
    if(AV.tab==='hair'){ h=avSec('Frisur')+avChips(AV_HS,'hs',L.hs)+avSec('Haarfarbe')+avSw(AV_HAIRC,'hair',L.hair); }
    if(AV.tab==='top'){ h=avSec('Oberteil')+avChips(AV_TOPS,'topT',L.topT)+avSec('Farbe')+avSw(AV_COL,'top',L.top)+(L.vest?avSec('Westen-Farbe')+avSw(AV_COL,'top2',L.top2||'#24272e'):''); }
    if(AV.tab==='bot'){ h=(L.topT==='dress'?'<p class="avHint">👗 Zum Kleid gehört keine Hose – wähl oben ein anderes Oberteil, um Hosen & Röcke zu kombinieren.</p>':avSec('Unterteil')+avChips(AV_BOTS,'botT',L.botT)+avSec('Farbe')+avSw(AV_COL,'bot',L.bot))+avSec('Schuhe')+avChips(AV_SHOES,'shoeT',L.shoeT)+(L.shoeT!=='none'?avSw(AV_COL,'shoe',L.shoe):''); }
    if(AV.tab==='acc'){ h=avSec('Accessoires')+'<div class="avAcc">'+AV_ACC.map(([k,i,n,col])=>{ const on=!!L[k]; return '<button data-avacc="'+k+'" class="'+(on?'on':'')+'"><i>'+i+'</i><span>'+n+'</span><u>'+(on?'AN':'AUS')+'</u></button>'; }).join('')+'</div>';
      AV_ACC.filter(a=>a[3] && L[a[0]]).forEach(([k,i,n])=>{ h+=avSec(i+' '+n+' – Farbe')+avSw(AV_COL,k,L[k]); });
      if(L.harness||L.holster) h+=avSec('🪖 Leder-Farbe (Gurt & Holster)')+avSw(['#22170f','#2a1d15','#5a3a26','#8a5a2b','#0f1014','#3a3f2e'],'lea',L.lea||'#2a1d15'); }
    if(AV.tab==='pose'){ h=avSec('Pose & Animation <small>(live am Blender-Rig)</small>')+'<div class="avPoses">'+AV_POSES.map(([k,i,n])=>'<button data-avpose="'+k+'" class="'+(AV.pose===k?'on':'')+'"><i>'+i+'</i><span>'+n+'</span></button>').join('')+'</div>'; }
    P.innerHTML=h;
    P.querySelectorAll('[data-avk]').forEach(b=>b.onclick=()=>{ const k=b.dataset.avk, v=b.dataset.avv; const L=AV.L;
      if(k==='sex'){ L.fem=v==='f'; } else if(k==='glasses'){ L.glasses=+v; } else L[k]=v;
      if(k==='expr' && AV.C){ AV.C.setExpr(v==='none'?null:v); avPanel(); try{ sfxTap(); }catch(e){} return; }
      avRebuild(); avPanel(); try{ sfxTap(); }catch(e){} });
    P.querySelectorAll('[data-avpre]').forEach(b=>b.onclick=()=>{ const p=AV_PRE.find(x=>x.k===b.dataset.avpre); Object.assign(AV.L, p.L); if(p.k==='party' && !AV.L.fem){ AV.L.topT='long'; AV.L.botT='pants'; } if(p.k==='beach' && !AV.L.fem) AV.L.topT='tank';
      avRebuild(); avPanel(); avPose(p.k==='tact'||p.k==='swat'?'hero':p.k==='party'?'dance':p.k==='beach'?'model':p.k==='sport'?'cheer':'wave'); try{ sfxCoin(); }catch(e){} });
    P.querySelectorAll('[data-avacc]').forEach(b=>b.onclick=()=>{ const k=b.dataset.avacc, L=AV.L; const def={cap:'#0f1014', beanie:'#d0102b', chain:'#e6b440', belt:'#2a1d15', glove:'#141414'};
      if(L[k]) L[k]=(k==='harness'||k==='holster'||k==='vest')?false:null; else L[k]=(k==='harness'||k==='holster'||k==='vest')?true:def[k];
      if(k==='cap' && L.cap) L.beanie=null; if(k==='beanie' && L.beanie) L.cap=null;
      avRebuild(); avPanel(); try{ sfxTap(); }catch(e){} });
    P.querySelectorAll('[data-avpose]').forEach(b=>b.onclick=()=>{ avPose(b.dataset.avpose); avPanel(); try{ sfxTap(); }catch(e){} });
    // Kamera: Gesicht/Haare → nah ran (nur beim Tab-Wechsel)
    if(AV.camTab!==AV.tab){ AV.camTab=AV.tab; AV.fz=(AV.tab==='face'||AV.tab==='hair'); avCam(AV.fz); } }
  function avPose(k){ AV.pose=k; if(AV.C){ AV.C.play(k,0.35); AV.C.sleep(k==='sleep'); AV.C.root.position.y=(k==='sit')?0.06:(k==='chill'?0.22:k==='sleep'?0.3:0); } if(!AV.fz) avCam(false); }
  function avCam(near){ const g=DP3&&DP3.T3.gsap; const lying=AV.pose==='chill'||AV.pose==='sleep'; const want=near?{dist:1.35, ty:1.6}:{dist:lying?4.4:5.4, ty:lying?0.5:(AV.pose==='sit'?0.78:0.96)};
    if(g) g.to(AV, Object.assign({duration:0.8, ease:'power2.inOut', overwrite:true}, want)); else Object.assign(AV, want); }
  function avRebuild(){ if(!AV.V || !DP3 || !DP3.charReady()) return; const old=AV.C; const L=AV.L;
    const C=DP3.charMake(L, {anim:AV.pose}); if(!C) return; C.root.rotation.y=AV.yaw; C.root.position.y=(AV.pose==='sit')?0.06:(AV.pose==='chill'?0.22:AV.pose==='sleep'?0.3:0); AV.V.scene.add(C.root); if(L.expr) C.setExpr(L.expr==='none'?null:L.expr); C.play(AV.pose,0); C.sleep(AV.pose==='sleep');
    if(old){ try{ C.mixer.setTime(old.mixer.time); }catch(e){} old.dispose(); }
    AV.C=C; }
  function avScene(){ const THREE=DP3.THREE, V=AV.V, sc=V.scene;
    // Studio-Hintergrund
    const c=DP3.cvs(8,256), g=c.getContext('2d'), gr=g.createLinearGradient(0,0,0,256); gr.addColorStop(0,'#2a6df0'); gr.addColorStop(0.5,'#1546b8'); gr.addColorStop(1,'#08184a'); g.fillStyle=gr; g.fillRect(0,0,8,256);
    const bt=new THREE.CanvasTexture(c); bt.colorSpace=THREE.SRGBColorSpace; sc.background=bt;
    sc.environment=DP3.env(V.renderer); sc.environmentIntensity=0.55;
    const key=new THREE.DirectionalLight(0xfff1e0, 2.0); key.position.set(2.2,4.2,3.2); key.castShadow=true; key.shadow.mapSize.set(1024,1024); key.shadow.camera.near=0.5; key.shadow.camera.far=12; key.shadow.camera.left=-1.6; key.shadow.camera.right=1.6; key.shadow.camera.top=2.4; key.shadow.camera.bottom=-0.6; key.shadow.radius=4; key.shadow.bias=-0.0004; sc.add(key);
    const rim=new THREE.DirectionalLight(0x7aa8ff, 1.6); rim.position.set(-3,2.5,-3.5); sc.add(rim);
    const rim2=new THREE.PointLight(0xff6fae, 6, 6); rim2.position.set(2.4,1.2,-1.6); sc.add(rim2);
    sc.add(new THREE.HemisphereLight(0xcfd8ff, 0x2a1f33, 0.35));
    // Bühne
    const disc=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.32,0.08,64), new THREE.MeshStandardMaterial({color:'#0e1f55', roughness:0.32, metalness:0.45})); disc.position.y=-0.04; disc.receiveShadow=true; sc.add(disc);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1.29,0.012,8,96), new THREE.MeshStandardMaterial({color:'#7fd3ff', emissive:'#7fd3ff', emissiveIntensity:2.2})); ring.rotation.x=Math.PI/2; ring.position.y=0.002; sc.add(ring);
    const fl=new THREE.Mesh(new THREE.CircleGeometry(9,48), new THREE.MeshStandardMaterial({color:'#0a1745', roughness:0.85})); fl.rotation.x=-Math.PI/2; fl.position.y=-0.081; fl.receiveShadow=true; sc.add(fl);
    AV.ring=ring; }
  function avLoop(t){ if(!AV.on) return; AV.raf=requestAnimationFrame(avLoop); const dt=Math.min(0.05, AV.lt?(t-AV.lt)/1000:0.016); AV.lt=t;
    if(document.hidden) return;
    if(AV.spin) AV.yaw+=dt*0.6;
    if(AV.C){ AV.C.root.rotation.y=AV.yaw; AV.C.update(dt); }
    const cam=AV.V.camera; cam.position.set(0, AV.ty+0.1+AV.dist*0.05, AV.dist); cam.lookAt(0, AV.ty+0.08, 0);
    if(AV.ring) AV.ring.material.emissiveIntensity=2.2+0.6*Math.sin(t/500);
    AV.V.render(); }
  function avBindStage(){ const st=el('avStage'), cv=AV.V.canvas; let drag=null, pinch=0; const P=new Map();
    cv.addEventListener('pointerdown', e=>{ cv.setPointerCapture(e.pointerId); P.set(e.pointerId,[e.clientX,e.clientY]); if(P.size===1){ drag={x:e.clientX, t:Date.now()}; AV.spin=false; } else { const v=[...P.values()]; pinch=Math.hypot(v[0][0]-v[1][0], v[0][1]-v[1][1]); drag=null; } });
    cv.addEventListener('pointermove', e=>{ if(!P.has(e.pointerId)) return; P.set(e.pointerId,[e.clientX,e.clientY]);
      if(P.size>=2){ const v=[...P.values()], d=Math.hypot(v[0][0]-v[1][0], v[0][1]-v[1][1]); if(pinch){ AV.dist=Math.max(0.9, Math.min(6, AV.dist*pinch/d)); } pinch=d; return; }
      if(drag){ AV.yaw+=(e.clientX-drag.x)*0.012; drag.x=e.clientX; } });
    const up=e=>{ P.delete(e.pointerId); if(P.size<2) pinch=0; if(!P.size) drag=null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e=>{ e.preventDefault(); AV.dist=Math.max(0.9, Math.min(6, AV.dist*(e.deltaY>0?1.1:0.9))); }, {passive:false});
    cv.addEventListener('dblclick', ()=>{ AV.fz=!AV.fz; avCam(!!AV.fz); }); }
  function avQPop(){ const P=el('avQPop'); P.classList.toggle('hidden'); if(P.classList.contains('hidden')) return;
    P.innerHTML='<b>🎛️ Grafik-Qualität</b>'+DP3.QL.map(k=>'<button data-q="'+k+'" class="'+(DP3.q===k?'on':'')+'">'+DP3.QS[k].n+'<small>'+({low:'ohne Effekte, max. FPS',mid:'Bloom + Schatten',high:'+ SAO-Umgebungsverdeckung',ultra:'+ SSR-Spiegelungen, 2× Auflösung'}[k])+'</small></button>').join('');
    P.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{ DP3.setQ(b.dataset.q); avRebuild(); avQPop(); avQPop(); showToast('🎛️ Grafik: '+DP3.QS[b.dataset.q].n); }); }
  function avMount(host, opt){ opt=opt||{}; AV.opt=opt; AV.host=host; host.innerHTML=avHtml(); if(opt.title) el('avTi').textContent=opt.title; if(opt.sub) el('avSub').textContent=opt.sub; AV.on=true; AV.L=avLoad(opt); AV.L0=JSON.stringify(AV.L); AV.tab=opt.tab||'pre'; AV.camTab=null; AV.fz=false; AV.pose='idle'; AV.yaw=0.35; AV.dist=5.4; AV.ty=0.96; AV.spin=false;
    el('avBack').onclick=()=>{ if(opt.onClose) opt.onClose(); else { avLeave(); try{ goHome(); }catch(e){ try{ openApp('home'); }catch(_){} } } };
    el('avSave').onclick=()=>{ avSave(); AV.L0=JSON.stringify(AV.L); };
    el('avReset').onclick=()=>{ AV.L=JSON.parse(AV.L0); avRebuild(); avPanel(); try{ sfxTap(); }catch(e){} };
    el('avRand').onclick=()=>{ const r=a=>a[Math.floor(Math.random()*a.length)]; const L=AV.L; L.fem=Math.random()<0.5; L.skin=r(AV_SKIN); L.hair=r(AV_HAIRC.slice(0,11)); L.hs=r(AV_HS)[0]; L.eye=r(AV_EYE); L.face=r(AV_FACE)[0]; L.body=r(AV_BODY)[0];
      Object.assign(L, r(AV_PRE).L); L.top=r(AV_COL); L.bot=r(AV_COL); avRebuild(); avPanel(); avPose(r(AV_POSES.slice(0,10))[0]); try{ sfxTap(); }catch(e){} };
    el('avQ').onclick=ev=>{ ev.stopPropagation(); avQPop(); };
    el('avFace').onclick=()=>{ AV.fz=!AV.fz; avCam(!!AV.fz); };
    el('avTurn').onclick=()=>{ AV.spin=!AV.spin; el('avTurn').classList.toggle('on', AV.spin); };
    el('avShot').onclick=()=>{ try{ AV.V.render(); const u=AV.V.canvas.toDataURL('image/png'); const a=document.createElement('a'); a.href=u; a.download='avatar.png'; a.click(); showToast('📸 Avatar-Foto gespeichert'); }catch(e){ showToast('📸 Foto nicht möglich'); } };
    host.querySelectorAll('[data-avt]').forEach(b=>b.onclick=()=>{ AV.tab=b.dataset.avt; avPanel(); try{ sfxTap(); }catch(e){} });
    avPanel();
    if(!DP3 || !DP3.webgl2){ el('avLoad').innerHTML='<span>❌ 3D (WebGL 2) wird von diesem Gerät nicht unterstützt.</span>'; return; }
    AV.V=DP3.view(el('avStage'), {fov:30, near:0.05, far:60, bloomS:0.35, bloomT:1.25, aoI:0.01, aoScale:3, cls:'dp3cv avCv', keep:true});
    avScene(); avBindStage();
    DP3.charLoad().then(()=>{ if(!AV.on) return; const ld=el('avLoad'); if(ld) ld.classList.add('done'); avRebuild(); avPose('wave'); setTimeout(()=>{ if(AV.on && AV.pose==='wave') { avPose('idle'); avPanel(); } }, 2600); }).catch(e=>{ const ld=el('avLoad'); if(ld) ld.innerHTML='<span>❌ Modell konnte nicht geladen werden</span>'; });
    cancelAnimationFrame(AV.raf); AV.lt=0; AV.raf=requestAnimationFrame(avLoop); }
  function avLeave(){ AV.on=false; cancelAnimationFrame(AV.raf); try{ if(AV.C) AV.C.dispose(); }catch(e){} AV.C=null; try{ if(AV.V) AV.V.dispose(); }catch(e){} AV.V=null; if(AV.host) AV.host.innerHTML=''; AV.host=null; }
  function avOpen(){ const r=el('avRoot'); if(!r) return; skMount(r); }
  // Im Haus: Studio als Overlay öffnen
  function avOverlay(onDone){ const ov=document.createElement('div'); ov.className='avOverlay'; (el('phone')||document.body).appendChild(ov);
    avMount(ov, {tab:'top', onClose:()=>{ avLeave(); ov.remove(); if(onDone) onDone(); }}); }
