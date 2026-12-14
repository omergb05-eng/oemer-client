  // =====================================================================================
  // ============ DP3 – Three.js-Kern: Qualität, Post-Processing, PBR-Texturen, Figuren ============
  // =====================================================================================
  // Alle Bibliotheken (Three.js r186, GLTFLoader + Meshopt, EffectComposer, SAO/GTAO, SSR, Bloom, TransformControls, GSAP, simplex-noise)
  // sind lokal eingebettet (window.T3) → läuft offline. Die Figur ist ein in Blender gebautes, geriggtes GLB (DP3_CHAR_GLB).
  const DP3=(function(){
    const T3=window.T3; if(!T3 || !T3.THREE) return null;
    const THREE=T3.THREE;
    const D={THREE, T3, views:new Set()};
    try{ T3.gsap.ticker.lagSmoothing(0); }catch(e){}
    // ---------- Qualitätsstufen ----------
    const QS={
      low:  {n:'Sparsam', dpr:1,    shadow:0,    post:false, bloom:false, ao:false, ssr:false, aa:true,  phys:false},
      mid:  {n:'Mittel',  dpr:1.25, shadow:1024, post:true,  bloom:true,  ao:false, ssr:false, aa:false, phys:true},
      high: {n:'Hoch',    dpr:1.5,  shadow:2048, post:true,  bloom:true,  ao:true,  ssr:false, aa:false, phys:true},
      ultra:{n:'Ultra',   dpr:2,    shadow:2048, post:true,  bloom:true,  ao:true,  ssr:true,  aa:false, phys:true}
    };
    D.QS=QS; D.QL=['low','mid','high','ultra'];
    function qAuto(){
      let s=2; try{
        const mem=navigator.deviceMemory||4, cores=navigator.hardwareConcurrency||4;
        if(mem<=2 || cores<=2) s=0; else if(mem<=4 || cores<=4) s=1;
        const c=document.createElement('canvas'), g=c.getContext('webgl2'); if(!g) s=0; else {
          const ext=g.getExtension('WEBGL_debug_renderer_info'); const r=ext?String(g.getParameter(ext.UNMASKED_RENDERER_WEBGL)):'';
          if(/swiftshader|llvmpipe|software/i.test(r)) s=0; else if(/Apple GPU|Apple M|RTX|Radeon RX|GeForce GTX|Arc/i.test(r)) s=Math.max(s,2);
          const lc=g.getExtension('WEBGL_lose_context'); if(lc) lc.loseContext(); }
      }catch(e){ s=1; }
      return D.QL[s]; }
    D.q=(()=>{ try{ const v=localStorage.getItem('dp3q'); if(QS[v]) return v; }catch(e){} return qAuto(); })();
    D.setQ=v=>{ if(!QS[v]) return; D.q=v; try{ localStorage.setItem('dp3q',v); }catch(e){} D.views.forEach(V=>{ try{ V.applyQ(); }catch(e){} }); };
    D.Q=()=>QS[D.q];
    D.webgl2=(()=>{ try{ return !!document.createElement('canvas').getContext('webgl2'); }catch(e){ return false; } })();

    // ---------- Ansicht (Renderer + Composer) ----------
    D.view=function(host, opt){ opt=opt||{};
      const V={host, opt, scene:opt.scene||new THREE.Scene(), camera:opt.camera||new THREE.PerspectiveCamera(opt.fov||45,1,opt.near||0.1,opt.far||400), w:1, h:1};
      const r=new THREE.WebGLRenderer({antialias:true, alpha:!!opt.alpha, powerPreference:'high-performance', preserveDrawingBuffer:!!opt.keep});
      r.outputColorSpace=THREE.SRGBColorSpace; r.toneMapping=THREE.ACESFilmicToneMapping; r.toneMappingExposure=opt.exposure||1.0;
      r.shadowMap.type=THREE.PCFShadowMap;
      V.renderer=r; V.canvas=r.domElement; V.canvas.className=opt.cls||'dp3cv'; host.appendChild(V.canvas);
      V.selects=[];
      V.build=function(){ const q=D.Q(); V.qk=D.q;
        r.setPixelRatio(Math.min(window.devicePixelRatio||1, q.dpr*(opt.dprMul||1)));
        r.shadowMap.enabled=q.shadow>0 && opt.shadows!==false;
        if(V.composer){ try{ V.composer.dispose(); }catch(e){} V.composer=null; }
        V.passes={};
        if(q.post && opt.post!==false){
          const rt=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType, samples:D.webgl2?4:0});
          const C=new T3.EffectComposer(r, rt); V.composer=C;
          C.addPass(V.passes.render=new T3.RenderPass(V.scene, V.camera));
          if(q.ao && opt.ao!==false){ try{ const p=new T3.SAOPass(V.scene, V.camera); Object.assign(p.params,{saoIntensity:opt.aoI||0.012, saoScale:opt.aoScale||6, saoKernelRadius:opt.aoR||24, saoBias:0.6, saoBlur:true, saoBlurRadius:6, saoMinResolution:0}); C.addPass(V.passes.ao=p); }catch(e){} }
          if(q.ssr && opt.ssr){ try{ const p=new T3.SSRPass({renderer:r, scene:V.scene, camera:V.camera, width:2, height:2, selects:V.selects, groundReflector:null}); p.thickness=0.02; p.infiniteThick=false; p.maxDistance=opt.ssrDist||6; p.opacity=0.45; p.blur=true; C.addPass(V.passes.ssr=p); }catch(e){} }
          if(q.bloom && opt.bloom!==false){ C.addPass(V.passes.bloom=new T3.UnrealBloomPass(new THREE.Vector2(256,256), opt.bloomS||0.28, opt.bloomR||0.45, opt.bloomT||1.6)); }
          C.addPass(V.passes.out=new T3.OutputPass());
          if(!D.webgl2){ try{ C.addPass(V.passes.fxaa=new T3.FXAAPass()); }catch(e){} }
        }
        V.resize(true); };
      V.applyQ=()=>{ if(V.qk!==D.q) V.build(); };
      V.resize=function(force){ const b=host.getBoundingClientRect(); const w=Math.max(40,Math.round(opt.w||b.width)), h=Math.max(40,Math.round(opt.h||b.height));
        if(!force && w===V.w && h===V.h) return; V.w=w; V.h=h; r.setSize(w,h,true);
        if(V.camera.isPerspectiveCamera){ V.camera.aspect=w/h; V.camera.updateProjectionMatrix(); }
        if(V.composer){ V.composer.setPixelRatio(r.getPixelRatio()); V.composer.setSize(w,h); } };
      V.render=function(){ V.resize(false); if(V.composer) V.composer.render(); else r.render(V.scene, V.camera); };
      V.bloom=(s,t)=>{ const b=V.passes&&V.passes.bloom; if(b){ if(s!=null) b.strength=s; if(t!=null) b.threshold=t; } };
      V.dispose=function(){ D.views.delete(V); try{ if(V.composer) V.composer.dispose(); }catch(e){} try{ V.scene.traverse(o=>{ if(o.isMesh && o.userData.own){ o.geometry&&o.geometry.dispose(); } }); }catch(e){} try{ r.dispose(); r.forceContextLoss(); }catch(e){} V.canvas.remove(); };
      V.build(); D.views.add(V);
      return V; };

    // ---------- Umgebung ----------
    let envTex=null;
    D.env=function(r){ if(envTex) return envTex; const pm=new THREE.PMREMGenerator(r); envTex=pm.fromScene(new T3.RoomEnvironment(), 0.04).texture; pm.dispose(); return envTex; };

    // ---------- prozedurale PBR-Texturen (Canvas, kachelbar) ----------
    function rng(seed){ let s=seed>>>0; return ()=>{ s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
    D.rng=rng;
    function vnoise(P, seed){ const R=rng(seed), g=new Float32Array(P*P); for(let i=0;i<P*P;i++) g[i]=R();
      return (x,y)=>{ const xi=Math.floor(x), yi=Math.floor(y), fx=x-xi, fy=y-yi, sx=fx*fx*(3-2*fx), sy=fy*fy*(3-2*fy);
        const a=g[((yi%P+P)%P)*P+((xi%P+P)%P)], b=g[((yi%P+P)%P)*P+(((xi+1)%P+P)%P)], c=g[(((yi+1)%P+P)%P)*P+((xi%P+P)%P)], d=g[(((yi+1)%P+P)%P)*P+(((xi+1)%P+P)%P)];
        return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy; }; }
    function fbm(n, x, y, oct, P){ let s=0, a=0.5, f=1, t=0; for(let i=0;i<oct;i++){ s+=n(x*f,y*f)*a; t+=a; a*=0.5; f*=2; } return s/t; }
    D.vnoise=vnoise; D.fbm=fbm;
    function cvs(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
    D.cvs=cvs;
    function nrmCanvas(H, w, h, k){ const c=cvs(w,h), g=c.getContext('2d'), im=g.createImageData(w,h), d=im.data;
      for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const dx=(H[y*w+(x+1)%w]-H[y*w+(x-1+w)%w])*k, dy=(H[((y+1)%h)*w+x]-H[((y-1+h)%h)*w+x])*k; const l=Math.hypot(dx,dy,1), i=(y*w+x)*4;
        d[i]=(-dx/l*0.5+0.5)*255; d[i+1]=(dy/l*0.5+0.5)*255; d[i+2]=(1/l*0.5+0.5)*255; d[i+3]=255; }
      g.putImageData(im,0,0); return c; }
    D.nrmCanvas=nrmCanvas;
    const TX={};
    function ctex(c, srgb, rep){ const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; if(srgb) t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; if(rep) t.repeat.set(rep,rep); t.needsUpdate=true; return t; }
    D.ctex=ctex;
    D.trep=(t,rx,ry)=>{ const c=t.clone(); c.repeat.set(rx,ry==null?rx:ry); c.needsUpdate=true; return c; };
    // Höhenfeld-Generatoren → Normal-Map (+ optional Rauheit)
    const HF={
      knit:(x,y,S)=>{ const c=S/24, u=x/c, v=y/c, row=Math.floor(v); const fx=(u+(row%2)*0.5)%1, fy=v%1; return 0.55*Math.pow(Math.sin(Math.PI*fx),0.6)*Math.pow(Math.sin(Math.PI*fy),0.8); },
      twill:(x,y,S)=>{ const c=S/40; return 0.5+0.5*Math.sin(2*Math.PI*(x+y*0.6)/c); },
      strands:(x,y,S,n)=>{ return fbm(n, x/S*48, y/S*3, 3)*0.9+0.1*Math.sin(x/S*Math.PI*180); },
      leather:(x,y,S,n)=>{ const v=fbm(n, x/S*24, y/S*24, 3); return Math.pow(Math.abs(v-0.5)*2,0.5); },
      skin:(x,y,S,n)=>fbm(n, x/S*40, y/S*40, 3)*0.5+fbm(n, x/S*8, y/S*8, 2)*0.5,
      plaster:(x,y,S,n)=>fbm(n, x/S*12, y/S*12, 4),
      bumpy:(x,y,S,n)=>fbm(n, x/S*6, y/S*6, 4),
      water:(x,y,S,n)=>fbm(n, x/S*6, y/S*6, 5),
      metal:(x,y,S,n)=>fbm(n, x/S*64, y/S*2, 2)*0.3,
      stone:(x,y,S,n)=>{ const v=fbm(n, x/S*8, y/S*8, 5); return v*v; }
    };
    D.tex=function(kind, size, k){ size=size||256; const key=kind+size; if(TX[key]) return TX[key];
      const n=vnoise(64, kind.length*977+size), H=new Float32Array(size*size), f=HF[kind];
      for(let y=0;y<size;y++) for(let x=0;x<size;x++) H[y*size+x]=f(x,y,size,(a,b)=>n(a,b));
      const t=ctex(nrmCanvas(H,size,size,k||(kind==='water'?6:kind==='knit'?3.2:2.2)), false);
      return (TX[key]=t); };

    // ---------- Base64 → ArrayBuffer ----------
    D.b64=function(s){ const bin=atob(s), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); return u.buffer; };

    // GLTFLoader mit Meshopt + DRACO (Decoder eingebettet → auch Draco-komprimierte Blender-Exporte laden offline)
    D.loader=function(){ const L=new T3.GLTFLoader(); L.setMeshoptDecoder(T3.MeshoptDecoder);
      try{ if(T3.DRACOLoader && typeof DP3_DRACO_WASM!=='undefined'){ if(!D._draco){ const dl=new T3.DRACOLoader(); dl.setDecoderPath({js:'dp3-draco.js', wasm:'dp3-draco.wasm'}); dl._loadLibrary=(url,type)=>Promise.resolve(type==='arraybuffer'?D.b64(DP3_DRACO_WASM):atob(DP3_DRACO_JS)); D._draco=dl; } L.setDRACOLoader(D._draco); } }catch(e){}
      return L; };
    // =================== Figuren (Blender-GLB: Rig, Shape Keys, Outfits, Animationen) ===================
    let CH=null, CHP=null;
    D.charLoad=function(){ if(CH) return Promise.resolve(CH); if(CHP) return CHP;
      CHP=new Promise((res,rej)=>{ try{
        if(typeof DP3_CHAR_GLB==='undefined'){ rej(new Error('kein Modell')); return; }
        const L=D.loader();
        L.parse(D.b64(DP3_CHAR_GLB), '', g=>{ prep(g); CH=g; res(g); }, e=>rej(e));
      }catch(e){ rej(e); } });
      return CHP; };
    D.charReady=()=>!!CH;
    // ---------- Realistische Einzelfigur (Madison Beer): MakeHuman-CC0-Basis, eigene Texturen, Haar-Karten, Outfit ----------
    let MAD=null, MADP=null;
    D.madLoad=function(){ if(MAD) return Promise.resolve(MAD); if(MADP) return MADP;
      MADP=new Promise((res,rej)=>{ try{
        if(typeof DP3_MAD_GLB==='undefined'){ rej(new Error('kein Modell')); return; }
        D.loader().parse(D.b64(DP3_MAD_GLB), '', g=>{ g.clips={}; g.animations.forEach(a=>g.clips[a.name]=a);
          g.scene.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; o.frustumCulled=false; } }); MAD=g; res(g); }, e=>rej(e));
      }catch(e){ rej(e); } });
      return MADP; };
    D.madReady=()=>!!MAD;
    function madMat(m0){ const q=D.Q(), nm=m0.name||'';
      let m;
      if(q.phys){ m=new THREE.MeshPhysicalMaterial(); THREE.MeshStandardMaterial.prototype.copy.call(m, m0); m.name=nm; }
      else m=m0.clone();
      const rep=(kind,r,ns)=>{ m.normalMap=D.trep(D.tex(kind,256),r); m.normalScale=new THREE.Vector2(ns,ns); };
      switch(nm){
        case 'MadSkin': m.normalScale=new THREE.Vector2(0.55,0.55); m.envMapIntensity=0.75; if(m.sheen!==undefined){ m.sheen=0.32; m.sheenRoughness=0.55; m.sheenColor=new THREE.Color('#ffb8a6'); } break;
        case 'MadHair': m.alphaTest=0.36; m.alphaToCoverage=true; m.transparent=false; m.side=THREE.DoubleSide; m.roughness=0.46; m.envMapIntensity=0.6;
          if(m.sheen!==undefined){ m.sheen=0.55; m.sheenRoughness=0.32; m.sheenColor=new THREE.Color('#7a5640'); } break;
        case 'MadCornea': m.transparent=true; m.opacity=0.06; m.depthWrite=false; m.roughness=0.04; m.metalness=0; m.envMapIntensity=0.5; break;
        case 'MadEye': m.roughness=0.42; m.envMapIntensity=0.3; break;
        case 'MadLash': m.side=THREE.DoubleSide; m.roughness=0.6; break;
        case 'MadShirt': rep('knit',60,0.45); m.roughness=0.9; if(m.sheen!==undefined){ m.sheen=0.55; m.sheenRoughness=0.7; m.sheenColor=new THREE.Color('#3a4a78'); } m.side=THREE.DoubleSide; break;
        case 'MadShorts': rep('twill',45,0.5); m.roughness=0.86; if(m.sheen!==undefined){ m.sheen=0.3; m.sheenRoughness=0.7; m.sheenColor=new THREE.Color('#ffffff'); } m.side=THREE.DoubleSide; break;
        case 'MadSock': case 'MadGlove': rep('knit',110,0.7); m.roughness=0.95; if(m.sheen!==undefined){ m.sheen=0.6; m.sheenRoughness=0.8; m.sheenColor=new THREE.Color('#c8c8cc'); } m.side=THREE.DoubleSide; break;
        case 'MadBoot': case 'MadLeather': case 'MadLeather2': rep('leather',5,0.6); m.roughness=0.5; if(m.clearcoat!==undefined){ m.clearcoat=0.18; m.clearcoatRoughness=0.4; } break;
        case 'MadMetal': m.metalness=1; m.roughness=0.28; break;
      }
      return m; }
    D.realMake=function(look, opt){ opt=opt||{}; if(!MAD) return null; const L=Object.assign({}, look); const ex=L.expr; delete L.expr;
      const root=T3.SkeletonUtils.clone(MAD.scene); root.name='dpReal';
      const meshes=[], mats=new Map();
      root.traverse(o=>{ if(!o.isMesh) return; meshes.push(o); const nm=(o.material&&o.material.name)||''; let m=mats.get(nm); if(!m){ m=madMat(o.material); mats.set(nm,m); } o.material=m;
        o.castShadow=opt.shadow!==false && nm!=='MadCornea' && nm!=='MadLash'; o.receiveShadow=true; o.frustumCulled=false; });
      const C={root, look:L, meshes, mats, mixer:new THREE.AnimationMixer(root), acts:{}, cur:null, morph:{}, t:Math.random()*4, blinkT:1+Math.random()*3, blinkK:0, expr:{}, base:{squint:0.22}, real:true};
      charApi(C, MAD.clips, L, opt); if(ex) C.setExpr(ex, ex==='smile'?0.45:0.7); return C; };
    function prep(g){
      g.clips={}; g.animations.forEach(a=>g.clips[a.name]=a);
      g.scene.traverse(o=>{ if(!o.isMesh) return; const nm=(o.material&&o.material.name)||'';
        const at=nm.indexOf('@'); o.userData.role=at>0?nm.slice(0,at):nm; o.userData.owner=at>0?nm.slice(at+1):(o.name||'');
        o.castShadow=true; o.receiveShadow=true; o.frustumCulled=false; });
    }
    // Rollen-Material-Setup (Normal-Maps, Rauheit)
    const ROLE_N={Top:'knit', Top2:'knit', Bottom:'twill', Cloth:'knit', Hair:'strands', Brow:'strands', Leather:'leather', Skin:'skin', Shoe:'leather', Cap:'knit', Armor:'metal', Stone:'stone'};
    const ROLE_NS={Top:0.55, Top2:0.5, Bottom:0.6, Cloth:0.5, Hair:0.9, Brow:0.4, Leather:0.6, Skin:0.18, Shoe:0.4, Cap:0.5, Armor:0.35, Stone:1};
    function shade(hex,k){ const c=new THREE.Color(hex); c.multiplyScalar(k); return c; }
    D.shade=shade;
    function mixC(a,b,k){ return new THREE.Color(a).lerp(new THREE.Color(b),k); }
    // altes Look-Format → neues (Rückwärtskompatibel)
    D.norm=function(L0){ const L=Object.assign({skin:'#f1c7a5', hair:'#3b2a1a', hs:'short', top:'#2bd36b', bot:'#24324f', shoe:'#222222', fem:false}, L0||{});
      if(!L.topT) L.topT=L.sleeve==='long'?'long':L.sleeve==='none'?'tank':'tee';
      if(!L.botT) L.botT=L.bt==='skirt'?'skirt':L.bt==='shorts'?'shorts':'pants';
      if(!L.shoeT) L.shoeT=L.harness?'boot':'sneaker';
      if(L.hs==='cap'){ L.cap=L.cap||L.top; L.hs='short'; }
      if(!L.body) L.body='normal'; if(!L.face) L.face=L.fem?'oval':'oval';
      if(L.harness && L.holster==null) L.holster=false;
      return L; };
    const COVER={tee:['torso'], long:['torso','uarm','farm'], tact:['torso','uarm','farm'], hoodie:['torso','uarm','farm'], crop:[], tank:[], dress:[], robe:['torso','uarm','farm','thigh','shin'], pants:['thigh','shin'], cargo:['thigh','shin'], shorts:[], skirt:[], swim:[]};
    D.charParts=function(L){ const P=new Set(['Head','Eyes','Lids','Brows','Mouth','Hand_L','Hand_R']);
      if(L.unit==='skel'){ return new Set(['P_skel'].concat(L.props||[])); }
      if(L.fem || L.lashes) P.add('Lashes');
      const hide=new Set();
      if(L.hs && L.hs!=='bald') P.add('Hair_'+L.hs);
      if(L.topT && L.topT!=='none'){ P.add('Garm_'+L.topT); (COVER[L.topT]||[]).forEach(r=>hide.add(r)); }
      if(L.topT!=='dress' && L.topT!=='robe' && L.botT && L.botT!=='none'){ P.add('Garm_'+L.botT); (COVER[L.botT]||[]).forEach(r=>hide.add(r)); }
      if(L.shoeT && L.shoeT!=='none'){ P.add('Shoe_'+L.shoeT); hide.add('foot'); }
      if(L.vest) P.add('Garm_vest'); if(L.armor) P.add('Garm_armor'); if(L.apron) P.add('Garm_apron'); if(L.cape) P.add('Garm_cape');
      if(L.harness) P.add('Acc_harness'); if(L.holster) P.add('Acc_holster'); if(L.belt) P.add('Acc_belt'); if(L.chain) P.add('Acc_chain');
      if(L.glove){ P.add('Acc_glove_L'); P.add('Acc_glove_R'); }
      if(L.cap) P.add('Acc_cap'); else if(L.beanie) P.add('Acc_beanie');
      if(L.glasses===1) P.add('Acc_glasses'); else if(L.glasses===2) P.add('Acc_shades');
      (L.props||[]).forEach(x=>P.add(x));
      ['torso','neck','uarm','farm','thigh','shin','foot'].forEach(r=>{ if(!hide.has(r)) P.add('Body_'+r); });
      if(L.noHead){ ['Head','Eyes','Lids','Lashes','Brows','Mouth'].forEach(x=>P.delete(x)); [...P].forEach(x=>{ if(x.startsWith('Hair_')) P.delete(x); }); }
      return P; };
    function roleColor(role, L){
      switch(role){
        case 'Skin': return L.skin; case 'Hair': return L.hair; case 'Brow': return shade(L.hair,0.8);
        case 'Lash': return '#140d0b'; case 'Iris': return L.eye||'#5a3a22'; case 'Pupil': return '#050505'; case 'EyeWhite': return '#f4f2ee';
        case 'Lips': return L.lips||mixC(L.skin,'#c24a5a',L.fem?0.5:0.28); case 'MouthIn': return '#5a1a1e'; case 'Teeth': return '#f3efe6';
        case 'Top': return L.top; case 'Top2': return L.top2||'#24272e'; case 'Bottom': return L.bot; case 'Shoe': return L.shoe;
        case 'Sole': return L.sole||(L.shoeT==='boot'?'#1d1d1f':'#f1f1ef'); case 'Leather': return L.lea||'#2a1d15'; case 'Cap': return L.cap||L.beanie||'#333';
        case 'Glass': return L.glasses===2?'#0b0d12':'#cfe6ff'; case 'Armor': return L.armorC||'#9aa3ad'; case 'Trim': return L.trim||'#d4a017'; case 'Cloth': return L.cloth||L.top;
        case 'Metal': return '#b9bfc6'; case 'Gold': return '#e6b440'; case 'Wood': return '#7a4b25'; case 'Meat': return '#9a4a20'; case 'Bone': return '#efe8d6';
        case 'Stone': return L.stone||'#8a857c'; case 'Onion': return '#d89ad6'; case 'Glow': return L.glow||'#7fd3ff';
      } return null; }
    function makeMat(m0, role, L){ const q=D.Q();
      let m;
      if(!q.phys && m0.isMeshPhysicalMaterial){ m=new THREE.MeshStandardMaterial(); m.name=m0.name; m.roughness=m0.roughness; m.metalness=m0.metalness; m.normalMap=m0.normalMap; }
      else m=m0.clone();
      const c=roleColor(role, L); if(c) m.color.set(c);
      const nk=ROLE_N[role]; if(nk){ m.normalMap=D.tex(nk, nk==='strands'?256:256); m.normalScale=new THREE.Vector2(ROLE_NS[role]||0.5, ROLE_NS[role]||0.5); }
      if(role==='Glass'){ m.transparent=true; m.opacity=L.glasses===2?0.88:0.22; m.roughness=0.05; m.metalness=0.2; }
      if(role==='Glow'){ m.emissive=new THREE.Color(c||'#7fd3ff'); m.emissiveIntensity=1.6; }
      if(role==='Skin'){ m.roughness=0.5; if(m.sheen!==undefined){ m.sheen=0.25; m.sheenColor=new THREE.Color('#ffd0c0'); } }
      if(role==='Hair'){ m.roughness=0.42; if(m.sheen!==undefined){ m.sheen=0.5; m.sheenRoughness=0.35; m.sheenColor=shade(L.hair,1.6); } }
      if(role==='Top'||role==='Bottom'||role==='Cloth'||role==='Top2'){ if(m.sheen!==undefined){ m.sheen=0.6; m.sheenRoughness=0.7; m.sheenColor=shade(c||'#888',1.3); } }
      if(L.unit==='golem' && role==='Skin'){ m.color.set(L.stone||'#8a857c'); m.normalMap=D.tex('stone',256); m.normalScale=new THREE.Vector2(1.2,1.2); m.roughness=0.95; }
      return m; }
    const BODYKEYS=['fem','muscle','heavy'], FACEKEYS=['round','long','square','slim','femface'];
    D.EXPR=['blink','squint','happy','smile','open','o','sad','angry','surprised'];
    // Figur erzeugen
    D.charMake=function(look, opt){ opt=opt||{};
      if(look && look.ext){ const E=EXT[look.ext]; if(E && E.st==='ok'){ const C=D.extMake(look, opt); if(C) return C; } else if(E && E.st===null) D.extLoad(look.ext); }
      if(look && look.real && MAD) return D.realMake(look, opt); if(!CH) return null; const L=D.norm(look);
      const root=T3.SkeletonUtils.clone(CH.scene); root.name='dpChar';
      const want=D.charParts(L), drop=[], mats=new Map(), meshes=[];
      root.traverse(o=>{ if(!o.isMesh) return; if(!want.has(o.userData.owner)) { drop.push(o); return; } meshes.push(o); });
      drop.forEach(o=>o.parent && o.parent.remove(o));
      meshes.forEach(o=>{ const role=o.userData.role; const key=role+'|'+(o.material&&o.material.name);
        let m=mats.get(role); if(!m){ m=makeMat(o.material, role, L); mats.set(role,m); } o.material=m;
        o.castShadow=opt.shadow!==false; o.receiveShadow=true; });
      const C={root, look:L, meshes, mats, mixer:new THREE.AnimationMixer(root), acts:{}, cur:null, morph:{}, t:Math.random()*4, blinkT:1+Math.random()*3, blinkK:0, expr:{}};
      C.head=root.getObjectByName('Head'); C.handR=root.getObjectByName('Hand_R'); C.hips=root.getObjectByName('Hips');
      // Körper- und Gesichtsform
      const face=L.face||'oval';
      C.base={fem:L.fem?1:0, muscle:L.body==='muscle'?1:L.body==='athletic'?0.5:0, heavy:L.body==='heavy'?1:L.body==='curvy'?0.45:0,
        round:face==='round'?1:0, long:face==='long'?1:0, square:face==='square'?1:0, slim:face==='slim'?1:0, femface:L.fem?1:0};
      if(L.unit==='giant'){ C.base.heavy=1; C.base.muscle=1; }
      if(L.unit==='golem'){ C.base.heavy=0.8; C.base.muscle=1; }
      return charApi(C, CH.clips, L, opt); };
    function charApi(C, clips, L, opt){ const root=C.root, meshes=C.meshes, mats=C.mats;
      C.head=root.getObjectByName('Head'); C.handR=root.getObjectByName('Hand_R'); C.hips=root.getObjectByName('Hips');
      C.setMorph=(name,v)=>{ C.morph[name]=v; };
      C.applyMorph=()=>{ const all=Object.assign({}, C.base, C.expr, C.morph);
        meshes.forEach(o=>{ const d=o.morphTargetDictionary; if(!d) return; const inf=o.morphTargetInfluences; for(const k in d){ inf[d[k]]=all[k]||0; } }); };
      C.setExpr=(name,v)=>{ C.expr={}; if(name && name!=='none') C.expr[name]=v==null?1:v; if(name==='happy'){ C.expr.smile=1; C.expr.squint=0; C.expr.happy=0.35; } if(name==='surprised'){ C.expr.o=0.6; } if(name==='angry'){ C.expr.squint=0.4; C.expr.sad=0.3; } C.applyMorph(); };
      if(L.expr) C.setExpr(L.expr); else C.applyMorph();
      C.play=(name, fade, once)=>{ const clip=clips[name]||clips.idle; if(!clip) return; let a=C.acts[clip.name]; if(!a){ a=C.acts[clip.name]=C.mixer.clipAction(clip); }
        if(C.cur===a && !once) return; if(once){ a.reset(); a.setLoop(THREE.LoopOnce,1); a.clampWhenFinished=true; } else a.setLoop(THREE.LoopRepeat, Infinity);
        a.enabled=true; a.setEffectiveTimeScale(1); a.setEffectiveWeight(1);
        if(C.cur && C.cur!==a){ a.reset(); a.play(); C.cur.crossFadeTo(a, fade==null?0.25:fade, false); } else a.play();
        C.cur=a; C.curName=clip.name; };
      C.speed=s=>{ if(C.cur) C.cur.timeScale=s; };
      C.update=(dt)=>{ C.mixer.update(dt); C.t+=dt;
        // Blinzeln
        if(!C.noBlink){ C.blinkT-=dt; if(C.blinkT<=0){ C.blinkK+=dt/0.07; const k=C.blinkK<1?C.blinkK:Math.max(0,2-C.blinkK); C.morph.blink=k; if(C.blinkK>=2){ C.blinkK=0; C.blinkT=2+Math.random()*4; C.morph.blink=0; } C.applyMorph(); } } };
      C.sleep=on=>{ C.noBlink=!!on; C.morph.blink=on?1:0; C.applyMorph(); };
      C.headPos=(v)=>{ v=v||new THREE.Vector3(); if(C.head) C.head.getWorldPosition(v); else root.getWorldPosition(v); return v; };
      C.dispose=()=>{ try{ C.mixer.stopAllAction(); }catch(e){} mats.forEach(m=>m.dispose()); if(root.parent) root.parent.remove(root); };
      C.play(opt.anim||'idle',0);
      return C; }

    // =================== Eigene Skins: externe .glb-Dateien (beliebiges humanoides Rig) ===================
    // Lädt eine Figur vom eigenen Server (z. B. ./models/skins/character_01.glb), richtet sie automatisch aus
    // (Hochachse, Blickrichtung, Größe, Boden) und überträgt alle Spiel-Animationen per Retargeting auf ihr Skelett.
    // Erkannte Namensschemata: Mixamo, Unreal (Mannequin), Blender/Rigify, VRM, MakeHuman, Daz, 3ds-Max-Biped, CC.
    const EXT={}; D.EXT=EXT;
    D.extReg=function(id, url){ const E=EXT[id]; if(E && E.url===url) return; EXT[id]={url, st:null}; };
    D.extState=id=>EXT[id]?EXT[id].st:null;
    D.extReady=id=>!!(EXT[id] && EXT[id].st==='ok');
    D.extInfo=id=>EXT[id]?EXT[id].info:null;
    // Modelle werden nach dem ersten Download im Gerätespeicher (Cache Storage) gehalten → beim nächsten Start sofort da.
    // Im Hintergrund wird kurz geprüft, ob die Datei auf dem Server geändert wurde (dann gilt ab dem nächsten Laden die neue).
    const GLB_C='dp-models-v1';
    const extAbs=u=>{ try{ return new URL(u, location.href).href; }catch(e){ return u; } };
    const extCacheOk=()=>{ try{ return !!window.caches && /^https?:$/.test(location.protocol); }catch(e){ return false; } };
    function extChanged(n, o){ const g=(r,k)=>(r.headers.get(k)||'').replace(/^W\//,'');
      for(const k of ['etag','last-modified','content-length']){ const x=g(n,k), y=g(o,k); if(x && y) return x!==y; } return false; }
    async function extNet(abs){ const r=await fetch(abs, {cache:'no-cache'}); if(!r.ok){ const e=new Error('HTTP '+r.status); e.http=r.status; throw e; } return r; }
    async function extFetch(url, warmOnly){ const abs=extAbs(url);
      if(!extCacheOk()){ if(warmOnly) return null; const r=await extNet(abs); return r.arrayBuffer(); }
      let c=null; try{ c=await caches.open(GLB_C); }catch(e){}
      const hit=c ? await c.match(abs).catch(()=>null) : null;
      if(hit){ // Hintergrund-Prüfung (dank ETag meist nur ein paar Byte)
        if(!EXTCHK[abs]){ EXTCHK[abs]=1; fetch(abs, {method:'HEAD', cache:'no-store'}).then(h=>{ if(h.status===404){ c.delete(abs).catch(()=>{}); return; } if(!h.ok) return; if(extChanged(h, hit)) extNet(abs).then(r=>c.put(abs, r)).catch(()=>{}); }).catch(()=>{}); }
        return warmOnly ? null : hit.arrayBuffer(); }
      const r=await extNet(abs); if(c){ try{ await c.put(abs, r.clone()); }catch(e){} } return warmOnly ? null : r.arrayBuffer(); }
    const EXTCHK={};
    D.extForget=function(id){ const E=EXT[id]; if(!E) return; const abs=extAbs(E.url); EXT[id]={url:E.url, st:null}; delete EXTCHK[abs];
      if(extCacheOk()) return caches.open(GLB_C).then(c=>c.delete(abs)).catch(()=>{}); return Promise.resolve(); };
    // Nur herunterladen & speichern (ohne Aufbereiten) – für Skins, die man gerade nicht braucht
    D.extWarm=function(id){ const E=EXT[id]; if(!E || E.warm) return; E.warm=1; extFetch(E.url, true).catch(()=>{}); };
    D.extLoad=function(id){ const E=EXT[id]; if(!E) return Promise.reject(new Error('unbekannter Skin')); if(E.P) return E.P;
      E.st='load';
      const base=E.url.replace(/[^/]*$/,'');
      // Grundfigur & Modelldatei parallel laden (früher nacheinander)
      E.P=Promise.all([D.charLoad(), extFetch(E.url).catch(e=>{ throw Object.assign(new Error('nf'), {nf:1, src:e}); })]).then(([_, buf])=>new Promise((res,rej)=>{
        D.loader().parse(buf, base, g=>{ try{ E.info=extPrep(g); E.g=g; E.st='ok'; res(E); }
          catch(e){ console.warn('Skin '+id, e); E.st='err'; E.err='Modell konnte nicht vorbereitet werden'; rej(e); } },
          e=>{ console.warn('Skin '+id, e); E.st='err'; E.err='Datei ist kein gültiges .glb'; rej(e); }); }))
        .catch(e=>{ if(E.st!=='err'){ E.st='err'; E.err=(e&&e.nf)?'Datei nicht gefunden ('+E.url+')':'Fehler beim Laden'; } throw e; });
      E.P.catch(()=>{}); return E.P; };
    // ---- Knochen-Namen verstehen ----
    function bnSide(raw){
      if(/left/i.test(raw)) return 'L'; if(/right/i.test(raw)) return 'R';
      if(/(^|[_\-\s.])[lL](?=[_\-\s.]|$)/.test(raw) || /[a-z0-9]L$/.test(raw) || /^l[A-Z]/.test(raw)) return 'L';
      if(/(^|[_\-\s.])[rR](?=[_\-\s.]|$)/.test(raw) || /[a-z0-9]R$/.test(raw) || /^r[A-Z]/.test(raw)) return 'R';
      return ''; }
    function bnCore(raw){ let n=raw.replace(/left|right/ig,'_').replace(/(^|[_\-\s.])[lLrR](?=[_\-\s.]|$)/g,'$1');
      if(/[a-z0-9][LR]$/.test(n)) n=n.slice(0,-1); if(/^[lr][A-Z]/.test(n)) n=n.slice(1);
      n=n.toLowerCase().replace(/mixamorig\d*[:_]?/g,'').replace(/^(def|org|mch|drv)[-_.]?/,'').replace(/j_bip_[clr]_?/,'').replace(/^cc_base_?/,'').replace(/valvebiped/,'').replace(/bip0?1_?/,'').replace(/^(b_|bone_)/,'');
      return n.replace(/[^a-z0-9]/g,''); }
    const segCore=n=>n.replace(/(twist|roll|bend|part|seg)\d*/g,'').replace(/\d+$/,'');
    function extSlots(scene){ const bones=[]; scene.traverse(o=>{ if(o.isBone) bones.push(o); }); if(bones.length<8) return null;
      const info=new Map(); bones.forEach(b=>{ const c=bnCore(b.name); info.set(b,{side:bnSide(b.name), n:c, c:segCore(c)}); });
      const isB=o=>o && o.isBone; const I=b=>info.get(b);
      const depth=b=>{ let d=0, o=b; while(o.parent){ d++; o=o.parent; } return d; };
      const pick=(test, side)=>{ const L=bones.filter(b=>{ const f=I(b); return (side==null||f.side===side) && test(f); }); L.sort((a,b)=>depth(a)-depth(b)); return L[0]||null; };
      const S={};
      for(const sd of ['L','R']){
        S['hand'+sd]=pick(f=>f.c==='hand'||f.c==='wrist'||f.n==='hand', sd);
        S['foot'+sd]=pick(f=>f.c==='foot'||f.c==='ankle'||f.n==='foot', sd); }
      if(!S.handL||!S.handR||!S.footL||!S.footR) return null;
      // Kette nach oben: erster Vorfahr mit anderem Namenskern, dann gleiche Segmente hochklettern
      const up=b=>{ if(!b) return null; let p=b.parent; while(isB(p) && I(p).c===I(b).c) p=p.parent; if(!isB(p)) return null; let q=p; while(isB(q.parent) && I(q.parent).c===I(p).c) q=q.parent; return q; };
      for(const sd of ['L','R']){
        S['forearm'+sd]=up(S['hand'+sd]); S['upperarm'+sd]=up(S['forearm'+sd]);
        const sh=S['upperarm'+sd]&&S['upperarm'+sd].parent; S['shoulder'+sd]=(isB(sh) && /shoulder|clavicle|collar|clav|shldr/.test(I(sh).n))?sh:null;
        S['shin'+sd]=up(S['foot'+sd]); S['thigh'+sd]=up(S['shin'+sd]);
        S['toe'+sd]=S['foot'+sd].children.find(c=>isB(c) && /toe|ball/.test(I(c).n))||null; }
      if(!S.forearmL||!S.upperarmL||!S.forearmR||!S.upperarmR||!S.thighL||!S.thighR||!S.shinL||!S.shinR) return null;
      // Hüfte = gemeinsamer Vorfahr beider Oberschenkel
      const anc=b=>{ const a=[]; let o=b.parent; while(o){ a.push(o); o=o.parent; } return a; };
      const aR=new Set(anc(S.thighR)); S.hips=anc(S.thighL).find(o=>aR.has(o) && o.isBone)||null; if(!S.hips) return null;
      // Kopf: 'head' (nicht HeadTop/End), sonst Vorfahr der Hände über der Hüfte
      S.head=pick(f=>f.n==='head'||f.c==='head') || pick(f=>/head/.test(f.n) && !/top|end|nub|tip|front|jaw|eye/.test(f.n));
      if(!S.head) return null;
      let nk=S.head.parent; if(isB(nk) && /neck/.test(I(nk).n)){ while(isB(nk.parent) && /neck/.test(I(nk.parent).n)) nk=nk.parent; S.neck=nk; } else S.neck=null;
      const path=[]; let o=(S.neck||S.head).parent; while(o && o!==S.hips){ path.unshift(o); o=o.parent; }
      if(o!==S.hips) return null;
      S.spine=path.length>1?path[0]:null; S.chest=path.length?path[path.length-1]:null;
      return S; }
    // Quell-Rig (Spiel-Figur)
    const SRC_N={hips:'Hips', spine:'Spine', chest:'Chest', neck:'Neck', head:'Head', shoulderL:'Shoulder_L', upperarmL:'UpperArm_L', forearmL:'LowerArm_L', handL:'Hand_L', thighL:'Thigh_L', shinL:'Shin_L', footL:'Foot_L',
      shoulderR:'Shoulder_R', upperarmR:'UpperArm_R', forearmR:'LowerArm_R', handR:'Hand_R', thighR:'Thigh_R', shinR:'Shin_R', footR:'Foot_R'};
    const DIRC={spine:'chest', chest:'neck', neck:'head', shoulderL:'upperarmL', upperarmL:'forearmL', forearmL:'handL', thighL:'shinL', shinL:'footL', shoulderR:'upperarmR', upperarmR:'forearmR', forearmR:'handR', thighR:'shinR', shinR:'footR'};
    const INH={handL:'forearmL', handR:'forearmR', footL:'shinL', footR:'shinR', head:'neck'};
    let SRC=null;
    function srcRig(){ if(SRC) return SRC; const THREE=D.THREE; const root=T3.SkeletonUtils.clone(CH.scene); root.updateMatrixWorld(true);
      const B={}; for(const k in SRC_N) B[k]=root.getObjectByName(SRC_N[k]);
      root.traverse(o=>{ if(o.isSkinnedMesh) o.skeleton.update(); });
      const box=new THREE.Box3(); root.traverse(o=>{ if(o.isMesh && /^Body_|^Head$/.test(o.userData.owner||'')) box.expandByObject(o, true); });
      SRC={root, B, mixer:new THREE.AnimationMixer(root), H:Math.max(1.2, box.max.y-Math.min(0,box.min.y))}; return SRC; }
    function extPrep(g){ const THREE=D.THREE; const V3=()=>new THREE.Vector3(), Q=()=>new THREE.Quaternion();
      const src=srcRig(); const scene=g.scene;
      scene.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; o.frustumCulled=false; if(o.material){ const ms=Array.isArray(o.material)?o.material:[o.material]; ms.forEach(m=>{ if(m.map) m.map.anisotropy=4; }); } } });
      const nrm=new THREE.Group(); nrm.add(scene); nrm.updateMatrixWorld(true);
      const S=extSlots(scene); const wp=o=>o.getWorldPosition(V3());
      // 1) Hochachse
      if(S){ const v=wp(S.head).sub(wp(S.hips)); if(v.lengthSq()>1e-8){ v.normalize(); if(v.y<0.9) nrm.quaternion.setFromUnitVectors(v, new THREE.Vector3(0,1,0)); } }
      else { const b=new THREE.Box3().setFromObject(nrm,true), sz=b.getSize(V3()); if(sz.z>sz.y*1.3) nrm.quaternion.setFromAxisAngle(new THREE.Vector3(1,0,0), -Math.PI/2); }
      nrm.updateMatrixWorld(true);
      // 2) Blickrichtung wie die Spiel-Figur (links/rechts der Oberschenkel vergleichen)
      if(S){ const lt=wp(S.thighL).sub(wp(S.thighR)); lt.y=0; const ls=wp(src.B.thighL).sub(wp(src.B.thighR)); ls.y=0;
        if(lt.lengthSq()>1e-10){ const a=Math.atan2(ls.x,ls.z)-Math.atan2(lt.x,lt.z); nrm.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0), a)); nrm.updateMatrixWorld(true); } }
      // 3) Größe + Boden
      scene.traverse(o=>{ if(o.isSkinnedMesh) o.skeleton.update(); });
      const box=new THREE.Box3().setFromObject(nrm, true); const h=Math.max(1e-6, box.max.y-box.min.y); const s=src.H*1.03/h;   // +3 % für Haare/Mütze
      const hp=S?wp(S.hips):box.getCenter(V3());
      nrm.scale.setScalar(s); nrm.position.set(-hp.x*s, -box.min.y*s, -hp.z*s); nrm.updateMatrixWorld(true);
      const info={s, q:nrm.quaternion.clone(), p:nrm.position.clone(), names:{}, clips:{}, rig:!!S, H:src.H};
      scene.removeFromParent();
      if(!S){ g.animations.forEach(a=>{ info.clips[a.name.toLowerCase()]=a; }); return info; }
      for(const k in S) if(S[k]) info.names[k]=S[k].name;
      // ---- Retargeting vorbereiten ----
      const wrap=new THREE.Group(); wrap.add(nrm); nrm.add(scene); wrap.updateMatrixWorld(true);
      const keys=Object.keys(SRC_N).filter(k=>S[k] && src.B[k]);
      const Qs0={}, Qt0={}, A={};
      keys.forEach(k=>{ Qs0[k]=src.B[k].getWorldQuaternion(Q()); Qt0[k]=S[k].getWorldQuaternion(Q()); A[k]=Q(); });
      keys.forEach(k=>{ let c=DIRC[k]; if(!c) return; if(c==='neck' && !S.neck) c='head';   // ohne Hals: Brust → Kopf vergleichen
        if(!S[c] || !src.B[c]) return; const ds=wp(src.B[c]).sub(wp(src.B[k])), dt=wp(S[c]).sub(wp(S[k])); if(ds.lengthSq()<1e-10||dt.lengthSq()<1e-10) return;
        A[k].setFromUnitVectors(dt.normalize(), ds.normalize()); });
      keys.forEach(k=>{ if(INH[k] && A[INH[k]]) A[k].copy(A[INH[k]]); });
      // alle Knochen von oben nach unten
      const order=[]; scene.traverse(o=>{ if(o.isBone) order.push(o); });
      const slotOf=new Map(); keys.forEach(k=>slotOf.set(S[k], k));
      const restL=new Map(order.map(b=>[b, b.quaternion.clone()]));
      const statW=new Map(); const statQ=o=>{ if(!statW.has(o)) statW.set(o, o.getWorldQuaternion(Q())); return statW.get(o); };
      const hipsParInv=S.hips.parent.matrixWorld.clone().invert();
      const Ps0=wp(src.B.hips), Pt0=wp(S.hips); const kpos=Pt0.y/Math.max(1e-4, Ps0.y);
      const cur=new Map(), tmp=Q(), dq=Q(), inv=Q(), pv=V3();
      const FPS=30;
      for(const name in CH.clips){ const clip=CH.clips[name]; const act=src.mixer.clipAction(clip); src.mixer.stopAllAction(); act.reset(); act.setLoop(THREE.LoopRepeat, Infinity); act.play();
        const n=Math.max(2, Math.round(clip.duration*FPS)+1); const times=new Float32Array(n); const qv=new Map(keys.map(k=>[k,new Float32Array(n*4)])); const pvv=new Float32Array(n*3);
        for(let f=0;f<n;f++){ const t=Math.min(clip.duration, f/FPS); times[f]=t; src.mixer.setTime(t); src.root.updateMatrixWorld(true);
          cur.clear();
          for(const b of order){ const par=b.parent; const pw=cur.get(par)||statQ(par); const k=slotOf.get(b); let w;
            if(k){ src.B[k].getWorldQuaternion(dq); inv.copy(Qs0[k]).invert(); w=Q().copy(dq).multiply(inv).multiply(A[k]).multiply(Qt0[k]);
              tmp.copy(pw).invert().multiply(w); const a=qv.get(k); a[f*4]=tmp.x; a[f*4+1]=tmp.y; a[f*4+2]=tmp.z; a[f*4+3]=tmp.w; }
            else w=Q().copy(pw).multiply(restL.get(b));
            cur.set(b, w); }
          src.B.hips.getWorldPosition(pv); pv.sub(Ps0).multiplyScalar(kpos).add(Pt0).applyMatrix4(hipsParInv); pvv[f*3]=pv.x; pvv[f*3+1]=pv.y; pvv[f*3+2]=pv.z; }
        // Vorzeichen der Quaternionen glätten (keine Sprünge beim Interpolieren)
        qv.forEach(a=>{ for(let f=1;f<n;f++){ const d=a[f*4]*a[f*4-4]+a[f*4+1]*a[f*4-3]+a[f*4+2]*a[f*4-2]+a[f*4+3]*a[f*4-1]; if(d<0) for(let j=0;j<4;j++) a[f*4+j]*=-1; } });
        const tracks=keys.map(k=>new THREE.QuaternionKeyframeTrack(S[k].name+'.quaternion', times, qv.get(k)));
        tracks.push(new THREE.VectorKeyframeTrack(S.hips.name+'.position', times, pvv));
        info.clips[name]=new THREE.AnimationClip(name, clip.duration, tracks); }
      src.mixer.stopAllAction();
      // eigene Animationen der Datei mit passenden Namen haben Vorrang (idle, walk, run, dance …)
      g.animations.forEach(a=>{ const k=String(a.name||'').toLowerCase().replace(/^.*[|]/,''); if(CH.clips[k]) info.clips[k]=a; });
      scene.removeFromParent();
      return info; }
    D.extMake=function(look, opt){ opt=opt||{}; const E=EXT[look.ext]; if(!E || E.st!=='ok') return null; const THREE=D.THREE, I=E.info;
      const inner=T3.SkeletonUtils.clone(E.g.scene); const nrm=new THREE.Group(); nrm.quaternion.copy(I.q); nrm.scale.setScalar(I.s); nrm.position.copy(I.p); nrm.add(inner);
      const root=new THREE.Group(); root.name='dpExt'; root.add(nrm);
      const meshes=[]; inner.traverse(o=>{ if(o.isMesh){ meshes.push(o); o.castShadow=opt.shadow!==false; o.receiveShadow=true; o.frustumCulled=false; } });
      const L=Object.assign({}, look); const C={root, look:L, meshes, mats:new Map(), mixer:new THREE.AnimationMixer(root), acts:{}, cur:null, morph:{}, t:Math.random()*4, blinkT:1+Math.random()*3, blinkK:0, expr:{}, base:{}, ext:true};
      charApi(C, I.clips, L, opt);
      const by=k=>I.names[k]?inner.getObjectByName(I.names[k]):null;
      C.head=by('head')||C.head; C.handR=by('handR')||C.handR; C.hips=by('hips')||C.hips;
      return C; };

    // ---------- R3G-Geometrie (alte Möbel-Bauanleitungen) → Three.js mit PBR-Materialklassen ----------
    D.r3gGeo=function(G){ const a=G.a, n=a.length/11; const pos=new Float32Array(n*3), nor=new Float32Array(n*3), col=new Float32Array(n*3), uv=new Float32Array(n*2);
      for(let i=0;i<n;i++){ const o=i*11; pos[i*3]=a[o]; pos[i*3+1]=a[o+1]; pos[i*3+2]=a[o+2]; nor[i*3]=a[o+3]; nor[i*3+1]=a[o+4]; nor[i*3+2]=a[o+5]; col[i*3]=a[o+6]; col[i*3+1]=a[o+7]; col[i*3+2]=a[o+8]; uv[i*2]=a[o+9]; uv[i*2+1]=a[o+10]; }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.BufferAttribute(nor,3)); g.setAttribute('color',new THREE.BufferAttribute(col,3)); g.setAttribute('uv',new THREE.BufferAttribute(uv,2)); return g; };
    // Farbe → Materialklasse
    D.mclass=function(r,g,b){ const mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(mx+mn)/2, s=mx-mn;
      if(l>0.86 && s<0.06) return 'ceramic';
      if(mx<0.09) return 'gloss';
      if(s<0.07 && l>0.42) return 'metal';
      if(b>r+0.15 && b>0.75 && l>0.6) return 'glass';
      if(r>0.95 && g>0.8 && b<0.82) return 'emit';
      if(r>g && g>b && r-b>0.22 && l<0.6 && l>0.12 && s<0.6) return 'wood';
      if(g>r+0.08 && g>b) return 'plant';
      return 'fabric'; };
    const MC={};
    D.mat=function(cls){ if(MC[cls+D.q]) return MC[cls+D.q]; const q=D.Q(); let m;
      const P=q.phys?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial;
      switch(cls){
        case 'ceramic': m=new P({vertexColors:true, roughness:0.18, metalness:0}); if(q.phys){ m.clearcoat=0.6; m.clearcoatRoughness=0.1; } break;
        case 'gloss': m=new P({vertexColors:true, roughness:0.12, metalness:0.2}); break;
        case 'metal': m=new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.28, metalness:0.85}); m.normalMap=D.tex('metal',256); m.normalScale=new THREE.Vector2(0.15,0.15); break;
        case 'glass': m=new P({vertexColors:true, roughness:0.04, metalness:0, transparent:true, opacity:0.45}); if(q.phys){ m.transmission=0.0; m.ior=1.45; } break;
        case 'emit': m=new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.4, emissive:0xffe2a8, emissiveIntensity:0.9}); break;
        case 'wood': m=new P({vertexColors:true, roughness:0.55, metalness:0}); m.normalMap=D.tex('plaster',256); m.normalScale=new THREE.Vector2(0.25,0.25); if(q.phys){ m.clearcoat=0.25; m.clearcoatRoughness=0.35; } break;
        case 'stone': m=new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.82, metalness:0}); m.normalMap=D.tex('stone',256); m.normalScale=new THREE.Vector2(0.6,0.6); break;
        case 'plant': m=new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.62, metalness:0}); m.normalMap=D.tex('bumpy',128); m.normalScale=new THREE.Vector2(0.6,0.6); break;
        default: m=new P({vertexColors:true, roughness:0.82, metalness:0}); m.normalMap=D.tex('knit',256); m.normalScale=new THREE.Vector2(0.35,0.35); if(q.phys){ m.sheen=0.5; m.sheenRoughness=0.7; m.sheenColor=new THREE.Color('#ffffff'); }
      }
      m.name='dp_'+cls; return (MC[cls+D.q]=m); };
    D.MCLS=['ceramic','gloss','metal','glass','emit','wood','plant','fabric'];
    // R3G-Puffer → Mesh-Gruppe (je Materialklasse ein Teil), Positionen relativ
    D.r3gMesh=function(G, opt){ opt=opt||{}; const a=G.a, n=a.length/11; if(!n) return null; const buckets={};
      for(let t=0;t<n;t+=3){ const o=t*11; let cls=opt.cls||D.mclass(a[o+6],a[o+7],a[o+8]); if(opt.stone && (cls==='metal'||cls==='ceramic')){ const r=a[o+6],gg=a[o+7],b=a[o+8]; if(Math.max(r,gg,b)-Math.min(r,gg,b)<0.08) cls='stone'; } (buckets[cls]=buckets[cls]||[]).push(t); }
      const grp=new THREE.Group();
      for(const cls in buckets){ const tri=buckets[cls], m=tri.length*3, pos=new Float32Array(m*3), nor=new Float32Array(m*3), col=new Float32Array(m*3), uv=new Float32Array(m*2);
        let k=0; for(const t of tri){ const q0=t*11, q1=(t+1)*11, q2=(t+2)*11;
          const ux=a[q1]-a[q0], uy=a[q1+1]-a[q0+1], uz=a[q1+2]-a[q0+2], vx=a[q2]-a[q0], vy=a[q2+1]-a[q0+1], vz=a[q2+2]-a[q0+2];
          const cx=uy*vz-uz*vy, cy=uz*vx-ux*vz, cz=ux*vy-uy*vx, dn=cx*(a[q0+3]+a[q1+3]+a[q2+3])+cy*(a[q0+4]+a[q1+4]+a[q2+4])+cz*(a[q0+5]+a[q1+5]+a[q2+5]);
          const ord=dn<0?[0,2,1]:[0,1,2];
          for(const j of ord){ const o=(t+j)*11; pos[k*3]=a[o]; pos[k*3+1]=a[o+1]; pos[k*3+2]=a[o+2]; nor[k*3]=a[o+3]; nor[k*3+1]=a[o+4]; nor[k*3+2]=a[o+5];
          const lin=x=>x<=0.04045?x/12.92:Math.pow((x+0.055)/1.055,2.4); col[k*3]=lin(a[o+6]); col[k*3+1]=lin(a[o+7]); col[k*3+2]=lin(a[o+8]);
          uv[k*2]=(opt.uvw?(a[o]+a[o+2]):a[o+9]); uv[k*2+1]=(opt.uvw?a[o+1]:a[o+10]); k++; } }
        const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.BufferAttribute(nor,3)); g.setAttribute('color',new THREE.BufferAttribute(col,3)); g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
        const mesh=new THREE.Mesh(g, opt.mat||D.mat(cls)); mesh.castShadow=cls!=='glass' && opt.cast!==false; mesh.receiveShadow=true; mesh.userData.own=1; mesh.userData.cls=cls; grp.add(mesh); }
      return grp; };
    // Glattere R3G-Varianten (mehr Segmente)
    D.smoothG=function(){ const G=R3G(); const c=G.cyl, e=G.ellip, t=G.tube;
      G.cyl=(cx,y0,cz,r,h,col,seg,r2)=>c(cx,y0,cz,r,h,col,Math.max(seg||10, seg&&seg<=6?seg:22),r2);
      G.ellip=(cx,cy,cz,rx,ry,rz,col,seg)=>e(cx,cy,cz,rx,ry,rz,col,Math.max(seg||10,16));
      G.tube=(p0,p1,r0,r1,col,seg,caps)=>{ if(Math.hypot(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2])<1e-5) return; t(p0,p1,r0,r1,col,Math.max(seg||8,12),caps); };
      return G; };

    // Emoji-Sprite
    const EMO={};
    D.emojiTex=function(ch){ if(EMO[ch]) return EMO[ch]; const c=cvs(128,128), g=c.getContext('2d'); g.font=(typeof reEmojiFont==='function'?reEmojiFont(92):'92px sans-serif'); g.textAlign='center'; g.textBaseline='middle'; g.fillText(ch,64,70); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return (EMO[ch]=t); };
    D.disposeTree=function(o){ o.traverse(x=>{ if(x.isMesh && x.userData.own){ x.geometry&&x.geometry.dispose(); } }); };
    return D;
  })();
