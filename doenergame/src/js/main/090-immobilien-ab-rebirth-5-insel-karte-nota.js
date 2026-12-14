  // ================= IMMOBILIEN (ab Rebirth 5) – Insel-Karte, Notar, Bauen, Handel, Multiplayer =================
  const RE_W=700, RE_H=1100;
  const reRng = seed=>fbRng(seed);
  const reMMSS = ms=>{ ms=Math.max(0,Math.round(ms/1000)); return Math.floor(ms/60)+':'+String(ms%60).padStart(2,'0'); };
  // ---- Insel-Geometrie: hoch statt breit – oben Wüste, Mitte See & Wald, unten City & Strände ----
  const RE_COAST=[[150,92],[230,62],[330,48],[430,52],[520,66],[590,100],[628,160],[622,230],[600,290],[612,350],[640,410],[636,470],[606,520],[612,580],[644,640],[656,710],[650,790],[630,860],[592,910],[536,940],[470,952],[410,942],[352,958],[292,950],[238,920],[190,884],[150,836],[118,780],[100,716],[112,654],[140,600],[126,540],[96,480],[84,410],[94,340],[78,270],[88,200],[110,140]];
  const RE_BARRIER=[[672,598],[684,596],[695,660],[701,740],[699,820],[691,890],[677,930],[667,928],[677,890],[685,820],[687,740],[681,660]];
  const RE_MADERA=[[578,1012],[612,996],[646,1006],[654,1032],[636,1058],[600,1062],[578,1044]];
  const RE_KEYS=[[262,980,15,7],[228,995,14,6],[196,1008,15,6],[164,1020,13,6],[132,1032,14,6],[100,1044,13,5],[64,1058,18,8]];
  const RE_LAKE=[[300,382],[340,358],[392,360],[430,380],[436,414],[408,446],[356,454],[312,438],[296,412]];
  const RE_CITY=[[300,728],[420,700],[540,716],[584,800],[562,880],[482,918],[362,920],[292,880],[280,800]];
  const RE_DESERT=[[60,40],[480,30],[470,190],[400,290],[270,330],[110,330],[60,200]];
  function reSmooth(pts, closed, jit, seed){
    let P=pts.map(p=>[p[0],p[1]]);
    if(jit){ const r=reRng(seed||7), out=[]; for(let i=0;i<P.length;i++){ const a=P[i], b=P[(i+1)%P.length]; out.push(a); if(!closed && i===P.length-1) break; const m=[(a[0]+b[0])/2+(r()-0.5)*jit, (a[1]+b[1])/2+(r()-0.5)*jit]; out.push(m); } P=out; }
    const n=P.length, g=i=>P[closed?((i%n)+n)%n:Math.max(0,Math.min(n-1,i))];
    let d='M'+P[0][0].toFixed(1)+' '+P[0][1].toFixed(1);
    for(let i=0;i<(closed?n:n-1);i++){ const p0=g(i-1), p1=g(i), p2=g(i+1), p3=g(i+2);
      const c1=[p1[0]+(p2[0]-p0[0])/6, p1[1]+(p2[1]-p0[1])/6], c2=[p2[0]-(p3[0]-p1[0])/6, p2[1]-(p3[1]-p1[1])/6];
      d+=' C'+c1[0].toFixed(1)+' '+c1[1].toFixed(1)+' '+c2[0].toFixed(1)+' '+c2[1].toFixed(1)+' '+p2[0].toFixed(1)+' '+p2[1].toFixed(1); }
    return d+(closed?' Z':'');
  }
  let RE_COAST_D=reSmooth(RE_COAST,true,8,11); const RE_BAR_D=reSmooth(RE_BARRIER,true,2,5), RE_MAD_D=reSmooth(RE_MADERA,true,3,9), RE_LAKE_D=reSmooth(RE_LAKE,true,5,3), RE_CITY_D=reSmooth(RE_CITY,true,10,4);
  function reInPoly(x,y,P){ let c=false; for(let i=0,j=P.length-1;i<P.length;j=i++){ const a=P[i], b=P[j]; if(((a[1]>y)!==(b[1]>y)) && (x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])) c=!c; } return c; }
  const reOnLand = (x,y)=>(reInPoly(x,y,RE_COAST) && !reInPoly(x,y,RE_LAKE)) || reInPoly(x,y,RE_BARRIER) || reInPoly(x,y,RE_MADERA) || RE_KEYS.some(k=>((x-k[0])/k[2])**2+((y-k[1])/k[3])**2<1);
  // ---- Straßennetz ----
  const RE_NODES = {
    A:[220,170,'Dubai'], B:[360,112,'Wüstenpass'], T:[520,190,'Blacky Hilly'], D:[560,320,'Nordtor'], C:[380,334,'Madison~sea'], K:[170,330,'Westpass'],
    J:[300,520,'Kreuz Everglow'], L:[170,700,'Vertiy'], I:[560,440,'Airport'], M:[505,585,'Golfclub'], E:[580,650,'Monaco'], F:[420,790,'Jeyko'],
    G:[440,890,'Jeyko Süd'], H:[230,862,'Tokio Hafen'], P:[688,770,'Miami Beach'], Q:[682,650,'North Miami'], R:[688,880,'South Miami'], N:[272,930,'Ibiza-Brücke'],
    O:[132,1032,'Ibiza'], S:[606,1028,'Madera']
  };
  const RE_EDGES=[['A','B',2],['B','T',2],['T','D',1],['B','C',1],['C','D',1],['A','K',1],['K','C',1],['K','J',1],['C','J',1],['D','I',2],['J','I',1],['J','L',1],['I','M',2],['M','E',1],['E','F',1],['J','F',2],['M','F',2],['L','H',1],['H','F',1],['F','G',2],['G','H',1],['E','Q',1,1],['Q','P',1],['P','R',1],['F','P',2,1],['G','S',1,1],['H','N',1],['N','O',1,1],['I','Q',1]];
  const RE_ADJ={}; RE_EDGES.forEach(([a,b])=>{ (RE_ADJ[a]=RE_ADJ[a]||[]).push(b); (RE_ADJ[b]=RE_ADJ[b]||[]).push(a); });
  const reDist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  function reRoute(from, to){
    const dist={}, prev={}, Q=new Set(Object.keys(RE_NODES)); Object.keys(RE_NODES).forEach(k=>dist[k]=Infinity); dist[from]=0;
    while(Q.size){ let u=null; Q.forEach(k=>{ if(u===null||dist[k]<dist[u]) u=k; }); Q.delete(u); if(u===to) break;
      (RE_ADJ[u]||[]).forEach(v=>{ const d=dist[u]+reDist(RE_NODES[u],RE_NODES[v]); if(d<dist[v]){ dist[v]=d; prev[v]=u; } }); }
    const path=[]; let c=to; while(c){ path.unshift(c); if(c===from) break; c=prev[c]; }
    return path[0]===from ? path : [from,to];
  }
  function reNearest(x,y){ let b=null, bd=1e9; for(const k in RE_NODES){ const d=Math.hypot(RE_NODES[k][0]-x, RE_NODES[k][1]-y); if(d<bd){ bd=d; b=k; } } return b; }
  // ---- Apps auf der Karte ----
  const RE_POIS=[
    {app:'doener', i:'🥙', n:'Dönerladen', x:418, y:768, g:'g-doener'},
    {app:'fussball', i:'🏟️', n:'Stadion', x:330, y:742, g:'g-fussball'},
    {app:'casino', i:'🎰', n:'Casino', x:692, y:704, g:'g-casino'},
    {app:'trading', i:'📈', n:'Börse', x:458, y:808, g:'g-trading'},
    {app:'tipico', i:'⚽', n:'Wettbüro', x:470, y:858, g:'g-tipico'},
    {app:'mobile', i:'🚘', n:'Autohaus', x:528, y:742, g:'g-mobile'},
    {app:'musiker', i:'🎤', n:'Musikstudio', x:572, y:690, g:'g-musiker'},
    {app:'influencer', i:'🎥', n:'Creator House', x:694, y:812, g:'g-influencer'},
    {app:'import', i:'📦', n:'Hafen', x:212, y:884, g:'g-import'},
    {app:'vinted', i:'🛍️', n:'Mall', x:362, y:788, g:'g-vinted'},
    {app:'paypal', i:'🅿️', n:'Bank', x:396, y:818, g:'g-paypal'},
    {app:'weg', i:'🧭', n:'Business Park', x:506, y:800, g:'g-weg'},
    {app:'knast', i:'⛓️', n:'Gefängnis', x:120, y:430, g:'g-knast'},
    {app:'darkweb', i:'🧅', n:'???', x:246, y:592, g:'g-darkweb'}
  ];
  // ---- Aktivitäten (nur vor Ort startbar) ----
  const RE_ACTS=[
    {id:'f_pier', kind:'fish', i:'🎣', n:'Miami Pier', x:708, y:846, water:'sea'},
    {id:'f_lake', kind:'fish', i:'🎣', n:'Madison~sea Steg', x:384, y:452, water:'lake'},
    {id:'f_reef', kind:'fish', i:'🎣', n:'Ibiza Riff', x:98, y:1030, water:'reef'},
    {id:'f_port', kind:'fish', i:'🎣', n:'Tokio Kai', x:192, y:900, water:'harbor'},
    {id:'golf', kind:'golf', i:'⛳', n:'Royal Golf Club', x:508, y:560}
  ];
  // ---- Berühmte Häuser ----
  const RE_FAMOUS=[
    {id:'fm_speed', n:'IShowSpeed', yt:'IShowSpeed', x:690, y:748, d:'beach', tag:'Streamer · ⚽ Fußball-Fan', c1:'#ff2d55', c2:'#111', mc:{w:12, fl:3, wall:'r', acc:'k', roof:'flat', win:'w', neon:'n', pool:1}, theme:'speed'},
    {id:'fm_beast', n:'MrBeast', yt:'MrBeast', x:520, y:146, d:'mount', tag:'YouTuber · Mega-Challenges', c1:'#2f80ff', c2:'#fff', mc:{w:18, fl:3, wall:'q', acc:'u', roof:'gable', win:'w', gold:1, pool:1}, theme:'beast'},
    {id:'fm_kai', n:'Kai Cenat', yt:'KaiCenat', x:444, y:842, d:'dt', tag:'Streamer · Jeyko', c1:'#8b5cf6', c2:'#0b0b10', mc:{w:8, fl:4, wall:'k', acc:'n', roof:'flat', win:'w', tower:1}, theme:'kai'},
    {id:'fm_madison', n:'Madison Beer', yt:'MadisonBeer', x:352, y:344, d:'lake', tag:'Sängerin · Villa am See', c1:'#ff8fc7', c2:'#fff', mc:{w:14, fl:2, wall:'m', acc:'h', roof:'terrace', win:'w', pool:1, pink:1}, theme:'madison', g:'f'},
    {id:'fm_clix', n:'Clix', yt:'Clix', x:606, y:700, d:'palm', tag:'Fortnite-Pro · Gaming-House', c1:'#00d4ff', c2:'#0b1020', mc:{w:13, fl:2, wall:'k', acc:'u', roof:'shed', win:'w', neon:'t'}, theme:'clix'},
    {id:'fm_marlon', n:'Marlon', yt:'marlon3lg', x:650, y:772, d:'beach', tag:'Streamer · IRL & Basketball 🏀', c1:'#ff9f1c', c2:'#111', mc:{w:11, fl:2, wall:'m', acc:'k', roof:'flat', win:'w', neon:'n', pool:1}, theme:'marlon'},
    {id:'fm_sabrina', n:'Sabrina Carpenter', yt:'sabrinacarpenter', x:514, y:611, d:'palm', tag:'Popstar · Espresso ☕', c1:'#ff6fae', c2:'#fff', mc:{w:13, fl:2, wall:'m', acc:'h', roof:'gable', win:'w', pink:1, pool:1}, theme:'sabrina', g:'f'},
    {id:'fm_travis', n:'Travis Scott', yt:'travisscott', x:324, y:92, d:'sand', tag:'Rapper · Cactus Jack 🌵', c1:'#8a5a2b', c2:'#111', mc:{w:15, fl:3, wall:'v', acc:'k', roof:'flat', win:'w', pool:1}, theme:'travis'},
    {id:'fm_drake', n:'Drake', yt:'DrakeOfficial', x:593, y:1056, d:'diamond', tag:'Rapper · OVO 🦉', c1:'#c9a227', c2:'#0b0b10', mc:{w:18, fl:3, wall:'k', acc:'y', roof:'flat', win:'w', gold:1, pool:1}, theme:'drake'}
  ];
  const reFam = id=>RE_FAMOUS.find(f=>f.id===id);
  // Aussehen der 3D-Figuren: [Hautton, Haarfarbe]
  const RE_LOOK={speed:['#7b4a2e','#111111'], beast:['#f1c7a5','#6b4a2b'], kai:['#7b4a2e','#111111'], madison:['#f1c7a5','#3a2318'], clix:['#f1c7a5','#2a1a10'], marlon:['#a8714c','#111111'], sabrina:['#f6d2b8','#f2d27a'], travis:['#7b4a2e','#1a1a1a'], drake:['#a8714c','#111111']};
  RE_FAMOUS.forEach(f=>{ const l=RE_LOOK[f.theme]; if(l){ f.skin=l[0]; f.hair=l[1]; } });
  const RE_FAM_PRICE = {fm_clix:1e12, fm_marlon:1.5e12, fm_kai:2e12, fm_sabrina:2.5e12, fm_madison:3e12, fm_travis:3.5e12, fm_speed:4e12, fm_drake:4.5e12, fm_beast:5e12};
  const reFamDoc = f=>RE.estates['fam_'+f.id]||null;
  const reFamMine = f=>!!(re.fam && re.fam[f.id]);
  function reFamMate(f){ const e=reFamDoc(f); if(e && e.ownerName) return '@'+e.ownerName; if(reFamMine(f)) return reMyName(); return ''; }
  function reFamName(f){ const m=reFamMate(f); return m ? f.n+' X '+m : f.n; }
  const reAvatar = f=>'https://unavatar.io/youtube/'+encodeURIComponent(f.yt)+'?fallback=false';
  const RE_AVOK={};
  function reLoadAvatars(){ RE_FAMOUS.forEach(f=>{ if(RE_AVOK[f.id]!==undefined) return; RE_AVOK[f.id]=false; const im=new Image(); im.onload=()=>{ RE_AVOK[f.id]=true; if(currentApp==='immobilien') reDrawMarkers(); }; im.onerror=()=>{ RE_AVOK[f.id]=false; }; im.src=reAvatar(f); }); }
  // ---- Bezirke ----
  const RE_DIST = {
    dt:{n:'Jeyko', c:'#ffb86b', x:420, y:806, f:1.6, tr:1},
    beach:{n:'Miami Beach', c:'#ff7ab6', x:688, y:780, lx:672, ly:600, f:2.2, tr:1},
    palm:{n:'Monaco', c:'#7dffb0', x:584, y:652, f:1.4, tr:1},
    port:{n:'Tokio', c:'#7ad7ff', x:214, y:858, f:0.7, tr:1},
    sand:{n:'Dubai', c:'#ffe08a', x:230, y:166, f:0.25, tr:1},
    swamp:{n:'Everglow-Sumpf', c:'#9be37a', x:240, y:556, f:0.12, tr:1},
    mount:{n:'Blacky Hilly', c:'#d7e2ff', x:522, y:236, f:1.2, tr:1},
    lake:{n:'Madison~sea', c:'#6ec1ff', x:366, y:404, f:0.6, tr:1},
    keys:{n:'Ibiza Keys', c:'#5ff2e6', x:164, y:1012, ly:984, f:1.0, tr:1},
    coral:{n:'Vertiy', c:'#ffa07a', x:172, y:706, f:0.45, tr:1},
    diamond:{n:'Madera', c:'#e0b3ff', x:612, y:1030, ly:1078, f:5, tr:1}
  };
  const RE_KINDS = {
    cabin:{n:'Hütte', base:45000, m2:[40,80], r:[2,3], fl:[1,1], st:'wood'},
    house:{n:'Einfamilienhaus', base:180000, m2:[110,180], r:[4,6], fl:[1,2], st:'house'},
    villa:{n:'Villa', base:1600000, m2:[260,520], r:[7,12], fl:[2,3], st:'villa'},
    apt:{n:'Apartment', base:420000, m2:[60,120], r:[2,4], fl:[6,12], st:'tower'},
    pent:{n:'Penthouse', base:4200000, m2:[220,480], r:[5,9], fl:[12,20], st:'tower'},
    loft:{n:'Loft', base:260000, m2:[90,180], r:[2,4], fl:[3,5], st:'loft'},
    chalet:{n:'Chalet', base:900000, m2:[160,300], r:[5,8], fl:[2,3], st:'chalet'},
    lake:{n:'Seehaus', base:650000, m2:[140,240], r:[4,7], fl:[1,2], st:'house'},
    bung:{n:'Strand-Bungalow', base:1200000, m2:[120,220], r:[3,6], fl:[1,1], st:'bung'},
    beachv:{n:'Strandvilla', base:6500000, m2:[380,820], r:[8,14], fl:[2,3], st:'villa'}
  };
  // Häuser je Bezirk (Reihenfolge & Anzahl bleiben gleich, damit gekaufte Häuser ihre ID behalten)
  const RE_LAYOUT = [
    ['dt','apt',7,[360,744,484,852]],['dt','pent',4,[392,762,470,836]],['dt','loft',3,[322,842,484,904]],
    ['beach','beachv',5,'bar'],['beach','bung',4,[478,912,584,938]],
    ['palm','villa',6,[540,600,632,704]],['palm','house',4,[520,616,566,706]],
    ['port','loft',5,[186,836,272,890]],['port','house',3,[140,776,214,840]],
    ['sand','house',4,[140,108,300,224]],['sand','cabin',3,[300,80,424,170]],
    ['swamp','cabin',5,[170,484,322,624]],
    ['mount','chalet',5,[430,160,604,300]],
    ['lake','lake',5,'ring'],['lake','house',2,[444,352,486,424]],
    ['keys','bung',6,'keys'],
    ['coral','house',4,[128,660,232,752]],['coral','cabin',2,[122,600,182,650]]
  ];
  const RE_STREETS = {dt:['Rizz Avenue','Sigma Street','Skyline Blvd','Aura Plaza'], beach:['Ocean Drive','Collins Avenue','Sunset Strip'], palm:['Casino Square','Rue Grimaldi','Hillside Road'], port:['Shibuya Dock','Ginza Pier','Harajuku Row'], sand:['Sheikh Zayed Road','Marina Walk','Palm Jumeirah'], swamp:['Bayou Trail','Mangrovenweg'], mount:['Gipfelweg','Big Hill Pass'], lake:['Madison Promenade','Uferweg'], keys:["Playa d'en Bossa",'Sant Antoni Lane'], coral:['Vertiy Street','Muschelweg'], diamond:['Madera Drive']};
  const RE_SPECIAL = [
    {id:'sp_fb', n:'Stadion-Villa', i:'⚽', d:'palm', x:556, y:612, k:'villa', price:12000000, req:'fb', reqT:'150 Karriere-Tore oder ein Ballon d\'Or (Fußballer)'},
    {id:'sp_tr', n:'Trainer-Lodge', i:'📋', d:'palm', x:624, y:628, k:'chalet', price:9000000, req:'tr', reqT:'1 Meisterschaft als Trainer'},
    {id:'sp_doe', n:'Döner-Palast', i:'🥙', d:'dt', x:400, y:752, k:'villa', price:8000000, req:'doener', reqT:'1.000 verkaufte Döner'},
    {id:'sp_yt', n:'Creator-Mansion', i:'🎥', d:'port', x:244, y:826, k:'villa', price:15000000, req:'yt', reqT:'1 Mio. Abonnenten (Influencer)'},
    {id:'sp_mus', n:'Studio-Villa', i:'🎤', d:'palm', x:600, y:676, k:'villa', price:15000000, req:'mus', reqT:'1 Mio. Fans (Musiker)'},
    {id:'sp_cas', n:'Casino-Penthouse', i:'🎰', d:'beach', x:692, y:724, k:'pent', price:20000000, req:'casino', reqT:'1 Mio. Casino-Tickets auf einmal'},
    {id:'sp_car', n:'Collector-Villa', i:'🏎️', d:'mount', x:586, y:256, k:'villa', price:25000000, req:'cars', reqT:'10 Autos in der Garage'},
    {id:'sp_biz', n:'Tycoon-Tower', i:'🏢', d:'dt', x:474, y:776, k:'pent', price:40000000, req:'biz', reqT:'8 Firmen bei „Dein Weg“'}
  ];
  const RE_OP = [
    {id:'op_1', n:'Madera-Palast', i:'💎', d:'diamond', x:614, y:1026, k:'beachv', price:1e9},
    {id:'op_2', n:'Sky Crown Penthouse', i:'👑', d:'dt', x:432, y:800, k:'pent', price:2e10},
    {id:'op_3', n:'Kronjuwel-Anwesen', i:'🏰', d:'mount', x:458, y:112, k:'villa', price:6.5e10},
    {id:'op_4', n:'Isla Royale Estate', i:'🌴', d:'keys', x:64, y:1058, k:'beachv', price:9.5e10}
  ];
  const RE_PLOT_LAYOUT = [['swamp',6,[170,470,322,630]],['sand',4,[130,90,420,240]],['lake',3,[444,360,500,430]],['coral',3,[130,650,240,770]],['mount',3,[430,170,604,300]],['palm',3,[530,600,632,704]],['port',2,[140,776,220,850]],['keys',2,'keys']];
  function reReqOk(r){
    try{
      if(r==='fb') return (fb.goals||0)>=150 || (fb.awards&&fb.awards.ballon>=1);
      if(r==='tr') return tr.trophies && tr.trophies.league>=1;
      if(r==='doener') return ordersDone>=1000;
      if(r==='yt') return subscribers>=1e6;
      if(r==='mus') return musFans>=1e6;
      if(r==='casino') return tickets>=1e6;
      if(r==='cars') return garage.length>=10;
      if(r==='biz') return ownedBusinesses.length>=8;
    }catch(e){}
    return false;
  }
  // ---- Alle Objekte (fest, für alle Spieler gleich) ----
  const RE_PROPS = (()=>{
    const out=[], r=reRng(424242), roundP=v=>{ const m=v>=1e7?1e5:v>=1e6?1e4:v>=1e5?1e3:100; return Math.round(v/m)*m; };
    const taken=[].concat(RE_SPECIAL, RE_OP, RE_FAMOUS.slice(0,5), RE_POIS, RE_ACTS).map(o=>[o.x,o.y]);
    const free=(x,y,md)=>taken.every(t=>Math.hypot(t[0]-x,t[1]-y)>=md);
    function spot(box, i){
      for(let tries=0; tries<80; tries++){
        let x,y;
        if(box==='keys'){ const kk=RE_KEYS[(i+1+tries)%(RE_KEYS.length-1)]; x=kk[0]+(r()-0.5)*kk[2]; y=kk[1]+(r()-0.5)*kk[3]*0.8; }
        else if(box==='bar'){ const yy=616+r()*290; x=yy<700?680+(yy-616)*0.12:yy<860?690:690-(yy-860)*0.2; y=yy; }
        else if(box==='ring'){ const a=r()*Math.PI*2; x=366+Math.cos(a)*84; y=406+Math.sin(a)*64; }
        else { x=box[0]+r()*(box[2]-box[0]); y=box[1]+r()*(box[3]-box[1]); }
        if((box==='keys'||box==='bar'||reOnLand(x,y)) && free(x,y, tries<60?10:6)){ taken.push([x,y]); return [x,y]; }
      }
      const x=box.length===4?(box[0]+box[2])/2:400, y=box.length===4?(box[1]+box[3])/2:800; return [x,y];
    }
    let n=0;
    RE_LAYOUT.forEach(([d,k,cnt,box])=>{
      for(let i=0;i<cnt;i++){
        const [x,y]=spot(box,i);
        const K=RE_KINDS[k], D=RE_DIST[d], m2=Math.round(K.m2[0]+r()*(K.m2[1]-K.m2[0])), rooms=Math.round(K.r[0]+r()*(K.r[1]-K.r[0]));
        const fl=Math.round(K.fl[0]+r()*(K.fl[1]-K.fl[0])), st=RE_STREETS[d], street=st[Math.floor(r()*st.length)]+' '+(1+Math.floor(r()*120));
        const price=roundP(K.base*D.f*(0.75+r()*0.6)*(m2/((K.m2[0]+K.m2[1])/2)));
        out.push({id:'h'+(n++), n:street, d, k, x:Math.round(x*10)/10, y:Math.round(y*10)/10, m2, rooms, fl, price, seed:Math.floor(r()*1e6)});
      }
    });
    RE_SPECIAL.forEach(s=>out.push(Object.assign({m2:600, rooms:12, fl:3, seed:trHash(s.id), special:true}, s)));
    RE_OP.forEach(s=>out.push(Object.assign({m2:s.price>=1e11?9000:3000, rooms:s.price>=1e11?60:30, fl:s.k==='pent'?40:4, seed:trHash(s.id), op:true}, s)));
    let g=0; RE_PLOT_LAYOUT.forEach(([d,cnt,box])=>{ for(let i=0;i<cnt;i++){ const [x,y]=spot(box, i*3+1);
      const m2=Math.round(400+r()*2600), price=roundP(m2*180*RE_DIST[d].f*(0.8+r()*0.5));
      out.push({id:'g'+(g++), plot:true, n:'Grundstück '+(RE_STREETS[d][0])+' '+(200+g), d, x:Math.round(x), y:Math.round(y), m2, price, seed:Math.floor(r()*1e6)}); } });
    const RE_LUX=[
      {id:'lx_1', n:'Dubai Sky Palace', i:'🌇', d:'sand', x:330, y:120, k:'pent', price:6e9},
      {id:'lx_2', n:'Madison~sea Seepalast', i:'🦢', d:'lake', x:300, y:440, k:'villa', price:1.2e10},
      {id:'lx_3', n:'Westpass Cliff Estate', i:'🏔️', d:'mount', x:120, y:300, k:'villa', price:2e10},
      {id:'lx_4', n:'Nordkap-Anwesen', i:'🌌', d:'mount', x:600, y:120, k:'villa', price:3.5e10},
      {id:'lx_5', n:'Jeyko One – Skyline-Penthouse', i:'🏙️', d:'dt', x:380, y:860, k:'pent', price:5.5e10},
      {id:'lx_6', n:'Gipfel-Observatorium', i:'🔭', d:'mount', x:505, y:186, k:'villa', price:8e10}];
    RE_LUX.forEach(s=>out.push(Object.assign({m2:s.price>=3e10?6000:3500, rooms:s.price>=3e10?40:24, fl:s.k==='pent'?48:4, seed:trHash(s.id), op:true, lux:true}, s)));
    return out;
  })();
  const reProp = id=>RE_PROPS.find(p=>p.id===id);
  // ---- Organische Küste (Simplex-Noise): Buchten, Landzungen – wichtige Orte bleiben immer an Land ----
  let RE_COAST_N=null;
  function reCoastNoise(){
    const T3=window.T3; if(!T3 || !T3.createNoise2D) return null;
    const R=reRng(9123), n1=T3.createNoise2D(R), P0=RE_COAST, n=P0.length, pts=[];
    for(let i=0;i<n;i++){ const p0=P0[(i-1+n)%n], p1=P0[i], p2=P0[(i+1)%n], p3=P0[(i+2)%n];
      for(let k=0;k<18;k++){ const t=k/18, t2=t*t, t3=t2*t;
        pts.push([0.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),
                  0.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)]); } }
    let area=0; for(let i=0;i<pts.length;i++){ const a=pts[i], b=pts[(i+1)%pts.length]; area+=a[0]*b[1]-b[0]*a[1]; } const sgn=area>0?1:-1;
    // Orte, die an Land bleiben müssen
    const imp=[]; for(const k in RE_NODES) imp.push(RE_NODES[k]);
    [].concat(RE_POIS, RE_ACTS.filter(a=>!a.water||a.water==='lake'), RE_FAMOUS).forEach(o=>imp.push([o.x,o.y]));
    RE_PROPS.forEach(p=>{ if(reInPoly(p.x,p.y,RE_COAST)) imp.push([p.x,p.y]); });
    RE_EDGES.forEach(([a,b,w,br])=>{ if(br) return; const A=RE_NODES[a], B=RE_NODES[b], L=Math.hypot(B[0]-A[0],B[1]-A[1]); for(let s=0;s<=L;s+=8) imp.push([A[0]+(B[0]-A[0])*s/L, A[1]+(B[1]-A[1])*s/L]); });
    const bays=[]; for(let k=0;k<7;k++) bays.push([R()*1, 18+R()*26, 14+R()*22]);
    let u=0; const N=pts.length, out=[];
    let per=0; for(let i=0;i<N;i++){ const a=pts[i], b=pts[(i+1)%N]; per+=Math.hypot(b[0]-a[0],b[1]-a[1]); }
    for(let i=0;i<N;i++){ const a=pts[(i-1+N)%N], p=pts[i], b=pts[(i+1)%N]; const dx=b[0]-a[0], dy=b[1]-a[1], L=Math.hypot(dx,dy)||1; const nx=sgn*dy/L, ny=-sgn*dx/L;
      if(i>0) u+=Math.hypot(p[0]-pts[i-1][0], p[1]-pts[i-1][1]); const s=u/per;
      let d=20*n1(s*9,0.3)+9*n1(s*31,4.1)+3.5*n1(s*83,9.7);
      bays.forEach(([c,depth,w])=>{ let ds=Math.abs(s-c); ds=Math.min(ds,1-ds)*per; d-=depth*Math.exp(-(ds/w)*(ds/w)); });
      let md=1e9; for(const q of imp){ const e=Math.hypot(q[0]-p[0],q[1]-p[1]); if(e<md) md=e; }
      const allowIn=Math.max(0, md-16); if(d<-allowIn) d=-allowIn;
      out.push([p[0]-nx*d*-1, p[1]-ny*d*-1]); }
    // glätten
    const sm=out.map((p,i)=>{ const a=out[(i-1+N)%N], b=out[(i+1)%N]; return [(a[0]+p[0]*2+b[0])/4, (a[1]+p[1]*2+b[1])/4]; });
    return sm; }
  function reCoastInit(){ try{ const c=reCoastNoise(); if(c && c.length>50){ RE_COAST_N=c; RE_COAST_D=reSmooth(c.filter((_,i)=>i%2===0),true,0,11); } }catch(e){ console.warn('coast', e); } }
  reCoastInit();

  // Monopoly-Stufen nach Preis: 0 grün (Basic) · 1 gelb · 2 lila · 3 rot – lila/rot meist Hotels
  const RE_TIERC=['#25a244','#f2b705','#8e3fd0','#d62828'], RE_TIERN=['Basic','Gehoben','Luxus','Premium'];
  const RE_TIERQ=(()=>{ const a=RE_PROPS.filter(p=>!p.plot).map(p=>p.price).sort((x,y)=>x-y), q=f=>a[Math.min(a.length-1,Math.floor(a.length*f))]; return [q(0.4),q(0.7),q(0.9)]; })();
  function reTier(p){ const v=p.price||0; return v>=RE_TIERQ[2]?3:v>=RE_TIERQ[1]?2:v>=RE_TIERQ[0]?1:0; }
  const reIsHotel = p=>{ const t=reTier(p); return t>=2 && ['apt','pent','beachv','villa','loft','bung'].includes(p.k); };
  // Monopoly-Haus / -Hotel als SVG (Mittelpunkt unten = Standort)
  function reMonoIcon(p, o){ const t=reTier(p), col=RE_TIERC[t], dk=['#167a30','#b98800','#5f2694','#9b1515'][t], H=reIsHotel(p);
    let g='<ellipse cx="0" cy="1.5" rx="'+(H?12:9)+'" ry="3" fill="#000" opacity=".28"/>';
    if(H) g+='<path d="M-11 0 V-11 L-8 -15 H8 L11 -11 V0 Z" fill="'+col+'" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/><path d="M-11 -11 L-8 -15 H8 L11 -11 Z" fill="'+dk+'"/>'+
      [-7,-2,3].map(x=>'<rect x="'+x+'" y="-9" width="3.2" height="3" rx=".6" fill="#fff" opacity=".85"/><rect x="'+x+'" y="-4.6" width="3.2" height="3" rx=".6" fill="#fff" opacity=".85"/>').join('');
    else g+='<path d="M-7.5 0 V-8 L0 -14.5 L7.5 -8 V0 Z" fill="'+col+'" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/><path d="M-9 -7.2 L0 -15.6 L9 -7.2" fill="none" stroke="'+dk+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="-2" y="-5.5" width="4" height="5.5" rx=".8" fill="#fff" opacity=".9"/>';
    return g; }


  // ---- Spielstand ----
  function reDefault(){ return {v:2, fam:{}, owned:{}, builds:{}, loc:'F', pos:null, trend:{}, offersSeen:[], earned:0, log:[], fish:null, golf:null, bell:{}, golfSeen:[]}; }
  let re=reDefault();
  const RE={view:{x:0,y:0,k:1}, sel:null, filter:'all', modal:null, drive:null, routeTo:null, estates:{}, online:false, unsub:null, unsubT:null, unsubTB:null, inbox:[], outbox:[], busy:new Set(), players:[], golfIn:[], mode:'hybrid', full:null, notar:null, builder:null, ready:false, mapBuilt:false, carSel:null};
  const reOnline = ()=>{ try{ return clEnabled() && !!clLinkedAcc() && !!CL.username && !CL.banned && !saveFlagged; }catch(e){ return false; } };
  const reMyUid = ()=>{ try{ return clCur().user.uid; }catch(e){ return null; } };
  const reTrend = d=>re.trend[d]||1;
  function reValue(p){
    const o=re.owned[p.id], b=re.builds[p.id];
    if(p.plot && b && b.done) return Math.round((b.cost*1.15+p.price)*reTrend(p.d));
    let v=p.price*reTrend(p.d); if(o && o.items) v+=o.items.reduce((a,k)=>{ const it=RE_ITEMS.find(x=>x.k===k); return a+(it?reItemCost(it,p)*0.8:0); },0);
    return Math.round(v);
  }
  const reRent = p=>Math.round(reValue(p)*0.0012);
  function reOwnerOf(p){ const e=RE.estates[p.id]; if(e) return e; if(re.owned[p.id]) return {owner:'me', ownerName:CL&&CL.username||'Du'}; return null; }
  const reIsMine = p=>!!re.owned[p.id];
  function reMyName(){ try{ if(CL && CL.username) return '@'+CL.username; const a=loadAccountsList().find(x=>x.id===currentAccountId); if(a) return a.name; }catch(e){} return 'Spieler'; }
  // Ausstattung (Gegenstände kaufen)
  const RE_ITEMS = [
    {k:'interior', i:'🛋️', n:'Luxus-Interior', f:0.04}, {k:'art', i:'🖼️', n:'Kunstsammlung', f:0.03}, {k:'cinema', i:'🎬', n:'Heimkino', f:0.025},
    {k:'wine', i:'🍷', n:'Weinkeller', f:0.02}, {k:'spa', i:'🧖', n:'Spa & Sauna', f:0.03}, {k:'yacht', i:'🛥️', n:'Yacht am Steg', f:0.08},
    {k:'heli', i:'🚁', n:'Helikopter', f:0.1}, {k:'smart', i:'🤖', n:'Smart Home', f:0.015}
  ];
  const reItemCost = (it,p)=>Math.max(20000, Math.round(p.price*it.f/1000)*1000);

  // ---- Haus-Grafik (SVG) aus einem Design ----
  const RE_COLORS=['#f4efe6','#ffd9a8','#ffb4a2','#b8e0d2','#a8c8ff','#d6c1ff','#3a3f4b','#1f2937','#c0392b','#2f6f4e'];
  function reDefDesign(p){
    const r=reRng(p.seed||1), K=RE_KINDS[p.k]||RE_KINDS.house;
    if(p.op) return {floors:K.st==='tower'?16:4, color:'#ffd36b', win:'arch', roof:K.st==='tower'?'flat':'terrace', pool:true, garage:8, garden:true, solar:false, heli:true, st:K.st, op:true};
    if(p.special) return {floors:K.st==='tower'?12:3, color:['#f4efe6','#b8e0d2','#d6c1ff'][p.seed%3], win:'panorama', roof:'terrace', pool:true, garage:4, garden:true, solar:true, heli:false, st:K.st};
    return {floors:Math.min(K.st==='tower'?14:4, p.fl||1), color:RE_COLORS[Math.floor(r()*6)], win:['classic','panorama','arch','round'][Math.floor(r()*4)], roof:K.st==='tower'||K.st==='loft'?'flat':K.st==='chalet'||K.st==='wood'?'gable':['flat','gable','shed','terrace'][Math.floor(r()*4)],
      pool:(K.st==='villa'||K.st==='bung')&&r()<0.8, garage:K.st==='villa'?4:K.st==='house'?2:K.st==='tower'?0:1, garden:K.st!=='tower', solar:r()<0.3, heli:p.op||false, st:K.st};
  }
  function reHouseSvg(dz, opt){
    opt=opt||{}; const W=320, H=200, gid='g'+Math.random().toString(36).slice(2,7);
    const tower=dz.st==='tower', fl=Math.max(1,Math.min(tower?24:8, dz.floors||1));
    const bw=tower?118:Math.min(220, 120+fl*12), fh=tower?Math.min(11, 150/fl):Math.min(34, 120/fl), bh=fl*fh, bx=(W-bw)/2-(dz.garage?22:0), by=172-bh;
    const night=!!opt.night, sky1=night?'#0b1030':'#6ec8ff', sky2=night?'#2a1b4f':'#ffd9b0';
    let s='<svg class="reHouseSvg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMax meet"><defs><linearGradient id="sk'+gid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+sky1+'"/><stop offset="1" stop-color="'+sky2+'"/></linearGradient>'+
      '<linearGradient id="wl'+gid+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="'+dz.color+'"/><stop offset="1" stop-color="'+dz.color+'" stop-opacity=".82"/></linearGradient>'+
      '<linearGradient id="gl'+gid+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfe9ff"/><stop offset="1" stop-color="#4a8fd1"/></linearGradient></defs>';
    s+='<rect width="'+W+'" height="'+H+'" fill="url(#sk'+gid+')"/>';
    if(night||dz.op){ const rr=reRng(7); for(let i=0;i<26;i++) s+='<circle cx="'+(rr()*W).toFixed(0)+'" cy="'+(rr()*110).toFixed(0)+'" r="'+(rr()*1.3+.3).toFixed(1)+'" fill="#fff" opacity="'+(.4+rr()*.6).toFixed(2)+'"/>'; }
    if(tower||dz.st==='loft'){ const rr=reRng(3); let x=0; s+='<g fill="'+(night?'#1c2346':'#9fb6d6')+'" opacity=".8">'; while(x<W){ const w=18+rr()*26, h=40+rr()*70; s+='<rect x="'+x.toFixed(0)+'" y="'+(172-h).toFixed(0)+'" width="'+w.toFixed(0)+'" height="'+h.toFixed(0)+'"/>'; x+=w+4; } s+='</g>'; }
    s+= night ? '<circle cx="268" cy="34" r="12" fill="#fff6d6" opacity=".9"/>' : '<circle cx="268" cy="38" r="16" fill="#fff3b0" opacity=".9"/>';
    s+='<path d="M0 160 Q80 140 160 158 T320 152 L320 200 L0 200Z" fill="'+(night?'#16233a':'#7cc17a')+'" opacity=".7"/>';
    s+='<rect x="0" y="172" width="'+W+'" height="28" fill="'+(night?'#1b2a1d':'#5aa45a')+'"/>';
    if(dz.pool) s+='<rect x="'+(bx+bw+(dz.garage?52:10))+'" y="176" width="54" height="12" rx="4" fill="#3cc9f0" stroke="#e8fbff" stroke-width="2"/>';
    if(dz.garden){ [[18,0.9],[46,0.7],[W-30,1]].forEach(([x,sc])=>{ s+='<g transform="translate('+x+' 172) scale('+sc+')"><rect x="-2" y="-34" width="4" height="34" fill="#7a5230"/><path d="M0 -34 q-16 -2 -22 8 M0 -34 q16 -2 22 8 M0 -34 q-10 -12 -18 -14 M0 -34 q10 -12 18 -14 M0 -34 q2 -14 0 -20" stroke="#2f9e44" stroke-width="5" fill="none" stroke-linecap="round"/></g>'; }); }
    // Gebäude
    s+='<rect x="'+bx+'" y="'+by+'" width="'+bw+'" height="'+bh+'" fill="url(#wl'+gid+')" stroke="#0003"/>';
    for(let f=0; f<fl; f++){
      const y=by+f*fh, wy=y+fh*0.22, wh=fh*0.55, cols=tower?4:Math.max(2,Math.round(bw/46));
      for(let c=0;c<cols;c++){
        const cw=bw/cols, wx=bx+c*cw+cw*0.18, ww=cw*0.64, lit=night && ((f*7+c*3+(dz.floors||1))%3!==0);
        const fill=lit?'#ffd36b':'url(#gl'+gid+')';
        if(f===fl-1 && c===Math.floor(cols/2) && !tower){ s+='<rect x="'+(wx+ww*0.2)+'" y="'+(y+fh*0.18)+'" width="'+ww*0.6+'" height="'+fh*0.82+'" rx="2" fill="#5b3a26"/>'; continue; }
        if(dz.win==='panorama') s+='<rect x="'+(bx+c*cw+2)+'" y="'+wy+'" width="'+(cw-4)+'" height="'+wh+'" fill="'+fill+'" opacity=".95"/>';
        else if(dz.win==='round') s+='<circle cx="'+(wx+ww/2)+'" cy="'+(wy+wh/2)+'" r="'+Math.min(ww,wh)/2+'" fill="'+fill+'" stroke="#fff" stroke-width="1.5"/>';
        else if(dz.win==='arch') s+='<path d="M'+wx+' '+(wy+wh)+' V'+(wy+ww/2)+' A'+ww/2+' '+ww/2+' 0 0 1 '+(wx+ww)+' '+(wy+ww/2)+' V'+(wy+wh)+' Z" fill="'+fill+'" stroke="#fff" stroke-width="1.5"/>';
        else s+='<rect x="'+wx+'" y="'+wy+'" width="'+ww+'" height="'+wh+'" fill="'+fill+'" stroke="#fff" stroke-width="1.5"/><line x1="'+(wx+ww/2)+'" y1="'+wy+'" x2="'+(wx+ww/2)+'" y2="'+(wy+wh)+'" stroke="#fff" stroke-width="1"/>';
      }
      if(f>0 && !tower) s+='<line x1="'+bx+'" y1="'+y+'" x2="'+(bx+bw)+'" y2="'+y+'" stroke="#0002"/>';
    }
    // Dach
    const rc=dz.color==='#3a3f4b'||dz.color==='#1f2937'?'#11151c':'#7a2e22';
    if(dz.roof==='gable') s+='<path d="M'+(bx-10)+' '+by+' L'+(bx+bw/2)+' '+(by-Math.min(46,bw*0.32))+' L'+(bx+bw+10)+' '+by+' Z" fill="'+rc+'"/>';
    else if(dz.roof==='shed') s+='<path d="M'+(bx-8)+' '+by+' L'+(bx+bw+8)+' '+(by-22)+' L'+(bx+bw+8)+' '+by+' Z" fill="'+rc+'"/>';
    else if(dz.roof==='terrace') s+='<rect x="'+(bx-6)+'" y="'+(by-6)+'" width="'+(bw+12)+'" height="6" fill="#e9e3d7"/><path d="M'+bx+' '+(by-6)+' v-10 M'+(bx+bw)+' '+(by-6)+' v-10 M'+bx+' '+(by-16)+' H'+(bx+bw)+'" stroke="#e9e3d7" stroke-width="2" fill="none"/>';
    else s+='<rect x="'+(bx-4)+'" y="'+(by-5)+'" width="'+(bw+8)+'" height="5" fill="#2b2f38"/>';
    if(dz.solar) s+='<g fill="#1d3b6e" stroke="#9cc3ff" stroke-width=".6">'+[0,1,2].map(i=>'<rect x="'+(bx+bw*0.2+i*bw*0.2)+'" y="'+(by-(dz.roof==='gable'?20:12))+'" width="'+bw*0.16+'" height="7" transform="skewX(-12)"/>').join('')+'</g>';
    if(dz.heli) s+='<ellipse cx="'+(bx+bw/2)+'" cy="'+(by-8)+'" rx="'+Math.min(30,bw*0.3)+'" ry="5" fill="#334" stroke="#ffd60a"/><text x="'+(bx+bw/2)+'" y="'+(by-5)+'" font-size="8" text-anchor="middle" fill="#ffd60a" font-weight="900">H</text>';
    // Garage
    if(dz.garage){ const gw=Math.min(90, 26+dz.garage*8), gx=bx+bw, gh=Math.min(46, 30+dz.garage*2); s+='<rect x="'+gx+'" y="'+(172-gh)+'" width="'+gw+'" height="'+gh+'" fill="'+dz.color+'" stroke="#0003"/><rect x="'+(gx+6)+'" y="'+(172-gh+10)+'" width="'+(gw-12)+'" height="'+(gh-10)+'" fill="#d9dde3"/>'+
      [1,2,3,4].map(i=>'<line x1="'+(gx+6)+'" y1="'+(172-gh+10+i*(gh-10)/5)+'" x2="'+(gx+gw-6)+'" y2="'+(172-gh+10+i*(gh-10)/5)+'" stroke="#aab1bb"/>').join('')+'<rect x="'+(gx-2)+'" y="'+(172-gh-4)+'" width="'+(gw+4)+'" height="4" fill="#2b2f38"/>'; }
    if(dz.op) s+='<rect x="'+(bx-4)+'" y="'+(by-4)+'" width="'+(bw+8)+'" height="'+(bh+4)+'" fill="none" stroke="#ffe08a" stroke-width="1.5" opacity=".8"/><circle cx="'+(bx+bw/2)+'" cy="'+(by+bh/2)+'" r="'+(bw*0.7)+'" fill="#ffd36b" opacity=".12"/>';
    if(opt.site){ s+='<g opacity=".95"><path d="M'+(bx+bw+40)+' 172 V40 M'+(bx+bw+40)+' 44 H'+(bx-20)+' M'+(bx+bw+40)+' 44 l18 0" stroke="#ffb020" stroke-width="5" fill="none"/><line x1="'+(bx+20)+'" y1="44" x2="'+(bx+20)+'" y2="'+(by-4)+'" stroke="#333" stroke-width="1.5"/><rect x="'+(bx+12)+'" y="'+(by-4)+'" width="16" height="8" fill="#ffb020"/>'+
      '<rect x="'+bx+'" y="'+by+'" width="'+bw+'" height="'+bh+'" fill="url(#hz'+gid+')" opacity=".35"/></g><defs><pattern id="hz'+gid+'" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="16" fill="#ffb020"/></pattern></defs>'; }
    return s+'</svg>';
  }
  // ---- Satellitenbild (einmal pro Sitzung auf einem Canvas erzeugt) ----
  const RE_S=2;
  const RE_TER={cv:null, state:0, prog:0, cbs:[]};
  function reNoiseTile(seed){ const N=256, r=reRng(seed), a=new Float32Array(N*N); for(let i=0;i<N*N;i++) a[i]=r(); return a; }
  function reNz(T,x,y){ const xi=Math.floor(x), yi=Math.floor(y), fx=x-xi, fy=y-yi, x0=xi&255, y0=yi&255, x1=(x0+1)&255, y1=(y0+1)&255, sx=fx*fx*(3-2*fx), sy=fy*fy*(3-2*fy), a=T[(y0<<8)+x0], b=T[(y0<<8)+x1], c=T[(y1<<8)+x0], d=T[(y1<<8)+x1]; return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy; }
  const RE_MTN=[[470,170,62],[540,220,58],[500,272,46],[584,168,40],[430,236,36],[566,292,36],[450,120,34],[600,250,30]];
  const RE_FOREST=[[180,404,62],[226,470,52],[476,428,46],[522,366,40],[148,548,44],[566,476,36],[300,300,34],[600,560,30],[128,470,34]];
  function reTerrainBuild(){
    if(RE_TER.state) return; RE_TER.state=1;
    const S=RE_S, W=RE_W*S, H=RE_H*S, cv=document.createElement('canvas'); cv.width=W; cv.height=H;
    const g=cv.getContext('2d'), r=reRng(77), R=(a,b)=>a+r()*(b-a);
    g.setTransform(S,0,0,S,0,0);
    const land=new Path2D(RE_COAST_D), bar=new Path2D(RE_BAR_D), mad=new Path2D(RE_MAD_D), lake=new Path2D(RE_LAKE_D), city=new Path2D(RE_CITY_D), keys=new Path2D(), palmJ=new Path2D();
    RE_KEYS.forEach(k=>{ keys.moveTo(k[0]+k[2],k[1]); keys.ellipse(k[0],k[1],k[2],k[3],0,0,Math.PI*2); });
    // künstliche Palmeninsel vor Dubai
    palmJ.moveTo(40,236); palmJ.lineTo(52,236); palmJ.lineTo(52,262); palmJ.lineTo(40,262); palmJ.closePath();
    for(let i=0;i<7;i++){ const a=-Math.PI*0.9+i*Math.PI*0.3, cx=46+Math.cos(a)*16, cy=232+Math.sin(a)*16; palmJ.moveTo(46,236); palmJ.ellipse(cx,cy,12,2.6,a,0,Math.PI*2); }
    palmJ.moveTo(70,236); palmJ.arc(46,232,26,-Math.PI*0.95,Math.PI*-0.05);
    const all=[land,bar,mad,keys,palmJ];
    // Meer
    const sea=g.createLinearGradient(0,0,RE_W,RE_H); sea.addColorStop(0,'#0b4c8a'); sea.addColorStop(.5,'#0a447f'); sea.addColorStop(1,'#08396e'); g.fillStyle=sea; g.fillRect(0,0,RE_W,RE_H);
    g.save(); g.shadowColor='rgba(30,140,200,.95)'; g.shadowBlur=60*S; g.fillStyle='#1b7bbd'; all.forEach(p=>g.fill(p)); g.restore();
    g.save(); g.shadowColor='rgba(70,215,225,.95)'; g.shadowBlur=16*S; g.fillStyle='#38b9d2'; all.forEach(p=>g.fill(p)); g.restore();
    g.save(); g.lineWidth=9; g.strokeStyle='rgba(120,230,230,.55)'; all.forEach(p=>g.stroke(p)); g.restore();
    // Strand
    g.fillStyle='#ead8a8'; all.forEach(p=>g.fill(p));
    // Hauptinsel
    g.save(); g.clip(land);
    const lg=g.createLinearGradient(0,40,0,960); lg.addColorStop(0,'#dcc18a'); lg.addColorStop(.2,'#d6bd85'); lg.addColorStop(.3,'#a9b06a'); lg.addColorStop(.38,'#86a957'); lg.addColorStop(.6,'#6f9c4c'); lg.addColorStop(.85,'#7aa553'); lg.addColorStop(1,'#86ab5a');
    g.fillStyle=lg; g.fillRect(0,0,RE_W,RE_H);
    // Wüste (oben)
    g.save(); g.globalAlpha=.9; g.fillStyle='#e0c58e'; g.fill(new Path2D(reSmooth(RE_DESERT,true,30,8))); g.restore();
    for(let i=0;i<340;i++){ const x=R(70,470), y=R(60,300); if(!reInPoly(x,y,RE_DESERT)) continue; const l=R(10,30); g.strokeStyle=r()<.5?'rgba(160,118,62,.28)':'rgba(255,240,205,.35)'; g.lineWidth=R(.6,1.4); g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+l/2,y-R(2,6),x+l,y+R(-2,2)); g.stroke(); }
    // Felder (Patchwork)
    const farm=(x0,y0,x1,y1,rot)=>{ g.save(); g.translate((x0+x1)/2,(y0+y1)/2); g.rotate(rot); const w=x1-x0, h=y1-y0; for(let x=-w/2;x<w/2;x+=R(12,20)){ for(let y=-h/2;y<h/2;y+=R(9,15)){ g.fillStyle=['#a9b860','#c8c27a','#7fa04a','#b5a35e','#93b05b','#d6c98c','#8eaa4f'][Math.floor(r()*7)]; g.fillRect(x,y,R(10,18),R(8,13)); } } g.restore(); };
    farm(360,500,460,660,0.18); farm(110,560,170,640,-0.2); farm(250,640,330,700,0.1); farm(150,250,240,320,0.25);
    // Wälder
    RE_FOREST.forEach(([x,y,rr])=>{ for(let i=0;i<rr*1.6;i++){ const a=r()*Math.PI*2, d=Math.sqrt(r())*rr; g.fillStyle=r()<.5?'#3d7437':'#467f3d'; g.beginPath(); g.arc(x+Math.cos(a)*d, y+Math.sin(a)*d*0.85, R(6,14), 0, Math.PI*2); g.fill(); } });
    // Sumpf
    for(let i=0;i<160;i++){ const a=r()*Math.PI*2, d=Math.sqrt(r())*78; g.fillStyle=r()<.6?'#4f6d3c':'#5d7a45'; g.beginPath(); g.arc(244+Math.cos(a)*d, 560+Math.sin(a)*d*0.8, R(5,12), 0, Math.PI*2); g.fill(); }
    for(let i=0;i<55;i++){ const a=r()*Math.PI*2, d=Math.sqrt(r())*70; g.fillStyle='rgba(46,104,110,.85)'; g.beginPath(); g.ellipse(244+Math.cos(a)*d, 560+Math.sin(a)*d*0.8, R(2,7), R(1.5,4), r()*3, 0, Math.PI*2); g.fill(); }
    // Berge (Grundton; Relief kommt im Pixel-Durchgang)
    RE_MTN.forEach(([x,y,rr])=>{ const rg=g.createRadialGradient(x,y,0,x,y,rr*1.15); rg.addColorStop(0,'rgba(128,112,86,.7)'); rg.addColorStop(.6,'rgba(110,108,78,.45)'); rg.addColorStop(1,'rgba(110,130,80,0)'); g.fillStyle=rg; g.beginPath(); g.arc(x,y,rr*1.15,0,Math.PI*2); g.fill(); });
    // Golfplatz
    g.fillStyle='#6fbf53'; g.beginPath(); g.ellipse(506,566,46,40,-0.3,0,Math.PI*2); g.fill();
    [[478,592,524,540],[520,600,540,548],[484,548,500,520]].forEach(([a,b,c,d])=>{ g.strokeStyle='#8fda6a'; g.lineWidth=11; g.lineCap='round'; g.beginPath(); g.moveTo(a,b); g.lineTo(c,d); g.stroke(); });
    [[524,540],[540,548],[500,520]].forEach(([x,y])=>{ g.fillStyle='#a9ef80'; g.beginPath(); g.arc(x,y,5.5,0,Math.PI*2); g.fill(); });
    [[512,560,4],[492,575,3.5],[530,575,3]].forEach(([x,y,rr])=>{ g.fillStyle='#efe2b4'; g.beginPath(); g.arc(x,y,rr,0,Math.PI*2); g.fill(); });
    g.fillStyle='#2c86c4'; g.beginPath(); g.ellipse(496,596,7,4,.3,0,Math.PI*2); g.fill();
    // Flughafen
    g.save(); g.translate(566,446); g.rotate(-0.5); g.fillStyle='#7c8086'; g.fillRect(-46,-12,92,30); g.fillStyle='#4f5358'; g.fillRect(-50,-5,100,9); g.strokeStyle='#f2f2f2'; g.lineWidth=.8; g.setLineDash([4,3]); g.beginPath(); g.moveTo(-46,-.5); g.lineTo(46,-.5); g.stroke(); g.setLineDash([]); g.fillStyle='#d9dde2'; g.fillRect(-20,9,40,7); g.restore();
    // Fluss & See
    const river=(pts,w)=>{ g.strokeStyle='#2f7fbd'; g.lineWidth=w; g.lineCap='round'; g.lineJoin='round'; g.stroke(new Path2D(reSmooth(pts,false))); g.strokeStyle='rgba(120,200,235,.5)'; g.lineWidth=w*0.35; g.stroke(new Path2D(reSmooth(pts,false))); };
    river([[360,452],[348,520],[326,600],[300,680],[262,760],[226,830],[204,884]],4.2); river([[506,300],[470,330],[436,372]],3); river([[230,250],[262,300],[302,380]],2.6);
    g.fillStyle='#d8d0a6'; g.save(); g.lineWidth=7; g.strokeStyle='#d6cfa4'; g.stroke(lake); g.restore();
    const lk=g.createRadialGradient(366,406,4,366,406,80); lk.addColorStop(0,'#1d6aa8'); lk.addColorStop(.7,'#2a86c4'); lk.addColorStop(1,'#56b6d8'); g.fillStyle=lk; g.fill(lake);
    // Stadt: Jeyko
    g.save(); g.clip(city); g.fillStyle='#6f6d68'; g.fillRect(270,690,330,240);
    for(let bx=280; bx<590; bx+=15){ for(let by=696; by<926; by+=13){
      const core=Math.hypot(bx-430,by-800)<46, park=r()<0.06;
      if(park){ g.fillStyle='#5f9a48'; g.fillRect(bx+1,by+1,12,10); for(let t=0;t<5;t++){ g.fillStyle='#3e7536'; g.beginPath(); g.arc(bx+R(3,12),by+R(3,10),R(1,2),0,Math.PI*2); g.fill(); } continue; }
      let x=bx+1.5; while(x<bx+13){ const w=Math.min(bx+13-x, R(3,8)); let y=by+1.5; while(y<by+11){ const h=Math.min(by+11-y, R(3,7)); const sh=core?2.4:1; g.fillStyle='rgba(0,0,0,.35)'; g.fillRect(x+sh*.6,y+sh*.6,w,h); g.fillStyle=['#d9d6cf','#c4c0b8','#8f8c87','#b5b8bd','#e8e4dc','#7d8288','#c9b9a3','#9fa7ae','#5f6973'][Math.floor(r()*9)]; g.fillRect(x,y,w-.6,h-.6); if(r()<.15){ g.fillStyle='rgba(255,255,255,.35)'; g.fillRect(x+.5,y+.5,w*.4,.6); } y+=h; } x+=w; }
    } }
    g.restore();
    // Vertiy: Altstadt mit roten Dächern
    for(let i=0;i<150;i++){ const x=R(124,236), y=R(652,762); if(!reOnLand(x,y)) continue; const w=R(2.5,5), h=R(2.5,4.5); g.fillStyle='rgba(0,0,0,.3)'; g.fillRect(x+.7,y+.7,w,h); g.fillStyle=['#b5523b','#c46a4a','#9b4632','#d7d2c8','#a85a3f'][Math.floor(r()*5)]; g.fillRect(x,y,w,h); }
    // Dubai: Türme & Pools
    for(let i=0;i<90;i++){ const x=R(170,290), y=R(120,215), w=R(2.5,6), h=R(2.5,6); g.fillStyle='rgba(60,40,10,.35)'; g.fillRect(x+1.6,y+1.6,w,h); g.fillStyle=['#e9dcc0','#cfc3a8','#f3ead6','#9fb7c9','#b9b2a2'][Math.floor(r()*5)]; g.fillRect(x,y,w,h); if(r()<.2){ g.fillStyle='#3cc6e6'; g.fillRect(x+w+.5,y,1.8,1.4); } }
    // Monaco: Villen mit Pools
    for(let i=0;i<70;i++){ const x=R(530,640), y=R(596,712); if(!reOnLand(x,y)) continue; g.fillStyle='rgba(0,0,0,.3)'; g.fillRect(x+.8,y+.8,4.5,3.5); g.fillStyle=['#f3efe6','#e9e1d1','#d9cbb4','#c7563f'][Math.floor(r()*4)]; g.fillRect(x,y,4.5,3.5); if(r()<.55){ g.fillStyle='#41d0ee'; g.fillRect(x+5,y+.6,2.4,1.6); } }
    // Tokio: Hafen & Container
    g.fillStyle='#8c8a86'; g.beginPath(); g.moveTo(160,840); g.lineTo(276,832); g.lineTo(272,900); g.lineTo(196,904); g.lineTo(156,880); g.closePath(); g.fill();
    for(let i=0;i<120;i++){ const x=R(170,262), y=R(846,896); g.fillStyle=['#c0392b','#2e86de','#f39c12','#27ae60','#8e44ad','#d35400','#ecf0f1'][Math.floor(r()*7)]; g.fillRect(x,y,R(3,6),1.6); }
    g.restore();
    // Piers & Hafen (ins Wasser)
    g.fillStyle='#9a958d'; [[180,898,6,22],[200,902,6,24],[222,900,6,20],[244,896,6,18]].forEach(([x,y,w,h])=>g.fillRect(x,y,w,h));
    g.fillStyle='#b48a5a'; g.fillRect(698,842,22,2.6); g.fillRect(380,448,2.4,12); g.fillRect(92,1028,10,2);
    // Barriere-Insel (Miami Beach)
    g.save(); g.clip(bar); g.fillStyle='#e9d6a4'; g.fillRect(660,590,50,350);
    for(let y=604;y<920;y+=R(6,11)){ const x=683+(y<700?(y-616)*0.07:y<860?7:7-(y-860)*0.15); g.fillStyle='rgba(0,0,0,.3)'; g.fillRect(x-3.6,y+.8,6,4.5); g.fillStyle=['#f6f3ec','#e8edf2','#ffe4c7','#d5f0ff'][Math.floor(r()*4)]; g.fillRect(x-4.4,y,6,4.5); if(r()<.6){ g.fillStyle='#3cd0f0'; g.fillRect(x+2.2,y+1,2.6,2.4); } }
    g.restore();
    // Madera & Keys & Palmeninsel
    g.save(); g.clip(mad); g.fillStyle='#5fa64a'; g.beginPath(); g.ellipse(614,1032,28,20,0,0,Math.PI*2); g.fill(); g.fillStyle='rgba(0,0,0,.35)'; g.fillRect(608,1022,16,11); g.fillStyle='#f4d36b'; g.fillRect(606,1020,16,11); g.fillStyle='#3cd0f0'; g.fillRect(608,1035,12,5); g.restore();
    RE_KEYS.forEach(k=>{ g.fillStyle='#69aa4f'; g.beginPath(); g.ellipse(k[0],k[1],k[2]*0.6,k[3]*0.5,0,0,Math.PI*2); g.fill(); g.fillStyle='#f3efe6'; g.fillRect(k[0]-2,k[1]-1.5,3,2.4); });
    g.save(); g.clip(palmJ); g.fillStyle='#e6d29c'; g.fillRect(10,200,80,70); for(let i=0;i<40;i++){ g.fillStyle='#f3efe6'; g.fillRect(R(20,72),R(206,262),1.4,1.2); } g.restore();
    // Bodenmaske für den Pixel-Durchgang
    const mk=document.createElement('canvas'); mk.width=W; mk.height=H; const mg=mk.getContext('2d'); mg.setTransform(S,0,0,S,0,0); mg.fillStyle='#fff'; all.forEach(p=>mg.fill(p)); mg.fillStyle='#000'; mg.fill(lake);
    const md=mg.getImageData(0,0,W,H).data, img=g.getImageData(0,0,W,H), d=img.data, T1=reNoiseTile(5), T2=reNoiseTile(9);
    const mh=(x,y)=>{ let h=0; for(const m of RE_MTN){ const dx=x-m[0], dy=y-m[1]; h+=Math.exp(-(dx*dx+dy*dy)/(m[2]*m[2]*0.38)); } return Math.min(1.25,h); };
    const hgt=(x,y)=>{ const b=mh(x,y); if(b<0.02) return 0; const n=reNz(T2,x*0.07,y*0.07), ri=1-Math.abs(reNz(T1,x*0.035,y*0.035)*2-1); return b*(0.42+0.42*ri+0.16*n); };
    let row=0;
    const step=()=>{
      const end=Math.min(H,row+90);
      for(let y=row;y<end;y++){ const uy=y/S; for(let x=0;x<W;x++){
        const i=(y*W+x)*4, ux=x/S, onL=md[i]>128;
        let f;
        if(onL){ const n=reNz(T1,x*0.11,y*0.11)*0.5+reNz(T1,x*0.37+50,y*0.37)*0.3+reNz(T2,x*0.9,y*0.9)*0.2; f=0.86+0.26*n;
          if(ux>400&&ux<640&&uy>80&&uy<340){ const h=hgt(ux,uy); if(h>0.03){ const hx=hgt(ux+0.6,uy), hy=hgt(ux,uy+0.6), sh=1+((h-hx)*1.2+(h-hy)*1.8)*14; f*=Math.max(0.38,Math.min(1.7,sh));
            const rk=Math.max(0,Math.min(1,(h-0.1)*2.2)), cr=h<0.55?[124,110,82]:[150,144,134]; d[i]=d[i]*(1-rk)+cr[0]*rk; d[i+1]=d[i+1]*(1-rk)+cr[1]*rk; d[i+2]=d[i+2]*(1-rk)+cr[2]*rk;
            if(h>0.93){ const s=Math.min(1,(h-0.93)*5); d[i]=d[i]*(1-s)+245*s; d[i+1]=d[i+1]*(1-s)+247*s; d[i+2]=d[i+2]*(1-s)+250*s; } } }
        } else { f=0.95+0.1*reNz(T2,x*0.03,y*0.12); }
        d[i]=Math.min(255,d[i]*f); d[i+1]=Math.min(255,d[i+1]*f); d[i+2]=Math.min(255,d[i+2]*f);
      } }
      row=end; RE_TER.prog=row/H;
      if(currentApp==='immobilien' && el('reLoad')) el('reLoad').textContent='🛰️ Satellitenbild lädt … '+Math.round(RE_TER.prog*100)+'%';
      if(row<H){ setTimeout(step, 0); return; }
      g.putImageData(img,0,0); g.setTransform(S,0,0,S,0,0);
      // Bäume (Kronen) – nach dem Pixel-Durchgang, damit sie scharf bleiben
      const tree=(x,y,rr,c)=>{ g.fillStyle='rgba(0,0,0,.28)'; g.beginPath(); g.arc(x+rr*.4,y+rr*.4,rr,0,Math.PI*2); g.fill(); g.fillStyle=c; g.beginPath(); g.arc(x,y,rr,0,Math.PI*2); g.fill(); g.fillStyle='rgba(255,255,255,.12)'; g.beginPath(); g.arc(x-rr*.35,y-rr*.35,rr*.45,0,Math.PI*2); g.fill(); };
      RE_FOREST.forEach(([x,y,rr])=>{ for(let i=0;i<rr*rr*0.22;i++){ const a=r()*Math.PI*2, dd=Math.sqrt(r())*rr, tx=x+Math.cos(a)*dd, ty=y+Math.sin(a)*dd*0.85; if(!reOnLand(tx,ty)) continue; tree(tx,ty,R(1.2,2.4),['#2f5f2c','#376b31','#2a5527','#41783a'][Math.floor(r()*4)]); } });
      for(let i=0;i<900;i++){ const tx=R(90,640), ty=R(300,940); if(!reOnLand(tx,ty) || reInPoly(tx,ty,RE_CITY)) continue; tree(tx,ty,R(.9,1.6),['#3e7536','#4a8340','#356b2f'][Math.floor(r()*3)]); }
      const palm=(x,y)=>{ g.strokeStyle='#2f7a3a'; g.lineWidth=.7; for(let a=0;a<5;a++){ const an=a*1.256+r(); g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.cos(an)*2.4,y+Math.sin(an)*2.4); g.stroke(); } };
      for(let y=606;y<920;y+=7) palm(689+(y<700?(y-616)*0.07:y<860?7:7-(y-860)*0.15)+R(-1,1)-7, y+R(-2,2));
      RE_KEYS.forEach(k=>{ for(let i=0;i<4;i++) palm(k[0]+R(-k[2]*.5,k[2]*.5), k[1]+R(-k[3]*.4,k[3]*.4)); });
      for(let i=0;i<40;i++){ const x=R(470,600), y=R(924,948); if(reOnLand(x,y)) palm(x,y); }
      RE_TER.cv=cv; RE_TER.state=2; RE_TER.cbs.splice(0).forEach(f=>{ try{ f(); }catch(e){} });
    };
    setTimeout(step, 30);
  }
  const RE_ATL={cv:null};
  function reAtlasBuild(){
    if(RE_ATL.cv) return RE_ATL.cv;
    const S=RE_S, cv=document.createElement('canvas'); cv.width=RE_W*S; cv.height=RE_H*S; const g=cv.getContext('2d'), r=reRng(91), R=(a,b)=>a+r()*(b-a);
    g.setTransform(S,0,0,S,0,0);
    const land=new Path2D(RE_COAST_D), bar=new Path2D(RE_BAR_D), mad=new Path2D(RE_MAD_D), lake=new Path2D(RE_LAKE_D), city=new Path2D(RE_CITY_D), keys=new Path2D();
    RE_KEYS.forEach(k=>{ keys.moveTo(k[0]+k[2],k[1]); keys.ellipse(k[0],k[1],k[2],k[3],0,0,Math.PI*2); });
    const all=[land,bar,mad,keys];
    const sea=g.createRadialGradient(350,560,120,350,560,760); sea.addColorStop(0,'#5cc6ee'); sea.addColorStop(1,'#2a9fdc'); g.fillStyle=sea; g.fillRect(0,0,RE_W,RE_H);
    g.save(); g.shadowColor='#a9e6f8'; g.shadowBlur=40*S; g.fillStyle='#8ed9f3'; all.forEach(p=>g.fill(p)); g.restore();
    g.save(); g.lineWidth=12; g.strokeStyle='#9fe0f5'; all.forEach(p=>g.stroke(p)); g.restore();
    g.save(); g.lineWidth=4.5; g.strokeStyle='#f2e3ab'; all.forEach(p=>g.stroke(p)); g.restore();
    g.fillStyle='#b5d885'; all.forEach(p=>g.fill(p));
    g.save(); g.clip(land);
    g.fillStyle='#e7d08e'; g.fill(new Path2D(reSmooth(RE_DESERT,true,30,8)));
    for(let i=0;i<120;i++){ const x=R(70,470), y=R(60,300); if(!reInPoly(x,y,RE_DESERT)) continue; g.strokeStyle='rgba(205,170,95,.35)'; g.lineWidth=.8; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+8,y-4,x+18,y+1); g.stroke(); }
    // Wälder & Hügel: weiche dunklere Flecken
    RE_FOREST.forEach(([x,y,rr])=>{ for(let i=0;i<rr*0.9;i++){ const a=r()*Math.PI*2, d=Math.sqrt(r())*rr; g.fillStyle='rgba(126,178,82,.45)'; g.beginPath(); g.arc(x+Math.cos(a)*d, y+Math.sin(a)*d*0.85, R(6,13), 0, Math.PI*2); g.fill(); } });
    // Berge (Blacky Hilly): Höhenlinien + Schattierung
    RE_MTN.forEach(([x,y,rr])=>{ for(let k=5;k>=1;k--){ const q=k/5; g.fillStyle=k%2?'rgba(140,186,96,.55)':'rgba(170,204,120,.55)'; g.beginPath(); for(let a=0;a<=24;a++){ const an=a/24*Math.PI*2, j=1+0.12*Math.sin(an*3+x)+0.08*Math.cos(an*5+y); const px=x+Math.cos(an)*rr*q*j, py=y+Math.sin(an)*rr*q*j*0.85; a?g.lineTo(px,py):g.moveTo(px,py); } g.closePath(); g.fill(); }
      const sh=g.createRadialGradient(x+rr*.3,y+rr*.3,2,x,y,rr); sh.addColorStop(0,'rgba(60,90,40,.18)'); sh.addColorStop(1,'rgba(60,90,40,0)'); g.fillStyle=sh; g.beginPath(); g.arc(x,y,rr,0,Math.PI*2); g.fill();
      g.fillStyle='rgba(255,255,255,.55)'; g.beginPath(); g.arc(x-rr*.12,y-rr*.12,rr*.14,0,Math.PI*2); g.fill(); });
    // Sumpf
    for(let i=0;i<70;i++){ const a=r()*Math.PI*2, d=Math.sqrt(r())*70; g.fillStyle='rgba(95,170,160,.45)'; g.beginPath(); g.ellipse(244+Math.cos(a)*d, 560+Math.sin(a)*d*0.8, R(2,6), R(1.5,3.5), r()*3, 0, Math.PI*2); g.fill(); }
    // Golf & Flughafen
    g.fillStyle='#a3dd77'; g.beginPath(); g.ellipse(506,566,46,40,-0.3,0,Math.PI*2); g.fill();
    g.save(); g.translate(566,446); g.rotate(-0.5); g.fillStyle='#d9dde1'; g.fillRect(-48,-13,96,32); g.fillStyle='#bfc5cb'; g.fillRect(-50,-5,100,9); g.restore();
    // Flüsse
    const river=(pts,w)=>{ g.strokeStyle='#59bde9'; g.lineWidth=w; g.lineCap='round'; g.lineJoin='round'; g.stroke(new Path2D(reSmooth(pts,false))); };
    river([[360,452],[348,520],[326,600],[300,680],[262,760],[226,830],[204,884]],3.2); river([[506,300],[470,330],[436,372]],2.4); river([[230,250],[262,300],[302,380]],2);
    g.restore();
    g.save(); g.lineWidth=5; g.strokeStyle='#9fe0f5'; g.stroke(lake); g.restore(); g.fillStyle='#45b4e8'; g.fill(lake);
    // Städte: helle Flächen mit weißem Straßenraster
    const town=(clip, x0,y0,x1,y1, st, ang, col)=>{ g.save(); g.clip(land); if(clip) g.clip(clip); else { g.beginPath(); g.rect(x0,y0,x1-x0,y1-y0); g.clip(); }
      g.fillStyle=col||'#e6e9ec'; g.fillRect(x0,y0,x1-x0,y1-y0); g.translate((x0+x1)/2,(y0+y1)/2); g.rotate(ang||0); g.strokeStyle='#ffffff'; g.lineWidth=.9; const w=(x1-x0)*0.8, h=(y1-y0)*0.8;
      for(let x=-w;x<w;x+=st){ g.beginPath(); g.moveTo(x,-h); g.lineTo(x,h); g.stroke(); } for(let y=-h;y<h;y+=st*0.8){ g.beginPath(); g.moveTo(-w,y); g.lineTo(w,y); g.stroke(); } g.restore(); };
    town(city, 270,690,600,930, 6, 0.1);
    town(null, 158,834,278,904, 5, -0.05, '#dfe3e7');
    town(null, 528,598,640,712, 7, 0.35, '#e9ebe6');
    town(null, 168,118,292,218, 6, 0.0, '#ece6d8');
    town(null, 122,650,238,764, 5, -0.25, '#ebe2dc');
    g.save(); g.clip(bar); g.fillStyle='#e9ebee'; g.fillRect(660,590,50,350); g.restore();
    g.save(); g.clip(mad); g.fillStyle='#d4ecb4'; g.fillRect(570,990,90,80); g.restore();
    RE_ATL.cv=cv; return cv;
  }
  // GTA-artige Straßenkarte beim Reinzoomen: dunkles Land, helle Straßen (Vektor → bleibt scharf)
  function reStreetGrid(x0,y0,x1,y1,st,ang,seed){ const r=reRng(seed), cx=(x0+x1)/2, cy=(y0+y1)/2, w=(x1-x0)*0.75, h=(y1-y0)*0.75, ca=Math.cos(ang), sa=Math.sin(ang), P=(x,y)=>(cx+x*ca-y*sa).toFixed(1)+' '+(cy+x*sa+y*ca).toFixed(1);
    let d='', dm=''; const seg=(ax,ay,bx,by,main)=>{ const L=Math.hypot(bx-ax,by-ay), n=Math.max(1,Math.round(L/(st*2.2))); for(let i=0;i<n;i++){ if(!main && r()<0.13) continue; const t0=i/n, t1=(i+1)/n; const p='M'+P(ax+(bx-ax)*t0, ay+(by-ay)*t0)+' L'+P(ax+(bx-ax)*t1, ay+(by-ay)*t1); if(main) dm+=p; else d+=p; } };
    let k=0; for(let x=-w;x<=w;x+=st,k++) seg(x,-h,x,h, k%5===2); k=0; for(let y=-h;y<=h;y+=st*0.85,k++) seg(-w,y,w,y, k%6===3);
    return [d,dm]; }
  function reStreetSvg(){
    const areas=[['reClCity',RE_CITY_D,270,690,600,930,6.4,0.1,3],['reClTok','M160 840 L276 832 L272 900 L196 904 L156 880 Z',150,826,282,908,5.2,-0.05,4],['reClMon','M528 598 L640 598 L640 712 L528 712 Z',528,598,640,712,6.8,0.35,5],['reClDub','M168 118 L292 118 L292 218 L168 218 Z',168,118,292,218,6.4,0,6],['reClVer','M122 650 L238 650 L238 764 L122 764 Z',122,650,238,764,5.4,-0.25,7],['reClBar',RE_BAR_D,660,590,710,940,4.6,1.52,8],['reClMad',RE_MAD_D,570,990,660,1070,5,0.2,9]];
    let x='<g id="reStreetL" class="reStreetL"><rect x="-400" y="-400" width="'+(RE_W+800)+'" height="'+(RE_H+800)+'" fill="#1a1d20"/>';
    x+='<defs><clipPath id="reClLand"><path d="'+RE_COAST_D+'"/><path d="'+RE_BAR_D+'"/><path d="'+RE_MAD_D+'"/></clipPath>'+areas.map(a=>'<clipPath id="'+a[0]+'"><path d="'+a[1]+'"/></clipPath>').join('')+'</defs>';
    x+='<g fill="#34383b" stroke="#454a4e" stroke-width="1.2"><path d="'+RE_COAST_D+'"/><path d="'+RE_BAR_D+'"/><path d="'+RE_MAD_D+'"/>'+RE_KEYS.map(k=>'<ellipse cx="'+k[0]+'" cy="'+k[1]+'" rx="'+k[2]+'" ry="'+k[3]+'"/>').join('')+'</g>';
    x+='<path d="'+RE_LAKE_D+'" fill="#1a1d20" stroke="#454a4e" stroke-width="1"/>';
    x+='<ellipse cx="506" cy="566" rx="44" ry="38" fill="#33433a" transform="rotate(-17 506 566)"/>';
    x+='<g fill="none" stroke-linecap="round" clip-path="url(#reClLand)">';
    areas.forEach(a=>{ const [d,dm]=reStreetGrid(a[2],a[3],a[4],a[5],a[6],a[7],a[8]); x+='<g clip-path="url(#'+a[0]+')"><path d="'+d+'" stroke="#6f7478" stroke-width=".75"/><path d="'+dm+'" stroke="#9a9fa3" stroke-width="1.5"/></g>'; });
    x+='</g></g>';
    return x; }
  // Vektor-Ebene (Straßen, Brücken, Beschriftung) – liegt scharf über dem Satellitenbild
  let reOvCache=null;
  function reOverlaySvg(){
    if(reOvCache) return reOvCache;
    const road=(a,b)=>{ const A=RE_NODES[a], B=RE_NODES[b], mx=(A[0]+B[0])/2+(A[1]-B[1])*0.07, my=(A[1]+B[1])/2+(B[0]-A[0])*0.07; return 'M'+A[0]+' '+A[1]+' Q'+mx.toFixed(1)+' '+my.toFixed(1)+' '+B[0]+' '+B[1]; };
    let s='<defs><filter id="reShadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.5" flood-opacity=".45"/></filter><clipPath id="reAvClip"><circle r="12"/></clipPath></defs>';
    s+=reStreetSvg();
    s+='<g id="reRoads" fill="none" stroke-linecap="round">';
    RE_EDGES.forEach(([a,b,w,br])=>{ s+='<path class="rc'+(br?' rb':'')+'" d="'+road(a,b)+'" stroke="'+(br?'#cfd6dd':'rgba(20,20,20,.45)')+'" stroke-width="'+(w===2?5.6:4.2)+'"/>'; });
    RE_EDGES.forEach(([a,b,w,br])=>{ s+='<path class="rf'+(br?' rb':w===2?' rh':'')+'" d="'+road(a,b)+'" stroke="'+(br?'#8a939c':w===2?'#f7c948':'#f2efe6')+'" stroke-width="'+(w===2?3.4:2.2)+'"/>'; if(w===2) s+='<path class="rd" d="'+road(a,b)+'" stroke="#fff6d0" stroke-width=".5" stroke-dasharray="3 3"/>'; });
    s+='</g>';
    s+=[['I-95',548,380],['I-95',470,690],['A1',290,140],['B7',340,640]].map(([t,x,y])=>'<g class="reShield" transform="translate('+x+' '+y+')"><rect x="-10" y="-5.5" width="20" height="11" rx="3" fill="#2f7fd1" stroke="#fff" stroke-width="1.2"/><text y="3.2" font-size="6.5" font-weight="900" fill="#fff" text-anchor="middle">'+t+'</text></g>').join('');
    s+='<g id="reLabels" pointer-events="none" font-family="Georgia,serif" font-style="italic" text-anchor="middle" fill="#ffffff" stroke="#0b2440" stroke-width="2.2" paint-order="stroke" stroke-opacity=".55">'+
      '<text x="366" y="410" font-size="11" font-weight="700">Madison~sea</text>'+
      '<text x="350" y="1000" font-size="12" letter-spacing="3" fill-opacity=".8">KEBAB-SEE</text>'+
      '<text x="350" y="26" font-size="12" letter-spacing="3" fill-opacity=".8">GOLF VON DÖNERIA</text>'+
      '<text x="46" y="292" font-size="6.5" fill-opacity=".9">Palm Döneria</text></g>';
    return reOvCache=s;
  }

  // ---- Marker ----
  const reInit = n=>String(n||'?').replace(/[^A-Za-z0-9ÄÖÜäöü]/g,' ').trim().split(/\s+/).map(w=>w.charAt(0)).join('').slice(0,2).toUpperCase();
  function reMyPos(){ if(Array.isArray(re.pos) && re.pos.length===2 && isFinite(re.pos[0])) return re.pos; const L=RE_NODES[re.loc]||RE_NODES.F; return [L[0],L[1]]; }
  function reIsAt(x,y,rad){ const P=reMyPos(); return Math.hypot(P[0]-x,P[1]-y)<=(rad||26); }
  function reMarkers(){
    const lod=reLod(), near=lod>=1, ms=reMS();
    let s='';
    if(!near){
      Object.entries(RE_DIST).forEach(([key,D])=>{
        const ps=RE_PROPS.filter(p=>p.d===key), free=ps.filter(p=>!reOwnerOf(p)).length, mine=ps.filter(p=>reIsMine(p)).length;
        s+='<g class="reDist" data-dist="'+key+'" transform="translate('+(D.lx||D.x)+' '+(D.ly||D.y)+') scale('+ms+')"><rect x="-40" y="-13" width="80" height="26" rx="13" fill="#0b1226" fill-opacity=".86" stroke="'+D.c+'" stroke-width="1.5"/>'+
          '<text y="-1.5" font-size="9" font-weight="900" fill="#fff" text-anchor="middle">'+musEsc(D.n)+'</text><text y="8.5" font-size="7" fill="'+D.c+'" text-anchor="middle" font-weight="800">'+free+' frei'+(mine?' · '+mine+' deins':'')+'</text></g>';
      });
    } else {
      if(lod<2) Object.entries(RE_DIST).forEach(([dk,D])=>{ if(dk==='lake') return; s+='<text class="reDName" x="'+D.x+'" y="'+(D.y-4)+'" font-size="'+(14*ms)+'" fill="#ffffff" fill-opacity=".6" text-anchor="middle" font-weight="900" letter-spacing="'+(2*ms)+'" font-family="Georgia,serif" font-style="italic" stroke="#0b1226" stroke-opacity=".45" stroke-width="'+(3*ms)+'" paint-order="stroke" pointer-events="none">'+musEsc(D.n.toUpperCase())+'</text>'; });
      RE_POIS.forEach(p=>{ s+='<g class="rePoi" data-poi="'+p.app+'" transform="translate('+p.x+' '+p.y+') scale('+ms+')"><rect x="-12" y="-12" width="24" height="24" rx="7" fill="#101828" stroke="#ffffff" stroke-width="1.5" filter="url(#reShadow)"/><text y="5" font-size="13" text-anchor="middle">'+p.i+'</text>'+(lod>=2?'<text y="22" font-size="7.5" font-weight="900" fill="#fff" text-anchor="middle" stroke="#000" stroke-width="2.4" paint-order="stroke">'+musEsc(p.n)+'</text>':'')+'</g>'; });
      RE_PROPS.forEach(p=>{
        const o=reOwnerOf(p), mine=reIsMine(p), b=re.builds[p.id], vis=RE.filter==='all' || (RE.filter==='free'&&!o) || (RE.filter==='mine'&&mine) || (RE.filter==='players'&&o&&!mine) || (RE.filter==='plots'&&p.plot) || (RE.filter==='special'&&(p.special||p.op));
        if(!vis) return;
        const sc=ms*(lod>=2?1.15:0.95), sel=RE.sel===p.id;
        let badge='';
        if(mine) badge='<circle cx="8" cy="-15" r="5" fill="#ffd60a" stroke="#fff" stroke-width="1.2"/><text x="8" y="-12.7" font-size="6.5" text-anchor="middle">★</text>';
        else if(o) badge='<circle cx="8" cy="-15" r="4.6" fill="#2bd3ff" stroke="#fff" stroke-width="1.2"/><path d="M6 -14.2 a2 2 0 1 1 4 0 M5.3 -12.2 h5.4" stroke="#063" stroke-width="1" fill="none"/>';
        let body;
        if(p.op||p.special) body='<path d="M0 6 L-6 -2 A9 9 0 1 1 6 -2 Z" fill="'+(p.op?'#1a0b2e':'#2a1d00')+'" stroke="'+(p.op?'#e0b3ff':'#ffd60a')+'" stroke-width="1.4" filter="url(#reShadow)"/><text y="-4" font-size="9" text-anchor="middle">'+p.i+'</text>';
        else if(p.plot){ const ic=b&&!b.done?'🏗️':b&&b.done?'🏡':''; body=ic?'<rect x="-8" y="-15" width="16" height="16" rx="4" fill="#fff" stroke="#25a244" stroke-width="1.4" filter="url(#reShadow)"/><text y="-3.5" font-size="10" text-anchor="middle">'+ic+'</text>':'<rect x="-7" y="-13" width="14" height="13" rx="2" fill="#25a24433" stroke="#25a244" stroke-width="1.6" stroke-dasharray="3 2"/><text y="-3.5" font-size="8" font-weight="900" fill="#25a244" text-anchor="middle">+</text>'; }
        else body=reMonoIcon(p, o);
        s+='<g class="rePin'+(sel?' sel':'')+'" data-pid="'+p.id+'" transform="translate('+p.x+' '+p.y+') scale('+sc+')">'+
          (sel?'<circle cy="-7" r="14" fill="none" stroke="#ffd60a" stroke-width="2.5"><animate attributeName="r" values="11;17;11" dur="1.4s" repeatCount="indefinite"/></circle>':'')+body+badge+'</g>';
      });
    }
    // Aktivitäten
    RE_ACTS.forEach(a=>{ s+='<g class="reAct" data-act="'+a.id+'" transform="translate('+a.x+' '+a.y+') scale('+ms*(near?1:0.8)+')"><circle r="12" fill="'+(a.kind==='golf'?'#2f9e44':'#0e7fbf')+'" stroke="#fff" stroke-width="2" filter="url(#reShadow)"/><text y="4.5" font-size="12" text-anchor="middle">'+a.i+'</text>'+(lod>=2?'<text y="23" font-size="7.5" font-weight="900" fill="#fff" text-anchor="middle" stroke="#000" stroke-width="2.4" paint-order="stroke">'+musEsc(a.n)+'</text>':'')+'</g>'; });
    // Berühmte Häuser (mit Profilbild)
    RE_FAMOUS.forEach(f=>{ const sel=RE.sel==='fam:'+f.id; s+='<g class="reFam" data-fam="'+f.id+'" transform="translate('+f.x+' '+f.y+') scale('+ms*(near?1.05:0.75)+')">'+(sel?'<circle r="19" fill="none" stroke="#ffd60a" stroke-width="2.5"><animate attributeName="r" values="16;21;16" dur="1.4s" repeatCount="indefinite"/></circle>':'')+
      '<circle r="14.5" fill="'+f.c1+'" stroke="#ffd60a" stroke-width="2.5" filter="url(#reShadow)"/><text y="4.5" font-size="11" font-weight="900" fill="#fff" text-anchor="middle">'+reInit(f.n)+'</text>'+(RE_AVOK[f.id]?'<image href="'+reAvatar(f)+'" x="-12" y="-12" width="24" height="24" clip-path="url(#reAvClip)" preserveAspectRatio="xMidYMid slice"/>':'')+
      '<circle cx="10" cy="-10" r="5" fill="#ffd60a" stroke="#fff" stroke-width="1"/><text x="10" y="-7.6" font-size="6.5" text-anchor="middle">⭐</text>'+''+(reFamMate(f)?'<circle cx="-10" cy="-10" r="5" fill="#2bd36b" stroke="#fff" stroke-width="1"/><text x="-10" y="-7.6" font-size="6" text-anchor="middle">🏠</text>':'')+'</g>'; });
    // Andere Spieler (live)
    const me=reMyUid();
    (RE.players||[]).forEach(pl=>{ if(pl.id===me) return; s+='<g class="rePl" data-pl="'+pl.id+'" transform="translate('+pl.x+' '+pl.y+') scale('+ms+')"><circle r="9" fill="#7b5cff" stroke="#2bffd5" stroke-width="2" filter="url(#reShadow)"/><text y="3.5" font-size="9" font-weight="900" fill="#fff" text-anchor="middle">'+musEsc((pl.name||'?').charAt(0).toUpperCase())+'</text>'+(pl.act?'<text x="9" y="-6" font-size="8">'+(pl.act==='fish'?'🎣':pl.act==='golf'?'⛳':'🚗')+'</text>':'')+(lod>=2?'<text y="20" font-size="7.5" font-weight="900" fill="#a8fff0" text-anchor="middle" stroke="#000" stroke-width="2.4" paint-order="stroke">@'+musEsc(pl.name||'')+'</text>':'')+'</g>'; });
    // Mein Standort
    const L=reMyPos();
    if(!RE.drive) s+='<g transform="translate('+L[0]+' '+L[1]+') scale('+ms+')"><circle r="8" fill="#2bffd5" opacity=".35"><animate attributeName="r" values="7;14;7" dur="2s" repeatCount="indefinite"/></circle><circle r="5" fill="#2bffd5" stroke="#fff" stroke-width="1.8"/></g>';
    return s;
  }
  function reDriveLayer(){
    const D=RE.drive; if(!D) return '';
    const pts=D.pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L'), sc=reMS();
    return '<path d="M'+pts+'" fill="none" stroke="#2bffd5" stroke-width="'+(4*sc)+'" stroke-dasharray="'+(8*sc)+' '+(6*sc)+'" opacity=".9"/>'+
      '<g id="reCar" transform="translate('+D.pos[0]+' '+D.pos[1]+') scale('+sc+')"><circle r="10" fill="#0b1226" stroke="#2bffd5" stroke-width="2"/><text y="4" font-size="11" text-anchor="middle">'+D.icon+'</text></g>';
  }

  // ---- Oberfläche ----
  function reEnsureRoot(){
    const root=el('reRoot'); if(root.dataset.built) return root;
    root.dataset.built='1';
    root.innerHTML='<div id="reSat"></div><svg id="reSvg" viewBox="0 0 '+RE_W+' '+RE_H+'" preserveAspectRatio="xMidYMid meet"><g id="reWorld"><g id="reOvL">'+reOverlaySvg()+'</g><g id="reDrvL"></g><g id="reMkL"></g></g></svg>'+
      '<div class="reTop"><button class="reBack" id="reBack">‹</button><div class="reTitle"><b>Isla Döneria</b><small id="reSub">Immobilien</small></div><div class="reMoney" id="reMoney"></div></div>'+
      '<div class="reChips" id="reChips"></div><div class="reWxBar" id="reWxBar"></div>'+
      '<div class="reSide"><button id="re3dB" title="3D">3D</button><button id="reMode" title="Ansicht">🛰️</button><button id="reZin">＋</button><button id="reZout">－</button><button id="reMe">◎</button><button id="reMine">🏠</button><button id="reInbox">📬<i id="reInboxN"></i></button><button id="reRouteB">🧭</button></div>'+
      '<div class="reNightL" id="reNightL"></div><div class="reSheet" id="reSheet"></div><div class="reModal hidden" id="reModal"></div><div class="reNews hidden" id="reNews"></div><div class="reFull hidden" id="reFull"></div><div class="reDriveHud hidden" id="reDriveHud"></div><div class="reToastLine" id="reLine"></div>';
    reBindMap();
    el('reBack').onclick=()=>openApp('home');
    el('reZin').onclick=()=>reZoom(1.5); el('reZout').onclick=()=>reZoom(1/1.5);
    el('reMe').onclick=()=>{ const L=reMyPos(); reFly(L[0],L[1],1.8); };
    el('re3dB').onclick=()=>{ re.view3d=(re.view3d===false); reApply3d(); reLine(re.view3d?'🏙️ 3D-Ansicht':'🗺️ 2D-Ansicht'); try{ saveCurrentAccount(); }catch(e){} };
    el('reMode').onclick=()=>{ RE.mode=RE.mode==='sat'?'map':'sat'; reApplyMode(); reLine(RE.mode==='sat'?'🛰️ Detailliert: Satellit':'🗺️ Karte – reinzoomen für die Straßenkarte'); };
    el('reMine').onclick=()=>reOpenModal('mine'); el('reInbox').onclick=()=>reOpenModal('inbox'); el('reRouteB').onclick=()=>reOpenModal('route');
    return root;
  }
  function reApply3d(){ const r=el('reRoot'); if(!r) return; const on=re.view3d!==false; let three=false; if(on){ try{ three=rm3Open(); }catch(e){ console.warn(e); three=false; } } else { try{ rm3Close(); }catch(e){} } r.classList.toggle('re3d', on && !three); const b=el('re3dB'); if(b){ b.textContent=on?'2D':'3D'; b.classList.toggle('on', on); } try{ rmHud(); rmCityLoad(false); }catch(e){} }
  function reApplyMode(){ const r=el('reRoot'); if(!r) return; const sat=RE.mode==='sat'; r.classList.toggle('mSat', sat); r.classList.toggle('mMap', !sat); r.classList.toggle('lodZ', reLod()>=2);
    const b=el('reMode'); if(b){ b.textContent=sat?'🗺️':'🛰️'; b.title=sat?'Karte':'Satellit (detailliert)'; } if(sat) reAttachTerrain(); }
  function reAttachTerrain(){
    const host=el('reSat'); if(!host) return;
    const at=reAtlasBuild(); if(at.parentNode!==host){ at.className='reCanvas reAtl'; host.appendChild(at); }
    if(RE.mode!=='sat'){ reApplyView(); return; }
    if(RE_TER.state===2){ if(RE_TER.cv.parentNode!==host){ RE_TER.cv.className='reCanvas reSatC'; host.appendChild(RE_TER.cv); } const l=el('reLoad'); if(l) l.remove(); reApplyView(); return; }
    if(!el('reLoad')){ const l=document.createElement('div'); l.className='reLoad'; l.id='reLoad'; l.textContent='🛰️ Satellitenbild lädt …'; host.appendChild(l); }
    if(!RE_TER.cbs.includes(reAttachTerrain)) RE_TER.cbs.push(reAttachTerrain); reTerrainBuild();
  }
  function reBase(){ const svg=el('reSvg'); if(!svg) return RE.base||0.4; const r=svg.getBoundingClientRect(); if(r.width>0){ RE.base=Math.min(r.width/RE_W, r.height/RE_H); RE.ox=(r.width-RE_W*RE.base)/2; RE.oy=(r.height-RE_H*RE.base)/2; } return RE.base||0.4; }
  const rePPU = ()=>(RE.base||reBase())*RE.view.k;
  const reMS = ()=>1/rePPU();
  const reLod = ()=>{ const p=rePPU(); return p<0.8?0:p<1.6?1:2; };
  function reApplyView(){
    const v=RE.view, w=el('reWorld'); if(!w) return;
    w.setAttribute('transform','translate('+v.x.toFixed(1)+' '+v.y.toFixed(1)+') scale('+v.k.toFixed(4)+')');
    const host=el('reSat'); if(host) host.querySelectorAll('canvas').forEach(cv=>{ const b=RE.base||reBase(); cv.style.transform='translate('+((RE.ox||0)+b*v.x).toFixed(2)+'px,'+((RE.oy||0)+b*v.y).toFixed(2)+'px) scale('+(b*v.k/RE_S).toFixed(5)+')'; });
  }
  function reClampView(){ const v=RE.view, base=RE.base||0.4; v.k=Math.max(0.9, Math.min(3.6/base, v.k)); const wx=(RE_W/2-v.x)/v.k, wy=(RE_H/2-v.y)/v.k, cx=Math.max(30,Math.min(RE_W-30,wx)), cy=Math.max(30,Math.min(RE_H-30,wy)); v.x=RE_W/2-cx*v.k; v.y=RE_H/2-cy*v.k; }
  function reZoom(f, cx, cy){
    try{ if(RM3.on && RM3.built){ rm3ZoomBy(f); return; } }catch(e){}
    const v=RE.view; cx=cx==null?RE_W/2:cx; cy=cy==null?RE_H/2:cy;
    const wx=(cx-v.x)/v.k, wy=(cy-v.y)/v.k; v.k*=f; reClampView(); v.x=cx-wx*v.k; v.y=cy-wy*v.k; reClampView(); reApplyView(); reDrawMarkers();
  }
  function reFly(x,y,ppu){ try{ if(RM3.on && RM3.built) rm3Fly(x,y,ppu?Math.max(5,30/ppu):RM3.cam.dist*0.8); }catch(e){} const v=RE.view; if(ppu) v.k=ppu/(RE.base||reBase()); v.x=RE_W/2-x*v.k; v.y=RE_H/2-y*v.k; reClampView(); reApplyView(); reDrawMarkers(); }
  function reSvgPoint(ev){ const svg=el('reSvg'), r=svg.getBoundingClientRect(); const sc=Math.min(r.width/RE_W, r.height/RE_H), ox=(r.width-RE_W*sc)/2, oy=(r.height-RE_H*sc)/2; return [(ev.clientX-r.left-ox)/sc, (ev.clientY-r.top-oy)/sc]; }
  function reBindMap(){
    const svg=el('reSvg'), pts=new Map(); let start=null, moved=false, pinch=null, redrawT=null;
    const later=()=>{ clearTimeout(redrawT); redrawT=setTimeout(reDrawMarkers, 120); };
    window.addEventListener('resize', ()=>{ if(currentApp==='immobilien'){ reBase(); reClampView(); reApplyView(); reDrawMarkers(); } });
    svg.addEventListener('pointerdown', e=>{ reBase(); svg.setPointerCapture(e.pointerId); pts.set(e.pointerId, reSvgPoint(e)); moved=false;
      if(pts.size===1){ const p=pts.get(e.pointerId); start={p, x:RE.view.x, y:RE.view.y, t:e.target}; }
      if(pts.size===2){ const [a,b]=[...pts.values()]; pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]), k:RE.view.k, cx:(a[0]+b[0])/2, cy:(a[1]+b[1])/2, x:RE.view.x, y:RE.view.y}; } });
    svg.addEventListener('pointermove', e=>{ if(!pts.has(e.pointerId)) return; pts.set(e.pointerId, reSvgPoint(e));
      if(pts.size===2 && pinch){ const [a,b]=[...pts.values()], d=Math.hypot(a[0]-b[0],a[1]-b[1]); const v=RE.view, wx=(pinch.cx-pinch.x)/pinch.k, wy=(pinch.cy-pinch.y)/pinch.k; v.k=pinch.k*d/pinch.d; reClampView(); v.x=pinch.cx-wx*v.k; v.y=pinch.cy-wy*v.k; reClampView(); reApplyView(); moved=true; later(); return; }
      if(start){ const p=pts.get(e.pointerId), dx=p[0]-start.p[0], dy=p[1]-start.p[1]; if(Math.hypot(dx,dy)>4) moved=true; if(moved){ RE.view.x=start.x+dx; RE.view.y=start.y+dy; reClampView(); reApplyView(); } } });
    const up=e=>{ const was=pts.has(e.pointerId); pts.delete(e.pointerId); if(pts.size<2) pinch=null;
      if(was && !moved && start && pts.size===0){ const tg=start.t||e.target, t=tg&&tg.closest ? tg.closest('[data-pid],[data-poi],[data-dist],[data-fam],[data-act],[data-pl]') : null, ds=t?t.dataset:{};
        if(ds.pid) reSelect(ds.pid); else if(ds.poi) reSelectPoi(ds.poi); else if(ds.fam) reSelectX('fam:'+ds.fam); else if(ds.act) reSelectX('act:'+ds.act); else if(ds.pl) reSelectX('pl:'+ds.pl);
        else if(ds.dist){ const D=RE_DIST[ds.dist]; reFly(D.x, D.y, 1.7); } else { RE.sel=null; reSheet(); reDrawMarkers(); } }
      if(pts.size===0){ start=null; if(moved) later(); } };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    svg.addEventListener('wheel', e=>{ e.preventDefault(); const p=reSvgPoint(e); reZoom(e.deltaY<0?1.15:1/1.15, p[0], p[1]); }, {passive:false});
  }
  function reDrawMarkers(){ try{ if(RM3.built) rm3Refresh(); }catch(e){} const rr=el('reRoot'); if(rr) rr.classList.toggle('lodZ', reLod()>=2); const L=el('reMkL'); if(L) L.innerHTML=reMarkers(); const D=el('reDrvL'); if(D) D.innerHTML=reDriveLayer(); }
  function reRenderChrome(){
    if(!el('reMoney')) return;
    el('reMoney').textContent=fmtMoney(money)+' €';
    el('reSub').textContent = reOnline() ? '🟢 Online · @'+CL.username+((RE.players||[]).length?' · '+RE.players.filter(p=>p.id!==reMyUid()).length+' Spieler auf der Insel':'') : (MODDED?'Testversion · nur lokal':'⚪ Offline – Online-Konto nötig zum Kaufen');
    const F=[['all','Alle'],['free','Frei'],['mine','Meine'],['players','Spieler'],['plots','Grundstücke'],['special','Besondere']];
    el('reChips').innerHTML=F.map(([k,l])=>'<button class="'+(RE.filter===k?'on':'')+'" data-ref="'+k+'">'+l+'</button>').join('');
    el('reChips').querySelectorAll('[data-ref]').forEach(b=>b.onclick=()=>{ RE.filter=b.dataset.ref; if(reLod()<1) reFly(420,640,1.0); reRenderChrome(); reDrawMarkers(); });
    const n=RE.inbox.filter(t=>t.status==='open').length+(RE.golfIn||[]).filter(g=>g.status==='open').length; el('reInboxN').textContent=n?n:''; el('reInboxN').style.display=n?'':'none';
  }
  function reLine(t){ const l=el('reLine'); if(!l) return; l.textContent=t; l.classList.add('show'); clearTimeout(reLine._t); reLine._t=setTimeout(()=>l.classList.remove('show'), 2600); }
  function reSelect(pid){ RE.sel=pid; reDrawMarkers(); reSheet(); sfxTap(); }
  function reSelectPoi(app){ RE.sel='poi:'+app; reSheet(); sfxTap(); }
  function reSelectX(k){ RE.sel=k; reDrawMarkers(); reSheet(); sfxTap(); }
  // Hausbild: eigenes Block-Design > Grundbuch > gezeichnetes Standardhaus
  function reMcOf(p){ const o=re.owned[p.id]; if(o && o.mc) return o.mc; const es=RE.estates[p.id]; if(es && es.mc && (!o || !reIsMine(p))) return es.mc; return null; }
  function reArtFor(p, opt){
    const b=re.builds[p.id], D=RE_DIST[p.d], mc=reMcOf(p);
    const it3=(re.owned[p.id]&&re.owned[p.id].int)||(RE.estates[p.id]&&RE.estates[p.id].int);
    if(mc && !(it3 && it3.o) && !(b && !b.done)) return '<img class="reMcArt" src="'+reMcImg(mc)+'" alt="">';
    if(p.plot && !b) return '<div class="rePlotArt"><span>🟩</span><b>'+p.m2.toLocaleString('de-DE')+' m²</b><small>Bauland · '+musEsc(D.n)+'</small></div>';
    const dz = p.plot ? b.design : ((re.owned[p.id]&&re.owned[p.id].design) || (RE.estates[p.id]&&RE.estates[p.id].design) || reDefDesign(p));
    return reHouseSvg(Object.assign({}, dz||reDefDesign(p), it3&&it3.o?{color:it3.o}:{}, it3&&it3.rt?{roof:it3.rt==='hip'?'gable':it3.rt}:{}), {night:p.op, site:b&&!b.done});
  }
  // ---- Detailkarte (Bottom-Sheet) ----
  function reSheet(){
    const sh=el('reSheet'); if(!sh) return; const esc=musEsc;
    if(!RE.sel){ sh.classList.remove('open'); sh.innerHTML=''; return; }
    const on=(id,fn)=>{ if(el(id)) el(id).onclick=fn; }, close='<div class="reGrab"></div><button class="reX" id="reX">✕</button>';
    const fin=h=>{ sh.innerHTML=h; sh.classList.add('open'); on('reX', ()=>{ RE.sel=null; reSheet(); reDrawMarkers(); }); };
    if(RE.sel.startsWith('poi:')){
      const P=RE_POIS.find(x=>x.app===RE.sel.slice(4)); if(!P) return; const locked=!isAppUnlocked(P.app);
      fin(close+'<div class="rePoiHead"><div class="glyph '+P.g+'">'+P.i+'</div><div><b>'+esc(P.n)+'</b><small>'+esc((APP_NAMES[P.app]||P.app))+'</small></div></div>'+
        '<div class="reBtns"><button class="reBtn gold" id="reOpenApp"'+(locked?' disabled':'')+'>'+(locked?'🔒 Gesperrt':'App öffnen')+'</button><button class="reBtn" id="reGoPoi">🧭 Hinfahren</button></div>');
      on('reOpenApp', ()=>openApp(P.app)); on('reGoPoi', ()=>reStartRoute(reNearest(P.x,P.y), {x:P.x,y:P.y,label:P.n, poi:P.app}));
      return;
    }
    if(RE.sel.startsWith('fam:')){
      const f=reFam(RE.sel.slice(4)); if(!f) return; const at=reIsAt(f.x,f.y), rung=(re.bell||{})[f.id]===reDayKey();
      fin(close+'<div class="reArt famous"><img class="reMcArt" src="'+reMcImg(reFamMc(f))+'" alt=""><span class="reBadge sp">⭐ PROMI-HAUS</span></div>'+
        '<div class="reFamHead"><div class="reAv" style="background:'+f.c1+'"><b>'+reInit(f.n)+'</b><img src="'+reAvatar(f)+'" alt="" onerror="this.remove()"></div><div><b>'+esc(reFamName(f))+'</b><small>'+esc(f.tag)+' · '+esc(RE_DIST[f.d].n)+'</small></div></div>'+reFamBox(f)+
        '<div class="reBtns"><button class="reBtn gold" id="reFamIn">🚪 Haus betreten</button>'+reFamBtn(f)+'<button class="reBtn" id="reBell"'+(rung?' disabled':'')+'>'+(rung?'🔔 Heute schon geklingelt':at?'🔔 Klingeln':'🔔 Klingeln (vor Ort)')+'</button><button class="reBtn" id="reGo">🧭 Hinfahren</button></div><p class="reHint">Pro Promi-Haus gibt es genau einen Mitbewohner-Platz – auf der ganzen Insel. Klingeln geht einmal am Tag 👀</p>');
      on('reFamIn', ()=>reRoomOpen({fam:f})); on('reBell', ()=>reBellRing(f)); on('reFamJoin', ()=>reFamJoin(f)); on('reFamLeave', ()=>reFamLeave(f)); on('reGo', ()=>reStartRoute(reNearest(f.x,f.y), {x:f.x,y:f.y,label:f.n, fam:f.id}));
      return;
    }
    if(RE.sel.startsWith('act:')){
      const a=RE_ACTS.find(x=>x.id===RE.sel.slice(4)); if(!a) return; const at=reIsAt(a.x,a.y);
      let h=close+'<div class="rePoiHead"><div class="glyph" style="background:'+(a.kind==='golf'?'linear-gradient(160deg,#5fd36b,#1f7a33)':'linear-gradient(160deg,#4fc3f7,#0b5e9c)')+'">'+a.i+'</div><div><b>'+esc(a.n)+'</b><small>'+(a.kind==='golf'?'Golf · solo oder gegen Freunde':'Angeln · '+({sea:'Meer',lake:'See',reef:'Riff',harbor:'Hafen'}[a.water]))+(at?' · 📍 Du bist hier':'')+'</small></div></div>';
      if(a.kind==='fish'){ const F=reFishState(); h+='<div class="reStatRow"><div><b>'+F.total+'</b><small>Fische</small></div><div><b>'+Object.keys(F.caught).length+'/'+RE_FISH.length+'</b><small>Fischbuch</small></div><div><b>'+RE_RODS[F.rod-1].n+'</b><small>Angel</small></div></div>';
        h+='<div class="reBtns">'+(at?'<button class="reBtn gold" id="reActGo">🎣 Angeln starten</button>':'<button class="reBtn gold" id="reGo">🧭 Hinfahren zum Angeln</button>')+'<button class="reBtn" id="reFishBook">📖 Fischbuch</button></div>'; }
      else { const G=reGolfState(), inc=(RE.golfIn||[]).filter(x=>x.status==='open'); h+='<div class="reStatRow"><div><b>'+(G.best?G.best:'–')+'</b><small>Bestes Ergebnis</small></div><div><b>'+G.rounds+'</b><small>Runden</small></div><div><b>'+G.wins+'</b><small>Duell-Siege</small></div></div>';
        h+='<div class="reBtns">'+(at?'<button class="reBtn gold" id="reActGo">⛳ Solo-Runde · '+fmtMoney(RE_GOLF_FEE)+' €</button><button class="reBtn" id="reGolfDuel">🤝 Golf-Duell</button>':'<button class="reBtn gold" id="reGo">🧭 Hinfahren zum Golfclub</button>')+(inc.length?'<button class="reBtn" id="reGolfIn">📬 '+inc.length+' Herausforderung'+(inc.length>1?'en':'')+'</button>':'')+'</div>'; }
      if(!at) h+='<p class="reHint">Aktivitäten startest du nur vor Ort – fahr mit deinem Auto oder Taxi hin.</p>';
      fin(h);
      on('reGo', ()=>reStartRoute(reNearest(a.x,a.y), {x:a.x,y:a.y,label:a.n, act:a.id}));
      on('reActGo', ()=>{ if(a.kind==='fish') reFishOpen(a); else reGolfStart({mode:'solo'}); });
      on('reFishBook', ()=>reOpenModal('fishbook')); on('reGolfDuel', ()=>reOpenModal('golfduel')); on('reGolfIn', ()=>reOpenModal('inbox'));
      return;
    }
    if(RE.sel.startsWith('pl:')){
      const pl=(RE.players||[]).find(x=>x.id===RE.sel.slice(3)); if(!pl){ RE.sel=null; reSheet(); return; }
      const homes=RE_PROPS.filter(p=>RE.estates[p.id] && RE.estates[p.id].owner===pl.id);
      fin(close+'<div class="reFamHead"><div class="reAv" style="background:linear-gradient(135deg,#7b5cff,#2bffd5)"><b>'+esc((pl.name||'?').charAt(0).toUpperCase())+'</b></div><div><b>@'+esc(pl.name)+'</b><small>'+(pl.act==='fish'?'🎣 angelt gerade':pl.act==='golf'?'⛳ spielt Golf':'🚗 unterwegs')+' · '+esc(RE_NODES[reNearest(pl.x,pl.y)][2])+' · '+Math.max(1,Math.round((Date.now()-pl.at)/60000))+' Min</small></div></div>'+
        '<div class="reBtns"><button class="reBtn gold" id="rePlGolf">⛳ Zum Golf-Duell fordern</button>'+(homes.length?'<button class="reBtn" id="rePlHome">🏠 Sein Haus ('+homes.length+')</button>':'')+'</div>');
      on('rePlGolf', ()=>{ RE.golfTo=pl.name; reOpenModal('golfduel'); });
      on('rePlHome', ()=>{ const p=homes[0]; reFly(p.x,p.y,2); reSelect(p.id); });
      return;
    }
    const p=reProp(RE.sel); if(!p) return;
    const o=reOwnerOf(p), mine=reIsMine(p), D=RE_DIST[p.d], b=re.builds[p.id], val=reValue(p), K=RE_KINDS[p.k];
    const hasHouse=!p.plot || (b&&b.done);
    let h=close+'<div class="reArt">'+reArtFor(p)+(p.op?'<span class="reBadge op">💎 LEGENDÄR</span>':p.special?'<span class="reBadge sp">★ BESONDERES HAUS</span>':'')+'</div>';
    h+='<div class="reHead"><div><b>'+esc(p.special||p.op?p.n:(p.plot?p.n:K.n+' · '+p.n))+'</b><small><i style="background:'+D.c+'"></i>'+esc(D.n)+(p.plot?' · Grundstück':' · '+p.m2.toLocaleString('de-DE')+' m² · '+p.rooms+' Zimmer')+'</small>'+(p.plot||p.op||p.special?'':'<span class="reTierB" style="background:'+RE_TIERC[reTier(p)]+'">'+(reIsHotel(p)?'🏨 Hotel':'🏠 Haus')+' · '+RE_TIERN[reTier(p)]+'</span>')+'</div><div class="rePrice">'+fmtMoney(val)+' €<small>'+(o?(mine?'dein Wert':'Marktwert'):'Kaufpreis')+'</small></div></div>';
    if(o) h+='<div class="reOwner'+(mine?' me':'')+'"><span class="av">'+esc((o.ownerName||'?').charAt(0).toUpperCase())+'</span><div><b>'+(mine?'Gehört dir':'@'+esc(o.ownerName||'?'))+'</b><small>'+(mine?(b&&!b.done?'🏗️ Baustelle':'Miete: +'+fmtMoney(reRent(p))+' € pro Tag'):'Besitzer · Nachbar auf der Insel')+'</small></div></div>';
    if(p.special && !o) h+='<div class="reReq'+(reReqOk(p.req)?' ok':'')+'">'+(reReqOk(p.req)?'✅':'🔒')+' Voraussetzung: '+esc(p.reqT)+'</div>';
    if(b && !b.done){ const t=Date.now(), pr=b.startAt?Math.min(1,(t-b.startAt)/(b.doneAt-b.startAt)):0; h+='<div class="reBuild"><div><b>'+(b.startAt?'🏗️ Im Bau':'📜 Baugenehmigung '+(b.permit?'erteilt':'beantragt'))+'</b><small>'+(b.startAt?(pr>=1?'Fertig – jetzt einweihen!':'noch '+reMMSS(b.doneAt-t)):'')+'</small></div><i><b style="width:'+(pr*100)+'%"></b></i></div>'; }
    h+='<div class="reBtns">';
    if(!o){ const lk=p.special&&!reReqOk(p.req); if(hasHouse) h+='<button class="reBtn" id="reRoom">🚪 Besichtigen</button>'; const cw=lk?0:reBuyWait(); h+='<button class="reBtn gold" id="reBuy"'+(lk?' disabled':'')+'>'+(lk?'🔒 Ziel noch nicht erreicht':cw>0?'⏳ Kauf-Sperre · '+reHM(cw):(p.plot?'Grundstück kaufen':'Kaufen')+' · Notar')+'</button>'; }
    else if(mine){
      if(p.plot){ if(!b) h+='<button class="reBtn gold" id="reBuildB">🏗️ Haus planen</button>'; else if(b && !b.done && b.startAt && Date.now()>=b.doneAt) h+='<button class="reBtn gold" id="reFinish">🎉 Einweihen</button>'; else if(b && !b.done && !b.startAt) h+='<button class="reBtn gold" id="reBuildB">🏗️ Weiter planen</button>'; }
      if(hasHouse) h+='<button class="reBtn gold" id="reRoom">🏡 Haus & Garten (3D)<i class="reLiveN" id="reLiveN"></i></button><button class="reBtn" id="reItems">💎 Luxus</button>';
      h+='<button class="reBtn" id="reGarage">🚗 Garage</button><button class="reBtn ghost" id="reSell">Verkaufen</button>';
    } else {
      if(hasHouse) h+='<button class="reBtn gold" id="reRoom">🏡 Besuchen<i class="reLiveN" id="reLiveN"></i></button>';
      h+='<button class="reBtn" id="reGarage">🚗 Garage</button><button class="reBtn" id="reOffer">🤝 Angebot</button>';
    }
    h+='<button class="reBtn" id="reGo">🧭 Hinfahren</button></div>';
    fin(h);
    on('reBuy', ()=>reBuyStart(p)); on('reBuildB', ()=>reOpenModal('build', p)); on('reFinish', ()=>reFinishBuild(p));
    on('reRoom', ()=>reRoomOpen({p})); on('reBlocks', ()=>reBlocksOpen(p));
    if(o && el('reLiveN')){ const pid=p.id; hzPeek(pid).then(n=>{ const x=el('reLiveN'); if(x && RE.sel===pid && n) x.textContent=' · 🟢 '+n+' da'; }); }
    on('reItems', ()=>reOpenModal('items', p)); on('reGarage', ()=>reOpenModal('garage', p)); on('reSell', ()=>reSellAsk(p)); on('reOffer', ()=>reOpenModal('offer', p));
    on('reGo', ()=>reStartRoute(reNearest(p.x,p.y), {x:p.x, y:p.y, label:p.n, pid:p.id}));
  }


  // ---- Kaufen mit Notar ----
  // Kauf-Sperre: max. 1 Immobilie pro 34 Stunden (lokal + Grundbuch-Zeitstempel, Server-Uhr)
  const RE_BUY_CD = 34*60*60*1000;
  const reHM = ms=>{ const m=Math.max(1,Math.ceil(ms/60000)); return m>=60 ? Math.floor(m/60)+' Std '+String(m%60).padStart(2,'0')+' Min' : m+' Min'; };
  function reBuyWait(){
    try{ if(MODDED || (typeof ON!=='undefined' && ON.admin)) return 0; }catch(e){}
    let last=+re.buyAt||0; const uid=reMyUid();
    if(uid) for(const k in RE.estates){ const e=RE.estates[k]; if(e && e.owner===uid && +e.at>last) last=+e.at; }
    for(const k in (re.fam||{})){ const x=re.fam[k]; if(x && +x.at>last) last=+x.at; }
    const now=gNow(); if(last>now+RE_BUY_CD) last=now;   // Uhr verstellt -> zählt ab jetzt
    return Math.max(0, last+RE_BUY_CD-now);
  }
  function reBuyWaitToast(){ const w=reBuyWait(); if(w>0){ showToast('⏳ Nächster Kauf in '+reHM(w)+' – max. 1 Immobilie pro 34 Std'); sfxError(); return true; } return false; }
  function reFees(price){ return {tax:Math.round(price*0.05), notar:Math.max(1500, Math.round(price*0.015))}; }
  function reBuyStart(p){
    if(p.special && !reReqOk(p.req)){ showToast('🔒 '+p.reqT); sfxError(); return; }
    if(!MODDED && clEnabled() && !reOnline()){ showToast('🌐 Zum Kaufen: Online-Konto mit @username verbinden (Einstellungen) – damit dir das Haus wirklich gehört'); sfxError(); return; }
    if(reBuyWaitToast()) return;
    const price=reValue(p), f=reFees(price), total=price+f.tax+f.notar;
    if(money<total){ showToast('❌ Du brauchst '+fmtMoney(total)+' € (inkl. Steuer & Notar)'); sfxError(); return; }
    RE.notar={kind:'buy', p, price, fees:f, total, step:0}; reOpenModal('notar');
  }
  async function reNotarSign(){
    const N=RE.notar; if(!N || N.step!==0) return; N.step=1; reModalRender();
    await new Promise(r=>setTimeout(r, 1400));
    if(N.kind==='buy'){
      const p=N.p;
      if(money<N.total){ N.step=9; N.err='Nicht genug Geld'; reModalRender(); return; }
      { const w=reBuyWait(); if(w>0){ N.step=9; N.err='Kauf-Sperre: nächster Kauf in '+reHM(w); reModalRender(); return; } }
      money=Math.round((money-N.total)*100)/100; updateHud();
      if(reOnline()){
        const e=clCur(), F=ON.fs, ref=F.doc(e.db,'estates',p.id), uid=e.user.uid;
        try{
          await F.runTransaction(e.db, async t=>{ const s=await t.get(ref); if(s.exists()) throw new Error('taken'); t.set(ref, {pid:p.id, owner:uid, ownerName:CL.username, price:N.price, at:Date.now(), design:null, garage:reGarageSnap(), items:[]}); });
        }catch(err){ money=Math.round((money+N.total)*100)/100; updateHud(); N.step=9; N.err= err&&err.message==='taken' ? 'Zu spät – jemand anderes hat gerade gekauft!' : 'Grundbuch nicht erreichbar ('+((err&&err.code)||'offline')+'). Geld zurück.'; reModalRender(); return; }
      }
      re.owned[p.id]={at:Date.now(), paid:N.price, items:[], design:null}; re.buyAt=gNow();
      logTx(-N.total, (p.plot?'Grundstück':'Immobilie')+' gekauft: '+p.n+' (inkl. Steuer & Notar)');
      reLog('🔑 '+p.n+' gekauft'); saveCurrentAccount(); try{ clSave(true); }catch(e){}
      N.step=2; reModalRender(); sfxWin(); reDrawMarkers(); reSheet();
    } else if(N.kind==='permit'){
      const p=N.p, b=re.builds[p.id]; if(money<N.total){ N.step=9; N.err='Nicht genug Geld'; reModalRender(); return; }
      money=Math.round((money-N.total)*100)/100; updateHud(); logTx(-N.total, 'Baugenehmigung: '+p.n);
      b.permit=true; b.permitAt=Date.now(); N.step=2; reModalRender(); sfxWin(); saveCurrentAccount();
    }
  }
  function reGarageSnap(){ try{ return garage.slice(0,16).map(c=>({k:c.carKey, n:c.nickname, c:c.color||'#e63946', t:c.tuning||0})); }catch(e){ return []; } }
  async function reSyncMine(){
    if(!reOnline()) return; const e=clCur(), F=ON.fs, uid=e.user.uid, snap=reGarageSnap();
    for(const pid in re.owned){ const es=RE.estates[pid]; if(es && es.owner===uid){ const patch={garage:snap, ownerName:CL.username, items:(re.owned[pid].items||[])}; if(re.owned[pid].design) patch.design=re.owned[pid].design; if(re.owned[pid].int) patch.int=re.owned[pid].int; if(re.owned[pid].mc) patch.mc=re.owned[pid].mc; const b=re.builds[pid]; if(b&&b.done) patch.design=b.design, patch.built=true;
      try{ await F.setDoc(F.doc(e.db,'estates',pid), patch, {merge:true}); }catch(err){} } }
  }
  function reSellAsk(p){
    const val=reValue(p), get=Math.round(val*0.88);
    clAsk('Verkaufen?', p.n+' an die Bank verkaufen für '+fmtMoney(get)+' € (88 % vom Wert)? Du kannst es auch behalten und anderen Spielern ein Angebot abwarten.', [
      {label:'An Bank verkaufen · '+fmtMoney(get), cls:'', fn:async()=>{
        if(RE.selling || !re.owned[p.id]) return;
        if(!MODDED && clEnabled() && !reOnline()){ showToast('🌐 Zum Verkaufen: Online-Konto verbinden'); sfxError(); return; }
        if(reOnline()){ const e=clCur(), F=ON.fs, uid=e.user.uid, ref=F.doc(e.db,'estates',p.id); RE.selling=true;
          try{ await F.runTransaction(e.db, async t=>{ const x=await t.get(ref); if(!x.exists() || x.data().owner!==uid) throw new Error('notmine'); t.delete(ref); }); }
          catch(err){ RE.selling=false; if(err && err.message==='notmine'){ delete re.owned[p.id]; delete re.builds[p.id]; saveCurrentAccount(); showToast('⚠️ Laut Grundbuch gehört dir das Haus nicht mehr'); reSheet(); reDrawMarkers(); } else showToast('⚠️ Grundbuch nicht erreichbar'); return; }
          RE.selling=false; }
        if(!re.owned[p.id]) return;
        delete re.owned[p.id]; delete re.builds[p.id]; money=Math.round((money+get)*100)/100; logTx(get, 'Immobilie verkauft: '+p.n); updateHud(); reLog('💰 '+p.n+' verkauft'); saveCurrentAccount(); try{ clSave(true); }catch(e){}
        sfxCoin(); reSheet(); reDrawMarkers(); }},
      {label:'Behalten', cls:'ghost'}]);
  }
  // Admin: Haus entfernen (optional mit Verkaufserlös 88 %) – wird beim Spieler über adminOps ausgeführt
  function reAdminTake(pid, refund){
    let gain=0, n=0, names=[]; re.fam=re.fam||{};
    const famIds = pid==='*' ? Object.keys(re.fam).map(k=>'fam_'+k) : (String(pid).startsWith('fam_')?[pid]:[]);
    famIds.forEach(fid=>{ const k=fid.slice(4), f=reFam(k), x=re.fam[k]; if(x||f){ if(refund && f) gain+=Math.round((x&&x.paid||reFamCost(f).price)*0.88); if(x){ n++; names.push(f?f.n+' (Mitbewohner)':k); } delete re.fam[k]; } });
    const ids = pid==='*' ? Object.keys(re.owned) : (String(pid).startsWith('fam_')?[]:[pid]);
    ids.forEach(id=>{ const p=reProp(id); const had=!!re.owned[id];
      if(refund && p){ gain+=Math.round(reValue(p)*0.88); }
      if(had||re.builds[id]){ n++; if(p) names.push(p.n); }
      delete re.owned[id]; delete re.builds[id]; });
    gain=Math.round(gain*100)/100;
    if(gain>0){ money=Math.round((money+gain)*100)/100; }
    try{ if(currentApp==='immobilien'){ reSheet(); reDrawMarkers(); reRenderChrome(); } }catch(e){}
    return {gain, n, names};
  }
  function reAdminWipe(parts){
    if(parts.includes('estate')){ re.owned={}; re.builds={}; re.fam={}; re.buyAt=0; }
    if(parts.includes('fish')){ re.fish=null; re.golf=null; re.bell={}; }
    try{ if(currentApp==='immobilien'){ reSheet(); reDrawMarkers(); reRenderChrome(); } }catch(e){}
  }
  // ---- Mitbewohner bei Promis ----
  function reFamCost(f){ const price=RE_FAM_PRICE[f.id]||1e12, fe=reFees(price); return {price, fees:fe, total:price+fe.tax+fe.notar}; }
  function reFamBox(f){
    const e=reFamDoc(f), mine=reFamMine(f), c=reFamCost(f);
    if(mine) return '<div class="reOwner me"><span class="av">🏠</span><div><b>Du wohnst hier mit '+musEsc(f.n)+'</b><small>Miete: +'+fmtMoney(Math.round(c.price*0.0012))+' € pro Tag · Wert '+fmtMoney(c.price)+' €</small></div></div>';
    if(e) return '<div class="reOwner"><span class="av">'+musEsc((e.ownerName||'?').charAt(0).toUpperCase())+'</span><div><b>Mitbewohner: @'+musEsc(e.ownerName||'?')+'</b><small>Der Platz ist vergeben</small></div></div>';
    return '<div class="reOwner"><span class="av">⭐</span><div><b>Mitbewohner-Platz frei</b><small>Einziehen für '+fmtMoney(c.price)+' € (+ Steuer & Notar)</small></div></div>';
  }
  function reFamBtn(f){
    if(reFamMine(f)) return '<button class="reBtn ghost" id="reFamLeave">Ausziehen</button>';
    if(reFamDoc(f)) return '';
    const w=reBuyWait();
    return '<button class="reBtn gold" id="reFamJoin">'+(w>0?'⏳ Kauf-Sperre · '+reHM(w):'⭐ Einziehen · '+fmtMoney(reFamCost(f).price))+'</button>';
  }
  async function reFamJoin(f){
    if(RE.famBusy) return;
    if(!MODDED && clEnabled() && !reOnline()){ showToast('🌐 Zum Einziehen: Online-Konto mit @username verbinden'); sfxError(); return; }
    if(reBuyWaitToast()) return;
    const c=reFamCost(f);
    if(money<c.total){ showToast('❌ Du brauchst '+fmtMoney(c.total)+' € (inkl. Steuer & Notar)'); sfxError(); return; }
    clAsk('Bei '+f.n+' einziehen?', 'Du wirst Mitbewohner – auf der Karte heißt das Haus dann „'+f.n+' X '+reMyName()+'“. Kosten: '+fmtMoney(c.total)+' € (inkl. 5 % Steuer & Notar). Ausziehen bringt 88 % zurück.', [
      {label:'⭐ Einziehen · '+fmtMoney(c.total), cls:'', fn:async()=>{
        if(RE.famBusy) return; RE.famBusy=true;
        try{
          if(money<c.total){ showToast('❌ Nicht genug Geld'); return; }
          if(reBuyWait()>0){ reBuyWaitToast(); return; }
          money=Math.round((money-c.total)*100)/100; updateHud();
          if(reOnline()){ const e=clCur(), F=ON.fs, ref=F.doc(e.db,'estates','fam_'+f.id), uid=e.user.uid;
            try{ await F.runTransaction(e.db, async t=>{ const x=await t.get(ref); if(x.exists()) throw new Error('taken'); t.set(ref, {pid:'fam_'+f.id, owner:uid, ownerName:CL.username, price:c.price, at:Date.now(), fam:true, garage:[], items:[]}); }); }
            catch(err){ money=Math.round((money+c.total)*100)/100; updateHud(); showToast(err&&err.message==='taken'?'😬 Zu spät – jemand ist gerade eingezogen':'⚠️ Grundbuch nicht erreichbar – Geld zurück'); sfxError(); return; } }
          re.fam=re.fam||{}; re.fam[f.id]={at:gNow(), paid:c.price}; re.buyAt=gNow();
          logTx(-c.total, 'Eingezogen bei '+f.n+' (inkl. Steuer & Notar)'); reLog('⭐ Mitbewohner bei '+f.n);
          saveCurrentAccount(); try{ clSave(true); }catch(e){}
          onShoutQ('⭐ Willkommen zuhause! Ab jetzt: '+f.n+' X '+reMyName(), {tag:'🏝️ ISLA DÖNERIA', style:'gold', ms:6000}); sfxWin();
        } finally { RE.famBusy=false; if(currentApp==='immobilien'){ reSheet(); reDrawMarkers(); } }
      }},
      {label:'Abbrechen', cls:'ghost'}]);
  }
  function reFamLeave(f){
    const x=re.fam&&re.fam[f.id]; if(!x) return; const get=Math.round((x.paid||reFamCost(f).price)*0.88);
    clAsk('Ausziehen?', 'Bei '+f.n+' ausziehen? Du bekommst '+fmtMoney(get)+' € (88 %) zurück und der Platz wird für andere frei.', [
      {label:'Ausziehen · '+fmtMoney(get), cls:'', fn:async()=>{
        if(RE.famBusy || !re.fam || !re.fam[f.id]) return;
        if(!MODDED && clEnabled() && !reOnline()){ showToast('🌐 Zum Ausziehen: Online-Konto verbinden'); sfxError(); return; }
        RE.famBusy=true;
        try{
          if(reOnline()){ const e=clCur(), F=ON.fs, uid=e.user.uid, ref=F.doc(e.db,'estates','fam_'+f.id);
            try{ await F.runTransaction(e.db, async t=>{ const d=await t.get(ref); if(!d.exists() || d.data().owner!==uid) throw new Error('notmine'); t.delete(ref); }); }
            catch(err){ if(err && err.message==='notmine'){ delete re.fam[f.id]; saveCurrentAccount(); showToast('⚠️ Laut Grundbuch wohnst du dort nicht mehr'); } else showToast('⚠️ Grundbuch nicht erreichbar'); return; } }
          if(!re.fam[f.id]) return;
          delete re.fam[f.id]; money=Math.round((money+get)*100)/100; logTx(get, 'Ausgezogen bei '+f.n); updateHud(); reLog('📦 Ausgezogen bei '+f.n);
          saveCurrentAccount(); try{ clSave(true); }catch(e){} sfxCoin();
        } finally { RE.famBusy=false; if(currentApp==='immobilien'){ reSheet(); reDrawMarkers(); } }
      }},
      {label:'Bleiben', cls:'ghost'}]);
  }
  function reLog(t){ re.log.unshift({t, at:Date.now()}); if(re.log.length>30) re.log.length=30; }

  // ---- Bauen auf eigenem Grundstück ----
  const RE_EXTRAS=[['pool','🏊','Pool',0.12],['garden','🌴','Garten',0.05],['solar','☀️','Solar',0.04],['heli','🚁','Heli-Pad',0.2]];
  function reBuildCost(p, dz){
    const D=RE_DIST[p.d], base=p.m2*900*Math.max(0.4,D.f);
    let c=base*(0.6+dz.floors*0.55)*(dz.win==='panorama'?1.15:dz.win==='arch'?1.08:1)*(dz.roof==='terrace'?1.1:1);
    c+=dz.garage*base*0.06; RE_EXTRAS.forEach(([k,,,f])=>{ if(dz[k]) c+=base*f; });
    return Math.round(c/1000)*1000;
  }
  function reBuildDur(dz){ return (120 + dz.floors*90 + dz.garage*15 + RE_EXTRAS.filter(([k])=>dz[k]).length*60)*1000; }
  function reFinishBuild(p){ const b=re.builds[p.id]; if(!b || Date.now()<b.doneAt) return; b.done=true; reLog('🏡 Neubau eingeweiht: '+p.n); showToast('🎉 Dein Haus ist fertig!'); sfxWin(); saveCurrentAccount(); reSyncMine(); reSheet(); reDrawMarkers(); }

  // ---- Routen & Fahren ----
  function reStartRoute(destNode, target){
    if(RE.drive){ showToast('🚗 Du bist schon unterwegs'); return; }
    if(target && reIsAt(target.x, target.y, 8)){ reLine('📍 Du bist schon da'); reArrived(target); return; }
    RE.routeTo={node:destNode, target}; reOpenModal('drive');
  }
  function reCarList(){ try{ return garage.map(c=>({c, m:findCarModel(c.carKey)})).filter(x=>x.m).sort((a,b)=>b.m.top-a.m.top); }catch(e){ return []; } }
  function reRoutePts(R){
    const start=reMyPos(), path=reRoute(re.loc, R.node), pts=[start.slice()];
    try{ if(RM3.on && RM3.built){ const q=rm3RoutePts(path, start, R.target?[R.target.x,R.target.y]:null); if(q && q.pts.length>1) return {pts:q.pts, len:q.len, path}; } }catch(e){ console.warn(e); }
    path.forEach(k=>{ const q=[RE_NODES[k][0],RE_NODES[k][1]]; if(reDist(q,pts[pts.length-1])>0.5) pts.push(q); });
    if(R.target) pts.push([R.target.x, R.target.y]);
    let len=0; for(let i=1;i<pts.length;i++) len+=reDist(pts[i-1],pts[i]);
    return {pts, len, path};
  }
  function reDriveGo(carIdx){
    const R=RE.routeTo; if(!R) return;
    const {pts, len}=reRoutePts(R);
    const cars=reCarList(), car=carIdx>=0?cars[carIdx]:null;
    const speed = Math.max(car ? 20+car.m.top*0.1 : 18, len/40), cost = car ? Math.round(len*1.5) : Math.round(50+len*4);
    if(money<cost){ showToast('❌ Zu wenig Geld für die Fahrt'); return; }
    money=Math.round((money-cost)*100)/100; updateHud(); logTx(-cost, car?'Sprit: '+car.c.nickname:'Taxi auf Isla Döneria');
    RE.drive={pts, len, d:0, speed, pos:pts[0].slice(), icon:car?'🏎️':'🚕', name:car?car.c.nickname:'Taxi', start:performance.now(), last:0, dest:R};
    reCloseModal(); RE.sel=null; reSheet(); reFly(pts[0][0], pts[0][1], Math.max(1.5, rePPU()));
    el('reDriveHud').classList.remove('hidden'); rePresence('drive');
    requestAnimationFrame(reDriveFrame);
  }
  function reDriveFrame(ts){
    const D=RE.drive; if(!D) return; if(currentApp!=='immobilien'){ reDriveEnd(true); return; }
    const dt=D.last?Math.min(0.05,(ts-D.last)/1000):0.016; D.last=ts; D.d+=D.speed*dt;
    let rem=D.d, i=1; while(i<D.pts.length){ const seg=reDist(D.pts[i-1],D.pts[i]); if(rem<=seg){ const t=seg?rem/seg:1; D.pos=[D.pts[i-1][0]+(D.pts[i][0]-D.pts[i-1][0])*t, D.pts[i-1][1]+(D.pts[i][1]-D.pts[i-1][1])*t]; break; } rem-=seg; i++; }
    if(i>=D.pts.length){ D.pos=D.pts[D.pts.length-1].slice(); }
    const v=RE.view; v.x+= (RE_W/2-D.pos[0]*v.k - v.x)*0.12; v.y+=(RE_H/2-D.pos[1]*v.k - v.y)*0.12; reClampView(); reApplyView();
    const car=el('reCar'); if(car) car.setAttribute('transform','translate('+D.pos[0].toFixed(1)+' '+D.pos[1].toFixed(1)+') scale('+reMS()+')');
    const left=Math.max(0,(D.len-D.d)/D.speed);
    el('reDriveHud').innerHTML='<span>'+D.icon+'</span><div><b>'+musEsc(D.name)+' → '+musEsc(D.dest.target?D.dest.target.label:RE_NODES[D.dest.node][2])+'</b><small>'+Math.round(D.len*0.05*10)/10+' km · Ankunft in '+Math.ceil(left)+' s</small></div><i><b style="width:'+Math.min(100,D.d/D.len*100)+'%"></b></i>';
    if(D.d>=D.len){ reDriveEnd(false); return; }
    if(!D.drawn){ D.drawn=true; reDrawMarkers(); }
    requestAnimationFrame(reDriveFrame);
  }
  function reDriveEnd(abort){
    const D=RE.drive; if(!D) return; RE.drive=null; el('reDriveHud').classList.add('hidden');
    re.pos=[Math.round(D.pos[0]*10)/10, Math.round(D.pos[1]*10)/10]; re.loc=reNearest(re.pos[0], re.pos[1]); reDrawMarkers(); rePresence('');
    if(abort) return;
    sfxWin(); reLine('📍 Angekommen: '+(D.dest.target?D.dest.target.label:RE_NODES[D.dest.node][2]));
    reArrived(D.dest.target);
  }
  function reArrived(t){
    if(!t) return;
    if(t.pid) reSelect(t.pid); else if(t.poi) reSelectPoi(t.poi); else if(t.fam) reSelectX('fam:'+t.fam); else if(t.act) reSelectX('act:'+t.act);
  }


  // ---- Modals ----
  function reOpenModal(kind, p){ RE.modal={kind, p, st:{}}; if(kind==='build'||kind==='design'){ const b=p&&re.builds[p.id]; const cur = kind==='design' ? ((re.owned[p.id]&&re.owned[p.id].design)||(b&&b.design)||reDefDesign(p)) : (b&&b.design)||{floors:2, color:'#f4efe6', win:'panorama', roof:'flat', pool:false, garden:true, solar:false, heli:false, garage:2, st:'villa'}; RE.modal.st=JSON.parse(JSON.stringify(cur)); } reModalRender(); }
  function reCloseModal(){ RE.modal=null; RE.notar=RE.notar&&RE.notar.step===1?RE.notar:null; const m=el('reModal'); m.classList.add('hidden'); m.innerHTML=''; }
  function reModalRender(){
    const m=el('reModal'), M=RE.modal; if(!m) return; const esc=musEsc;
    if(!M && !RE.notar){ m.classList.add('hidden'); return; }
    const kind=M?M.kind:'notar';
    let h='<div class="reMBack" id="reMBack"></div><div class="reMCard '+kind+'">';
    if(kind==='notar'){
      const N=RE.notar, p=N.p, today=new Date().toLocaleDateString('de-DE');
      if(N.kind==='buy'){
        h+='<div class="reDoc"><div class="reSeal">§</div><h3>Kaufvertrag</h3><small>Notariat Dr. Kebabski & Partner · Isla Döneria · '+today+'</small>'+
          '<p><b>Verkäufer:</b> Inselverwaltung Döneria<br><b>Käufer:</b> '+esc(reMyName())+'</p>'+
          '<p><b>Objekt:</b> '+esc(p.n)+', '+RE_DIST[p.d].n+' ('+p.m2.toLocaleString('de-DE')+' m²)</p>'+
          '<table><tr><td>Kaufpreis</td><td>'+fmtMoney(N.price)+' €</td></tr><tr><td>Grunderwerbsteuer 5 %</td><td>'+fmtMoney(N.fees.tax)+' €</td></tr><tr><td>Notargebühr 1,5 %</td><td>'+fmtMoney(N.fees.notar)+' €</td></tr><tr class="sum"><td>Gesamt</td><td>'+fmtMoney(N.total)+' €</td></tr></table>';
      } else {
        h+='<div class="reDoc"><div class="reSeal">§</div><h3>Bauantrag</h3><small>Bauamt & Notariat Döneria · '+today+'</small>'+
          '<p><b>Bauherr:</b> '+esc(reMyName())+'<br><b>Grundstück:</b> '+esc(p.n)+' ('+p.m2.toLocaleString('de-DE')+' m²)</p>'+
          '<p><b>Vorhaben:</b> '+N.dz.floors+' Etagen, '+({flat:'Flachdach',gable:'Satteldach',shed:'Pultdach',terrace:'Dachterrasse'}[N.dz.roof]||'Dach')+', Fenster '+({classic:'klassisch',panorama:'Panorama',arch:'Bogen',round:'Bullauge'}[N.dz.win]||'')+', Garage für '+N.dz.garage+' Autos'+(N.dz.pool?', Pool':'')+(N.dz.heli?', Heli-Pad':'')+'</p>'+
          '<table><tr><td>Genehmigungsgebühr 2 %</td><td>'+fmtMoney(N.total)+' €</td></tr><tr class="sum"><td>Baukosten danach</td><td>'+fmtMoney(N.cost)+' €</td></tr></table>';
      }
      if(N.step===0) h+='<div class="reSign"><span>Unterschrift</span><button class="reBtn gold" id="reSignB">✍️ Unterschreiben</button></div>';
      else if(N.step===1) h+='<div class="reSign"><svg viewBox="0 0 200 40" class="reSigSvg"><path d="M5 30 C25 5 35 35 55 18 S85 8 95 26 S125 30 140 14 S170 20 195 10" fill="none" stroke="#1b2a6b" stroke-width="2.5"/></svg><small>'+(N.kind==='buy'?'Eintragung ins Grundbuch …':'Bauamt prüft …')+'</small></div>';
      else if(N.step===2) h+='<div class="reStamp">'+(N.kind==='buy'?'EINGETRAGEN':'GENEHMIGT')+'</div><button class="reBtn gold" id="reNotarOk">'+(N.kind==='buy'?'🔑 Schlüssel abholen':'🏗️ Weiter zum Bau')+'</button>';
      else h+='<div class="reErr">⚠️ '+esc(N.err||'Fehler')+'</div><button class="reBtn" id="reNotarOk">OK</button>';
      h+='</div>';
    } else if(kind==='build' || kind==='design'){
      const p=M.p, dz=M.st, isBuild=kind==='build', cost=isBuild?reBuildCost(p,dz):Math.round(reValue(p)*0.02/1000)*1000, dur=reBuildDur(dz), b=re.builds[p.id];
      h+='<div class="reMHead"><b>'+(isBuild?'🏗️ Dein Haus planen':'🎨 Gestalten')+'</b><button class="reX" id="reMX">✕</button></div><div class="reArt big">'+reHouseSvg(dz,{})+'</div>';
      h+='<div class="reOpts">';
      if(isBuild){ h+='<div class="reOpt"><span>Etagen</span><div class="reStep"><button data-fl="-1">−</button><b>'+dz.floors+'</b><button data-fl="1">＋</button></div></div>';
        h+='<div class="reOpt"><span>Garage</span><div class="reSegs">'+[0,2,4,8].map(n=>'<button class="'+(dz.garage===n?'on':'')+'" data-gar="'+n+'">'+(n?n+' 🚗':'keine')+'</button>').join('')+'</div></div>'; }
      h+='<div class="reOpt"><span>Fassade</span><div class="reColors">'+RE_COLORS.map(c=>'<button class="'+(dz.color===c?'on':'')+'" data-col="'+c+'" style="background:'+c+'"></button>').join('')+'</div></div>';
      h+='<div class="reOpt"><span>Fenster</span><div class="reSegs">'+[['classic','Klassisch'],['panorama','Panorama'],['arch','Bogen'],['round','Bullauge']].map(([k,l])=>'<button class="'+(dz.win===k?'on':'')+'" data-win="'+k+'">'+l+'</button>').join('')+'</div></div>';
      h+='<div class="reOpt"><span>Dach</span><div class="reSegs">'+[['flat','Flach'],['gable','Sattel'],['shed','Pult'],['terrace','Terrasse']].map(([k,l])=>'<button class="'+(dz.roof===k?'on':'')+'" data-roof="'+k+'">'+l+'</button>').join('')+'</div></div>';
      if(isBuild) h+='<div class="reOpt"><span>Extras</span><div class="reSegs wrap">'+RE_EXTRAS.map(([k,i,l])=>'<button class="'+(dz[k]?'on':'')+'" data-ex="'+k+'">'+i+' '+l+'</button>').join('')+'</div></div>';
      h+='</div>';
      if(isBuild){
        h+='<div class="reCost"><div><small>Baukosten</small><b>'+fmtMoney(cost)+' €</b></div><div><small>Bauzeit</small><b>'+reMMSS(dur)+' Min</b></div><div><small>Wert danach</small><b>~'+fmtMoney(Math.round((cost*1.15+p.price)*reTrend(p.d)))+'</b></div></div>';
        if(b && b.permit) h+='<button class="reBtn gold wide" id="reBuildGo">🏗️ Bau starten · '+fmtMoney(cost)+' €</button><p class="reHint">Genehmigung liegt vor. Änderungen am Plan sind noch möglich.</p>';
        else h+='<button class="reBtn gold wide" id="rePermit">📜 Baugenehmigung beim Notar beantragen</button><p class="reHint">Ohne Genehmigung kein Bau. Gebühr: 2 % der Baukosten. Danach baust du – das dauert echte Zeit.</p>';
      } else h+='<button class="reBtn gold wide" id="reDesignGo">🎨 Übernehmen · '+fmtMoney(cost)+' €</button><p class="reHint">Renovierung: Fassade, Fenster und Dach. Andere Spieler sehen dein neues Design.</p>';
    } else if(kind==='items'){
      const p=M.p, o=re.owned[p.id];
      h+='<div class="reMHead"><b>🛍️ Ausstattung · '+esc(p.n)+'</b><button class="reX" id="reMX">✕</button></div><p class="reHint" style="margin-top:0">Jedes Teil steigert den Wert deines Hauses (80 % des Preises) und damit die Miete.</p><div class="reItems">'+
        RE_ITEMS.map(it=>{ const has=(o.items||[]).includes(it.k), c=reItemCost(it,p); return '<button class="reItem'+(has?' has':'')+'" data-item="'+it.k+'"'+(has?' disabled':'')+'><span>'+it.i+'</span><b>'+it.n+'</b><small>'+(has?'✓ vorhanden':fmtMoney(c)+' €')+'</small></button>'; }).join('')+'</div>';
    } else if(kind==='garage'){
      const p=M.p, mine=reIsMine(p), list = mine ? reGarageSnap() : ((RE.estates[p.id]&&RE.estates[p.id].garage)||[]), owner=mine?'Deine':'@'+esc((RE.estates[p.id]||{}).ownerName||'?');
      h+='<div class="reMHead"><b>🚗 '+owner+' Garage</b><button class="reX" id="reMX">✕</button></div>';
      h+= list.length ? '<div class="reGarage">'+list.map(c=>{ const m=findCarModel(c.k); const img=(typeof CAR_IMAGES!=='undefined'&&CAR_IMAGES[c.k])?'<img src="'+CAR_IMAGES[c.k]+'" alt="">':'<span>'+(m?m.icon:'🚗')+'</span>'; return '<div class="reCar" style="--cc:'+(c.c||'#e63946')+'">'+img+'<b>'+esc(c.n||(m?m.brand+' '+m.model:c.k))+'</b><small>'+(m?fmtMoney(m.price)+' € · '+m.ps+' PS':'')+(c.t?' · Tuning '+c.t:'')+'</small></div>'; }).join('')+'</div>' : '<div class="reEmpty">Noch keine Autos in der Garage</div>';
    } else if(kind==='offer'){
      const p=M.p, es=RE.estates[p.id]||{}, val=reValue(p), fee=reFees(val).notar;
      h+='<div class="reMHead"><b>🤝 Kaufangebot an @'+esc(es.ownerName||'?')+'</b><button class="reX" id="reMX">✕</button></div>';
      h+='<p class="reHint" style="margin-top:0">Dein Angebot wird beim Notar hinterlegt (Geld wird reserviert). Nimmt @'+esc(es.ownerName||'?')+' an, gehört dir '+esc(p.n)+'. Lehnt er ab, bekommst du das Geld zurück – die Notargebühr nicht.</p>';
      h+='<div class="reOfferIn"><input id="reOfferAmt" inputmode="decimal" placeholder="Betrag, z. B. '+fmtMoney(Math.round(val*1.1))+'" value="'+(M.st.amt||'')+'"><div class="reSegs">'+[1,1.25,1.5,2].map(f=>'<button data-of="'+Math.round(val*f)+'">'+(f===1?'Wert':'+'+Math.round((f-1)*100)+' %')+'</button>').join('')+'</div></div>';
      h+='<div class="reCost"><div><small>Marktwert</small><b>'+fmtMoney(val)+'</b></div><div><small>Notar</small><b>'+fmtMoney(fee)+'</b></div></div><button class="reBtn gold wide" id="reOfferGo">📨 Angebot senden</button>';
    } else if(kind==='inbox'){
      h+='<div class="reMHead"><b>📬 Postfach</b><button class="reX" id="reMX">✕</button></div>';
      const inc=RE.inbox.filter(t=>t.status==='open'), out=RE.outbox.filter(t=>t.status==='open');
      if(!reOnline()) h+='<div class="reEmpty">Angebote gibt es nur mit Online-Konto.</div>';
      h+='<div class="reSec">Für deine Häuser</div>'+(inc.length?inc.map(t=>'<div class="reTrade"><div><b>@'+esc(t.fromName)+'</b><small>will '+esc(t.pname)+' für '+fmtMoney(t.price)+' €</small></div><button class="reBtn gold sm" data-tacc="'+t.id+'">Annehmen</button><button class="reBtn ghost sm" data-tdec="'+t.id+'">✕</button></div>').join(''):'<div class="reEmpty">Keine Angebote</div>');
      const gin=(RE.golfIn||[]).filter(g=>g.status==='open');
      h+='<div class="reSec">⛳ Golf-Duelle</div>'+(gin.length?gin.map(g=>'<div class="reTrade"><div><b>@'+esc(g.fromName)+'</b><small>hat '+g.a+' Schläge vorgelegt (Par '+g.par+') – schaffst du weniger?</small></div><button class="reBtn gold sm" data-gplay="'+g.id+'">Spielen</button><button class="reBtn ghost sm" data-gdec="'+g.id+'">✕</button></div>').join(''):'<div class="reEmpty">Keine Herausforderungen</div>');
      h+='<div class="reSec">Deine Angebote</div>'+(out.length?out.map(t=>'<div class="reTrade"><div><b>'+esc(t.pname)+'</b><small>an @'+esc(t.toName)+' · '+fmtMoney(t.price)+' € · wartet</small></div><button class="reBtn ghost sm" data-tcan="'+t.id+'">Zurückziehen</button></div>').join(''):'<div class="reEmpty">Keine offenen Angebote</div>');
    } else if(kind==='mine'){
      const mine=RE_PROPS.filter(p=>reIsMine(p)), tot=mine.reduce((a,p)=>a+reValue(p),0), rent=mine.reduce((a,p)=>a+(re.builds[p.id]&&!re.builds[p.id].done?0:reRent(p)),0);
      h+='<div class="reMHead"><b>🏠 Dein Portfolio</b><button class="reX" id="reMX">✕</button></div><div class="reCost"><div><small>Objekte</small><b>'+mine.length+'</b></div><div><small>Gesamtwert</small><b>'+fmtMoney(tot)+'</b></div><div><small>Miete/Tag</small><b>+'+fmtMoney(rent)+'</b></div></div>';
      h+= mine.length ? '<div class="reList">'+mine.map(p=>'<button class="reLi" data-goto="'+p.id+'"><span>'+(p.op?p.i:p.special?p.i:p.plot?(re.builds[p.id]?(re.builds[p.id].done?'🏡':'🏗️'):'🟩'):'🏠')+'</span><div><b>'+esc(p.special||p.op?p.n:p.n)+'</b><small>'+RE_DIST[p.d].n+' · '+fmtMoney(reValue(p))+' €</small></div><i>›</i></button>').join('')+'</div>' : '<div class="reEmpty">Du besitzt noch nichts. Tippe auf ein freies 🏠 auf der Karte!</div>';
      if(re.log.length) h+='<div class="reSec">Verlauf</div>'+re.log.slice(0,6).map(x=>'<div class="reLog">'+esc(x.t)+'</div>').join('');
    } else if(kind==='route'){
      h+='<div class="reMHead"><b>🧭 Wohin?</b><button class="reX" id="reMX">✕</button></div><p class="reHint" style="margin-top:0">Du bist gerade in <b>'+RE_NODES[re.loc][2]+'</b>. Aktivitäten & Klingeln gehen nur vor Ort.</p><div class="reGrid">'+RE_POIS.map(P=>'<button data-rpoi="'+P.app+'"><span class="glyph '+P.g+'">'+P.i+'</span><b>'+esc(P.n)+'</b></button>').join('')+RE_ACTS.map(A=>'<button data-ract="'+A.id+'"><span class="glyph" style="background:'+(A.kind==='golf'?'linear-gradient(160deg,#5fd36b,#1f7a33)':'linear-gradient(160deg,#4fc3f7,#0b5e9c)')+'">'+A.i+'</span><b>'+esc(A.n)+'</b></button>').join('')+RE_FAMOUS.map(F=>'<button data-rfam="'+F.id+'"><span class="glyph" style="background:'+F.c1+';position:relative;overflow:hidden"><b style="font-size:15px;color:#fff">'+reInit(F.n)+'</b><img src="'+reAvatar(F)+'" alt="" onerror="this.remove()" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></span><b>'+esc(reFamName(F))+'</b></button>').join('')+'</div><div class="reList">'+
        RE_PROPS.filter(p=>reIsMine(p)).map(p=>'<button class="reLi" data-rpid="'+p.id+'"><span>🏠</span><div><b>'+esc(p.n)+'</b><small>Dein Zuhause · '+RE_DIST[p.d].n+'</small></div><i>›</i></button>').join('')+'</div>';
    } else if(kind==='fishbook'){
      const F=reFishState(); h+='<div class="reMHead"><b>📖 Fischbuch · '+Object.keys(F.caught).length+'/'+RE_FISH.length+'</b><button class="reX" id="reMX">✕</button></div><div class="reFishGrid">'+RE_FISH.map(x=>{ const n=F.caught[x.k]||0, R=RE_RAR[x.r]; return '<div class="'+(n?'has':'')+'" style="--rc:'+R.c+'"><span'+(n?' style="filter:hue-rotate('+x.hue+'deg)"':'')+'>'+(n?x.i:'❓')+'</span><b>'+(n?esc(x.n):'???')+'</b><small>'+(n?'×'+n+(F.best&&F.best[x.k]?' · '+F.best[x.k]+' kg':''):R.n)+'</small></div>'; }).join('')+'</div><p class="reHint">Gefangen: '+F.total+' · Verdient: '+fmtMoney(F.earned||0)+' € · Orte: Miami Pier, Madison\'s Steg, Ibiza Riff, Tokio Kai – jeder hat andere Fische.</p>';
    } else if(kind==='golfduel'){
      h+='<div class="reMHead"><b>🤝 Golf-Duell</b><button class="reX" id="reMX">✕</button></div>';
      if(!reOnline()) h+='<div class="reEmpty">Golf-Duelle gehen nur mit Online-Konto (@username).</div>';
      else h+='<p class="reHint" style="margin-top:0">Du spielst 3 Löcher vor. Dein Gegner bekommt <b>genau dieselben Löcher</b> und muss dich schlagen. Wer weniger Schläge braucht, gewinnt einen Duell-Sieg 🏆.</p><div class="reOfferIn"><input id="reGolfTo" placeholder="@username" value="'+esc(RE.golfTo||'')+'" autocapitalize="off"></div><button class="reBtn gold wide" id="reGolfGo">⛳ Vorlegen &amp; herausfordern</button>';
    } else if(kind==='drive'){
      const R=RE.routeTo, cars=reCarList(), RP=reRoutePts(R), path=RP.path, len=RP.len;
      const sp=x=>Math.max(x,len/40);
      h+='<div class="reMHead"><b>🧭 Route nach '+esc(R.target?R.target.label:RE_NODES[R.node][2])+'</b><button class="reX" id="reMX">✕</button></div>';
      h+='<div class="reRoutePath">'+path.map(k=>'<span>'+RE_NODES[k][2]+'</span>').join('<i>→</i>')+'</div><div class="reCost"><div><small>Strecke</small><b>'+(Math.round(len*0.05*10)/10)+' km</b></div><div><small>Start</small><b>'+RE_NODES[re.loc][2]+'</b></div></div>';
      h+='<div class="reSec">Womit fährst du?</div><div class="reList">'+(cars.length?cars.slice(0,8).map((x,i)=>'<button class="reLi" data-car="'+i+'"><span>🏎️</span><div><b>'+esc(x.c.nickname)+'</b><small>'+x.m.top+' km/h · '+Math.ceil(len/sp(20+x.m.top*0.1))+' s · Sprit '+fmtMoney(Math.round(len*1.5))+' €</small></div><i>›</i></button>').join(''):'')+
        '<button class="reLi" data-car="-1"><span>🚕</span><div><b>Taxi</b><small>'+Math.ceil(len/sp(18))+' s · '+fmtMoney(Math.round(50+len*4))+' €'+(cars.length?'':' · kauf dir ein Auto im Autohaus!')+'</small></div><i>›</i></button></div>';
    }
    h+='</div>';
    m.innerHTML=h; m.classList.remove('hidden');
    const on=(id,fn)=>{ if(el(id)) el(id).onclick=fn; };
    on('reMBack', ()=>{ if(!(RE.notar&&RE.notar.step===1)) reCloseModal(); }); on('reMX', reCloseModal);
    on('reSignB', reNotarSign);
    on('reNotarOk', ()=>{ const N=RE.notar; RE.notar=null; if(N && N.kind==='permit' && N.step===2){ reOpenModal('build', N.p); return; } reCloseModal(); reSheet(); });
    if(kind==='build'||kind==='design'){
      const st=M.st, rer=()=>reModalRender();
      m.querySelectorAll('[data-fl]').forEach(b=>b.onclick=()=>{ st.floors=Math.max(1,Math.min(8,st.floors+(+b.dataset.fl))); rer(); });
      m.querySelectorAll('[data-gar]').forEach(b=>b.onclick=()=>{ st.garage=+b.dataset.gar; rer(); });
      m.querySelectorAll('[data-col]').forEach(b=>b.onclick=()=>{ st.color=b.dataset.col; rer(); });
      m.querySelectorAll('[data-win]').forEach(b=>b.onclick=()=>{ st.win=b.dataset.win; rer(); });
      m.querySelectorAll('[data-roof]').forEach(b=>b.onclick=()=>{ st.roof=b.dataset.roof; rer(); });
      m.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{ st[b.dataset.ex]=!st[b.dataset.ex]; rer(); });
      on('rePermit', ()=>{ const p=M.p, cost=reBuildCost(p,st), fee=Math.max(25000, Math.round(cost*0.02/1000)*1000); re.builds[p.id]=Object.assign(re.builds[p.id]||{}, {design:JSON.parse(JSON.stringify(st)), permit:false}); RE.notar={kind:'permit', p, dz:st, total:fee, cost, step:0}; RE.modal=null; reModalRender(); });
      on('reBuildGo', ()=>{ const p=M.p, cost=reBuildCost(p,st); if(money<cost){ showToast('❌ Du brauchst '+fmtMoney(cost)+' €'); sfxError(); return; }
        money=Math.round((money-cost)*100)/100; updateHud(); logTx(-cost, 'Hausbau: '+p.n);
        const dur=reBuildDur(st); re.builds[p.id]=Object.assign(re.builds[p.id]||{}, {design:Object.assign(JSON.parse(JSON.stringify(st)),{st:'villa'}), cost, startAt:Date.now(), doneAt:Date.now()+dur, done:false, permit:true});
        reLog('🏗️ Baustart: '+p.n); saveCurrentAccount(); reCloseModal(); reSheet(); reDrawMarkers(); sfxWin(); showToast('🏗️ Die Bagger rollen! Fertig in '+reMMSS(dur)+' Min'); });
      on('reDesignGo', ()=>{ const p=M.p, cost=Math.round(reValue(p)*0.02/1000)*1000; if(money<cost){ showToast('❌ Zu wenig Geld'); return; }
        money=Math.round((money-cost)*100)/100; updateHud(); logTx(-cost, 'Renovierung: '+p.n);
        const b=re.builds[p.id]; if(b&&b.done) b.design=Object.assign({}, b.design, st); else re.owned[p.id].design=JSON.parse(JSON.stringify(st));
        saveCurrentAccount(); reSyncMine(); reCloseModal(); reSheet(); sfxWin(); showToast('🎨 Neues Design!'); });
    }
    if(kind==='items') m.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{ const p=M.p, it=RE_ITEMS.find(x=>x.k===b.dataset.item), c=reItemCost(it,p);
      if(money<c){ showToast('❌ Zu wenig Geld'); sfxError(); return; } money=Math.round((money-c)*100)/100; updateHud(); logTx(-c, it.n+' für '+p.n);
      const o=re.owned[p.id]; o.items=(o.items||[]).concat([it.k]); saveCurrentAccount(); reSyncMine(); sfxCoin(); reModalRender(); reSheet(); });
    if(kind==='offer'){
      el('reOfferAmt').oninput=()=>{ M.st.amt=el('reOfferAmt').value; };
      m.querySelectorAll('[data-of]').forEach(b=>b.onclick=()=>{ M.st.amt=fmtMoney(+b.dataset.of).replace(/\s?€/,''); el('reOfferAmt').value=b.dataset.of; M.st.amt=b.dataset.of; });
      on('reOfferGo', ()=>reSendOffer(M.p, parseAmt(el('reOfferAmt').value)));
    }
    if(kind==='inbox'){
      m.querySelectorAll('[data-tacc]').forEach(b=>b.onclick=()=>reTradeAnswer(b.dataset.tacc, true));
      m.querySelectorAll('[data-tdec]').forEach(b=>b.onclick=()=>reTradeAnswer(b.dataset.tdec, false));
      m.querySelectorAll('[data-tcan]').forEach(b=>b.onclick=()=>reTradeCancel(b.dataset.tcan));
      m.querySelectorAll('[data-gplay]').forEach(b=>b.onclick=()=>{ const d=(RE.golfIn||[]).find(x=>x.id===b.dataset.gplay); if(!d) return; reCloseModal(); reGolfStart({mode:'duelB', seed:d.seed, duel:d}); });
      m.querySelectorAll('[data-gdec]').forEach(b=>b.onclick=()=>reGolfDuelDecline(b.dataset.gdec));
    }
    if(kind==='mine') m.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>{ const p=reProp(b.dataset.goto); reCloseModal(); reFly(p.x,p.y,2); reSelect(p.id); });
    if(kind==='route'){
      m.querySelectorAll('[data-rpoi]').forEach(b=>b.onclick=()=>{ const P=RE_POIS.find(x=>x.app===b.dataset.rpoi); reStartRoute(reNearest(P.x,P.y), {x:P.x,y:P.y,label:P.n,poi:P.app}); });
      m.querySelectorAll('[data-rpid]').forEach(b=>b.onclick=()=>{ const p=reProp(b.dataset.rpid); reStartRoute(reNearest(p.x,p.y), {x:p.x,y:p.y,label:p.n,pid:p.id}); });
      m.querySelectorAll('[data-ract]').forEach(b=>b.onclick=()=>{ const A=RE_ACTS.find(x=>x.id===b.dataset.ract); reStartRoute(reNearest(A.x,A.y), {x:A.x,y:A.y,label:A.n,act:A.id}); });
      m.querySelectorAll('[data-rfam]').forEach(b=>b.onclick=()=>{ const F=reFam(b.dataset.rfam); reStartRoute(reNearest(F.x,F.y), {x:F.x,y:F.y,label:F.n,fam:F.id}); });
    }
    if(kind==='drive') m.querySelectorAll('[data-car]').forEach(b=>b.onclick=()=>reDriveGo(+b.dataset.car));
    if(kind==='golfduel') on('reGolfGo', async()=>{ const v=el('reGolfTo').value; RE.golfTo=v; try{ const u=await mpFindUser(v); reCloseModal(); reGolfStart({mode:'duelA', to:u.uid, toName:u.name}); }catch(err){ showToast('⚠️ '+(err.message||'Fehler')); } });
  }

  // ---- Multiplayer: Grundbuch & Handel ----
  function reStartOnline(){
    if(!reOnline() || RE.unsub) return;
    const e=clCur(), F=ON.fs, uid=e.user.uid;
    try{
      RE.unsub=F.onSnapshot(F.collection(e.db,'estates'), snap=>{
        const m={}; snap.docs.forEach(d=>{ m[d.id]=d.data(); }); RE.estates=m;
        // abgleichen: was mir laut Grundbuch gehört
        let changed=false;
        const srv=!(snap.metadata && snap.metadata.fromCache);
        for(const pid in re.owned){ const es=m[pid]; if((es && es.owner!==uid) || (!es && srv)){ delete re.owned[pid]; delete re.builds[pid]; changed=true; } }
        re.fam=re.fam||{}; RE_FAMOUS.forEach(f=>{ const es=m['fam_'+f.id]; if(re.fam[f.id] && ((es && es.owner!==uid) || (!es && srv))){ delete re.fam[f.id]; changed=true; } if(es && es.owner===uid && !re.fam[f.id]){ re.fam[f.id]={at:es.at||Date.now(), paid:es.price||0}; changed=true; } });
        for(const pid in m){ if(m[pid].owner===uid && !re.owned[pid] && reProp(pid)){ re.owned[pid]={at:m[pid].at||Date.now(), paid:m[pid].price||0, items:m[pid].items||[], design:m[pid].design||null, int:m[pid].int||null, mc:m[pid].mc||null}; changed=true; } }
        if(changed){ saveCurrentAccount(); }
        RE.ready=true; if(currentApp==='immobilien'){ reDrawMarkers(); reSheet(); reRenderChrome(); }
      }, ()=>{});
      RE.unsubT=F.onSnapshot(F.query(F.collection(e.db,'estateTrades'), F.where('to','==',uid)), snap=>{
        RE.inbox=snap.docs.map(d=>Object.assign({id:d.id, ref:d.ref}, d.data()));
        RE.inbox.forEach(t=>{ if(t.status==='open' && !re.offersSeen.includes(t.id)){ re.offersSeen.push(t.id); if(re.offersSeen.length>50) re.offersSeen.shift(); onShoutQ('🏠 @'+t.fromName+' bietet '+fmtMoney(t.price)+' € für '+t.pname+'!', {tag:'🏝️ ISLA DÖNERIA', style:'gold', ms:6000}); } });
        if(currentApp==='immobilien'){ reRenderChrome(); if(RE.modal&&RE.modal.kind==='inbox') reModalRender(); }
      }, ()=>{});
      RE.unsubTB=F.onSnapshot(F.query(F.collection(e.db,'estateTrades'), F.where('from','==',uid)), snap=>{
        RE.outbox=snap.docs.map(d=>Object.assign({id:d.id, ref:d.ref}, d.data()));
        RE.outbox.forEach(t=>{ if((t.status==='accepted'||t.status==='declined') && !t.seenB) reTradeSettleBuyer(t); });
        if(currentApp==='immobilien' && RE.modal && RE.modal.kind==='inbox') reModalRender();
      }, ()=>{});
    }catch(err){}
  }
  async function reSendOffer(p, amt){
    const es=RE.estates[p.id]; if(!es) return; amt=Math.round(amt||0);
    if(!(amt>0)){ showToast('✏️ Betrag eingeben'); return; }
    const fee=reFees(amt).notar, tot=amt+fee;
    if(money<tot){ showToast('❌ Du brauchst '+fmtMoney(tot)+' € (inkl. Notar)'); sfxError(); return; }
    if(RE.outbox.some(t=>t.pid===p.id && t.status==='open')){ showToast('Du hast für dieses Haus schon ein offenes Angebot'); return; }
    if(reBuyWaitToast()) return;
    const e=clCur(), uid=e.user.uid;
    money=Math.round((money-tot)*100)/100; updateHud();
    try{
      await ON.fs.setDoc(ON.fs.doc(e.db,'estateTrades','t'+Date.now().toString(36)+'_'+uid.slice(0,6)), {pid:p.id, pname:p.n, from:uid, fromName:CL.username, to:es.owner, toName:es.ownerName||'?', price:amt, status:'open', seenB:false, at:Date.now()});
      logTx(-tot, 'Kaufangebot hinterlegt: '+p.n+' (inkl. Notar)'); saveCurrentAccount(); clSave(true);
      showToast('📨 Angebot an @'+(es.ownerName||'?')+' gesendet'); sfxWin(); reCloseModal();
    }catch(err){ money=Math.round((money+tot)*100)/100; updateHud(); showToast('⚠️ Senden fehlgeschlagen ('+((err&&err.code)||'offline')+')'); }
  }
  async function reTradeAnswer(id, yes){
    const t=RE.inbox.find(x=>x.id===id); if(!t || RE.busy.has(id)) return; RE.busy.add(id);
    const e=clCur(), F=ON.fs, uid=e.user.uid;
    try{
      if(yes){
        const ok=await F.runTransaction(e.db, async tx=>{ const ts=await tx.get(t.ref), es=await tx.get(F.doc(e.db,'estates',t.pid)); if(!ts.exists()||ts.data().status!=='open') return false; if(!es.exists()||es.data().owner!==uid) return false;
          tx.update(F.doc(e.db,'estates',t.pid), {owner:t.from, ownerName:t.fromName, price:t.price, at:Date.now(), garage:[], int:null}); tx.update(t.ref, {status:'accepted', doneAt:Date.now()}); return true; });
        if(ok){ delete re.owned[t.pid]; delete re.builds[t.pid]; money=Math.round((money+t.price)*100)/100; logTx(t.price, 'Immobilie verkauft an @'+t.fromName+': '+t.pname); updateHud(); reLog('🤝 '+t.pname+' an @'+t.fromName+' verkauft'); saveCurrentAccount(); clSave(true); sfxWin(); showToast('🤝 Verkauft! +'+fmtMoney(t.price)+' €'); }
        else showToast('⚠️ Angebot nicht mehr gültig');
      } else { await F.updateDoc(t.ref, {status:'declined'}); showToast('Angebot abgelehnt'); }
    }catch(err){ showToast('⚠️ Fehler ('+((err&&err.code)||'offline')+')'); }
    RE.busy.delete(id); reModalRender(); reSheet(); reDrawMarkers();
  }
  async function reTradeSettleBuyer(t){
    if(RE.busy.has(t.id)) return; RE.busy.add(t.id); const e=clCur();
    try{
      const x=await ON.fs.runTransaction(e.db, async tx=>{ const s=await tx.get(t.ref); if(!s.exists()||s.data().seenB) return null; tx.update(t.ref, {seenB:true}); return s.data(); });
      if(x){
        if(x.status==='accepted'){ re.owned[x.pid]={at:Date.now(), paid:x.price, items:[], design:null}; re.buyAt=gNow(); reLog('🔑 '+x.pname+' von @'+x.toName+' gekauft'); onShoutQ('🔑 @'+x.toName+' hat angenommen – '+x.pname+' gehört jetzt dir!', {tag:'🏝️ ISLA DÖNERIA', style:'green', ms:6000}); }
        else { money=Math.round((money+x.price)*100)/100; logTx(x.price, 'Angebot abgelehnt – Geld zurück ('+x.pname+')'); updateHud(); onShoutQ('@'+x.toName+' hat dein Angebot für '+x.pname+' abgelehnt – Geld zurück', {tag:'🏝️ ISLA DÖNERIA', style:'white', ms:5000}); }
        saveCurrentAccount(); clSave(true); if(currentApp==='immobilien'){ reDrawMarkers(); reSheet(); }
      }
    }catch(err){}
    RE.busy.delete(t.id);
  }
  async function reTradeCancel(id){
    const t=RE.outbox.find(x=>x.id===id); if(!t) return; const e=clCur();
    try{
      const x=await ON.fs.runTransaction(e.db, async tx=>{ const s=await tx.get(t.ref); if(!s.exists()||s.data().status!=='open') return null; tx.update(t.ref, {status:'cancelled', seenB:true}); return s.data(); });
      if(x){ money=Math.round((money+x.price)*100)/100; logTx(x.price, 'Angebot zurückgezogen: '+x.pname); updateHud(); saveCurrentAccount(); showToast('↩️ Angebot zurückgezogen – Geld zurück'); }
    }catch(err){ showToast('⚠️ Fehler'); }
    reModalRender();
  }

  // ---- Tageswechsel: Miete & Markt ----
  function reDayTick(){
    let rent=0;
    Object.keys(RE_DIST).forEach(d=>{ const t=re.trend[d]||1; re.trend[d]=Math.max(0.75, Math.min(1.6, t*(1+(Math.random()-0.45)*0.024))); });
    for(const pid in re.owned){ const p=reProp(pid); if(!p) continue; const b=re.builds[pid]; if(p.plot && !(b&&b.done)) continue; rent+=reRent(p); }
    for(const k in (re.fam||{})){ const f=reFam(k); if(f) rent+=Math.round((re.fam[k].paid||reFamCost(f).price)*0.0012); }
    rent=Math.round(rent*evMoneyMult()*100)/100;
    if(rent>0){ money=Math.round((money+rent)*100)/100; re.earned+=rent; logTx(rent, 'Mieteinnahmen Isla Döneria'); }
    if(currentApp==='immobilien'){ reRenderChrome(); reSheet(); }
  }
  function reOpen(){
    const root=reEnsureRoot();
    reBase(); if(!RE.opened){ RE.opened=true; RE.view={x:0,y:0,k:1}; reClampView(); }
    reApplyView(); reApplyMode(); reApply3d(); reRenderChrome(); reDrawMarkers(); reSheet(); reAttachTerrain();
    reStartOnline(); reStartOnline2(); rePresence(''); reLoadAvatars(); setTimeout(()=>{ try{ reSyncMine(); }catch(e){} }, 1500);
    clearInterval(RE.tick); RE.tick=setInterval(()=>{ if(currentApp!=='immobilien'){ clearInterval(RE.tick); return; } el('reMoney').textContent=fmtMoney(money)+' €'; if(RE.sel && re.builds[RE.sel] && !re.builds[RE.sel].done) reSheet(); }, 1000);
  }
  function reResetRuntime(){
    try{ [RE.unsub,RE.unsubT,RE.unsubTB,RE.unsubP,RE.unsubG,RE.unsubGB].forEach(u=>{ if(u) u(); }); }catch(e){}
    RE.unsub=RE.unsubT=RE.unsubTB=RE.unsubP=RE.unsubG=RE.unsubGB=null; RE.estates={}; RE.inbox=[]; RE.outbox=[]; RE.players=[]; RE.golfIn=[]; if(RE.full && el('reFull')) reFullClose(); RE.sel=null; RE.modal=null; RE.notar=null; RE.drive=null;
    if(el('reSheet')){ reSheet(); reCloseModal(); el('reDriveHud').classList.add('hidden'); }
  }
