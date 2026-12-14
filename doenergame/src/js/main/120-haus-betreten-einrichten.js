  // ================= Haus betreten & einrichten =================
  const RE_RW=10, RE_RH=14;
  const RE_FLOORS=[{n:'Eiche',c:'#c8955a',t:'wood'},{n:'Nuss',c:'#7a4a2a',t:'wood'},{n:'Marmor',c:'#eceae6',t:'marble'},{n:'Onyx',c:'#2b2b30',t:'marble'},{n:'Fliese',c:'#f2f4f6',t:'tile'},{n:'Blau',c:'#5aa9e6',t:'tile'},{n:'Teppich rot',c:'#b23a48',t:'carpet'},{n:'Teppich beige',c:'#d8c7a8',t:'carpet'},
    {n:'Beton',c:'#9a9a9a',t:'concrete'},{n:'Rasen',c:'#5fae4a',t:'grass'},{n:'Sand',c:'#e7d29c',t:'sand'},{n:'Schach',c:'#eeeeee',t:'checker'},{n:'Rosa',c:'#ffb6d5',t:'plain'},{n:'Lila',c:'#9b7bea',t:'plain'},{n:'Gold',c:'#e9c046',t:'marble'},{n:'Pool',c:'#3cc6e6',t:'water'}];
  const RE_WALLC=['#f2ede4','#2d3142','#b5523b','#8fb8de','#f7c6d9','#3f6b4f','#1a1a1a','#e9c046'];
  const RE_FURN=[
    {k:'W',i:'🧱',n:'Wand',p:300,cat:'bau'},{k:'D',i:'🚪',n:'Tür',p:800,cat:'bau'},{k:'L',i:'💡',n:'Lampe',p:500,cat:'bau'},{k:'P',i:'🪴',n:'Pflanze',p:300,cat:'bau'},{k:'E',i:'🌴',n:'Palme',p:900,cat:'bau'},{k:'R',i:'📚',n:'Regal',p:1000,cat:'bau'},{k:'I',i:'🖼️',n:'Dein Bild',p:0,cat:'bau'},
    {k:'B',i:'🛏️',n:'Bett',p:2500,cat:'wohnen'},{k:'S',i:'🛋️',n:'Sofa',p:3000,cat:'wohnen'},{k:'V',i:'📺',n:'TV',p:4000,cat:'wohnen'},{k:'C',i:'🪑',n:'Stuhl',p:400,cat:'wohnen'},{k:'T',i:'🍽️',n:'Esstisch',p:1200,cat:'wohnen'},{k:'F',i:'🔥',n:'Kamin',p:6000,cat:'wohnen'},{k:'h',i:'🐶',n:'Hund',p:2000,cat:'wohnen'},{k:'c',i:'🐱',n:'Katze',p:1500,cat:'wohnen'},
    {k:'K',i:'🧊',n:'Kühlschrank',p:2000,cat:'kueche'},{k:'H',i:'🍳',n:'Herd',p:2500,cat:'kueche'},{k:'d',i:'🥙',n:'Dönerspieß',p:1000,cat:'kueche'},{k:'A',i:'🛁',n:'Badewanne',p:4000,cat:'kueche'},{k:'O',i:'🚽',n:'WC',p:900,cat:'kueche'},{k:'U',i:'🚿',n:'Dusche',p:2000,cat:'kueche'},{k:'j',i:'🧺',n:'Waschmaschine',p:1500,cat:'kueche'},
    {k:'G',i:'🖥️',n:'Gaming-PC',p:8000,cat:'fun'},{k:'X',i:'🕹️',n:'Arcade',p:7000,cat:'fun'},{k:'N',i:'🎹',n:'Klavier',p:15000,cat:'fun'},{k:'J',i:'🎧',n:'DJ-Pult',p:9000,cat:'fun'},{k:'m',i:'🎤',n:'Mikrofon',p:3000,cat:'fun'},{k:'Q',i:'🐠',n:'Aquarium',p:6000,cat:'fun'},{k:'k',i:'⚽',n:'Kicker',p:3000,cat:'fun'},{k:'M',i:'🏋️',n:'Gym',p:5000,cat:'fun'},{k:'Y',i:'🏆',n:'Pokal',p:5000,cat:'fun'},{k:'Z',i:'💰',n:'Tresor',p:12000,cat:'fun'},{k:'s',i:'🎮',n:'Konsole',p:2500,cat:'fun'}
  ];
  const RE_FURNK={}; RE_FURN.forEach(x=>RE_FURNK[x.k]=x);
  const RE_FCATS=[['wohnen','🛋️ Wohnen'],['kueche','🍳 Küche & Bad'],['fun','🎮 Fun'],['bau','🧱 Bau & Deko']];
  const RE_PIX=['#000000','#1d2b53','#7e2553','#008751','#ab5236','#5f574f','#c2c3c7','#fff1e8','#ff004d','#ffa300','#ffec27','#00e436','#29adff','#83769c','#ff77a8','#ffccaa'];
  function reIntDefault(seed, theme){
    const r=reRng(seed||1), f=Array(RE_RW*RE_RH).fill('0'), it=Array(RE_RW*RE_RH).fill('.'), set=(x,y,c)=>{ it[y*RE_RW+x]=c; }, fl=(x0,y0,x1,y1,c)=>{ for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++) f[y*RE_RW+x]=c; };
    const lux=theme==='beast'||theme==='madison'||theme==='kai'||theme==='drake'||theme==='travis'||theme==='sabrina';
    // Wohnzimmer oben, Schlafzimmer unten links, Bad unten rechts
    fl(0,0,9,6, lux?'2':(r()<.5?'0':'1')); fl(0,8,5,13, theme==='madison'||theme==='sabrina'?'c':theme==='drake'?'3':(r()<.5?'7':'6')); fl(7,8,9,13,'4');
    for(let x=0;x<RE_RW;x++) if(x!==3) set(x,7,'W'); set(3,7,'D'); for(let y=8;y<RE_RH;y++) if(y!==10) set(6,y,'W'); set(6,10,'D');
    set(0,0,'L'); set(2,0,'V'); set(1,2,'S'); set(2,2,'S'); set(3,2,'S'); set(0,6,'P'); set(9,6,'P');
    set(8,0,'H'); set(9,0,'K'); set(7,3,'T'); set(6,3,'C'); set(8,3,'C');
    set(1,9,'B'); set(2,9,'B'); set(0,13,'L'); set(5,13,'P'); set(4,8,'R');
    set(8,9,'A'); set(9,13,'O'); set(7,13,'U'); set(9,8,'j');
    if(theme==='speed'){ set(4,4,'k'); set(5,0,'Y'); set(6,0,'Y'); set(4,0,'G'); set(5,5,'s'); fl(3,3,6,6,'9'); set(3,12,'h'); }
    if(theme==='beast'){ set(4,4,'Z'); set(5,4,'Z'); set(4,0,'X'); set(5,0,'X'); set(6,6,'Q'); set(0,4,'N'); fl(3,3,6,6,'e'); set(3,11,'Y'); }
    if(theme==='kai'){ set(4,0,'G'); set(5,0,'G'); set(5,4,'J'); set(3,5,'s'); set(6,5,'m'); fl(3,3,6,6,'d'); set(3,11,'h'); }
    if(theme==='madison'){ set(4,4,'N'); set(5,5,'m'); set(6,4,'J'); set(0,4,'E'); set(3,11,'c'); fl(3,3,6,6,'c'); }
    if(theme==='clix'){ set(3,4,'G'); set(4,4,'G'); set(5,4,'G'); set(6,4,'G'); set(3,5,'C'); set(4,5,'C'); set(5,5,'C'); set(6,5,'C'); set(0,4,'M'); fl(2,3,7,6,'3'); }
    if(theme==='marlon'){ set(0,4,'M'); set(4,0,'G'); set(5,5,'s'); set(4,4,'k'); set(5,0,'Y'); fl(3,3,6,6,'9'); set(3,11,'h'); }
    if(theme==='sabrina'){ set(4,4,'N'); set(5,5,'m'); set(0,4,'P'); set(5,0,'Y'); set(6,6,'R'); fl(3,3,6,6,'c'); set(3,11,'c'); }
    if(theme==='travis'){ set(4,4,'J'); set(5,5,'m'); set(0,4,'E'); set(5,0,'Y'); set(6,6,'Z'); fl(3,3,6,6,'8'); set(3,11,'X'); }
    if(theme==='drake'){ set(0,4,'N'); set(4,4,'F'); set(5,0,'Y'); set(6,0,'Y'); set(6,6,'Z'); fl(3,3,6,6,'e'); set(3,11,'Y'); }
    if(!theme && r()<.5) set(4,5,'h');
    return {f:f.join(''), i:it.join(''), a:'', w:theme==='kai'||theme==='clix'||theme==='marlon'?1:theme==='speed'?2:theme==='madison'?4:theme==='sabrina'?3:theme==='drake'?6:theme==='travis'?2:0};
  }
  function reFloorDraw(g, code, x, y, T, i, j){
    const F=RE_FLOORS[parseInt(code,16)||0]||RE_FLOORS[0], c=F.c; g.fillStyle=c; g.fillRect(x,y,T,T);
    const h=(i*31+j*17)%7;
    switch(F.t){
      case 'wood': g.fillStyle='rgba(0,0,0,.12)'; for(let k=1;k<4;k++) g.fillRect(x,y+k*T/4,T,1); g.fillStyle='rgba(255,255,255,.08)'; g.fillRect(x+((h*7)%T),y,1,T/4); break;
      case 'marble': g.strokeStyle=F.n==='Onyx'?'rgba(255,255,255,.12)':'rgba(0,0,0,.08)'; g.lineWidth=1; g.beginPath(); g.moveTo(x+h*2,y); g.quadraticCurveTo(x+T/2,y+T/2,x+T-h,y+T); g.stroke(); g.fillStyle='rgba(0,0,0,.06)'; g.fillRect(x,y,T,1); g.fillRect(x,y,1,T); break;
      case 'tile': g.fillStyle='rgba(0,0,0,.1)'; g.fillRect(x,y,T,1); g.fillRect(x,y,1,T); g.fillRect(x,y+T/2,T,1); g.fillRect(x+T/2,y,1,T); break;
      case 'carpet': g.fillStyle='rgba(255,255,255,.06)'; for(let k=0;k<T;k+=3) g.fillRect(x+k,y,1,T); break;
      case 'concrete': g.fillStyle='rgba(0,0,0,.08)'; g.fillRect(x+h*3%T,y+h*5%T,2,2); g.fillRect(x,y,T,1); break;
      case 'grass': g.fillStyle='rgba(0,80,0,.18)'; for(let k=0;k<6;k++) g.fillRect(x+((h+k*5)%T),y+((h*3+k*7)%T),1,3); break;
      case 'sand': g.fillStyle='rgba(150,110,40,.15)'; for(let k=0;k<5;k++) g.fillRect(x+((h+k*7)%T),y+((h*5+k*3)%T),1.5,1.5); break;
      case 'checker': g.fillStyle='#222'; g.fillRect(x,y,T/2,T/2); g.fillRect(x+T/2,y+T/2,T/2,T/2); break;
      case 'water': g.fillStyle='rgba(255,255,255,.35)'; g.fillRect(x+T*.2,y+T*.3,T*.3,1.5); g.fillRect(x+T*.5,y+T*.7,T*.3,1.5); g.fillStyle='rgba(0,60,120,.15)'; g.fillRect(x,y,T,2); break;
    }
  }
  function reArtDraw(g, a, x, y, sz){ g.fillStyle='#fff'; g.fillRect(x,y,sz,sz); if(!a) return; const p=sz/16; for(let j=0;j<16;j++) for(let i=0;i<16;i++){ const c=a[j*16+i]; if(!c||c==='.') continue; g.fillStyle=RE_PIX[parseInt(c,16)]; g.fillRect(x+i*p, y+j*p, p+.3, p+.3); } }
  function reRoomDraw(g, I, T, t){
    const W=RE_RW*T, H=RE_RH*T, b=Math.max(6,T*0.35), wc=RE_WALLC[I.w||0]||RE_WALLC[0];
    g.fillStyle='#111'; g.fillRect(0,0,W+2*b,H+2*b);
    g.fillStyle=wc; g.fillRect(0,0,W+2*b,H+2*b); g.fillStyle='rgba(0,0,0,.25)'; g.fillRect(b-2,b-2,W+4,H+4);
    g.save(); g.translate(b,b);
    for(let j=0;j<RE_RH;j++) for(let i=0;i<RE_RW;i++) reFloorDraw(g, I.f[j*RE_RW+i], i*T, j*T, T, i, j);
    // Schatten der Außenwand
    const sg=g.createLinearGradient(0,0,0,T*0.5); sg.addColorStop(0,'rgba(0,0,0,.28)'); sg.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=sg; g.fillRect(0,0,W,T*0.5);
    for(let j=0;j<RE_RH;j++) for(let i=0;i<RE_RW;i++){
      const k=I.i[j*RE_RW+i]; if(!k||k==='.') continue; const x=i*T, y=j*T;
      if(k==='W'){ g.fillStyle='rgba(0,0,0,.3)'; g.fillRect(x+2,y+3,T,T); g.fillStyle=wc; g.fillRect(x,y,T,T); g.fillStyle='rgba(255,255,255,.22)'; g.fillRect(x,y,T,T*0.22); g.fillStyle='rgba(0,0,0,.15)'; g.fillRect(x,y+T-2,T,2); continue; }
      if(k==='D'){ g.fillStyle='#8a5a2b'; g.fillRect(x+T*.1,y+T*.42,T*.8,T*.16); g.strokeStyle='rgba(138,90,43,.6)'; g.setLineDash([2,2]); g.beginPath(); g.arc(x+T*.1,y+T*.5,T*.8,-Math.PI/2,0); g.stroke(); g.setLineDash([]); continue; }
      g.fillStyle='rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x+T/2,y+T*.78,T*.36,T*.14,0,0,Math.PI*2); g.fill();
      if(k==='I'){ const sz=T*.78, ox=x+(T-sz)/2, oy=y+(T-sz)/2-T*.04; g.fillStyle='#c79b2b'; g.fillRect(ox-2,oy-2,sz+4,sz+4); reArtDraw(g, I.a, ox, oy, sz); continue; }
      const it=RE_FURNK[k]; if(!it) continue; g.fillStyle='#000'; const bob=(k==='h'||k==='c'||k==='Q')?Math.sin((t||0)/300+i+j)*T*0.04:0;
      g.font=reEmojiFont(T*0.74); g.textAlign='center'; g.textBaseline='middle'; g.fillText(it.i, x+T/2, y+T/2+bob);
      if(k==='L'){ g.save(); g.globalCompositeOperation='lighter'; const lg=g.createRadialGradient(x+T/2,y+T/2,1,x+T/2,y+T/2,T*1.8); lg.addColorStop(0,'rgba(255,220,120,.25)'); lg.addColorStop(1,'rgba(255,220,120,0)'); g.fillStyle=lg; g.fillRect(x-T*2,y-T*2,T*5,T*5); g.restore(); }
    }
    g.restore();
    const vg=g.createRadialGradient((W+2*b)/2,(H+2*b)/2,Math.min(W,H)*0.35,(W+2*b)/2,(H+2*b)/2,Math.max(W,H)*0.8); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.25)'); g.fillStyle=vg; g.fillRect(0,0,W+2*b,H+2*b);
  }
  function reIntOf(p){
    const ok=I=>I && I.f && I.f.length===RE_RW*RE_RH && I.i && I.i.length===RE_RW*RE_RH;
    const o=re.owned[p.id]; if(o){ if(!ok(o.int)) o.int=reIntDefault(p.seed); return o.int; }
    const es=RE.estates[p.id]; if(es && ok(es.int)) return es.int;
    return reIntDefault(p.seed);
  }