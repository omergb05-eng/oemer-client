  // =====================================================================================
  // ============ HAUS 3D v3 – Three.js (PBR, weiche Schatten, SAO, Bloom, Greifen & Posen) ============
  // =====================================================================================
  // Gleiche Schnittstelle wie hz3dCreate (alte Engine bleibt als Fallback für Geräte ohne WebGL2).
  const HZ3_FS=0.66;                       // Figuren-Maßstab (Blender-Modell ist 1,84 m groß)
  function hzT3Create(o){
    if(typeof DP3==='undefined' || !DP3 || !DP3.webgl2) return hz3dCreate(o);
    const THREE=DP3.THREE, T3=DP3.T3, R={on:false, ok:false};
    let V; try{ V=DP3.view(o.stage, {fov:52, near:0.08, far:320, cls:'rr3 dp3cv', ssr:true, ssrDist:5, aoI:0.018, aoScale:4.5, aoR:18, bloomS:0.25, keep:!!o.keep}); }catch(e){ return hz3dCreate(o); }
    R.ok=true; R.three=true;
    const cv=V.canvas, sc=V.scene, cam3=V.camera, W=HZ_W, H=HZ_H, wx=gx=>gx+0.5-W/2, wz=gy=>gy+0.5-H/2;
    const accent=o.accent||'#4a6fd1';
    // ---------- Licht & Himmel ----------
    const hemi=new THREE.HemisphereLight(0xdcecff, 0x55603f, 0.5); sc.add(hemi);
    const sun=new THREE.DirectionalLight(0xfff1dc, 2.4); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); const sh=sun.shadow.camera; sh.left=-19; sh.right=19; sh.top=19; sh.bottom=-19; sh.near=1; sh.far=80; sun.shadow.bias=-0.00035; sun.shadow.normalBias=0.02; sun.shadow.radius=3;
    sc.add(sun); sc.add(sun.target);
    sc.environment=DP3.env(V.renderer); sc.environmentIntensity=0.5;
    sc.background=new THREE.Color('#9fd3ff'); sc.fog=new THREE.Fog(0x9fd3ff, 45, 150);
    const PL=[0,1,2,3].map(()=>{ const l=new THREE.PointLight(0xffd29a, 0, 7, 1.6); sc.add(l); return l; });
    // ---------- Gruppen ----------
    const root=new THREE.Group(); sc.add(root);
    let GG={}, lamps=[], sprites=[], items=[], windowsMat=null, bulbMat=null, waterMat=null, batch=null; const mixers=[];
    const figs=new Map();
    const grp=n=>{ const g=new THREE.Group(); g.name=n; root.add(g); return g; };
    // ---------- Materialien ----------
    const MAT={};
    const mstd=(k,p)=>MAT[k]||(MAT[k]=new THREE.MeshStandardMaterial(p));
    // ---------- Hilfen ----------
    function worldUV(g, s){ s=s||1; const p=g.attributes.position, n=g.attributes.normal, uv=new Float32Array(p.count*2);
      for(let i=0;i<p.count;i++){ const ax=Math.abs(n.getX(i)), ay=Math.abs(n.getY(i)), az=Math.abs(n.getZ(i)); let u,v;
        if(ay>=ax && ay>=az){ u=p.getX(i); v=p.getZ(i); } else if(ax>=az){ u=p.getZ(i); v=p.getY(i); } else { u=p.getX(i); v=p.getY(i); }
        uv[i*2]=u*s; uv[i*2+1]=v*s; }
      g.setAttribute('uv', new THREE.BufferAttribute(uv,2)); return g; }
    function Batch(){ const P={}; return {
      box(m,cx,y0,cz,sx,sy,sz,ry){ const g=new THREE.BoxGeometry(sx,sy,sz); g.translate(0,sy/2,0); if(ry) g.rotateY(ry); g.translate(cx,y0,cz); (P[m]=P[m]||[]).push(g); },
      geo(m,g){ (P[m]=P[m]||[]).push(g); },
      build(group, mats, uvs){ for(const m in P){ let g=T3.BufferGeometryUtils.mergeGeometries(P[m].map(x=>x.index?x.toNonIndexed():x), false); if(!g) continue; if(uvs && uvs[m]) worldUV(g, uvs[m]); const mesh=new THREE.Mesh(g, mats[m]); mesh.castShadow=m!=='glass'; mesh.receiveShadow=true; mesh.userData.own=1; group.add(mesh); P[m].forEach(x=>x.dispose()); } } }; }
    function quadGeo(list){ // list: [x0,z0,x1,z1,y,u0,v0,u1,v1]
      const n=list.length, pos=new Float32Array(n*18), nor=new Float32Array(n*18), uv=new Float32Array(n*12);
      list.forEach((q,i)=>{ const [x0,z0,x1,z1,y,u0,v0,u1,v1]=q; const P=[[x0,z1],[x1,z1],[x1,z0],[x0,z1],[x1,z0],[x0,z0]], U=[[u0,v1],[u1,v1],[u1,v0],[u0,v1],[u1,v0],[u0,v0]];
        for(let k=0;k<6;k++){ pos.set([P[k][0],y,P[k][1]],i*18+k*3); nor.set([0,1,0],i*18+k*3); uv.set(U[k],i*12+k*2); } });
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.BufferAttribute(nor,3)); g.setAttribute('uv',new THREE.BufferAttribute(uv,2)); return g; }
    // ---------- Boden-Atlanten (Canvas → Farbe, Normal, Rauheit) ----------
    const PAT={};
    function pat(kind){ if(PAT[kind]) return PAT[kind]; const S=128, c=DP3.cvs(S,S), g=c.getContext('2d'), R=DP3.rng(kind.length*131+7), n=DP3.vnoise(16, kind.length*9+3), id=g.createImageData(S,S), d=id.data;
      for(let y=0;y<S;y++) for(let x=0;x<S;x++){ const v=DP3.fbm(n, x/S*16, y/S*16, 4), r=R(), i=(y*S+x)*4; let a=v, b=r; d[i]=a*255; d[i+1]=b*255; d[i+2]=128; d[i+3]=255; }
      g.putImageData(id,0,0); return (PAT[kind]=c); }
    function cellDraw(g, h, x0, y0, S, t, col, R){ // g: Farbe, h: Höhe(grau)
      const C=new THREE.Color(col), hex=k=>'#'+C.clone().multiplyScalar(k).getHexString();
      const rect=(cx,x,y,w,hh,k,hv)=>{ g.fillStyle=hex(k); g.fillRect(x0+x*S,y0+y*S,w*S,hh*S); if(hv!=null){ h.fillStyle='rgb('+hv+','+hv+','+hv+')'; h.fillRect(x0+x*S,y0+y*S,w*S,hh*S); } };
      g.fillStyle=hex(1); g.fillRect(x0,y0,S,S); h.fillStyle='#808080'; h.fillRect(x0,y0,S,S);
      if(t==='wood'||t==='deck'){ const n=t==='deck'?5:4; for(let k=0;k<n;k++){ const off=((R()*0.6)); rect(0,0,k/n,1,1/n-0.012,0.9+R()*0.18,150); g.fillStyle=hex(0.62); g.fillRect(x0+off*S,y0+(k/n)*S,1.5,S/n); h.fillStyle='#303030'; h.fillRect(x0,y0+((k+1)/n)*S-S*0.012,S,S*0.012); h.fillRect(x0+off*S,y0+(k/n)*S,1.5,S/n);
          g.globalAlpha=0.14; for(let q=0;q<5;q++){ g.fillStyle=hex(0.7); g.fillRect(x0, y0+(k/n+R()*0.9/n)*S, S, 1); } g.globalAlpha=1; } }
      else if(t==='tile'||t==='checker'||t==='tiles'){ const n=2; for(let a=0;a<n;a++) for(let b=0;b<n;b++){ const dark=t==='checker'&&(a+b)%2; rect(0,a/n+0.012,b/n+0.012,1/n-0.024,1/n-0.024,dark?0.14:(0.96+R()*0.07),170); } }
      else if(t==='marble'){ g.save(); g.beginPath(); g.rect(x0,y0,S,S); g.clip(); g.globalAlpha=0.35; g.strokeStyle=hex(0.72); g.lineWidth=1.2; for(let q=0;q<3;q++){ g.beginPath(); g.moveTo(x0+R()*S,y0); g.bezierCurveTo(x0+R()*S,y0+S*0.3,x0+R()*S,y0+S*0.7,x0+R()*S,y0+S); g.stroke(); } g.restore(); g.globalAlpha=1; h.fillStyle='#606060'; h.fillRect(x0,y0,S,1); h.fillRect(x0,y0,1,S); }
      else if(t==='carpet'){ g.globalAlpha=0.5; g.drawImage(pat('carpet'),x0,y0,S,S); g.globalAlpha=1; g.fillStyle=hex(1); g.globalCompositeOperation='multiply'; g.fillRect(x0,y0,S,S); g.globalCompositeOperation='source-over'; h.drawImage(pat('carpet'),x0,y0,S,S); }
      else if(t==='grass'){ g.globalAlpha=0.55; g.drawImage(pat('grass'),x0,y0,S,S); g.globalAlpha=1; g.globalCompositeOperation='multiply'; g.fillStyle=hex(1.05); g.fillRect(x0,y0,S,S); g.globalCompositeOperation='source-over'; h.drawImage(pat('grass'),x0,y0,S,S); }
      else if(t==='sand'||t==='gravel'||t==='concrete'){ g.globalAlpha=t==='gravel'?0.7:0.35; g.drawImage(pat(t),x0,y0,S,S); g.globalAlpha=1; g.globalCompositeOperation='multiply'; g.fillStyle=hex(1); g.fillRect(x0,y0,S,S); g.globalCompositeOperation='source-over'; h.globalAlpha=0.8; h.drawImage(pat(t),x0,y0,S,S); h.globalAlpha=1; }
      else if(t==='path'){ cellDraw(g,h,x0,y0,S,'grass','#5ea94a',R); for(const [a,b,w,hh] of [[0.04,0.06,0.44,0.42],[0.52,0.48,0.44,0.42],[0.54,0.04,0.4,0.36],[0.06,0.52,0.42,0.4]]){ g.fillStyle=hex(0.94+R()*0.12); g.beginPath(); g.roundRect?g.roundRect(x0+a*S,y0+b*S,w*S,hh*S,S*0.08):g.rect(x0+a*S,y0+b*S,w*S,hh*S); g.fill(); h.fillStyle='#c0c0c0'; h.beginPath(); h.roundRect?h.roundRect(x0+a*S,y0+b*S,w*S,hh*S,S*0.08):h.rect(x0+a*S,y0+b*S,w*S,hh*S); h.fill(); } }
      else if(t==='water'){ g.fillStyle=hex(1); g.fillRect(x0,y0,S,S); }
    }
    function atlas(cols, rows, S, cellFn){ const c=DP3.cvs(cols*S, rows*S), g=c.getContext('2d'), hc=DP3.cvs(cols*S, rows*S), h=hc.getContext('2d'), rc=DP3.cvs(cols,rows), rg=rc.getContext('2d');
      for(let y=0;y<rows;y++) for(let x=0;x<cols;x++){ const r=cellFn(x,y); if(!r) continue; cellDraw(g,h,x*S,y*S,S,r.t,r.c,DP3.rng(x*97+y*13+1)); const rv=Math.round((r.rough==null?0.8:r.rough)*255); rg.fillStyle='rgb('+rv+','+rv+','+rv+')'; rg.fillRect(x,y,1,1); }
      const id=h.getImageData(0,0,cols*S,rows*S).data, Hf=new Float32Array(cols*S*rows*S); for(let i=0;i<Hf.length;i++) Hf[i]=id[i*4]/255;
      const map=DP3.ctex(c,true); map.wrapS=map.wrapT=THREE.ClampToEdgeWrapping; const nm=DP3.ctex(DP3.nrmCanvas(Hf, cols*S, rows*S, 3.5),false); nm.wrapS=nm.wrapT=THREE.ClampToEdgeWrapping;
      const rm=new THREE.CanvasTexture(rc); rm.magFilter=THREE.NearestFilter; rm.minFilter=THREE.NearestFilter; rm.wrapS=rm.wrapT=THREE.ClampToEdgeWrapping;
      return {map, normalMap:nm, roughnessMap:rm}; }
    const ACache={};
    const FL_R={wood:0.5, marble:0.1, tile:0.22, carpet:0.95, concrete:0.85, grass:0.9, sand:0.95, checker:0.15, plain:0.55, water:0.06};
    const GR_T={'0':'grass','1':'path','2':'deck','3':'sand','4':'water','5':'grass','6':'gravel','7':'tiles'};
    // ---------- Haus bauen ----------
    function clearRoot(){ mixers.length=0; DP3.disposeTree(root); while(root.children.length) root.remove(root.children[0]); items=[]; lamps=[]; sprites=[]; batch=null; GG={}; }
    function furnGroup(k, rot, C){ const G=DP3.smoothG(); hzFurn(G, k, 0, 0, 0, C); return DP3.r3gMesh(G); }
    function build(){
      const I=o.getI(); clearRoot(); const fo=I.fo||{};
      const wallC=RE_WALLC[I.w||0]||RE_WALLC[0], outC=I.o||'#f4efe6', roofC=I.rf||'#7a3b2e';
      GG.ground=grp('ground'); GG.house=grp('house'); GG.iw=grp('iw'); GG.roof=grp('roof'); GG.furn=grp('furn'); GG.water=grp('water'); GG.spr=grp('spr');
      GG.side=[grp('s0'),grp('s1'),grp('s2'),grp('s3')];
      const C={accent, lamps, sprites, tex:c=>{ const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }, art:I.a};
      // Umgebung: Wiese, Gehweg & Straße
      const gm=new THREE.MeshStandardMaterial({color:'#5aa548', roughness:0.95, map:DP3.ctex(pat('grass'),false,40), normalMap:DP3.trep(DP3.tex('bumpy',256),40)}); gm.map.colorSpace=THREE.NoColorSpace;
      gm.onBeforeCompile=sh=>{ sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#ifdef USE_MAP\n vec4 tc=texture2D(map,vMapUv); diffuseColor.rgb*=0.78+0.4*tc.r;\n#endif'); };
      const big=new THREE.Mesh(new THREE.PlaneGeometry(240,240), gm); big.rotation.x=-Math.PI/2; big.position.y=-0.045; big.receiveShadow=true; GG.ground.add(big);
      const road=new THREE.Mesh(new THREE.PlaneGeometry(240,4.8), new THREE.MeshStandardMaterial({color:'#3b3e44', roughness:0.85, normalMap:DP3.trep(DP3.tex('stone',256),60,1.2)})); road.rotation.x=-Math.PI/2; road.position.set(0,-0.035,H/2+4); road.receiveShadow=true; GG.ground.add(road);
      const walk=new THREE.Mesh(new THREE.BoxGeometry(240,0.06,1.6), new THREE.MeshStandardMaterial({color:'#d6d2c8', roughness:0.8, normalMap:DP3.tex('plaster',256)})); walk.position.set(0,-0.03,H/2+0.8); walk.receiveShadow=true; GG.ground.add(walk);
      const lines=new Batch(); for(let x=-110;x<110;x+=2.4) lines.box('w', x,-0.03,H/2+4,1.2,0.005,0.12); lines.build(GG.ground,{w:mstd('line',{color:'#f2f2f2',roughness:0.6})});
      for(let k=0;k<8;k++){ const sx=k%2?-1:1, zz=-H/2+2+k*4.2; const t=furnGroup('u',0,C); if(t){ t.position.set(sx*(W/2+2.5+(k%3)),0,zz); t.rotation.y=k; GG.ground.add(t); } }
      // Grundstück (ohne Haus & Pool) mit Atlas
      const gKey=(Array.isArray(I.gf)?I.gf.join(''):I.gf); if(ACache.gKey!==gKey){ ACache.gKey=gKey; ACache.GA=null; }
      const S=40, GA=ACache.GA||(ACache.GA=atlas(W, H, S, (x,y)=>{ if(hzIn(x,y)) return null; if(hzRing(x,y)) return {t:'path', c:'#cfc6b4', rough:0.8}; const g=I.gf[y*W+x]; const gd=HZ_GROUND[parseInt(g,16)]||HZ_GROUND[0]; return {t:GR_T[g]||'grass', c:gd.c, rough:g==='7'?0.25:g==='2'?0.55:0.9}; }));
      const gq=[]; for(let y=0;y<H;y++) for(let x=0;x<W;x++){ if(hzIn(x,y)) continue; if(!hzRing(x,y) && I.gf[y*W+x]==='4') continue; const X=wx(x), Z=wz(y); gq.push([X-0.5,Z-0.5,X+0.5,Z+0.5,0,x/W,1-y/H,(x+1)/W,1-(y+1)/H]); }
      const gmat=new THREE.MeshStandardMaterial({map:GA.map, normalMap:GA.normalMap, roughnessMap:GA.roughnessMap, roughness:1, metalness:0}); GA.map.flipY=false; GA.normalMap.flipY=false; GA.roughnessMap.flipY=false;
      const gfix=gq.map(q=>[q[0],q[1],q[2],q[3],q[4],q[5],1-q[6],q[7],1-q[8]]);
      const gmesh=new THREE.Mesh(quadGeo(gfix), gmat); gmesh.receiveShadow=true; gmesh.userData.own=1; GG.ground.add(gmesh); V.selects.length=0;
      // Blumenbeete, Ring-Sockel, Tür-Stufe
      const deco=DP3.smoothG();
      for(let y=0;y<H;y++) for(let x=0;x<W;x++){ if(hzIn(x,y)) continue; const X=wx(x), Z=wz(y);
        if(hzRing(x,y)){ if(hzIsDoor(x,y)){ deco.box(X,-0.02,Z,1,0.08,1,'#d9d2c3'); deco.box(X,-0.02,Z+0.35,0.9,0.04,0.3,'#cfc6b4'); } else if((x+y)%3===0) deco.ellip(X,0.14,Z,0.22,0.17,0.22,(x*7+y)%2?'#3f8f3a':'#4a9b42',12); continue; }
        const g=I.gf[y*W+x];
        if(g==='5'){ for(let q=0;q<6;q++){ const a=X-0.38+((q*37+x*13)%76)/100, b=Z-0.38+((q*53+y*7)%76)/100; deco.tube([a,0,b],[a,0.18,b],0.007,0.006,'#2e8b3a',5); deco.ellip(a,0.2,b,0.045,0.03,0.045,['#ff6fae','#ffd60a','#ff4d4d','#b14dff','#ffffff'][(q+x+y)%5],10); } } }
      const dm=DP3.r3gMesh(deco); if(dm) GG.ground.add(dm);
      // Gartenzaun
      const fb=new Batch(), fx=W/2, fz=H/2;
      for(let x=0;x<W;x++){ const X=wx(x); if(x===HZ_DOOR[0]){ fb.box('f',X-0.5,0,fz,0.12,0.95,0.12); fb.box('f',X+0.5,0,fz,0.12,0.95,0.12); continue; }
        for(const zz of [-fz,fz]){ fb.box('f',X,0.25,zz,1,0.05,0.04); fb.box('f',X,0.55,zz,1,0.05,0.04); for(const q of [-0.25,0.25]) fb.box('f',X+q,0,zz,0.08,0.72,0.03); } }
      for(let y=0;y<H;y++){ const Z=wz(y); for(const xx of [-fx,fx]){ fb.box('f',xx,0.25,Z,0.04,0.05,1); fb.box('f',xx,0.55,Z,0.04,0.05,1); for(const q of [-0.25,0.25]) fb.box('f',xx,0,Z+q,0.03,0.72,0.08); } }
      fb.build(GG.ground,{f:mstd('fence',{color:'#f6f6f2', roughness:0.45})});
      // Pool: Becken, Wände, Rand, Wasser
      const pb=new Batch(), pw=[]; const gfAt=(x,y)=>hzOk(x,y)&&!hzIn(x,y)&&!hzRing(x,y)?I.gf[y*W+x]:'x';
      for(let y=0;y<H;y++) for(let x=0;x<W;x++){ if(gfAt(x,y)!=='4') continue; const X=wx(x), Z=wz(y);
        pb.box('tile',X,-0.62,Z,1,0.06,1); pw.push([X-0.5,Z-0.5,X+0.5,Z+0.5,-0.09,0,0,1,1]);
        [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{ if(gfAt(x+dx,y+dy)==='4') return; const ex=X+dx*0.5, ez=Z+dy*0.5;
          pb.box('tile', ex-dx*0.03, -0.6, ez-dy*0.03, dx?0.06:1, 0.6, dy?0.06:1);
          pb.box('cope', ex+dx*0.08, 0, ez+dy*0.08, dx?0.2:1.08, 0.06, dy?0.2:1.08); }); }
      const tileM=mstd('pooltile',{color:'#8fdcf2', roughness:0.2, normalMap:DP3.tex('plaster',256)});
      pb.build(GG.ground,{tile:tileM, cope:mstd('cope',{color:'#f4f1ea', roughness:0.6, normalMap:DP3.tex('stone',256)})},{tile:2, cope:2});
      if(pw.length){ waterMat=new THREE.MeshPhysicalMaterial({color:'#2aa9d8', roughness:0.04, metalness:0, transparent:true, opacity:0.72, normalMap:DP3.tex('water',256), normalScale:new THREE.Vector2(0.35,0.35), clearcoat:1, clearcoatRoughness:0.05, envMapIntensity:1.4});
        waterMat.normalMap=DP3.trep(waterMat.normalMap,0.6);
        const wg=quadGeo(pw.map(q=>[q[0],q[1],q[2],q[3],q[4],(q[0]+W/2)*0.6,(q[1]+H/2)*0.6,(q[2]+W/2)*0.6,(q[3]+H/2)*0.6])); const wm=new THREE.Mesh(wg, waterMat); wm.userData.own=1; wm.renderOrder=3; GG.water.add(wm); V.selects.push(wm); } else waterMat=null;
      // Haus: Fundament + Böden (Atlas)
      const x0=wx(HZ_HX)-0.5, x1=x0+RE_RW, z0=wz(HZ_HY)-0.5, z1=z0+RE_RH, T=0.22;
      const hb=new Batch(); hb.box('found',(x0+x1)/2,-0.14,(z0+z1)/2,RE_RW+T*2+0.1,0.14,RE_RH+T*2+0.1);
      const fKey=(Array.isArray(I.f)?I.f.join(''):I.f); if(ACache.fKey!==fKey){ ACache.fKey=fKey; ACache.FA=null; }
      const FA=ACache.FA||(ACache.FA=atlas(RE_RW, RE_RH, 64, (i,j)=>{ const F=RE_FLOORS[parseInt(I.f[j*RE_RW+i],16)||0]||RE_FLOORS[0]; return {t:F.t==='plain'?'plain':F.t, c:F.c, rough:FL_R[F.t]==null?0.6:FL_R[F.t]}; }));
      FA.map.flipY=false; FA.normalMap.flipY=false; FA.roughnessMap.flipY=false;
      const fq=[]; for(let j=0;j<RE_RH;j++) for(let i=0;i<RE_RW;i++){ const X=wx(HZ_HX+i), Z=wz(HZ_HY+j); fq.push([X-0.5,Z-0.5,X+0.5,Z+0.5,0.02,i/RE_RW,j/RE_RH,(i+1)/RE_RW,(j+1)/RE_RH]); }
      const fmesh=new THREE.Mesh(quadGeo(fq), new THREE.MeshStandardMaterial({map:FA.map, normalMap:FA.normalMap, roughnessMap:FA.roughnessMap, roughness:1, metalness:0, envMapIntensity:1.2})); fmesh.receiveShadow=true; fmesh.userData.own=1; GG.house.add(fmesh); V.selects.push(fmesh);
      hb.build(GG.house,{found:mstd('found',{color:'#d9d2c3', roughness:0.8, normalMap:DP3.tex('stone',256)})},{found:2});
      // Wände
      const plaster=DP3.tex('plaster',256);
      const mOut=new THREE.MeshStandardMaterial({color:outC, roughness:0.85, normalMap:plaster, normalScale:new THREE.Vector2(0.5,0.5)}), mIn=new THREE.MeshStandardMaterial({color:wallC, roughness:0.9, normalMap:plaster, normalScale:new THREE.Vector2(0.25,0.25)});
      const mTrim=mstd('trim',{color:'#f6f4ef', roughness:0.4}), mDoor=mstd('door',{color:'#7a4a24', roughness:0.5, normalMap:DP3.tex('leather',256)}), mGold=mstd('gold',{color:'#d4a017', roughness:0.25, metalness:1}), mDark=mstd('dark',{color:'#2b2b2b', roughness:0.5});
      windowsMat=new THREE.MeshPhysicalMaterial({color:'#bfe3ff', roughness:0.04, metalness:0.1, transparent:true, opacity:0.35, emissive:'#ffcf7a', emissiveIntensity:0, envMapIntensity:1.6});
      const mBulb=new THREE.MeshStandardMaterial({color:'#fff3cf', emissive:'#ffd68a', emissiveIntensity:0.4}); bulbMat=mBulb;
      const roofM=new THREE.MeshStandardMaterial({color:roofC, roughness:0.75, normalMap:DP3.tex('stone',256), side:THREE.DoubleSide}); const WM={out:mOut, in:mIn, trim:mTrim, door:mDoor, gold:mGold, glass:windowsMat, dark:mDark, bulb:mBulb, roof:roofM};
      const seg=(B,cx,cz,along,y0,h,dir)=>{ const off=dir*(T/2); if(along==='x'){ B.box('in',cx,y0,cz+dir*0.03,1,h,0.06); B.box('out',cx,y0,cz+off+dir*0.03,1,h,T-0.06); } else { B.box('in',cx+dir*0.03,y0,cz,0.06,h,1); B.box('out',cx+off+dir*0.03,y0,cz,T-0.06,h,1); } };
      for(let side=0;side<4;side++){ const B=new Batch(), n=side<2?RE_RW:RE_RH;
        for(let k=0;k<n;k++){ let cx,cz,al,dir; if(side===0){ cx=x0+k+0.5; cz=z0; al='x'; dir=-1; } else if(side===1){ cx=x0+k+0.5; cz=z1; al='x'; dir=1; } else if(side===2){ cx=x0; cz=z0+k+0.5; al='z'; dir=-1; } else { cx=x1; cz=z0+k+0.5; al='z'; dir=1; }
          const door=side===1 && k===5, win=!door && k%3===1;
          if(door){ seg(B,cx,cz,al,HZ_DOORH,HZ_WALL-HZ_DOORH,dir); for(const s of [-0.47,0.47]) B.box('trim',cx+s,0,cz+dir*0.1,0.06,HZ_DOORH,T+0.02);
            B.box('door',cx-0.44,0,cz-0.45,0.05,HZ_DOORH-0.04,0.86); B.box('gold',cx-0.4,0.68,cz-0.2,0.04,0.04,0.04);
            B.box('dark',cx,HZ_DOORH+0.04,cz+dir*0.42,1.3,0.06,0.62); for(const s of [-0.62,0.62]){ B.box('dark',cx+s,0.98,cz+dir*0.24,0.08,0.2,0.08); B.box('bulb',cx+s,1.0,cz+dir*0.27,0.05,0.12,0.05); lamps.push({x:cx+s,y:1.15,z:cz+dir*0.75,c:[1,0.8,0.45],k:0.6,lamp:1}); } continue; }
          if(win){ seg(B,cx,cz,al,0,0.5,dir); seg(B,cx,cz,al,1.3,HZ_WALL-1.3,dir);
            if(al==='x'){ B.box('glass',cx,0.5,cz+dir*T/2,0.98,0.8,0.03); B.box('trim',cx,0.47,cz+dir*(T+0.03),1.06,0.04,0.12); for(const s of [-0.47,0,0.47]) B.box('trim',cx+s,0.5,cz+dir*(T-0.02),0.05,0.8,0.05); B.box('trim',cx,0.88,cz+dir*(T-0.02),0.96,0.04,0.05); }
            else { B.box('glass',cx+dir*T/2,0.5,cz,0.03,0.8,0.98); B.box('trim',cx+dir*(T+0.03),0.47,cz,0.12,0.04,1.06); for(const s of [-0.47,0,0.47]) B.box('trim',cx+dir*(T-0.02),0.5,cz+s,0.05,0.8,0.05); B.box('trim',cx+dir*(T-0.02),0.88,cz,0.05,0.04,0.96); }
            continue; }
          seg(B,cx,cz,al,0,HZ_WALL,dir); }
        if(side<2) B.box('trim',(x0+x1)/2,0,(side?z1:z0)+(side?1:-1)*(T+0.02),RE_RW+0.5,0.12,0.04); else B.box('trim',(side===3?x1:x0)+(side===3?1:-1)*(T+0.02),0,(z0+z1)/2,0.04,0.12,RE_RH+0.5);
        if(side===2) for(const b of [z0,z1]) B.box('out',x0-T/2,0,b+(b===z0?-1:1)*T/2,T+0.04,HZ_WALL+0.02,T+0.04);
        if(side===3) for(const b of [z0,z1]) B.box('out',x1+T/2,0,b+(b===z0?-1:1)*T/2,T+0.04,HZ_WALL+0.02,T+0.04);
        B.build(GG.side[side], WM, {out:2, in:2}); }
      // Dach
      buildRoof(I, x0,x1,z0,z1,T, roofM, mOut);
      // Innenwände & Türen
      const iB=new Batch();
      for(let j=0;j<RE_RH;j++) for(let i=0;i<RE_RW;i++){ const k=I.i[j*RE_RW+i]; if(k!=='W' && k!=='D') continue; const X=wx(HZ_HX+i), Z=wz(HZ_HY+j);
        const isW=(a,b)=>{ if(a<0||b<0||a>=RE_RW||b>=RE_RH) return true; const q=I.i[b*RE_RW+a]; return q==='W'||q==='D'; };
        if(k==='W'){ const th=0.16; iB.box('in',X,0,Z,th,HZ_WALL,th); if(isW(i-1,j)) iB.box('in',X-0.29,0,Z,0.42,HZ_WALL,th); if(isW(i+1,j)) iB.box('in',X+0.29,0,Z,0.42,HZ_WALL,th); if(isW(i,j-1)) iB.box('in',X,0,Z-0.29,th,HZ_WALL,0.42); if(isW(i,j+1)) iB.box('in',X,0,Z+0.29,th,HZ_WALL,0.42); iB.box('trim',X,HZ_WALL,Z,th+0.02,0.03,th+0.02); continue; }
        const vert=(isW(i,j-1)&&isW(i,j+1)&&!(isW(i-1,j)&&isW(i+1,j)));
        if(vert){ iB.box('in',X,HZ_DOORH,Z,0.16,HZ_WALL-HZ_DOORH,1); for(const s of [-0.47,0.47]) iB.box('trim',X,0,Z+s,0.2,HZ_DOORH,0.06); iB.box('door',X+0.4,0,Z-0.44,0.8,HZ_DOORH-0.04,0.05); }
        else { iB.box('in',X,HZ_DOORH,Z,1,HZ_WALL-HZ_DOORH,0.16); for(const s of [-0.47,0.47]) iB.box('trim',X+s,0,Z,0.06,HZ_DOORH,0.2); iB.box('door',X-0.44,0,Z+0.4,0.05,HZ_DOORH-0.04,0.8); } }
      iB.build(GG.iw, WM, {in:2});
      // Möbel: einzeln gebaut (für Greifen), danach zu einem Stapel je Material zusammengefasst
      const addItem=(k,gx,gy,rot)=>{ const key=gx+','+gy, f=fo[key]||[0,0,0], X=wx(gx), Z=wz(gy), ry=rot*Math.PI/2+(f[2]||0);
        const it={k, gx, gy, rot, key, dx:f[0]||0, dz:f[1]||0, dr:f[2]||0, X, Z, ry, obj:null, prem:HZ3_PREM[k]};
        const l0=lamps.length, s0=sprites.length;
        if(it.prem){ it.obj=new THREE.Group(); const fbk=furnGroup(it.prem.fb, 0, C); if(fbk){ fbk.userData.fb=1; it.obj.add(fbk); }
          hz3Prem(it.prem.f).then(scn=>{ if(!R.on && !R.building) return; const m=scn.clone(true); const bb=new THREE.Box3().setFromObject(m), sz=bb.getSize(new THREE.Vector3()); const s=it.prem.s/Math.max(sz.x,sz.z,0.01);
            m.scale.setScalar(s); m.position.set(-(bb.min.x+bb.max.x)/2*s, -bb.min.y*s, -(bb.min.z+bb.max.z)/2*s); m.traverse(x=>{ if(x.isMesh){ x.castShadow=true; x.receiveShadow=true; } });
            it.obj.children.filter(c=>c.userData.fb).forEach(c=>it.obj.remove(c)); it.obj.add(m); it.loaded=true; }).catch(()=>{}); }
        else if(k==='8'){ it.obj=new THREE.Group(); const ph=new THREE.Mesh(new THREE.BoxGeometry(0.6,0.6,0.6).translate(0,0.3,0), new THREE.MeshStandardMaterial({color:'#8b5cf6', roughness:0.4, transparent:true, opacity:0.55})); ph.userData.fb=1; ph.userData.own=1; it.obj.add(ph);
          const gid=(I.cg||{})[key]; if(gid) dpGlbGet(gid).then(rec=>{ if(!rec) return; const L=DP3.loader(); L.parse(rec.buf,'',g=>{ const m=g.scene; const bb=new THREE.Box3().setFromObject(m), sz=bb.getSize(new THREE.Vector3()); const s=0.95/Math.max(sz.x,sz.z,sz.y*0.6,0.01);
            m.scale.setScalar(s); m.position.set(-(bb.min.x+bb.max.x)/2*s, -bb.min.y*s, -(bb.min.z+bb.max.z)/2*s); m.traverse(x=>{ if(x.isMesh){ x.castShadow=true; x.receiveShadow=true; } }); it.obj.children.filter(c=>c.userData.fb).forEach(c=>it.obj.remove(c)); it.obj.add(m);
            if(g.animations && g.animations.length){ const mx=new THREE.AnimationMixer(m); g.animations.forEach(a=>mx.clipAction(a).play()); mixers.push(mx); } it.loaded=true; }, ()=>{}); }).catch(()=>{}); }
        else it.obj=furnGroup(k, 0, C);
        if(!it.obj) return;
        it.obj.position.set(X+it.dx, 0, Z+it.dz); it.obj.rotation.y=ry; it.obj.updateMatrixWorld(true);
        // Lampen/Sprites des Möbels in Welt-Koordinaten drehen
        const cs=Math.cos(ry), sn=Math.sin(ry);
        for(let q=l0;q<lamps.length;q++){ const L=lamps[q], lx=L.x, lz=L.z; L.x=X+it.dx+lx*cs+lz*sn; L.z=Z+it.dz-lx*sn+lz*cs; }
        for(let q=s0;q<sprites.length;q++){ const P=sprites[q], lx=P.x, lz=P.z; P.x=X+it.dx+lx*cs+lz*sn; P.z=Z+it.dz-lx*sn+lz*cs; if(P.fixed) P.ry=(P.ry||0)+ry; }
        it.box=new THREE.Box3().setFromObject(it.obj); if(it.box.isEmpty()) it.box.setFromCenterAndSize(new THREE.Vector3(X,0.4,Z), new THREE.Vector3(0.8,0.8,0.8));
        items.push(it); };
      for(let y=0;y<H;y++) for(let x=0;x<W;x++){ if(hzIn(x,y)||hzRing(x,y)) continue; const k=I.gi[y*W+x]; if(k && k!=='.') addItem(k,x,y,parseInt(I.gr[y*W+x])||0); }
      for(let j=0;j<RE_RH;j++) for(let i=0;i<RE_RW;i++){ const k=I.i[j*RE_RW+i]; if(!k||k==='.'||k==='W'||k==='D') continue; addItem(k,HZ_HX+i,HZ_HY+j,parseInt((I.r||'')[j*RE_RW+i])||0); }
      rebatch();
      // Sprites
      sprites.forEach(s=>{ let m; const tx=s.tex||DP3.emojiTex(s.ch);
        if(s.fixed){ m=new THREE.Mesh(new THREE.PlaneGeometry(1,1), new THREE.MeshStandardMaterial({map:tx, roughness:0.6, transparent:true, alphaTest:0.05})); m.rotation.y=s.ry||0; m.userData.own=1; }
        else { m=new THREE.Sprite(new THREE.SpriteMaterial({map:tx, transparent:true, depthWrite:false})); }
        m.position.set(s.x, s.y+(s.fixed?s.s/2:s.s*0.5), s.z); m.scale.set(s.s,s.s,1); m.userData.s=s; GG.spr.add(m); });
      R.stats0={items:items.length};
    }
    function rebatch(skip){ if(batch){ batch.traverse(x=>{ if(x.isMesh) x.geometry.dispose(); }); GG.furn.remove(batch); } batch=new THREE.Group(); const per={};
      items.forEach(it=>{ if(it===skip || it.prem || it.k==='8'){ if(it.obj.parent!==GG.furn) GG.furn.add(it.obj); return; } if(it.obj.parent) it.obj.parent.remove(it.obj); it.obj.updateMatrixWorld(true);
        it.obj.traverse(m=>{ if(!m.isMesh) return; const g=m.geometry.clone(); g.applyMatrix4(m.matrixWorld); (per[m.userData.cls]=per[m.userData.cls]||[]).push(g); }); });
      for(const cls in per){ const g=T3.BufferGeometryUtils.mergeGeometries(per[cls], false); per[cls].forEach(x=>x.dispose()); if(!g) continue; const m=new THREE.Mesh(g, DP3.mat(cls)); m.castShadow=cls!=='glass'; m.receiveShadow=true; m.userData.own=1; batch.add(m); }
      if(skip && skip.obj.parent!==GG.furn) GG.furn.add(skip.obj);
      GG.furn.add(batch); }
    function buildRoof(I,x0,x1,z0,z1,T,roofM,mOut){ const top=HZ_WALL, ov=0.38, RX0=x0-T-ov, RX1=x1+T+ov, RZ0=z0-T-ov, RZ1=z1+T+ov, cx=(x0+x1)/2, cz=(z0+z1)/2, rt=I.rt||'gable', rh=rt==='flat'?0:rt==='shed'?1.3:1.6;
      const pos=[], gab=[]; const quad=(a,b,c,d,arr)=>{ (arr||pos).push(...a,...b,...c,...a,...c,...d); }; const tri=(a,b,c,arr)=>{ (arr||pos).push(...a,...b,...c); };
      const B=new Batch();
      if(rt==='gable'){ const yE=top-0.12; quad([RX0,yE,RZ1],[RX0,yE,RZ0],[cx,top+rh,RZ0],[cx,top+rh,RZ1]); quad([RX1,yE,RZ0],[RX1,yE,RZ1],[cx,top+rh,RZ1],[cx,top+rh,RZ0]);
        for(const zz of [z0-T,z1+T]) tri([x0-T,top,zz],[x1+T,top,zz],[cx,top+rh*((x1-x0)/2+T)/((RX1-RX0)/2),zz],gab);
        B.box('dark',cx,top+rh-0.06,(RZ0+RZ1)/2,0.16,0.12,RZ1-RZ0); B.box('chim',x0+2,top+0.4,z0+3,0.5,1.5,0.5); B.box('dark',x0+2,top+1.9,z0+3,0.58,0.08,0.58); }
      else if(rt==='hip'){ const yE=top-0.12, hw=(RX1-RX0)/2, rz0=RZ0+hw*0.9, rz1=RZ1-hw*0.9, apex=top+rh;
        quad([RX0,yE,RZ1],[RX0,yE,RZ0],[cx,apex,rz0],[cx,apex,rz1]); quad([RX1,yE,RZ0],[RX1,yE,RZ1],[cx,apex,rz1],[cx,apex,rz0]); tri([RX0,yE,RZ0],[RX1,yE,RZ0],[cx,apex,rz0]); tri([RX1,yE,RZ1],[RX0,yE,RZ1],[cx,apex,rz1]);
        B.box('dark',cx,apex-0.06,(rz0+rz1)/2,0.16,0.12,rz1-rz0); }
      else if(rt==='shed'){ const yL=top-0.1, yH=top+rh; quad([RX0,yL,RZ1],[RX0,yL,RZ0],[RX1,yH,RZ0],[RX1,yH,RZ1]);
        for(const zz of [z0-T,z1+T]) tri([x0-T,top,zz],[x1+T,top,zz],[x1+T,top+rh*((x1+T)-RX0)/(RX1-RX0),zz],gab); quad([x1+T,top,z0-T],[x1+T,top,z1+T],[x1+T,top+rh*0.95,z1+T],[x1+T,top+rh*0.95,z0-T],gab); }
      else { B.box('flat',cx,top,cz,RX1-RX0-0.5,0.16,RZ1-RZ0-0.5); for(const [a,b,sx,sz] of [[cx,z0-T-0.1,RX1-RX0-0.5,0.14],[cx,z1+T+0.1,RX1-RX0-0.5,0.14]]) B.box('out',a,top+0.16,b,sx,0.32,sz); for(const xx of [x0-T-0.1,x1+T+0.1]) B.box('out',xx,top+0.16,cz,0.14,0.32,RZ1-RZ0-0.5);
        B.box('ac',cx-2,top+0.16,cz-3,1.0,0.5,0.7); B.box('solar',cx+2.5,top+0.16,cz+2,1.6,0.06,2.6); }
      const mk=(arr,mat)=>{ if(!arr.length) return; const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3)); g.computeVertexNormals(); worldUV(g,1.6); const m=new THREE.Mesh(g,mat); m.castShadow=true; m.receiveShadow=true; m.userData.own=1; GG.roof.add(m); };
      mk(pos, roofM); mk(gab, mOut);
      B.build(GG.roof,{dark:mstd('rdark',{color:new THREE.Color(roofM.color).multiplyScalar(0.6), roughness:0.7}), chim:mstd('chim',{color:'#9b4632', roughness:0.85, normalMap:DP3.tex('stone',256)}), flat:mstd('flat',{color:'#8d8d8d', roughness:0.9}), out:mOut, ac:mstd('ac',{color:'#c9d1d8', roughness:0.3, metalness:0.7}), solar:mstd('solar',{color:'#1f3b6e', roughness:0.15, metalness:0.6})},{chim:2});
    }
    // ---------- Figuren (Blender-GLB) ----------
    let charOK=false; DP3.charLoad().then(()=>{ charOK=true; }).catch(()=>{});
    const v3=new THREE.Vector3();
    function figFor(f){ let F=figs.get(f.key); const real=!!(f.look && f.look.real);
      if(real && !DP3.madReady()){ DP3.madLoad().catch(()=>{}); }
      const sig=JSON.stringify(f.look||{})+(real && DP3.madReady()?'#real':'')+(f.look && f.look.ext && DP3.extReady(f.look.ext)?'#ext':'');
      if(F && F.sig===sig) return F; if(!charOK) return null;
      const C=DP3.charMake(f.look||{}, {anim:'idle'}); if(!C) return null;
      if(F){ F.C.dispose(); } else F={ry:0, lx:null, ly:null, ph:0};
      F.C=C; F.sig=sig; C.root.scale.setScalar(HZ3_FS); root.add(C.root); figs.set(f.key,F); return F; }
    function figUpdate(F, w, t, dt){ const C=F.C; const gx=w.px!=null?w.px:w.x, gy=w.py!=null?w.py:w.y, X=wx(gx), Z=wz(gy);
      const dx=w.x-(F.lx==null?w.x:F.lx), dy=w.y-(F.ly==null?w.y:F.ly), sp=Math.hypot(dx,dy)/Math.max(dt,0.001); F.lx=w.x; F.ly=w.y;
      F.sp=F.sp==null?sp:F.sp+(sp-F.sp)*Math.min(1,dt*10);
      const pose=w.pose||null, moving=!pose && F.sp>0.25;
      if(w.ry!=null && pose) F.ry=w.ry; else if(moving && sp>0.05){ const want=Math.atan2(dx,dy); let d=want-F.ry; while(d>Math.PI) d-=2*Math.PI; while(d<-Math.PI) d+=2*Math.PI; F.ry+=d*Math.min(1,dt*12); }
      else if(w.faceTo){ const want=Math.atan2(w.faceTo[0]-gx, w.faceTo[1]-gy); let d=want-F.ry; while(d>Math.PI) d-=2*Math.PI; while(d<-Math.PI) d+=2*Math.PI; F.ry+=d*Math.min(1,dt*8); }
      let clip='idle', y=0, sc=HZ3_FS, oz=0;
      const sleeping=!!(w.sleep||w.zzz);
      if(moving){ clip=F.sp>3.8?'run':'walk'; }
      else if(pose==='sit'||pose==='toilet'){ clip='sit'; y=(w.seat||0.33)-0.405*HZ3_FS; }
      else if(pose==='eat'){ clip='eat'; y=(w.seat||0.33)-0.405*HZ3_FS; }
      else if(pose==='game'){ clip='game'; y=(w.seat||0.38)-0.405*HZ3_FS; }
      else if(pose==='lie'||pose==='sleep'){ clip=(sleeping||pose==='sleep')?'sleep':'lie'; sc=HZ3_FS*0.86; y=(w.seat!=null?w.seat:0.02)+0.01; oz=0.02; }
      else if(pose==='chill'){ clip='chill'; sc=HZ3_FS*0.86; y=(w.seat!=null?w.seat:0.02)+0.01; }
      else if(pose==='swim'){ clip='swim'; y=-0.4; }
      else if(pose) clip=pose;
      if(C.curName!==clip) C.play(clip, 0.3);
      if(clip==='walk') C.speed(Math.max(0.6, Math.min(1.8, F.sp/2.3))); else if(clip==='run') C.speed(Math.min(1.6, F.sp/4.2)); else C.speed(1);
      C.sleep(sleeping || pose==='sleep');
      C.root.scale.setScalar(sc); C.root.position.set(X+Math.sin(F.ry)*oz, y, Z+Math.cos(F.ry)*oz); C.root.rotation.y=F.ry;
      C.update(dt);
      return C; }
    // ---------- Kamera & Steuerung ----------
    const cam={yaw:0.0, pitch:0.72, dist:7.5, tx:0, tz:0, free:false}; let vw=1, vh=1;
    const ui=document.createElement('div'); ui.className='r3Ui'; ui.innerHTML='<div class="r3Tags"></div><div class="r3Joy"><i></i></div><div class="r3CamBox"><button class="r3Cam" data-c="l" aria-label="links drehen">⟲</button><button class="r3Cam" data-c="v" aria-label="Ansicht">🎥</button><button class="r3Cam" data-c="r" aria-label="rechts drehen">⟳</button><button class="r3Cam" data-c="q" aria-label="Grafik">⚙️</button></div><div class="r3Hint">🕹️ Laufen · 👆 ziehen = drehen · 🤏 zoomen · tippen = hingehen</div><div class="hz3Q hidden"></div><div class="hz3Grab hidden"><b>✋ Greifen</b><button data-g="t" class="on">↔ Schieben</button><button data-g="r">⟳ Drehen</button><button data-g="0">↺ Zurücksetzen</button><button data-g="x">✓ Fertig</button></div>'; o.stage.appendChild(ui);
    const tags=ui.querySelector('.r3Tags'), joy=ui.querySelector('.r3Joy'), knob=joy.querySelector('i'), qBox=ui.querySelector('.hz3Q'), gBox=ui.querySelector('.hz3Grab');
    const tagEls=new Map(); const tagFor=(key,cls)=>{ if(tagEls.has(key)) return tagEls.get(key); const d=document.createElement('div'); d.className='r3Tag '+(cls||''); d.innerHTML='<b></b><span class="r3Bub"></span>'; tags.appendChild(d); tagEls.set(key,d); return d; };
    const J={id:null, x:0, y:0}, keys={}, ptr=new Map(); let drag=null, pinch=0, twist=null;
    joy.addEventListener('pointerdown', e=>{ e.preventDefault(); e.stopPropagation(); J.id=e.pointerId; joy.setPointerCapture(e.pointerId); jm(e); });
    const jm=e=>{ if(e.pointerId!==J.id) return; const r=joy.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2, R0=r.width/2-10; let dx=e.clientX-cx, dy=e.clientY-cy; const d=Math.hypot(dx,dy); if(d>R0){ dx=dx/d*R0; dy=dy/d*R0; } J.x=dx/R0; J.y=dy/R0; knob.style.transform='translate('+dx+'px,'+dy+'px)'; };
    joy.addEventListener('pointermove', jm); const jend=e=>{ if(e.pointerId!==J.id) return; J.id=null; J.x=J.y=0; knob.style.transform=''; }; joy.addEventListener('pointerup', jend); joy.addEventListener('pointercancel', jend);
    const qRender=()=>{ qBox.innerHTML='<b>🎛️ Grafik</b>'+DP3.QL.map(k=>'<button data-q="'+k+'" class="'+(DP3.q===k?'on':'')+'">'+DP3.QS[k].n+'</button>').join('')+'<small>SAO ab „Hoch“ · SSR-Spiegelungen bei „Ultra“</small>'; qBox.querySelectorAll('[data-q]').forEach(b=>b.onclick=ev=>{ ev.stopPropagation(); DP3.setQ(b.dataset.q); materialsQ(); qRender(); try{ showToast('🎛️ Grafik: '+DP3.QS[DP3.q].n); }catch(_){} }); };
    ui.querySelectorAll('.r3Cam').forEach(b=>b.addEventListener('click', e=>{ e.stopPropagation(); const c=b.dataset.c; const g=T3.gsap;
      if(c==='q'){ qBox.classList.toggle('hidden'); if(!qBox.classList.contains('hidden')) qRender(); return; }
      if(c==='l') g.to(cam,{yaw:cam.yaw+Math.PI/4, duration:0.45, ease:'power2.out'}); else if(c==='r') g.to(cam,{yaw:cam.yaw-Math.PI/4, duration:0.45, ease:'power2.out'});
      else { const v=R.view=(R.view+1)%3; g.to(cam,{pitch:[0.72,1.05,0.3][v], dist:[7.5,16,3.2][v], duration:0.7, ease:'power2.inOut'}); }
      try{ sfxTap(); }catch(_){} }));
    R.view=0;
    function materialsQ(){ if(V.qk!==DP3.q){ V.build(); } R.rebuild(); figs.forEach(F=>{ F.sig=''; }); }
    const ray=new THREE.Raycaster(), ndc=new THREE.Vector2(), plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
    const setNdc=(px,py)=>{ const r=cv.getBoundingClientRect(); ndc.set((px-r.left)/r.width*2-1, -((py-r.top)/r.height)*2+1); ray.setFromCamera(ndc, cam3); return r; };
    const cellAt=(px,py)=>{ const r=setNdc(px,py); const hit=ray.ray.intersectPlane(plane, v3); if(!hit) return null; const gx=Math.floor(hit.x+W/2), gy=Math.floor(hit.z+H/2); return (gx<0||gy<0||gx>=W||gy>=H)?null:[gx,gy,px-r.left,py-r.top]; };
    const proj=(x,y,z)=>{ v3.set(x,y,z).project(cam3); if(v3.z>1) return null; return [(v3.x*0.5+0.5)*vw, (1-(v3.y*0.5+0.5))*vh]; };
    const figHit=(sx,sy)=>{ let best=null, bd=1e9; (R._figPos||[]).forEach(f=>{ const s=proj(f.p[0],f.p[1]+0.5,f.p[2]); if(!s) return; const d=Math.hypot(s[0]-sx,s[1]-sy); if(d<Math.max(30,240/cam.dist) && d<bd){ bd=d; best=f.key; } }); return best; };
    // ---------- Greifen (TransformControls) ----------
    const GR={on:false, tc:null, sel:null, proxy:new THREE.Object3D(), mode:'translate'}; sc.add(GR.proxy);
    function grabInit(){ if(GR.tc) return; const tc=new T3.TransformControls(cam3, cv); tc.setSize(0.85); tc.showY=false; tc.setSpace('world'); tc.attach(GR.proxy); tc.enabled=false; const hp=tc.getHelper?tc.getHelper():tc; hp.visible=false; sc.add(hp); GR.helper=hp;
      tc.addEventListener('objectChange', grabMove); tc.addEventListener('dragging-changed', e=>{ GR.dragging=e.value; if(e.value) GR.dragged=true; if(!e.value) grabCommit(); }); GR.tc=tc; }
    function grabSelect(sel){ grabInit(); GR.sel=sel; const on=!!sel; GR.tc.enabled=on; GR.helper.visible=on; gBox.classList.toggle('hidden', !GR.on);
      if(!sel) return; if(sel.it){ const it=sel.it; rebatch(it); GR.proxy.position.copy(it.obj.position); GR.proxy.rotation.set(0,it.obj.rotation.y,0); }
      else if(sel.fig){ const w=sel.w; GR.proxy.position.set(wx(w.px!=null?w.px:w.x),0,wz(w.py!=null?w.py:w.y)); GR.proxy.rotation.set(0,(figs.get(sel.fig)||{}).ry||0,0); }
      GR.tc.setMode(GR.mode); GR.tc.showX=GR.tc.showZ=GR.mode==='translate'; GR.tc.showY=GR.mode==='rotate'; }
    function grabMove(){ const s=GR.sel; if(!s) return; const p=GR.proxy.position;
      if(s.it){ const it=s.it; const dx=Math.max(-0.48,Math.min(0.48,p.x-it.X)), dz=Math.max(-0.48,Math.min(0.48,p.z-it.Z)); p.x=it.X+dx; p.z=it.Z+dz; p.y=0; it.dx=dx; it.dz=dz; it.dr=GR.proxy.rotation.y-it.rot*Math.PI/2; it.obj.position.set(p.x,0,p.z); it.obj.rotation.y=GR.proxy.rotation.y; }
      else if(s.fig){ const w=s.w; p.y=0; const gx=p.x+W/2-0.5, gy=p.z+H/2-0.5; if(w.px!=null){ w.px=gx; w.py=gy; } w.x=gx; w.y=gy; w.path=[]; w.ry=GR.proxy.rotation.y; const F=figs.get(s.fig); if(F) F.ry=GR.proxy.rotation.y; } }
    function grabCommit(){ const s=GR.sel; if(!s) return; if(s.it && o.onFurnMoved){ const it=s.it; o.onFurnMoved(it.gx, it.gy, [Math.round(it.dx*100)/100, Math.round(it.dz*100)/100, Math.round(it.dr*100)/100]); } if(s.fig && o.onFigMoved) o.onFigMoved(s.fig, s.w); }
    gBox.querySelectorAll('[data-g]').forEach(b=>b.addEventListener('click', e=>{ e.stopPropagation(); const g=b.dataset.g;
      if(g==='t'||g==='r'){ GR.mode=g==='t'?'translate':'rotate'; gBox.querySelectorAll('[data-g=t],[data-g=r]').forEach(x=>x.classList.toggle('on', x===b)); if(GR.sel) grabSelect(GR.sel); }
      if(g==='0' && GR.sel){ if(GR.sel.it){ const it=GR.sel.it; GR.proxy.position.set(it.X,0,it.Z); GR.proxy.rotation.y=it.rot*Math.PI/2; grabMove(); grabCommit(); } }
      if(g==='x'){ grabSelect(null); rebatch(); if(o.onGrabEnd) o.onGrabEnd(); }
      try{ sfxTap(); }catch(_){} }));
    R.grab=on=>{ GR.on=!!on; gBox.classList.toggle('hidden', !GR.on); if(!on && GR.sel){ grabSelect(null); rebatch(); } };
    function grabPick(px,py){ setNdc(px,py); // Figuren zuerst
      const r=cv.getBoundingClientRect(), hit=figHit(px-r.left, py-r.top); if(hit && o.grabFig){ const w=o.grabFig(hit); if(w){ grabSelect({fig:hit, w}); return true; } }
      let best=null, bd=1e9; items.forEach(it=>{ const p=ray.ray.intersectBox(it.box, v3); if(p){ const d=p.distanceTo(ray.ray.origin); if(d<bd){ bd=d; best=it; } } });
      if(best){ grabSelect({it:best}); try{ sfxTap(); }catch(_){} return true; } return false; }
    // ---------- Zeiger ----------
    cv.addEventListener('pointerdown', e=>{ GR.dragged=false; if(GR.tc && GR.tc.enabled && GR.tc.axis){ drag=null; return; } e.preventDefault(); cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(ptr.size===1){ drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:Date.now(),moved:false, edit:!!(o.editing&&o.editing()) && !GR.on}; if(drag.edit){ const c=cellAt(e.clientX,e.clientY); if(c) o.onEdit(c[0],c[1],true); } }
      else { drag=null; const p=[...ptr.values()]; pinch=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y); twist=Math.atan2(p[1].y-p[0].y,p[1].x-p[0].x); } });
    cv.addEventListener('pointermove', e=>{ if(GR.dragging) return; if(!ptr.has(e.pointerId)){ if(o.editing&&o.editing()&&o.onHover&&!GR.on){ const c=cellAt(e.clientX,e.clientY); o.onHover(c); } return; } ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(ptr.size>=2){ const p=[...ptr.values()], d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y), a=Math.atan2(p[1].y-p[0].y,p[1].x-p[0].x); if(pinch){ cam.dist=Math.max(1.6,Math.min(30,cam.dist*pinch/d)); } if(twist!=null){ let da=a-twist; while(da>Math.PI) da-=2*Math.PI; while(da<-Math.PI) da+=2*Math.PI; cam.yaw-=da; } pinch=d; twist=a; return; }
      if(!drag) return; if(drag.edit){ const c=cellAt(e.clientX,e.clientY); if(c){ o.onEdit(c[0],c[1],false); if(o.onHover) o.onHover(c); } return; }
      const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag.x=e.clientX; drag.y=e.clientY; if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>7) drag.moved=true;
      if(drag.moved){ cam.yaw-=dx*0.009; cam.pitch=Math.max(0.12,Math.min(1.45,cam.pitch+dy*0.006)); } });
    const pend=e=>{ if(!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId); if(ptr.size<2){ pinch=0; twist=null; }
      if(drag && !drag.edit && !drag.moved && Date.now()-drag.t<450 && ptr.size===0){
        if(GR.on){ if(!GR.dragged && !grabPick(e.clientX,e.clientY)) grabSelect(null); }
        else { const c=cellAt(e.clientX,e.clientY), r=cv.getBoundingClientRect(), hit=figHit(e.clientX-r.left,e.clientY-r.top); o.onTap(c?c[0]:null, c?c[1]:null, hit); } }
      if(drag && drag.edit && o.onEditEnd) o.onEditEnd(); if(ptr.size===0) drag=null; };
    cv.addEventListener('pointerup', pend); cv.addEventListener('pointercancel', pend);
    cv.addEventListener('wheel', e=>{ e.preventDefault(); cam.dist=Math.max(1.6,Math.min(30,cam.dist*(e.deltaY>0?1.1:0.9))); }, {passive:false});
    cv.addEventListener('dblclick', e=>{ const c=cellAt(e.clientX,e.clientY); if(!c) return; // Street-View-artiges Ranfahren
      T3.gsap.to(cam,{tx:wx(c[0]), tz:wz(c[1]), dist:Math.max(2.4,cam.dist*0.55), pitch:Math.max(0.28,cam.pitch*0.75), duration:0.9, ease:'power2.inOut'}); cam.free=true; setTimeout(()=>{ if(!(o.editing&&o.editing())) cam.free=false; }, 2600); });
    const kd=e=>{ if(!R.on) return; const tg=e.target; if(tg && (tg.tagName==='INPUT'||tg.tagName==='TEXTAREA')) return; const k=e.key.length===1?e.key.toLowerCase():e.key; if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)){ keys[k]=true; e.preventDefault(); } };
    const ku=e=>{ const k=e.key.length===1?e.key.toLowerCase():e.key; keys[k]=false; };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    R.input=(dt)=>{ let jx=J.x, jy=J.y; if(keys.a||keys.ArrowLeft) jx-=1; if(keys.d||keys.ArrowRight) jx+=1; if(keys.w||keys.ArrowUp) jy-=1; if(keys.s||keys.ArrowDown) jy+=1;
      const m=Math.hypot(jx,jy); if(m<0.12) return null; if(m>1){ jx/=m; jy/=m; }
      const fx=-Math.sin(cam.yaw), fz=-Math.cos(cam.yaw), rx=Math.cos(cam.yaw), rz=-Math.sin(cam.yaw);
      const mx=(fx*-jy+rx*jx), mz=(fz*-jy+rz*jx);
      if(cam.free){ const sp=8*dt*Math.min(1,m); cam.tx=Math.max(-W/2,Math.min(W/2,cam.tx+mx*sp)); cam.tz=Math.max(-H/2,Math.min(H/2,cam.tz+mz*sp)); return null; }
      return [mx*Math.min(1,m), mz*Math.min(1,m)]; };
    // ---------- Rendern ----------
    const lerp=(a,b,k)=>a+(b-a)*k, cDay=new THREE.Color('#9fd3ff'), cNight=new THREE.Color('#0b1430'), cTmp=new THREE.Color();
    const hlM=new THREE.Mesh(new THREE.PlaneGeometry(0.96,0.96), new THREE.MeshBasicMaterial({color:0x4dff73, transparent:true, opacity:0.5, depthWrite:false})); hlM.rotation.x=-Math.PI/2; hlM.visible=false; sc.add(hlM);
    const fxPool=[]; const fxSprite=i=>{ if(!fxPool[i]){ const s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true, depthWrite:false})); sc.add(s); fxPool[i]=s; } return fxPool[i]; };
    const holdPool=new Map();
    R.frame=(t,dt)=>{ if(!R.on) return; const r=o.stage.getBoundingClientRect(); vw=Math.max(50,r.width); vh=Math.max(50,r.height);
      const night=(typeof reNightAmt==='function')?reNightAmt():0, me=o.me;
      cTmp.copy(cDay).lerp(cNight, night); sc.background.copy(cTmp); sc.fog.color.copy(cTmp); sc.fog.near=26+cam.dist; sc.fog.far=90+cam.dist*2;
      sun.intensity=lerp(2.1,0.22,night); sun.color.setRGB(lerp(1,0.55,night),lerp(0.95,0.65,night),lerp(0.86,1,night)); hemi.intensity=lerp(0.5,0.1,night); sc.environmentIntensity=lerp(0.5,0.07,night);
      if(windowsMat) windowsMat.emissiveIntensity=night*1.15; if(bulbMat) bulbMat.emissiveIntensity=0.4+night*2.6;
      V.bloom(lerp(0.22,0.46,night), lerp(1.7,0.92,night));
      if(!cam.free){ const px=wx(me.px!=null?me.px:me.x), pz=wz(me.py!=null?me.py:me.y); cam.tx+=(px-cam.tx)*Math.min(1,dt*6); cam.tz+=(pz-cam.tz)*Math.min(1,dt*6); }
      const tgt=new THREE.Vector3(cam.tx, 0.55+Math.max(0,(0.6-cam.pitch))*0.6, cam.tz);
      cam3.position.set(tgt.x+cam.dist*Math.sin(cam.yaw)*Math.cos(cam.pitch), tgt.y+cam.dist*Math.sin(cam.pitch), tgt.z+cam.dist*Math.cos(cam.yaw)*Math.cos(cam.pitch)); cam3.lookAt(tgt);
      if(cam3.position.y<0.25) cam3.position.y=0.25;
      sun.position.set(cam.tx-11, 22, cam.tz+8); sun.target.position.set(cam.tx,0,cam.tz);
      // Lampen (die 4 nächsten)
      const Ls=lamps.map(l=>({l, d:(l.x-cam.tx)**2+(l.z-cam.tz)**2})).sort((a,b)=>a.d-b.d).slice(0,4);
      PL.forEach((p,i)=>{ const L=Ls[i]&&Ls[i].l; if(!L){ p.intensity=0; return; } p.position.set(L.x,L.y,L.z); p.color.setRGB(L.c[0],L.c[1],L.c[2]); p.intensity=L.k*(L.lamp?night:(0.25+0.75*night))*(L.fire?(0.85+0.15*Math.sin(t/90+i)):1)*3.2; });
      // Innen? → Dach weg, Wände zur Kamera hin niedrig
      const mx=Math.round(me.px!=null?me.px:me.x), my=Math.round(me.py!=null?me.py:me.y), inside=(o.cutaway&&o.cutaway()) || hzIn(mx,my) || (hzIsDoor(mx,my)&&cam.pitch>0.6);
      const cdx=Math.sin(cam.yaw), cdz=Math.cos(cam.yaw);
      let occ=false; if(!inside && !cam.free){ const px=wx(me.px!=null?me.px:me.x), pz=wz(me.py!=null?me.py:me.y), hx0=wx(HZ_HX)-0.9, hx1=hx0+RE_RW+1.8, hz0=wz(HZ_HY)-0.9, hz1=hz0+RE_RH+1.8, tp=Math.tan(cam.pitch);
        for(let d=0.4; d<cam.dist*Math.cos(cam.pitch); d+=0.4){ const sx=px+cdx*d, sz=pz+cdz*d; if(0.9+d*tp>HZ_WALL+1.9) break; if(sx>hx0&&sx<hx1&&sz>hz0&&sz<hz1){ occ=true; break; } } }
      const cut=inside||occ;
      if(GG.iw) GG.iw.scale.y=cut?0.42:1;
      if(GG.side) [[0,0,-1],[1,0,1],[2,-1,0],[3,1,0]].forEach(([i,nx,nz])=>{ const facing=nx*cdx+nz*cdz>0.15; GG.side[i].scale.y=((cut&&facing)||occ)?0.16:1; });
      if(GG.roof) GG.roof.visible=!cut;
      if(waterMat){ waterMat.normalMap.offset.set(t/9000, t/13000); }
      mixers.forEach(m=>m.update(dt));
      // Figuren
      const pos=[], seen=new Set();
      (o.figs?o.figs():[]).forEach(f=>{ const F=figFor(f); seen.add(f.key); if(!F){ pos.push({key:f.key, p:[wx(f.w.x),0,wz(f.w.y)], w:f.w, cls:f.cls}); return; }
        const C=figUpdate(F, f.w, t, dt); const hp=C.headPos(v3); pos.push({key:f.key, p:[C.root.position.x, C.root.position.y, C.root.position.z], hp:[hp.x,hp.y,hp.z], w:f.w, cls:f.cls});
        // gehaltener Gegenstand
        if(f.w.hold && C.handR){ let s=holdPool.get(f.key); if(!s){ s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true, depthWrite:false})); sc.add(s); holdPool.set(f.key,s); } if(s.userData.ch!==f.w.hold){ s.material.map=DP3.emojiTex(f.w.hold); s.material.needsUpdate=true; s.userData.ch=f.w.hold; } C.handR.getWorldPosition(s.position); s.position.y+=0.05; s.scale.set(0.22,0.22,1); s.visible=true; }
        else { const s=holdPool.get(f.key); if(s) s.visible=false; } });
      for(const [k,F] of figs){ if(!seen.has(k)){ F.C.dispose(); figs.delete(k); const te=tagEls.get(k); if(te){ te.remove(); tagEls.delete(k); } const s=holdPool.get(k); if(s){ sc.remove(s); holdPool.delete(k); } } }
      R._figPos=pos;
      // Sprites (Emojis über Möbeln)
      if(GG.spr) GG.spr.children.forEach(m=>{ const s=m.userData.s; if(!s) return; const yb=s.bob?Math.abs(Math.sin(t/300+s.x))*0.06:0, k=s.fire?(0.9+0.12*Math.sin(t/70)):1; m.position.y=s.y+(s.fixed?s.s/2:s.s*0.5)+yb; if(!s.fixed) m.scale.set(s.s*k,s.s*k,1); });
      const fxl=o.fx?o.fx():[]; fxl.forEach((s,i)=>{ const m=fxSprite(i); m.visible=true; if(m.userData.ch!==s.ch){ m.material.map=DP3.emojiTex(s.ch); m.material.needsUpdate=true; m.userData.ch=s.ch; } m.position.set(wx(s.gx),s.h,wz(s.gy)); m.scale.set(s.s,s.s,1); m.material.opacity=s.a==null?1:s.a; });
      for(let i=fxl.length;i<fxPool.length;i++) fxPool[i].visible=false;
      // Markierung (Bau-Modus)
      const hl=o.hl&&o.hl(); if(hl && !GR.on){ hlM.visible=true; hlM.position.set(wx(hl.x), hzIn(hl.x,hl.y)?0.045:0.03, wz(hl.y)); hlM.material.color.set(hl.ok?0x4dff73:0xff4d4d); hlM.material.opacity=0.42+0.15*Math.sin(t/160); } else hlM.visible=false;
      V.render();
      // Namensschilder & Sprechblasen
      pos.forEach(({key,p,hp,w,cls})=>{ const d=tagFor(key, cls), lie=w.pose==='lie'||w.pose==='chill'||w.pose==='sleep', s=hp?proj(hp[0], hp[1]+(lie?0.3:0.24), hp[2]):proj(p[0], 1.3, p[2]); if(!s || w.noTag){ d.style.display='none'; return; } d.style.display=''; d.style.transform='translate('+s[0].toFixed(1)+'px,'+s[1].toFixed(1)+'px)';
        const lbl=(w.zzz||lie&&w.sleep?'💤 ':'')+(w.label||'')+(w.hold?' '+w.hold:''); const b=d.firstChild; if(b.textContent!==lbl) b.textContent=lbl;
        const bub=d.lastChild, on=w.bubble && w.bubbleUntil>Date.now(); if(on){ if(bub.textContent!==w.bubble) bub.textContent=w.bubble; } bub.classList.toggle('on', !!on); });
      if(o.hidePad) joy.style.display=(o.hidePad()||GR.on)?'none':'';
    };
    R.set=on=>{ R.on=!!on; cv.classList.toggle('hidden',!R.on); ui.classList.toggle('hidden',!R.on); if(R.on){ R.building=true; build(); R.building=false; V.resize(true); const me=o.me; cam.tx=wx(me.x); cam.tz=wz(me.y); } };
    R.rebuild=()=>{ if(R.on){ const sel=GR.sel; build(); if(sel && sel.it){ const it=items.find(x=>x.key===sel.it.key); grabSelect(it?{it}:null); } } };
    R.dispose=()=>{ window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); try{ if(GR.tc){ GR.tc.detach(); GR.tc.dispose(); } }catch(e){} figs.forEach(F=>F.C.dispose()); figs.clear(); try{ clearRoot(); }catch(e){} V.dispose(); ui.remove(); R.on=false; };
    R.stats=()=>{ const i=V.renderer.info; return {calls:i.render.calls, tris:i.render.triangles, items:items.length, figs:figs.size, q:DP3.q}; };
    R.cam=cam; R.cellAt=cellAt; R.proj=(x,y,z)=>proj(wx(x),y,wz(z)); R.wx=wx; R.wz=wz; R.canvas=cv; R.ui=ui; R.V=V; R.items=()=>items; R._figs=figs;
    R._grab={pick:(px,py)=>grabPick(px,py), moveBy:(dx,dz,dr)=>{ GR.proxy.position.x+=dx||0; GR.proxy.position.z+=dz||0; GR.proxy.rotation.y+=dr||0; grabMove(); grabCommit(); }, sel:()=>GR.sel?(GR.sel.it?{k:GR.sel.it.k,key:GR.sel.it.key}:{fig:GR.sel.fig}):null};
    return R;
  }
