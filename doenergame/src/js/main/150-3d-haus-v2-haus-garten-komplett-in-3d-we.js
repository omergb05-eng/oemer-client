  // ================= 3D-HAUS v2: Haus + Garten komplett in 3D (WebGL, eigene Engine, offline) =================
  // Raster: das Innere (10×14) liegt in einem Grundstück (22×28) mit Garten rundherum. Die Haustür ist unten in der Mitte.
  const R3X={
    hex:{}, col(h){ if(Array.isArray(h)) return h; if(R3X.hex[h]) return R3X.hex[h]; let s=String(h||'#888').replace('#',''); if(s.length===3) s=s.split('').map(c=>c+c).join(''); const n=parseInt(s.slice(0,6),16); return (R3X.hex[h]=[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]); },
    shade(c,k){ c=R3X.col(c); return [Math.min(1,c[0]*k),Math.min(1,c[1]*k),Math.min(1,c[2]*k)]; },
    mix(a,b,k){ a=R3X.col(a); b=R3X.col(b); return [a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k, a[2]+(b[2]-a[2])*k]; },
    mul(a,b){ const o=new Float32Array(16); for(let c=0;c<4;c++) for(let r=0;r<4;r++){ let s=0; for(let k=0;k<4;k++) s+=a[k*4+r]*b[c*4+k]; o[c*4+r]=s; } return o; },
    persp(f,a,n,fa){ const t=1/Math.tan(f/2), nf=1/(n-fa); return new Float32Array([t/a,0,0,0, 0,t,0,0, 0,0,(fa+n)*nf,-1, 0,0,2*fa*n*nf,0]); },
    look(e,c){ let z=[e[0]-c[0],e[1]-c[1],e[2]-c[2]]; const zl=Math.hypot(...z)||1; z=z.map(v=>v/zl); let x=[z[2],0,-z[0]]; const xl=Math.hypot(...x)||1; x=x.map(v=>v/xl); const y=[z[1]*x[2]-z[2]*x[1], z[2]*x[0]-z[0]*x[2], z[0]*x[1]-z[1]*x[0]];
      const d=(u)=>-(u[0]*e[0]+u[1]*e[1]+u[2]*e[2]); return new Float32Array([x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, d(x),d(y),d(z),1]); },
    T(x,y,z){ return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1]); },
    Ry(a){ const c=Math.cos(a), s=Math.sin(a); return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]); },
    Rx(a){ const c=Math.cos(a), s=Math.sin(a); return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]); },
    Rz(a){ const c=Math.cos(a), s=Math.sin(a); return new Float32Array([c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]); },
    S(k){ return new Float32Array([k,0,0,0, 0,k,0,0, 0,0,k,0, 0,0,0,1]); },
    Sv(x,y,z){ return new Float32Array([x,0,0,0, 0,y,0,0, 0,0,z,0, 0,0,0,1]); },
    inv(m){ const a=m, o=new Float32Array(16);
      const a00=a[0],a01=a[1],a02=a[2],a03=a[3],a10=a[4],a11=a[5],a12=a[6],a13=a[7],a20=a[8],a21=a[9],a22=a[10],a23=a[11],a30=a[12],a31=a[13],a32=a[14],a33=a[15];
      const b00=a00*a11-a01*a10,b01=a00*a12-a02*a10,b02=a00*a13-a03*a10,b03=a01*a12-a02*a11,b04=a01*a13-a03*a11,b05=a02*a13-a03*a12,b06=a20*a31-a21*a30,b07=a20*a32-a22*a30,b08=a20*a33-a23*a30,b09=a21*a32-a22*a31,b10=a21*a33-a23*a31,b11=a22*a33-a23*a32;
      let det=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06; if(!det) return null; det=1/det;
      o[0]=(a11*b11-a12*b10+a13*b09)*det; o[1]=(a02*b10-a01*b11-a03*b09)*det; o[2]=(a31*b05-a32*b04+a33*b03)*det; o[3]=(a22*b04-a21*b05-a23*b03)*det;
      o[4]=(a12*b08-a10*b11-a13*b07)*det; o[5]=(a00*b11-a02*b08+a03*b07)*det; o[6]=(a32*b02-a30*b05-a33*b01)*det; o[7]=(a20*b05-a22*b02+a23*b01)*det;
      o[8]=(a10*b10-a11*b08+a13*b06)*det; o[9]=(a01*b08-a00*b10-a03*b06)*det; o[10]=(a30*b04-a31*b02+a33*b00)*det; o[11]=(a21*b02-a20*b04-a23*b00)*det;
      o[12]=(a11*b07-a10*b09-a12*b06)*det; o[13]=(a00*b09-a01*b07+a02*b06)*det; o[14]=(a31*b01-a30*b03-a32*b00)*det; o[15]=(a20*b03-a21*b01+a22*b00)*det; return o; }
  };
  // Geometrie-Baukasten: jede Ecke = Position, Normale, Farbe, UV
  function R3G(){ const a=[]; const G={a,
    v(p,n,c,u,v){ a.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],u||0,v||0); },
    quadN(P,N,c){ c=R3X.col(c); const o=[0,1,2,0,2,3]; o.forEach(i=>G.v(P[i],N[i],c)); },
    tri(p0,p1,p2,n,c){ c=R3X.col(c); G.v(p0,n,c); G.v(p1,n,c); G.v(p2,n,c); },
    quad(p0,p1,p2,p3,n,c,uv){ c=R3X.col(c); uv=uv||[0,1,1,1,1,0,0,0]; G.v(p0,n,c,uv[0],uv[1]); G.v(p1,n,c,uv[2],uv[3]); G.v(p2,n,c,uv[4],uv[5]); G.v(p0,n,c,uv[0],uv[1]); G.v(p2,n,c,uv[4],uv[5]); G.v(p3,n,c,uv[6],uv[7]); },
    box(cx,y0,cz,sx,sy,sz,c,ry){ const hx=sx/2, hz=sz/2, y1=y0+sy, cs=Math.cos(ry||0), sn=Math.sin(ry||0); const P=(x,y,z)=>[cx+x*cs+z*sn, y, cz-x*sn+z*cs], N=(x,y,z)=>[x*cs+z*sn, y, -x*sn+z*cs];
      const col=R3X.col(c), top=R3X.shade(col,1.06), side=R3X.shade(col,.93);
      G.quad(P(-hx,y1,hz),P(hx,y1,hz),P(hx,y1,-hz),P(-hx,y1,-hz),[0,1,0],top);
      G.quad(P(-hx,y0,hz),P(hx,y0,hz),P(hx,y1,hz),P(-hx,y1,hz),N(0,0,1),col);
      G.quad(P(hx,y0,-hz),P(-hx,y0,-hz),P(-hx,y1,-hz),P(hx,y1,-hz),N(0,0,-1),col);
      G.quad(P(hx,y0,hz),P(hx,y0,-hz),P(hx,y1,-hz),P(hx,y1,hz),N(1,0,0),side);
      G.quad(P(-hx,y0,-hz),P(-hx,y0,hz),P(-hx,y1,hz),P(-hx,y1,-hz),N(-1,0,0),side);
      if(y0>0.01) G.quad(P(-hx,y0,-hz),P(hx,y0,-hz),P(hx,y0,hz),P(-hx,y0,hz),[0,-1,0],R3X.shade(col,.7)); },
    // abgerundeter Quader (Kissen, Polster): Box mit runden Kanten oben
    rbox(cx,y0,cz,sx,sy,sz,c,ry,rr){ rr=Math.min(rr||0.04, sx/2, sz/2, sy/2); G.box(cx,y0,cz,sx,sy-rr,sz,c,ry); G.box(cx,y0+sy-rr,cz,sx-rr*2,rr,sz-rr*2,c,ry);
      const cs=Math.cos(ry||0), sn=Math.sin(ry||0), P=(x,z)=>[cx+x*cs+z*sn, cz-x*sn+z*cs], hx=sx/2-rr, hz=sz/2-rr, y=y0+sy-rr;
      G.tube([P(-hx,hz)[0],y,P(-hx,hz)[1]], [P(hx,hz)[0],y,P(hx,hz)[1]], rr, rr, c, 8, true);
      G.tube([P(-hx,-hz)[0],y,P(-hx,-hz)[1]], [P(hx,-hz)[0],y,P(hx,-hz)[1]], rr, rr, c, 8, true);
      G.tube([P(-hx,-hz)[0],y,P(-hx,-hz)[1]], [P(-hx,hz)[0],y,P(-hx,hz)[1]], rr, rr, c, 8, true);
      G.tube([P(hx,-hz)[0],y,P(hx,-hz)[1]], [P(hx,hz)[0],y,P(hx,hz)[1]], rr, rr, c, 8, true); },
    cyl(cx,y0,cz,r,h,c,seg,r2){ seg=seg||10; r2=(r2===undefined)?r:r2; const col=R3X.col(c), y1=y0+h;
      for(let i=0;i<seg;i++){ const a0=i/seg*Math.PI*2, a1=(i+1)/seg*Math.PI*2, c0=Math.cos(a0), s0=Math.sin(a0), c1=Math.cos(a1), s1=Math.sin(a1), sl=(r-r2)/Math.max(.001,h);
        G.quad([cx+c0*r,y0,cz+s0*r],[cx+c1*r,y0,cz+s1*r],[cx+c1*r2,y1,cz+s1*r2],[cx+c0*r2,y1,cz+s0*r2],[(c0+c1)/2,sl,(s0+s1)/2],col);
        if(r2>0) G.tri([cx,y1,cz],[cx+c0*r2,y1,cz+s0*r2],[cx+c1*r2,y1,cz+s1*r2],[0,1,0],R3X.shade(col,1.06)); } },
    // Rohr zwischen zwei Punkten (Arme, Beine, Rohre, Kissenrollen)
    tube(p0,p1,r0,r1,c,seg,caps){ seg=seg||8; const col=R3X.col(c), d=[p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]], L=Math.hypot(...d)||1e-6, ax=d.map(v=>v/L);
      let u=Math.abs(ax[1])<0.9?[0,1,0]:[1,0,0]; u=[ax[1]*u[2]-ax[2]*u[1], ax[2]*u[0]-ax[0]*u[2], ax[0]*u[1]-ax[1]*u[0]]; const ul=Math.hypot(...u); u=u.map(v=>v/ul); const w=[ax[1]*u[2]-ax[2]*u[1], ax[2]*u[0]-ax[0]*u[2], ax[0]*u[1]-ax[1]*u[0]];
      const ring=(p,r,a)=>[p[0]+(u[0]*Math.cos(a)+w[0]*Math.sin(a))*r, p[1]+(u[1]*Math.cos(a)+w[1]*Math.sin(a))*r, p[2]+(u[2]*Math.cos(a)+w[2]*Math.sin(a))*r], nrm=a=>[u[0]*Math.cos(a)+w[0]*Math.sin(a), u[1]*Math.cos(a)+w[1]*Math.sin(a), u[2]*Math.cos(a)+w[2]*Math.sin(a)];
      for(let i=0;i<seg;i++){ const a0=i/seg*Math.PI*2, a1=(i+1)/seg*Math.PI*2;
        G.quadN([ring(p0,r0,a0),ring(p0,r0,a1),ring(p1,r1,a1),ring(p1,r1,a0)],[nrm(a0),nrm(a1),nrm(a1),nrm(a0)],col);
        if(caps){ G.tri(p1,ring(p1,r1,a0),ring(p1,r1,a1),ax,col); G.tri(p0,ring(p0,r0,a1),ring(p0,r0,a0),ax.map(v=>-v),col); } }
      if(caps==='round'){ G.ellip(p0[0],p0[1],p0[2],r0,r0,r0,c,seg); G.ellip(p1[0],p1[1],p1[2],r1,r1,r1,c,seg); } },
    // Ellipsoid (Köpfe, Hände, Kissen, Büsche)
    ellip(cx,cy,cz,rx,ry,rz,c,seg){ seg=seg||10; const col=R3X.col(c), rows=Math.max(4,Math.round(seg*0.6));
      const pt=(i,j)=>{ const th=j/rows*Math.PI, ph=i/seg*Math.PI*2; return [Math.sin(th)*Math.cos(ph), Math.cos(th), Math.sin(th)*Math.sin(ph)]; };
      for(let j=0;j<rows;j++) for(let i=0;i<seg;i++){ const q=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)];
        const P=q.map(p=>[cx+p[0]*rx, cy+p[1]*ry, cz+p[2]*rz]), N=q.map(p=>[p[0]/rx, p[1]/ry, p[2]/rz]);
        G.quadN(P, N, col); } },
    sph(cx,cy,cz,r,c,seg,sy){ G.ellip(cx,cy,cz,r,r*(sy||1),r,c,seg); },
    // 2D-Umriss (x,z) hochziehen (Flügel, Badewanne, Pool-Formen)
    prism(pts,y0,h,c,ry,ox,oz){ const col=R3X.col(c), cs=Math.cos(ry||0), sn=Math.sin(ry||0), P=(x,y,z)=>[ox+x*cs+z*sn, y, oz-x*sn+z*cs], y1=y0+h, n=pts.length;
      let mx=0, mz=0; pts.forEach(p=>{ mx+=p[0]/n; mz+=p[1]/n; });
      for(let i=0;i<n;i++){ const a=pts[i], b=pts[(i+1)%n], ex=b[0]-a[0], ez=b[1]-a[1], el=Math.hypot(ex,ez)||1, nx=ez/el, nz=-ex/el;
        G.quad(P(a[0],y0,a[1]),P(b[0],y0,b[1]),P(b[0],y1,b[1]),P(a[0],y1,a[1]),[nx*cs+nz*sn,0,-nx*sn+nz*cs],col);
        G.tri(P(mx,y1,mz),P(a[0],y1,a[1]),P(b[0],y1,b[1]),[0,1,0],R3X.shade(col,1.06)); } },
    flat(cx,y,cz,sx,sz,c,uv){ const hx=sx/2,hz=sz/2; G.quad([cx-hx,y,cz+hz],[cx+hx,y,cz+hz],[cx+hx,y,cz-hz],[cx-hx,y,cz-hz],[0,1,0],c,uv); }
  }; return G; }

  // ---------- Grundstück & Garten ----------
  const HZ_GM=6, HZ_TOP=4, HZ_BOT=9;
  const HZ_W=RE_RW+2+HZ_GM*2, HZ_H=RE_RH+2+HZ_TOP+HZ_BOT;            // 24 × 29
  const HZ_HX=HZ_GM+1, HZ_HY=HZ_TOP+1;                                 // Innenraum beginnt hier
  const HZ_DOOR=[HZ_HX+5, HZ_HY+RE_RH];                                 // Haustür (Feld im Mauerring)
  const HZ_WALL=1.7, HZ_DOORH=1.4;
  const HZ_GROUND=[{n:'Rasen',c:'#5ea94a'},{n:'Steinweg',c:'#cfc6b4'},{n:'Holzdeck',c:'#a8723f'},{n:'Sand',c:'#e7d29c'},{n:'Pool',c:'#2fb7e6',water:1},{n:'Blumen',c:'#5ea94a'},{n:'Kies',c:'#b9b4ab'},{n:'Fliesen',c:'#e9e4da'}];
  const HZ_ROOFC=['#7a3b2e','#4a4f57','#2b2f36','#8a5a2b','#2f5f8a','#3f6b4f','#b23a48','#e9c046','#f2ede4','#6b4fa0'];
  const HZ_OUTC=['#f4efe6','#ffd9a8','#ffb4a2','#b8e0d2','#a8c8ff','#d6c1ff','#3a3f4b','#1f2937','#c0392b','#2f6f4e','#ffffff','#e9c046'];
  const HZ_ROOFT=[['gable','🏠 Satteldach'],['hip','🛖 Walmdach'],['flat','🏢 Flachdach'],['shed','📐 Pultdach']];
  // neue Möbel: Garten & mehr (where: in = nur drinnen, out = nur Garten, both = überall)
  RE_FURN.push(
    {k:'v',i:'☕',n:'Couchtisch',p:900,cat:'wohnen'},{k:'i',i:'🫘',n:'Sitzsack',p:700,cat:'wohnen'},{k:'q',i:'🔪',n:'Küchenzeile',p:2200,cat:'kueche'},{k:'y',i:'💺',n:'Gaming-Stuhl',p:2500,cat:'fun'},
    {k:'g',i:'🍖',n:'Grill',p:2500,cat:'garten'},{k:'t',i:'⛱️',n:'Gartentisch',p:1800,cat:'garten'},{k:'b',i:'🪵',n:'Gartenbank',p:900,cat:'garten'},{k:'l',i:'🏖️',n:'Sonnenliege',p:1200,cat:'garten'},
    {k:'f',i:'🔥',n:'Feuerstelle',p:2000,cat:'garten'},{k:'u',i:'🌳',n:'Baum',p:800,cat:'garten'},{k:'e',i:'🌿',n:'Hecke',p:300,cat:'garten'},{k:'z',i:'🚧',n:'Zaun',p:200,cat:'garten'},
    {k:'n',i:'🌷',n:'Blumenbeet',p:400,cat:'garten'},{k:'w',i:'🫧',n:'Whirlpool',p:9000,cat:'garten'},{k:'o',i:'🏀',n:'Basketballkorb',p:3000,cat:'garten'},{k:'x',i:'🛝',n:'Rutsche',p:2500,cat:'garten'},{k:'a',i:'🪔',n:'Gartenlaterne',p:600,cat:'garten'}
  );
  const HZ3_PREM={
    '1':{f:'GlamVelvetSofa', n:'Samt-Sofa', i:'🛋️', p:48000, s:0.95, fb:'S', lic:'CC-BY 4.0 · Wayfair LLC / Khronos'},
    '2':{f:'SheenChair', n:'Design-Stuhl', i:'🪑', p:22000, s:0.72, fb:'C', lic:'CC0 · Wayfair LLC / Khronos'},
    '3':{f:'ChairDamaskPurplegold', n:'Damast-Sessel', i:'💺', p:36000, s:0.8, fb:'C', lic:'CC-BY 4.0 · Wayfair LLC / Khronos'},
    '4':{f:'SpecularSilkPouf', n:'Seiden-Pouf', i:'🫓', p:14000, s:0.6, fb:'i', lic:'CC-BY 4.0 · Eric Chadwick / Khronos'},
    '5':{f:'GlassVaseFlowers', n:'Glasvase mit Blumen', i:'💐', p:9000, s:0.42, fb:'P', lic:'CC0 · Khronos'},
    '6':{f:'IridescenceLamp', n:'Schillernde Lampe', i:'🪔', p:26000, s:0.6, fb:'L', lic:'CC-BY 4.0 · Wayfair LLC / Khronos'},
    '7':{f:'DiffuseTransmissionPlant', n:'Designer-Pflanze', i:'🪴', p:18000, s:0.9, fb:'P', lic:'CC-BY 4.0 · Khronos'}
  };
  const HZ3_URL=f=>'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/'+f+'/glTF-Binary/'+f+'.glb';
  const HZ3_GLB={};   // Cache: Name → Promise<Szene>
  function hz3Prem(f){ if(HZ3_GLB[f]) return HZ3_GLB[f];
    return (HZ3_GLB[f]=new Promise((res,rej)=>{ try{ const L=DP3.loader(); L.load(HZ3_URL(f), g=>res(g.scene), undefined, e=>{ delete HZ3_GLB[f]; rej(e); }); }catch(e){ rej(e); } })); }

  // Eigene Blender-Modelle (.glb) – lokal im Browser gespeichert (IndexedDB)
  const DP3GLB={db:null};
  function dpGlbDb(){ if(DP3GLB.db) return DP3GLB.db; DP3GLB.db=new Promise((res,rej)=>{ try{ const r=indexedDB.open('dp3',1); r.onupgradeneeded=()=>{ r.result.createObjectStore('glb',{keyPath:'id'}); }; r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }catch(e){ rej(e); } }); return DP3GLB.db; }
  function dpGlbPut(rec){ return dpGlbDb().then(db=>new Promise((res,rej)=>{ const t=db.transaction('glb','readwrite'); t.objectStore('glb').put(rec); t.oncomplete=()=>res(rec.id); t.onerror=()=>rej(t.error); })); }
  function dpGlbGet(id){ return dpGlbDb().then(db=>new Promise((res,rej)=>{ const t=db.transaction('glb','readonly'), q=t.objectStore('glb').get(id); q.onsuccess=()=>res(q.result||null); q.onerror=()=>rej(q.error); })); }
  function dpGlbPick(done){ const inp=document.createElement('input'); inp.type='file'; inp.accept='.glb,.gltf,model/gltf-binary,model/gltf+json';
    inp.onchange=()=>{ const f=inp.files&&inp.files[0]; if(!f) return; if(f.size>25e6){ showToast('❌ Datei zu groß (max. 25 MB)'); return; } const rd=new FileReader(); rd.onload=()=>{ const id='u'+Date.now().toString(36); dpGlbPut({id, name:f.name.replace(/\.(glb|gltf)$/i,''), buf:rd.result}).then(()=>{ showToast('📦 '+f.name+' importiert – tippe jetzt auf einen freien Platz'); done&&done(id, f.name); }).catch(()=>showToast('❌ Speichern fehlgeschlagen')); }; rd.readAsArrayBuffer(f); };
    inp.click(); }
  Object.keys(HZ3_PREM).forEach(k=>{ const q=HZ3_PREM[k]; RE_FURN.push({k, i:q.i, n:q.n, p:q.p, cat:'premium', prem:1}); }); RE_FURN.push({k:'8', i:'📦', n:'Eigenes 3D-Modell (.glb)', p:0, cat:'premium', own:1});
  RE_FURN.forEach(x=>{ RE_FURNK[x.k]=x; x.where=x.cat==='premium'?(x.k==='8'?'both':'in'):x.cat==='garten'?'out':(['P','E','L','C','T','S','h','c','R','k','M','Y','m','J','X','s','v','i','y','G','V','N'].includes(x.k)?'both':'in'); });
  if(!RE_FCATS.some(c=>c[0]==='garten')) RE_FCATS.push(['garten','🌳 Garten']);
  if(!RE_FCATS.some(c=>c[0]==='premium')) RE_FCATS.push(['premium','💎 Premium 3D']);
  const hzIn=(x,y)=>x>=HZ_HX && x<HZ_HX+RE_RW && y>=HZ_HY && y<HZ_HY+RE_RH;
  const hzRing=(x,y)=>!hzIn(x,y) && x>=HZ_HX-1 && x<=HZ_HX+RE_RW && y>=HZ_HY-1 && y<=HZ_HY+RE_RH;
  const hzIsDoor=(x,y)=>x===HZ_DOOR[0] && y===HZ_DOOR[1];
  const hzOk=(x,y)=>x>=0 && y>=0 && x<HZ_W && y<HZ_H;
  function hzGardenDefault(seed, o){ o=o||{}; const r=reRng((seed||1)*7+3), N=HZ_W*HZ_H, gf=Array(N).fill('0'), gi=Array(N).fill('.'), gr=Array(N).fill('0');
    const S=(x,y,k,rot)=>{ if(hzOk(x,y) && !hzIn(x,y) && !hzRing(x,y)){ gi[y*HZ_W+x]=k; gr[y*HZ_W+x]=String(rot||0); } }, F=(x0,y0,x1,y1,c)=>{ for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++) if(hzOk(x,y) && !hzIn(x,y) && !hzRing(x,y)) gf[y*HZ_W+x]=c; };
    const dx=HZ_DOOR[0], by=HZ_DOOR[1];
    F(dx,by+1,dx,HZ_H-1,'1');                          // Weg zur Haustür
    F(dx-3,by+1,dx-1,by+3,'2');                        // Terrasse mit Grill
    S(dx-3,by+1,'g',0); S(dx-2,by+3,'t',0); S(dx-3,by+3,'b',1); S(dx-1,by+3,'b',3);
    if(o.pool){ F(dx+2,by+2,dx+4,by+6,'4'); F(dx+5,by+2,dx+5,by+6,'7'); S(dx+5,by+3,'l',3); S(dx+5,by+5,'l',3); }
    else { S(dx+3,by+3,'l',0); S(dx+4,by+3,'l',0); F(dx+2,by+5,dx+5,by+6,'5'); }
    S(1,1,'u'); S(HZ_W-2,1,'u'); S(1,HZ_H-3,'u'); S(HZ_W-2,HZ_H-3,'u'); S(2,Math.floor(HZ_H/2),'u'); S(HZ_W-3,Math.floor(HZ_H/2)-2,'u');
    S(dx-1,HZ_H-2,'a'); S(dx+1,HZ_H-2,'a');
    for(let y=HZ_HY;y<HZ_HY+RE_RH;y+=3){ S(HZ_HX-2,y,'n'); S(HZ_HX+RE_RW+1,y,'n'); }
    S(HZ_HX+2,HZ_HY-3,'f'); S(HZ_HX+1,HZ_HY-2,'b',2); S(HZ_HX+3,HZ_HY-2,'b',2);
    if(r()<0.5) S(HZ_W-3,HZ_H-6,'o',3);
    return {gf:gf.join(''), gi:gi.join(''), gr:gr.join('')}; }
  // Haus-Daten vervollständigen (alte Spielstände bekommen Garten, Drehung & Farben)
  function hzNorm(I, ctx){ ctx=ctx||{}; const N=HZ_W*HZ_H, n=RE_RW*RE_RH;
    if(!I.r || I.r.length!==n) I.r='0'.repeat(n);
    if(!I.gf || I.gf.length!==N || !I.gi || I.gi.length!==N || !I.gr || I.gr.length!==N){ const g=hzGardenDefault(ctx.seed, {pool:!!ctx.pool}); I.gf=g.gf; I.gi=g.gi; I.gr=g.gr; }
    if(!I.o) I.o=ctx.outC||'#f4efe6'; if(!I.rf) I.rf=ctx.roofC||'#7a3b2e'; if(!I.rt) I.rt=ctx.roofT||'gable';
    return I; }
  // ---------- Möbel-Modelle (vorne = +z, Drehung in 90°-Schritten) ----------
  function hzFurn(G, k, x, z, rot, C){
    const cs=Math.cos(rot), sn=Math.sin(rot), Pt=(lx,lz)=>[x+lx*cs+lz*sn, z-lx*sn+lz*cs];
    const bx=(lx,y,lz,sx,sy,sz,c)=>{ const p=Pt(lx,lz); G.box(p[0],y,p[1],sx,sy,sz,c,rot); };
    const rb=(lx,y,lz,sx,sy,sz,c,r)=>{ const p=Pt(lx,lz); G.rbox(p[0],y,p[1],sx,sy,sz,c,rot,r); };
    const cy=(lx,y,lz,r,h,c,seg,r2)=>{ const p=Pt(lx,lz); G.cyl(p[0],y,p[1],r,h,c,seg,r2); };
    const el=(lx,y,lz,rx,ry,rz,c,seg)=>{ const p=Pt(lx,lz); const ax=Math.abs(cs)>0.5; G.ellip(p[0],y,p[1],ax?rx:rz,ry,ax?rz:rx,c,seg); };
    const tb=(a,b,r0,r1,c,seg,caps)=>{ const p=Pt(a[0],a[2]), q=Pt(b[0],b[2]); G.tube([p[0],a[1],p[1]],[q[0],b[1],q[1]],r0,r1,c,seg||8,caps); };
    const pr=(pts,y,h,c)=>G.prism(pts,y,h,c,rot,x,z);
    const lamp=(lx,y,lz,c,kk,o)=>{ const p=Pt(lx,lz); C.lamps.push(Object.assign({x:p[0],y,z:p[1],c,k:kk},o||{})); };
    const spr=(ch,lx,y,lz,s,o)=>{ const p=Pt(lx,lz); C.sprites.push(Object.assign({ch,x:p[0],y,z:p[1],s},o||{})); };
    const A=C.accent, wood='#9a6a3a', dkw='#5a3a1f', steel='#c9d1d8', blk='#1b1d22', wht='#f4f4f2';
    const legs4=(hx,hz,h,r,c)=>{ for(const a of [-hx,hx]) for(const b of [-hz,hz]) tb([a,0,b],[a,h,b],r*0.8,r,c,6); };
    switch(k){
      case 'L': cy(0,0,0,0.15,0.03,'#33363c',14); tb([0,0.03,0],[0,1.18,0],0.018,0.018,'#888d94',6); cy(0,1.08,0,0.2,0.24,'#fff1cf',14,0.12); el(0,1.12,0,0.05,0.05,0.05,'#fff7d6',8); lamp(0,1.15,0,[1,0.82,0.5],1.5,{lamp:1}); break;
      case 'P': cy(0,0,0,0.15,0.3,'#b5523b',12,0.19); cy(0,0.28,0,0.2,0.04,'#9b4632',12); cy(0,0.3,0,0.17,0.02,'#4a3424',12);
        [[0,0.55,0,0.22,0.2],[0.12,0.72,0.05,0.15,0.16],[-0.1,0.75,-0.06,0.15,0.17],[0.02,0.9,0,0.12,0.12]].forEach(([a,y,b,r,h],i)=>el(a,y,b,r,h,r,i%2?'#3f9a44':'#2f7d36',9)); break;
      case 'E': cy(0,0,0,0.17,0.3,'#c98b5a',12,0.2); for(let s=0;s<5;s++) tb([0.01*s,0.3+s*0.24,0],[0.012*(s+1),0.54+s*0.24,0],0.065-s*0.006,0.06-s*0.006,s%2?'#8a6a3a':'#7a5a30',7);
        for(let q=0;q<7;q++){ const a=q/7*Math.PI*2; tb([0.06,1.5,0],[Math.cos(a)*0.55,1.25+((q%2)*0.12),Math.sin(a)*0.55],0.05,0.01,q%2?'#2e8b3a':'#3aa64a',5); } break;
      case 'R': for(const s of [-0.46,0.46]) bx(s,0,-0.28,0.04,1.45,0.36,wood); bx(0,1.41,-0.28,0.96,0.04,0.36,wood); bx(0,0,-0.45,0.92,1.45,0.02,dkw);
        for(let r=0;r<4;r++){ bx(0,0.04+r*0.35,-0.28,0.9,0.03,0.34,wood); let px=-0.42; while(px<0.4){ const w=0.04+((r*7+Math.round(px*50))%4)*0.012, hh=0.2+((r*3+Math.round(px*40))%3)*0.035; bx(px+w/2,0.07+r*0.35,-0.3,w,hh,0.22,['#c0392b','#2980b9','#27ae60','#f1c40f','#8e44ad','#e67e22','#ecf0f1'][(r*5+Math.round(px*60))%7]); px+=w+0.008; } } break;
      case 'B': bx(0,0.06,0,0.98,0.16,0.98,wood); legs4(0.44,0.44,0.06,0.04,dkw); rb(0,0.22,0.02,0.92,0.14,0.92,wht,0.05); rb(0,0.33,0.16,0.94,0.06,0.66,A,0.03); rb(0,0.37,0.44,0.94,0.03,0.12,R3X.shade(A,1.2),0.015);
        for(const s of [-0.22,0.22]) rb(s,0.35,-0.32,0.38,0.09,0.2,'#ffffff',0.04); rb(0,0.06,-0.47,0.98,0.72,0.08,R3X.shade(A,0.62),0.04); break;
      case 'S': bx(0,0.06,0.04,0.98,0.16,0.64,R3X.shade(A,0.8)); for(const s of [-0.42,0.42]) for(const b of [-0.22,0.28]) tb([s,0,b],[s,0.06,b],0.02,0.025,dkw,6);
        for(const s of [-0.21,0.21]){ rb(s,0.22,0.1,0.41,0.11,0.48,A,0.04); rb(s,0.22,-0.19,0.41,0.38,0.14,R3X.shade(A,0.9),0.05); }
        for(const s of [-0.46,0.46]) rb(s,0.06,0.04,0.1,0.38,0.64,R3X.shade(A,0.85),0.045); el(-0.3,0.42,-0.08,0.09,0.08,0.04,'#ffe08a',8); el(0.3,0.42,-0.08,0.09,0.08,0.04,'#ffffff',8); break;
      case 'V': bx(0,0.04,-0.24,0.96,0.3,0.38,dkw); for(const s of [-0.24,0.24]) bx(s,0.08,-0.05,0.44,0.22,0.01,'#6b4423'); tb([0,0.34,-0.3],[0,0.44,-0.3],0.02,0.02,'#333',6);
        bx(0,0.44,-0.3,0.94,0.54,0.035,'#0c0c0e'); bx(0,0.465,-0.28,0.88,0.49,0.008,'#3f74ff'); bx(0.2,0.6,-0.276,0.3,0.16,0.004,'#79c3ff'); lamp(0,0.7,-0.1,[0.25,0.4,1],0.7,{screen:1}); break;
      case 'C': rb(0,0.3,0.02,0.42,0.05,0.42,A,0.02); for(const a of [-0.17,0.17]) for(const b of [-0.15,0.18]) tb([a,0,b],[a,0.3,b],0.016,0.02,'#2b2b2b',6);
        tb([-0.17,0.3,-0.17],[-0.17,0.72,-0.2],0.016,0.016,'#2b2b2b',6); tb([0.17,0.3,-0.17],[0.17,0.72,-0.2],0.016,0.016,'#2b2b2b',6); rb(0,0.48,-0.19,0.42,0.26,0.04,A,0.02); break;
      case 'T': rb(0,0.5,0,0.96,0.05,0.78,'#a8763f',0.02); for(const a of [-0.4,0.4]) for(const b of [-0.31,0.31]) tb([a,0,b],[a,0.5,b],0.022,0.03,dkw,6); bx(0,0.552,0,0.22,0.004,0.74,'#e8d9b5');
        for(const [a,b] of [[-0.24,0.2],[0.24,0.2],[-0.24,-0.2],[0.24,-0.2]]){ cy(a,0.552,b,0.1,0.012,'#ffffff',14); el(a,0.57,b,0.05,0.02,0.04,['#e07a2f','#8bc34a','#c0392b','#f1c40f'][Math.round((a+b)*10)&3],8); }
        cy(0,0.552,0,0.045,0.14,'#5fa8d3',10,0.035); el(0,0.72,0,0.05,0.05,0.05,'#ff6fae',8); el(0.04,0.7,0.03,0.035,0.035,0.035,'#ffd60a',8); break;
      case 'F': bx(0,0,-0.3,0.98,1.05,0.4,'#9b4632'); bx(0,1.05,-0.32,1.04,0.07,0.46,'#6b3020'); bx(0,0.1,-0.11,0.56,0.5,0.02,'#141010'); bx(0,0,0,1.0,0.06,0.3,'#7a3426');
        for(const s of [-0.12,0.12]) tb([s-0.1,0.14,-0.14],[s+0.1,0.16,-0.18],0.035,0.035,'#5a3a1f',6); bx(0,1.12,-0.38,0.5,0.58,0.3,'#9b4632');
        spr('🔥',0,0.14,-0.1,0.45,{fire:1}); lamp(0,0.5,0.25,[1,0.45,0.1],1.2,{fire:1}); break;
      case 'h': el(0,0.26,0,0.11,0.1,0.2,'#a0622d',10); el(0,0.38,0.2,0.08,0.08,0.09,'#a0622d',10); el(0,0.36,0.29,0.035,0.03,0.04,'#3a2a20',8); for(const s of [-0.06,0.06]){ el(s,0.43,0.18,0.025,0.05,0.02,'#6b3e1c',6); tb([s,0,0.12],[s,0.2,0.12],0.025,0.028,'#a0622d',6); tb([s,0,-0.12],[s,0.2,-0.12],0.025,0.028,'#a0622d',6); }
        tb([0,0.3,-0.18],[0,0.42,-0.28],0.02,0.012,'#a0622d',6); el(-0.03,0.4,0.27,0.012,0.012,0.012,'#111',6); el(0.03,0.4,0.27,0.012,0.012,0.012,'#111',6); break;
      case 'c': el(0,0.17,0,0.08,0.07,0.15,'#e08a3a',10); el(0,0.27,0.14,0.07,0.065,0.065,'#e08a3a',10); for(const s of [-0.04,0.04]){ cy(s,0.31,0.14,0.025,0.06,'#c06a2a',4,0); tb([s,0,0.08],[s,0.14,0.08],0.018,0.02,'#e08a3a',6); tb([s,0,-0.08],[s,0.14,-0.08],0.018,0.02,'#e08a3a',6); }
        tb([0,0.2,-0.14],[0,0.38,-0.26],0.016,0.012,'#e08a3a',6); el(-0.025,0.29,0.2,0.012,0.014,0.01,'#2d6a2d',6); el(0.025,0.29,0.2,0.012,0.014,0.01,'#2d6a2d',6); break;
      case 'K': rb(0,0,-0.12,0.66,1.32,0.62,'#e3e8ec',0.06); bx(0,0.86,0.192,0.6,0.008,0.01,'#9aa3ab'); for(const y of [0.5,1.0]) tb([0.24,y,0.21],[0.24,y+0.24,0.21],0.014,0.014,'#8e969e',6); bx(-0.15,1.08,0.191,0.14,0.08,0.006,'#2bd3ff'); break;
      case 'H': bx(0,0,-0.18,0.92,0.62,0.6,wht); bx(0,0.62,-0.18,0.94,0.03,0.62,'#121212'); for(const a of [-0.2,0.2]) for(const b of [-0.32,-0.04]){ cy(a,0.65,b,0.1,0.006,'#3a3a3a',14); cy(a,0.652,b,0.06,0.006,'#5a1a10',14); }
        bx(0,0.12,0.125,0.72,0.38,0.01,'#1d1d22'); tb([-0.3,0.53,0.14],[0.3,0.53,0.14],0.012,0.012,steel,6); for(let q=-2;q<=2;q++) cy(q*0.15,0.56,0.12,0.022,0.03,'#777',8);
        bx(0,1.3,-0.3,0.8,0.12,0.38,steel); bx(0,1.42,-0.38,0.3,0.3,0.2,steel); el(0,0.68,-0.04,0.08,0.03,0.08,'#9b6a3a',8); break;
      case 'd': bx(0,0,-0.1,0.7,0.5,0.5,steel); bx(0,0.5,-0.1,0.72,0.03,0.52,'#9aa3ab'); tb([0,0.53,-0.05],[0,1.28,-0.05],0.012,0.012,'#ccc',6); cy(0,0.6,-0.05,0.12,0.6,'#a0612d',12,0.17); for(let q=0;q<4;q++) cy(0,0.68+q*0.13,-0.05,0.13+q*0.01,0.015,'#7a4a1f',12);
        bx(0,0.56,-0.33,0.5,0.62,0.04,'#5a5f66'); bx(0,0.62,-0.31,0.4,0.5,0.01,'#ff6a1a'); lamp(0,0.9,0.1,[1,0.4,0.1],0.6,{fire:1}); break;
      case 'A': pr([[-0.46,-0.1],[-0.4,0.18],[-0.2,0.3],[0.2,0.3],[0.4,0.18],[0.46,-0.1],[0.4,-0.25],[0.2,-0.32],[-0.2,-0.32],[-0.4,-0.25]],0.06,0.36,wht);
        pr([[-0.38,-0.08],[-0.32,0.14],[-0.16,0.23],[0.16,0.23],[0.32,0.14],[0.38,-0.08],[0.32,-0.2],[0.16,-0.25],[-0.16,-0.25],[-0.32,-0.2]],0.06,0.36,'#8fd8f2');
        for(const [a,b] of [[-0.36,-0.2],[0.36,-0.2],[-0.36,0.15],[0.36,0.15]]) el(a,0.03,b,0.04,0.04,0.04,'#d4a017',6); tb([0.42,0.3,-0.05],[0.42,0.55,-0.05],0.015,0.015,steel,6); tb([0.42,0.55,-0.05],[0.32,0.55,-0.05],0.012,0.012,steel,6); spr('🫧',0.1,0.42,0,0.3,{bob:1}); break;
      case 'O': cy(0,0,0.06,0.12,0.28,wht,14,0.17); cy(0,0.28,0.06,0.18,0.035,'#fbfbfb',16); cy(0,0.3,0.06,0.13,0.02,'#d6eef8',14); bx(0,0.32,-0.12,0.36,0.03,0.06,wht);
        bx(0,0.2,-0.3,0.38,0.42,0.16,wht); bx(0,0.62,-0.3,0.4,0.03,0.18,'#f0f0f0'); cy(0,0.65,-0.3,0.03,0.01,'#bbb',10); break;
      case 'U': bx(0,0,0,0.94,0.05,0.94,'#dfe3e6'); bx(0,0.05,-0.46,0.94,1.55,0.02,'#bfe6ff'); bx(-0.46,0.05,0,0.02,1.55,0.94,'#bfe6ff'); tb([0.3,0.05,-0.44],[0.3,1.62,-0.44],0.015,0.015,steel,6); tb([0.3,1.62,-0.44],[0.3,1.62,-0.2],0.012,0.012,steel,6); cy(0.3,1.56,-0.2,0.12,0.03,steel,14); el(0.2,0.05,0.2,0.05,0.008,0.05,'#7aa',6); break;
      case 'j': rb(0,0,-0.1,0.62,0.74,0.6,wht,0.05); tb([0,0.38,0.2],[0,0.38,0.215],0.22,0.22,'#c9cfd4',16,true); tb([0,0.38,0.21],[0,0.38,0.222],0.16,0.16,'#2b3a4a',16,true); bx(0,0.62,0.2,0.5,0.06,0.01,'#d9dee2'); cy(0.18,0.62,0.205,0.03,0.01,'#555',8); break;
      case 'G': bx(0,0.56,-0.12,0.98,0.035,0.6,'#141418'); bx(0,0.555,0.18,0.98,0.012,0.01,'#ff2bd6'); for(const s of [-0.44,0.44]) bx(s,0,-0.12,0.05,0.56,0.55,'#1b1b20');
        for(const [a,ry,dz] of [[-0.3,0.35,0.06],[0,0,0],[0.3,-0.35,0.06]]){ const p=Pt(a,-0.3+dz); G.box(p[0],0.64,p[1],0.31,0.3,0.025,'#0b0b0e',rot+ry); const q=Pt(a,-0.285+dz); G.box(q[0],0.655,q[1],0.29,0.27,0.006,['#7a3cff','#3f6cff','#00c2ff'][Math.round(a*3.4)+1],rot+ry); }
        tb([0,0.6,-0.3],[0,0.64,-0.3],0.02,0.02,'#222',6); bx(0,0.6,0.02,0.44,0.02,0.14,'#202024'); bx(0,0.62,0.02,0.4,0.006,0.1,'#b14dff'); el(0.3,0.61,0.03,0.035,0.02,0.05,'#26262a',8);
        bx(0.36,0,-0.18,0.2,0.46,0.42,'#18181d'); bx(0.255,0.04,-0.18,0.008,0.38,0.36,'#2a1648'); el(0.25,0.3,-0.1,0.005,0.06,0.06,'#ff2bd6',8); el(0.25,0.14,-0.1,0.005,0.06,0.06,'#00e5ff',8);
        lamp(0,0.9,0,[0.55,0.25,1],0.7,{screen:1}); break;
      case 'y': cy(0,0,0,0.22,0.03,'#1a1a1a',5); for(let q=0;q<5;q++){ const a=q/5*Math.PI*2; el(Math.cos(a)*0.22,0.03,Math.sin(a)*0.22,0.03,0.03,0.03,'#111',6); } tb([0,0.03,0],[0,0.3,0],0.03,0.03,'#333',8);
        rb(0,0.3,0.02,0.46,0.08,0.44,'#1b1b20',0.03); rb(0,0.32,-0.2,0.44,0.62,0.08,'#1b1b20',0.04); for(const s of [-0.19,0.19]){ rb(s,0.36,-0.15,0.06,0.5,0.06,'#e02424',0.02); rb(s,0.3,0.05,0.08,0.1,0.36,'#e02424',0.02); tb([s*1.25,0.33,0.02],[s*1.25,0.48,0.02],0.015,0.015,'#333',6); bx(s*1.25,0.48,0.02,0.06,0.03,0.26,'#222'); }
        rb(0,0.86,-0.2,0.26,0.1,0.07,'#e02424',0.03); break;
      case 'X': bx(0,0,-0.05,0.68,0.78,0.6,'#1d1d3a'); bx(0,0.78,-0.15,0.68,0.62,0.4,'#1d1d3a'); bx(0,0.85,0.06,0.56,0.46,0.02,'#00e5ff'); bx(0,0.74,0.17,0.66,0.06,0.3,'#ff2d55');
        tb([-0.12,0.8,0.2],[-0.12,0.88,0.2],0.012,0.012,'#222',6); el(-0.12,0.89,0.2,0.03,0.03,0.03,'#ff3b30',8); for(let q=0;q<4;q++) cy(0.04+q*0.06,0.8,0.18+(q%2)*0.04,0.02,0.015,['#ffd60a','#2bd36b','#3f74ff','#ff2bd6'][q],8);
        bx(0,1.4,-0.1,0.7,0.16,0.5,'#ffd60a'); for(const s of [-0.345,0.345]) bx(s,0.1,-0.05,0.01,1.2,0.5,'#8b5cf6'); lamp(0,1.1,0.2,[0,0.8,1],0.6,{screen:1}); break;
      case 'N': { const outl=[[-0.46,0.3],[0.46,0.3],[0.46,0.06],[0.4,-0.14],[0.26,-0.3],[0.08,-0.42],[-0.14,-0.48],[-0.46,-0.48]];
        pr(outl,0.42,0.2,'#0e0e10'); pr(outl.map(([a,b])=>[a*0.96,b*0.96]),0.62,0.01,'#1c1406');
        const lid=outl.map(([a,b])=>{ const p=Pt(a,b); return [p[0],0.63+(a+0.46)*0.55,p[1]]; }); for(let q=1;q<lid.length-1;q++) G.tri(lid[0],lid[q],lid[q+1],[-sn*0.4-cs*0.48,0.85,-cs*0.4+sn*0.48],'#141416');
        tb([0.34,0.63,0.0],[0.34,1.0,0.0],0.008,0.008,'#111',4);
        for(const [a,b] of [[-0.38,0.22],[0.38,0.22],[-0.3,-0.4]]) tb([a,0,b],[a,0.42,b],0.03,0.035,'#0e0e10',8);
        bx(0,0.44,0.37,0.86,0.03,0.14,'#0e0e10'); bx(0,0.47,0.38,0.82,0.02,0.11,'#fafafa'); for(let q=0;q<14;q++){ if([2,6,9,13].includes(q)) continue; bx(-0.38+q*0.057+0.028,0.49,0.355,0.026,0.014,0.065,'#111'); }
        bx(0,0.47,0.31,0.86,0.12,0.02,'#0e0e10'); tb([0,0.05,0.18],[0,0.42,0.22],0.02,0.02,'#c9a227',6);
        rb(0,0.3,0.68,0.5,0.06,0.24,'#141416',0.02); for(const s of [-0.2,0.2]) tb([s,0,0.68],[s,0.3,0.68],0.018,0.02,'#141416',6); break; }
      case 'J': bx(0,0,-0.15,0.96,0.72,0.5,'#141418'); bx(0,0.1,0.105,0.9,0.5,0.01,'#ff2bd6'); bx(0,0.72,-0.15,0.98,0.04,0.52,'#222');
        for(const s of [-0.28,0.28]){ cy(s,0.76,-0.12,0.17,0.02,'#2a2a2a',18); cy(s,0.78,-0.12,0.14,0.012,'#0e0e0e',18); cy(s,0.79,-0.12,0.03,0.01,'#ff2bd6',8); }
        bx(0,0.76,-0.12,0.2,0.04,0.3,'#333'); for(let q=0;q<3;q++) cy(-0.05+q*0.05,0.8,-0.05,0.012,0.02,'#2bffd5',6); bx(0,0.76,-0.36,0.34,0.02,0.22,'#c9d1d8'); lamp(0,0.9,0.2,[1,0.2,0.7],0.5,{screen:1}); break;
      case 'm': cy(0,0,0,0.13,0.02,'#222',14); tb([0,0.02,0],[0,1.0,0],0.012,0.012,'#555',6); tb([0,1.0,0],[0,1.08,0.08],0.01,0.01,'#555',6); el(0,1.11,0.11,0.035,0.05,0.035,'#888',10); el(0,1.14,0.12,0.04,0.035,0.04,'#bbb',10); break;
      case 'Q': bx(0,0,-0.15,0.94,0.45,0.48,blk); bx(0,0.45,-0.15,0.92,0.56,0.46,'#36b3e8'); bx(0,1.01,-0.15,0.94,0.05,0.48,'#222'); bx(0,0.47,-0.15,0.88,0.06,0.42,'#e7d29c'); el(-0.2,0.55,-0.2,0.05,0.08,0.05,'#2e8b3a',6); el(0.25,0.55,-0.1,0.06,0.04,0.06,'#888',6);
        spr('🐠',0,0.62,0.12,0.32,{bob:1}); lamp(0,0.9,0,[0.1,0.7,1],0.5,{screen:1}); break;
      case 'k': bx(0,0.42,0,0.96,0.24,0.62,'#2a8a3a'); bx(0,0.66,0,0.96,0.02,0.62,'#3fa64e'); for(const s of [-0.49,0.49]) bx(s,0.42,0,0.04,0.28,0.66,'#6b4423'); legs4(0.42,0.24,0.42,0.035,'#3a2a1a');
        for(let q=-3;q<=3;q++){ const zz=q*0.075; tb([-0.6,0.62,zz],[0.6,0.62,zz],0.009,0.009,'#ccc',5); for(let pp=-1;pp<=1;pp++) bx(pp*0.2+q*0.02,0.56,zz,0.04,0.1,0.03,q%2?'#e02424':'#3f74ff'); } break;
      case 'M': rb(0,0.24,0.1,0.3,0.07,0.7,'#222',0.03); legs4(0.1,0.3,0.24,0.025,'#555'); for(const s of [-0.38,0.38]) tb([s,0,-0.3],[s,1.0,-0.3],0.025,0.025,'#555',6);
        tb([-0.55,0.82,-0.28],[0.55,0.82,-0.28],0.014,0.014,'#bbb',6); for(const s of [-0.48,0.48]) tb([s-0.03,0.82,-0.28],[s+0.03,0.82,-0.28],0.12,0.12,'#111',14,true); break;
      case 'Y': bx(0,0,0,0.42,0.5,0.42,'#2d2d2d'); bx(0,0.5,0,0.3,0.06,0.3,'#3a3a3a'); cy(0,0.56,0,0.05,0.1,'#d4a017',10,0.03); cy(0,0.66,0,0.04,0.06,'#e9c046',10,0.04); cy(0,0.72,0,0.07,0.22,'#ffd60a',14,0.17);
        for(const s of [-1,1]) tb([s*0.15,0.88,0],[s*0.22,0.8,0],0.015,0.015,'#e9c046',6); break;
      case 'Z': rb(0,0,-0.08,0.7,0.82,0.66,'#5f646c',0.04); tb([0,0.45,0.25],[0,0.45,0.29],0.11,0.11,'#9aa3ab',16,true); for(let q=0;q<4;q++){ const a=q*Math.PI/2; tb([0,0.45,0.29],[Math.cos(a)*0.09,0.45+Math.sin(a)*0.09,0.3],0.01,0.01,'#ccc',5); }
        for(let q=0;q<3;q++) bx(-0.12+q*0.12,0.82,-0.05,0.1,0.05,0.18,'#ffd60a'); bx(0,0.87,-0.05,0.1,0.05,0.18,'#ffd60a'); break;
      case 's': bx(0,0,-0.22,0.96,0.3,0.42,'#6b4423'); bx(-0.15,0.3,-0.2,0.32,0.06,0.24,'#f2f2f2'); bx(-0.15,0.32,-0.07,0.3,0.006,0.01,'#2b7bff'); el(0.22,0.33,-0.08,0.08,0.025,0.05,'#1b1b20',8);
        bx(0,0.36,-0.36,0.8,0.46,0.03,'#0c0c0e'); bx(0,0.38,-0.344,0.74,0.41,0.006,'#2bd36b'); lamp(0,0.6,-0.1,[0.2,1,0.5],0.5,{screen:1}); break;
      case 'v': cy(0,0,0,0.18,0.24,'#2a2a2a',14,0.12); cy(0,0.24,0,0.34,0.03,'#cfe8f2',20); bx(-0.08,0.27,0.05,0.2,0.03,0.14,'#c0392b'); cy(0.12,0.27,-0.06,0.04,0.07,'#ffffff',10); break;
      case 'i': el(0,0.17,0,0.32,0.18,0.32,A,14); el(0,0.3,0.04,0.2,0.06,0.18,R3X.shade(A,0.8),12); break;
      case 'q': bx(0,0,-0.2,0.98,0.66,0.58,'#f2efe9'); for(const s of [-0.25,0.25]){ bx(s,0.08,0.092,0.44,0.24,0.006,'#e2ddd5'); bx(s,0.38,0.092,0.44,0.22,0.006,'#e2ddd5'); tb([s-0.08,0.33,0.1],[s+0.08,0.33,0.1],0.008,0.008,steel,5); }
        bx(0,0.66,-0.18,1.0,0.04,0.64,'#d9d5cf'); bx(0.2,0.68,-0.2,0.34,0.01,0.3,'#9aa3ab'); tb([0.2,0.69,-0.42],[0.2,0.86,-0.42],0.012,0.012,steel,6); tb([0.2,0.86,-0.42],[0.2,0.82,-0.3],0.01,0.01,steel,6);
        bx(-0.22,0.7,-0.15,0.3,0.02,0.2,'#c8955a'); el(-0.28,0.74,-0.15,0.035,0.035,0.035,'#e74c3c',8); el(-0.18,0.74,-0.12,0.03,0.03,0.03,'#8bc34a',8); el(-0.2,0.74,-0.2,0.04,0.02,0.03,'#f39c12',8); break;
      // ---- Garten ----
      case 'g': for(let q=0;q<3;q++){ const a=q/3*Math.PI*2+0.5; tb([Math.cos(a)*0.06,0.44,Math.sin(a)*0.06],[Math.cos(a)*0.22,0,Math.sin(a)*0.22],0.016,0.016,'#2b2b2b',6); }
        cy(0,0.42,0,0.12,0.2,'#151515',16,0.26); cy(0,0.62,0,0.265,0.015,'#3a3a3a',18,0.26); for(let q=-3;q<=3;q++) tb([-0.24,0.64,q*0.06],[0.24,0.64,q*0.06],0.005,0.005,'#9aa3ab',4);
        for(let q=0;q<4;q++) tb([-0.14+q*0.08,0.66,-0.08],[-0.14+q*0.08,0.66,0.1],0.022,0.022,'#b5651d',8,'round');
        el(0.36,0.5,0,0.03,0.2,0.24,'#151515',12); bx(-0.42,0.5,0,0.18,0.02,0.3,'#8a5a2b'); lamp(0,0.75,0,[1,0.4,0.1],0.5,{fire:1}); break;
      case 't': cy(0,0,0,0.1,0.48,'#e8e2d4',12,0.05); cy(0,0.48,0,0.38,0.03,'#efe9dc',22); tb([0,0.51,0],[0,1.62,0],0.018,0.018,'#ddd',6);
        cy(0,1.42,0,0.6,0.22,A,16,0.03); cy(0,1.4,0,0.6,0.025,R3X.shade(A,0.75),16); cy(0.1,0.51,0.1,0.04,0.06,'#ffffff',8); el(-0.15,0.53,-0.08,0.06,0.02,0.06,'#f5d76e',8); break;
      case 'b': for(let q=0;q<3;q++) bx(0,0.32,-0.1+q*0.1,0.96,0.03,0.085,'#a8723f'); for(let q=0;q<3;q++) bx(0,0.44+q*0.1,-0.2,0.96,0.07,0.025,'#a8723f');
        for(const s of [-0.42,0.42]){ tb([s,0,0.1],[s,0.32,0.08],0.02,0.02,'#2b2b2b',6); tb([s,0,-0.2],[s,0.68,-0.21],0.02,0.02,'#2b2b2b',6); tb([s,0.46,-0.2],[s,0.46,0.12],0.016,0.016,'#2b2b2b',6); } break;
      case 'l': legs4(0.18,0.36,0.14,0.016,'#cfcfcf'); bx(0,0.14,0.08,0.44,0.04,0.66,'#e8e2d4'); rb(0,0.18,0.12,0.4,0.05,0.56,'#ffffff',0.02);
        for(let q=0;q<4;q++) rb(0,0.2+q*0.07,-0.22-q*0.045,0.4,0.07,0.07,q%2?A:'#ffffff',0.02); el(0,0.5,-0.36,0.12,0.04,0.05,'#ffffff',8); break;
      case 'f': for(let q=0;q<10;q++){ const a=q/10*Math.PI*2; el(Math.cos(a)*0.3,0.07,Math.sin(a)*0.3,0.1,0.08,0.09,q%2?'#8d8d8d':'#a9a9a9',8); }
        for(let q=0;q<3;q++){ const a=q/3*Math.PI; tb([Math.cos(a)*0.18,0.06,Math.sin(a)*0.18],[-Math.cos(a)*0.18,0.1,-Math.sin(a)*0.18],0.03,0.03,'#5a3a1f',6); } spr('🔥',0,0.06,0,0.5,{fire:1}); lamp(0,0.5,0,[1,0.45,0.1],1.4,{fire:1}); break;
      case 'u': tb([0,0,0],[0.03,1.15,0.02],0.1,0.07,'#6b4423',8); for(const [a,y,b,r] of [[0,1.45,0,0.55],[0.28,1.3,0.15,0.38],[-0.26,1.32,-0.12,0.4],[0.05,1.85,0.05,0.38],[-0.12,1.25,0.26,0.32]]) el(a,y,b,r,r*0.85,r,y>1.6?'#4caf50':'#3a9b3f',10); break;
      case 'e': rb(0,0,0,0.98,0.72,0.52,'#2f7d32',0.08); for(let q=0;q<4;q++) el(-0.36+q*0.24,0.7,((q*7)%3-1)*0.06,0.16,0.1,0.18,'#3a9b3f',8); break;
      case 'z': for(const s of [-0.45,0.45]) bx(s,0,0,0.07,0.72,0.07,'#f4f4f2'); for(const y of [0.22,0.52]) bx(0,y,0,0.96,0.05,0.035,'#f4f4f2'); for(let q=0;q<6;q++){ bx(-0.375+q*0.15,0,0.02,0.06,0.64,0.02,'#ffffff'); cy(-0.375+q*0.15,0.64,0.02,0.03,0.06,'#ffffff',4,0); } break;
      case 'n': bx(0,0,0,0.96,0.14,0.96,'#7a4a2a'); bx(0,0.14,0,0.86,0.01,0.86,'#4a3424'); for(let q=0;q<9;q++){ const a=-0.3+(q%3)*0.3, b=-0.3+Math.floor(q/3)*0.3; tb([a,0.14,b],[a,0.36,b],0.008,0.008,'#2e8b3a',4); el(a,0.38,b,0.05,0.04,0.05,['#ff6fae','#ffd60a','#ff4d4d','#b14dff','#ffffff'][q%5],8); } break;
      case 'w': pr([[-0.48,-0.2],[-0.2,-0.48],[0.2,-0.48],[0.48,-0.2],[0.48,0.2],[0.2,0.48],[-0.2,0.48],[-0.48,0.2]],0,0.5,'#8a5a2b');
        pr([[-0.4,-0.17],[-0.17,-0.4],[0.17,-0.4],[0.4,-0.17],[0.4,0.17],[0.17,0.4],[-0.17,0.4],[-0.4,0.17]],0,0.46,'#46d3f0'); spr('🫧',0,0.55,0,0.32,{bob:1}); lamp(0,0.5,0,[0.2,0.8,1],0.6,{screen:1}); break;
      case 'o': tb([0,0,-0.3],[0,2.0,-0.3],0.04,0.04,'#2b2b2b',8); bx(0,1.75,-0.24,0.7,0.46,0.04,'#ffffff'); bx(0,1.8,-0.215,0.24,0.18,0.01,'#e02424');
        for(let q=0;q<10;q++){ const a0=q/10*Math.PI*2, a1=(q+1)/10*Math.PI*2; tb([Math.cos(a0)*0.13,1.78,-0.08+Math.sin(a0)*0.13],[Math.cos(a1)*0.13,1.78,-0.08+Math.sin(a1)*0.13],0.008,0.008,'#ff6a00',4); tb([Math.cos(a0)*0.13,1.78,-0.08+Math.sin(a0)*0.13],[Math.cos(a0)*0.08,1.6,-0.08+Math.sin(a0)*0.08],0.004,0.004,'#ffffff',3); }
        el(0.3,0.1,0.3,0.1,0.1,0.1,'#e8731a',10); break;
      case 'x': for(const s of [-0.18,0.18]){ tb([s,0,-0.4],[s,1.0,-0.4],0.02,0.02,'#3f74ff',6); tb([s,0,-0.1],[s,1.0,-0.1],0.02,0.02,'#3f74ff',6); } for(let q=1;q<5;q++) tb([-0.18,q*0.2,-0.4],[0.18,q*0.2,-0.4],0.012,0.012,'#ffd60a',5);
        bx(0,0.98,-0.25,0.4,0.04,0.34,'#ffd60a'); for(let q=0;q<6;q++) bx(0,0.92-q*0.16,-0.06+q*0.1,0.34,0.04,0.12,'#e02424'); break;
      case 'a': tb([0,0,0],[0,0.95,0],0.025,0.02,'#2b2b2b',6); bx(0,0.95,0,0.14,0.2,0.14,'#2b2b2b'); bx(0,0.97,0,0.11,0.16,0.11,'#ffe7a8'); cy(0,1.15,0,0.1,0.06,'#2b2b2b',4,0); lamp(0,1.05,0,[1,0.8,0.45],1.2,{lamp:1}); break;
      case 'I': { const a=document.createElement('canvas'); a.width=a.height=64; reArtDraw(a.getContext('2d'), C.art, 0, 0, 64); tb([-0.18,0,-0.2],[-0.05,0.9,-0.3],0.015,0.015,'#6b4423',5); tb([0.18,0,-0.2],[0.05,0.9,-0.3],0.015,0.015,'#6b4423',5); tb([0,0,-0.45],[0,0.9,-0.3],0.015,0.015,'#6b4423',5);
        const p=Pt(0,-0.24); C.sprites.push({tex:C.tex(a),x:p[0],y:0.48,z:p[1],s:0.62,fixed:1,ry:rot}); bx(0,0.46,-0.27,0.7,0.68,0.035,'#c79b2b'); break; }
      default: { const it=RE_FURNK[k]; if(it) spr(it.i,0,0.02,0,0.7,{bob:(k==='h'||k==='c')?1:0}); }
    }
  }
  // ---------- Engine ----------
  const HZ_FS=0.78;   // Figuren-Maßstab (Figur ≈ 1,2 Felder groß)
  function hz3dCreate(o){
    const R={on:false, ok:false};
    const cv=document.createElement('canvas'); cv.className='rr3'; o.stage.appendChild(cv);
    let gl=null; try{ gl=cv.getContext('webgl',{antialias:true, alpha:false, preserveDrawingBuffer:!!o.keep}) || cv.getContext('experimental-webgl'); }catch(e){}
    if(!gl){ cv.remove(); return R; }
    const VS='attribute vec3 p,n,c;attribute vec2 uv;uniform mat4 P,V,M;uniform vec3 tint;varying vec3 vN,vC,vW;varying vec2 vU;void main(){vec4 w=M*vec4(p,1.);vW=w.xyz;vN=mat3(M)*n;vC=c*tint;vU=uv;gl_Position=P*V*w;}';
    const FS='precision mediump float;uniform vec3 L,Lc,Amb,fogC,eye;uniform float fogN,fogF,useTex,emis,alpha,unlit,spr;uniform sampler2D tex;uniform vec3 plP[6];uniform vec3 plC[6];varying vec3 vN,vC,vW;varying vec2 vU;'+
      'void main(){vec4 tx=useTex>.5?texture2D(tex,vU):vec4(1.);vec3 col=vC*tx.rgb;vec3 o;if(unlit>.5){o=col*spr;}else{vec3 nn=normalize(vN);float hemi=.5+.5*nn.y;vec3 lit=Amb*(.75+.35*hemi)+Lc*max(dot(nn,normalize(L)),0.);'+
      'for(int i=0;i<6;i++){vec3 lv=plP[i]-vW;float dd=dot(lv,lv);lit+=plC[i]*(0.35+0.65*max(dot(nn,normalize(lv)),0.))/(1.+dd*1.6);}o=col*lit+col*emis;}'+
      'float fd=distance(vW,eye);o=mix(o,fogC,clamp((fd-fogN)/(fogF-fogN),0.,1.));float a=alpha*tx.a;if(a<0.03)discard;gl_FragColor=vec4(o,a);}';
    const sh=(t,s)=>{ const x=gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x); if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    let pr; try{ pr=gl.createProgram(); gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS)); gl.linkProgram(pr); if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) throw new Error('link'); }catch(e){ cv.remove(); return R; }
    gl.useProgram(pr); R.ok=true;
    const A={}, U={}; ['p','n','c','uv'].forEach(k=>A[k]=gl.getAttribLocation(pr,k));
    ['P','V','M','tint','L','Lc','Amb','fogC','eye','fogN','fogF','useTex','emis','alpha','unlit','spr','tex'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
    U.plP=gl.getUniformLocation(pr,'plP'); U.plC=gl.getUniformLocation(pr,'plC');
    const meshes=new Set(), texs=[];
    const upload=G=>{ const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G.a),gl.STATIC_DRAW); const m={b, n:G.a.length/11}; meshes.add(m); return m; };
    const drop=m=>{ if(m){ try{ gl.deleteBuffer(m.b); }catch(e){} meshes.delete(m); } };
    const tex=canvas=>{ const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); texs.push(t); return t; };
    const draw=(m,M,opt)=>{ if(!m||!m.n) return; opt=opt||{}; gl.bindBuffer(gl.ARRAY_BUFFER,m.b); const st=44;
      gl.vertexAttribPointer(A.p,3,gl.FLOAT,false,st,0); gl.vertexAttribPointer(A.n,3,gl.FLOAT,false,st,12); gl.vertexAttribPointer(A.c,3,gl.FLOAT,false,st,24); gl.vertexAttribPointer(A.uv,2,gl.FLOAT,false,st,36);
      gl.uniformMatrix4fv(U.M,false,M); gl.uniform3fv(U.tint,opt.tint||[1,1,1]); gl.uniform1f(U.emis,opt.emis||0); gl.uniform1f(U.alpha,opt.alpha===undefined?1:opt.alpha); gl.uniform1f(U.unlit,opt.unlit?1:0);
      if(opt.tex){ gl.uniform1f(U.useTex,1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,opt.tex); gl.uniform1i(U.tex,0); } else gl.uniform1f(U.useTex,0);
      gl.drawArrays(gl.TRIANGLES,0,m.n); };
    ['p','n','c','uv'].forEach(k=>{ if(A[k]>=0) gl.enableVertexAttribArray(A[k]); });
    const W=HZ_W, H=HZ_H, wx=gx=>gx+0.5-W/2, wz=gy=>gy+0.5-H/2;
    const emoTex={}; const emoji=ch=>{ if(emoTex[ch]) return emoTex[ch]; const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'); g.font=reEmojiFont(92); g.textAlign='center'; g.textBaseline='middle'; g.fillText(ch,64,70); return (emoTex[ch]=tex(c)); };
    const shadowTex=(()=>{ const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'), gr=g.createRadialGradient(32,32,2,32,32,31); gr.addColorStop(0,'rgba(0,0,0,.5)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); return tex(c); })();
    const quadM=(()=>{ const G=R3G(); G.quad([-.5,0,0],[.5,0,0],[.5,1,0],[-.5,1,0],[0,0,1],'#ffffff',[0,1,1,1,1,0,0,0]); return upload(G); })();
    const flatM=(()=>{ const G=R3G(); G.flat(0,0,0,1,1,'#ffffff',[0,1,1,1,1,0,0,0]); return upload(G); })();
    let M3={}, sprites=[], lamps=[];
    const accent=o.accent||'#4a6fd1';
    // ---- Welt bauen ----
    function build(){
      const I=o.getI(); sprites=[]; lamps=[]; Object.values(M3).forEach(drop); M3={};
      const wallC=R3X.col(RE_WALLC[I.w||0]||RE_WALLC[0]), outC=R3X.col(I.o||'#f4efe6'), roofC=R3X.col(I.rf||'#7a3b2e');
      const gG=R3G(), hG=R3G(), iw=R3G(), wG=R3G(), rG=R3G(), sides=[R3G(),R3G(),R3G(),R3G()];
      const C={accent, lamps, sprites, tex, art:I.a};
      const gfAt=(x,y)=>hzOk(x,y)&&!hzIn(x,y)&&!hzRing(x,y)?I.gf[y*W+x]:'x';
      // Umgebung: Wiese, Gehweg & Straße vor dem Haus
      const half=[W/2,H/2]; gG.flat(0,-0.04,-H/2-30,140,60,'#4f9a3e'); gG.flat(-W/2-30,-0.04,0,60,H,'#4f9a3e'); gG.flat(W/2+30,-0.04,0,60,H,'#4f9a3e');
      gG.flat(0,-0.03,H/2+0.8,W+60,1.6,'#d6d2c8'); gG.flat(0,-0.035,H/2+4,W+60,4.8,'#3b3e44'); for(let x=-W/2-28;x<W/2+28;x+=2.4) gG.flat(x,-0.03,H/2+4,1.2,0.12,'#f2f2f2'); gG.flat(0,-0.04,H/2+36,140,60,'#4f9a3e');
      for(let k=0;k<6;k++){ const sx=k%2?-1:1, zz=-H/2+3+k*5; hzFurn(gG,'u',sx*(W/2+2.5+(k%3)),zz,0,C); }
      // Grundstück: Rasen, Wege, Deck, Pool …
      for(let y=0;y<H;y++) for(let x=0;x<W;x++){ if(hzIn(x,y)) continue; const X=wx(x), Z=wz(y);
        if(hzRing(x,y)){ if(hzIsDoor(x,y)){ gG.box(X,-0.02,Z,1,0.08,1,'#d9d2c3'); gG.box(X,-0.02,Z+0.35,0.9,0.04,0.3,'#cfc6b4'); gG.flat(X,0.065,Z-0.05,0.7,0.4,'#7a4a2a'); }
          else { gG.box(X,-0.02,Z,1,0.1,1,'#bdb7ab'); if((x+y)%3===0) gG.ellip(X,0.16,Z,0.2,0.16,0.2,(x*7+y)%2?'#3f8f3a':'#4a9b42',8); } continue; }
        const g=I.gf[y*W+x], v=((x*31+y*17)%7)/7;
        if(g==='4'){ gG.flat(X,-0.55,Z,1,1,'#2a95c9'); [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{ if(gfAt(x+dx,y+dy)==='4') return; const ex=X+dx*0.5, ez=Z+dy*0.5;
            if(dx) gG.quad([ex,-0.55,Z-0.5],[ex,-0.55,Z+0.5],[ex,0,Z+0.5],[ex,0,Z-0.5],[-dx,0,0],'#3db0e0'); else gG.quad([X-0.5,-0.55,ez],[X+0.5,-0.55,ez],[X+0.5,0,ez],[X-0.5,0,ez],[0,0,-dy],'#3db0e0');
            gG.box(ex+(dx?dx*0.07:0),0,ez+(dy?dy*0.07:0),dx?0.14:1.02,0.05,dy?0.14:1.02,'#f4f1ea'); }); continue; }
        if(g==='1'){ gG.flat(X,0,Z,1,1,'#5ea94a'); gG.box(X-0.24,0,Z-0.2,0.44,0.03,0.42,R3X.shade('#cfc6b4',0.95+v*0.1)); gG.box(X+0.22,0,Z+0.22,0.46,0.03,0.4,R3X.shade('#cfc6b4',0.95+v*0.08)); gG.box(X+0.24,0,Z-0.24,0.4,0.03,0.34,'#c4bba8'); gG.box(X-0.22,0,Z+0.24,0.42,0.03,0.38,'#d8d0bf'); }
        else if(g==='2'){ for(let q=0;q<5;q++) gG.box(X,0,Z-0.4+q*0.2,1,0.05,0.18,R3X.shade('#a8723f',0.9+((q+x)%3)*0.07)); }
        else if(g==='5'){ gG.flat(X,0,Z,1,1,R3X.shade('#5ea94a',0.95+v*0.08)); for(let q=0;q<5;q++){ const a=X-0.35+((q*37+x*13)%70)/100, b=Z-0.35+((q*53+y*7)%70)/100; gG.tube([a,0,b],[a,0.16,b],0.008,0.008,'#2e8b3a',4); gG.ellip(a,0.18,b,0.04,0.035,0.04,['#ff6fae','#ffd60a','#ff4d4d','#b14dff','#ffffff'][(q+x+y)%5],6); } }
        else gG.flat(X,0,Z,1,1,R3X.shade((HZ_GROUND[parseInt(g,16)]||HZ_GROUND[0]).c, g==='0'?0.94+v*0.1:0.97+v*0.05));
        const k=I.gi[y*W+x]; if(k && k!=='.') hzFurn(hG,k,X,Z,(parseInt(I.gr[y*W+x])||0)*Math.PI/2,C);
      }
      // Gartenzaun mit Tor
      const fx=W/2, fz=H/2;
      for(let x=0;x<W;x++){ const X=wx(x); if(x===HZ_DOOR[0]){ gG.box(X-0.5,0,fz,0.12,0.95,0.12,'#e9e4da'); gG.box(X+0.5,0,fz,0.12,0.95,0.12,'#e9e4da'); continue; } gG.box(X,0.25,-fz,1,0.05,0.04,'#ffffff'); gG.box(X,0.25,fz,1,0.05,0.04,'#ffffff'); gG.box(X,0.55,-fz,1,0.05,0.04,'#ffffff'); gG.box(X,0.55,fz,1,0.05,0.04,'#ffffff');
        for(const zz of [-fz,fz]) for(const q of [-0.25,0.25]){ gG.box(X+q,0,zz,0.08,0.7,0.03,'#ffffff'); gG.cyl(X+q,0.7,zz,0.05,0.06,'#ffffff',4,0); } }
      for(let y=0;y<H;y++){ const Z=wz(y); for(const xx of [-fx,fx]){ gG.box(xx,0.25,Z,0.04,0.05,1,'#ffffff'); gG.box(xx,0.55,Z,0.04,0.05,1,'#ffffff'); for(const q of [-0.25,0.25]){ gG.box(xx,0,Z+q,0.03,0.7,0.08,'#ffffff'); gG.cyl(xx,0.7,Z+q,0.05,0.06,'#ffffff',4,0); } } }
      // Haus: Fundament + Böden
      const x0=wx(HZ_HX)-0.5, x1=x0+RE_RW, z0=wz(HZ_HY)-0.5, z1=z0+RE_RH, T=0.22;
      hG.box((x0+x1)/2,-0.12,(z0+z1)/2,RE_RW+T*2+0.1,0.115,RE_RH+T*2+0.1,'#d9d2c3');
      for(let j=0;j<RE_RH;j++) for(let i=0;i<RE_RW;i++){ const F=RE_FLOORS[parseInt(I.f[j*RE_RW+i],16)||0]||RE_FLOORS[0]; let c=R3X.col(F.c); const t=F.t, X=wx(HZ_HX+i), Z=wz(HZ_HY+j);
        if(t==='checker') c=(i+j)%2?R3X.col('#222'):c; else if(t==='tile'||t==='marble') c=R3X.shade(c,(i+j)%2?0.95:1.02); else if(t==='wood') c=R3X.shade(c,0.92+((i*7+j*3)%5)*0.03); else if(t==='carpet') c=R3X.shade(c,0.98+((i+j)%2)*0.03);
        hG.flat(X,0.02,Z,1.0,1.0,c); if(t==='wood'){ for(let k=1;k<4;k++) hG.flat(X,0.026,Z-0.5+k*0.25,1,0.014,R3X.shade(c,.82)); } else if(t==='tile'||t==='marble'||t==='checker'){ hG.flat(X,0.026,Z-0.495,1,0.012,R3X.shade(c,.85)); hG.flat(X-0.495,0.026,Z,0.012,1,R3X.shade(c,.85)); }
        else if(t==='water'){ hG.flat(X,0.028,Z,0.8,0.8,'#7fd6f2'); } }
      // Außenwände: innen Wandfarbe, außen Fassade; Fenster & Haustür
      const seg=(G,cx,cz,along,y0,h,inner,dir)=>{ // along: 'x' oder 'z'; dir: Richtung nach außen (+1/-1)
        const off=dir*(T/2); if(along==='x'){ G.box(cx,y0,cz+dir*0.03,1,h,0.06,inner?wallC:outC); G.box(cx,y0,cz+off+dir*0.03,1,h,T-0.06,outC); } else { G.box(cx+dir*0.03,y0,cz,0.06,h,1,inner?wallC:outC); G.box(cx+off+dir*0.03,y0,cz,T-0.06,h,1,outC); } };
      const wallSide=(G,side)=>{ const n=side<2?RE_RW:RE_RH;
        for(let k=0;k<n;k++){ let cx,cz,al,dir; if(side===0){ cx=x0+k+0.5; cz=z0; al='x'; dir=-1; } else if(side===1){ cx=x0+k+0.5; cz=z1; al='x'; dir=1; } else if(side===2){ cx=x0; cz=z0+k+0.5; al='z'; dir=-1; } else { cx=x1; cz=z0+k+0.5; al='z'; dir=1; }
          const door=side===1 && k===5, win=!door && k%3===1;
          if(door){ seg(G,cx,cz,al,HZ_DOORH,HZ_WALL-HZ_DOORH,true,dir); for(const s of [-0.47,0.47]) G.box(cx+s,0,cz+dir*0.1,0.06,HZ_DOORH,T+0.02,'#f2efe9');
            G.box(cx-0.44,0,cz-0.45,0.05,HZ_DOORH-0.04,0.86,'#8a5a2b'); G.cyl(cx-0.4,0.7,cz-0.2,0.02,0.04,'#d4a017',6);
            G.box(cx,HZ_DOORH+0.06,cz+dir*0.42,1.3,0.06,0.62,R3X.shade(roofC,1)); for(const s of [-0.62,0.62]) { G.box(cx+s,1.0,cz+dir*0.24,0.08,0.18,0.08,'#2b2b2b'); G.box(cx+s,1.02,cz+dir*0.26,0.05,0.12,0.05,'#ffe7a8'); lamps.push({x:cx+s,y:1.1,z:cz+dir*0.4,c:[1,0.8,0.45],k:1.1,lamp:1}); } continue; }
          if(win){ seg(G,cx,cz,al,0,0.5,true,dir); seg(G,cx,cz,al,1.3,HZ_WALL-1.3,true,dir);
            if(al==='x'){ G.box(cx,0.5,cz+dir*T/2,0.98,0.8,0.05,'#a8dcff'); G.box(cx,0.5,cz+dir*(T+0.03),1.04,0.04,0.12,'#ffffff'); for(const s of [-0.47,0,0.47]) G.box(cx+s,0.5,cz+dir*(T-0.02),0.05,0.8,0.05,'#ffffff'); G.box(cx,0.88,cz+dir*(T-0.02),0.96,0.04,0.05,'#ffffff'); }
            else { G.box(cx+dir*T/2,0.5,cz,0.05,0.8,0.98,'#a8dcff'); G.box(cx+dir*(T+0.03),0.5,cz,0.12,0.04,1.04,'#ffffff'); for(const s of [-0.47,0,0.47]) G.box(cx+dir*(T-0.02),0.5,cz+s,0.05,0.8,0.05,'#ffffff'); G.box(cx+dir*(T-0.02),0.88,cz,0.05,0.04,0.96,'#ffffff'); }
            continue; }
          seg(G,cx,cz,al,0,HZ_WALL,true,dir); }
        // Sockelleiste außen
        if(side<2) G.box((x0+x1)/2,0,(side?z1:z0)+(side?1:-1)*(T+0.02),RE_RW+0.5,0.12,0.04,R3X.shade(outC,0.8)); else G.box((side===3?x1:x0)+(side===3?1:-1)*(T+0.02),0,(z0+z1)/2,0.04,0.12,RE_RH+0.5,R3X.shade(outC,0.8)); };
      for(let s=0;s<4;s++) wallSide(sides[s],s);
      for(const [a,b] of [[x0,z0],[x1,z0],[x0,z1],[x1,z1]]) sides[a===x0?2:3].box(a+(a===x0?-1:1)*T/2,0,b+(b===z0?-1:1)*T/2,T+0.04,HZ_WALL+0.02,T+0.04,R3X.shade(outC,0.92));
      // Dach
      const ov=0.38, top=HZ_WALL, RX0=x0-T-ov, RX1=x1+T+ov, RZ0=z0-T-ov, RZ1=z1+T+ov, cx=(x0+x1)/2, cz=(z0+z1)/2, rt=I.rt||'gable', rh=rt==='flat'?0:rt==='shed'?1.3:1.6;
      const shingle=(p0,p1,p2,p3,n,c)=>{ const S=7; for(let q=0;q<S;q++){ const a=q/S, b=(q+1)/S, L=(u,v,t)=>[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t,u[2]+(v[2]-u[2])*t]; rG.quad(L(p0,p3,a),L(p1,p2,a),L(p1,p2,b),L(p0,p3,b),n,R3X.shade(c,q%2?0.92:1.02)); } };
      const under=c=>R3X.shade(c,0.55);
      if(rt==='gable'){ const yE=top-0.12; shingle([RX0,yE,RZ1],[RX0,yE,RZ0],[cx,top+rh,RZ0],[cx,top+rh,RZ1],[-rh,(cx-RX0),0],roofC); shingle([RX1,yE,RZ0],[RX1,yE,RZ1],[cx,top+rh,RZ1],[cx,top+rh,RZ0],[rh,(RX1-cx),0],roofC);
        rG.quad([RX0,yE-0.06,RZ0],[RX0,yE-0.06,RZ1],[cx,top+rh-0.06,RZ1],[cx,top+rh-0.06,RZ0],[0,-1,0],under(roofC)); rG.quad([RX1,yE-0.06,RZ1],[RX1,yE-0.06,RZ0],[cx,top+rh-0.06,RZ0],[cx,top+rh-0.06,RZ1],[0,-1,0],under(roofC));
        for(const zz of [z0-T,z1+T]){ rG.tri([x0-T,top,zz],[x1+T,top,zz],[cx,top+rh*((x1-x0)/2+T)/((RX1-RX0)/2),zz],[0,0,zz<cz?-1:1],outC); }
        rG.box(cx,top+rh-0.04,(RZ0+RZ1)/2,0.14,0.1,RZ1-RZ0,R3X.shade(roofC,0.7)); rG.box(x0+2,top+0.6,z0+3,0.5,1.4,0.5,'#9b4632'); rG.box(x0+2,top+2.0,z0+3,0.58,0.08,0.58,'#6b3020'); }
      else if(rt==='hip'){ const yE=top-0.12, hw=(RX1-RX0)/2, rz0=RZ0+hw*0.9, rz1=RZ1-hw*0.9, apex=top+rh;
        shingle([RX0,yE,RZ1],[RX0,yE,RZ0],[cx,apex,rz0],[cx,apex,rz1],[-1,1,0],roofC); shingle([RX1,yE,RZ0],[RX1,yE,RZ1],[cx,apex,rz1],[cx,apex,rz0],[1,1,0],roofC);
        rG.tri([RX0,yE,RZ0],[RX1,yE,RZ0],[cx,apex,rz0],[0,1,-1],R3X.shade(roofC,0.96)); rG.tri([RX1,yE,RZ1],[RX0,yE,RZ1],[cx,apex,rz1],[0,1,1],R3X.shade(roofC,0.96));
        rG.box(cx,apex-0.04,(rz0+rz1)/2,0.14,0.1,rz1-rz0,R3X.shade(roofC,0.7)); }
      else if(rt==='shed'){ const yL=top-0.1, yH=top+rh; shingle([RX0,yL,RZ1],[RX0,yL,RZ0],[RX1,yH,RZ0],[RX1,yH,RZ1],[-rh,(RX1-RX0),0],roofC); rG.quad([RX0,yL-0.06,RZ0],[RX0,yL-0.06,RZ1],[RX1,yH-0.06,RZ1],[RX1,yH-0.06,RZ0],[0,-1,0],under(roofC));
        for(const zz of [z0-T,z1+T]) rG.tri([x0-T,top,zz],[x1+T,top,zz],[x1+T,top+rh*((x1+T)-(RX0))/(RX1-RX0),zz],[0,0,zz<cz?-1:1],outC); rG.quad([x1+T,top,z0-T],[x1+T,top,z1+T],[x1+T,top+rh*0.95,z1+T],[x1+T,top+rh*0.95,z0-T],[1,0,0],outC); }
      else { rG.box(cx,top,cz,RX1-RX0-0.5,0.16,RZ1-RZ0-0.5,'#8d8d8d'); for(const [a,b,sx,sz] of [[cx,z0-T-0.1,RX1-RX0-0.5,0.14],[cx,z1+T+0.1,RX1-RX0-0.5,0.14]]) rG.box(a,top+0.16,b,sx,0.32,sz,outC); for(const xx of [x0-T-0.1,x1+T+0.1]) rG.box(xx,top+0.16,cz,0.14,0.32,RZ1-RZ0-0.5,outC);
        rG.box(cx-2,top+0.16,cz-3,1.0,0.5,0.7,'#c9d1d8'); rG.cyl(cx-2,top+0.66,cz-3,0.25,0.04,'#555',12); rG.box(cx+2.5,top+0.16,cz+2,1.6,0.06,2.6,'#1f3b6e'); }
      // Innenwände & Türen
      for(let j=0;j<RE_RH;j++) for(let i=0;i<RE_RW;i++){ const k=I.i[j*RE_RW+i]; if(!k||k==='.') continue; const X=wx(HZ_HX+i), Z=wz(HZ_HY+j);
        const isW=(a,b)=>{ if(a<0||b<0||a>=RE_RW||b>=RE_RH) return true; const q=I.i[b*RE_RW+a]; return q==='W'||q==='D'; };
        if(k==='W'){ const th=0.16; iw.box(X,0,Z,th,HZ_WALL,th,wallC); if(isW(i-1,j)) iw.box(X-0.29,0,Z,0.42,HZ_WALL,th,wallC); if(isW(i+1,j)) iw.box(X+0.29,0,Z,0.42,HZ_WALL,th,wallC); if(isW(i,j-1)) iw.box(X,0,Z-0.29,th,HZ_WALL,0.42,wallC); if(isW(i,j+1)) iw.box(X,0,Z+0.29,th,HZ_WALL,0.42,wallC); iw.box(X,HZ_WALL,Z,th+0.02,0.03,th+0.02,R3X.shade(wallC,0.8)); continue; }
        if(k==='D'){ const vert=(isW(i,j-1)&&isW(i,j+1)&&!(isW(i-1,j)&&isW(i+1,j))); if(vert){ iw.box(X,HZ_DOORH,Z,0.16,HZ_WALL-HZ_DOORH,1,wallC); for(const s of [-0.47,0.47]) iw.box(X,0,Z+s,0.2,HZ_DOORH,0.06,'#f2efe9'); iw.box(X+0.4,0,Z-0.44,0.8,HZ_DOORH-0.04,0.05,'#a8723f'); }
          else { iw.box(X,HZ_DOORH,Z,1,HZ_WALL-HZ_DOORH,0.16,wallC); for(const s of [-0.47,0.47]) iw.box(X+s,0,Z,0.06,HZ_DOORH,0.2,'#f2efe9'); iw.box(X-0.44,0,Z+0.4,0.05,HZ_DOORH-0.04,0.8,'#a8723f'); } continue; }
        hzFurn(hG,k,X,Z,(parseInt((I.r||'')[j*RE_RW+i])||0)*Math.PI/2,C); }
      // Wasser (halbtransparent)
      for(let y=0;y<H;y++) for(let x=0;x<W;x++){ if(gfAt(x,y)==='4') wG.flat(wx(x),-0.1,wz(y),1,1,'#46c6ef'); }
      M3={ground:upload(gG), house:upload(hG), iw:upload(iw), water:upload(wG), roof:upload(rG), s0:upload(sides[0]), s1:upload(sides[1]), s2:upload(sides[2]), s3:upload(sides[3])};
    }
    // ---- Figuren (rund modelliert, mit Gelenken) ----
    const figCache=new Map();
    function makeHuman(look){
      const L=Object.assign({skin:'#f1c7a5', hair:'#3b2a1a', hs:'short', top:'#2bd36b', sleeve:'short', bot:'#24324f', bt:'pants', legC:null, sock:null, shoe:'#222222', fem:false, glove:null, harness:false, cap:null, belt:null}, look||{});
      const sk=L.skin, legC=L.legC||sk, up=f=>{ const G=R3G(); f(G); return upload(G); }, fem=!!L.fem;
      const F={L, sh:fem?0.15:0.17};
      F.torso=up(G=>{ G.ellip(0,0.84,0, fem?0.135:0.128, 0.09, 0.088, L.bt==='skirt'?L.bot:L.bot, 12);
        G.tube([0,0.84,0],[0,1.02,0], fem?0.112:0.124, fem?0.098:0.124, L.top, 14); G.tube([0,1.0,0],[0,1.19,0], fem?0.104:0.128, fem?0.128:0.148, L.top, 14);
        G.ellip(0,1.185,0, fem?0.158:0.178, 0.055, 0.092, L.top, 14);
        if(fem){ G.ellip(-0.052,1.1,0.068,0.058,0.052,0.048,L.top,10); G.ellip(0.052,1.1,0.068,0.058,0.052,0.048,L.top,10); }
        G.tube([0,1.18,0],[0,1.32,0],0.04,0.043,sk,10);
        if(L.bt==='skirt') G.tube([0,0.88,0],[0,0.62,0],0.14,0.21,L.bot,16,true);
        if(L.belt) G.tube([0,0.87,0],[0,0.91,0],0.14,0.135,L.belt,14);
        if(L.harness){ const hb='#4a2e1e'; G.tube([-0.12,1.215,0.03],[-0.1,1.03,0.112],0.013,0.013,hb,6); G.tube([0.12,1.215,0.03],[0.1,1.03,0.112],0.013,0.013,hb,6); G.tube([-0.12,1.215,0.03],[-0.12,1.06,-0.11],0.013,0.013,hb,6); G.tube([0.12,1.215,0.03],[0.12,1.06,-0.11],0.013,0.013,hb,6);
          G.tube([-0.12,1.06,-0.11],[0.12,1.06,-0.11],0.012,0.012,hb,6); G.ellip(-0.14,1.0,0.02,0.032,0.075,0.06,'#5a3a26',8); G.ellip(0.14,1.0,0.02,0.032,0.075,0.06,'#5a3a26',8); G.ellip(0,1.215,0.09,0.02,0.015,0.01,'#c9a227',6); }
        if(L.chain) G.tube([-0.05,1.21,0.04],[0.05,1.21,0.04],0.008,0.008,L.chain,6); });
      F.head=up(G=>{ G.ellip(0,0.13,0,0.104,0.126,0.11,sk,16); for(const s of [-1,1]) G.ellip(s*0.103,0.12,-0.005,0.02,0.032,0.02,sk,8);
        for(const s of [-1,1]){ G.ellip(s*0.04,0.135,0.091,0.022,0.016,0.012,'#ffffff',8); G.ellip(s*0.04,0.134,0.099,0.012,0.013,0.008,fem?'#3b2414':'#2b1a10',8); G.ellip(s*0.044,0.139,0.105,0.0035,0.0035,0.002,'#ffffff',4);
          G.tube([s*0.018,0.166,0.1],[s*0.062,0.163,0.092],0.006,0.004,L.hair,5); if(fem) G.tube([s*0.024,0.146,0.1],[s*0.062,0.145,0.09],0.004,0.003,'#1a1010',4); }
        G.ellip(0,0.1,0.108,0.013,0.02,0.014,R3X.shade(sk,0.92),8); G.tube([-0.022,0.062,0.097],[0.022,0.062,0.097],fem?0.008:0.006,fem?0.008:0.006,fem?'#c45a68':'#8a4a40',6,'round');
        if(fem) for(const s of [-1,1]) G.ellip(s*0.06,0.085,0.085,0.018,0.012,0.006,'#f2a0a0',6);
        const h=L.hair, hs=L.hs;
        if(hs==='long'||hs==='bun'||hs==='short'||hs==='curly'){ G.ellip(0,0.172,-0.012,0.113,0.1,0.118,h,14); G.ellip(0,0.13,-0.036,0.11,0.112,0.096,h,12); }
        if(hs==='buzz') G.ellip(0,0.165,-0.01,0.108,0.102,0.114,h,14);
        if(hs==='long'){ G.ellip(0,0.01,-0.068,0.1,0.22,0.06,h,14); G.ellip(0,-0.17,-0.075,0.085,0.1,0.045,h,10); for(const s of [-1,1]) G.tube([s*0.097,0.18,0.03],[s*0.104,-0.08,0.015],0.03,0.022,h,8,'round'); G.tube([-0.06,0.225,0.06],[0.06,0.225,0.06],0.02,0.02,h,6,'round'); }
        if(hs==='bun') G.ellip(0,0.27,-0.06,0.055,0.05,0.055,h,10);
        if(hs==='curly') for(let q=0;q<9;q++){ const a=q/9*Math.PI*2; G.ellip(Math.cos(a)*0.08,0.22+Math.sin(a*2)*0.01,Math.sin(a)*0.07-0.02,0.045,0.04,0.045,h,8); }
        if(L.cap){ G.ellip(0,0.185,-0.005,0.114,0.085,0.12,L.cap,14); G.ellip(0,0.19,0.1,0.085,0.012,0.075,L.cap,10); } });
      const thigh=side=>up(G=>{ const pants=L.bt==='pants';
        if(pants) G.tube([0,0,0],[0,-0.4,0],0.07,0.056,L.bot,10); else { G.tube([0,0.01,0],[0,-0.13,0],0.075,0.068,L.bt==='skirt'?legC:L.bot,10);
          if(L.sock){ G.tube([0,-0.13,0],[0,-0.25,0],0.064,0.058,legC,10); G.tube([0,-0.25,0],[0,-0.4,0],0.06,0.054,L.sock,10); } else G.tube([0,-0.13,0],[0,-0.4,0],0.064,0.053,legC,10); }
        G.ellip(0,-0.4,0,0.054,0.054,0.054,pants?L.bot:(L.sock||legC),8);
        if(L.harness && side>0){ G.tube([0,-0.08,0],[0,-0.1,0],0.074,0.072,'#3a2418',12); G.tube([0,-0.25,0],[0,-0.27,0],0.062,0.06,'#3a2418',12); G.ellip(0.055,-0.18,0.01,0.035,0.08,0.06,'#5a3a26',8); } });
      const shin=()=>up(G=>{ const c=L.bt==='pants'?L.bot:(L.sock||legC); G.tube([0,0,0],[0,-0.36,0],0.052,0.04,c,10); G.ellip(0,-0.385,0.035,0.05,0.042,0.095,L.shoe,10); G.tube([0,-0.4,0.02],[0,-0.4,0.12],0.01,0.01,R3X.shade(L.shoe,1.4),4); });
      const uarm=()=>up(G=>{ if(L.sleeve==='long') G.tube([0,0,0],[0,-0.27,0],0.048,0.041,L.top,10); else if(L.sleeve==='none') G.tube([0,0,0],[0,-0.27,0],0.042,0.037,sk,10); else { G.tube([0,0.01,0],[0,-0.11,0],0.053,0.05,L.top,10); G.tube([0,-0.11,0],[0,-0.27,0],0.04,0.036,sk,10); }
        G.ellip(0,0,0,0.05,0.05,0.05,L.sleeve==='none'?sk:L.top,8); G.ellip(0,-0.27,0,0.037,0.037,0.037,L.sleeve==='long'?L.top:sk,8); });
      const farm=()=>up(G=>{ const c=L.sleeve==='long'?L.top:sk; if(L.glove){ G.tube([0,0,0],[0,-0.07,0],0.036,0.034,c,10); G.tube([0,-0.07,0],[0,-0.23,0],0.035,0.031,L.glove,10); } else G.tube([0,0,0],[0,-0.23,0],0.036,0.031,c,10);
        G.ellip(0,-0.27,0.004,0.033,0.046,0.025,L.glove||sk,8); });
      F.thigh=[thigh(-1),thigh(1)]; F.shin=[shin(),shin()]; F.uarm=[uarm(),uarm()]; F.farm=[farm(),farm()];
      return F; }
    function humanFor(key, look){ const sig=key+'|'+JSON.stringify(look||{}); let F=figCache.get(key); if(F && F.sig===sig) return F; if(F) ['torso','head'].forEach(k=>drop(F[k])), ['thigh','shin','uarm','farm'].forEach(k=>F[k].forEach(drop));
      F=makeHuman(look); F.sig=sig; F.ph=Math.random()*6; F.ry=0; F.lx=null; F.ly=null; figCache.set(key,F); return F; }
    const MM=(...a)=>a.reduce((m,x)=>R3X.mul(m,x));
    // Pose: walk / idle / sit / lie / swim / cook / eat / act / wave / dance
    function drawHuman(F, w, t, dt, me){
      const gx=w.px!=null?w.px:w.x, gy=w.py!=null?w.py:w.y, X=wx(gx), Z=wz(gy), dx=w.x-(F.lx==null?w.x:F.lx), dy=w.y-(F.ly==null?w.y:F.ly), sp=Math.hypot(dx,dy)/Math.max(dt,0.001); F.lx=w.x; F.ly=w.y;
      const pose=w.pose||null, moving=!pose && sp>0.25;
      if(w.ry!=null && pose) F.ry=w.ry; else if(moving){ const want=Math.atan2(dx,dy); let d=want-F.ry; while(d>Math.PI) d-=2*Math.PI; while(d<-Math.PI) d+=2*Math.PI; F.ry+=d*Math.min(1,dt*12); }
      else if(w.faceTo){ const want=Math.atan2(w.faceTo[0]-gx, w.faceTo[1]-gy); let d=want-F.ry; while(d>Math.PI) d-=2*Math.PI; while(d<-Math.PI) d+=2*Math.PI; F.ry+=d*Math.min(1,dt*8); }
      F.ph+=dt*(moving?Math.min(14,4+sp*2.6):(pose==='swim'?5:2));
      let thL=0, thR=0, knL=0.05, knR=0.05, uaL=0.05, uaR=0.05, spL=0.1, spR=0.1, elL=-0.2, elR=-0.2, hx=0, hy=0, y=0.012+Math.sin(t/650)*0.004, bodyRx=0, sc=HZ_FS, off=[0,0];
      const s=Math.sin(F.ph);
      if(moving){ thL=-0.62*s; thR=0.62*s; knL=0.08+Math.max(0,thL)*1.4; knR=0.08+Math.max(0,thR)*1.4; uaL=0.5*s; uaR=-0.5*s; elL=elR=-0.45; y+=Math.abs(s)*0.022; }
      if(pose==='sit'||pose==='eat'||pose==='toilet'||pose==='game'){ const seat=w.seat||0.33; thL=thR=-1.48; knL=knR=1.45; uaL=uaR=-0.32; elL=elR=-0.75; spL=spR=0.06; y=seat-0.82*sc;
        if(pose==='eat'){ const k=(Math.sin(t/300)+1)/2; uaR=-0.6-k*0.9; elR=-1.2-k*0.9; }
        if(pose==='game'){ uaL=uaR=-0.75; elL=elR=-0.9+Math.sin(t/90)*0.05; } }
      else if(pose==='lie'){ sc=HZ_FS*0.74; bodyRx=-Math.PI/2; y=(w.seat||0.42); off=[0,0.45]; uaL=uaR=0.04; spL=spR=0.12; }
      else if(pose==='swim'){ bodyRx=-1.2; y=-0.62; uaL=-1.4+Math.sin(F.ph)*1.6; uaR=-1.4-Math.sin(F.ph)*1.6; elL=elR=-0.2; thL=0.25*Math.sin(F.ph*2); thR=-thL; knL=knR=0.15; hx=0.9; }
      else if(pose==='cook'||pose==='act'){ uaL=uaR=-0.95; elL=-0.55+Math.sin(t/140)*0.18; elR=-0.55-Math.sin(t/140)*0.18; hx=0.25; }
      else if(pose==='wave'){ uaR=-2.7; spR=0.35; elR=-0.35+Math.sin(t/110)*0.35; }
      else if(pose==='dance'){ const d=Math.sin(t/180); y+=Math.abs(d)*0.03; uaL=-1.2+d*0.8; uaR=-1.2-d*0.8; spL=spR=0.6; thL=d*0.25; thR=-d*0.25; hy=d*0.3; }
      else if(pose==='shower'){ uaL=uaR=-2.4; spL=spR=0.5; elL=elR=-1.5+Math.sin(t/120)*0.2; }
      const ro=[off[0]*Math.cos(F.ry)+off[1]*Math.sin(F.ry), -off[0]*Math.sin(F.ry)+off[1]*Math.cos(F.ry)];
      const root=MM(R3X.T(X+ro[0],y,Z+ro[1]), R3X.Ry(F.ry), R3X.Rx(bodyRx), R3X.S(sc));
      draw(F.torso, root);
      const th=[thL,thR], kn=[knL,knR], ua=[uaL,uaR], spr=[-spL,spR], el=[elL,elR];
      for(let i=0;i<2;i++){ const sx=i?1:-1; const tm=MM(root,R3X.T(sx*0.075,0.82,0),R3X.Rx(th[i])); draw(F.thigh[i], tm); draw(F.shin[i], MM(tm,R3X.T(0,-0.4,0),R3X.Rx(kn[i])));
        const am=MM(root,R3X.T(sx*F.sh,1.19,0),R3X.Rz(spr[i]),R3X.Rx(ua[i])); draw(F.uarm[i], am); draw(F.farm[i], MM(am,R3X.T(0,-0.27,0),R3X.Rx(el[i]))); }
      draw(F.head, MM(root,R3X.T(0,1.3,0),R3X.Rx(hx),R3X.Ry(hy)));
      if(pose!=='lie' && pose!=='swim'){ gl.depthMask(false); draw(flatM, MM(R3X.T(X,(pose==='sit'||pose==='eat'||pose==='toilet'||pose==='game')?0.03:0.03,Z),R3X.S(0.62)), {tex:shadowTex, unlit:1, alpha:0.85}); gl.depthMask(true); }
      if(w.hold){ const hm=MM(root,R3X.T(F.sh+0.02,0.95,0.16)); const p=[hm[12],hm[13],hm[14]]; tmpSpr.push({ch:w.hold,x:p[0],y:p[1]-0.08,z:p[2],s:0.22}); }
      return [X+ro[0], y, Z+ro[1]]; }
    const tmpSpr=[];
    // ---- Kamera & Steuerung ----
    const cam={yaw:0.0, pitch:0.72, dist:7.5, tx:0, tz:0, free:false}; let P=null, V=null, PV=null, vw=1, vh=1, dpr=1;
    const ui=document.createElement('div'); ui.className='r3Ui'; ui.innerHTML='<div class="r3Tags"></div><div class="r3Joy"><i></i></div><div class="r3CamBox"><button class="r3Cam" data-c="l" aria-label="links drehen">⟲</button><button class="r3Cam" data-c="v" aria-label="Ansicht">🎥</button><button class="r3Cam" data-c="r" aria-label="rechts drehen">⟳</button></div><div class="r3Hint">🕹️ Laufen · 👆 ziehen = drehen · 🤏 zoomen · tippen = hingehen</div>'; o.stage.appendChild(ui);
    const tags=ui.querySelector('.r3Tags'), joy=ui.querySelector('.r3Joy'), knob=joy.querySelector('i');
    const tagEls=new Map(); const tagFor=(key,cls)=>{ if(tagEls.has(key)) return tagEls.get(key); const d=document.createElement('div'); d.className='r3Tag '+(cls||''); d.innerHTML='<b></b><span class="r3Bub"></span>'; tags.appendChild(d); tagEls.set(key,d); return d; };
    const J={id:null, x:0, y:0}, keys={}, ptr=new Map(); let drag=null, pinch=0, twist=null;
    joy.addEventListener('pointerdown', e=>{ e.preventDefault(); e.stopPropagation(); J.id=e.pointerId; joy.setPointerCapture(e.pointerId); jm(e); });
    const jm=e=>{ if(e.pointerId!==J.id) return; const r=joy.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2, R0=r.width/2-10; let dx=e.clientX-cx, dy=e.clientY-cy; const d=Math.hypot(dx,dy); if(d>R0){ dx=dx/d*R0; dy=dy/d*R0; } J.x=dx/R0; J.y=dy/R0; knob.style.transform='translate('+dx+'px,'+dy+'px)'; };
    joy.addEventListener('pointermove', jm); const jend=e=>{ if(e.pointerId!==J.id) return; J.id=null; J.x=J.y=0; knob.style.transform=''; }; joy.addEventListener('pointerup', jend); joy.addEventListener('pointercancel', jend);
    ui.querySelectorAll('.r3Cam').forEach(b=>b.addEventListener('click', e=>{ e.stopPropagation(); const c=b.dataset.c; if(c==='l') cam.yaw+=Math.PI/4; else if(c==='r') cam.yaw-=Math.PI/4; else { const v=R.view=(R.view+1)%3; cam.pitch=[0.72,1.05,0.42][v]; cam.dist=[7.5,16,4.6][v]; } try{ sfxTap(); }catch(_){} }));
    R.view=0;
    const cellAt=(px,py)=>{ const r=cv.getBoundingClientRect(), sx=px-r.left, sy=py-r.top; const iv=PV&&R3X.inv(PV); if(!iv) return null; const nx=sx/vw*2-1, ny=1-sy/vh*2;
      const un=(z)=>{ const m=iv, x=m[0]*nx+m[4]*ny+m[8]*z+m[12], y=m[1]*nx+m[5]*ny+m[9]*z+m[13], zz=m[2]*nx+m[6]*ny+m[10]*z+m[14], w=m[3]*nx+m[7]*ny+m[11]*z+m[15]; return [x/w,y/w,zz/w]; };
      const a=un(-1), b=un(1), d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]]; if(Math.abs(d[1])<1e-6) return null; const t=-a[1]/d[1]; if(t<0) return null; const hx=a[0]+d[0]*t, hz=a[2]+d[2]*t;
      const gx=Math.floor(hx+W/2), gy=Math.floor(hz+H/2); return (gx<0||gy<0||gx>=W||gy>=H)?null:[gx,gy,sx,sy]; };
    const figHit=(sx,sy)=>{ let best=null, bd=1e9; (R._figPos||[]).forEach(f=>{ const s=proj(f.p[0],f.p[1]+0.7,f.p[2]); if(!s) return; const d=Math.hypot(s[0]-sx,s[1]-sy); if(d<Math.max(30,240/cam.dist) && d<bd){ bd=d; best=f.key; } }); return best; };
    cv.addEventListener('pointerdown', e=>{ e.preventDefault(); cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(ptr.size===1){ drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:Date.now(),moved:false, edit:!!(o.editing&&o.editing())}; if(drag.edit){ const c=cellAt(e.clientX,e.clientY); if(c) o.onEdit(c[0],c[1],true); } }
      else { drag=null; const p=[...ptr.values()]; pinch=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y); twist=Math.atan2(p[1].y-p[0].y,p[1].x-p[0].x); } });
    cv.addEventListener('pointermove', e=>{ if(!ptr.has(e.pointerId)){ if(o.editing&&o.editing()&&o.onHover){ const c=cellAt(e.clientX,e.clientY); o.onHover(c); } return; } ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(ptr.size>=2){ const p=[...ptr.values()], d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y), a=Math.atan2(p[1].y-p[0].y,p[1].x-p[0].x); if(pinch){ cam.dist=Math.max(2.6,Math.min(30,cam.dist*pinch/d)); } if(twist!=null){ let da=a-twist; while(da>Math.PI) da-=2*Math.PI; while(da<-Math.PI) da+=2*Math.PI; cam.yaw-=da; } pinch=d; twist=a; return; }
      if(!drag) return; if(drag.edit){ const c=cellAt(e.clientX,e.clientY); if(c){ o.onEdit(c[0],c[1],false); if(o.onHover) o.onHover(c); } return; }
      const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag.x=e.clientX; drag.y=e.clientY; if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>7) drag.moved=true;
      if(drag.moved){ cam.yaw-=dx*0.009; cam.pitch=Math.max(0.25,Math.min(1.45,cam.pitch+dy*0.006)); } });
    const pend=e=>{ if(!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId); if(ptr.size<2){ pinch=0; twist=null; }
      if(drag && !drag.edit && !drag.moved && Date.now()-drag.t<450 && ptr.size===0){ const c=cellAt(e.clientX,e.clientY), r=cv.getBoundingClientRect(), hit=figHit(e.clientX-r.left,e.clientY-r.top); o.onTap(c?c[0]:null, c?c[1]:null, hit); }
      if(drag && drag.edit && o.onEditEnd) o.onEditEnd(); if(ptr.size===0) drag=null; };
    cv.addEventListener('pointerup', pend); cv.addEventListener('pointercancel', pend);
    cv.addEventListener('wheel', e=>{ e.preventDefault(); cam.dist=Math.max(2.6,Math.min(30,cam.dist*(e.deltaY>0?1.1:0.9))); }, {passive:false});
    const kd=e=>{ if(!R.on) return; const tg=e.target; if(tg && (tg.tagName==='INPUT'||tg.tagName==='TEXTAREA')) return; const k=e.key.length===1?e.key.toLowerCase():e.key; if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)){ keys[k]=true; e.preventDefault(); } };
    const ku=e=>{ const k=e.key.length===1?e.key.toLowerCase():e.key; keys[k]=false; };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    const proj=(x,y,z)=>{ if(!PV) return null; const m=PV, cx=m[0]*x+m[4]*y+m[8]*z+m[12], cy=m[1]*x+m[5]*y+m[9]*z+m[13], cw=m[3]*x+m[7]*y+m[11]*z+m[15]; if(cw<=0.01) return null; return [(cx/cw*0.5+0.5)*vw, (1-(cy/cw*0.5+0.5))*vh]; };
    // Joystick: Figur laufen lassen (oder im Bau-Modus die Kamera schieben)
    R.input=(dt, free)=>{ let jx=J.x, jy=J.y; if(keys.a||keys.ArrowLeft) jx-=1; if(keys.d||keys.ArrowRight) jx+=1; if(keys.w||keys.ArrowUp) jy-=1; if(keys.s||keys.ArrowDown) jy+=1;
      const m=Math.hypot(jx,jy); if(m<0.12) return null; if(m>1){ jx/=m; jy/=m; }
      const fx=-Math.sin(cam.yaw), fz=-Math.cos(cam.yaw), rx=Math.cos(cam.yaw), rz=-Math.sin(cam.yaw);
      const mx=(fx*-jy+rx*jx), mz=(fz*-jy+rz*jx);
      if(cam.free){ const sp=8*dt*Math.min(1,m); cam.tx=Math.max(-W/2,Math.min(W/2,cam.tx+mx*sp)); cam.tz=Math.max(-H/2,Math.min(H/2,cam.tz+mz*sp)); return null; }
      return [mx*Math.min(1,m), mz*Math.min(1,m)]; };
    // ---- Rendern ----
    function resize(){ dpr=Math.min(1.5, window.devicePixelRatio||1); const r=o.stage.getBoundingClientRect(); vw=Math.max(50,r.width); vh=Math.max(50,r.height); cv.width=Math.round(vw*dpr); cv.height=Math.round(vh*dpr); cv.style.width=vw+'px'; cv.style.height=vh+'px'; gl.viewport(0,0,cv.width,cv.height); }
    const lerp=(a,b,k)=>a+(b-a)*k, lerp3=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
    R.frame=(t,dt)=>{ if(!R.on) return; const r=o.stage.getBoundingClientRect(); if(Math.abs(r.width-vw)>1||Math.abs(r.height-vh)>1) resize();
      const night=reNightAmt(); const sky=lerp3(R3X.col('#9fd3ff'),R3X.col('#0b1430'),night), me=o.me;
      gl.clearColor(sky[0],sky[1],sky[2],1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      if(!cam.free){ const px=wx(me.px!=null?me.px:me.x), pz=wz(me.py!=null?me.py:me.y); cam.tx+=(px-cam.tx)*Math.min(1,dt*6); cam.tz+=(pz-cam.tz)*Math.min(1,dt*6); }
      const tgt=[cam.tx,0.55,cam.tz], eye=[tgt[0]+cam.dist*Math.sin(cam.yaw)*Math.cos(cam.pitch), tgt[1]+cam.dist*Math.sin(cam.pitch), tgt[2]+cam.dist*Math.cos(cam.yaw)*Math.cos(cam.pitch)];
      P=R3X.persp(0.9, vw/vh, 0.1, 160); V=R3X.look(eye,tgt); PV=R3X.mul(P,V);
      gl.uniformMatrix4fv(U.P,false,P); gl.uniformMatrix4fv(U.V,false,V); gl.uniform3fv(U.eye,eye);
      gl.uniform3fv(U.L,[-0.45,1,0.35]); gl.uniform3fv(U.Lc,lerp3([0.74,0.7,0.62],[0.12,0.15,0.3],night)); gl.uniform3fv(U.Amb,lerp3([0.5,0.53,0.6],[0.13,0.15,0.27],night));
      gl.uniform3fv(U.fogC,sky); gl.uniform1f(U.fogN,22+cam.dist); gl.uniform1f(U.fogF,60+cam.dist); gl.uniform1f(U.spr, lerp(1,0.6,night));
      const L=lamps.map(l=>({l, d:(l.x-cam.tx)**2+(l.z-cam.tz)**2})).sort((a,b)=>a.d-b.d).slice(0,6); const pp=new Float32Array(18), pc=new Float32Array(18);
      L.forEach(({l},i)=>{ const k=l.k*(l.lamp?night:(0.35+0.65*night))*(l.fire?(0.85+0.15*Math.sin(t/90+i)):1); pp.set([l.x,l.y,l.z],i*3); pc.set([l.c[0]*k,l.c[1]*k,l.c[2]*k],i*3); });
      gl.uniform3fv(U.plP,pp); gl.uniform3fv(U.plC,pc);
      // Innen? → Dach weg, Wände zur Kamera hin niedrig (wie bei Sims)
      const mx=Math.round(me.px!=null?me.px:me.x), my=Math.round(me.py!=null?me.py:me.y), inside=(o.cutaway&&o.cutaway()) || hzIn(mx,my) || (hzIsDoor(mx,my)&&cam.pitch>0.6);
      const I0=R3X.T(0,0,0), low=R3X.Sv(1,0.16,1), cdx=Math.sin(cam.yaw), cdz=Math.cos(cam.yaw);
      let occ=false; if(!inside && !cam.free){ const px=wx(me.px!=null?me.px:me.x), pz=wz(me.py!=null?me.py:me.y), hx0=wx(HZ_HX)-0.9, hx1=hx0+RE_RW+1.8, hz0=wz(HZ_HY)-0.9, hz1=hz0+RE_RH+1.8, tp=Math.tan(cam.pitch);
        for(let d=0.4; d<cam.dist*Math.cos(cam.pitch); d+=0.4){ const sx=px+cdx*d, sz=pz+cdz*d; if(0.9+d*tp>HZ_WALL+1.9) break; if(sx>hx0&&sx<hx1&&sz>hz0&&sz<hz1){ occ=true; break; } } }
      const cut=inside||occ;
      draw(M3.ground,I0); draw(M3.house,I0); draw(M3.iw, cut?R3X.Sv(1,0.42,1):I0);
      [[M3.s0,0,-1],[M3.s1,0,1],[M3.s2,-1,0],[M3.s3,1,0]].forEach(([m,nx,nz])=>{ const facing=nx*cdx+nz*cdz>0.15; draw(m, (cut&&facing)||occ?low:I0); });
      if(!cut) draw(M3.roof,I0);
      // Figuren
      tmpSpr.length=0; const pos=[]; const seen=new Set();
      (o.figs?o.figs():[]).forEach(f=>{ const F=humanFor(f.key, f.look); seen.add(f.key); const p=drawHuman(F, f.w, t, dt, f.me); pos.push({key:f.key, p, w:f.w, cls:f.cls}); });
      for(const [k,F] of figCache){ if(!seen.has(k)){ ['torso','head'].forEach(q=>drop(F[q])); ['thigh','shin','uarm','farm'].forEach(q=>F[q].forEach(drop)); figCache.delete(k); const te=tagEls.get(k); if(te){ te.remove(); tagEls.delete(k); } } }
      R._figPos=pos;
      // Wasser
      gl.depthMask(false); draw(M3.water, R3X.T(0,Math.sin(t/700)*0.012,0), {alpha:0.72, emis:0.08});
      // Markierung (Bau-Modus)
      const hl=o.hl&&o.hl(); if(hl){ const y=hzIn(hl.x,hl.y)?0.04:0.06; draw(flatM, MM(R3X.T(wx(hl.x),y,wz(hl.y)),R3X.S(0.96)), {tint:hl.ok?[0.3,1,0.45]:[1,0.3,0.3], alpha:0.45+0.15*Math.sin(t/160), unlit:1}); }
      // Sprites
      sprites.concat(tmpSpr).map(s=>({s, d:(s.x-eye[0])**2+(s.z-eye[2])**2})).sort((a,b)=>b.d-a.d).forEach(({s})=>{ const tx=s.tex||emoji(s.ch); const yb=s.bob?Math.abs(Math.sin(t/300+s.x))*0.06:0, sc=s.fire?s.s*(0.9+0.12*Math.sin(t/70)):s.s;
        draw(quadM, MM(R3X.T(s.x,s.y+yb,s.z),R3X.Ry(s.fixed?(s.ry||0):cam.yaw),R3X.S(sc)), {tex:tx, unlit:1}); });
      (o.fx?o.fx():[]).forEach(s=>{ draw(quadM, MM(R3X.T(wx(s.gx),s.h,wz(s.gy)),R3X.Ry(cam.yaw),R3X.S(s.s)), {tex:emoji(s.ch), unlit:1, alpha:s.a==null?1:s.a}); });
      gl.depthMask(true);
      // Namensschilder & Sprechblasen
      pos.forEach(({key,p,w,cls})=>{ const d=tagFor(key, cls), lie=w.pose==='lie', s=proj(p[0], lie?p[1]+0.35:(w.pose==='swim'?0.35:p[1]+1.35), p[2]); if(!s || w.noTag){ d.style.display='none'; return; } d.style.display=''; d.style.transform='translate('+s[0].toFixed(1)+'px,'+s[1].toFixed(1)+'px)';
        const lbl=(w.zzz||lie&&w.sleep?'💤 ':'')+(w.label||'')+(w.hold?' '+w.hold:''); const b=d.firstChild; if(b.textContent!==lbl) b.textContent=lbl;
        const bub=d.lastChild, on=w.bubble && w.bubbleUntil>Date.now(); if(on){ if(bub.textContent!==w.bubble) bub.textContent=w.bubble; } bub.classList.toggle('on', !!on); });
      if(o.hidePad) joy.style.display=o.hidePad()?'none':'';
    };
    R.set=on=>{ R.on=!!on; cv.classList.toggle('hidden',!R.on); ui.classList.toggle('hidden',!R.on); if(R.on){ build(); resize(); const me=o.me; cam.tx=wx(me.x); cam.tz=wz(me.y); } };
    R.rebuild=()=>{ if(R.on) build(); };
    R.dispose=()=>{ window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); try{ meshes.forEach(m=>gl.deleteBuffer(m.b)); texs.forEach(t=>gl.deleteTexture(t)); const ext=gl.getExtension('WEBGL_lose_context'); if(ext) ext.loseContext(); }catch(e){} cv.remove(); ui.remove(); R.on=false; };
    R.stats=()=>{ const o={}; for(const k in M3) o[k]=M3[k].n; let f=0; figCache.forEach(F=>{ f+=F.torso.n+F.head.n+F.thigh[0].n*2+F.shin[0].n*2+F.uarm[0].n*2+F.farm[0].n*2; }); o.figs=f; return o; };
    R.cam=cam; R.cellAt=cellAt; R.proj=(x,y,z)=>proj(wx(x),y,wz(z)); R.wx=wx; R.wz=wz; R.canvas=cv; R.ui=ui;
    return R;
  }
  // ---------- Laufen auf dem Grundstück ----------
  function hzItemAt(I, x, y){ if(!hzOk(x,y)) return '#'; if(hzIn(x,y)) return I.i[(y-HZ_HY)*RE_RW+(x-HZ_HX)]; if(hzRing(x,y)) return hzIsDoor(x,y)?'.':'#'; return I.gi[y*HZ_W+x]; }
  function hzRotAt(I, x, y){ if(hzIn(x,y)) return parseInt(I.r[(y-HZ_HY)*RE_RW+(x-HZ_HX)])||0; if(hzOk(x,y) && !hzRing(x,y)) return parseInt(I.gr[y*HZ_W+x])||0; return 0; }
  const hzWater=(I,x,y)=>hzOk(x,y) && !hzIn(x,y) && !hzRing(x,y) && I.gf[y*HZ_W+x]==='4';
  function hzWalkable(I, x, y, lock){ const k=hzItemAt(I,x,y); if(k!=='.' && k!=='D') return false; if(lock && hzIsDoor(x,y)) return false; return true; }
  function hzPath(I, from, to, lock){ const key=(x,y)=>y*HZ_W+x, prev=new Map(), q=[from]; prev.set(key(from[0],from[1]), null);
    while(q.length){ const c=q.shift(); if(c[0]===to[0]&&c[1]===to[1]){ const out=[]; let k=key(c[0],c[1]); while(k!=null){ out.unshift([k%HZ_W, Math.floor(k/HZ_W)]); k=prev.get(k); } return out.slice(1); }
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=c[0]+dx, ny=c[1]+dy, nk=key(nx,ny); if(prev.has(nk) || !hzWalkable(I,nx,ny,lock)) continue; prev.set(nk, key(c[0],c[1])); q.push([nx,ny]); } }
    return null; }
  function hzWalkGo(I, w, tx, ty, adjacent, lock){ const from=[Math.round(w.x), Math.round(w.y)]; let to=[tx,ty];
    if(!hzWalkable(I,tx,ty,lock) || adjacent){ let best=null, bd=1e9; [[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([dx,dy])=>{ const nx=tx+dx, ny=ty+dy; if(!hzWalkable(I,nx,ny,lock)) return; const pth=hzPath(I, from, [nx,ny], lock); if(pth && pth.length<bd){ bd=pth.length; best=[nx,ny]; } }); if(!best) return false; to=best; }
    const pth=hzPath(I, from, to, lock); if(!pth) return false; w.path=pth; return true; }
  function hzStep(w, dt){ if(!w.path || !w.path.length) return; const n=w.path[0], dx=n[0]-w.x, dy=n[1]-w.y, d=Math.hypot(dx,dy), sp=(w.speed||3.2)*dt; if(d<=sp){ w.x=n[0]; w.y=n[1]; w.path.shift(); } else { w.x+=dx/d*sp; w.y+=dy/d*sp; } }
  // Was man mit Gegenständen machen kann
  const HZ_ACT={
    C:{p:'sit',n:'Hinsetzen',i:'🪑',h:0.33,on:1}, S:{p:'sit',n:'Aufs Sofa',i:'🛋️',h:0.3,on:1}, b:{p:'sit',n:'Hinsetzen',i:'🪵',h:0.34,on:1}, y:{p:'sit',n:'Hinsetzen',i:'💺',h:0.38,on:1}, i:{p:'sit',n:'Reinfläzen',i:'🫘',h:0.24,on:1},
    l:{p:'chill',n:'Sonnen',i:'😎',h:0.3,on:1}, B:{p:'lie',n:'Schlafen',i:'🛏️',h:0.44,on:1,sleep:1}, A:{p:'lie',n:'Baden',i:'🛁',h:0.18,on:1,ry:Math.PI/2,msg:'🛁 Entspannung pur …'}, w:{p:'chill',n:'Whirlpool',i:'🫧',h:0.12,on:1,msg:'🫧 Blubb blubb …'},
    O:{p:'toilet',n:'Toilette',i:'🚽',h:0.32,on:1,dur:4500,done:'🚽 *spül* – Hände waschen nicht vergessen!'}, U:{p:'shower',n:'Duschen',i:'🚿',on:1,dur:5000,done:'🚿 Frisch geduscht! ✨'},
    H:{p:'cook',n:'Kochen',i:'🍳',dur:5000,food:'🍝',done:'🍝 Pasta ist fertig – ab an den Tisch!',smoke:'💨'}, q:{p:'cook',n:'Schnippeln',i:'🔪',dur:4000,food:'🥗',done:'🥗 Salat ist fertig!'},
    g:{p:'cook',n:'Grillen',i:'🍖',dur:6000,food:'🌭',done:'🌭 Würstchen sind fertig – Guten Appetit!',smoke:'💨'}, d:{p:'cook',n:'Döner schneiden',i:'🥙',dur:4000,food:'🥙',done:'🥙 Döner mit alles!'},
    K:{p:'act',n:'Snack holen',i:'🧊',dur:1300,food:'🍦',done:'🍦 Eis aus dem Kühlschrank!'},
    T:{p:'eat',n:'Essen',i:'🍽️',table:1}, t:{p:'eat',n:'Essen',i:'🍽️',table:1},
    V:{p:'act',n:'TV schauen',i:'📺'}, G:{p:'act',n:'Zocken',i:'🖥️'}, X:{p:'act',n:'Arcade',i:'🕹️'}, s:{p:'act',n:'Konsole zocken',i:'🎮'}, k:{p:'act',n:'Kicker',i:'⚽'}, M:{p:'act',n:'Trainieren',i:'🏋️'},
    F:{p:'act',n:'Aufwärmen',i:'🔥'}, f:{p:'act',n:'Am Feuer chillen',i:'🔥'}, J:{p:'dance',n:'Auflegen',i:'🎧'}, m:{p:'dance',n:'Singen',i:'🎤'}, Q:{p:'act',n:'Fische füttern',i:'🐠'}, o:{p:'act',n:'Körbe werfen',i:'🏀'},
    h:{p:'act',n:'Streicheln',i:'🐶'}, c:{p:'act',n:'Streicheln',i:'🐱'}, R:{p:'act',n:'Lesen',i:'📚'}, x:{p:'act',n:'Rutschen',i:'🛝',dur:1800,done:'🛝 Wuuuuh!'},
    '1':{p:'sit',n:'Aufs Samt-Sofa',i:'🛋️',h:0.34,on:1}, '2':{p:'sit',n:'Hinsetzen',i:'🪑',h:0.36,on:1}, '3':{p:'sit',n:'Reinsetzen',i:'💺',h:0.36,on:1}, '4':{p:'sit',n:'Auf den Pouf',i:'🫓',h:0.3,on:1}
  };
  const HZ_LOOKS={
    madison:{real:'madison', fem:true, skin:'#f1c7a5', hair:'#2a1a14', hs:'long', top:'#1c1f2b', sleeve:'long', topT:'tact', bot:'#f4f2ee', bt:'shorts', botT:'shorts', shoe:'#141414', shoeT:'boot', glove:'#1a1a1a', harness:true, holster:true, belt:'#2a1d15', lea:'#22170f', expr:'smile', eye:'#4a2e1a'},
    sabrina:{fem:true, skin:'#f6d2b8', hair:'#f2d27a', hs:'long', top:'#ff8fbf', sleeve:'none', bot:'#ff8fbf', bt:'skirt', shoe:'#ffffff'},
    speed:{skin:'#7b4a2e', hair:'#111111', hs:'buzz', top:'#d0102b', sleeve:'short', bot:'#1a1a1a', bt:'shorts', sock:'#ffffff', shoe:'#ffffff'},
    beast:{skin:'#f1c7a5', hair:'#6b4a2b', hs:'short', top:'#3aa0ff', sleeve:'long', bot:'#22252c', bt:'pants', shoe:'#f2f2f2'},
    kai:{skin:'#7b4a2e', hair:'#111111', hs:'buzz', top:'#8b5cf6', sleeve:'long', bot:'#111111', bt:'pants', shoe:'#ffffff', chain:'#d4a017'},
    clix:{skin:'#f1c7a5', hair:'#2a1a10', hs:'short', top:'#111111', sleeve:'long', bot:'#2a2f3a', bt:'pants', shoe:'#00d4ff', cap:'#00d4ff'},
    marlon:{skin:'#a8714c', hair:'#111111', hs:'curly', top:'#ff9f1c', sleeve:'none', bot:'#111111', bt:'shorts', sock:'#ffffff', shoe:'#111111'},
    travis:{skin:'#7b4a2e', hair:'#1a1a1a', hs:'curly', top:'#8a5a2b', sleeve:'long', bot:'#3b3b3b', bt:'pants', shoe:'#d9c7a3'},
    drake:{skin:'#a8714c', hair:'#111111', hs:'buzz', top:'#0b0b10', sleeve:'long', bot:'#222222', bt:'pants', shoe:'#ffffff', chain:'#d4a017'}
  };
  const hzFamLook=f=>devNpcLook(f, HZ_LOOKS[f.theme]||{skin:f.skin||'#d9a27c', hair:f.hair||'#2a1a10', hs:f.g==='f'?'long':'short', top:f.c1, bot:f.c2||'#222', fem:f.g==='f'});
  const HZ_TOPS=['#2bd36b','#3f74ff','#ff4d6d','#ffd60a','#8b5cf6','#111111','#ffffff','#ff9f1c','#00d4ff','#ff6fae'], HZ_BOTS=['#24324f','#111111','#3b3b3b','#c8a27a','#4a6fd1','#f4f2ee'], HZ_HAIRC=['#3b2a1a','#111111','#6b4a2b','#f2d27a','#b5523b','#ff6fae'], HZ_HS=[['short','Kurz'],['long','Lang'],['buzz','Buzz'],['curly','Locken'],['bun','Dutt'],['cap','Cap']], HZ_SKIN=['#f1c7a5','#d9a27c','#a8714c','#7b4a2e'];
  function hzMyLook(){ const L=Object.assign({skin:HZ_SKIN[0], hair:HZ_HAIRC[0], hs:'short', top:HZ_TOPS[0], sleeve:'short', bot:HZ_BOTS[0], bt:'pants', shoe:'#222222', fem:false}, re.look||{}); if(L.hs==='cap'){ L.cap=L.top; L.hs='short'; } return L; }
  const hzKeyFor=(p,fam)=>fam?'fam_'+fam.id:p.id;
  function hzLookNet(L){ const o={}; ['skin','hair','hs','top','bot','bt','sleeve','topT','botT','shoeT','shoe','top2','eye','face','body','glasses','harness','holster','belt','chain','glove','beanie','vest','lea','expr','cap','sk','ext','real','unit','props','armor','armorC','trim','cloth','cape','apron','glow','stone','lips','lashes'].forEach(k=>{ if(L[k]!=null && L[k]!=='') o[k]=L[k]; }); o.fem=!!L.fem; return o; }
  // Live-Zähler für die Karte (wer gerade im Haus/Garten ist)
  async function hzPeek(key){ try{ if(!mpReady()) return 0; await agNetDb(); const v=(await AGN.M.get(agR('houses/'+key+'/p'))).val()||{}; const now=Date.now(); return Object.values(v).filter(x=>x && now-(x.at||0)<25000).length; }catch(e){ return 0; } }

  function reRoomOpen(src){
    const fam=src.fam, p=src.p, mine=!!(p && reIsMine(p)), key=hzKeyFor(p,fam);
    const dz=p ? ((re.owned[p.id]&&re.owned[p.id].design) || (RE.estates[p.id]&&RE.estates[p.id].design) || reDefDesign(p)) : null;
    const seed=fam?trHash(fam.id):(p.seed||1), ctx={seed, pool:fam?!!(fam.mc&&fam.mc.pool):!!(dz&&dz.pool), outC:fam?(fam.mc&&fam.mc.wall==='k'?'#2b2f36':'#f4efe6'):(dz&&dz.color)||'#f4efe6',
      roofC:fam?(fam.c2&&fam.c2!=='#fff'?fam.c2:'#3a3f4b'):HZ_ROOFC[seed%HZ_ROOFC.length], roofT:fam?((fam.mc&&fam.mc.roof)==='gable'?'gable':(fam.mc&&fam.mc.roof)==='shed'?'shed':'flat'):((dz&&dz.roof)==='terrace'?'flat':['gable','flat','shed'].includes(dz&&dz.roof)?dz.roof:'gable')};
    const I0=hzNorm(Object.assign({}, fam ? reIntDefault(trHash(fam.id), fam.theme) : reIntOf(p)), ctx);
    const I={f:I0.f.split(''), i:I0.i.split(''), r:I0.r.split(''), a:I0.a||'', w:I0.w||0, gf:I0.gf.split(''), gi:I0.gi.split(''), gr:I0.gr.split(''), o:I0.o, rf:I0.rf, rt:I0.rt, lk:!!I0.lk, fo:Object.assign({}, I0.fo||{}), cg:Object.assign({}, I0.cg||{})};
    const es=p && RE.estates[p.id], owner=fam?fam.n:(mine?reMyName():(es?'@'+(es.ownerName||'?'):'')), visit=!mine && !!es;
    const lock=()=>!mine && !fam && I.lk;
    const S={tab:'walk', cat:'wohnen', fl:'0', gfl:'0', item:'S', rot:0, hl:null, dirty:false};
    let h=reTopBar(fam?'⭐ '+musEsc(fam.n):'🏡 '+musEsc(p.n), mine?'Dein Haus & Garten · alles in 3D':(fam?musEsc(fam.tag):visit?'Zu Besuch bei '+musEsc(owner):'Besichtigung'))+
      '<div class="rrStage hz" id="rrStage"><div class="rrWho" id="rrWho"></div><div class="hzOnl" id="hzOnl"></div><div class="hzActs" id="hzActs"></div><div class="hzTop"><button id="hzEmo" title="Sagen">💬</button><button id="hzFit" title="Outfit">👕</button><button id="hzPose" title="Pose">🎭</button></div><div class="hzEmoP hzPoseP hidden" id="hzPoseP"></div><div class="hzEmoP hidden" id="hzEmoP"></div><div class="hzFitP hidden" id="hzFitP"></div><div class="hzNo3d hidden" id="hzNo3d">⚠️ Dein Gerät unterstützt kein WebGL – das 3D-Haus kann hier nicht angezeigt werden.</div>'+
      '<button class="rrPianoBtn hidden" id="rrPianoBtn">🎹 Piano</button><div class="rrPiano hidden" id="rrPiano"></div>'+(fam?'<button class="rrTalkBtn hidden" id="rrTalkBtn">💬 Mit '+musEsc(fam.n.split(' ')[0])+' reden</button><div class="rrTalk hidden" id="rrTalk"></div>':'')+'</div>';
    if(mine) h+='<div class="rrTabs hzTabs"><button data-rrt="walk" class="on">🚶 Laufen</button><button data-rrt="furn">🪑 Möbel</button><button data-rrt="move">✋ Greifen</button><button data-rrt="rot">↻ Drehen</button><button data-rrt="del">🧽 Weg</button><button data-rrt="floor">🖌️ Boden</button><button data-rrt="paint">🎨 Farben</button></div><div class="rrPal" id="rrPal"></div>';
    else h+='<div class="rrVisit">'+(fam?'<div class="reAv" style="background:'+fam.c1+'"><b>'+reInit(fam.n)+'</b><img src="'+reAvatar(fam)+'" alt="" onerror="this.remove()"></div><div><b>'+(reFamMine(fam)?'Zuhause bei '+musEsc(reFamName(fam)):'Zu Besuch bei '+musEsc(reFamName(fam)))+'</b><small>Lauf durchs Haus & den Garten · tippe '+musEsc(fam.n.split(' ')[0])+' an, um zu reden · tippe Möbel an, um sie zu benutzen</small></div>':
      '<div class="reAv"><b>'+(es?musEsc((es.ownerName||'?').charAt(0).toUpperCase()):'🏠')+'</b></div><div><b>'+(es?'Zu Besuch bei @'+musEsc(es.ownerName||'?'):'Besichtigung')+'</b><small>'+(es?(I.lk?'🔒 Die Haustür ist zu – der Garten ist offen. ':'')+'Grillen, chillen, schwimmen – andere Spieler hier siehst du live.':'Musterhaus – nach dem Kauf richtest du alles selbst ein.')+'</small></div>')+'</div>';
    const f=reFullOpen('room', h); let raf=0, lastT=0, whoT=0;
    const start=fam?[HZ_DOOR[0], HZ_DOOR[1]-2]:[HZ_DOOR[0], HZ_DOOR[1]+3];
    const me={x:start[0], y:start[1], path:[], label:reMyName(), speed:3.2}; me.ini=(reMyName().replace('@','').charAt(0)||'D').toUpperCase();
    let npc=null; if(fam){ const sp=hzNearFreeU(I,[HZ_HX+4,HZ_HY+4]); npc={x:sp[0], y:sp[1], path:[], label:fam.n, speed:2.4, until:Date.now()+1500, mode:'day'}; }
    const Iw={get i(){ return I.i; }};
    // ---- Aktionen ----
    const ACT={cur:null, pend:null, fx:[]};
    const flash=(w,txt,ms)=>{ w.bubble=txt; w.bubbleUntil=Date.now()+(ms||2600); };
    const actStop=(silent)=>{ const a=ACT.cur; if(!a) return; ACT.cur=null; me.pose=null; me.px=me.py=null; me.ry=null; me.seat=null; me.sleep=false; me.faceTo=null; if(a.back){ me.x=a.back[0]; me.y=a.back[1]; } if(!silent && a.def.sleep && reGameClock().night) flash(me,'Gähn … 🥱'); hzNet.push(true); };
    const actStart=(x,y)=>{ const k=hzItemAt(I,x,y), d=HZ_ACT[k]; if(!d) return false; if(TK.on) talkClose();
      if(ACT.cur) actStop(true); me.path=[];
      if(d.table){ if(!me.hold){ flash(me,'Du hast nichts zu essen – koch oder grill erst was! 🍳'); sfxError(); return true; }
        const seats=[[0,1],[0,-1],[1,0],[-1,0]].map(([dx,dy])=>[x+dx,y+dy]).filter(([a,b])=>'CbSy'.includes(hzItemAt(I,a,b))); const st=seats.sort((A,B)=>Math.hypot(A[0]-me.x,A[1]-me.y)-Math.hypot(B[0]-me.x,B[1]-me.y))[0];
        const food=me.hold; ACT.cur={k, def:d, t0:Date.now(), dur:4200, back:[Math.round(me.x),Math.round(me.y)], food};
        if(st){ me.px=st[0]; me.py=st[1]; me.seat=(HZ_ACT[hzItemAt(I,st[0],st[1])]||{}).h||0.33; me.ry=Math.atan2(x-st[0], y-st[1]); me.pose='eat'; } else { me.pose='act'; me.faceTo=[x,y]; }
        flash(me,'Mmmh … '+food); hzNet.push(true); sfxTap(); return true; }
      ACT.cur={k, def:d, t0:Date.now(), dur:d.dur||0, back:[Math.round(me.x),Math.round(me.y)], x, y};
      if(d.on){ me.px=x; me.py=y; me.seat=d.h; me.ry=hzRotAt(I,x,y)*Math.PI/2+(d.ry||0); me.pose=d.p; if(d.sleep){ me.sleep=true; flash(me, reGameClock().night?'Gute Nacht … 😴':'Kurzes Nickerchen … 😴', 3000); } else if(d.msg) flash(me,d.msg,3000); }
      else { me.pose=d.p; me.faceTo=[x,y]; flash(me,d.i+' '+d.n+' …',2200); }
      hzNet.push(true); sfxTap(); return true; };
    const actTick=(t,dt)=>{ const a=ACT.cur; if(!a) return; const now=Date.now();
      if(a.def.smoke && Math.random()<dt*3) ACT.fx.push({ch:a.def.smoke, gx:a.x+(Math.random()-0.5)*0.3, gy:a.y+(Math.random()-0.5)*0.3, h:0.75, s:0.25, a:0.8, t:now});
      if(a.food && now-a.t0>a.dur){ flash(me,'😋 Lecker! '+a.food, 2600); me.hold=null; actStop(true); sfxCoin&&sfxCoin(); return; }
      if(a.dur && !a.food && now-a.t0>a.dur){ if(a.def.food){ me.hold=a.def.food; } if(a.def.done) flash(me,a.def.done,3200); const keep=a.def.on && !a.def.dur; if(!keep) actStop(true); else a.dur=0; hzNet.push(true); } };
    const fxTick=()=>{ const now=Date.now(); ACT.fx=ACT.fx.filter(s=>{ const k=(now-s.t)/1800; if(k>=1) return false; s.h=0.75+k*1.1; s.a=0.8*(1-k); s.s=0.25+k*0.25; return true; }); };
    // ---- Gespräche mit Promis (unverändert) ----
    const TK={on:false, topic:null, page:0, typing:0, full:'', want:false};
    const talkEl=()=>el('rrTalk');
    const talkClose=msg=>{ if(!TK.on) return; TK.on=false; TK.topic=null; clearInterval(TK.typing); const b=talkEl(); if(b){ b.classList.add('hidden'); b.innerHTML=''; } if(npc){ npc.until=Date.now()+1500; npc.say=null; if(msg){ npc.bubble=msg; npc.bubbleUntil=Date.now()+2600; } } };
    const talkType=(node, txt)=>{ clearInterval(TK.typing); TK.full=txt; let i=0; node.textContent=''; TK.typing=setInterval(()=>{ i+=2; node.textContent=txt.slice(0,i); if(i>=txt.length){ clearInterval(TK.typing); TK.typing=0; } }, 16); };
    const talkRender=()=>{ const b=talkEl(); if(!b || !TK.on) return; const first=fam.n.split(' ')[0], S=RE_STORY[fam.theme]||{}, heard=(re.storyHeard=re.storyHeard||{})[fam.theme]=(re.storyHeard[fam.theme]||{});
      const head='<div class="rtHead"><div class="reAv" style="background:'+fam.c1+'"><b>'+reInit(fam.n)+'</b><img src="'+reAvatar(fam)+'" alt="" onerror="this.remove()"></div><div><b>'+musEsc(fam.n)+'</b><small>'+(TK.topic?RE_TOPICS[TK.topic].slice(0,2)+' '+musEsc(first)+' erzählt · '+(TK.page+1)+'/'+S[TK.topic].length:'💬 Gespräch')+'</small></div><button class="rtX" data-rt="x">✕</button></div>';
      if(!TK.topic){ const L=RE_TALK[fam.theme]||['Hi! 👋'], tops=reStoryTopics(fam.theme), n=tops.filter(k=>heard[k]).length;
        b.innerHTML=head+'<p class="rtTxt" id="rtTxt"></p><div class="rtOpts">'+tops.map(k=>'<button data-rt="t:'+k+'" class="'+(heard[k]?'done':'')+'">'+RE_TOPICS[k]+(heard[k]?' <i>✓</i>':'')+'</button>').join('')+'<button data-rt="bye" class="bye">👋 Tschüss!</button></div><div class="rtProg"><i style="width:'+Math.round(n/Math.max(1,tops.length)*100)+'%"></i><span>'+n+'/'+tops.length+' Themen'+((re.story||{})[fam.theme]?' · ⭐ komplett':'')+'</span></div>';
        talkType(el('rtTxt'), TK.greet||(TK.greet=L[Math.floor(Math.random()*L.length)]));
      } else { const P=S[TK.topic], last=TK.page>=P.length-1;
        b.innerHTML=head+'<p class="rtTxt story" id="rtTxt"></p><div class="rtNav"><button data-rt="back">↩ Themen</button><button data-rt="next" class="gold">'+(last?'✓ Fertig':'Weiter ›')+'</button></div>';
        talkType(el('rtTxt'), P[TK.page]); }
      b.querySelectorAll('[data-rt]').forEach(x=>x.onclick=ev=>{ ev.stopPropagation(); const a=x.dataset.rt; sfxTap();
        if(TK.typing && a==='next'){ clearInterval(TK.typing); TK.typing=0; el('rtTxt').textContent=TK.full; return; }
        if(a==='x' || a==='bye'){ talkClose(a==='bye'?'Bis bald! 👋':null); return; }
        if(a==='back'){ TK.topic=null; talkRender(); return; }
        if(a.startsWith('t:')){ TK.topic=a.slice(2); TK.page=0; talkRender(); return; }
        if(a==='next'){ const P=S[TK.topic]; if(TK.page<P.length-1){ TK.page++; talkRender(); return; }
          heard[TK.topic]=1; saveCurrentAccount(); TK.topic=null; TK.greet=null; talkRender();
          if(reStoryTopics(fam.theme).every(k=>heard[k])) reStoryReward(fam); }
      });
      const tx=el('rtTxt'); if(tx) tx.onclick=()=>{ if(TK.typing){ clearInterval(TK.typing); TK.typing=0; tx.textContent=TK.full; } };
    };
    const talkOpen=()=>{ if(!npc || TK.on) return; if(!reTalkCan(npc, me)) return; TK.on=true; TK.topic=null; TK.greet=null; TK.want=false; npc.path=[]; npc.act=null; npc.say=['redet mit dir','💬']; me.path=[];
      if(me.x!==npc.x) npc.face=me.x>npc.x?1:-1; const b=talkEl(); if(b) b.classList.remove('hidden'); talkRender(); };
    // ---- Promi-KI: läuft herum, benutzt Möbel, schläft nachts im Bett ----
    const npcThink=()=>{ if(!npc) return; const now=Date.now(), night=reGameClock().night;
      if(night){ if(npc.mode!=='sleep'){ npc.mode='sleep'; npc.pose=null; npc.px=npc.py=null; const bd=hzFind(I,'B')[0]; npc.bed=bd; npc.zzz=false; if(bd && hzWalkGo(I,npc,bd[0],bd[1],true)) npc.say=['geht ins Bett','😴']; else npc.say=['schläft','😴']; }
        if(!npc.path.length && !npc.zzz){ npc.zzz=true; npc.say=['schläft','😴']; if(npc.bed){ npc.px=npc.bed[0]; npc.py=npc.bed[1]; npc.pose='lie'; npc.seat=0.44; npc.ry=hzRotAt(I,npc.bed[0],npc.bed[1])*Math.PI/2; npc.sleep=true; } } return; }
      if(npc.mode==='sleep'){ npc.mode='day'; npc.zzz=false; npc.pose=null; npc.px=npc.py=null; npc.sleep=false; npc.until=0; flash(npc,'Guten Morgen! ☀️',2500); }
      if(npc.path.length){ npc.pose=null; npc.px=npc.py=null; return; }
      if(npc.goal){ const g=npc.goal; npc.goal=null; const d=HZ_ACT[g.k]; if(d){ if(d.on){ npc.px=g.x; npc.py=g.y; npc.seat=d.h; npc.ry=hzRotAt(I,g.x,g.y)*Math.PI/2+(d.ry||0); } else npc.faceTo=[g.x,g.y]; npc.pose=g.k==='N'?'sit':(d.p==='toilet'?'sit':d.p==='eat'?'act':d.p); if(g.k==='N'){ const sp=hzBench(I,g.x,g.y); if(sp){ npc.px=sp[0]; npc.py=sp[1]; npc.seat=0.32; npc.ry=hzRotAt(I,g.x,g.y)*Math.PI/2+Math.PI; npc.pose='game'; } } } return; }
      if(now<npc.until) return; npc.pose=null; npc.px=npc.py=null; npc.faceTo=null;
      const spots=[]; for(let y=0;y<HZ_H;y++) for(let x=0;x<HZ_W;x++){ const k=hzItemAt(I,x,y); if((HZ_ACT[k]||k==='N') && k!=='B' && k!=='O' && k!=='U') spots.push([x,y,k]); }
      if(!spots.length){ npc.until=now+4000; return; } const pick=spots[Math.floor(Math.random()*spots.length)];
      if(hzWalkGo(I, npc, pick[0], pick[1], true)){ npc.goal={x:pick[0], y:pick[1], k:pick[2]}; npc.say=pick[2]==='N'?['spielt Klavier','🎹']:(RE_ACT[pick[2]]||[HZ_ACT[pick[2]].n.toLowerCase(), HZ_ACT[pick[2]].i]); npc.until=now+7000+Math.random()*8000; } else npc.until=now+2000; };
    // ---- Online: andere Spieler im Haus & Garten (Realtime Database) ----
    const others=new Map(); let hzSub=null, hzMe=null, hzOn=false, seenJoin=new Set();
    const hzNet={ last:'', t:0,
      async join(){ try{ if(!mpReady()) return; await agNetDb(); const M=AGN.M; hzMe=agMyUid(); if(!hzMe || hzMe==='me') return; hzOn=true; const base='houses/'+key+'/p';
          hzSub=M.onValue(agR(base), s=>{ const v=s.val()||{}, now=Date.now(); for(const id in v){ if(id===hzMe) continue; const x=v[id]; if(!x || now-(x.at||0)>25000) continue; let O=others.get(id);
              if(!O){ O={w:{x:x.x, y:x.y, path:[], label:'@'+(x.nm||'?')}, look:x.lk||{}}; others.set(id,O); if(seenJoin.size && !seenJoin.has(id)) showToast('👋 @'+(x.nm||'?')+(mine?' ist in deinem Garten':' ist auch hier')); seenJoin.add(id); }
              O.tx=x.x; O.ty=x.y; O.w.label='@'+(x.nm||'?'); O.w.pose=x.p||null; O.w.px=x.px!=null?x.px:null; O.w.py=x.py!=null?x.py:null; O.w.ry=x.ry!=null?x.ry:null; O.w.seat=x.st||null; O.w.hold=x.h||null; O.w.sleep=!!x.sl; O.look=x.lk||O.look; O.at=x.at;
              if(x.b && x.bt && x.bt!==O.bt){ O.bt=x.bt; if(now-x.bt<8000) flash(O.w,x.b,3200); } }
            for(const id of [...others.keys()]) if(!v[id] || now-(v[id].at||0)>25000) others.delete(id); seenJoin.add('_'); hzOnline(); });
          const ref=agR(base+'/'+hzMe); try{ M.onDisconnect(ref).remove(); }catch(e){} this.push(true); }catch(e){ hzOn=false; } },
      push(force){ if(!hzOn || !hzMe || !AGN.M) return; const now=Date.now(); const L=hzMyLook();
        const d={nm:CL.username||'?', x:Math.round(me.x*100)/100, y:Math.round(me.y*100)/100, p:me.pose||null, px:me.px!=null?me.px:null, py:me.py!=null?me.py:null, ry:me.ry!=null?Math.round(me.ry*100)/100:null, st:me.seat||null, h:me.hold||null, sl:me.sleep?1:null, lk:hzLookNet(L), b:me.myB||null, bt:me.myBt||null};
        const sig=JSON.stringify(d); if(!force && (sig===this.last ? now-this.t<4000 : now-this.t<180)) return; this.last=sig; this.t=now; d.at=now; AGN.M.set(agR('houses/'+key+'/p/'+hzMe), d).catch(()=>{}); },
      leave(){ try{ if(hzSub) hzSub(); }catch(e){} hzSub=null; if(hzOn && hzMe && AGN.M){ AGN.M.remove(agR('houses/'+key+'/p/'+hzMe)).catch(()=>{}); } hzOn=false; others.clear(); } };
    const hzOnline=()=>{ const b=el('hzOnl'); if(!b) return; const n=others.size; b.innerHTML=hzOn?('<span>🟢 Live</span>'+(n?[...others.values()].slice(0,4).map(O=>'<i>'+musEsc(O.w.label)+'</i>').join('')+(n>4?'<i>+'+(n-4)+'</i>':''):'<i>nur du hier</i>')):''; };
    const say=txt=>{ me.myB=txt; me.myBt=Date.now(); flash(me,txt,3200); if(/👋/.test(txt) && !me.pose){ me.pose='wave'; setTimeout(()=>{ if(me.pose==='wave') me.pose=null; },1600); } hzNet.push(true); };
    // ---- 3D-Engine ----
    const look0=hzMyLook();
    const R3=hzT3Create({stage:el('rrStage'), getI:()=>I, me,
      onFurnMoved:(x,y,fo)=>{ I.fo=I.fo||{}; const k=x+','+y; if(!fo[0]&&!fo[1]&&!fo[2]) delete I.fo[k]; else I.fo[k]=fo; save(); }, grabFig:k=>k==='me'?me:null, onFigMoved:()=>{ hzNet.push(true); }, onGrabEnd:()=>{}, accent:fam?fam.c1:['#4a6fd1','#c0392b','#2f8f5b','#8e44ad','#d35400'][((p&&p.seed)||0)%5],
      figs:()=>{ const L=[{key:'me', w:me, look:hzMyLook(), cls:'me'}]; if(npc) L.push({key:'npc', w:npc, look:hzFamLook(fam), cls:'npc'}); others.forEach((O,id)=>L.push({key:'o_'+id, w:O.w, look:O.look, cls:'oth'})); return L; },
      fx:()=>ACT.fx, hl:()=>S.tab!=='walk'?S.hl:null, editing:()=>mine && S.tab!=='walk', cutaway:()=>mine && S.tab!=='walk' && S.tab!=='paint',
      onTap:(x,y,hit)=>{ if(hit==='npc'){ tapNpc(); return; } if(hit && hit.startsWith('o_')){ const O=others.get(hit.slice(2)); if(O) flash(O.w,'👋 '+O.w.label,1800); return; } if(x==null) return;
        if(TK.on) talkClose('Okay, später weiter! 👋'); const k=hzItemAt(I,x,y);
        if(HZ_ACT[k] || k==='N'){ if(ACT.cur) actStop(true); const near=Math.max(Math.abs(Math.round(me.x)-x),Math.abs(Math.round(me.y)-y))<=1; if(near){ if(k==='N') pianoOpenNear(); else actStart(x,y); } else if(hzWalkGo(I,me,x,y,true,lock())){ ACT.pend=[x,y]; sfxTap(); } return; }
        if(ACT.cur) actStop(true); ACT.pend=null; if(hzWalkGo(I, me, x, y, false, lock())) sfxTap(); else if(lock() && hzIn(x,y)) { flash(me,'🔒 Die Haustür ist abgeschlossen',2200); sfxError(); } },
      onEdit:(x,y,first)=>edit(x,y,first), onEditEnd:()=>{ if(S.dirty){ S.dirty=false; save(); R3.rebuild(); } }, onHover:c=>{ S.hl=c?{x:c[0],y:c[1],ok:canPlace(c[0],c[1])}:null; },
      hidePad:()=>TK.on||PN.open});
    if(!R3.ok){ el('hzNo3d').classList.remove('hidden'); }
    RE.room={me, npc, TK, talkOpen, Iw, I, R3, ACT, others, actStart, actStop, hzNet, S};
    const tapNpc=()=>{ if(!npc || TK.on) return; const near=Math.hypot(me.x-npc.x, me.y-npc.y)<1.8;
      if(npc.zzz || npc.mode==='sleep' || reGameClock().night){ flash(npc, npc.zzz?'Psst … ich schlafe 😴':'Ich geh gleich schlafen … morgen früh reden wir! 🌙',3200); }
      else if(near){ talkOpen(); sfxTap(); return; } else { if(ACT.cur) actStop(true); hzWalkGo(I, me, Math.round(npc.x), Math.round(npc.y), true, lock()); flash(npc,'Komm her! 👋',3200); TK.want=true; } sfxTap(); };
    // Piano
    const pianoList = fam ? (fam.theme==='madison'?RE_PL_MADISON:null) : (mine?rePlAll():null), pianoTitle = fam ? 'Madisons Piano' : 'Dein Piano';
    const pianoNear=()=>hzNear(I, me, 'N');
    const pianoOpenNear=()=>{ if(!pianoList){ flash(me,'🎹 *klimper* … (nur der Besitzer kann Songs auswählen)',2400); return; } if(TK.on) talkClose(); rePianoOpen(pianoList, pianoTitle); };
    window.__rePl.paused=false; window.__rePl.loud=false; rePianoClose();
    if(fam && fam.theme==='madison') rePlStart(RE_PL_MADISON, Math.floor(Math.random()*RE_PL_MADISON.length), false);
    // ---- Aktions-Leiste ----
    let actSig='';
    const actsUi=()=>{ const b=el('hzActs'); if(!b) return; let L=[];
      if(TK.on || PN.open || (S.tab!=='walk')){ if(actSig!==''){ actSig=''; b.innerHTML=''; } return; }
      if(ACT.cur){ const d=ACT.cur.def, a=ACT.cur; const pr=a.dur?Math.min(1,(Date.now()-a.t0)/a.dur):0; L.push('<button data-ha="stop" class="stop">'+(d.on?'⬆️ Aufstehen':'✋ Aufhören')+'</button>'+(a.dur?'<i class="hzPr"><u style="width:'+Math.round(pr*100)+'%"></u></i>':''));
      } else { const x0=Math.round(me.x), y0=Math.round(me.y), seen=new Set();
        for(const [dx,dy] of [[0,0],[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){ const x=x0+dx, y=y0+dy, k=hzItemAt(I,x,y), d=HZ_ACT[k]; if(!d || seen.has(k)) continue; seen.add(k); if(d.table && !me.hold) continue; L.push('<button data-ha="'+x+','+y+'">'+d.i+' '+d.n+'</button>'); if(L.length>=3) break; }
        if(me.hold) L.push('<button data-ha="drop" class="ghost">'+me.hold+' weglegen</button>'); }
      const sig=L.join(''); if(sig===actSig) return; actSig=sig; b.innerHTML=sig; b.querySelectorAll('[data-ha]').forEach(x=>x.onclick=ev=>{ ev.stopPropagation(); const v=x.dataset.ha; if(v==='stop'){ actStop(); sfxTap(); return; } if(v==='drop'){ me.hold=null; hzNet.push(true); return; } const [a,c]=v.split(',').map(Number); actStart(a,c); }); };
    // ---- Bauen & Einrichten (nur Besitzer) ----
    const save=()=>{ if(!mine) return; re.owned[p.id].int={f:I.f.join(''), i:I.i.join(''), a:I.a, w:I.w, r:I.r.join(''), gf:I.gf.join(''), gi:I.gi.join(''), gr:I.gr.join(''), o:I.o, rf:I.rf, rt:I.rt, lk:!!I.lk, fo:I.fo||{}, cg:I.cg||{}}; saveCurrentAccount(); reSyncSoon(); };
    const isFree=(x,y)=>{ const k=hzItemAt(I,x,y); return k==='.'; };
    const blocked=(x,y)=>hzRing(x,y) || !hzOk(x,y) || (x===HZ_DOOR[0] && y>HZ_DOOR[1] && y<=HZ_DOOR[1]+1) || (hzIn(x,y) && x===HZ_DOOR[0] && y===HZ_DOOR[1]-1);
    const canPlace=(x,y)=>{ if(S.tab==='furn'){ const it=RE_FURNK[S.item]; if(!it || blocked(x,y) || !isFree(x,y)) return false; if(hzWater(I,x,y)) return false; const inn=hzIn(x,y); return it.where==='both' || (it.where==='in')===inn; }
      if(S.tab==='rot'||S.tab==='del'){ const k=hzItemAt(I,x,y); return k!=='.' && k!=='#'; } if(S.tab==='floor') return hzIn(x,y) || (!hzRing(x,y) && hzOk(x,y)); return false; };
    const setItem=(x,y,k,rot)=>{ if(I.fo) delete I.fo[x+','+y]; if(I.cg) delete I.cg[x+','+y]; if(k==='8'){ if(!S.glb) return; I.cg=I.cg||{}; I.cg[x+','+y]=S.glb; } if(hzIn(x,y)){ const i=(y-HZ_HY)*RE_RW+(x-HZ_HX); I.i[i]=k; I.r[i]=String(rot||0); } else { const i=y*HZ_W+x; I.gi[i]=k; I.gr[i]=String(rot||0); } };
    const money$=()=>{ const m=el('rfMoney'); if(m) m.textContent=fmtMoney(money)+' €'; };
    const edit=(x,y,first)=>{ S.hl={x,y,ok:canPlace(x,y)};
      if(S.tab==='floor'){ if(hzIn(x,y)){ const i=(y-HZ_HY)*RE_RW+(x-HZ_HX); if(I.f[i]!==S.fl){ I.f[i]=S.fl; S.dirty=true; } } else if(!hzRing(x,y) && hzOk(x,y)){ const i=y*HZ_W+x; if(S.gfl==='4' && I.gi[i]!=='.'){ return; } if(I.gf[i]!==S.gfl){ I.gf[i]=S.gfl; S.dirty=true; } } return; }
      if(S.tab==='del'){ const k=hzItemAt(I,x,y); if(k==='.'||k==='#') return; const it=RE_FURNK[k], back=it?Math.round(it.p*0.5):0; setItem(x,y,'.',0); if(back){ money=Math.round((money+back)*100)/100; logTx(back, 'Möbel zurückgegeben ('+it.n+')'); updateHud(); } S.dirty=true; sfxTap(); money$(); return; }
      if(S.tab==='rot'){ if(!first) return; const k=hzItemAt(I,x,y); if(k==='.'||k==='#'||k==='W'||k==='D') return; setItem(x,y,k,(hzRotAt(I,x,y)+1)%4); S.dirty=true; sfxTap(); save(); R3.rebuild(); S.dirty=false; return; }
      if(S.tab==='furn'){ if(!first && S.item!=='W' && S.item!=='e' && S.item!=='z') return; if(!canPlace(x,y)){ if(first){ const it=RE_FURNK[S.item]; if(it && isFree(x,y) && !blocked(x,y) && !hzWater(I,x,y)) showToast(it.where==='out'?'🌳 '+it.n+' gehört in den Garten':'🏠 '+it.n+' gehört ins Haus'); sfxError(); } return; }
        const it=RE_FURNK[S.item]; if(S.item==='I' && !I.a){ showToast('🎨 Mal zuerst ein Bild (Tab „Farben“ → Bild malen)'); return; }
        if(money<it.p){ showToast('❌ Zu wenig Geld für '+it.n); sfxError(); return; }
        if(it.p){ money=Math.round((money-it.p)*100)/100; updateHud(); logTx(-it.p, it.n+' für '+p.n); }
        setItem(x,y,S.item,S.rot); S.dirty=true; sfxCoin(); money$(); if(first && S.item!=='W' && S.item!=='e' && S.item!=='z'){ save(); R3.rebuild(); S.dirty=false; } } };
    const pal=()=>{ const P=el('rrPal'); if(!P) return; const editing=S.tab!=='walk'; R3.cam.free=editing; if(editing && R3.view===0){ R3.cam.pitch=1.0; R3.cam.dist=13; } if(!editing){ S.hl=null; }
      if(S.tab==='furn') P.innerHTML='<div class="rrCats">'+RE_FCATS.map(([k,l])=>'<button data-rrc="'+k+'" class="'+(S.cat===k?'on':'')+'">'+l+'</button>').join('')+'</div><div class="rrItems">'+RE_FURN.filter(x=>x.cat===S.cat).map(x=>'<button data-rri="'+x.k+'" class="'+(S.item===x.k?'on':'')+'"><span>'+x.i+'</span><small>'+(x.p?fmtMoney(x.p):'gratis')+'</small></button>').join('')+'</div><div class="hzRotRow"><button id="hzRotB">↻ Drehung: '+(S.rot*90)+'°</button><small>'+((RE_FURNK[S.item]||{}).where==='out'?'🌳 nur im Garten':(RE_FURNK[S.item]||{}).where==='in'?'🏠 nur im Haus':'🏠🌳 drinnen & draußen')+' · tippen = platzieren</small></div>';
      else if(S.tab==='floor') P.innerHTML='<div class="hzSub">🏠 Innen</div><div class="rrFloors">'+RE_FLOORS.map((x,i)=>'<button data-rrf="'+i.toString(16)+'" class="'+(S.fl===i.toString(16)?'on':'')+'" title="'+x.n+'"><canvas width="26" height="26" data-fl="'+i.toString(16)+'"></canvas></button>').join('')+'</div><div class="hzSub">🌳 Garten</div><div class="rrFloors">'+HZ_GROUND.map((x,i)=>'<button data-gfl="'+i+'" class="'+(S.gfl===String(i)?'on':'')+'" title="'+x.n+'"><i style="background:'+x.c+'">'+(i===4?'🏊':i===5?'🌷':i===1?'🪨':i===2?'🪵':'')+'</i><small>'+x.n+'</small></button>').join('')+'</div>';
      else if(S.tab==='paint') P.innerHTML='<div class="hzSub">🧱 Wände innen</div><div class="rrWalls">'+RE_WALLC.map((c,i)=>'<button data-rrw="'+i+'" class="'+(I.w===i?'on':'')+'" style="background:'+c+'"></button>').join('')+'</div>'+
        '<div class="hzSub">🏠 Fassade</div><div class="rrWalls">'+HZ_OUTC.map(c=>'<button data-hzo="'+c+'" class="'+(I.o===c?'on':'')+'" style="background:'+c+'"></button>').join('')+'</div>'+
        '<div class="hzSub">🏚️ Dach</div><div class="rrWalls">'+HZ_ROOFC.map(c=>'<button data-hzr="'+c+'" class="'+(I.rf===c?'on':'')+'" style="background:'+c+'"></button>').join('')+'</div><div class="hzRoofT">'+HZ_ROOFT.map(([k,l])=>'<button data-hzt="'+k+'" class="'+(I.rt===k?'on':'')+'">'+l+'</button>').join('')+'</div>'+
        '<div class="hzRoofT"><button id="hzLk" class="'+(I.lk?'on':'')+'">'+(I.lk?'🔒 Haustür zu (nur Garten offen)':'🔓 Haustür offen für Besucher')+'</button><button id="hzArt">🖼️ Bild malen</button></div>';
      else if(S.tab==='del') P.innerHTML='<p class="rrHint">🧽 Tippe auf Möbel, Wände oder Garten-Sachen, um sie zu entfernen (50 % zurück).</p>';
      else if(S.tab==='move') P.innerHTML='<p class="rrHint">✋ Tippe ein Möbelstück oder dich selbst an – dann mit den Pfeilen frei verschieben und mit „⟳ Drehen“ stufenlos drehen. Wird automatisch gespeichert.</p>';
      else if(S.tab==='rot') P.innerHTML='<p class="rrHint">↻ Tippe auf ein Möbelstück, um es um 90° zu drehen.</p>';
      else P.innerHTML='<p class="rrHint">🚶 Joystick oder tippen = laufen · tippe auf Möbel, um sie zu benutzen (sitzen, schlafen, kochen, grillen …)</p>';
      P.querySelectorAll('canvas[data-fl]').forEach(c=>{ const x=c.getContext('2d'); reFloorDraw(x, c.dataset.fl, 0, 0, 26, 1, 2); });
      P.querySelectorAll('[data-rrc]').forEach(b=>b.onclick=()=>{ S.cat=b.dataset.rrc; const first=RE_FURN.find(x=>x.cat===S.cat); S.item=first.k; pal(); });
      if(S.tab==='furn' && S.cat==='premium' && !el('rrPremI')) P.insertAdjacentHTML('afterbegin','<div class="rrPrem" id="rrPremI">💎 Echte PBR-Modelle aus den Khronos glTF-Sample-Assets (CC0 / CC-BY 4.0) – werden beim ersten Aufstellen online geladen. 📦 = eigenes Blender-Modell (.glb) importieren (bleibt auf diesem Gerät).</div>');
      P.querySelectorAll('[data-rri]').forEach(b=>b.onclick=()=>{ S.item=b.dataset.rri; if(S.item==='8'){ dpGlbPick((id,nm)=>{ S.glb=id; S.item='8'; pal(); }); } pal(); sfxTap(); });
      P.querySelectorAll('[data-rrf]').forEach(b=>b.onclick=()=>{ S.fl=b.dataset.rrf; pal(); sfxTap(); });
      P.querySelectorAll('[data-gfl]').forEach(b=>b.onclick=()=>{ S.gfl=b.dataset.gfl; pal(); sfxTap(); });
      P.querySelectorAll('[data-rrw]').forEach(b=>b.onclick=()=>{ I.w=+b.dataset.rrw; save(); R3.rebuild(); pal(); });
      P.querySelectorAll('[data-hzo]').forEach(b=>b.onclick=()=>{ I.o=b.dataset.hzo; save(); R3.rebuild(); pal(); });
      P.querySelectorAll('[data-hzr]').forEach(b=>b.onclick=()=>{ I.rf=b.dataset.hzr; save(); R3.rebuild(); pal(); });
      P.querySelectorAll('[data-hzt]').forEach(b=>b.onclick=()=>{ I.rt=b.dataset.hzt; save(); R3.rebuild(); pal(); });
      if(el('hzRotB')) el('hzRotB').onclick=()=>{ S.rot=(S.rot+1)%4; pal(); sfxTap(); };
      if(el('hzLk')) el('hzLk').onclick=()=>{ I.lk=!I.lk; save(); pal(); showToast(I.lk?'🔒 Besucher bleiben im Garten':'🔓 Besucher dürfen ins Haus'); };
      if(el('hzArt')) el('hzArt').onclick=()=>reArtOpen(I, ()=>{ save(); reRoomOpenAgain(); });
    };
    Object.assign(RE.room,{edit, save, pal});
    if(mine){ f.querySelectorAll('[data-rrt]').forEach(bt=>bt.onclick=()=>{ if(ACT.cur) actStop(true); S.tab=bt.dataset.rrt; f.querySelectorAll('[data-rrt]').forEach(x=>x.classList.toggle('on', x===bt)); if(R3.grab) R3.grab(S.tab==='move'); pal(); }); pal(); }
    // Sprüche & Outfit
    const EMO=['👋 Hi!','😂','❤️','🔥','🍖 Lass grillen!','🏊 Ab in den Pool!','🏡 Cooles Haus!','😴 Bin müde','👋 Tschüss!'];
    el('hzEmo').onclick=ev=>{ ev.stopPropagation(); const P=el('hzEmoP'); P.classList.toggle('hidden'); el('hzFitP').classList.add('hidden'); P.innerHTML=EMO.map(t=>'<button data-em="'+musEsc(t)+'">'+musEsc(t)+'</button>').join(''); P.querySelectorAll('[data-em]').forEach(b=>b.onclick=()=>{ say(b.dataset.em); P.classList.add('hidden'); sfxTap(); }); };
    const fitRender=()=>{ skQuick(el('hzFitP'), ()=>{ hzNet.push(true); }); };
    el('hzFit').onclick=ev=>{ ev.stopPropagation(); const P=el('hzFitP'); P.classList.toggle('hidden'); el('hzEmoP').classList.add('hidden'); el('hzPoseP').classList.add('hidden'); if(!P.classList.contains('hidden')) fitRender(); };
    const POSES=[['sleep','😴','Schlafen'],['chill','🏖️','Chillen'],['dance','🕺','Tanzen'],['wave','👋','Winken'],['cheer','🙌','Jubeln'],['cross','🙅','Arme verschränkt'],['hero','🦸','Hände in Hüfte'],['model','💃','Model'],['think','🤔','Nachdenken'],['phone','📱','Handy'],['peace','🤳','Selfie']];
    const poseSet=k=>{ if(ACT.cur) actStop(true); me.path=[]; if(!k){ me.pose=null; me.px=me.py=null; me.ry=null; me.seat=null; me.sleep=false; } else { me.px=me.x; me.py=me.y; const F=RE.room&&RE.room.R3; me.ry=me.ry!=null?me.ry:0; me.pose=k; me.seat=(k==='sit')?0.27:(k==='chill'||k==='sleep')?0.02:null; me.sleep=k==='sleep'; if(hzWater(I,Math.round(me.x),Math.round(me.y)) && (k==='chill')){ me.seat=-0.18; } } hzNet.push(true); };
    el('hzPose').onclick=ev=>{ ev.stopPropagation(); const P=el('hzPoseP'); P.classList.toggle('hidden'); el('hzEmoP').classList.add('hidden'); el('hzFitP').classList.add('hidden'); if(P.classList.contains('hidden')) return;
      P.innerHTML='<div class="hzSub">🎭 Pose für deine Figur</div>'+POSES.map(([k,i,n])=>'<button data-ps="'+k+'" class="'+(me.pose===k?'on':'')+'">'+i+' '+n+'</button>').join('')+'<button data-ps="">⬆️ Aufstehen</button>';
      P.querySelectorAll('[data-ps]').forEach(b=>b.onclick=()=>{ poseSet(b.dataset.ps||null); P.classList.add('hidden'); sfxTap(); }); };
    if(el('rrTalkBtn')) el('rrTalkBtn').onclick=()=>{ sfxTap(); talkOpen(); };
    if(el('rrPianoBtn')) el('rrPianoBtn').onclick=ev=>{ ev.stopPropagation(); sfxTap(); pianoOpenNear(); };
    // ---- Hauptschleife ----
    const free=(x,y)=>{ const r=0.24; for(const [dx,dy] of [[-r,-r],[r,-r],[-r,r],[r,r]]){ const gx=Math.floor(x+0.5+dx), gy=Math.floor(y+0.5+dy); if(!hzWalkable(I,gx,gy,lock())) return false; } return true; };
    const loop=t=>{ const dt=Math.min(0.25, lastT?(t-lastT)/1000:0); lastT=t;
      if(R3.ok && R3.on){ const mv=R3.input(dt); if(mv){ if(ACT.cur) actStop(true); ACT.pend=null; me.path=[]; const sp=3.0*dt; const nx=me.x+mv[0]*sp, ny=me.y+mv[1]*sp; if(free(nx,me.y)) me.x=nx; if(free(me.x,ny)) me.y=ny; } }
      hzStep(me, dt); if(ACT.pend && !me.path.length){ const [x,y]=ACT.pend; ACT.pend=null; if(hzItemAt(I,x,y)==='N') pianoOpenNear(); else actStart(x,y); }
      if(!ACT.cur){ const sw=hzWater(I,Math.round(me.x),Math.round(me.y)); if(sw && me.pose!=='swim'){ me.pose='swim'; hzNet.push(true); } else if(!sw && me.pose==='swim'){ me.pose=null; hzNet.push(true); } }
      actTick(t,dt); fxTick();
      if(npc){ if(!TK.on) npcThink(); else { npc.path=[]; } hzStep(npc, dt);
        if(TK.on && !reTalkCan(npc, me)) talkClose(reGameClock().night?'Ich bin so müde … gute Nacht! 😴':'Hey, wo gehst du hin? 👀');
        if(TK.want && !me.path.length){ TK.want=false; if(reTalkCan(npc, me)) talkOpen(); }
        if(TK.on){ npc.pose=null; npc.px=npc.py=null; npc.faceTo=[me.x,me.y]; }
        const tb=el('rrTalkBtn'); if(tb){ const show=!TK.on && reTalkCan(npc, me); if(tb.classList.contains('hidden')===show) tb.classList.toggle('hidden', !show); } }
      others.forEach(O=>{ if(O.tx==null) return; const d=Math.hypot(O.tx-O.w.x, O.ty-O.w.y); if(d>4){ O.w.x=O.tx; O.w.y=O.ty; } else { const k=Math.min(1,dt*8); O.w.x+=(O.tx-O.w.x)*k; O.w.y+=(O.ty-O.w.y)*k; } });
      if(pianoList || fam){ const nearP=pianoNear(), pb=el('rrPianoBtn'); if(pb){ const show=nearP && !TK.on && !PN.open && !!pianoList; if(pb.classList.contains('hidden')===show) pb.classList.toggle('hidden', !show); } if(PN.open && !nearP) rePianoClose(); if(PN.open && t-(PN.tk||0)>250){ PN.tk=t; rePianoTick(); } }
      if(t-whoT>400){ whoT=t; actsUi(); { const now=Date.now(); let ch=false; for(const [id,O] of others) if(now-(O.at||0)>25000){ others.delete(id); ch=true; } if(ch) hzOnline(); } const wb=el('rrWho'); if(wb){ const c=reGameClock(), h12=(c.h%12)||12, clk=(c.night?'🌙 ':'☀️ ')+h12+':'+String(c.m).padStart(2,'0')+' '+(c.h<12?'AM':'PM');
        wb.innerHTML='<span>'+clk+'</span>'+(npc?'<b>📍 '+musEsc(fam.n)+' ist '+hzRoomName(Math.round(npc.x),Math.round(npc.y))+(npc.say?' · '+npc.say[1]+' '+musEsc(npc.say[0]):'')+'</b>':''); } }
      hzNet.push(false);
      if(R3.on) R3.frame(t, dt); raf=requestAnimationFrame(loop); };
    const reRoomOpenAgain=()=>reRoomOpen(src);
    el('rfBack').onclick=()=>{ save(); reFullClose(); };
    RE.fullStop=()=>{ cancelAnimationFrame(raf); clearInterval(TK.typing); rePianoClose(); hzNet.leave(); window.__rePl.paused=false; try{ R3.dispose && R3.dispose(); }catch(_){} if(houseBgmId){ houseBgmId=null; try{ musicSync(); }catch(_){} } };
    if(p && (mine || visit)) hzNet.join(); else if(fam) hzNet.join();
    requestAnimationFrame(()=>{ if(R3.ok) R3.set(true); raf=requestAnimationFrame(loop); });
  }
  function hzFind(I,k){ const out=[]; for(let y=0;y<HZ_H;y++) for(let x=0;x<HZ_W;x++) if(hzItemAt(I,x,y)===k) out.push([x,y]); return out; }
  function hzNear(I, w, k){ const x0=Math.round(w.x), y0=Math.round(w.y); for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++) if(hzItemAt(I,x0+dx,y0+dy)===k) return true; return false; }
  function hzBench(I,x,y){ const r=hzRotAt(I,x,y), d=[[0,1],[-1,0],[0,-1],[1,0]][r]; const bx=x+d[0], by=y+d[1]; return hzWalkable(I,bx,by)?[bx,by]:null; }
  function hzNearFreeU(I, s){ let best=null, bd=1e9; for(let y=0;y<HZ_H;y++) for(let x=0;x<HZ_W;x++){ if(!hzWalkable(I,x,y)) continue; const d=Math.abs(x-s[0])+Math.abs(y-s[1]); if(d<bd){ bd=d; best=[x,y]; } } return best||s; }
  function hzRoomName(x,y){ if(!hzIn(x,y)) return hzWaterName(x,y); return reRoomName(x-HZ_HX, y-HZ_HY); }
  function hzWaterName(x,y){ return y>HZ_DOOR[1]?'im Vorgarten':'im Garten'; }
  // Pixel-Bild malen (16×16) – hängt danach als 🖼️ im Haus
  function reArtOpen(I, done){
    const A=(I.a&&I.a.length===256?I.a:'.'.repeat(256)).split(''), S={col:'8', tool:'pen', drag:false};
    const f=reFullOpen('art', reTopBar('🎨 Bild malen','16 × 16 Pixel · hängt danach in deinem Haus')+'<div class="raStage" id="raStage"><canvas id="raCv"></canvas></div>'+
      '<div class="raPal">'+RE_PIX.map((c,i)=>'<button data-pc="'+i.toString(16)+'" class="'+(S.col===i.toString(16)?'on':'')+'" style="background:'+c+'"></button>').join('')+'</div>'+
      '<div class="rbTools"><button data-pt="pen" class="on">✏️ Stift</button><button data-pt="fill">🪣 Füllen</button><button data-pt="erase">🧽 Radierer</button><button id="raClr">🗑️ Leeren</button></div>'+
      '<div class="rbFoot"><div><small>Tipp</small><em>Danach im Haus 🖼️ „Dein Bild“ aufhängen</em></div><button class="reBtn gold" id="raOk">✅ Fertig</button></div>');
    const cv=el('raCv'); let P=16, g=null;
    const draw=()=>{ g.fillStyle='#fff'; g.fillRect(0,0,P*16,P*16); for(let j=0;j<16;j++) for(let i=0;i<16;i++){ const c=A[j*16+i]; if(c!=='.'){ g.fillStyle=RE_PIX[parseInt(c,16)]; g.fillRect(i*P,j*P,P,P); } else if((i+j)%2){ g.fillStyle='#f1f1f1'; g.fillRect(i*P,j*P,P,P); } }
      g.strokeStyle='rgba(0,0,0,.08)'; for(let k=0;k<=16;k++){ g.beginPath(); g.moveTo(k*P+.5,0); g.lineTo(k*P+.5,P*16); g.stroke(); g.beginPath(); g.moveTo(0,k*P+.5); g.lineTo(P*16,k*P+.5); g.stroke(); } };
    const fill=(i,j,from,to)=>{ if(from===to) return; const st=[[i,j]]; while(st.length){ const [x,y]=st.pop(); if(x<0||y<0||x>15||y>15||A[y*16+x]!==from) continue; A[y*16+x]=to; st.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]); } };
    const act=ev=>{ const r=cv.getBoundingClientRect(), i=Math.floor((ev.clientX-r.left)/P), j=Math.floor((ev.clientY-r.top)/P); if(i<0||j<0||i>15||j>15) return; const v=S.tool==='erase'?'.':S.col; if(S.tool==='fill'){ fill(i,j,A[j*16+i],v); S.drag=false; } else A[j*16+i]=v; draw(); };
    cv.addEventListener('pointerdown', e=>{ e.preventDefault(); cv.setPointerCapture(e.pointerId); S.drag=true; act(e); });
    cv.addEventListener('pointermove', e=>{ if(S.drag && S.tool!=='fill') act(e); });
    cv.addEventListener('pointerup', ()=>S.drag=false); cv.addEventListener('pointercancel', ()=>S.drag=false);
    f.querySelectorAll('[data-pc]').forEach(b=>b.onclick=()=>{ S.col=b.dataset.pc; if(S.tool==='erase') S.tool='pen'; f.querySelectorAll('[data-pc]').forEach(x=>x.classList.toggle('on', x===b)); f.querySelectorAll('[data-pt]').forEach(x=>x.classList.toggle('on', x.dataset.pt===S.tool)); });
    f.querySelectorAll('[data-pt]').forEach(b=>b.onclick=()=>{ S.tool=b.dataset.pt; f.querySelectorAll('[data-pt]').forEach(x=>x.classList.toggle('on', x===b)); });
    el('raClr').onclick=()=>{ A.fill('.'); draw(); };
    const finish=()=>{ I.a=A.join(''); if(I.a.replace(/\./g,'')==='') I.a=''; done(); };
    el('raOk').onclick=finish; el('rfBack').onclick=finish;
    requestAnimationFrame(()=>{ const st=el('raStage'); P=Math.max(10, Math.floor(Math.min(st.clientWidth-16, st.clientHeight-16)/16)); g=reFitCanvas(cv, P*16, P*16); draw(); });
  }
  // Promi-Häuser: einmal am Tag klingeln
  function reBellRing(f){
    if(!reIsAt(f.x,f.y,30)){ showToast('🔔 Fahr erst hin – klingeln geht nur vor Ort'); reStartRoute(reNearest(f.x,f.y), {x:f.x,y:f.y,label:f.n,fam:f.id}); return; }
    re.bell=re.bell||{}; const day=reDayKey(); if(re.bell[f.id]===day){ showToast('Heute schon geklingelt – komm morgen wieder'); return; }
    re.bell[f.id]=day; const rr=Math.random();
    if(rr<0.25){ showToast('🔔 Bei '+f.n+' ist gerade keiner zuhause …'); sfxTap(); }
    else { const amt=Math.round((10000+Math.random()*140000)*(1+(rebirthLevel||0)*0.5)/100)*100; money=Math.round((money+amt)*100)/100; logTx(amt, '⭐ Fan-Besuch bei '+f.n); updateHud(); onShoutQ('🔔 Bei '+f.n+' geht die Tür auf – Fan-Bonus +'+fmtMoney(amt)+' €!', {tag:'🔔 PROMI-BESUCH', style:'gold', ms:5000}); sfxWin(); }
    saveCurrentAccount(); reSheet();
  }