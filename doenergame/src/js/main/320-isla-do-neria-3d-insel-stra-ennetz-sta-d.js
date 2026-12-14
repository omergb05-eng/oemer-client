  // =====================================================================================
  // ============ ISLA DÖNERIA 3D – Insel, Straßennetz, Städte, Verkehr, Wetter, News ============
  // =====================================================================================
  const RM3={on:false, V:null, raf:0, built:false, mode:'orbit', cam:{tx:0, tz:0, yaw:0.35, pitch:0.95, dist:70}, sv:null, labels:[], lab:null, auto:true, wx:{c:0, rain:0, snow:0, fog:0, wet:0, flash:0}};
  const RM3_S=0.1;                                      // Kartenmaß → Welt (1 Welt-Einheit = 10 Karten-Einheiten)
  const rm3X=x=>(x-RE_W/2)*RM3_S, rm3Z=y=>(y-RE_H/2)*RM3_S, rm3MX=X=>X/RM3_S+RE_W/2, rm3MY=Z=>Z/RM3_S+RE_H/2;
  // Stadtviertel mit echtem Straßenraster (Ausrichtung folgt automatisch der Hauptstraße)
  const RM3_CITIES=[
    {k:'dt', n:'Jeyko', cx:432, cy:812, rad:120, poly:RE_CITY, blk:30, st:5.4, lot:11, hmin:0.45, hmax:2.2, peak:3.4, styles:[0,0,1,2,3,1], col:['#d9dee6','#c3ccd8','#e8e2d6','#9fb0c4','#f0f0ec','#b5c2b0','#e4d4c0','#cfd8e2'], park:0.1},
    {k:'sand', n:'Dubai', cx:228, cy:170, rad:64, blk:28, st:5.8, lot:12, hmin:0.7, hmax:2.6, peak:5.4, styles:[2,2,0,1], col:['#efe2c4','#e7d7b0','#d9e3ee','#f6f0e2','#c9dbe8','#bfd3e6'], park:0.07},
    {k:'port', n:'Tokio', cx:224, cy:866, rad:44, blk:20, st:4.6, lot:9, hmin:0.24, hmax:1.05, peak:1.5, styles:[1,3,3,1,0], col:['#ffffff','#e6e9ee','#d5dbe2','#ffd8e4','#f2e8dc','#e8eef8'], park:0.08, low:1},
    {k:'palm', n:'Monaco', cx:582, cy:652, rad:40, blk:20, st:4.6, lot:9, hmin:0.24, hmax:0.95, peak:1.25, styles:[1,3,1], col:['#fff3e0','#ffe6cc','#f2f2f2','#ffd9c2','#f6e7a8','#f7d6d0'], park:0.1, low:1},
    {k:'beach', n:'Miami', cx:640, cy:772, rad:40, blk:22, st:5, lot:10, hmin:0.35, hmax:1.5, peak:2.0, styles:[1,2,3], col:['#ffffff','#ffe9f2','#e3f6ff','#fff4c2','#c9f2e6','#ffd6e6'], park:0.05}
  ];
  const RM3_RB={F:9, J:8, I:8, H:7.5, C:7.5};           // Kreisverkehre (Radius in Karteneinheiten)
  // ---------- Höhenfeld ----------
  const RM3_G={};
  function rm3Field(){ if(RM3_G.ok) return RM3_G;
    const T3=window.T3, R=reRng(777), nz=T3.createNoise2D(R), nz2=T3.createNoise2D(R), nz3=T3.createNoise2D(R);
    const SC=2, GW=Math.ceil(RE_W/SC)+40, GH=Math.ceil(RE_H/SC)+40, OX=-40, OY=-40;
    const c=DP3.cvs(GW,GH), g=c.getContext('2d'); g.translate(-OX/SC, -OY/SC); g.scale(1/SC,1/SC); g.fillStyle='#fff';
    const poly=P=>{ g.beginPath(); P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])); g.closePath(); g.fill(); };
    poly(RE_COAST_N||RE_COAST); poly(RE_BARRIER); poly(RE_MADERA); RE_KEYS.forEach(k=>{ g.beginPath(); g.ellipse(k[0],k[1],k[2]*1.15,k[3]*1.35,0,0,7); g.fill(); });
    g.globalCompositeOperation='destination-out'; poly(RE_LAKE); g.globalCompositeOperation='source-over';
    const id=g.getImageData(0,0,GW,GH).data, M=new Uint8Array(GW*GH); for(let i=0;i<GW*GH;i++) M[i]=id[i*4+3]>127?1:0;
    const dist=inside=>{ const D=new Float32Array(GW*GH), INF=1e6; for(let i=0;i<GW*GH;i++) D[i]=(M[i]===(inside?1:0))?INF:0;
      const a=1, b=1.4142;
      for(let y=0;y<GH;y++) for(let x=0;x<GW;x++){ const i=y*GW+x; let v=D[i]; if(!v) continue; if(x>0) v=Math.min(v,D[i-1]+a); if(y>0){ v=Math.min(v,D[i-GW]+a); if(x>0) v=Math.min(v,D[i-GW-1]+b); if(x<GW-1) v=Math.min(v,D[i-GW+1]+b); } D[i]=v; }
      for(let y=GH-1;y>=0;y--) for(let x=GW-1;x>=0;x--){ const i=y*GW+x; let v=D[i]; if(!v) continue; if(x<GW-1) v=Math.min(v,D[i+1]+a); if(y<GH-1){ v=Math.min(v,D[i+GW]+a); if(x<GW-1) v=Math.min(v,D[i+GW+1]+b); if(x>0) v=Math.min(v,D[i+GW-1]+b); } D[i]=v; }
      return D; };
    const Din=dist(true), Dout=dist(false), SD=new Float32Array(GW*GH); for(let i=0;i<GW*GH;i++) SD[i]=(M[i]?Din[i]:-Dout[i])*SC;
    const sd=(x,y)=>{ const fx=(x-OX)/SC, fy=(y-OY)/SC, x0=Math.max(0,Math.min(GW-2,Math.floor(fx))), y0=Math.max(0,Math.min(GH-2,Math.floor(fy))), tx=Math.max(0,Math.min(1,fx-x0)), ty=Math.max(0,Math.min(1,fy-y0)), i=y0*GW+x0;
      return (SD[i]*(1-tx)+SD[i+1]*tx)*(1-ty)+(SD[i+GW]*(1-tx)+SD[i+GW+1]*tx)*ty; };
    const fbm=(x,y,o)=>{ let s=0,a=0.5,f=1,t=0; for(let i=0;i<o;i++){ s+=nz(x*f,y*f)*a; t+=a; a*=0.5; f*=2.03; } return s/t; };
    const sst=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
    const cliffK=(x,y)=>{ const v=sst(0.18,0.5,nz2(x*0.009,y*0.009)); const beachZ=(x>600&&y>560&&y<960)||(y>940)||(x<260&&y>820)||(Math.hypot(x-366,y-406)<120); return beachZ?0:v; };
    const h0=(x,y)=>{ const d=sd(x,y);
      if(d<0){ const lake=reInPoly(x,y,RE_LAKE); return Math.max(lake?-1.2:-4.5, d*0.035)-0.06; }
      let H=0.06+0.32*sst(0,16,d);
      const ck=cliffK(x,y); H+=ck*(1.8+1.6*nz3(x*0.02,y*0.02))*sst(0,5,d);
      H+=(fbm(x*0.0055,y*0.0055,4)*0.5+0.5)*2.4*sst(8,70,d);
      H+=8.5*Math.exp(-((x-520)**2+(y-205)**2)/(2*68*68))*(0.75+0.35*fbm(x*0.02,y*0.02,3));               // Blacky Hilly
      H+=3.2*Math.exp(-((x-170)**2+(y-330)**2)/(2*55*55))*(0.6+0.4*fbm(x*0.03,y*0.03,2));               // Westpass
      if(reInPoly(x,y,RE_DESERT)) H+=0.9*Math.abs(nz2(x*0.025+y*0.01,y*0.012))*sst(0,30,d);           // Dünen
      return H; };
    const CH=RM3_CITIES.map(C=>Math.max(0.42, Math.min(1.6, h0(C.cx,C.cy))));
    const h=(x,y)=>{ let H=h0(x,y); if(H<=0.06) return H;
      if(reInPoly(x,y,RE_CITY)) H=H*0.25+0.45;
      for(let i=0;i<RM3_CITIES.length;i++){ const C=RM3_CITIES[i]; if(C.poly) continue; const dd=Math.hypot(x-C.cx,y-C.cy); if(dd>C.rad*1.25) continue; const k=1-sst(C.rad*0.8,C.rad*1.25,dd); H=H+(Math.min(CH[i],Math.max(H,0.3))-H)*k*0.92; }
      return H; };
    Object.assign(RM3_G,{ok:true, sd, h, fbm, nz, nz2, nz3, sst, cliffK});
    return RM3_G; }
  // ---------- Wetter & Jahreszeiten (für alle gleich: aus der echten Uhrzeit berechnet) ----------
  const WX_T={clear:{i:'☀️',n:'Sonnig'}, cloudy:{i:'⛅',n:'Bewölkt'}, rain:{i:'🌧️',n:'Regen'}, storm:{i:'⛈️',n:'Gewitter'}, fog:{i:'🌫️',n:'Nebel'}, snow:{i:'🌨️',n:'Schnee'}, heat:{i:'🥵',n:'Hitzewelle'}};
  const WX_P={winter:{clear:3,cloudy:3,rain:1.2,fog:2,snow:3.2,storm:0.3}, spring:{clear:4,cloudy:3,rain:2.5,storm:0.8,fog:0.8}, summer:{clear:6,cloudy:1.5,rain:1,storm:1.3,heat:2.2}, autumn:{clear:2.5,cloudy:3,rain:3,storm:1.1,fog:1.8}};
  const WX_SE={winter:'Winter', spring:'Frühling', summer:'Sommer', autumn:'Herbst'};
  const WX_FLOOD=[{n:'Tokio Hafen', x:206, y:886, r:40},{n:'Everglow-Sumpf', x:240, y:556, r:62},{n:'Vertiy', x:150, y:724, r:30},{n:'Miami Beach', x:690, y:820, r:30}];
  function wxSeason(t){ const m=new Date(t||Date.now()).getMonth(); return m===11||m<=1?'winter':m<=4?'spring':m<=7?'summer':'autumn'; }
  function wxHash(n){ let h=(n|0)*374761393+668265263; h=Math.imul(h^(h>>>13),1274126177); h^=h>>>16; return (h>>>0)/4294967296; }
  function wxRaw(blk){ const se=wxSeason(blk*10800000), P=WX_P[se]; let tot=0; for(const k in P) tot+=P[k]; let r=wxHash(blk*13+7)*tot, w='clear'; for(const k in P){ r-=P[k]; if(r<=0){ w=k; break; } } return w; }
  function wxAt(t){ t=t||Date.now(); const blk=Math.floor(t/10800000); let w=wxHash(blk*7+3)<0.45?wxRaw(blk-1):wxRaw(blk); const se=wxSeason(t);
    const hr=new Date(t).getHours()+new Date(t).getMinutes()/60;
    let temp={winter:3, spring:14, summer:26, autumn:12}[se]+4*Math.sin((hr-9)/24*Math.PI*2)+(wxHash(blk*5+1)-0.5)*4+({rain:-3, storm:-4, heat:9, snow:-5, fog:-2, cloudy:-1}[w]||0);
    if(w==='snow' && temp>1.5) w='rain'; if(w==='rain' && temp<-0.5 && se==='winter') w='snow';
    let live=null; try{ live=(typeof ON!=='undefined' && ON && ON.live && ON.live.wx)||null; }catch(e){}
    if(live && live.until>t && WX_T[live.w]){ w=live.w; if(w==='snow') temp=Math.min(temp,-1); if(w==='heat') temp=Math.max(temp,34); }
    const wet=(x)=>x==='rain'||x==='storm';
    let flood=null; const pw=wxHash((blk-1)*7+3)<0.45?wxRaw(blk-2):wxRaw(blk-1);
    if(live && live.until>t && live.flood) flood=[WX_FLOOD[0], WX_FLOOD[1]]; else if(wet(w) && wet(pw) && wxHash(blk*11+5)<0.3 && se!=='summer'){ flood=[WX_FLOOD[Math.floor(wxHash(blk*3+9)*2)], wxHash(blk*17)<0.5?WX_FLOOD[2+Math.floor(wxHash(blk*19)*2)]:null].filter(Boolean); }
    return {w, se, temp:Math.round(temp), flood, blk, until:(blk+1)*10800000, live:!!(live && live.until>t)}; }
  const wxNow=()=>wxAt(Date.now());
  // ---------- Straßen: Wegsuche übers Gelände (A*) → glatte Kurven ----------
  function rm3Grid(F){ if(RM3_G.grid) return RM3_G.grid; const C=5, GW=Math.ceil(RE_W/C)+1, GH=Math.ceil(RE_H/C)+1, N=GW*GH, land=new Uint8Array(N), hh=new Float32Array(N), sdv=new Float32Array(N);
    for(let j=0;j<GH;j++) for(let i=0;i<GW;i++){ const x=i*C, y=j*C, k=j*GW+i, d=F.sd(x,y); sdv[k]=d; hh[k]=F.h(x,y); land[k]=(d>3 && !reInPoly(x,y,RE_LAKE))?1:0; }
    return (RM3_G.grid={C,GW,GH,land,hh,sdv}); }
  function rm3Astar(F, A, B){ const G=rm3Grid(F), C=G.C, GW=G.GW, GH=G.GH, N=GW*GH;
    const cl=(v,m)=>Math.max(0,Math.min(m-1,v)); const s=cl(Math.round(A[1]/C),GH)*GW+cl(Math.round(A[0]/C),GW), t=cl(Math.round(B[1]/C),GH)*GW+cl(Math.round(B[0]/C),GW);
    const gS=new Float32Array(N).fill(1e30), came=new Int32Array(N).fill(-1), closed=new Uint8Array(N); const heap=[], hf=[];
    const push=(k,f)=>{ heap.push(k); hf.push(f); let i=heap.length-1; while(i>0){ const p=(i-1)>>1; if(hf[p]<=hf[i]) break; [heap[p],heap[i]]=[heap[i],heap[p]]; [hf[p],hf[i]]=[hf[i],hf[p]]; i=p; } };
    const pop=()=>{ const top=heap[0]; const lk=heap.pop(), lf=hf.pop(); if(heap.length){ heap[0]=lk; hf[0]=lf; let i=0; for(;;){ const l=i*2+1, r=l+1; let m=i; if(l<heap.length && hf[l]<hf[m]) m=l; if(r<heap.length && hf[r]<hf[m]) m=r; if(m===i) break; [heap[m],heap[i]]=[heap[i],heap[m]]; [hf[m],hf[i]]=[hf[i],hf[m]]; i=m; } } return top; };
    const tx=t%GW, ty=(t/GW)|0; const H=k=>Math.hypot((k%GW)-tx, ((k/GW)|0)-ty)*C;
    gS[s]=0; push(s, H(s)); let it=0;
    while(heap.length && it++<200000){ const k=pop(); if(closed[k]) continue; closed[k]=1; if(k===t) break; const kx=k%GW, ky=(k/GW)|0;
      for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ if(!dx&&!dy) continue; const nx=kx+dx, ny=ky+dy; if(nx<0||ny<0||nx>=GW||ny>=GH) continue; const n=ny*GW+nx; if(closed[n]) continue;
        if(!G.land[n] && n!==t && Math.hypot(nx*C-A[0],ny*C-A[1])>12 && Math.hypot(nx*C-B[0],ny*C-B[1])>12) continue;
        const d=(dx&&dy)?C*1.4142:C, dh=Math.abs(G.hh[n]-G.hh[k]), sl=dh/(d*RM3_S); let c=d*(1+6*sl*sl+0.9*sl); if(G.sdv[n]<10) c+=d*0.4; if(!G.land[n]) c+=d*3;
        const ng=gS[k]+c; if(ng<gS[n]){ gS[n]=ng; came[n]=k; push(n, ng+H(n)); } } }
    const path=[]; let k=t; let guard=0; while(k>=0 && guard++<N){ path.push([(k%GW)*C, ((k/GW)|0)*C]); if(k===s) break; k=came[k]; }
    path.reverse(); if(!path.length || came[t]<0) return null; path[0]=[A[0],A[1]]; path[path.length-1]=[B[0],B[1]]; return path; }
  function rm3Smooth(F, pts){ const THREE=DP3.THREE;
    const ok=(a,b)=>{ const L=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(2,Math.ceil(L/3)), ha=F.h(a[0],a[1]), hb=F.h(b[0],b[1]);
      for(let i=1;i<n;i++){ const t=i/n, x=a[0]+(b[0]-a[0])*t, y=a[1]+(b[1]-a[1])*t; if(F.sd(x,y)<2.6 || reInPoly(x,y,RE_LAKE)) return false; if(Math.abs(F.h(x,y)-(ha+(hb-ha)*t))>0.42) return false; }
      return Math.abs(hb-ha)/(L*RM3_S+1e-6)<0.85; };
    const S=[pts[0]]; let i=0; while(i<pts.length-1){ let j=Math.min(pts.length-1, i+28); while(j>i+1 && !ok(pts[i],pts[j])) j--; S.push(pts[j]); i=j; }
    if(S.length<3){ const a=S[0], b=S[S.length-1]; S.splice(1,0,[(a[0]*2+b[0])/3,(a[1]*2+b[1])/3],[(a[0]+b[0]*2)/3,(a[1]+b[1]*2)/3]); }
    const cv=new THREE.CatmullRomCurve3(S.map(p=>new THREE.Vector3(p[0],0,p[1])), false, 'centripetal'); const L=cv.getLength(), n=Math.max(4,Math.ceil(L/3));
    return cv.getSpacedPoints(n).map(v=>[v.x, v.z]); }
  function rm3Roads(F){ if(RM3_G.roads) return RM3_G.roads; const roads=[];
    const nh=k=>Math.max(F.h(RE_NODES[k][0],RE_NODES[k][1]), 0.12);
    RE_EDGES.forEach(([a,b,w,br])=>{ const A=RE_NODES[a], B=RE_NODES[b]; let P=null;
      if(!br){ try{ const raw=rm3Astar(F, A, B); if(raw && raw.length>2) P=rm3Smooth(F, raw); }catch(e){ console.warn('road', a, b, e); } }
      if(!P){ const L=Math.hypot(B[0]-A[0],B[1]-A[1]), n=Math.max(6, Math.ceil(L/3)); P=[]; for(let i=0;i<=n;i++){ const t=i/n; P.push([A[0]+(B[0]-A[0])*t, A[1]+(B[1]-A[1])*t]); } }
      // Kreisverkehr: Straße endet am Ring
      const trim=(k, fromStart)=>{ const R=RM3_RB[k]; if(!R) return; const N0=RE_NODES[k]; const Q=fromStart?P:P.slice().reverse(); let i=0; while(i<Q.length-1 && Math.hypot(Q[i][0]-N0[0],Q[i][1]-N0[1])<R+1.8) i++; const q=Q[i], dx=q[0]-N0[0], dy=q[1]-N0[1], l=Math.hypot(dx,dy)||1; const out=[[N0[0]+dx/l*(R+1.2), N0[1]+dy/l*(R+1.2)]].concat(Q.slice(i)); if(fromStart) P=out; else P=out.reverse(); };
      trim(a, true); trim(b, false);
      const hs=P.map(p=>F.h(p[0],p[1])); const sm=hs.map((_,i)=>{ let s=0,c=0; for(let k=-5;k<=5;k++){ const j=Math.max(0,Math.min(hs.length-1,i+k)); s+=hs[j]; c++; } return s/c; });
      let hr=sm.map((v,i)=>{ const wet=F.sd(P[i][0],P[i][1])<2; return br?Math.max(v,0.55)+(wet?0.15:0):Math.max(v,0.12); });
      const ha=nh(a), hb=nh(b), n=hr.length; for(let i=0;i<Math.min(6,n);i++){ const k=1-i/6; hr[i]=hr[i]+(ha-hr[i])*k; hr[n-1-i]=hr[n-1-i]+(hb-hr[n-1-i])*k; }
      roads.push({a,b,w:w===2?9:6.5,lanes:w===2?4:2,br:!!br,P,hr}); });
    return (RM3_G.roads=roads); }
  function rm3SegHash(roads){ const C=16, map=new Map(); roads.forEach((r,ri)=>{ for(let i=0;i<r.P.length-1;i++){ const p=r.P[i], q=r.P[i+1]; const x0=Math.floor((Math.min(p[0],q[0])-12)/C), x1=Math.floor((Math.max(p[0],q[0])+12)/C), y0=Math.floor((Math.min(p[1],q[1])-12)/C), y1=Math.floor((Math.max(p[1],q[1])+12)/C);
      for(let x=x0;x<=x1;x++) for(let y=y0;y<=y1;y++){ const k=x+','+y; if(!map.has(k)) map.set(k,[]); map.get(k).push([ri,i]); } } });
    return (x,y)=>{ const L=map.get(Math.floor(x/C)+','+Math.floor(y/C)); if(!L) return null; let best=null, bd=1e9; for(const [ri,i] of L){ const r=roads[ri], p=r.P[i], q=r.P[i+1], dx=q[0]-p[0], dy=q[1]-p[1], l2=dx*dx+dy*dy||1; let t=((x-p[0])*dx+(y-p[1])*dy)/l2; t=Math.max(0,Math.min(1,t)); const ex=p[0]+dx*t-x, ey=p[1]+dy*t-y, d=Math.hypot(ex,ey); if(d<bd){ bd=d; best={d, h:r.hr?r.hr[i]*(1-t)+r.hr[i+1]*t:0, r, i, t}; } } return best; }; }
  // Fahrstrecke über die echten Straßen (für die Autofahrt in 3D)
  function rm3RoutePts(path, start, target){ const F=rm3Field(), roads=rm3Roads(F); const pts=[start.slice()];
    const add=p=>{ const l=pts[pts.length-1]; if(Math.hypot(p[0]-l[0],p[1]-l[1])>0.4) pts.push([p[0],p[1]]); };
    for(let i=0;i<path.length-1;i++){ const u=path[i], v=path[i+1]; let r=roads.find(x=>x.a===u&&x.b===v), P=null; if(r) P=r.P; else { r=roads.find(x=>x.a===v&&x.b===u); if(r) P=r.P.slice().reverse(); }
      if(!P){ add(RE_NODES[v]); continue; }
      const R=RM3_RB[u]; if(R && i>0){ const N0=RE_NODES[u], l=pts[pts.length-1]; let a1=Math.atan2(l[1]-N0[1], l[0]-N0[0]); const a2=Math.atan2(P[0][1]-N0[1], P[0][0]-N0[0]); let da=a1-a2; while(da<0) da+=Math.PI*2; const n=Math.max(2,Math.ceil(da/0.3)); for(let k=1;k<n;k++){ const a=a1-da*k/n; add([N0[0]+Math.cos(a)*(R+0.2), N0[1]+Math.sin(a)*(R+0.2)]); } }
      P.forEach(add); }
    if(target) add(target); if(pts.length<2) pts.push((target||start).slice());
    let len=0; for(let i=1;i<pts.length;i++) len+=Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]); return {pts, len}; }
  // ---------- Stadtviertel: Straßenraster, Blöcke, Grundstücke ----------
  function rm3Cities(F, roads){ if(RM3_G.cities) return RM3_G.cities; const near=rm3SegHash(roads), out={streets:[], cross:[], lots:[], parks:[], plazas:[], C:[]};
    const keep=[].concat(RE_PROPS.map(p=>[p.x,p.y,(p.k==='pent'||p.op)?6:4.5]), RE_POIS.map(p=>[p.x,p.y,6.5]), RE_FAMOUS.map(p=>[p.x,p.y,8]), RE_ACTS.map(p=>[p.x,p.y,4]));
    RM3_CITIES.forEach((C,ci)=>{ const R=reRng(9001+ci*97);
      const inside=(x,y)=>{ const d=Math.hypot(x-C.cx,y-C.cy); if(C.poly){ if(!reInPoly(x,y,C.poly)) return false; } else if(d>C.rad) return false; return F.sd(x,y)>5.5 && !reInPoly(x,y,RE_LAKE); };
      let sx=0, sy=0; roads.forEach(r=>{ for(let i=0;i<r.P.length-1;i++){ const p=r.P[i], q=r.P[i+1]; if(Math.hypot(p[0]-C.cx,p[1]-C.cy)>C.rad) continue; const a=Math.atan2(q[1]-p[1], q[0]-p[0])*4, l=Math.hypot(q[0]-p[0],q[1]-p[1])*(r.lanes===4?2:1); sx+=Math.cos(a)*l; sy+=Math.sin(a)*l; } });
      const ang=(sx||sy)?Math.atan2(sy,sx)/4:0, ca=Math.cos(ang), sa=Math.sin(ang);
      const toW=(u,v)=>[C.cx+u*ca-v*sa, C.cy+u*sa+v*ca], toL=(x,y)=>{ const dx=x-C.cx, dy=y-C.cy; return [dx*ca+dy*sa, -dx*sa+dy*ca]; };
      const B=C.blk, RR=C.rad*1.25, hw=C.st/2;
      let best=null; for(let a=0;a<6;a++) for(let b=0;b<6;b++){ const ou=a*B/6, ov=b*B/6; let sc=0; keep.forEach(k=>{ const L=toL(k[0],k[1]); if(Math.abs(L[0])>RR||Math.abs(L[1])>RR) return; const du=Math.abs((((L[0]-ou)%B)+B*1.5)%B-B/2), dv=Math.abs((((L[1]-ov)%B)+B*1.5)%B-B/2); sc+=Math.min(Math.min(du,dv), 9); }); if(!best||sc>best.sc) best={sc,ou,ov}; }
      const ou=best.ou, ov=best.ov; const us=[], vs=[]; for(let u=ou-Math.ceil(RR/B)*B; u<=RR; u+=B) us.push(u); for(let v=ov-Math.ceil(RR/B)*B; v<=RR; v+=B) vs.push(v);
      const okSt=(x,y,dirA)=>{ if(!inside(x,y)) return false; for(const k of keep){ if(Math.hypot(k[0]-x,k[1]-y)<hw+(k[2]||4)) return false; } const rn=near(x,y); if(rn && rn.d<rn.r.w/2+hw+1.5){ const p=rn.r.P[rn.i], q=rn.r.P[rn.i+1]; const ra=Math.atan2(q[1]-p[1],q[0]-p[0]); let d=Math.abs(((ra-dirA)%Math.PI+Math.PI*1.5)%Math.PI-Math.PI/2); if(d>1.13) return false; } return true; };
      const lineRuns=(fixed, isU)=>{ const runs=[]; let cur=null; const dirA=isU?ang+Math.PI/2:ang; for(let t=-RR; t<=RR+0.01; t+=2){ const W=isU?toW(fixed,t):toW(t,fixed); if(okSt(W[0],W[1],dirA)){ if(!cur) cur=[t,t]; else cur[1]=t; } else if(cur){ runs.push(cur); cur=null; } } if(cur) runs.push(cur); return runs.filter(r=>r[1]-r[0]>=B*0.7); };
      const has={}; // gibt es an Raster-Linie eine Straße bei t?
      us.forEach((u,iu)=>{ lineRuns(u,true).forEach(r=>{ out.streets.push({P:[toW(u,r[0]),toW(u,r[1])], w:C.st, city:ci}); (has['u'+iu]=has['u'+iu]||[]).push(r); }); });
      vs.forEach((v,iv)=>{ lineRuns(v,false).forEach(r=>{ out.streets.push({P:[toW(r[0],v),toW(r[1],v)], w:C.st, city:ci}); (has['v'+iv]=has['v'+iv]||[]).push(r); }); });
      const on=(key,t)=>(has[key]||[]).some(r=>t>=r[0]-0.5&&t<=r[1]+0.5);
      us.forEach((u,iu)=>vs.forEach((v,iv)=>{ if(on('u'+iu,v) && on('v'+iv,u)){ const W=toW(u,v); out.cross.push({x:W[0], y:W[1], yaw:-ang, w:C.st, city:ci}); } }));
      // Blöcke
      let plazaDone=!(C.k==='dt');
      for(let iu=0;iu<us.length-1;iu++) for(let iv=0;iv<vs.length-1;iv++){ const u0=us[iu]+hw+1.7, u1=us[iu+1]-hw-1.7, v0=vs[iv]+hw+1.7, v1=vs[iv+1]-hw-1.7; if(u1-u0<4||v1-v0<4) continue;
        const cU=(u0+u1)/2, cV=(v0+v1)/2, cw=toW(cU,cV); const corners=[toW(u0,v0),toW(u1,v0),toW(u0,v1),toW(u1,v1)]; const nIn=corners.filter(p=>inside(p[0],p[1])).length; if(nIn<2 || !inside(cw[0],cw[1])) continue;
        const dC=Math.hypot(cw[0]-C.cx, cw[1]-C.cy), t=Math.max(0,1-dC/C.rad);
        if(!plazaDone && dC<C.rad*0.45 && Math.hypot(cw[0]-RE_NODES.F[0], cw[1]-RE_NODES.F[1])<46 && keep.every(k=>Math.hypot(k[0]-cw[0],k[1]-cw[1])>12)){ plazaDone=true; out.plazas.push({x:cw[0], y:cw[1], w:u1-u0, d:v1-v0, yaw:-ang, city:ci, hall:1}); continue; }
        if(R()<C.park && nIn===4){ out.parks.push({x:cw[0], y:cw[1], w:u1-u0, d:v1-v0, yaw:-ang, city:ci}); continue; }
        const W=u1-u0, D=v1-v0, nu=Math.max(1,Math.round(W/C.lot)), nv=Math.max(1,Math.round(D/C.lot)), lw=W/nu, ld=D/nv;
        for(let a=0;a<nu;a++) for(let b=0;b<nv;b++){ if(nu>2 && nv>2 && a>0 && a<nu-1 && b>0 && b<nv-1) continue;
          const lu=u0+lw*(a+0.5), lv=v0+ld*(b+0.5), P=toW(lu,lv); if(!inside(P[0],P[1])) continue;
          const rn=near(P[0],P[1]); if(rn && rn.d<rn.r.w/2+Math.max(lw,ld)*0.55+1) continue;
          if(keep.some(k=>Math.hypot(k[0]-P[0],k[1]-P[1])<Math.max(lw,ld)*0.5+5)) continue;
          const tt=Math.max(0,1-Math.hypot(P[0]-C.cx,P[1]-C.cy)/C.rad); let h=C.hmin+(C.hmax-C.hmin)*Math.pow(tt,1.35)*(0.5+0.5*R()); if(tt>0.62 && R()<0.2) h+=C.peak*(0.5+0.5*R());
          const st=C.styles[Math.floor(R()*C.styles.length)];
          out.lots.push({x:P[0], y:P[1], w:lw*0.84, d:ld*0.84, h, yaw:-ang, st:(h>1.6 && st===3)?0:st, c:C.col[Math.floor(R()*C.col.length)], city:ci, low:!!(C.low && h<0.55)}); } }
      out.C.push({ang, ca, sa}); });
    return (RM3_G.cities=out); }
  // ---------- Szene bauen ----------
  function rm3Tex(kind){ const THREE=DP3.THREE; const c=DP3.cvs(kind==='street'?128:64,256), g=c.getContext('2d'), W=c.width; const n=DP3.vnoise(16,kind.length*7+3);
    const asphalt=(x0,x1)=>{ g.fillStyle='#3a3c40'; g.fillRect(x0,0,x1-x0,256); const im=g.getImageData(x0,0,x1-x0,256); for(let i=0;i<(x1-x0)*256;i++){ const v=0.84+0.32*DP3.fbm(n,(i%(x1-x0))/8,Math.floor(i/(x1-x0))/8,3); im.data[i*4]*=v; im.data[i*4+1]*=v; im.data[i*4+2]*=v; } g.putImageData(im,x0,0); };
    if(kind==='road2'){ asphalt(0,W); g.fillStyle='#ece6cc'; g.fillRect(2,0,3,256); g.fillRect(W-5,0,3,256); g.fillStyle='#f2c64a'; for(let y=0;y<256;y+=64) g.fillRect(30,y,4,36); }
    else if(kind==='road4'){ asphalt(0,W); g.fillStyle='#ece6cc'; g.fillRect(2,0,2,256); g.fillRect(W-4,0,2,256); for(let y=0;y<256;y+=64){ g.fillRect(15,y,2,34); g.fillRect(W-17,y,2,34); } g.fillStyle='#f2c64a'; g.fillRect(29,0,2,256); g.fillRect(33,0,2,256); }
    else if(kind==='street'){ const sw=Math.round(W*0.2); g.fillStyle='#bfbcb4'; g.fillRect(0,0,W,256); g.strokeStyle='#a9a69e'; g.lineWidth=1; for(let y=0;y<256;y+=16){ g.beginPath(); g.moveTo(0,y); g.lineTo(sw,y); g.moveTo(W-sw,y); g.lineTo(W,y); g.stroke(); }
      asphalt(sw,W-sw); g.fillStyle='#8c8a84'; g.fillRect(sw-3,0,3,256); g.fillRect(W-sw,0,3,256); g.fillStyle='#e8e4d8'; g.fillRect(sw+3,0,2,256); g.fillRect(W-sw-5,0,2,256); g.fillStyle='#f2f0e6'; for(let y=0;y<256;y+=64) g.fillRect(W/2-1,y,3,30); }
    else if(kind==='plate'){ asphalt(0,W); }
    else if(kind==='zebra'){ g.clearRect(0,0,W,256); g.fillStyle='#f4f2ea'; for(let y=6;y<256;y+=36) g.fillRect(0,y,W,20); }
    const t=DP3.ctex(c,true); t.wrapS=THREE.ClampToEdgeWrapping; return t; }
  function rm3Build(){ const THREE=DP3.THREE, T3=DP3.T3, V=RM3.V, sc=V.scene, F=rm3Field(), roads=rm3Roads(F), near=rm3SegHash(roads), CT=rm3Cities(F, roads);
    const streetNear=rm3SegHash(CT.streets.map(s=>({P:s.P, w:s.w+3.2})));
    const night=typeof reNightAmt==='function'?reNightAmt():0; const W0=wxNow(); RM3.season=W0.se;
    RM3.u={night:{value:night}, snow:{value:W0.se==='winter'?0.55:0}, wet:{value:0}};
    // Terrain
    const STEP=3.2, x0=-80, y0=-80, NX=Math.ceil((RE_W+160)/STEP), NY=Math.ceil((RE_H+160)/STEP);
    const pos=new Float32Array((NX+1)*(NY+1)*3), col=new Float32Array((NX+1)*(NY+1)*3), H=new Float32Array((NX+1)*(NY+1));
    const SE=W0.se; const cSand=new THREE.Color('#e9d6a6'), cWet=new THREE.Color('#c9b48a'), cGrass=new THREE.Color(SE==='autumn'?'#7a9a42':SE==='winter'?'#7f9468':'#5f9e3e'), cGrass2=new THREE.Color(SE==='autumn'?'#9aa64a':SE==='spring'?'#86c454':'#7fb24a'), cForest=new THREE.Color(SE==='autumn'?'#6f6a2c':'#3f7a33'), cRock=new THREE.Color('#8a857c'), cDesert=new THREE.Color('#e3c58a'), cCity=new THREE.Color('#a3a39c'), cSea=new THREE.Color('#c8b98f'), cDeep=new THREE.Color('#2a4f66'), cSwamp=new THREE.Color('#4b6b38'), cSnow=new THREE.Color('#e8eef2'), cFoam=new THREE.Color('#ffffff'), tmp=new THREE.Color();
    const SDv=new Float32Array((NX+1)*(NY+1)), RDv=new Float32Array((NX+1)*(NY+1));
    for(let j=0;j<=NY;j++) for(let i=0;i<=NX;i++){ const x=x0+i*STEP, y=y0+j*STEP, k=j*(NX+1)+i; let h=F.h(x,y); const d=F.sd(x,y); SDv[k]=d; RDv[k]=1e9;
      const rn=near(x,y); if(rn){ RDv[k]=rn.d-rn.r.w/2; if(d>-1){ const w=(rn.r.w/2+4), f=1-F.sst(w*0.55,w,rn.d); if(f>0) h=h+(rn.h-0.03-h)*f; } }
      H[k]=h; pos[k*3]=rm3X(x); pos[k*3+1]=h; pos[k*3+2]=rm3Z(y); }
    const inCity=(x,y)=>reInPoly(x,y,RE_CITY) || RM3_CITIES.some(C=>!C.poly && Math.hypot(x-C.cx,y-C.cy)<C.rad*0.95);
    for(let j=0;j<=NY;j++) for(let i=0;i<=NX;i++){ const x=x0+i*STEP, y=y0+j*STEP, k=j*(NX+1)+i, h=H[k], d=SDv[k];
      const hx=H[j*(NX+1)+Math.min(NX,i+1)]-H[j*(NX+1)+Math.max(0,i-1)], hy=H[Math.min(NY,j+1)*(NX+1)+i]-H[Math.max(0,j-1)*(NX+1)+i], slope=Math.hypot(hx,hy)/(2*STEP*RM3_S);
      const v=F.fbm(x*0.03,y*0.03,3);
      if(d<0){ tmp.copy(cSea).lerp(cDeep, Math.min(1,-d/45)); if(d>-3.5) tmp.lerp(cFoam, 0.75*(1+d/3.5)); }
      else if(d<6 && F.cliffK(x,y)<0.3){ tmp.copy(cWet).lerp(cSand, F.sst(0,4,d)); }
      else if(reInPoly(x,y,RE_DESERT) && !inCity(x,y)){ tmp.copy(cDesert).lerp(cSand, 0.3+0.3*v); }
      else if(inCity(x,y)){ tmp.copy(cCity).lerp(cGrass, 0.1+0.08*v); }
      else { tmp.copy(cGrass).lerp(cGrass2, 0.5+0.5*v); const forest=F.sst(0.05,0.35,F.nz3(x*0.012,y*0.012)); tmp.lerp(cForest, forest*0.7); if(Math.hypot(x-240,y-556)<85) tmp.lerp(cSwamp,0.55); if(d<14) tmp.lerp(cSand, (1-F.sst(6,14,d))*(1-F.cliffK(x,y))); }
      if(slope>0.9) tmp.lerp(cRock, F.sst(0.9,1.6,slope)); if(h>7.2) tmp.lerp(cSnow, F.sst(7.2,8.4,h));
      col[k*3]=tmp.r; col[k*3+1]=tmp.g; col[k*3+2]=tmp.b; }
    const idx=[]; for(let j=0;j<NY;j++) for(let i=0;i<NX;i++){ const a=j*(NX+1)+i, b=a+1, c=a+NX+1, d=c+1; idx.push(a,c,b, b,c,d); }
    const tg=new THREE.BufferGeometry(); tg.setAttribute('position',new THREE.BufferAttribute(pos,3)); tg.setAttribute('color',new THREE.BufferAttribute(col,3)); tg.setIndex(idx); tg.computeVertexNormals();
    const uv=new Float32Array((NX+1)*(NY+1)*2); for(let k=0;k<(NX+1)*(NY+1);k++){ uv[k*2]=pos[k*3]*0.6; uv[k*2+1]=pos[k*3+2]*0.6; } tg.setAttribute('uv',new THREE.BufferAttribute(uv,2));
    const snowify=(m, key)=>{ m.onBeforeCompile=sh=>{ sh.uniforms.uSnow=RM3.u.snow; sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vNy;').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n vNy=normalize(mat3(modelMatrix)*objectNormal).y;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vNy; uniform float uSnow;').replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb, vec3(0.93,0.95,0.98), uSnow*smoothstep(0.55,0.9,vNy));'); }; m.customProgramCacheKey=()=>'snow_'+key; return m; };
    const tm=snowify(new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.92, metalness:0, normalMap:DP3.trep(DP3.tex('bumpy',256),1), normalScale:new THREE.Vector2(0.9,0.9)}), 'terr');
    const terr=new THREE.Mesh(tg, tm); terr.receiveShadow=true; terr.castShadow=true; terr.userData.own=1; terr.name='terrain'; sc.add(terr); RM3.terr=terr; RM3.H=(x,y)=>F.h(x,y);
    RM3.hAt=(x,y)=>{ const fi=(x-x0)/STEP, fj=(y-y0)/STEP, i=Math.max(0,Math.min(NX-1,Math.floor(fi))), j=Math.max(0,Math.min(NY-1,Math.floor(fj))), tx=fi-i, ty=fj-j, a=H[j*(NX+1)+i], b=H[j*(NX+1)+i+1], c=H[(j+1)*(NX+1)+i], d=H[(j+1)*(NX+1)+i+1]; return (a*(1-tx)+b*tx)*(1-ty)+(c*(1-tx)+d*tx)*ty; };
    // Wasser
    const wm=new THREE.MeshPhysicalMaterial({color:'#1aa6d6', roughness:0.06, metalness:0, transparent:true, opacity:0.66, normalMap:DP3.trep(DP3.tex('water',256),60), normalScale:new THREE.Vector2(0.35,0.35), clearcoat:1, clearcoatRoughness:0.05, envMapIntensity:1.2});
    const water=new THREE.Mesh(new THREE.PlaneGeometry(420,420).rotateX(-Math.PI/2), wm); water.position.y=0.0; water.renderOrder=2; water.userData.own=1; sc.add(water); RM3.water=wm;
    // ---- Straßen: Hauptstraßen (2/4 Spuren), Brücken, Kreuzungen, Kreisverkehre, Stadtstraßen mit Gehweg ----
    const ribbon=(list, wOf, hOf, uvK)=>{ const rp=[], ru=[], rn=[], ri=[]; let vb=0;
      list.forEach(r=>{ let L=0; const P=r.P, n=P.length; for(let i=0;i<n;i++){ const p=P[i], a=P[Math.max(0,i-1)], b=P[Math.min(n-1,i+1)], dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy)||1, nx=-dy/l, ny=dx/l, hw=wOf(r)/2; if(i>0) L+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]);
          const y=hOf(r,i,p); rp.push(rm3X(p[0]+nx*hw),y,rm3Z(p[1]+ny*hw), rm3X(p[0]-nx*hw),y,rm3Z(p[1]-ny*hw)); ru.push(0,L/uvK, 1,L/uvK); rn.push(0,1,0,0,1,0); if(i>0){ const k=vb+i*2; ri.push(k-2,k,k-1, k-1,k,k+1); } } vb+=n*2; });
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(rp,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(ru,2)); g.setAttribute('normal',new THREE.Float32BufferAttribute(rn,3)); g.setIndex(ri); return g; };
    const roadMat=(tex,po)=>{ const m=new THREE.MeshStandardMaterial({map:tex, roughness:0.8, metalness:0, polygonOffset:true, polygonOffsetFactor:po, polygonOffsetUnits:po}); RM3.roadMats=(RM3.roadMats||[]); RM3.roadMats.push(m); return m; };
    const addMesh=(g,m,ro)=>{ const o=new THREE.Mesh(g,m); o.receiveShadow=true; o.userData.own=1; if(ro) o.renderOrder=ro; sc.add(o); return o; };
    const pillars=[], rails=[];
    roads.forEach(r=>{ if(!r.br) return; r.P.forEach((p,i)=>{ if(i%3===0 && F.sd(p[0],p[1])<0) pillars.push([p[0],p[1],r.hr[i]]); }); });
    addMesh(ribbon(roads.filter(r=>r.lanes===2), r=>r.w, (r,i)=>r.hr[i]+0.035, 26), roadMat(rm3Tex('road2'),-2));
    addMesh(ribbon(roads.filter(r=>r.lanes===4), r=>r.w, (r,i)=>r.hr[i]+0.036, 26), roadMat(rm3Tex('road4'),-2));
    const stH=(x,y)=>{ const rn=near(x,y); return Math.max(F.h(x,y), rn && rn.d<rn.r.w/2+1?rn.h:-9)+0.045; };
    const streets=CT.streets.map(s=>{ const a=s.P[0], b=s.P[1], L=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(2,Math.ceil(L/4)), P=[]; for(let i=0;i<=n;i++) P.push([a[0]+(b[0]-a[0])*i/n, a[1]+(b[1]-a[1])*i/n]); return {P, w:s.w+3.2, city:s.city, st:s.w}; });
    if(streets.length) addMesh(ribbon(streets, r=>r.w, (r,i,p)=>stH(p[0],p[1]), 30), roadMat(rm3Tex('street'),-3));
    // Kreuzungs-Platten & Zebrastreifen
    const plateM=roadMat(rm3Tex('plate'),-5), zebM=new THREE.MeshStandardMaterial({map:rm3Tex('zebra'), transparent:true, alphaTest:0.4, roughness:0.7, polygonOffset:true, polygonOffsetFactor:-7, polygonOffsetUnits:-7});
    const plates=[], zebras=[];
    CT.cross.forEach(c=>{ const y=stH(c.x,c.y)+0.003; plates.push({x:c.x,y:c.y,g:y,w:c.w*RM3_S,d:(c.w+3.2)*RM3_S,yaw:c.yaw}); plates.push({x:c.x,y:c.y,g:y,w:(c.w+3.2)*RM3_S,d:c.w*RM3_S,yaw:c.yaw});
      const ca=Math.cos(-c.yaw), sa=Math.sin(-c.yaw), o=c.w/2+1.4; [[o,0,0],[-o,0,0],[0,o,1],[0,-o,1]].forEach(([du,dv,rot])=>{ zebras.push({x:c.x+du*ca-dv*sa, y:c.y+du*sa+dv*ca, g:y+0.002, w:2.2*RM3_S, d:c.w*0.92*RM3_S, yaw:c.yaw+(rot?Math.PI/2:0)}); }); });
    const flat=(list, mat, ro)=>{ if(!list.length) return; const g=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2); const im=new THREE.InstancedMesh(g, mat, list.length), M=new THREE.Matrix4(), Q=new THREE.Quaternion(), Y=new THREE.Vector3(0,1,0);
      list.forEach((b,i)=>{ Q.setFromAxisAngle(Y,b.yaw||0); M.compose(new THREE.Vector3(rm3X(b.x),b.g,rm3Z(b.y)), Q, new THREE.Vector3(b.w,1,b.d)); im.setMatrixAt(i,M); }); im.receiveShadow=true; im.userData.own=1; im.renderOrder=ro||0; sc.add(im); return im; };
    flat(plates, plateM, 1); flat(zebras, zebM, 2);
    // Knoten: Kreuzungsscheiben, Kreisverkehre mit Insel
    const discs=[];
    Object.keys(RE_NODES).forEach(k=>{ const N0=RE_NODES[k], deg=roads.filter(r=>r.a===k||r.b===k); if(!deg.length) return; const hN=Math.max(F.h(N0[0],N0[1]),0.12)+0.04; const R=RM3_RB[k];
      if(R){ const ring=new THREE.Mesh(new THREE.RingGeometry((R-3.3)*RM3_S,(R+3.3)*RM3_S,48).rotateX(-Math.PI/2), roadMat(rm3Tex('plate'),-4)); ring.position.set(rm3X(N0[0]),hN+0.002,rm3Z(N0[1])); ring.receiveShadow=true; ring.userData.own=1; sc.add(ring);
        const isl=new THREE.Mesh(new THREE.CylinderGeometry((R-3.3)*RM3_S,(R-3.1)*RM3_S,0.04,40), new THREE.MeshStandardMaterial({color:'#5f9e3e', roughness:0.9})); isl.position.set(rm3X(N0[0]),hN+0.02,rm3Z(N0[1])); isl.receiveShadow=true; sc.add(isl);
        const curb=new THREE.Mesh(new THREE.TorusGeometry((R-3.25)*RM3_S,0.012,6,48), new THREE.MeshStandardMaterial({color:'#e8e4da', roughness:0.6})); curb.rotation.x=Math.PI/2; curb.position.set(rm3X(N0[0]),hN+0.03,rm3Z(N0[1])); sc.add(curb);
        RM3.rb=RM3.rb||{}; RM3.rb[k]={x:N0[0], y:N0[1], h:hN+0.04, R}; }
      else discs.push({x:N0[0], y:N0[1], g:hN+0.004, w:(Math.max(...deg.map(r=>r.w))+3)*RM3_S, d:(Math.max(...deg.map(r=>r.w))+3)*RM3_S, yaw:0}); });
    if(discs.length){ const g=new THREE.CircleGeometry(0.5,32).rotateX(-Math.PI/2); const im=new THREE.InstancedMesh(g, plateM, discs.length), M=new THREE.Matrix4(); discs.forEach((b,i)=>{ M.compose(new THREE.Vector3(rm3X(b.x),b.g,rm3Z(b.y)), new THREE.Quaternion(), new THREE.Vector3(b.w,1,b.d)); im.setMatrixAt(i,M); }); im.receiveShadow=true; im.renderOrder=1; sc.add(im); }
    // Brückenpfeiler & Geländer
    if(pillars.length){ const pg=new THREE.CylinderGeometry(0.06,0.08,1,8); pg.translate(0,0.5,0); const im=new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({color:'#b9b4aa', roughness:0.8}), pillars.length); const M=new THREE.Matrix4();
      pillars.forEach((p,i)=>{ const top=p[2], bot=-2.5; M.compose(new THREE.Vector3(rm3X(p[0]),bot,rm3Z(p[1])), new THREE.Quaternion(), new THREE.Vector3(1,top-bot,1)); im.setMatrixAt(i,M); }); im.castShadow=true; sc.add(im); }
    roads.filter(r=>r.br).forEach(r=>{ for(let i=0;i<r.P.length-1;i++){ const p=r.P[i], q=r.P[i+1], dx=q[0]-p[0], dy=q[1]-p[1], l=Math.hypot(dx,dy)||1, nx=-dy/l, ny=dx/l; [1,-1].forEach(s=>rails.push({x:(p[0]+q[0])/2+nx*s*(r.w/2+0.2), y:(p[1]+q[1])/2+ny*s*(r.w/2+0.2), g:(r.hr[i]+r.hr[i+1])/2+0.035, w:l*RM3_S, h:0.05, d:0.012, yaw:-Math.atan2(dy,dx), c:'#d8dde3'})); } });
    // ---- Fassaden-Shader: 5 Stile (Büro, Wohnen, Glas, Läden, Industrie) – nachts beleuchtete Fenster ----
    const facade=(base)=>{ const m=new THREE.MeshStandardMaterial({color:base||'#ffffff', roughness:0.55, metalness:0.12}); m.userData.night=RM3.u.night;
      m.onBeforeCompile=sh=>{ sh.uniforms.uNight=RM3.u.night; sh.uniforms.uSnow=RM3.u.snow;
        sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aStyle; varying float vSt; varying float vLY; varying float vHS; varying vec3 vWP; varying vec3 vWN;')
          .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vSt=aStyle; vLY=position.y;\n vec4 wpp=modelMatrix*vec4(transformed,1.0); vHS=1.0;\n#ifdef USE_INSTANCING\n wpp=modelMatrix*instanceMatrix*vec4(transformed,1.0); vHS=length(instanceMatrix[1].xyz);\n#endif\n vWP=wpp.xyz;\n#ifdef USE_INSTANCING\n vWN=normalize(mat3(modelMatrix*instanceMatrix)*objectNormal);\n#else\n vWN=normalize(mat3(modelMatrix)*objectNormal);\n#endif');
        sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vSt; varying float vLY; varying float vHS; varying vec3 vWP; varying vec3 vWN; uniform float uNight; uniform float uSnow;\nfloat hh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }')
          .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 if(abs(vWN.y)<0.5){ vec2 tg=normalize(vec2(-vWN.z,vWN.x)+1e-5); float hu=dot(vWP.xz,tg); float ly=vLY*vHS; int st=int(vSt+0.5);
  float cw= st==1?0.07: st==2?0.045: st==3?0.085: 0.06; vec2 q=vec2(hu/cw, ly/0.075); vec2 c=floor(q); vec2 f=fract(q); float win=0.0, band=0.0, shop=0.0;
  if(st==0){ win=step(0.16,f.x)*step(f.x,0.84)*step(0.24,f.y)*step(f.y,0.82); }
  else if(st==1){ win=step(0.28,f.x)*step(f.x,0.72)*step(0.32,f.y)*step(f.y,0.8); band=step(f.y,0.13); }
  else if(st==2){ win=(1.0-step(0.92,f.x))*(1.0-step(0.93,f.y)); }
  else if(st==3){ if(c.y<1.0){ shop=1.0; win=step(0.05,f.x)*step(f.x,0.95)*step(0.06,f.y)*step(f.y,0.66); band=step(0.74,f.y); } else { win=step(0.3,f.x)*step(f.x,0.7)*step(0.32,f.y)*step(f.y,0.78); } }
  else { win=step(0.22,f.x)*step(f.x,0.78)*step(0.62,f.y)*step(f.y,0.8)*step(0.55,hh(c*1.7)); }
  float lit=step(0.6,hh(c+floor(vWP.xz*3.0)));
  vec3 glass = st==2 ? mix(diffuseColor.rgb*0.45, vec3(0.3,0.44,0.56), 0.6) : vec3(0.15,0.19,0.25);
  diffuseColor.rgb=mix(diffuseColor.rgb, glass, win*0.88); diffuseColor.rgb=mix(diffuseColor.rgb, diffuseColor.rgb*0.6, band*(1.0-shop));
  diffuseColor.rgb=mix(diffuseColor.rgb, vec3(0.82,0.28,0.24), band*shop*0.85);
  totalEmissiveRadiance+=win*max(lit,shop)*uNight*vec3(1.0,0.78,0.45)*(shop>0.5?1.3:0.75);
  roughnessFactor=mix(roughnessFactor, st==2?0.05:0.09, win); }
 else if(vWN.y>0.5){ diffuseColor.rgb*=0.6; diffuseColor.rgb=mix(diffuseColor.rgb, vec3(0.93,0.95,0.98), uSnow); }`); };
      m.customProgramCacheKey=()=>'facade5'; return m; };
    RM3.facades=[];
    // Gebäude: Häuser/Grundstücke (RE_PROPS) + Stadtviertel + Spezial-Bauten
    const box=new THREE.BoxGeometry(1,1,1); box.translate(0,0.5,0);
    const roofG=(()=>{ const g=new THREE.BufferGeometry(), v=[-0.5,0,-0.5, 0.5,0,-0.5, 0,0.5,-0.5,  0.5,0,0.5, -0.5,0,0.5, 0,0.5,0.5,  -0.5,0,0.5, -0.5,0,-0.5, 0,0.5,-0.5,  -0.5,0,0.5, 0,0.5,-0.5, 0,0.5,0.5,  0.5,0,-0.5, 0.5,0,0.5, 0,0.5,0.5,  0.5,0,-0.5, 0,0.5,0.5, 0,0.5,-0.5]; g.setAttribute('position',new THREE.Float32BufferAttribute(v,3)); g.computeVertexNormals(); return g; })();
    const bld=[], roofs=[], tops=[], clutter=[], spires=[];
    const cityOf=(x,y)=>{ for(let i=0;i<RM3_CITIES.length;i++){ const C=RM3_CITIES[i]; if(C.poly?reInPoly(x,y,C.poly):Math.hypot(x-C.cx,y-C.cy)<C.rad) return i; } return -1; };
    const yawAt=(x,y)=>{ const ci=cityOf(x,y); if(ci>=0 && CT.C[ci]) return -CT.C[ci].ang; const rn=near(x,y); if(!rn) return 0; const p=rn.r.P[rn.i], q=rn.r.P[rn.i+1]; return -Math.atan2(q[1]-p[1], q[0]-p[0]); };
    const mine=new Set(), owned=new Set(); try{ RE_PROPS.forEach(p=>{ if(reIsMine(p)) mine.add(p.id); else if(reOwnerOf(p)) owned.add(p.id); }); }catch(e){}
    RE_PROPS.forEach(p=>{ const k=p.k||'house', g=F.h(p.x,p.y), yaw=yawAt(p.x,p.y), cM=mine.has(p.id)?'#ffd24a':owned.has(p.id)?'#ff7a7a':null;
      if(p.plot){ bld.push({x:p.x,y:p.y,w:0.9,d:0.9,h:0.02,c:'#7cc24c',yaw,g, id:p.id, st:4}); return; }
      let w=0.55, d=0.5, h=0.22, c='#f4efe6', roof=true, st=1;
      if(k==='apt'){ w=0.6; d=0.6; h=0.9+((p.seed||0)%7)*0.12; c='#d8dde3'; roof=false; st=1; }
      else if(k==='pent'){ w=0.7; d=0.7; h=1.6+((p.seed||0)%9)*0.18; c='#b8c6d6'; roof=false; st=2; }
      else if(k==='villa'||k==='beachv'){ w=0.95; d=0.75; h=0.28; c='#ffffff'; roof=k!=='beachv'; st=1; }
      else if(k==='cabin'){ w=0.36; d=0.34; h=0.16; c='#a8723f'; st=4; }
      else if(k==='chalet'){ w=0.6; d=0.5; h=0.26; c='#c8955a'; }
      else if(k==='loft'){ w=0.6; d=0.5; h=0.5; c='#b5523b'; roof=false; st=0; }
      else if(k==='bung'){ w=0.55; d=0.45; h=0.17; c='#fff6e0'; }
      if(p.op){ h*=1.6; w*=1.4; d*=1.4; c='#ffe7a0'; } if(p.lux){ c='#fff1c4'; st=k==='pent'?2:1; }
      bld.push({x:p.x,y:p.y,w,d,h,c:cM||c,yaw,g,id:p.id,st}); if(roof) roofs.push({x:p.x,y:p.y,w:w*1.08,d:d*1.1,h:h*0.7,c:cM?'#c9952a':((p.seed||0)%3===0?'#7a3b2e':(p.seed||0)%3===1?'#4a4f57':'#2f5f8a'),yaw,g:g+h});
      if(!roof && h>1.4){ tops.push({x:p.x,y:p.y,w:w*0.7,d:d*0.7,h:0.12+h*0.05,c:'#9aa3ad',yaw,g:g+h,st:4}); } });
    const R2=reRng(31337);
    CT.lots.forEach(L=>{ const g=F.h(L.x,L.y), w=L.w*RM3_S, d=L.d*RM3_S; bld.push({x:L.x,y:L.y,w,d,h:L.h,c:L.c,yaw:L.yaw,g,st:L.st,f:1});
      if(L.low){ roofs.push({x:L.x,y:L.y,w:w*1.06,d:d*1.08,h:Math.min(w,d)*0.42,c:R2()<0.5?'#b5523b':R2()<0.5?'#4a4f57':'#7a3b2e',yaw:L.yaw,g:g+L.h}); return; }
      if(L.h>1.7){ const k=0.62+R2()*0.16; tops.push({x:L.x,y:L.y,w:w*k,d:d*k,h:0.1+L.h*0.07,c:L.st===2?L.c:'#a8b0ba',yaw:L.yaw,g:g+L.h,st:L.st===2?2:4}); if(L.h>3.2 && R2()<0.6) spires.push({x:L.x,y:L.y,g:g+L.h+0.1+L.h*0.07,h:0.4+L.h*0.12}); }
      else if(R2()<0.55){ const n=1+Math.floor(R2()*2); for(let q=0;q<n;q++){ const ca=Math.cos(-L.yaw), sa=Math.sin(-L.yaw), du=(R2()-0.5)*L.w*0.5, dv=(R2()-0.5)*L.d*0.5; clutter.push({x:L.x+du*ca-dv*sa, y:L.y+du*sa+dv*ca, w:0.06+R2()*0.06, d:0.05+R2()*0.05, h:0.04+R2()*0.04, c:R2()<0.5?'#c9ced4':'#8d949c', yaw:L.yaw, g:g+L.h}); } } });
    // Rathaus am Platz (Jeyko) – hier steht die Statue des Bürgermeisters
    CT.plazas.forEach(P=>{ const g=F.h(P.x,P.y), an=-P.yaw, hx=P.x+P.d*0.16*Math.sin(an), hy=P.y-P.d*0.16*Math.cos(an); RM3.hall={x:hx, y:hy, g, yaw:P.yaw};
      bld.push({x:hx,y:hy,w:P.w*0.66*RM3_S,d:P.d*0.36*RM3_S,h:0.42,c:'#efe6d2',yaw:P.yaw,g,st:1});
      for(let q=0;q<6;q++){ const u=(q-2.5)*P.w*0.11, v=P.d*0.36*0.5+0.6; bld.push({x:hx+u*Math.cos(an)-v*Math.sin(an), y:hy+u*Math.sin(an)+v*Math.cos(an), w:0.025, d:0.025, h:0.38, c:'#f6f2e8', yaw:P.yaw, g, st:4}); } });
    const mkInst=(list, geo, mat, colorize, style)=>{ if(!list.length) return null; const gg=style?geo.clone():geo; if(style) gg.setAttribute('aStyle', new THREE.InstancedBufferAttribute(new Float32Array(list.map(b=>b.st||0)),1));
      const im=new THREE.InstancedMesh(gg, mat, list.length), M=new THREE.Matrix4(), Q=new THREE.Quaternion(), Y=new THREE.Vector3(0,1,0), c=new THREE.Color();
      list.forEach((b,i)=>{ Q.setFromAxisAngle(Y,b.yaw||0); M.compose(new THREE.Vector3(rm3X(b.x),b.g-0.02,rm3Z(b.y)), Q, new THREE.Vector3(b.w,b.h,b.d)); im.setMatrixAt(i,M); if(colorize){ c.set(b.c); im.setColorAt(i,c); } });
      im.castShadow=true; im.receiveShadow=true; im.userData.own=1; sc.add(im); return im; };
    const fm=facade('#ffffff'); RM3.facades.push(fm);
    RM3.bld=mkInst(bld, box, fm, true, true); RM3.bldList=bld;
    mkInst(tops, box, fm, true, true);
    mkInst(roofs, roofG, snowify(new THREE.MeshStandardMaterial({roughness:0.7, normalMap:DP3.tex('stone',256)}),'roof'), true);
    mkInst(clutter, box, new THREE.MeshStandardMaterial({roughness:0.5, metalness:0.4}), true);
    mkInst(rails, box, new THREE.MeshStandardMaterial({roughness:0.4, metalness:0.6}), true);
    if(spires.length){ const sg=new THREE.ConeGeometry(0.035,1,8); sg.translate(0,0.5,0); const im=new THREE.InstancedMesh(sg, new THREE.MeshStandardMaterial({color:'#cfd6de', metalness:0.9, roughness:0.25}), spires.length), M=new THREE.Matrix4(); spires.forEach((s,i)=>{ M.compose(new THREE.Vector3(rm3X(s.x),s.g,rm3Z(s.y)), new THREE.Quaternion(), new THREE.Vector3(1,s.h,1)); im.setMatrixAt(i,M); }); im.castShadow=true; sc.add(im);
      const bl=new THREE.InstancedMesh(new THREE.SphereGeometry(0.03,8,6), new THREE.MeshBasicMaterial({color:'#ff3030', toneMapped:false}), spires.length); spires.forEach((s,i)=>{ M.makeTranslation(rm3X(s.x),s.g+s.h,rm3Z(s.y)); bl.setMatrixAt(i,M); }); sc.add(bl); RM3.blink=bl; }
    // Parks & Plätze
    const parkM=new THREE.MeshStandardMaterial({color:SE==='autumn'?'#7d9a3e':'#5fa04a', roughness:0.95}), pathM=new THREE.MeshStandardMaterial({color:'#d9cfb4', roughness:0.9}), plazaM=new THREE.MeshStandardMaterial({color:'#d7d2c6', roughness:0.75, normalMap:DP3.tex('stone',256), normalScale:new THREE.Vector2(0.3,0.3)});
    const parkTrees=[];
    CT.parks.concat(CT.plazas).forEach(P=>{ const g=F.h(P.x,P.y)+0.03, isPl=P.hall; const m=new THREE.Mesh(new THREE.BoxGeometry(P.w*RM3_S,0.02,P.d*RM3_S), isPl?plazaM:parkM); m.position.set(rm3X(P.x),g,rm3Z(P.y)); m.rotation.y=P.yaw; m.receiveShadow=true; sc.add(m);
      if(!isPl){ [[P.w*0.98,1.6],[1.6,P.d*0.98]].forEach(([w,d])=>{ const p=new THREE.Mesh(new THREE.BoxGeometry(w*RM3_S,0.022,d*RM3_S), pathM); p.position.set(rm3X(P.x),g+0.004,rm3Z(P.y)); p.rotation.y=P.yaw; p.receiveShadow=true; sc.add(p); });
        const pr=reRng(Math.round(P.x*7+P.y)); const ca=Math.cos(-P.yaw), sa=Math.sin(-P.yaw); for(let q=0;q<6;q++){ let du=(pr()-0.5)*P.w*0.8, dv=(pr()-0.5)*P.d*0.8; if(Math.abs(du)<2) du+=4*Math.sign(du||1); if(Math.abs(dv)<2) dv+=4*Math.sign(dv||1); parkTrees.push([P.x+du*ca-dv*sa, P.y+du*sa+dv*ca, g]); } }
      else { const an=-P.yaw, off=P.d*0.3, fx=P.x-off*Math.sin(an), fy=P.y+off*Math.cos(an); const fo=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.18,0.05,24), new THREE.MeshStandardMaterial({color:'#cfc8b8', roughness:0.6})); fo.position.set(rm3X(fx), g+0.03, rm3Z(fy)); sc.add(fo); const wa=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.14,0.01,24), new THREE.MeshPhysicalMaterial({color:'#5cc8f0', roughness:0.05, clearcoat:1})); wa.position.copy(fo.position); wa.position.y+=0.03; sc.add(wa);
        const dome=new THREE.Mesh(new THREE.SphereGeometry(0.12,24,12,0,Math.PI*2,0,Math.PI/2), new THREE.MeshStandardMaterial({color:'#7fb3a6', metalness:0.6, roughness:0.35})); const hx=P.x+P.d*0.16*Math.sin(an), hy=P.y-P.d*0.16*Math.cos(an); dome.position.set(rm3X(hx),g+0.42,rm3Z(hy)); dome.castShadow=true; sc.add(dome); } });
    // Wahrzeichen (Apps) & Promi-Villen
    const lm=new THREE.Group(); sc.add(lm); RM3.lm=lm;
    const addBox=(x,y,w,h,d,c,ex,yaw,dy)=>{ const m=new THREE.Mesh(box, ex||new THREE.MeshStandardMaterial({color:c, roughness:0.5, metalness:0.2})); m.scale.set(w,h,d); m.position.set(rm3X(x),F.h(x,y)-0.02+(dy||0),rm3Z(y)); if(yaw) m.rotation.y=yaw; m.castShadow=m.receiveShadow=true; lm.add(m); return m; };
    RE_POIS.forEach(p=>{ const a=p.app, yw=yawAt(p.x,p.y);
      if(a==='fussball'){ const g=F.h(p.x,p.y); const st=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.25,0.45,40,1,true), new THREE.MeshStandardMaterial({color:'#e8e8e8', side:THREE.DoubleSide, roughness:0.5})); st.scale.set(1,1,0.75); st.position.set(rm3X(p.x),g+0.22,rm3Z(p.y)); st.castShadow=true; lm.add(st); const pitch=new THREE.Mesh(new THREE.PlaneGeometry(1.4,0.9).rotateX(-Math.PI/2), new THREE.MeshStandardMaterial({color:'#3fa34d'})); pitch.position.set(rm3X(p.x),g+0.03,rm3Z(p.y)); lm.add(pitch); }
      else if(a==='casino') addBox(p.x,p.y,0.8,1.4,0.6,'#d4a017',new THREE.MeshStandardMaterial({color:'#e6b440', metalness:0.9, roughness:0.25, emissive:'#ff9a20', emissiveIntensity:0.15}),yw);
      else if(a==='trading') addBox(p.x,p.y,0.5,2.2,0.5,'#6fa8d8',new THREE.MeshPhysicalMaterial({color:'#5f8fc0', metalness:0.6, roughness:0.08, clearcoat:1}),yw);
      else if(a==='import'){ addBox(p.x,p.y,1.2,0.05,0.4,'#7a5a3a'); for(let q=0;q<6;q++) addBox(p.x-6+q*2.4,p.y+2,0.22,0.12,0.12,['#d0102b','#2f7bff','#ffd60a','#2bd36b'][q%4]); addBox(p.x+5,p.y-3,0.08,0.9,0.08,'#ff9f1c'); }
      else if(a==='knast'){ addBox(p.x,p.y,1.0,0.12,0.04,'#888'); addBox(p.x,p.y,0.6,0.35,0.5,'#6b6f76'); }
      else if(a==='darkweb'){ addBox(p.x,p.y,0.3,0.25,0.3,'#2a1840',new THREE.MeshStandardMaterial({color:'#2a1840', emissive:'#8b5cf6', emissiveIntensity:0.6})); }
      else addBox(p.x,p.y,0.6,0.5+((p.x+p.y)%5)*0.12,0.5,['#f2f2f2','#ffe0b0','#d9f0ff','#ffd6e8'][(p.x+p.y)%4],null,yw); });
    RE_FAMOUS.forEach(f=>{ const g=F.h(f.x,f.y); addBox(f.x,f.y,1.0,0.32,0.8,'#ffffff'); const pool=new THREE.Mesh(new THREE.PlaneGeometry(0.45,0.3).rotateX(-Math.PI/2), new THREE.MeshPhysicalMaterial({color:'#3cc6e6', roughness:0.05, clearcoat:1})); pool.position.set(rm3X(f.x)+0.6,g+0.02,rm3Z(f.y)+0.3); lm.add(pool);
      const acc=new THREE.Mesh(box, new THREE.MeshStandardMaterial({color:f.c1, roughness:0.4})); acc.scale.set(1.04,0.06,0.84); acc.position.set(rm3X(f.x),g+0.3,rm3Z(f.y)); lm.add(acc); });
    rm3Landmarks(F, lm, box);
    // Flughafen-Rollbahn & Golfplatz
    { const I=RE_NODES.I; const rw=new THREE.Mesh(new THREE.PlaneGeometry(0.7,6).rotateX(-Math.PI/2), new THREE.MeshStandardMaterial({color:'#2f3136', roughness:0.8})); rw.rotation.y=0.35; rw.position.set(rm3X(I[0]+28),F.h(I[0]+28,I[1])+0.05,rm3Z(I[1])); lm.add(rw);
      const mk=new THREE.Mesh(new THREE.PlaneGeometry(0.03,5.6).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({color:'#f2f2f2'})); mk.rotation.y=0.35; mk.position.copy(rw.position); mk.position.y+=0.004; lm.add(mk); }
    { const gfl=RE_ACTS.find(a=>a.kind==='golf'); if(gfl){ const gr=new THREE.Mesh(new THREE.CircleGeometry(2.2,40).rotateX(-Math.PI/2), new THREE.MeshStandardMaterial({color:'#6fd36b', roughness:0.6})); gr.position.set(rm3X(gfl.x),F.h(gfl.x,gfl.y)+0.03,rm3Z(gfl.y)); lm.add(gr); } }
    // Straßenlaternen
    const lamps=[]; const lampAlong=(P, off, every, hOf)=>{ let acc=every*0.5, side=1; for(let i=1;i<P.length;i++){ const p=P[i-1], q=P[i], l=Math.hypot(q[0]-p[0],q[1]-p[1]); acc+=l; if(acc<every) continue; acc=0; side=-side; const nx=-(q[1]-p[1])/l, ny=(q[0]-p[0])/l, x=q[0]+nx*off*side, y=q[1]+ny*off*side; if(F.sd(x,y)<1) continue; lamps.push({x,y,g:hOf(x,y,i), yaw:-Math.atan2(-ny*side,-nx*side)}); } };
    roads.forEach(r=>{ if(!r.br) lampAlong(r.P, r.w/2+1.3, r.lanes===4?24:32, (x,y,i)=>r.hr[i]); });
    streets.forEach(s=>lampAlong(s.P, s.st/2+0.9, 15, (x,y)=>stH(x,y)));
    if(lamps.length){ const pole=new THREE.CylinderGeometry(0.006,0.009,0.3,5); pole.translate(0,0.15,0); const arm=new THREE.BoxGeometry(0.07,0.008,0.008); arm.translate(0.03,0.3,0); const pg=T3.BufferGeometryUtils.mergeGeometries([pole.toNonIndexed(), arm.toNonIndexed()]);
      const head=new THREE.BoxGeometry(0.03,0.012,0.022); head.translate(0.06,0.292,0);
      const pm=new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({color:'#4a5058', metalness:0.6, roughness:0.4}), lamps.length), hm=new THREE.InstancedMesh(head, new THREE.MeshStandardMaterial({color:'#fff3d0', emissive:'#ffd58a', emissiveIntensity:0.1}), lamps.length), M=new THREE.Matrix4(), Q=new THREE.Quaternion(), Y=new THREE.Vector3(0,1,0), S1=new THREE.Vector3(1,1,1);
      lamps.forEach((L,i)=>{ Q.setFromAxisAngle(Y,L.yaw); M.compose(new THREE.Vector3(rm3X(L.x),L.g,rm3Z(L.y)), Q, S1); pm.setMatrixAt(i,M); hm.setMatrixAt(i,M); }); pm.castShadow=true; sc.add(pm); sc.add(hm); RM3.lampM=hm.material; }
    // Vegetation (instanziert, Farben je Jahreszeit)
    const R3=reRng(2024), palms=[], trees=[], pines=[], cacti=[], taken=RE_PROPS.map(p=>[p.x,p.y]).concat(RE_POIS.map(p=>[p.x,p.y]), RE_FAMOUS.map(p=>[p.x,p.y]));
    const freeAt=(x,y,md)=>taken.every(t=>Math.hypot(t[0]-x,t[1]-y)>=md);
    for(let k=0;k<9000 && palms.length+trees.length+pines.length+cacti.length<2600;k++){ const x=R3()*RE_W, y=R3()*RE_H, d=F.sd(x,y); if(d<3) continue; const rn=near(x,y); if(rn && rn.d<rn.r.w/2+3) continue; const sn=streetNear(x,y); if(sn && sn.d<sn.r.w/2+1.5) continue; if(cityOf(x,y)>=0) continue; if(reInPoly(x,y,RE_CITY) && R3()<0.85) continue; if(!freeAt(x,y,5)) continue;
      const h=F.h(x,y), desert=reInPoly(x,y,RE_DESERT), forest=F.nz3(x*0.012,y*0.012);
      if(desert){ if(R3()<0.25) cacti.push([x,y,h]); continue; }
      if(h>5.2){ if(R3()<0.5) pines.push([x,y,h]); continue; }
      if(d<24 && F.cliffK(x,y)<0.3){ if(R3()<0.7) palms.push([x,y,h]); continue; }
      if(forest>0.05 || R3()<0.18) trees.push([x,y,h]); }
    // Alleebäume an breiten Stadtstraßen
    streets.forEach((s,si)=>{ if(si%3) return; let acc=0; for(let i=1;i<s.P.length;i++){ const p=s.P[i-1], q=s.P[i], l=Math.hypot(q[0]-p[0],q[1]-p[1]); acc+=l; if(acc<11) continue; acc=0; const nx=-(q[1]-p[1])/l, ny=(q[0]-p[0])/l; [1,-1].forEach(sd=>{ const x=q[0]+nx*sd*(s.st/2+1.0), y=q[1]+ny*sd*(s.st/2+1.0); if(freeAt(x,y,4)) trees.push([x,y,stH(x,y)-0.04,0.55]); }); } });
    parkTrees.forEach(t=>trees.push([t[0],t[1],t[2],0.9]));
    const SEAS={autumn:['#c8641e','#d9922a','#b8401e','#e3b23c','#7d8f34','#a65a22'], spring:['#5fae46','#6cbc4e','#f2a7c3','#5fae46','#4f9a3c'], summer:['#3f8f3a','#4c9e40','#357d34'], winter:['#7a6d5e','#8a7f70','#6c7a5a']}[SE];
    const placeI=(list, parts, s0, s1, cols)=>{ parts.forEach(([geo,mat,colz])=>{ if(!list.length) return; const im=new THREE.InstancedMesh(geo, mat, list.length), M=new THREE.Matrix4(), Q=new THREE.Quaternion(), Y=new THREE.Vector3(0,1,0), c=new THREE.Color(); const r=reRng(list.length*7+geo.attributes.position.count);
        list.forEach((p,i)=>{ const s=(s0+(s1-s0)*r())*(p[3]||1); Q.setFromAxisAngle(Y,r()*6.28); M.compose(new THREE.Vector3(rm3X(p[0]),p[2]-0.02,rm3Z(p[1])), Q, new THREE.Vector3(s,s,s)); im.setMatrixAt(i,M); if(colz && cols){ c.set(cols[Math.floor(r()*cols.length)]); im.setColorAt(i,c); } }); im.castShadow=true; im.receiveShadow=true; sc.add(im); }); };
    const trunk=new THREE.CylinderGeometry(0.018,0.03,0.32,6); trunk.translate(0,0.16,0);
    const crown=new THREE.IcosahedronGeometry(0.16,1); crown.scale(1,0.85,1); crown.translate(0,0.4,0);
    const pTrunk=new THREE.CylinderGeometry(0.014,0.024,0.5,6); pTrunk.translate(0,0.25,0); pTrunk.rotateZ(0.12);
    const pLeaf=(()=>{ const parts=[]; for(let q=0;q<7;q++){ const g=new THREE.ConeGeometry(0.035,0.32,4); g.rotateZ(Math.PI/2+0.55); g.translate(0.15,0.47,0); g.rotateY(q/7*Math.PI*2); parts.push(g.toNonIndexed()); } return T3.BufferGeometryUtils.mergeGeometries(parts); })();
    const pine=new THREE.ConeGeometry(0.12,0.42,7); pine.translate(0,0.32,0);
    const cact=new THREE.CylinderGeometry(0.03,0.035,0.24,7); cact.translate(0,0.12,0);
    const bark=new THREE.MeshStandardMaterial({color:'#6b4a2b', roughness:0.9}), leaf=snowify(new THREE.MeshStandardMaterial({color:'#ffffff', roughness:0.75, normalMap:DP3.tex('bumpy',128), normalScale:new THREE.Vector2(1.2,1.2)}),'leaf'), leaf2=new THREE.MeshStandardMaterial({color:'#4caf50', roughness:0.6, side:THREE.DoubleSide}), pinM=snowify(new THREE.MeshStandardMaterial({color:'#2e5d3a', roughness:0.8}),'pine'), cacM=new THREE.MeshStandardMaterial({color:'#5f9f4a', roughness:0.7});
    placeI(trees, [[trunk,bark],[crown,leaf,1]], 0.8, 1.5, SEAS); placeI(palms, [[pTrunk,bark],[pLeaf,leaf2]], 0.8, 1.3); placeI(pines, [[trunk,bark],[pine,pinM]], 0.8, 1.4); placeI(cacti, [[cact,cacM]], 0.8, 1.6);
    RM3.counts={trees:trees.length, palms:palms.length, pines:pines.length, cacti:cacti.length, bld:bld.length, streets:streets.length, lots:CT.lots.length, lamps:lamps.length, cross:CT.cross.length};
    // Verkehr, Wetter, Statue
    rm3Traffic(roads, streets, stH);
    rm3WxBuild();
    rm3Statue();
    rm3Labels();
    RM3.built=true; }
  // ---------- Zusätzliche Wahrzeichen: Hafen, Yachten, Strand, Flughafen, Leuchtturm, Windräder, Riesenrad ----------
  function rm3Landmarks(F, lm, box){ const THREE=DP3.THREE; const R=reRng(4242); RM3.spin=[];
    const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c, roughness:0.55, metalness:0.15}, o||{}));
    const at=(o,x,y,dy)=>{ o.position.set(rm3X(x), Math.max(0,F.h(x,y))+(dy||0), rm3Z(y)); o.traverse(m=>{ if(m.isMesh){ m.castShadow=true; m.receiveShadow=true; } }); lm.add(o); return o; };
    const landNear=(x,y,want)=>{ let best=null; for(let r=0;r<40;r+=3) for(let a=0;a<12;a++){ const px=x+Math.cos(a/12*6.28)*r, py=y+Math.sin(a/12*6.28)*r, d=F.sd(px,py); if(want==='water'?(d<-4&&d>-30):(d>3)){ return [px,py]; } } return best||[x,y]; };
    // Hafen Tokio: Container-Stapel + 2 Kräne + Frachter
    { const cols=['#d0102b','#2f7bff','#ffd60a','#2bd36b','#ff8a00','#8b5cf6','#e8e8e8'], g=new THREE.Group(); const base=landNear(190,902,'land');
      for(let i=0;i<6;i++) for(let j=0;j<3;j++){ const n=1+Math.floor(R()*3); for(let k=0;k<n;k++){ const m=new THREE.Mesh(box, M(cols[Math.floor(R()*cols.length)],{roughness:0.7})); m.scale.set(0.24,0.1,0.1); m.position.set(i*0.27-0.7, k*0.1, j*0.13-0.15); g.add(m); } }
      for(let c=0;c<2;c++){ const cr=new THREE.Group(); [[-0.12,0],[0.12,0]].forEach(([dx])=>{ const l=new THREE.Mesh(box, M('#ffb000')); l.scale.set(0.03,0.6,0.03); l.position.set(dx,0,0.25); cr.add(l); const l2=l.clone(); l2.position.z=0.55; cr.add(l2); }); const top=new THREE.Mesh(box, M('#ffb000')); top.scale.set(0.3,0.04,0.7); top.position.set(0,0.6,0.35); cr.add(top); cr.position.set(-0.4+c*0.8, 0, 0); g.add(cr); }
      g.rotation.y=0.4; at(g, base[0], base[1], 0.02);
      const sh=new THREE.Group(); const hull=new THREE.Mesh(box, M('#23324a')); hull.scale.set(1.5,0.16,0.32); sh.add(hull); for(let i=0;i<8;i++){ const m=new THREE.Mesh(box, M(cols[i%cols.length])); m.scale.set(0.16,0.09,0.26); m.position.set(-0.55+i*0.15,0.16,0); sh.add(m); } const br=new THREE.Mesh(box, M('#f2f2f2')); br.scale.set(0.2,0.22,0.28); br.position.set(0.62,0.16,0); sh.add(br);
      const w=landNear(176,940,'water'); sh.rotation.y=0.4; sh.position.set(rm3X(w[0]),0.02,rm3Z(w[1])); lm.add(sh); RM3.ship=sh; }
    // Yachten in Monaco & Miami
    [[640,640],[648,676],[634,612],[712,760],[716,700],[600,1000]].forEach((p,i)=>{ const w=landNear(p[0],p[1],'water'); const y=new THREE.Group(); const hull=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.04,0.42,10), M('#ffffff',{roughness:0.25})); hull.rotation.z=Math.PI/2; hull.scale.set(1,1,0.6); y.add(hull); const cab=new THREE.Mesh(box, M('#1c2a40',{roughness:0.2, metalness:0.4})); cab.scale.set(0.18,0.06,0.07); cab.position.set(-0.02,0.04,0); y.add(cab);
      y.position.set(rm3X(w[0]),0.03,rm3Z(w[1])); y.rotation.y=R()*6.28; lm.add(y); RM3.spin.push({o:y, bob:R()*6}); });
    // Strand: Schirme & Rettungstürme (Miami, Ibiza, Madera)
    { const um=[]; const pal=['#ff4d6d','#ffd60a','#2f7bff','#2bd36b','#ff8a00','#ffffff'];
      for(let k=0;k<900 && um.length<120;k++){ const x=560+R()*160, y=560+R()*520, d=F.sd(x,y); if(d<1.2||d>7) continue; if(F.cliffK(x,y)>0.3) continue; um.push([x,y]); }
      for(let k=0;k<600 && um.length<170;k++){ const x=40+R()*260, y=940+R()*140, d=F.sd(x,y); if(d<1||d>6) continue; um.push([x,y]); }
      const cone=new THREE.ConeGeometry(0.06,0.035,8); cone.translate(0,0.09,0); const pole=new THREE.CylinderGeometry(0.003,0.003,0.09,4); pole.translate(0,0.045,0);
      const ic=new THREE.InstancedMesh(cone, M('#ffffff',{roughness:0.8}), um.length), ip=new THREE.InstancedMesh(pole, M('#dddddd'), um.length), Mx=new THREE.Matrix4(), c=new THREE.Color();
      um.forEach((p,i)=>{ Mx.makeTranslation(rm3X(p[0]),F.h(p[0],p[1]),rm3Z(p[1])); ic.setMatrixAt(i,Mx); ip.setMatrixAt(i,Mx); c.set(pal[i%pal.length]); ic.setColorAt(i,c); }); sc_add(lm, ic); sc_add(lm, ip);
      [[694,700],[696,800],[688,880],[130,1050]].forEach(p=>{ const q=landNear(p[0],p[1],'land'); const t=new THREE.Group(); const b=new THREE.Mesh(box, M('#ffffff')); b.scale.set(0.1,0.08,0.1); b.position.y=0.14; t.add(b); const r=new THREE.Mesh(box, M('#ff3b30')); r.scale.set(0.12,0.015,0.12); r.position.y=0.23; t.add(r); [[-0.04,-0.04],[0.04,-0.04],[-0.04,0.04],[0.04,0.04]].forEach(([a,b2])=>{ const l=new THREE.Mesh(box, M('#f2f2f2')); l.scale.set(0.008,0.14,0.008); l.position.set(a,0,b2); t.add(l); }); at(t,q[0],q[1]); }); }
    // Flughafen: Terminal, Tower, Flugzeuge
    { const I=RE_NODES.I, p=landNear(I[0]+16,I[1]-14,'land'); const t=new THREE.Mesh(box, new THREE.MeshPhysicalMaterial({color:'#9fc6e8', metalness:0.4, roughness:0.08, clearcoat:1})); t.scale.set(1.5,0.22,0.45); t.rotation.y=0.35; at(t,p[0],p[1]);
      const tw=new THREE.Group(); const sh=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.07,0.75,12), M('#e8e8e8')); sh.position.y=0.375; tw.add(sh); const cab=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.08,0.12,12), new THREE.MeshPhysicalMaterial({color:'#5f8fc0', metalness:0.5, roughness:0.1})); cab.position.y=0.8; tw.add(cab); at(tw,p[0]-14,p[1]+10);
      for(let k=0;k<2;k++){ const pl=new THREE.Group(); const fu=new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.04,0.7,12), M('#ffffff',{roughness:0.3})); fu.rotation.z=Math.PI/2; pl.add(fu); const wg=new THREE.Mesh(box, M('#e2e6ea')); wg.scale.set(0.16,0.012,0.8); pl.add(wg); const tl=new THREE.Mesh(box, M('#d0102b')); tl.scale.set(0.1,0.16,0.012); tl.position.set(-0.32,0.08,0); pl.add(tl); pl.rotation.y=0.35+Math.PI/2; at(pl, I[0]+26+k*10, I[1]+18-k*12, 0.08); } }
    // Leuchttürme
    [[150,96],[96,716],[636,946]].forEach(p=>{ const q=landNear(p[0],p[1],'land'); const g=new THREE.Group(); for(let i=0;i<5;i++){ const s=new THREE.Mesh(new THREE.CylinderGeometry(0.075-i*0.006,0.08-i*0.006,0.12,14), M(i%2?'#d0102b':'#ffffff')); s.position.y=0.06+i*0.12; g.add(s); }
      const lamp=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,0.07,12), new THREE.MeshStandardMaterial({color:'#fff6c8', emissive:'#ffd36b', emissiveIntensity:0.2})); lamp.position.y=0.66; g.add(lamp);
      const beam=new THREE.Mesh(new THREE.ConeGeometry(0.5,3.2,16,1,true), new THREE.MeshBasicMaterial({color:'#fff3b0', transparent:true, opacity:0, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending})); beam.geometry.translate(0,-1.6,0); beam.rotation.z=Math.PI/2; const piv=new THREE.Group(); piv.position.y=0.66; piv.add(beam); g.add(piv);
      at(g,q[0],q[1]); RM3.spin.push({o:piv, rot:0.9, beam, lamp}); });
    // Windräder am Westpass
    for(let i=0;i<6;i++){ const x=140+i*14+R()*6, y=300+(i%2)*22+R()*8; if(F.sd(x,y)<8) continue; const g=new THREE.Group(); const tw=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.03,0.9,8), M('#f2f4f6',{roughness:0.4})); tw.position.y=0.45; g.add(tw); const hub=new THREE.Group(); hub.position.set(0,0.9,0.04); const bg=new THREE.BoxGeometry(0.022,0.42,0.006); bg.translate(0,0.21,0); const bm=M('#ffffff',{roughness:0.35}); for(let b=0;b<3;b++){ const bl=new THREE.Mesh(bg, bm); bl.rotation.z=b/3*Math.PI*2; hub.add(bl); } const nac=new THREE.Mesh(box, M('#f2f4f6')); nac.scale.set(0.05,0.05,0.1); nac.position.set(0,0.88,-0.02); g.add(nac);
      g.add(hub); g.rotation.y=-0.6; at(g,x,y); RM3.spin.push({o:hub, rotZ:1.6+R()}); }
    // Riesenrad in Jeyko Süd
    { const p=landNear(500,905,'land'); const g=new THREE.Group(); const wheel=new THREE.Group(); const rim=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.012,6,40), M('#f2f2f2',{metalness:0.5})); wheel.add(rim); for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; const sp=new THREE.Mesh(box, M('#dddddd')); sp.scale.set(0.006,0.42,0.006); sp.position.set(Math.cos(a)*0.21,Math.sin(a)*0.21,0); sp.rotation.z=a-Math.PI/2; wheel.add(sp); const cab=new THREE.Mesh(box, M(['#ff4d6d','#ffd60a','#2f7bff','#2bd36b'][i%4])); cab.scale.set(0.05,0.05,0.05); cab.position.set(Math.cos(a)*0.42,Math.sin(a)*0.42-0.03,0); wheel.add(cab); }
      wheel.position.y=0.5; g.add(wheel); [[-0.14],[0.14]].forEach(([dx])=>{ const l=new THREE.Mesh(box, M('#cfd6de')); l.scale.set(0.015,0.52,0.015); l.position.set(dx,0,0.05); l.rotation.z=dx>0?0.26:-0.26; g.add(l); }); g.rotation.y=0.3; at(g,p[0],p[1]); RM3.spin.push({o:wheel, rotZ:0.18}); }
    // Segelboote auf dem See
    for(let i=0;i<4;i++){ const x=330+R()*80, y=380+R()*50; if(F.sd(x,y)>-4) continue; const b=new THREE.Group(); const h=new THREE.Mesh(box, M('#ffffff')); h.scale.set(0.16,0.03,0.06); b.add(h); const s=new THREE.Mesh(new THREE.ConeGeometry(0.06,0.2,3), M('#f6f6f6',{side:THREE.DoubleSide})); s.scale.set(1,1,0.08); s.position.y=0.12; b.add(s); b.position.set(rm3X(x),0.02,rm3Z(y)); b.rotation.y=R()*6.28; lm.add(b); RM3.spin.push({o:b, bob:R()*6, drift:R()*6}); }
    function sc_add(g,o){ o.castShadow=true; o.receiveShadow=true; g.add(o); } }
  // ---------- Verkehr: Autos auf allen Straßen (Rechtsverkehr) ----------
  function rm3Traffic(roads, streets, stH){ const THREE=DP3.THREE, T3=DP3.T3, sc=RM3.V.scene; const lanes=[];
    roads.forEach(r=>{ const cum=[0]; for(let i=1;i<r.P.length;i++) cum.push(cum[i-1]+Math.hypot(r.P[i][0]-r.P[i-1][0], r.P[i][1]-r.P[i-1][1])); lanes.push({P:r.P, hs:r.hr.map(h=>h+0.035), cum, len:cum[cum.length-1], off:r.lanes===4?r.w*0.3:r.w*0.24, v:r.lanes===4?26:18}); });
    streets.forEach(s=>{ const cum=[0]; for(let i=1;i<s.P.length;i++) cum.push(cum[i-1]+Math.hypot(s.P[i][0]-s.P[i-1][0], s.P[i][1]-s.P[i-1][1])); lanes.push({P:s.P, hs:s.P.map(p=>stH(p[0],p[1])), cum, len:cum[cum.length-1], off:s.st*0.24, v:11}); });
    const R=reRng(77), cars=[]; let total=0; lanes.forEach(l=>total+=l.len);
    const N=Math.min(170, Math.round(total/34)); for(let i=0;i<N;i++){ let r=R()*total, li=0; while(li<lanes.length-1 && r>lanes[li].len){ r-=lanes[li].len; li++; } cars.push({l:li, s:r, dir:R()<0.5?1:-1, v:lanes[li].v*(0.75+R()*0.5), k:0}); }
    const body=new THREE.BoxGeometry(0.34,0.075,0.15); body.translate(0,0.06,0); const cab=new THREE.BoxGeometry(0.18,0.06,0.13); cab.translate(-0.02,0.125,0);
    const setC=(g,c)=>{ const n=g.attributes.position.count, a=new Float32Array(n*3); const col=new THREE.Color(c); for(let i=0;i<n;i++){ a[i*3]=col.r; a[i*3+1]=col.g; a[i*3+2]=col.b; } g.setAttribute('color', new THREE.BufferAttribute(a,3)); return g.toNonIndexed(); };
    const cg=T3.BufferGeometryUtils.mergeGeometries([setC(body,'#ffffff'), setC(cab,'#2a3442')]);
    const fl=new THREE.BoxGeometry(0.01,0.02,0.11); fl.translate(0.172,0.06,0); const rl=new THREE.BoxGeometry(0.01,0.02,0.11); rl.translate(-0.172,0.06,0);
    const lg=T3.BufferGeometryUtils.mergeGeometries([setC(fl,'#fff6d8'), setC(rl,'#ff2a2a')]);
    const im=new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({vertexColors:true, roughness:0.35, metalness:0.5}), cars.length), li=new THREE.InstancedMesh(lg, new THREE.MeshBasicMaterial({vertexColors:true, toneMapped:false}), cars.length);
    const pal=['#e8e8e8','#1c1f26','#c0c4ca','#d0102b','#2f5f8a','#ffd60a','#2bd36b','#ff8a00','#6b4a2b','#8b5cf6','#ffffff','#3a3f4b'], c=new THREE.Color(); cars.forEach((car,i)=>{ c.set(pal[Math.floor(R()*pal.length)]); im.setColorAt(i,c); });
    im.castShadow=true; im.frustumCulled=false; li.frustumCulled=false; sc.add(im); sc.add(li); RM3.tr={lanes, cars, im, li, M:new THREE.Matrix4(), Q:new THREE.Quaternion(), Y:new THREE.Vector3(0,1,0), P:new THREE.Vector3(), S:new THREE.Vector3(1,1,1)}; }
  function rm3TrafficTick(dt){ const T=RM3.tr; if(!T) return; const {M,Q,Y,P,S}=T;
    T.cars.forEach((c,i)=>{ const L=T.lanes[c.l]; c.s+=c.v*dt*c.dir; if(c.s>L.len){ c.s=L.len; c.dir=-1; } else if(c.s<0){ c.s=0; c.dir=1; }
      let k=Math.max(0,Math.min(L.cum.length-2,c.k)); while(k<L.cum.length-2 && L.cum[k+1]<c.s) k++; while(k>0 && L.cum[k]>c.s) k--; c.k=k;
      const a=L.P[k], b=L.P[k+1], seg=(L.cum[k+1]-L.cum[k])||1, t=Math.max(0,Math.min(1,(c.s-L.cum[k])/seg)); let dx=(b[0]-a[0])/seg, dy=(b[1]-a[1])/seg; if(c.dir<0){ dx=-dx; dy=-dy; }
      const x=a[0]+(b[0]-a[0])*t-dy*L.off, y=a[1]+(b[1]-a[1])*t+dx*L.off, h=L.hs[k]+(L.hs[k+1]-L.hs[k])*t;
      Q.setFromAxisAngle(Y, -Math.atan2(dy,dx)); P.set(rm3X(x), h+0.005, rm3Z(y)); M.compose(P,Q,S); T.im.setMatrixAt(i,M); T.li.setMatrixAt(i,M); });
    T.im.instanceMatrix.needsUpdate=true; T.li.instanceMatrix.needsUpdate=true; }
  // ---------- Dein Auto bei der Fahrt (Verfolger-Kamera) ----------
  function rm3PlayerCar(){ if(RM3.pcar) return RM3.pcar; const THREE=DP3.THREE; const g=new THREE.Group(); let col='#ffd24a'; try{ const D=RE.drive; if(D && D.icon==='🚕') col='#ffcc00'; else { const l=reCarList(); if(l && l[0] && l[0].c && l[0].c.color) col=l[0].c.color; } }catch(e){}
    const paint=new THREE.MeshPhysicalMaterial({color:col, metalness:0.6, roughness:0.25, clearcoat:1, clearcoatRoughness:0.08});
    const b=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.08,0.19), paint); b.position.y=0.07; g.add(b);
    const hood=new THREE.Mesh(new THREE.BoxGeometry(0.14,0.035,0.18), paint); hood.position.set(0.13,0.12,0); hood.rotation.z=-0.18; g.add(hood);
    const cab=new THREE.Mesh(new THREE.BoxGeometry(0.2,0.07,0.17), new THREE.MeshPhysicalMaterial({color:'#121821', metalness:0.3, roughness:0.08, clearcoat:1})); cab.position.set(-0.04,0.14,0); g.add(cab);
    const wg=new THREE.CylinderGeometry(0.038,0.038,0.03,14); wg.rotateX(Math.PI/2); const wm=new THREE.MeshStandardMaterial({color:'#111', roughness:0.7}); [[0.13,0.095],[0.13,-0.095],[-0.13,0.095],[-0.13,-0.095]].forEach(([x,z])=>{ const w=new THREE.Mesh(wg,wm); w.position.set(x,0.04,z); g.add(w); });
    const hl=new THREE.MeshBasicMaterial({color:'#fffbe8', toneMapped:false}), tl=new THREE.MeshBasicMaterial({color:'#ff2020', toneMapped:false}); [[0.211,0.06],[0.211,-0.06]].forEach(([x,z])=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(0.008,0.02,0.04), hl); m.position.set(x,0.08,z); g.add(m); const t=new THREE.Mesh(new THREE.BoxGeometry(0.008,0.02,0.04), tl); t.position.set(-x,0.08,z); g.add(t); });
    const ring=new THREE.Mesh(new THREE.RingGeometry(0.28,0.33,40).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({color:'#2bffd5', transparent:true, opacity:0.8, depthWrite:false})); ring.position.y=0.01; g.add(ring); g.userData.ring=ring;
    g.scale.setScalar(1.15); g.traverse(m=>{ if(m.isMesh){ m.castShadow=true; } }); RM3.V.scene.add(g); RM3.pcar=g; return g; }
  function rm3DriveTick(dt, t){ const D=(typeof RE!=='undefined')?RE.drive:null;
    if(!D){ if(RM3.pcar){ RM3.pcar.visible=false; } if(RM3.mode==='drive'){ RM3.mode='orbit'; const c=RM3.cam; DP3.T3.gsap.to(c,{dist:14, pitch:0.75, duration:1.2, ease:'power2.inOut'}); } RM3.drv=null; return; }
    const car=rm3PlayerCar(); car.visible=true; if(RM3.drv!==D){ RM3.drv=D; if(RM3.mode==='sv') rm3SvExit(); RM3.mode='drive'; RM3.dcam={yaw:null, dist:3.2}; }
    let rem=D.d, i=1; while(i<D.pts.length){ const seg=Math.hypot(D.pts[i][0]-D.pts[i-1][0], D.pts[i][1]-D.pts[i-1][1]); if(rem<=seg) break; rem-=seg; i++; } i=Math.min(i, D.pts.length-1);
    const a=D.pts[i-1], b=D.pts[i]; const dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy)||1; const x=D.pos[0], y=D.pos[1];
    const near=RM3.near||(RM3.near=rm3SegHash(rm3Roads(rm3Field()))); const rn=near(x,y); let h=RM3.hAt?RM3.hAt(x,y):0; if(rn && rn.d<rn.r.w/2+1) h=rn.h+0.035; h=Math.max(h,0.05);
    const yaw=-Math.atan2(dy,dx); const ox=-dy/l*0.6*(rn&&rn.r?rn.r.w*0.24:1.5), oy=dx/l*0.6*(rn&&rn.r?rn.r.w*0.24:1.5);
    car.position.set(rm3X(x+ox), h+0.01, rm3Z(y+oy)); let dyaw=yaw-car.rotation.y; while(dyaw>Math.PI) dyaw-=Math.PI*2; while(dyaw<-Math.PI) dyaw+=Math.PI*2; car.rotation.y+=dyaw*Math.min(1,dt*8);
    car.userData.ring.material.opacity=0.45+0.35*Math.sin(t/220);
    if(RM3.mode==='drive'){ const C=RM3.dcam; const want=car.rotation.y+Math.PI; if(C.yaw==null) C.yaw=want; let d2=want-C.yaw; while(d2>Math.PI) d2-=Math.PI*2; while(d2<-Math.PI) d2+=Math.PI*2; C.yaw+=d2*Math.min(1,dt*2.5);
      const fx=Math.cos(C.yaw), fz=-Math.sin(C.yaw); const cam=RM3.V.camera; const tgt=car.position; const want3=new DP3.THREE.Vector3(tgt.x+fx*C.dist, tgt.y+C.dist*0.72, tgt.z+fz*C.dist);
      // Kamera nicht hinter Hochhäusern verstecken: Sichtlinie prüfen, notfalls näher ran und höher
      if(RM3.bld){ const THREE=DP3.THREE, o=new THREE.Vector3(tgt.x, tgt.y+0.25, tgt.z), dv=want3.clone().sub(o), L=dv.length(); dv.normalize(); const rc=RM3.drc||(RM3.drc=new THREE.Raycaster()); rc.set(o, dv); rc.far=L; const hit=rc.intersectObject(RM3.bld,false)[0];
        if(hit){ const k=Math.max(0.35, hit.distance-0.12)/L; want3.copy(o).addScaledVector(dv, L*k); want3.y+= (1-k)*C.dist*0.9; } }
      if(!RM3.dpos) RM3.dpos=want3.clone(); RM3.dpos.lerp(want3, Math.min(1,dt*4)); const gy=RM3.hAt?RM3.hAt(rm3MX(RM3.dpos.x),rm3MY(RM3.dpos.z)):0; if(RM3.dpos.y<gy+0.3) RM3.dpos.y=gy+0.3;
      cam.position.copy(RM3.dpos); cam.lookAt(tgt.x-fx*0.6, tgt.y+0.15, tgt.z-fz*0.6); RM3.cam.tx=tgt.x; RM3.cam.tz=tgt.z; RM3.cam.dist=Math.max(RM3.cam.dist, 3); return true; }
    return false; }
  // ---------- Wetter in 3D: Regen, Schnee, Wolken, Blitze, Hochwasser ----------
  function rm3WxBuild(){ const THREE=DP3.THREE, sc=RM3.V.scene;
    const N=2200, rp=new Float32Array(N*6); const R=reRng(55); for(let i=0;i<N;i++){ const x=(R()-0.5)*2, y=R(), z=(R()-0.5)*2; rp.set([x,y,z,x,y-0.035,z],i*6); }
    const rg=new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp,3)); const rain=new THREE.LineSegments(rg, new THREE.LineBasicMaterial({color:'#7d93b4', transparent:true, opacity:0, depthWrite:false, fog:false})); rain.frustumCulled=false; sc.add(rain);
    const SN=1500, sp=new Float32Array(SN*3); for(let i=0;i<SN;i++) sp.set([(R()-0.5)*2,R(),(R()-0.5)*2],i*3); const sg=new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp,3));
    const dot=DP3.cvs(32,32), g=dot.getContext('2d'), gr=g.createRadialGradient(16,16,0,16,16,16); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,32,32);
    const snow=new THREE.Points(sg, new THREE.PointsMaterial({size:0.09, map:new THREE.CanvasTexture(dot), transparent:true, opacity:0, depthWrite:false, fog:false})); snow.frustumCulled=false; sc.add(snow);
    // Wolken
    const cc=DP3.cvs(128,128), cg=cc.getContext('2d'); for(let i=0;i<14;i++){ const x=30+Math.random()*68, y=40+Math.random()*48, r=18+Math.random()*24, q=cg.createRadialGradient(x,y,0,x,y,r); q.addColorStop(0,'rgba(255,255,255,0.75)'); q.addColorStop(1,'rgba(255,255,255,0)'); cg.fillStyle=q; cg.fillRect(0,0,128,128); }
    const ctex=new THREE.CanvasTexture(cc); ctex.colorSpace=THREE.SRGBColorSpace; const clouds=new THREE.Group(); const cm=new THREE.SpriteMaterial({map:ctex, transparent:true, opacity:0, depthWrite:false, fog:false});
    for(let i=0;i<34;i++){ const s=new THREE.Sprite(cm); const k=14+R()*18; s.scale.set(k,k*0.55,1); s.position.set((R()-0.5)*90, 20+R()*7, (R()-0.5)*130); clouds.add(s); } sc.add(clouds);
    // Blitz
    const bolt=new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({length:11},(_,i)=>new THREE.Vector3(0,i,0))), new THREE.LineBasicMaterial({color:'#e8f0ff', transparent:true, opacity:0, fog:false})); bolt.frustumCulled=false; sc.add(bolt);
    // Hochwasser-Flächen
    const fm=new THREE.MeshPhysicalMaterial({color:'#6b8a7a', roughness:0.1, transparent:true, opacity:0, clearcoat:1, normalMap:DP3.trep(DP3.tex('water',256),8), normalScale:new THREE.Vector2(0.3,0.3), depthWrite:false});
    const floods={}; WX_FLOOD.forEach(f=>{ const F=rm3Field(); const m=new THREE.Mesh(new THREE.CircleGeometry(f.r*RM3_S,48).rotateX(-Math.PI/2), fm); m.position.set(rm3X(f.x), Math.max(0.1,F.h(f.x,f.y))+0.12, rm3Z(f.y)); m.visible=false; m.renderOrder=3; sc.add(m); floods[f.n]=m; });
    RM3.wxo={rain, snow, clouds, cm, bolt, fm, floods, nextBolt:0}; }
  function rm3WxTick(dt, t){ const O=RM3.wxo; if(!O) return; const W=RM3.wxNow=(!RM3.wxAt||t-RM3.wxAt>4000)?(RM3.wxAt=t, wxNow()):RM3.wxNow; const S=RM3.wx;
    const tg={c:{clear:0.08, cloudy:0.6, rain:0.85, storm:1, fog:0.5, snow:0.75, heat:0}[W.w]||0, rain:W.w==='rain'?0.75:W.w==='storm'?1:0, snow:W.w==='snow'?1:0, fog:W.w==='fog'?1:(W.w==='rain'||W.w==='snow')?0.35:0, wet:(W.w==='rain'||W.w==='storm')?1:0};
    const k=Math.min(1,dt*0.6); for(const key in tg) S[key]+=(tg[key]-S[key])*k;
    const cam=RM3.V.camera, cx=cam.position.x, cz=cam.position.z, gy=RM3.hAt?Math.max(0,RM3.hAt(rm3MX(cx),rm3MY(cz))):0; const box=Math.max(10, Math.min(46, (RM3.mode==='orbit'?RM3.cam.dist:6)*0.7));
    O.rain.visible=S.rain>0.02; if(O.rain.visible){ O.rain.position.set(cx, gy, cz); O.rain.scale.set(box, Math.max(8,box*0.9), box); const a=O.rain.geometry.attributes.position, A=a.array; const fall=dt*(2.2); for(let i=0;i<A.length;i+=6){ A[i+1]-=fall; A[i+4]-=fall; if(A[i+4]<0){ A[i+1]+=1; A[i+4]+=1; } } a.needsUpdate=true; O.rain.material.opacity=0.55*S.rain; }
    O.snow.visible=S.snow>0.02; if(O.snow.visible){ O.snow.position.set(cx, gy, cz); O.snow.scale.set(box, Math.max(8,box*0.9), box); const a=O.snow.geometry.attributes.position, A=a.array; for(let i=0;i<A.length;i+=3){ A[i+1]-=dt*0.05; A[i]+=Math.sin(t/900+i)*dt*0.01; if(A[i+1]<0) A[i+1]+=1; } a.needsUpdate=true; O.snow.material.opacity=0.95*S.snow; O.snow.material.size=Math.max(0.06, box*0.008); }
    const above=cam.position.y>19?0.4:1; O.cm.opacity=Math.min(0.7, S.c*0.62)*above; O.cm.color.setScalar(1-0.45*Math.max(S.rain, W.w==='storm'?1:0)); O.clouds.children.forEach((s,i)=>{ s.position.x+=dt*(0.4+i%3*0.15); if(s.position.x>48) s.position.x=-48; });
    // Blitze bei Gewitter
    S.flash=Math.max(0, S.flash-dt*4); O.bolt.material.opacity=Math.max(0, S.flash*1.4-0.4);
    if(W.w==='storm' && t>O.nextBolt){ O.nextBolt=t+3500+Math.random()*7000; S.flash=1; const THREE=DP3.THREE; const x=RM3.cam.tx+(Math.random()-0.5)*30, z=RM3.cam.tz+(Math.random()-0.5)*30, g0=RM3.hAt?Math.max(0,RM3.hAt(rm3MX(x),rm3MY(z))):0; const pts=[]; let px=x, pz=z; for(let i=0;i<=10;i++){ pts.push(new THREE.Vector3(px, 24-(24-g0)*i/10, pz)); px+=(Math.random()-0.5)*1.4; pz+=(Math.random()-0.5)*1.4; } const ba=O.bolt.geometry.attributes.position; pts.forEach((v,i)=>ba.setXYZ(i,v.x,v.y,v.z)); ba.needsUpdate=true; O.bolt.geometry.computeBoundingSphere(); try{ if(typeof sfxThunder==='function') sfxThunder(); }catch(e){} }
    // Hochwasser
    const fl=new Set((W.flood||[]).map(f=>f.n)); for(const n in O.floods){ const m=O.floods[n]; const on=fl.has(n); if(on) m.visible=true; m.userData.k=(m.userData.k||0)+((on?1:0)-(m.userData.k||0))*Math.min(1,dt*0.5); if(!on && m.userData.k<0.02) m.visible=false; m.scale.setScalar(0.6+0.4*m.userData.k); }
    O.fm.opacity=0.72*Math.max(...Object.values(O.floods).map(m=>m.userData.k||0), 0); if(O.fm.normalMap) O.fm.normalMap.offset.x=t/30000;
    // nasse Straßen
    (RM3.roadMats||[]).forEach(m=>{ m.roughness=0.8-0.55*S.wet; m.color.setScalar(1-0.22*S.wet); });
    return W; }
  // Goldene Statue des Bürgermeisters (größter Steuerzahler der Woche) auf dem Kreisverkehr in Jeyko
  function rm3Statue(){ const THREE=DP3.THREE, rb=RM3.rb&&RM3.rb.F; if(!rb) return; const g=new THREE.Group(); const ped=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.13,0.14,20), new THREE.MeshStandardMaterial({color:'#d9d4c6', roughness:0.5})); ped.position.y=0.07; g.add(ped);
    g.position.set(rm3X(rb.x), rb.h, rm3Z(rb.y)); RM3.V.scene.add(g); RM3.statue=g;
    DP3.charLoad().then(()=>{ if(!RM3.V) return; const C=DP3.charMake({fem:false, hs:'short', topT:'long', botT:'pants', shoeT:'boot', cape:true, cloth:'#d4a017', props:['P_crown']}, {anim:'hero'}); if(!C) return; C.play('hero',0); C.mixer.update(0.8);
      const gold=new THREE.MeshStandardMaterial({color:'#e6b440', metalness:1, roughness:0.28}); C.root.traverse(o=>{ if(o.isMesh){ o.material=gold; o.castShadow=true; } }); C.root.scale.setScalar(0.12); C.root.position.y=0.14; g.add(C.root); }).catch(()=>{}); }
  function rm3Refresh(){ if(!RM3.built) return; try{ const c=new DP3.THREE.Color(); RM3.bldList.forEach((b,i)=>{ if(!b.id) return; const p=reProp(b.id); if(!p || p.plot) return; const m=reIsMine(p), o=!m&&reOwnerOf(p); const base=b.c0||(b.c0=b.c); c.set(m?'#ffd24a':o?'#ff7a7a':base); RM3.bld.setColorAt(i,c); }); RM3.bld.instanceColor.needsUpdate=true; rm3Labels(); }catch(e){} }
  // ---------- Beschriftungen ----------
  function rm3Labels(){ const host=RM3.lab; if(!host) return; host.innerHTML=''; RM3.labels=[];
    const add=(x,y,html,cls,on,lod)=>{ const d=document.createElement('button'); d.className='rm3L '+(cls||''); d.innerHTML='<div class="in">'+html+'</div>'; d.style.display='none'; d.onclick=ev=>{ ev.stopPropagation(); on&&on(); }; host.appendChild(d); RM3.labels.push({x,y,el:d,lod:lod||0}); return d; };
    Object.entries(RE_DIST).forEach(([k,D])=>add(D.lx||D.x, D.ly||D.y, '<b style="--c:'+D.c+'">'+musEsc(D.n)+'</b>','dist',()=>rm3Fly(D.x,D.y,26,0.9),0));
    RE_POIS.forEach(p=>add(p.x,p.y,'<i class="glyph '+p.g+'">'+p.i+'</i><span>'+musEsc(p.n)+'</span>','poi',()=>{ rm3Fly(p.x,p.y,9,0.75); reSelectPoi(p.app); },1));
    RE_FAMOUS.forEach(f=>add(f.x,f.y,'<i style="background:'+f.c1+'">⭐</i><span>'+musEsc(f.n)+'</span>','fam',()=>{ rm3Fly(f.x,f.y,8,0.7); reSelectX('fam:'+f.id); },1));
    RE_ACTS.forEach(a=>add(a.x,a.y,'<i>'+a.i+'</i><span>'+musEsc(a.n)+'</span>','act',()=>{ rm3Fly(a.x,a.y,8,0.7); reSelectX('act:'+a.id); },1));
    if(RM3.hall){ const M=rmMayor(); RM3.hallL=add(RM3.hall.x, RM3.hall.y, '<i>🏛️</i><span>Rathaus'+(M&&M.name?' · 👑 @'+musEsc(M.name):'')+'</span>','hall',()=>{ rm3Fly(RM3.hall.x,RM3.hall.y,7,0.6); rmNewsOpen(); },1); }
    WX_FLOOD.forEach(f=>{ const d=add(f.x,f.y,'<i>🌊</i><span>Hochwasser · '+musEsc(f.n)+'</span>','flood',()=>{ rm3Fly(f.x,f.y,12,0.7); rmNewsOpen(); },1); d.dataset.flood=f.n; });
    RE_PROPS.forEach(p=>{ let st=''; try{ st=reIsMine(p)?'mine':reOwnerOf(p)?'own':''; }catch(e){} add(p.x,p.y,'<i>'+(p.plot?'🟩':p.special||p.op?(p.i||'🏛️'):st==='mine'?'🏡':'🏠')+'</i>','prop '+st,()=>{ rm3Fly(p.x,p.y,6,0.62); reSelect(p.id); }, st==='mine'?1:2); }); }
  // ---------- Kamera ----------
  const rm3AutoPitch=d=>Math.max(0.55, Math.min(1.12, 0.55+(Math.log(Math.max(2,d))-Math.log(4))/(Math.log(120)-Math.log(4))*0.57));
  function rm3Fly(x,y,dist,pitch){ const g=DP3.T3.gsap; if(RM3.mode==='sv') rm3SvExit(); g.to(RM3.cam,{tx:rm3X(x), tz:rm3Z(y), dist:dist||14, pitch:pitch==null?RM3.cam.pitch:pitch, duration:1.1, ease:'power3.inOut', overwrite:true}); }
  function rm3ZoomBy(f){ const c=RM3.cam; const d=Math.max(1.2,Math.min(160,c.dist/f)); DP3.T3.gsap.to(c,{dist:d, pitch:RM3.auto?rm3AutoPitch(d):c.pitch, duration:0.45, ease:'power2.out', overwrite:true}); }
  function rm3SvEnter(x,y){ const F=rm3Field(), roads=rm3Roads(F); const all=roads.concat((RM3_G.cities&&RM3_G.cities.streets||[]).map(s=>({P:s.P, w:s.w}))); const near=rm3SegHash(all); let mx=x, my=y; const rn=near(mx,my);
    let yaw=RM3.cam.yaw+Math.PI; if(rn && rn.d<40){ const p=rn.r.P[rn.i], q=rn.r.P[rn.i+1]; mx=p[0]+(q[0]-p[0])*rn.t; my=p[1]+(q[1]-p[1])*rn.t; yaw=Math.atan2(rm3X(q[0])-rm3X(p[0]), rm3Z(q[1])-rm3Z(p[1])); }
    RM3.mode='sv'; const S=RM3.sv={x:mx, y:my, yaw, pitch:-0.04, fov:68}; RM3.V.camera.fov=68; RM3.V.camera.updateProjectionMatrix();
    const g=DP3.T3.gsap; S.k=0; g.fromTo(S,{k:0},{k:1, duration:1.4, ease:'power2.inOut'});
    el('rm3Sv').classList.add('on'); el('rm3SvBar').classList.remove('hidden'); reLine('🚶 Street View – ziehen = umschauen · tippen = hinlaufen'); }
  function rm3SvExit(){ RM3.mode='orbit'; RM3.sv=null; RM3.V.camera.fov=45; RM3.V.camera.updateProjectionMatrix(); const b=el('rm3Sv'); if(b) b.classList.remove('on'); const s=el('rm3SvBar'); if(s) s.classList.add('hidden'); }
  function rm3SvWalk(x,y){ const S=RM3.sv; if(!S) return; const d=Math.hypot(x-S.x,y-S.y); DP3.T3.gsap.to(S,{x, y, duration:Math.min(3.5,0.4+d/40), ease:'power1.inOut', overwrite:'auto'}); }
  // ---------- Ansicht starten / stoppen ----------
  function rm3Open(){ if(RM3.on) return true; if(typeof DP3==='undefined' || !DP3 || !DP3.webgl2) return false;
    const root=el('reRoot'); if(!root) return false;
    let host=el('rm3'); if(!host){ host=document.createElement('div'); host.id='rm3'; host.innerHTML='<div class="rm3Lab" id="rm3Lab"></div><div class="rm3Load" id="rm3Load"><i></i><span>Insel wird generiert …</span></div><div class="rm3Btns"><button id="rm3Sv" title="Street View">🚶</button><button id="rm3Ov" title="Übersicht">🛰️</button><button id="rm3Cam" title="Kamera" class="hidden">🎥</button></div><div class="rm3SvBar hidden" id="rm3SvBar"><button data-sv="f">⬆️</button><button data-sv="l">⟲</button><button data-sv="r">⟳</button><button data-sv="x">✕ Street View</button></div>'; root.insertBefore(host, root.firstChild.nextSibling); }
    host.classList.remove('hidden'); RM3.lab=el('rm3Lab');
    RM3.on=true; root.classList.add('rm3on');
    if(!RM3.V){ RM3.V=DP3.view(host, {fov:45, near:0.05, far:900, cls:'dp3cv rm3Cv', bloomS:0.25, aoI:0.012, aoScale:4, aoR:14}); rm3Bind(); }
    const V=RM3.V, THREE=DP3.THREE, sc=V.scene;
    if(!RM3.sceneInit){ RM3.sceneInit=true;
      const sky=new DP3.T3.Sky(); sky.scale.setScalar(800); const su=sky.material.uniforms; su.uGray={value:0}; su.uDim={value:1};
      sky.material.fragmentShader=sky.material.fragmentShader.replace('void main() {','uniform float uGray; uniform float uDim;\nvoid main() {').replace('gl_FragColor = vec4( texColor, 1.0 );','vec3 sc0=texColor*0.42; gl_FragColor = vec4( mix(sc0, vec3(dot(sc0, vec3(0.3,0.59,0.11))*1.25), uGray)*uDim, 1.0 );'); sky.material.needsUpdate=true; sc.add(sky); RM3.sky=sky; su.turbidity.value=6; su.rayleigh.value=1.6; su.mieCoefficient.value=0.004; su.mieDirectionalG.value=0.8;
      RM3.sunL=new THREE.DirectionalLight(0xfff1dc, 2.6); RM3.sunL.castShadow=true; RM3.sunL.shadow.mapSize.set(2048,2048); const sh=RM3.sunL.shadow.camera; sh.left=-30; sh.right=30; sh.top=30; sh.bottom=-30; sh.near=1; sh.far=220; RM3.sunL.shadow.bias=-0.0005; RM3.sunL.shadow.normalBias=0.04; sc.add(RM3.sunL); sc.add(RM3.sunL.target);
      RM3.hemi=new THREE.HemisphereLight(0xdcecff, 0x4a5a3a, 0.5); sc.add(RM3.hemi);
      sc.environment=DP3.env(V.renderer); sc.environmentIntensity=0.45; sc.fog=new THREE.Fog(0xbfd9ef, 120, 420);
      const st=new THREE.BufferGeometry(), sp=[]; const r=reRng(5); for(let i=0;i<1400;i++){ const a=r()*6.28, b=Math.acos(r()*0.95), R=600; sp.push(Math.cos(a)*Math.sin(b)*R, Math.cos(b)*R, Math.sin(a)*Math.sin(b)*R); } st.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
      RM3.stars=new THREE.Points(st, new THREE.PointsMaterial({color:0xffffff, size:1.6, sizeAttenuation:false, transparent:true, opacity:0, depthWrite:false, fog:false})); sc.add(RM3.stars); }
    const ld=el('rm3Load'); if(!RM3.built){ ld.classList.remove('done'); setTimeout(()=>{ try{ rm3Build(); }catch(e){ console.warn('rm3', e); } ld.classList.add('done'); const L=reMyPos?reMyPos():[420,800]; RM3.cam.tx=rm3X(L[0]); RM3.cam.tz=rm3Z(L[1]); RM3.cam.dist=95; RM3.cam.pitch=1.05; rm3Fly(L[0],L[1],34,rm3AutoPitch(34)); }, 60); }
    else ld.classList.add('done');
    cancelAnimationFrame(RM3.raf); RM3.lt=0; RM3.raf=requestAnimationFrame(rm3Loop);
    return true; }
  function rm3Close(){ RM3.on=false; cancelAnimationFrame(RM3.raf); const h=el('rm3'); if(h) h.classList.add('hidden'); const r=el('reRoot'); if(r) r.classList.remove('rm3on'); if(RM3.mode==='sv') rm3SvExit(); }
  function rm3Dispose(){ rm3Close(); try{ if(RM3.V){ RM3.V.scene.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); RM3.V.dispose(); } }catch(e){} RM3.V=null; RM3.built=false; RM3.sceneInit=false; RM3.pcar=null; RM3.tr=null; RM3.wxo=null; const h=el('rm3'); if(h) h.remove(); }
  const rm3V=new (window.T3?window.T3.THREE.Vector3:Object)();
  function rm3Loop(t){ if(!RM3.on) return; RM3.raf=requestAnimationFrame(rm3Loop); const dt=Math.min(0.05, RM3.lt?(t-RM3.lt)/1000:0.016); RM3.lt=t;
    if(document.hidden || currentApp!=='immobilien') return;
    const V=RM3.V, cam=V.camera, THREE=DP3.THREE, night=typeof reNightAmt==='function'?reNightAmt():0;
    const S=RM3.wx; const W=rm3WxTick(dt,t)||{w:'clear'};
    // Sonne & Tageszeit (Spielzeit) + Wetter (echte Zeit)
    let hr=10; try{ const c=reGameClock(); hr=c.h+(c.m||0)/60; }catch(e){}
    const el_=Math.sin(((hr-6)/12)*Math.PI), az=((hr-6)/12)*Math.PI;
    const sunDir=new THREE.Vector3(Math.cos(az)*0.8, Math.max(-0.2,el_), -0.45).normalize();
    if(RM3.sky){ const u=RM3.sky.material.uniforms; u.sunPosition.value.copy(sunDir); u.uGray.value=Math.min(1,S.c*0.9); u.uDim.value=1-0.45*S.c*(S.rain>0.5?1:0.6)+S.flash*1.2; }
    const ct=new THREE.Vector3(RM3.cam.tx,0,RM3.cam.tz);
    RM3.sunL.position.copy(ct).addScaledVector(sunDir.y>0.05?sunDir:new THREE.Vector3(-0.4,0.8,0.3).normalize(), 90); RM3.sunL.target.position.copy(ct);
    const sh=RM3.sunL.shadow.camera, ext=Math.max(12, Math.min(60, RM3.cam.dist*0.8)); if(Math.abs(sh.right-ext)>1){ sh.left=-ext; sh.right=ext; sh.top=ext; sh.bottom=-ext; sh.updateProjectionMatrix(); }
    const cloudK=1-0.65*S.c; RM3.sunL.intensity=(night>0.5?0.25:2.6*(0.35+0.65*Math.max(0,el_)))*cloudK; RM3.sunL.color.set(night>0.5?'#8fa8ff':'#fff1dc'); RM3.hemi.intensity=0.5*(1-night*0.8)*(1+0.3*S.c)+S.flash*2.5; V.scene.environmentIntensity=0.45*(1-night*0.85)*(1-0.25*S.c)+S.flash*0.8;
    V.renderer.toneMappingExposure=(1-night*0.35)*(1-0.12*S.c); RM3.stars.material.opacity=night*(1-S.c);
    const fogC=new THREE.Color(night>0.5?'#0b1430':'#bfd9ef').lerp(new THREE.Color(night>0.5?'#141a26':(S.rain>0.3?'#76808c':'#a9b2bb')), Math.min(1,S.c*0.8+S.fog*0.5)); V.scene.fog.color.copy(fogC);
    if(RM3.sky) RM3.sky.visible=night<0.85;
    if(V.scene.fog){ const sv=RM3.mode==='sv'||RM3.mode==='drive'; const fo=sv?S.fog:S.fog*0.45; V.scene.fog.near=(sv?70:Math.max(150,RM3.cam.dist*3))*(1-0.85*fo); V.scene.fog.far=(sv?320:Math.max(520,RM3.cam.dist*9))*(1-0.72*fo); }
    RM3.u && (RM3.u.night.value=night); if(RM3.lampM) RM3.lampM.emissiveIntensity=0.1+night*2.2+S.c*0.3;
    if(RM3.blink) RM3.blink.visible=(t%1600)<800;
    V.bloom(0.2+night*0.32, night>0.5?0.92:2.2);
    if(RM3.water){ const n=RM3.water.normalMap; n.offset.x=t/60000; n.offset.y=t/90000; }
    (RM3.spin||[]).forEach(s=>{ if(s.rotZ) s.o.rotation.z+=dt*s.rotZ; if(s.rot) s.o.rotation.y+=dt*s.rot; if(s.bob!=null){ s.o.position.y=0.03+Math.sin(t/900+s.bob)*0.012; s.o.rotation.z=Math.sin(t/1300+s.bob)*0.04; } if(s.beam){ s.beam.material.opacity=night*0.16; s.lamp.material.emissiveIntensity=0.2+night*3; } });
    rm3TrafficTick(dt); if(RM3.tr) RM3.tr.li.visible=night>0.25||S.c>0.6;
    // Kamera
    const driving=rm3DriveTick(dt,t); const cb=el('rm3Cam'); if(cb) cb.classList.toggle('hidden', !(typeof RE!=='undefined' && RE.drive));
    if(driving){}
    else if(RM3.mode==='sv' && RM3.sv && RM3.hAt){ const S2=RM3.sv, X=rm3X(S2.x), Z=rm3Z(S2.y), y=Math.max(RM3.hAt(S2.x,S2.y),0.1)+0.11;
      const k=S2.k==null?1:S2.k; const ox=RM3.cam.tx+RM3.cam.dist*Math.sin(RM3.cam.yaw)*Math.cos(RM3.cam.pitch), oy=RM3.cam.dist*Math.sin(RM3.cam.pitch), oz=RM3.cam.tz+RM3.cam.dist*Math.cos(RM3.cam.yaw)*Math.cos(RM3.cam.pitch);
      cam.position.set(ox+(X-ox)*k, oy+(y-oy)*k, oz+(Z-oz)*k); const lx=X+Math.sin(S2.yaw)*Math.cos(S2.pitch), ly=y+Math.sin(S2.pitch), lz=Z+Math.cos(S2.yaw)*Math.cos(S2.pitch); const gy0=Math.max(0,RM3.hAt(rm3MX(RM3.cam.tx),rm3MY(RM3.cam.tz)));
      cam.lookAt(RM3.cam.tx+(lx-RM3.cam.tx)*k, gy0+(ly-gy0)*k, RM3.cam.tz+(lz-RM3.cam.tz)*k); if(k>=1){ RM3.cam.tx=X; RM3.cam.tz=Z; } }
    else { const c=RM3.cam, gy=RM3.hAt?Math.max(0,RM3.hAt(rm3MX(c.tx),rm3MY(c.tz))):0; const tgt=new THREE.Vector3(c.tx, gy, c.tz);
      cam.position.set(c.tx+c.dist*Math.sin(c.yaw)*Math.cos(c.pitch), gy+c.dist*Math.sin(c.pitch), c.tz+c.dist*Math.cos(c.yaw)*Math.cos(c.pitch)); const ground=RM3.hAt?RM3.hAt(rm3MX(cam.position.x),rm3MY(cam.position.z)):0; if(cam.position.y<ground+0.25) cam.position.y=ground+0.25; cam.lookAt(tgt); }
    V.render();
    // Labels projizieren
    const Wd=V.w, Hd=V.h, dist=RM3.mode==='sv'?2:RM3.mode==='drive'?6:RM3.cam.dist; let shown=0;
    const lodMax=dist>60?0:dist>18?1:2; const svP=RM3.mode==='sv'&&RM3.sv?[RM3.sv.x,RM3.sv.y]:null; const fl=new Set(((W&&W.flood)||[]).map(f=>f.n));
    RM3.labels.forEach(L=>{ const isF=L.el.dataset.flood; if((isF && !fl.has(isF)) || (!isF && (L.lod>lodMax || (L.lod===0 && dist<14))) || (svP && Math.hypot(L.x-svP[0],L.y-svP[1])>140)){ if(L.vis){ L.el.style.display='none'; L.vis=false; } return; }
      const y=(RM3.hAt?Math.max(0,RM3.hAt(L.x,L.y)):0)+(L.lod===2?0.45:0.9); rm3V.set(rm3X(L.x),y,rm3Z(L.y)).project(cam);
      const ok=rm3V.z<1 && rm3V.x>-1.1 && rm3V.x<1.1 && rm3V.y>-1.1 && rm3V.y<1.1 && (L.lod<2 || shown<70);
      if(!ok){ if(L.vis){ L.el.style.display='none'; L.vis=false; } return; } if(L.lod===2) shown++;
      if(!L.vis){ L.el.style.display=''; L.vis=true; } L.el.style.transform='translate('+((rm3V.x*0.5+0.5)*Wd).toFixed(1)+'px,'+((1-(rm3V.y*0.5+0.5))*Hd).toFixed(1)+'px)'; }); }
  // ---------- Gesten: Zoom am Fingerpunkt, Zwei-Finger-Verschieben, Drehen erst ab Schwelle ----------
  function rm3Bind(){ const cv=RM3.V.canvas, P=new Map(); let drag=null, g2=null;
    const THREE=DP3.THREE, ray=new THREE.Raycaster(), ndc=new THREE.Vector2(), plane=new THREE.Plane(new THREE.Vector3(0,1,0),0), hitV=new THREE.Vector3();
    const pick=(px,py)=>{ const r=cv.getBoundingClientRect(); ndc.set((px-r.left)/r.width*2-1, -((py-r.top)/r.height)*2+1); ray.setFromCamera(ndc, RM3.V.camera); const objs=[RM3.bld, RM3.terr].filter(Boolean); const h=ray.intersectObjects(objs, false)[0]; return h||null; };
    // Bodenpunkt unter dem Bildschirmpunkt – mit der Kamera, die sich aus RM3.cam ergibt
    const camFrom=(c)=>{ const cam=RM3.V.camera.clone(); const gy=RM3.hAt?Math.max(0,RM3.hAt(rm3MX(c.tx),rm3MY(c.tz))):0; cam.position.set(c.tx+c.dist*Math.sin(c.yaw)*Math.cos(c.pitch), gy+c.dist*Math.sin(c.pitch), c.tz+c.dist*Math.cos(c.yaw)*Math.cos(c.pitch)); cam.lookAt(c.tx, gy, c.tz); cam.updateMatrixWorld(true); plane.constant=-gy; return cam; };
    const ground=(c,px,py)=>{ const r=cv.getBoundingClientRect(); ndc.set((px-r.left)/r.width*2-1, -((py-r.top)/r.height)*2+1); ray.setFromCamera(ndc, camFrom(c)); return ray.ray.intersectPlane(plane, hitV)?hitV.clone():null; };
    const clampT=c=>{ c.tx=Math.max(-45,Math.min(45,c.tx)); c.tz=Math.max(-65,Math.min(65,c.tz)); };
    const zoomAt=(px,py,f)=>{ const c=RM3.cam; DP3.T3.gsap.killTweensOf(c); const before=ground(c,px,py); c.dist=Math.max(1.2,Math.min(160,c.dist*f)); if(RM3.auto) c.pitch=rm3AutoPitch(c.dist); const after=ground(c,px,py); if(before && after){ c.tx+=before.x-after.x; c.tz+=before.z-after.z; clampT(c); } };
    cv.addEventListener('pointerdown', e=>{ try{ cv.setPointerCapture(e.pointerId); }catch(_){} P.set(e.pointerId,[e.clientX,e.clientY]);
      if(P.size===1){ drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:Date.now(),moved:false,btn:e.button}; g2=null; }
      else if(P.size===2){ drag=null; const v=[...P.values()]; g2={d:Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1]), a:Math.atan2(v[1][1]-v[0][1],v[1][0]-v[0][0]), m:[(v[0][0]+v[1][0])/2,(v[0][1]+v[1][1])/2], rot:false, acc:0, my:(v[0][1]+v[1][1])/2}; DP3.T3.gsap.killTweensOf(RM3.cam); } });
    cv.addEventListener('pointermove', e=>{ if(!P.has(e.pointerId)) return; P.set(e.pointerId,[e.clientX,e.clientY]); const c=RM3.cam;
      if(RM3.mode==='drive'){ if(P.size>=2 && g2){ const v=[...P.values()], d=Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1]); if(RM3.dcam) RM3.dcam.dist=Math.max(1.2,Math.min(9,RM3.dcam.dist*g2.d/d)); g2.d=d; } else if(drag && RM3.dcam && RM3.dcam.yaw!=null){ RM3.dcam.yaw+=(e.clientX-drag.x)*0.008; drag.x=e.clientX; } return; }
      if(P.size>=2 && g2){ const v=[...P.values()], d=Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1]), a=Math.atan2(v[1][1]-v[0][1],v[1][0]-v[0][0]), m=[(v[0][0]+v[1][0])/2,(v[0][1]+v[1][1])/2];
        if(RM3.mode==='sv'){ const cm=RM3.V.camera; cm.fov=Math.max(30,Math.min(85,cm.fov*g2.d/d)); cm.updateProjectionMatrix(); g2.d=d; return; }
        // 1) Verschieben: Punkt unter der alten Fingermitte bleibt unter der neuen
        const p0=ground(c,g2.m[0],g2.m[1]), p1=ground(c,m[0],m[1]); if(p0 && p1){ c.tx+=p0.x-p1.x; c.tz+=p0.z-p1.z; clampT(c); }
        // 2) Zoom an der Fingermitte
        if(g2.d>0 && d>0) zoomAt(m[0],m[1], g2.d/d);
        // 3) Drehen erst ab ~10°
        let da=a-g2.a; while(da>Math.PI) da-=2*Math.PI; while(da<-Math.PI) da+=2*Math.PI; g2.acc+=da; if(!g2.rot && Math.abs(g2.acc)>0.17) g2.rot=true;
        if(g2.rot){ const q0=ground(c,m[0],m[1]); c.yaw-=da; const q1=ground(c,m[0],m[1]); if(q0&&q1){ c.tx+=q0.x-q1.x; c.tz+=q0.z-q1.z; clampT(c); } }
        g2.d=d; g2.a=a; g2.m=m; return; }
      if(!drag) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y; const px=drag.x, py=drag.y; drag.x=e.clientX; drag.y=e.clientY; if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>6) drag.moved=true; if(!drag.moved) return;
      if(RM3.mode==='sv'){ const S=RM3.sv; S.yaw+=dx*0.006; S.pitch=Math.max(-0.9,Math.min(0.7,S.pitch+dy*0.004)); return; }
      if(drag.btn===2 || e.shiftKey){ c.yaw-=dx*0.006; c.pitch=Math.max(0.12,Math.min(1.45,c.pitch+dy*0.004)); RM3.auto=false; return; }
      // Ein-Finger-Verschieben: Bodenpunkt folgt dem Finger
      const p0=ground(c,px,py), p1=ground(c,e.clientX,e.clientY); if(p0 && p1){ c.tx+=p0.x-p1.x; c.tz+=p0.z-p1.z; clampT(c); } });
    const up=e=>{ if(!P.has(e.pointerId)) return; P.delete(e.pointerId); if(P.size<2) g2=null;
      if(P.size===1){ const v=[...P.values()][0]; drag={x:v[0],y:v[1],sx:v[0],sy:v[1],t:0,moved:true,btn:0}; return; }
      if(drag && !drag.moved && Date.now()-drag.t<450 && P.size===0 && RM3.mode!=='drive'){ const h=pick(e.clientX,e.clientY);
        if(h){ const mx=rm3MX(h.point.x), my=rm3MY(h.point.z);
          if(RM3.mode==='sv'){ rm3SvWalk(mx,my); }
          else if(h.object===RM3.bld && h.instanceId!=null){ const b=RM3.bldList[h.instanceId]; if(b && b.id){ rm3Fly(b.x,b.y,6,0.62); reSelect(b.id); } } } }
      if(P.size===0) drag=null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e=>e.preventDefault());
    cv.addEventListener('wheel', e=>{ e.preventDefault(); if(RM3.mode==='sv'){ const cm=RM3.V.camera; cm.fov=Math.max(30,Math.min(85,cm.fov*(e.deltaY>0?1.08:0.93))); cm.updateProjectionMatrix(); return; } if(RM3.mode==='drive'){ if(RM3.dcam) RM3.dcam.dist=Math.max(1.2,Math.min(9,RM3.dcam.dist*(e.deltaY>0?1.12:0.89))); return; } zoomAt(e.clientX, e.clientY, e.deltaY>0?1.12:0.89); }, {passive:false});
    cv.addEventListener('dblclick', e=>{ const h=pick(e.clientX,e.clientY); if(h && RM3.mode==='orbit'){ const mx=rm3MX(h.point.x), my=rm3MY(h.point.z); rm3Fly(mx,my,Math.max(4,RM3.cam.dist*0.45),rm3AutoPitch(Math.max(4,RM3.cam.dist*0.45))); } });
    el('rm3Sv').onclick=ev=>{ ev.stopPropagation(); if(RM3.mode==='sv'){ rm3SvExit(); return; } rm3SvEnter(rm3MX(RM3.cam.tx), rm3MY(RM3.cam.tz)); try{ sfxTap(); }catch(e){} };
    el('rm3Ov').onclick=ev=>{ ev.stopPropagation(); if(RM3.mode==='sv') rm3SvExit(); if(RM3.mode==='drive') RM3.mode='orbit'; RM3.auto=true; DP3.T3.gsap.to(RM3.cam,{tx:0, tz:0, dist:120, pitch:1.1, yaw:0.2, duration:1.4, ease:'power2.inOut'}); try{ sfxTap(); }catch(e){} };
    el('rm3Cam').onclick=ev=>{ ev.stopPropagation(); if(RM3.mode==='drive'){ RM3.mode='orbit'; const c=RM3.cam; c.dist=Math.max(c.dist,18); c.pitch=rm3AutoPitch(c.dist); reLine('🛰️ Übersicht – 🎥 tippen für die Verfolger-Kamera'); } else if(typeof RE!=='undefined' && RE.drive){ RM3.mode='drive'; RM3.dcam={yaw:null, dist:3.2}; RM3.dpos=null; reLine('🎥 Verfolger-Kamera'); } try{ sfxTap(); }catch(e){} };
    el('rm3SvBar').querySelectorAll('[data-sv]').forEach(b=>b.onclick=ev=>{ ev.stopPropagation(); const S=RM3.sv; if(!S) return; const a=b.dataset.sv;
      if(a==='x') rm3SvExit(); else if(a==='l') DP3.T3.gsap.to(S,{yaw:S.yaw+Math.PI/4, duration:0.4}); else if(a==='r') DP3.T3.gsap.to(S,{yaw:S.yaw-Math.PI/4, duration:0.4});
      else { const step=26; rm3SvWalk(S.x+Math.sin(S.yaw)*step, S.y+Math.cos(S.yaw)*step); } try{ sfxTap(); }catch(e){} }); }

