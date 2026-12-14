  // =====================================================================================
  // ============ CLASH OF DÖNER – Three.js-Arena (PBR, echte Schatten, Bloom, Blender-Figuren) ============
  // =====================================================================================
  function cd3Look(card, tm){ const T=CD_TEAM[tm]; const dk=tm?'#5a1d24':'#1c2a5c', glow=tm?'#ff6b6b':'#5ff2ff';
    switch(card){
      case 'skel': return {unit:'skel', props:['P_knife']};
      case 'arch': return {fem:true, skin:'#f1c7a5', hair:'#3a2318', hs:'pony', topT:'tee', top:T.c, botT:'pants', bot:'#2b2f3a', shoeT:'boot', shoe:'#3a2a1a', belt:'#ffffff', props:['P_xbow'], expr:'smile'};
      case 'guard': return {fem:true, skin:'#f1c7a5', hair:'#2a1a14', hs:'long', topT:'tact', top:T.c, botT:'pants', bot:'#2b2f3a', shoeT:'boot', shoe:'#2a1d15', harness:true, props:['P_xbow'], expr:'smile'};
      case 'knight': return {skin:'#e8b996', hs:'buzz', hair:'#5a3a22', topT:'long', top:T.d, botT:'pants', bot:'#3a3f4b', shoeT:'boot', shoe:'#4a4f5a', armor:true, armorC:'#b9c2cc', trim:T.c, props:['P_helm','P_pauldron','P_spit','P_shield'], body:'muscle'};
      case 'giant': return {unit:'giant', skin:'#e8b996', hs:'buzz', hair:'#5a3a1f', topT:'tee', top:'#ffffff', botT:'pants', bot:'#3a3f4b', shoeT:'boot', shoe:'#3a2a1a', apron:true, top2:T.c, props:['P_chefhat','P_fork'], expr:'angry'};
      case 'mage': return {skin:'#e8b996', hs:'long', hair:'#f2f2f2', topT:'robe', top:T.c, cloth:T.c, shoeT:'boot', shoe:'#3a2a1a', props:['P_wizhat','P_staff'], expr:'smile'};
      case 'mega': return {skin:'#e8b996', hs:'buzz', hair:'#111', topT:'long', top:dk, botT:'pants', bot:dk, shoeT:'boot', shoe:'#111a3a', armor:true, armorC:tm?'#7a2a33':'#25386f', trim:'#d4a017', glow, cape:true, cloth:tm?'#7a1020':'#11206b', props:['P_megahelm','P_pauldron','P_mace'], body:'muscle'};
      case 'king': return {skin:'#e8b996', hs:'short', hair:'#3a2318', topT:'long', top:dk, botT:'pants', bot:dk, shoeT:'boot', shoe:'#111a3a', armor:true, armorC:tm?'#7a2a33':'#25386f', trim:'#d4a017', glow, cape:true, cloth:tm?'#7a1020':'#11206b', props:['P_crown','P_mace'], body:'muscle', expr:'smile'};
    } return null; }
  const CD3_ATK={skel:'attack', arch:'shoot', knight:'thrust', giant:'smash', mage:'cast', mega:'attack', guard:'shoot', king:'attack'};
  const CD3_H={skel:2.1, arch:2.6, knight:2.95, giant:5.0, mage:2.9, mega:4.0, guard:2.3, king:3.1};   // Zielgröße in Feldern
  let CD3_MOD=null;
  function cd3Models(){ if(CD3_MOD) return CD3_MOD; const E={mesh:f=>{ const G=DP3.smoothG(); f(G); return DP3.r3gMesh(G, {stone:1}); }};
    CD3_MOD=cdModels(E); return CD3_MOD; }
  function cd3Clone(o, own){ const c=o.clone(true); if(own) c.traverse(m=>{ if(m.isMesh){ m.material=m.material.clone(); } }); return c; }
  function cd3Arena(th){ const THREE=DP3.THREE, Th=CD_THEME[th]||CD_THEME.green, grp=new THREE.Group(), W=CD_W, H=CD_H, X=x=>x-W/2, Z=z=>z-H/2;
    // Spielfeld-Textur (Schachbrett, Wege, Turm-Plätze)
    const S=32, c=DP3.cvs(W*S,H*S), g=c.getContext('2d');
    for(let z=0;z<H;z++) for(let x=0;x<W;x++){ g.fillStyle=(x+z)%2?Th.g1:Th.g2; g.fillRect(x*S,z*S,S,S); }
    const path=(x0,z0,x1,z1,w)=>{ g.fillStyle=Th.path; const a=Math.min(x0,x1)-w/2, b=Math.min(z0,z1)-w/2; g.fillRect(a*S,b*S,(Math.abs(x1-x0)+w)*S,(Math.abs(z1-z0)+w)*S); };
    for(const bx of CD_BRIDGES){ path(bx,6.5,bx,CD_RIVER-1,1.3); path(bx,CD_RIVER+1,bx,25.5,1.3); }
    path(3.5,3,14.5,3,1.3); path(3.5,29,14.5,29,1.3); path(3.5,3,3.5,6.5,1.3); path(14.5,3,14.5,6.5,1.3); path(3.5,25.5,3.5,29,1.3); path(14.5,25.5,14.5,29,1.3);
    for(const [x,z,s] of [[3.5,6.5,3.4],[14.5,6.5,3.4],[9,3,4.6],[3.5,25.5,3.4],[14.5,25.5,3.4],[9,29,4.6]]){ g.fillStyle=Th.path; g.fillRect((x-s/2)*S,(z-s/2)*S,s*S,s*S); g.strokeStyle='rgba(0,0,0,.12)'; g.lineWidth=3; g.strokeRect((x-s/2)*S+2,(z-s/2)*S+2,s*S-4,s*S-4); }
    const n=DP3.vnoise(32, 5); const id=g.getImageData(0,0,W*S,H*S), d=id.data; for(let y=0;y<H*S;y++) for(let x=0;x<W*S;x++){ const k=0.9+0.2*DP3.fbm(n,x/S*1.6,y/S*1.6,3), i=(y*W*S+x)*4; d[i]*=k; d[i+1]*=k; d[i+2]*=k; } g.putImageData(id,0,0);
    const map=DP3.ctex(c,true); map.wrapS=map.wrapT=THREE.ClampToEdgeWrapping;
    const fm=new THREE.MeshStandardMaterial({map, roughness:0.92, normalMap:DP3.trep(DP3.tex('bumpy',256),6,10), normalScale:new THREE.Vector2(0.5,0.5)});
    const half=(z0,z1)=>{ const gg=new THREE.PlaneGeometry(W,z1-z0); gg.rotateX(-Math.PI/2); const uv=gg.attributes.uv; for(let i=0;i<uv.count;i++){ uv.setY(i, 1-(z0+(1-uv.getY(i))*(z1-z0))/H); } const m=new THREE.Mesh(gg, fm); m.position.set(0,0,Z((z0+z1)/2)); m.receiveShadow=true; grp.add(m); };
    half(0,CD_RIVER-1); half(CD_RIVER+1,H);
    const om=new THREE.MeshStandardMaterial({color:Th.out, roughness:0.95, normalMap:DP3.trep(DP3.tex('bumpy',256),18), normalScale:new THREE.Vector2(0.8,0.8)});
    for(const s of [-1,1]){ const L=(H+30)/2-(CD_RIVER-H/2+1)*0, gg=new THREE.PlaneGeometry(W+60, 40); gg.rotateX(-Math.PI/2); const m=new THREE.Mesh(gg, om); m.position.set(0,-0.03, s<0?Z(CD_RIVER-1)-20:Z(CD_RIVER+1)+20); m.receiveShadow=true; grp.add(m); }
    // Fluss
    const bed=new THREE.Mesh(new THREE.PlaneGeometry(W+60,2.2).rotateX(-Math.PI/2), new THREE.MeshStandardMaterial({color:new THREE.Color(Th.water).multiplyScalar(0.45), roughness:0.9})); bed.position.set(0,-0.55,Z(CD_RIVER)); grp.add(bed);
    const wm=new THREE.MeshPhysicalMaterial({color:Th.water, roughness:0.05, metalness:0.05, transparent:true, opacity:0.82, normalMap:DP3.trep(DP3.tex('water',256),8,1), normalScale:new THREE.Vector2(0.5,0.5), clearcoat:1, clearcoatRoughness:0.04, envMapIntensity:1.3});
    const water=new THREE.Mesh(new THREE.PlaneGeometry(W+60,2.1).rotateX(-Math.PI/2), wm); water.position.set(0,-0.3,Z(CD_RIVER)); water.renderOrder=2; grp.add(water); grp.userData.water=wm;
    const bank=new THREE.MeshStandardMaterial({color:new THREE.Color(Th.edge).multiplyScalar(0.95), roughness:0.85, normalMap:DP3.trep(DP3.tex('stone',256),20,1)});
    for(const s of [-1,1]){ const b=new THREE.Mesh(new THREE.BoxGeometry(W+60,0.6,0.16), bank); b.position.set(0,-0.27,Z(CD_RIVER)+s*1.06); b.receiveShadow=true; grp.add(b);
      const foam=new THREE.Mesh(new THREE.PlaneGeometry(W+60,0.28).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0.35, depthWrite:false})); foam.position.set(0,-0.285,Z(CD_RIVER)+s*0.86); grp.add(foam); }
    // Brücken
    const wood=new THREE.MeshStandardMaterial({color:'#a8723f', roughness:0.6, normalMap:DP3.trep(DP3.tex('leather',256),2)}), wood2=new THREE.MeshStandardMaterial({color:'#6b4423', roughness:0.7});
    for(const bx of CD_BRIDGES){ for(let k=0;k<7;k++){ const p=new THREE.Mesh(new THREE.BoxGeometry(2.2,0.1,0.3), wood); p.position.set(X(bx),0.05,Z(CD_RIVER-1.05+k*0.35)); p.rotation.y=(k%2?0.02:-0.015); p.castShadow=p.receiveShadow=true; grp.add(p); }
      for(const s of [-1,1]){ const r=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.12,2.4), wood2); r.position.set(X(bx)+s*1.12,0.38,Z(CD_RIVER)); r.castShadow=true; grp.add(r); for(const q of [-1,1]){ const po=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.1,0.55,10), wood2); po.position.set(X(bx)+s*1.12,0.27,Z(CD_RIVER)+q*1.1); po.castShadow=true; grp.add(po); } } }
    // Rand-Deko (Bäume, Felsen, Zäune, Dönerbuden) über den alten Bauplan, jetzt mit PBR
    const r=reRng(77), G=DP3.smoothG();
    for(let k=0;k<70;k++){ const side=k%2?1:-1, z=r()*H, x=side*(W/2+0.8+r()*5); const t=r();
      if(t<0.45){ const tr=Th.tree; G.tube([x,0,Z(z)],[x,0.6,Z(z)],0.1,0.08,'#6b4423',6); G.ellip(x,1.0,Z(z),0.7,0.6,0.7,tr[k%2],9); G.ellip(x+0.25,1.3,Z(z)+0.1,0.45,0.4,0.45,R3X.shade(tr[k%2],1.15),8); }
      else if(t<0.8) G.ellip(x,0.1,Z(z),0.4+r()*0.5,0.3+r()*0.3,0.4+r()*0.4,Th.rock,7); }
    for(const zz of [-0.5,H+0.5]) for(let x=0;x<W;x+=1){ if(x>6 && x<12) continue; G.box(X(x+0.5),0,Z(zz),0.08,0.55,0.08,'#8a5a2b'); G.box(X(x+0.5),0.35,Z(zz),1,0.07,0.06,'#a8723f'); }
    for(const s of [-1,1]) for(let z=0;z<H;z+=1){ if(Math.abs(z+0.5-CD_RIVER)<1.5) continue; G.box(s*(W/2+0.15),0,Z(z+0.5),0.18,0.25,1,R3X.shade(Th.edge,1.05)); }
    for(const [x,z] of [[-W/2-2.6,-H/2+8],[W/2+2.6,H/2-8]]){ G.box(x,0,z,1.8,1.0,1.2,'#f4efe6'); G.box(x,1.0,z,2.0,0.12,1.4,'#e02424'); G.tube([x,1.12,z],[x,1.9,z],0.15,0.2,'#a0612d',10); G.cyl(x,1.9,z,0.05,0.25,'#ccc',6); }
    const deco=DP3.r3gMesh(G); if(deco) grp.add(deco);
    return grp; }

  function cdView3(host, opt){ opt=opt||{};
    if(typeof DP3==='undefined' || !DP3 || !DP3.webgl2) return cdView(host, opt);
    const THREE=DP3.THREE, T3=DP3.T3;
    const V={ok:false, P:[], rings:[], pops:[], flash:{}, shake:0, theme:null, t:0, three:true};
    let VW; try{ VW=DP3.view(host, {fov:19.5, near:20, far:400, cls:'cdCv dp3cv', bloomS:0.3, ao:false, dprMul:1}); }catch(e){ return cdView(host, opt); }
    const ov=document.createElement('canvas'); ov.className='cdOv'; host.appendChild(ov); const g=ov.getContext('2d');
    V.ok=true; V.VW=VW; const sc=VW.scene, cam=VW.camera;
    sc.environment=DP3.env(VW.renderer); sc.environmentIntensity=0.55;
    const hemi=new THREE.HemisphereLight(0xe6f0ff, 0x48603a, 0.5); sc.add(hemi);
    const sun=new THREE.DirectionalLight(0xfff1dc, 2.3); sun.position.set(-8,26,12); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); const sh=sun.shadow.camera; sh.left=-14; sh.right=14; sh.top=21; sh.bottom=-21; sh.near=2; sh.far=70; sun.shadow.bias=-0.0004; sun.shadow.normalBias=0.03; sun.shadow.radius=3; sc.add(sun); sc.add(sun.target);
    const PLs=[0,1,2,3].map(()=>{ const l=new THREE.PointLight(0xffc070,0,9,1.5); sc.add(l); return l; });
    const MOD=cd3Models(); V.MOD=MOD;
    let charOK=false; DP3.charLoad().then(()=>{ charOK=true; }).catch(()=>{});
    V.setTheme=th=>{ if(V.theme===th) return; V.theme=th; if(V.arena){ DP3.disposeTree(V.arena); sc.remove(V.arena); } V.arena=cd3Arena(th); sc.add(V.arena); const T=CD_THEME[th]||CD_THEME.green;
      sc.background=new THREE.Color(T.sky); sc.fog=new THREE.Fog(T.sky, 400, 900); const night=!!T.lamps; sun.intensity=night?0.55:2.3; sun.color.set(night?'#9fb4ff':'#fff1dc'); hemi.intensity=night?0.22:0.5; sc.environmentIntensity=night?0.22:0.55; VW.bloom(night?0.6:0.28, night?0.8:1.6); };
    V.setTheme(opt.theme||'green');
    const cdX3=x=>x-CD_W/2, cdZ3=z=>z-CD_H/2;
    // Kamera wie bisher einpassen
    const v3=new THREE.Vector3();
    const projW=(x,y,z)=>{ v3.set(x,y,z).project(cam); if(v3.z>1) return null; return [(v3.x*0.5+0.5)*V.w, (1-(v3.y*0.5+0.5))*V.h]; };
    const setCam=(eye,tgt)=>{ cam.position.set(eye[0],eye[1],eye[2]); cam.lookAt(tgt[0],tgt[1],tgt[2]); cam.updateMatrixWorld(); };
    V.fit=()=>{ const w=Math.max(50, host.clientWidth), h=Math.max(50, host.clientHeight), dpr=Math.min(2, window.devicePixelRatio||1);
      VW.opt.w=w; VW.opt.h=h; VW.resize(true); ov.width=Math.round(w*dpr); ov.height=Math.round(h*dpr); ov.style.width=w+'px'; ov.style.height=h+'px'; g.setTransform(dpr,0,0,dpr,0,0); V.w=w; V.h=h;
      cam.aspect=w/h; cam.updateProjectionMatrix();
      const th=1.0, pts=[[-9.15,0,-16.3],[9.15,0,-16.3],[-9.15,0,16.3],[9.15,0,16.3],[0,4.6,-13]]; let tz=0.6, dist=40;
      for(let pass=0;pass<4;pass++){ let lo=10, hi=260; for(let k=0;k<28;k++){ const d=(lo+hi)/2; setCam([0,Math.sin(th)*d,tz+Math.cos(th)*d],[0,0,tz]); let ok=true; for(const p of pts){ const q=projW(p[0],p[1],p[2]); if(!q||q[0]<2||q[0]>w-2||q[1]<4||q[1]>h-2){ ok=false; break; } } if(ok) hi=d; else lo=d; } dist=hi;
        setCam([0,Math.sin(th)*dist,tz+Math.cos(th)*dist],[0,0,tz]); let y0=1e9, y1=-1e9; pts.forEach(p=>{ const q=projW(p[0],p[1],p[2]); if(q){ y0=Math.min(y0,q[1]); y1=Math.max(y1,q[1]); } }); const off=((y0)-(h-y1))/2; tz+=off*0.02; }
      V.cam={th,dist,tz}; if(sc.fog){ sc.fog.near=dist*1.25; sc.fog.far=dist*2.6; } };
    const ray=new THREE.Raycaster(), ndc=new THREE.Vector2(), gp=new THREE.Plane(new THREE.Vector3(0,1,0),0);
    V.toWorld=(sx,sy)=>{ ndc.set(sx/V.w*2-1, -(sy/V.h)*2+1); ray.setFromCamera(ndc, cam); const p=ray.ray.intersectPlane(gp, v3); return p?[p.x+CD_W/2, p.z+CD_H/2]:null; };
    V.toScreen=(x,y,z)=>projW(cdX3(x),y,cdZ3(z));
    // ---- Partikel (GPU-Punkte) ----
    const soft=(()=>{ const c=DP3.cvs(64,64), q=c.getContext('2d'), gr=q.createRadialGradient(32,32,1,32,32,31); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(0.45,'rgba(255,255,255,.55)'); gr.addColorStop(1,'rgba(255,255,255,0)'); q.fillStyle=gr; q.fillRect(0,0,64,64); return new THREE.CanvasTexture(c); })();
    const ringT=(()=>{ const c=DP3.cvs(128,128), q=c.getContext('2d'); q.strokeStyle='#fff'; q.lineWidth=7; q.beginPath(); q.arc(64,64,58,0,7); q.stroke(); q.globalAlpha=0.25; q.fillStyle='#fff'; q.beginPath(); q.arc(64,64,56,0,7); q.fill(); return new THREE.CanvasTexture(c); })();
    const PMAX=700;
    const mkPts=add=>{ const geo=new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PMAX*3),3)); geo.setAttribute('pcol', new THREE.BufferAttribute(new Float32Array(PMAX*4),4)); geo.setAttribute('psize', new THREE.BufferAttribute(new Float32Array(PMAX),1));
      const m=new THREE.ShaderMaterial({uniforms:{tex:{value:soft}, sc:{value:600}}, transparent:true, depthWrite:false, blending:add?THREE.AdditiveBlending:THREE.NormalBlending,
        vertexShader:'attribute float psize; attribute vec4 pcol; uniform float sc; varying vec4 vC; void main(){ vC=pcol; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=psize*sc/max(0.1,-mv.z); gl_Position=projectionMatrix*mv; }',
        fragmentShader:'uniform sampler2D tex; varying vec4 vC; void main(){ vec4 t=texture2D(tex, gl_PointCoord); gl_FragColor=vec4(vC.rgb*'+(add?'2.2':'1.0')+', vC.a*t.a); \n#include <colorspace_fragment>\n }'});
      const P=new THREE.Points(geo, m); P.frustumCulled=false; P.renderOrder=5; sc.add(P); return P; };
    const PN=mkPts(false), PA=mkPts(true);
    const colLin={}; const cl=c=>colLin[c]||(colLin[c]=new THREE.Color(c));
    V.burst=(x,y,z,n,o)=>{ for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, sp=(o.sp||2)*(0.4+Math.random()*0.8), up=(o.up||2)*(0.5+Math.random());
      V.P.push({x:cdX3(x)+(Math.random()-0.5)*(o.spread||0.2), y:y+(Math.random()-0.5)*0.2, z:cdZ3(z)+(Math.random()-0.5)*(o.spread||0.2), vx:Math.cos(a)*sp, vy:up, vz:Math.sin(a)*sp, life:0, max:(o.life||0.6)*(0.6+Math.random()*0.7), c:o.c[Math.floor(Math.random()*o.c.length)], s:(o.s||0.3)*(0.6+Math.random()*0.8), g:o.g==null?6:o.g, add:!!o.add, grow:o.grow||0}); } };
    V.ring=(x,z,r,c,dur,o)=>V.rings.push({x:cdX3(x), z:cdZ3(z), r, c, t:0, dur:dur||0.5, grow:(o&&o.grow)||1.4, y:(o&&o.y)||0.05});
    V.pop=(x,y,z,txt,c,o)=>V.pops.push({x,y,z,txt,c,t:0,dur:(o&&o.dur)||1.0, big:o&&o.big});
    V.fx=(ev, B)=>{ const t=ev.t;
      if(t==='hit'){ V.flash[ev.id]=0.12; if(ev.tower) V.burst(ev.x,ev.team!=null&&ev.tower?2.4:0.8,ev.z,3,{c:['#fff2d0','#c9c3b7'],sp:1.5,up:2,s:0.18,life:0.35}); }
      else if(t==='die'){ if(ev.kind==='tower'){ V.burst(ev.x,1.5,ev.z,40,{c:['#c9c3b7','#9a958d','#e3dccd','#6b6560'],sp:4,up:6,s:0.45,life:1.1,spread:1.5}); V.burst(ev.x,1.2,ev.z,18,{c:['#ffb020','#ff6a1a','#ffe08a'],sp:3,up:4,s:0.6,life:0.6,add:1,spread:1}); V.ring(ev.x,ev.z,2.5,'#ffffff',0.7,{grow:2}); V.shake=0.5; V.pop(ev.x,3.5,ev.z,'👑',ev.team?'#4da3ff':'#ff5a5f',{dur:1.6,big:1}); }
        else { const sk=ev.card==='skel'; V.burst(ev.x,0.6,ev.z,sk?10:14,{c:sk?['#f2ecdc','#e5dfcf']:['#ffffff','#e6e6e6','#cfcfcf'],sp:1.6,up:2.4,s:sk?0.16:0.32,life:0.55,g:sk?9:1}); if(ev.card==='golem'||ev.card==='giant'||ev.card==='mega') V.shake=Math.max(V.shake,0.18); } }
      else if(t==='boom'){ const c=ev.card;
        if(c==='fireball'){ V.burst(ev.x,0.6,ev.z,46,{c:['#ff3b1f','#ff8a1f','#ffd34d','#fff1a8'],sp:5,up:5,s:0.75,life:0.7,add:1,spread:1.2,g:2}); V.burst(ev.x,0.4,ev.z,18,{c:['#3a2a20','#5a4636'],sp:3,up:3,s:0.6,life:1.0,g:-0.5,grow:1}); V.ring(ev.x,ev.z,ev.rad,'#ffb020',0.45,{grow:1.15}); V.shake=0.35; V.boomL={x:ev.x,z:ev.z,t:0.35}; }
        else if(c==='arrows'){ V.burst(ev.x,0.3,ev.z,14,{c:['#d9c39a','#c9b38a'],sp:3,up:1.5,s:0.35,life:0.5,spread:ev.rad*1.2,g:1}); V.ring(ev.x,ev.z,ev.rad,'#ffffff',0.3,{grow:1.05}); }
        else if(c==='zap'){ V.burst(ev.x,0.8,ev.z,30,{c:['#9ff7ff','#5ff2ff','#ffffff'],sp:4,up:3,s:0.35,life:0.4,add:1,spread:ev.rad,g:0}); V.ring(ev.x,ev.z,ev.rad,'#5ff2ff',0.35,{grow:1.1}); V.bolt={x:ev.x,z:ev.z,t:0.22}; V.shake=0.15; } }
      else if(t==='land'){ V.ring(ev.x,ev.z,ev.rad,'#7ad7ff',0.6,{grow:1.6}); V.ring(ev.x,ev.z,ev.rad*0.6,'#ffffff',0.4,{grow:1.8}); V.burst(ev.x,0.3,ev.z,40,{c:['#7ad7ff','#c8ffff','#2f7bff','#ffd860'],sp:5.5,up:2.5,s:0.4,life:0.6,add:1,spread:0.6,g:2}); V.shake=0.4; }
      else if(t==='deploy'){ const c=cdCard(ev.card); V.ring(ev.x,ev.z,c&&c.t==='bld'?1.2:0.9,ev.team?CD_TEAM[1].c:CD_TEAM[0].c,0.5); if(c && ev.team===0) V.pop(ev.x,1.2,ev.z,'-'+c.e,'#e86bff'); }
      else if(t==='impact'){ const k=ev.kind; if(k==='onion') V.burst(ev.x,0.6,ev.z,14,{c:['#ffb020','#ff6a1a','#e7d4f0'],sp:2.5,up:2,s:0.32,life:0.4,add:1}); else if(k==='ball') V.burst(ev.x,0.5,ev.z,10,{c:['#ff6a1a','#ffd34d','#3a2a20'],sp:2,up:2,s:0.3,life:0.4}); else if(k==='bolt') V.burst(ev.x,0.8,ev.z,8,{c:['#9ff7ff','#ffffff'],sp:2,up:1.5,s:0.25,life:0.3,add:1}); else V.burst(ev.x,0.8,ev.z,5,{c:['#fff8e0','#ffe6a8'],sp:1.4,up:1.5,s:0.18,life:0.3}); }
      else if(t==='swing'){ V.burst(ev.x,0.7,ev.z,3,{c:['#ffffff','#ffe8b0'],sp:1.2,up:1,s:0.16,life:0.22,add:1}); } };
    // ---- Objekte je Entität ----
    const ENT=new Map(), ringPool=[], decal=(c,a)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({map:ringT, color:c, transparent:true, opacity:a, depthWrite:false})); m.renderOrder=4; return m; };
    const charFor=(card, tm)=>{ const L=cd3Look(card, tm); if(!L || !charOK) return null; const C=DP3.charMake(L, {anim:'idle'}); if(!C) return null; const s=(CD3_H[card]||1.5)/1.84; C.root.scale.setScalar(s); C.k=s; C.mats.forEach(m=>{ m.emissive=m.emissive||new THREE.Color(0); m.userData.e0=m.emissive.clone(); m.userData.ei=m.emissiveIntensity||1; }); return C; };
    const tint=(mats, fl, stun, slow)=>{ mats.forEach(m=>{ if(!m.emissive) return; if(fl>0){ m.emissive.setRGB(1,1,1); m.emissiveIntensity=fl*6; } else if(stun){ m.emissive.set('#3fd8ff'); m.emissiveIntensity=0.5; } else if(slow){ m.emissive.set('#5a6cff'); m.emissiveIntensity=0.4; } else if(m.userData.e0){ m.emissive.copy(m.userData.e0); m.emissiveIntensity=m.userData.ei; } }); };
    function makeEnt(e){ const O={grp:new THREE.Group(), id:e.id, kind:e.kind, card:e.card, team:e.team}; sc.add(O.grp);
      if(e.kind==='tower'){ const T=MOD.tower[e.team], k=e.tw==='k'; O.k=k; O.body=cd3Clone(k?T.king:T.princess); O.grp.add(O.body); O.face=e.team?0:Math.PI; O.body.rotation.y=O.face;
        if(k){ O.can=cd3Clone(T.kcannon); O.grp.add(O.can); } O.rub=cd3Clone(T.rubble); O.rub.scale.setScalar(k?1.8:1.4); O.rub.visible=false; O.grp.add(O.rub); O.mats=[]; O.grp.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } }); }
      else if(e.card==='fly'){ const F=MOD.falafel[e.team]; O.body=cd3Clone(F.body,1); O.w1=cd3Clone(F.wing,1); O.w2=cd3Clone(F.wing,1); const piv=new THREE.Group(); piv.add(O.body); const a=new THREE.Group(); a.position.set(0.1,0.05,-0.02); a.add(O.w1); const b=new THREE.Group(); b.position.set(-0.1,0.05,-0.02); b.rotation.y=Math.PI; b.add(O.w2); piv.add(a); piv.add(b); O.wa=a; O.wb=b; piv.scale.setScalar(1.15*CD_US); O.piv=piv; O.grp.add(piv); }
      else if(e.card==='golem'){ const Gm=MOD.golem[e.team]; const root=new THREE.Group(); root.scale.setScalar(0.95*CD_US); O.root=root; O.grp.add(root); root.add(cd3Clone(Gm.body,1)); O.legs=[]; O.arms=[];
        for(const sd of [-1,1]){ const lg=new THREE.Group(); lg.position.set(sd*0.22,0.4,0.02); lg.add(cd3Clone(Gm.leg,1)); root.add(lg); O.legs.push([lg,sd]); const ar=new THREE.Group(); ar.position.set(sd*0.5,1.5,0); ar.rotation.z=sd*0.15; ar.add(cd3Clone(Gm.arm,1)); root.add(ar); O.arms.push([ar,sd]); } }
      else if(e.card==='cannon'){ const C=MOD.cannon[e.team]; O.base=cd3Clone(C.base,1); O.base.scale.setScalar(1.15); O.grp.add(O.base); O.bar=cd3Clone(C.barrel,1); O.bar.scale.setScalar(1.15); O.bar.position.y=0.78*1.15; O.grp.add(O.bar); }
      else { O.C=charFor(e.card, e.team); if(O.C) O.grp.add(O.C.root); }
      if(e.kind==='unit'){ O.ring=decal(CD_TEAM[e.team].c, 0.55); const s=(e.r||0.4)*2.2; O.ring.scale.set(s,1,s); O.ring.position.y=0.03; O.grp.add(O.ring); }
      O.mats=[]; O.grp.traverse(m=>{ if(m.isMesh && m.material && m!==O.ring){ m.castShadow=true; if(O.C || e.kind==='unit') O.mats.push(m.material); } }); if(O.C) O.mats=[...O.C.mats.values()];
      O.mats.forEach(m=>{ if(m.emissive && !m.userData.e0){ m.userData.e0=m.emissive.clone(); m.userData.ei=m.emissiveIntensity||1; } });
      ENT.set(e.id, O); return O; }
    function dropEnt(O){ if(O.C) O.C.dispose(); if(O.fig) O.fig.dispose(); sc.remove(O.grp); ENT.delete(O.id); }
    function updUnit(O, u, B, dt, ghost){ const X=cdX3(u.x), Z=cdZ3(u.z), now=V.t; let y=0; const dep=Math.max(0,u.dep||0); if(dep>0) y=dep*dep*5;
      const atkF=(B.t-(u.atkT||-9))/0.5, atk=atkF<1?atkF:null, ry=u.ry==null?(u.team?0:Math.PI):u.ry;
      O.grp.position.set(X,0,Z);
      if(O.ring) O.ring.visible=dep<=0.05;
      if(u.card==='fly'){ const bob=Math.sin(now*6+u.id)*0.12; O.piv.position.y=1.35+bob+y; O.piv.rotation.y=ry; const fl=Math.sin(now*22+u.id)*0.7; O.wa.rotation.z=fl; O.wb.rotation.z=fl; return 1.35+bob+y+0.4; }
      if(u.card==='golem'){ const s=Math.sin((u.walk||0)*0.8), mv=!!u.moving; O.root.position.y=y+(mv?Math.abs(s)*0.05:0); O.root.rotation.y=ry;
        O.legs.forEach(([lg,sd])=>lg.rotation.x=mv?sd*0.5*s:0); O.arms.forEach(([ar,sd])=>{ const a=atk!=null?(atk<0.35?-atk/0.35*1.6:-1.6*(1-(atk-0.35)/0.65)):(mv?-sd*0.3*s:0); ar.rotation.x=a+0.25; }); return 2.2*0.95*CD_US+y; }
      if(u.card==='cannon'){ O.bar.rotation.y=ry; const rec=atk!=null&&atk<0.3?(0.3-atk)*0.5:0; O.bar.position.set(-Math.sin(ry)*rec, 0.78*1.15+y, -Math.cos(ry)*rec); O.base.position.y=y; return 1.6+y; }
      const C=O.C; if(!C){ O.C=charFor(u.card,u.team); if(O.C) O.grp.add(O.C.root); if(O.C) O.mats=[...O.C.mats.values()]; return 1.6; }
      C.root.position.y=y; C.root.rotation.y=ry;
      let clip='idle'; if(atk!=null){ clip=CD3_ATK[u.card]||'attack'; if(O.lastAtk!==u.atkT){ O.lastAtk=u.atkT; C.play(clip,0.08,true); } }
      else if(u.moving && dep<=0){ clip=(u.card==='skel'||u.card==='fly')?'run':'walk'; if(C.curName!==clip) C.play(clip,0.2); C.speed(clip==='run'?1.1:(u.card==='giant'||u.card==='golem'?0.75:1.0)); }
      else if(C.curName!==clip && !(C.cur && C.cur.loop===THREE.LoopOnce && C.cur.isRunning())) C.play('idle',0.25);
      C.update(dt);
      return (CD3_H[u.card]||1.5)+y; }
    function updTower(O, tw, B, dt){ const X=cdX3(tw.x), Z=cdZ3(tw.z); O.grp.position.set(X,0,Z);
      if(tw.dead){ O.body.visible=false; if(O.can) O.can.visible=false; O.rub.visible=true; if(O.fig){ O.fig.dispose(); O.fig=null; } return 0.6; }
      const k=O.k, face=O.face;
      if(k){ const cr=tw.ry==null?face:tw.ry, rec=(B.t-(tw.atkT==null?-9:tw.atkT))<0.25?0.12:0; O.can.position.set(Math.sin(face)*0.85-Math.sin(cr)*rec,2.93,Math.cos(face)*0.85-Math.cos(cr)*rec); O.can.rotation.y=cr; }
      const top=k?2.93:2.32;
      if(!O.fig && charOK){ O.fig=charFor(k?'king':'guard', tw.team); if(O.fig){ O.grp.add(O.fig.root); O.fig.root.position.set(-(k?Math.sin(face)*0.55:0), top, -(k?Math.cos(face)*0.55:0)); } }
      if(O.fig){ const C=O.fig, ry=tw.ry==null?(tw.team?0:Math.PI):tw.ry; C.root.rotation.y=ry; const atkF=(B.t-(tw.atkT==null?-9:tw.atkT))/0.45;
        if(atkF<1 && O.lastAtk!==tw.atkT){ O.lastAtk=tw.atkT; C.play(k?'attack':'shoot',0.08,true); } else if(atkF>=1.4 && C.curName!=='idle' && !(C.cur && C.cur.isRunning() && C.cur.loop===THREE.LoopOnce)) C.play(k&&!tw.active?'cross':'idle',0.3);
        if(k && !tw.active && C.curName==='idle') C.play('cross',0.3);
        C.update(dt); O.mats=[...C.mats.values()]; }
      return top+(k?1.6:1.35); }
    // Geschosse / Zauber-Pools
    const pools={}; const poolGet=(key,make,i)=>{ const P=pools[key]||(pools[key]={list:[],used:0}); if(!P.list[i]){ const o=make(); sc.add(o); P.list[i]=o; } return P.list[i]; };
    const poolEnd=()=>{ for(const k in pools){ const P=pools[k]; for(let i=P.used;i<P.list.length;i++) P.list[i].visible=false; P.used=0; } };
    const use=(key,make)=>{ const P=pools[key]||(pools[key]={list:[],used:0}); const o=poolGet(key,make,P.used); P.used++; o.visible=true; return o; };
    const glowSpr=(c,a)=>{ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:soft, color:c, transparent:true, opacity:a==null?0.9:a, blending:THREE.AdditiveBlending, depthWrite:false})); return s; };
    const ghosts={};
    const ghostFor=card=>{ if(ghosts[card]) return ghosts[card]; const e={id:-999, kind:'unit', card, team:0, r:0.4}; const O={grp:new THREE.Group(), card};
      if(card==='fly'||card==='golem'||card==='cannon'){ const tmp=makeEnt(e); ENT.delete(e.id); sc.remove(tmp.grp); Object.assign(O, tmp); }
      else { O.C=charFor(card,0); if(!O.C) return null; O.grp.add(O.C.root); }
      O.grp.traverse(m=>{ if(m.isMesh){ m.material=m.material.clone(); m.material.transparent=true; m.material.opacity=0.55; m.material.depthWrite=false; m.castShadow=false; } }); if(O.ring) O.ring.visible=false;
      if(O.C){ O.C.mats=new Map(); }
      return (ghosts[card]=O); };
    const zoneMat=new THREE.MeshBasicMaterial({color:0xff2633, transparent:true, opacity:0.26, depthWrite:false});
    const projRot=p=>Math.atan2(p.tx-p.x, p.tz-p.z);
    V.render=(B, dt, ui)=>{ ui=ui||{}; V.t+=dt; const Th=CD_THEME[V.theme]||CD_THEME.green, night=!!Th.lamps;
      let sx=0, sz=0; if(V.shake>0){ V.shake=Math.max(0,V.shake-dt); sx=(Math.random()-0.5)*V.shake*0.6; sz=(Math.random()-0.5)*V.shake*0.6; }
      const c=V.cam; setCam([sx,Math.sin(c.th)*c.dist,c.tz+Math.cos(c.th)*c.dist+sz],[sx,0,c.tz+sz]);
      if(V.arena && V.arena.userData.water){ const n=V.arena.userData.water.normalMap; n.offset.x=V.t*0.03; n.offset.y=V.t*0.01; }
      // Lichter: Fackeln (Nacht) + leuchtende Geschosse
      const L=[]; if(night){ L.push({x:-6,y:3,z:-9,c:'#ffb35a',k:5},{x:6,y:3,z:9,c:'#ffb35a',k:5}); }
      B.projs.forEach(p=>{ if(L.length<4 && (p.kind==='bolt'||p.kind==='onion'||p.kind==='ball')) L.push({x:cdX3(p.x),y:p.y,z:cdZ3(p.z),c:p.kind==='bolt'?'#5ff2ff':'#ff8a2a',k:6}); });
      if(V.boomL && V.boomL.t>0){ V.boomL.t-=dt; if(L.length<4) L.push({x:cdX3(V.boomL.x),y:1.5,z:cdZ3(V.boomL.z),c:'#ff8a2a',k:40*V.boomL.t}); }
      PLs.forEach((p,i)=>{ const l=L[i]; if(!l){ p.intensity=0; return; } p.position.set(l.x,l.y,l.z); p.color.set(l.c); p.intensity=l.k; });
      // Entitäten
      V.heads={}; const seen=new Set();
      B.ents.forEach(e=>{ if(e.kind!=='tower' && e.dead) return; let O=ENT.get(e.id); if(!O) O=makeEnt(e); seen.add(e.id);
        const fl=V.flash[e.id]||0; if(fl>0) V.flash[e.id]=fl-dt; tint(O.mats||[], fl, e.stun>0, e.slow>0);
        V.heads[e.id]=e.kind==='tower'?updTower(O,e,B,dt):updUnit(O,e,B,dt); });
      for(const [id,O] of ENT){ if(!seen.has(id)) dropEnt(O); }
      // Sperrzonen + Vorschau beim Ziehen
      const drag=ui.drag && ui.drag.card ? ui.drag : null;
      if(drag && drag.card.t!=='spell'){ const tm=0, pk=['l','r'].map(sd=>!B.ents.some(e=>e.kind==='tower'&&e.tw==='p'&&e.team!==tm&&!e.dead&&e.side===sd));
        const zone=(x0,x1,z0,z1)=>{ const m=use('zone',()=>{ const q=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2), zoneMat); q.renderOrder=3; return q; }); m.position.set(cdX3((x0+x1)/2),0.035,cdZ3((z0+z1)/2)); m.scale.set(x1-x0,1,z1-z0); };
        [[0,9,0],[9,18,1]].forEach(([x0,x1,i])=>{ if(pk[i]){ zone(x0,x1,0,9); zone(x0,x1,CD_RIVER-1.05,CD_RIVER+1.05); } else zone(x0,x1,0,CD_RIVER+1); }); }
      Object.values(ghosts).forEach(G=>G.grp.visible=false);
      if(drag && drag.x!=null){ const card=drag.card, okC=drag.ok?'#ffffff':'#ff3b3b';
        const dec=(s,a,y)=>{ const m=use('dec',()=>decal('#ffffff',0.9)); m.material.color.set(okC); m.material.opacity=a; m.position.set(cdX3(drag.x),y||0.06,cdZ3(drag.z)); m.scale.set(s,1,s); };
        if(card.t==='spell') dec(card.rad*2,0.85);
        else { dec(1.6,0.9); if(card.rng>=3) dec(card.rng*2+1,0.35,0.05);
          const G=ghostFor(card.id); if(G){ G.grp.visible=true; const n=card.cnt||1; if(!sc.children.includes(G.grp)) sc.add(G.grp); updUnit(G, {id:-1, card:card.id, team:0, x:drag.x, z:drag.z, ry:Math.PI, dep:0, walk:0}, B, dt, true); } } }
      // Geschosse
      B.projs.forEach(p=>{ const X=cdX3(p.x), Z=cdZ3(p.z);
        if(p.kind==='bolt'){ const s=use('pg_bolt',()=>glowSpr('#7ff8ff',0.9)); s.position.set(X,p.y,Z); s.scale.set(1.0,1.0,1); const m=use('p_bolt',()=>{ const o=cd3Clone(MOD.bolt,1); o.traverse(q=>{ if(q.isMesh){ q.material.emissive=new THREE.Color('#5ff2ff'); q.material.emissiveIntensity=2; } }); return o; }); m.position.set(X,p.y,Z); m.scale.setScalar(0.7); }
        else if(p.kind==='onion'){ const m=use('p_onion',()=>{ const o=cd3Clone(MOD.onion,1); o.traverse(q=>{ if(q.isMesh){ q.material.emissive=new THREE.Color('#ff9020'); q.material.emissiveIntensity=1.2; } }); return o; }); m.position.set(X,p.y,Z); m.rotation.y=V.t*12; }
        else if(p.kind==='ball'){ const m=use('p_ball',()=>cd3Clone(MOD.ball)); m.position.set(X,p.y,Z); const s=use('pg_ball',()=>glowSpr('#ff7a2a',0.5)); s.position.set(X,p.y,Z); s.scale.set(0.6,0.6,1); if(Math.random()<0.5) V.burst(p.x,p.y,p.z,1,{c:['#ff6a1a','#ffd34d'],sp:0.2,up:0.3,s:0.25,life:0.25,add:1,g:0}); }
        else { const m=use('p_sauce',()=>cd3Clone(MOD.sauce)); m.position.set(X,p.y,Z); m.rotation.y=projRot(p); } });
      // Zauber im Flug
      B.spells.forEach(s=>{ const f=Math.min(1, s.t/Math.max(0.01,s.travel)); if(s.done>=s.waves) return; const cd=cdCard(s.card);
        const d=use('dec',()=>decal('#ffffff',0.9)); d.material.color.set(CD_TEAM[s.team].c); d.material.opacity=0.5; d.position.set(cdX3(s.x),0.07,cdZ3(s.z)); d.scale.set(cd.rad*2,1,cd.rad*2);
        if(s.card==='fireball' && f<1){ const x=s.sx+(s.x-s.sx)*f, z=s.sz+(s.z-s.sz)*f, y=1.5+Math.sin(f*Math.PI)*6*(1-f*0.3); const m=use('chili',()=>{ const o=cd3Clone(MOD.chili,1); o.traverse(q=>{ if(q.isMesh){ q.material.emissive=new THREE.Color('#ff3010'); q.material.emissiveIntensity=0.8; } }); return o; });
          m.position.set(cdX3(x),y,cdZ3(z)); m.rotation.set(-0.6+f*1.4, Math.atan2(s.x-s.sx,s.z-s.sz), V.t*8, 'YXZ'); const gl=use('pg_fire',()=>glowSpr('#ff7020',0.8)); gl.position.copy(m.position); gl.scale.set(1.8,1.8,1);
          V.burst(x,y,z,2,{c:['#ff3b1f','#ff8a1f','#ffd34d'],sp:0.4,up:0.4,s:0.5,life:0.35,add:1,g:-1}); }
        if(s.card==='arrows'){ const r=reRng(s.id); for(let k=0;k<16;k++){ const ox=(r()-0.5)*2*3.4, oz=(r()-0.5)*2*3.4, del=r()*0.5, ff=Math.max(0,Math.min(1,(s.t-del*0.6)/Math.max(0.2,s.travel+0.2))); if(ff<=0||ff>=1) continue; const y=(1-ff)*9;
          const m=use('skewer',()=>cd3Clone(MOD.skewer)); m.position.set(cdX3(s.x+ox*(0.4+0.6*(1-ff))),y+0.2,cdZ3(s.z+oz)); m.rotation.set(Math.PI/2,0,0); } } });
      // Blitz
      if(V.bolt && V.bolt.t>0){ V.bolt.t-=dt; for(let k=0;k<7;k++){ const s=use('bolt',()=>glowSpr('#9ff7ff',0.95)); s.position.set(cdX3(V.bolt.x)+(Math.random()-0.5)*0.4, 0.5+k*1.2, cdZ3(V.bolt.z)+(Math.random()-0.5)*0.4); s.scale.set(1.2,1.2,1); s.material.rotation=Math.random()*3; } }
      // Ringe
      V.rings=V.rings.filter(r=>{ r.t+=dt; const f=r.t/r.dur; if(f>=1) return false; const s=r.r*2*(1+(r.grow-1)*f); const m=use('ring',()=>decal('#ffffff',1)); m.material.color.set(r.c); m.material.opacity=(1-f)*0.9; m.position.set(r.x,r.y,r.z); m.scale.set(s,1,s); return true; });
      poolEnd();
      // Partikel
      V.P=V.P.filter(p=>{ p.life+=dt; if(p.life>=p.max) return false; p.vy-=p.g*dt; p.x+=p.vx*dt; p.y=Math.max(0.05,p.y+p.vy*dt); p.z+=p.vz*dt; p.vx*=0.96; p.vz*=0.96; return true; });
      if(V.P.length>PMAX*2-50) V.P.splice(0, V.P.length-(PMAX*2-50));
      let na=0, nn=0; const pa=PA.geometry.attributes, pn=PN.geometry.attributes;
      V.P.forEach(p=>{ const f=p.life/p.max, A=p.add?pa:pn, i=p.add?na++:nn++; if(i>=PMAX) return; const col=cl(p.c); A.position.setXYZ(i,p.x,p.y,p.z); A.pcol.setXYZW(i,col.r,col.g,col.b,(1-f)*(p.add?0.9:0.85)); A.psize.setX(i,p.s*(1+p.grow*f)*(p.add?1.2:1)*1.1); });
      [[PA,na],[PN,nn]].forEach(([P,n])=>{ const A=P.geometry.attributes; A.position.needsUpdate=A.pcol.needsUpdate=A.psize.needsUpdate=true; P.geometry.setDrawRange(0,Math.min(n,PMAX)); P.material.uniforms.sc.value=VW.renderer.getDrawingBufferSize(new THREE.Vector2()).y/(2*Math.tan(cam.fov*Math.PI/360)); });
      VW.render();
      V.overlay(B, dt);
    };
    // ---- 2D-Overlay (Lebensbalken, Level, Popups) ----
    const rr=(x,y,w,h,r)=>{ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); };
    V.overlay=(B, dt)=>{ g.clearRect(0,0,V.w,V.h);
      B.ents.forEach(e=>{ if(e.dead) return; const top=V.heads&&V.heads[e.id]; if(top==null) return; const isT=e.kind==='tower', q=V.toScreen(e.x, top+(isT?0.3:0.35), e.z+(isT?(e.team?-0.6:-0.2):0)); if(!q) return; const col=e.team?'#ff4d55':'#3d8bff';
        if(isT){ const w=e.tw==='k'?64:52, h=9, x=q[0]-w/2, y=q[1]; const f=Math.max(0,e.hp/e.max);
          g.fillStyle='rgba(10,12,30,.75)'; rr(x-1,y-1,w+2,h+2,4); g.fill(); g.fillStyle=col; rr(x,y,Math.max(2,w*f),h,3.5); g.fill(); g.fillStyle='rgba(255,255,255,.35)'; g.fillRect(x+2,y+1,Math.max(0,w*f-4),2);
          g.font='900 10px ui-rounded,system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.lineWidth=3; g.strokeStyle='#0b0f22'; g.strokeText(String(e.hp), q[0], y+h/2+0.5); g.fillStyle='#fff'; g.fillText(String(e.hp), q[0], y+h/2+0.5);
          const lx=x-11, ly=y+h/2; g.fillStyle=col; g.beginPath(); g.arc(lx,ly,8,0,7); g.fill(); g.lineWidth=2; g.strokeStyle='#0b0f22'; g.stroke(); g.fillStyle='#fff'; g.font='900 9px ui-rounded,system-ui,sans-serif'; g.fillText(String(B.tl[e.team]), lx, ly+0.5);
          if(e.tw==='k' && !e.active){ g.font='900 12px system-ui'; g.fillText('💤', q[0]+w/2+10, y-2); } return; }
        if(e.hp>=e.max && e.kind==='unit' && (e.dep||0)<=0 && e.max<600) return;
        const w=e.max>2000?38:e.max>600?30:22, h=5, x=q[0]-w/2, y=q[1]; const f=Math.max(0,e.hp/e.max);
        g.fillStyle='rgba(10,12,30,.7)'; rr(x-1,y-1,w+2,h+2,3); g.fill(); g.fillStyle=col; rr(x,y,Math.max(1.5,w*f),h,2.5); g.fill();
        if((e.dep||0)>0){ g.strokeStyle='#fff'; g.lineWidth=2.5; g.beginPath(); g.arc(q[0], y-9, 6, -Math.PI/2, -Math.PI/2+Math.PI*2*(1-e.dep)); g.stroke(); } });
      V.pops=V.pops.filter(p=>{ p.t+=dt; const f=p.t/p.dur; if(f>=1) return false; const q=V.toScreen(p.x, p.y+f*(p.big?2.5:1.2), p.z); if(!q) return true;
        g.globalAlpha=f<0.75?1:(1-f)/0.25; g.textAlign='center'; g.textBaseline='middle';
        if(p.big){ g.font='900 '+Math.round(30+Math.sin(Math.min(1,f*4)*Math.PI)*10)+'px system-ui'; g.fillText(p.txt, q[0], q[1]); }
        else { g.font='900 15px ui-rounded,system-ui,sans-serif'; g.lineWidth=4; g.strokeStyle='#2a0b3a'; g.strokeText(p.txt, q[0], q[1]); g.fillStyle=p.c; g.fillText(p.txt, q[0], q[1]); }
        g.globalAlpha=1; return true; });
    };
    V.dispose=()=>{ try{ ENT.forEach(O=>dropEnt(O)); Object.values(ghosts).forEach(G=>{ if(G.C) G.C.dispose(); }); if(V.arena) DP3.disposeTree(V.arena); }catch(e){} try{ VW.dispose(); ov.remove(); }catch(e){} V.ok=false; };
    V.fit();
    return V; }

  // ---------- Kartenbilder mit den Blender-Figuren (Three.js, offscreen) ----------
  function cd3Portraits(done){ if(typeof DP3==='undefined' || !DP3 || !DP3.webgl2){ done&&done(false); return; }
    DP3.charLoad().then(()=>{ try{
      const THREE=DP3.THREE, W=240, H=288, host=document.createElement('div'); host.style.cssText='position:fixed;left:-9999px;top:0;width:'+W+'px;height:'+H+'px;';
      document.body.appendChild(host);
      const VW=DP3.view(host,{fov:30, near:0.05, far:40, alpha:true, keep:true, post:false, w:W, h:H, cls:'dp3cv'}); const sc=VW.scene; VW.renderer.setClearColor(0x000000,0);
      sc.environment=DP3.env(VW.renderer); sc.environmentIntensity=0.7;
      const key=new THREE.DirectionalLight(0xfff0e0,2.4); key.position.set(1.5,3,3); sc.add(key); const rim=new THREE.DirectionalLight(0x8fb4ff,1.6); rim.position.set(-2,2,-2); sc.add(rim); sc.add(new THREE.HemisphereLight(0xffffff,0x334455,0.5));
      const shot=(objs, eye, tgt, fov)=>{ objs.forEach(o=>sc.add(o)); VW.camera.fov=fov||30; VW.camera.aspect=W/H; VW.camera.updateProjectionMatrix(); VW.camera.position.set(...eye); VW.camera.lookAt(...tgt); VW.renderer.render(sc, VW.camera); const u=VW.canvas.toDataURL('image/png'); objs.forEach(o=>sc.remove(o)); return u; };
      const mk=(card, anim, t, x, z, ry, s)=>{ const C=DP3.charMake(cd3Look(card,0),{anim}); C.play(anim,0, anim!=='idle'); C.mixer.update(t||0); C.root.position.set(x||0,0,z||0); C.root.rotation.y=ry||0; C.root.scale.setScalar(s||1); C.mixer.update(0.0001); return C; };
      const out={};
      { const A=[mk('skel','attack',0.35,-0.45,-0.4,0.4,0.85), mk('skel','idle',0,0.5,-0.35,-0.3,0.85), mk('skel','attack',0.4,0.02,0.15,0.1,0.9)]; out.skel=shot(A.map(c=>c.root),[0,1.25,2.9],[0,0.85,0],32); A.forEach(c=>c.dispose()); }
      { const A=[mk('arch','shoot',0.4,0.55,-0.7,-0.25), mk('arch','shoot',0.4,-0.12,0,0.2)]; out.arch=shot(A.map(c=>c.root),[0.2,1.6,2.3],[0,1.3,0],34); A.forEach(c=>c.dispose()); }
      { const A=[mk('knight','thrust',0.3,0,0,0.3)]; out.knight=shot(A.map(c=>c.root),[0.2,1.55,2.3],[0,1.2,0],36); A.forEach(c=>c.dispose()); }
      { const A=[mk('giant','smash',0.25,0,0,0.25,1.15)]; out.giant=shot(A.map(c=>c.root),[0,1.85,2.4],[0,1.5,0],40); A.forEach(c=>c.dispose()); }
      { const A=[mk('mage','cast',0.45,0,0,0.3)]; out.mage=shot(A.map(c=>c.root),[0,1.7,2.2],[0,1.45,0],36); A.forEach(c=>c.dispose()); }
      { const A=[mk('mega','attack',0.3,0,0,-0.35,1.1)]; out.mega=shot(A.map(c=>c.root),[0,1.75,2.5],[0,1.45,0],38); A.forEach(c=>c.dispose()); }
      VW.dispose(); host.remove();
      Object.assign(CD_IMG, out); done&&done(true);
    }catch(e){ console.warn('cd3Portraits', e); done&&done(false); } }).catch(()=>done&&done(false)); }
