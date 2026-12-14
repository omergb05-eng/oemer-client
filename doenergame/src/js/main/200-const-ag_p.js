  // ===================================================================================
  const AG_P=[
    {k:'tee',   n:'T-Shirt',  i:'👕', buy:8,  sell:20,  lvl:1, c:'#f4f4f4'},
    {k:'cap',   n:'Cap',      i:'🧢', buy:6,  sell:15,  lvl:1, c:'#2b6cff'},
    {k:'jeans', n:'Jeans',    i:'👖', buy:15, sell:35,  lvl:2, c:'#3a5a9a'},
    {k:'hood',  n:'Hoodie',   i:'👚', buy:18, sell:42,  lvl:2, c:'#8e44ad'},
    {k:'jacke', n:'Jacke',    i:'🧥', buy:30, sell:70,  lvl:3, c:'#7a4a2a'},
    {k:'shoe',  n:'Sneaker',  i:'👟', buy:40, sell:95,  lvl:4, c:'#e9e9e9'},
    {k:'bag',   n:'Tasche',   i:'👜', buy:55, sell:130, lvl:5, c:'#c0392b'},
    {k:'watch', n:'Uhr',      i:'⌚', buy:90, sell:210, lvl:6, c:'#c9a227'}
  ];
  const AG_PK={}; AG_P.forEach(p=>AG_PK[p.k]=p);
  const AG_BOX=6, AG_WX=26, AG_WZ=20;
  // Feste Stationen (Mitte der Kachel)
  const AG_ST={pc:{x:21.5,z:2.5,n:'PC · Lieferant',i:'💻'}, laptop:{x:23.5,z:2.5,n:'Laptop · Shop',i:'💻'}, qc:{x:22.5,z:9.5,n:'QC-Tisch',i:'📸'}, pack:{x:22.5,z:13.5,n:'Pack-Tisch',i:'📦'}, dhl:{x:23.5,z:18.5,n:'DHL-Abgabe',i:'🚚'}, coll:{x:5.5,z:18.5,n:'Geld-Sammler',i:'💰'}};
  const AG_DOCK={x0:1,x1:6,z0:1,z1:4};
  const AG_STORE=[[8,12],[8,15],[8,18]]; // Lagerfläche x-Bereich je Ausbaustufe (z 4..16)
  const AG_STZ=[4,16];
  const AG_MSLOTS=[[1.5,13.5],[3.5,13.5],[1.5,15.5],[3.5,15.5],[1.5,17.5],[3.5,17.5]];
  const AG_MT=[{n:'Münzpresse',rate:0.4,c:'#5ad1ff'},{n:'Geld-Drucker',rate:1.0,c:'#2bd36b'},{n:'Gold-Schmelze',rate:2.4,c:'#ffd60a'},{n:'Diamant-Fabrik',rate:5.5,c:'#b14dff'}];
  const AG_PADS=[
    {id:'m1', n:'Geldmaschine #1', i:'💸', cost:120,   x:1.5, z:13.5, lvl:1, slot:0},
    {id:'ads', n:'Werbung schalten', i:'📣', cost:300, x:20.5, z:4.5, lvl:1, d:'+50 % mehr Bestellungen'},
    {id:'m2', n:'Geldmaschine #2', i:'💸', cost:500,   x:3.5, z:13.5, lvl:2, req:'m1', slot:1},
    {id:'truck', n:'Express-LKW', i:'🚛', cost:450,    x:7.5, z:2.5, lvl:2, d:'Lieferung vom Lieferanten in 20 s statt 45 s'},
    {id:'store2', n:'Lager-Erweiterung I', i:'🧱', cost:700, x:14.5, z:3.0, lvl:2, d:'Mehr Platz für Regale'},
    {id:'w_sort', n:'Sortierer einstellen', i:'🧑‍🔧', cost:900, x:19.5, z:6.5, lvl:2, d:'Räumt Pakete vom Wareneingang in die Regale (achtet auf deine Schilder)'},
    {id:'qcpro', n:'Profi-Kamera', i:'📷', cost:650,  x:20.5, z:9.5, lvl:2, d:'QC-Fotos viel leichter'},
    {id:'m3', n:'Geldmaschine #3', i:'💸', cost:1800,  x:1.5, z:15.5, lvl:3, req:'m2', slot:2},
    {id:'w_buy', n:'Einkäufer einstellen', i:'🧑‍💼', cost:1600, x:19.5, z:2.5, lvl:3, d:'Kauft automatisch nach, wenn Ware knapp wird'},
    {id:'pack2', n:'Pack-Station Pro', i:'🎁', cost:1200, x:20.5, z:13.5, lvl:3, d:'Karton wird automatisch gewählt'},
    {id:'dhlx', n:'DHL Express', i:'⚡', cost:1500,     x:21.5, z:18.5, lvl:3, d:'Zustellung doppelt so schnell + 10 % mehr Geld'},
    {id:'m4', n:'Geldmaschine #4', i:'💸', cost:5000,  x:3.5, z:15.5, lvl:4, req:'m3', slot:3},
    {id:'store3', n:'Lager-Erweiterung II', i:'🧱', cost:3500, x:17.0, z:3.0, lvl:4, req:'store2', d:'Noch mehr Lagerfläche'},
    {id:'w_pick', n:'Lagerist einstellen', i:'👷', cost:3200, x:19.5, z:11.5, lvl:4, d:'Sucht Aufträge zusammen und macht QC-Fotos'},
    {id:'ads2', n:'Influencer-Werbung', i:'🤳', cost:4000, x:22.5, z:4.5, lvl:4, req:'ads', d:'Noch mehr Kunden & größere Bestellungen'},
    {id:'w_pack', n:'Packer einstellen', i:'🧑‍🏭', cost:5500, x:19.5, z:15.5, lvl:5, d:'Packt & versendet fertige Aufträge'},
    {id:'m5', n:'Geldmaschine #5', i:'💸', cost:14000, x:1.5, z:17.5, lvl:6, req:'m4', slot:4},
    {id:'m6', n:'Geldmaschine #6', i:'💸', cost:35000, x:3.5, z:17.5, lvl:8, req:'m5', slot:5}
  ];
  const AG_PADK={}; AG_PADS.forEach(p=>AG_PADK[p.id]=p);
  const AG_WK={w_sort:{n:'Sortierer',vest:'#ff9f1c'}, w_buy:{n:'Einkäufer',vest:'#2bd36b'}, w_pick:{n:'Lagerist',vest:'#5ad1ff'}, w_pack:{n:'Packer',vest:'#ff4fd8'}};
  const AG_CUST=['lena_k','yusuf.07','mia.styles','jonas_fit','sara22','deniz.x','tim_nb','aylin.mode','max.drip','emre.k','nele.b','kevin.21','zoe.fits','can.03','luca.p','hanna.s','ali.drip','finn.w'];
  const agLvlXp = l=>Math.round(120*Math.pow(l,1.65));
  function agLvl(W){ let l=1, x=W.xp||0; while(x>=agLvlXp(l) && l<50){ x-=agLvlXp(l); l++; } return {l, x, need:agLvlXp(l)}; }
  function agWorldDefault(nm){ return {v:2, nm:nm||'', ac:300, xp:0, rate:4.0, nr:0, earned:0, shipped:0, nid:1, floor:[],
    shelves:[{id:'s1',x:9,z:6,b:[null,null,null]},{id:'s2',x:9,z:9,b:[null,null,null]}],
    signs:[], dock:[], trucks:[], machines:[], coll:0, collAt:Date.now(), up:{}, workers:[],
    listings:{}, orders:[], track:[], hands:{}, act:{}, lastOrderAt:Date.now(), log:[], bonus:{}, rl:{} }; }
  // Spielstand: bis zu 2 Agents (Slots). solo = Welt lokal im Spielstand, team = Welt in der Cloud (Realtime Database)
  const AG_MAXSLOTS=2;
  function agDefault(){ return {v:2, slots:[], cur:0, tutDone:0, seen:{}, plays:0}; }
  function agFixW(w, nm){ const W=Object.assign(agWorldDefault(nm), w||{});
    ['shelves','signs','dock','trucks','machines','workers','orders','track','log','floor'].forEach(k=>{ if(!Array.isArray(W[k])) W[k]=[]; });
    ['up','listings','hands','act','bonus','rl'].forEach(k=>{ if(!W[k]||typeof W[k]!=='object'||Array.isArray(W[k])) W[k]={}; });
    W.shelves.forEach(s=>{ if(!Array.isArray(s.b)) s.b=[null,null,null]; while(s.b.length<3) s.b.push(null); });
    W.workers.forEach(w=>{ if(!Array.isArray(w.path)) w.path=[]; });
    if(!isFinite(W.ac)) W.ac=0; if(nm && !W.nm) W.nm=nm; return W; }
  function agFix(a){ a=a&&typeof a==='object'?a:{}; const d=agDefault();
    if(!Array.isArray(a.slots)){ // alter Spielstand (v1): eine Firma ohne Namen → wird Agent #1
      const old=a.w, prog=old && ((old.earned||0)>0 || (old.shipped||0)>0 || Object.keys(old.up||{}).length || (old.ac!==undefined && old.ac!==300));
      d.slots=prog?[{id:'a1', kind:'solo', name:'', w:agFixW(old,'')}]:[]; d.tutDone=prog||a.tut?1:0; d.seen=a.seen||{}; d.plays=a.plays||0; a=d; }
    a=Object.assign(d, a); a.slots=a.slots.filter(s=>s&&typeof s==='object'&&(s.kind==='solo'||s.kind==='team')).slice(0,AG_MAXSLOTS);
    a.slots.forEach(s=>{ s.id=s.id||('a'+Math.random().toString(36).slice(2,8)); s.name=String(s.name||'').slice(0,16); if(s.kind==='solo') s.w=agFixW(s.w, s.name); });
    if(!(a.cur>=0 && a.cur<a.slots.length)) a.cur=0; if(!a.seen||typeof a.seen!=='object') a.seen={}; return a; }
  let ag=agDefault();
  const agSlot=()=>ag.slots[ag.cur]||null;
  function agLbEarned(){ let m=0; (ag.slots||[]).forEach(s=>{ if(s.kind==='solo'&&s.w) m=Math.max(m,s.w.earned||0); }); return Math.min(1e12,Math.floor(m)); }
  function agLbLvl(){ let m=1; (ag.slots||[]).forEach(s=>{ if(s.kind==='solo'&&s.w) m=Math.max(m,agLvl(s.w).l); }); return m; }
  function agNameOk(n){ n=String(n||'').trim(); if(n.length<3) return 'Mindestens 3 Zeichen'; if(n.length>16) return 'Maximal 16 Zeichen'; if(!/^[A-Za-z0-9ÄÖÜäöüß ._-]+$/.test(n)) return 'Nur Buchstaben, Zahlen, Leerzeichen, . _ -';
    try{ if(typeof chBadHit==='function' && chBadHit(n)) return 'Dieser Name ist nicht erlaubt'; }catch(e){} return ''; }
  // ---------- Hilfen ----------
  const agId=W=>'x'+(W.nid++);
  const agStoreX=W=>AG_STORE[W.up.store3?2:W.up.store2?1:0];
  function agInStore(W,gx,gz){ const r=agStoreX(W); return gx>=r[0] && gx<=r[1] && gz>=AG_STZ[0] && gz<=AG_STZ[1]; }
  function agStock(W){ const s={}; W.shelves.forEach(sh=>sh.b.forEach(b=>{ if(b) s[b.p]=(s[b.p]||0)+b.n; })); W.dock.forEach(b=>{ s[b.p]=(s[b.p]||0)+b.n; }); return s; }
  function agIncoming(W){ const s={}; W.trucks.forEach(t=>t.items.forEach(it=>{ s[it.p]=(s[it.p]||0)+it.b*AG_BOX; })); return s; }
  function agLog(W, t){ W.log.unshift({t, at:Date.now()}); if(W.log.length>40) W.log.length=40; }
  const agMachRate=W=>W.machines.reduce((s,m)=>s+(AG_MT[m.t]||AG_MT[0]).rate,0);
  const agCollCap=W=>400+W.machines.reduce((s,m)=>s+250*(m.t+1),0)*3;
  // Gitter: welche Kacheln sind blockiert?
  function agBlocked(W){
    const B=new Uint8Array(AG_WX*AG_WZ), set=(x,z)=>{ x=Math.floor(x); z=Math.floor(z); if(x>=0&&z>=0&&x<AG_WX&&z<AG_WZ) B[z*AG_WX+x]=1; };
    for(let x=0;x<AG_WX;x++){ set(x,0); set(x,AG_WZ-1); } for(let z=0;z<AG_WZ;z++){ set(0,z); set(AG_WX-1,z); }
    W.shelves.forEach(s=>set(s.x,s.z));
    set(21,2); set(22,2); set(23,2); set(24,2); set(22,9); set(23,9); set(22,13); set(23,13); set(23,18); set(24,18);
    W.machines.forEach(m=>{ const s=AG_MSLOTS[m.s]; if(s) set(s[0],s[1]); });
    return B; }
  const agFree=(B,x,z)=>x>=0&&z>=0&&x<AG_WX&&z<AG_WZ&&!B[z*AG_WX+x];
  function agNearestFree(B,x,z){ const sx=Math.floor(x), sz=Math.floor(z); if(agFree(B,sx,sz)) return null; let best=null, bd=1e9;
    for(let r=1;r<6 && !best;r++) for(let dz=-r;dz<=r;dz++) for(let dx=-r;dx<=r;dx++){ const nx=sx+dx, nz=sz+dz; if(!agFree(B,nx,nz)) continue; const d=Math.hypot(nx+0.5-x,nz+0.5-z); if(d<bd){ bd=d; best=[nx+0.5,nz+0.5]; } }
    return best; }
  function agPath(B, from, to, adj){
    const k=(x,z)=>z*AG_WX+x, prev=new Map(), q=[from]; prev.set(k(from[0],from[1]), -1);
    const goal=(x,z)=> adj ? (Math.abs(x-to[0])+Math.abs(z-to[1])===1 || (x===to[0]&&z===to[1])) : (x===to[0]&&z===to[1]);
    let n=0; while(q.length && n++<2000){ const c=q.shift(); if(goal(c[0],c[1])){ const out=[]; let kk=k(c[0],c[1]); while(kk!==-1){ out.unshift([kk%AG_WX, Math.floor(kk/AG_WX)]); kk=prev.get(kk); } return out.slice(1); }
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=c[0]+dx, nz=c[1]+dz, nk=k(nx,nz); if(prev.has(nk) || !agFree(B,nx,nz)) continue; prev.set(nk,k(c[0],c[1])); q.push([nx,nz]); } }
    return null; }
  // ---------- Aktionen (laufen beim Solo-Spieler & beim Lobby-Host) ----------
  function agHand(W,uid){ return W.hands[uid]||null; }
  function agOrderNeed(o){ const need={}; for(const p in o.items) need[p]=o.items[p]-((o.got&&o.got[p])||0); return need; }
  function agOrderReady(o){ return Object.values(agOrderNeed(o)).every(v=>v<=0); }
  function agApply(W, uid, a, name){
    const now=Date.now(), H=W.hands[uid]||null, setH=h=>{ if(h) W.hands[uid]=h; else delete W.hands[uid]; };
    const fail=m=>({ok:false, msg:m});
    switch(a.t){
      case 'buy': { const P=AG_PK[a.p], n=Math.max(1,Math.min(10,a.b|0)); if(!P) return fail('?'); if(agLvl(W).l<P.lvl) return fail('🔒 Ab Level '+P.lvl);
        const cost=P.buy*AG_BOX*n; if(W.ac<cost) return fail('❌ Zu wenig Agent-Coins');
        if(W.trucks.length>=4) return fail('🚛 Max. 4 Lieferungen gleichzeitig');
        W.ac-=cost; const last=W.trucks[W.trucks.length-1]; const eta=Math.max(now+(W.up.truck?20000:45000), last?last.at+4000:0);
        W.trucks.push({id:agId(W), items:[{p:a.p, b:n}], at:eta}); agLog(W,'🛒 '+(name||'Du')+' kauft '+n+'× Karton '+P.n+' ('+cost+' AC)'); return {ok:true, msg:'🛒 Bestellt! LKW kommt in '+Math.round((eta-now)/1000)+' s', snd:'coin'}; }
      case 'list': { const P=AG_PK[a.p]; if(!P) return fail('?'); if(a.off){ delete W.listings[a.p]; return {ok:true}; } if(agLvl(W).l<P.lvl) return fail('🔒 Ab Level '+P.lvl);
        W.listings[a.p]=Math.max(1, Math.min(P.sell*3, Math.round(a.price||P.sell))); return {ok:true}; }
      case 'takeDock': { if(H) return fail('Hände voll'); const i=W.dock.findIndex(b=>b.id===a.id); if(i<0) return fail('Weg'); const b=W.dock.splice(i,1)[0]; setH({k:'box', p:b.p, n:b.n}); return {ok:true, snd:'tap'}; }
      case 'takeBox': { if(H) return fail('Hände voll'); const s=W.shelves.find(x=>x.id===a.s); if(!s||!s.b[a.i]) return fail('Leer'); const b=s.b[a.i]; s.b[a.i]=null; setH({k:'box', p:b.p, n:b.n}); return {ok:true, snd:'tap'}; }
      case 'store': { const s=W.shelves.find(x=>x.id===a.s); if(!s||!H) return fail('?');
        if(H.k==='box'){ let i=s.b.findIndex(b=>b && b.p===H.p && b.n+H.n<=AG_BOX); if(i>=0){ s.b[i].n+=H.n; setH(null); return {ok:true, snd:'tap'}; } i=s.b.indexOf(null); if(i<0) return fail('🗄️ Regal ist voll'); s.b[i]={p:H.p, n:H.n}; setH(null); return {ok:true, snd:'tap'}; }
        if(H.k==='items'){ let left=Object.assign({},H.items); for(const p in left){ while(left[p]>0){ let i=s.b.findIndex(b=>b && b.p===p && b.n<AG_BOX); if(i<0){ i=s.b.indexOf(null); if(i<0) break; s.b[i]={p, n:0}; } const put=Math.min(left[p], AG_BOX-s.b[i].n); s.b[i].n+=put; left[p]-=put; } if(!left[p]) delete left[p]; }
          if(H.order){ const o=W.orders.find(x=>x.id===H.order); if(o) o.got={}; } if(Object.keys(left).length){ setH({k:'items', items:left, order:null}); return fail('🗄️ Nicht alles passt rein'); } setH(null); return {ok:true, snd:'tap'}; }
        return fail('Das passt nicht ins Regal'); }
      case 'pick': { const s=W.shelves.find(x=>x.id===a.s); if(!s) return fail('?'); const oid=W.act[uid]; const o=W.orders.find(x=>x.id===oid && x.st==='open');
        if(!o) return fail('📋 Wähle zuerst einen Auftrag'); if(H && !(H.k==='items' && H.order===o.id)) return fail('Hände voll');
        const need=agOrderNeed(o); const i=s.b.findIndex(b=>b && b.n>0 && need[b.p]>0); if(i<0) return fail('Hier ist nichts für diesen Auftrag');
        const b=s.b[i], take=Math.min(b.n, need[b.p]); b.n-=take; if(!b.n) s.b[i]=null; o.got=o.got||{}; o.got[b.p]=(o.got[b.p]||0)+take; o.who=o.who||uid;
        const h=H||{k:'items', items:{}, order:o.id}; h.items[b.p]=(h.items[b.p]||0)+take; setH(h); return {ok:true, msg:'📥 '+take+'× '+AG_PK[b.p].n+(agOrderReady(o)?' – alles da! Ab zum QC-Tisch 📸':''), snd:'tap'}; }
      case 'active': { const o=W.orders.find(x=>x.id===a.id && x.st==='open'); if(!o) return fail('Auftrag weg'); for(const u in W.act){ if(W.act[u]===o.id && u!==uid) return fail('Ein anderer Spieler macht den schon'); }
        if(o.wk) return fail('Ein Mitarbeiter macht den schon'); W.act[uid]=o.id; return {ok:true, msg:'📋 Auftrag von @'+o.cust+' gewählt'}; }
      case 'qc': { if(!H || H.k!=='items' || !H.order) return fail('Bring die Ware für einen Auftrag'); const o=W.orders.find(x=>x.id===H.order); if(!o||o.st!=='open') return fail('Auftrag weg'); if(!agOrderReady(o)) return fail('Noch nicht alles eingesammelt');
        const sc=Math.max(0,Math.min(100,a.score|0)); if(sc<50){ W.rl[o.id]=(W.rl[o.id]||0)+1; return {ok:false, msg:'❌ RL von @'+o.cust+': „Fotos unscharf – bitte neu“', rl:true}; }
        o.st='qc'; o.qc=sc; o.qcBy=uid; setH(null); if(W.act[uid]===o.id) delete W.act[uid]; return {ok:true, msg:'✅ GL von @'+o.cust+' – jetzt packen!', snd:'win'}; }
      case 'pack': { if(H) return fail('Hände voll'); const o=W.orders.find(x=>x.st==='qc' && !x.pk); if(!o) return fail('Kein Auftrag mit QC fertig');
        o.st='packed'; o.packBy=uid; setH({k:'parcel', order:o.id}); return {ok:true, msg:'📦 Paket für @'+o.cust+' fertig – ab zur DHL!', snd:'coin'}; }
      case 'ship': { if(!H||H.k!=='parcel') return fail('Du hast kein Paket'); const o=W.orders.find(x=>x.id===H.order); setH(null); if(!o) return fail('?');
        o.st='ship'; o.shipBy=uid; const dur=(W.up.dhlx?25000:50000); W.track.unshift({id:o.id, cust:o.cust, val:o.val, at:now, due:now+dur, st:'Unterwegs', who:[o.qcBy,o.packBy,uid].filter(Boolean)}); if(W.track.length>30) W.track.length=30;
        agLog(W,'🚚 '+(name||'Du')+' verschickt Paket an @'+o.cust); return {ok:true, msg:'🚚 Abgegeben! Tracking im Laptop', snd:'win'}; }
      case 'pad': { const P=AG_PADK[a.id]; if(!P||W.up[P.id]) return fail('?'); if(agLvl(W).l<P.lvl) return fail('🔒 Ab Level '+P.lvl); if(P.req && !W.up[P.req]) return fail('Erst '+AG_PADK[P.req].n);
        if(W.ac<P.cost) return fail('❌ Zu wenig Agent-Coins ('+P.cost+' AC)'); W.ac-=P.cost; W.up[P.id]=1;
        if(P.slot!==undefined) W.machines.push({s:P.slot, t:0});
        if(AG_WK[P.id]) W.workers.push({id:P.id, k:P.id, x:20.5, z:6.5, path:[], st:'idle', h:null, t:0});
        agLog(W,'⭐ '+(name||'Du')+' kauft '+P.n); return {ok:true, msg:'⭐ '+P.n+' gekauft!', snd:'win'}; }
      case 'mup': { const m=W.machines.find(x=>x.s===a.s); if(!m) return fail('?'); if(m.t>=AG_MT.length-1) return fail('Max. Stufe'); const cost=Math.round(AG_PADS.find(p=>p.slot===m.s).cost*(m.t+1)*1.6);
        if(W.ac<cost) return fail('❌ Upgrade kostet '+cost+' AC'); W.ac-=cost; m.t++; return {ok:true, msg:'⬆️ '+AG_MT[m.t].n+'!', snd:'win'}; }
      case 'collect': { const v=Math.floor(W.coll); if(v<1) return fail('Noch leer'); W.coll-=v; W.ac+=v; W.earned+=v; return {ok:true, msg:'💰 +'+v+' AC', snd:'coin', coins:v}; }
      case 'build': { const B=agBlocked(W), gx=a.x|0, gz=a.z|0; if(!agInStore(W,gx,gz)) return fail('Nur auf der Lagerfläche (gelbe Linie)');
        if(a.k==='shelf'){ if(!agFree(B,gx,gz) || W.signs.some(s=>s.x===gx&&s.z===gz)) return fail('Platz belegt'); if(W.ac<50) return fail('❌ Regal kostet 50 AC'); W.ac-=50; W.shelves.push({id:agId(W), x:gx, z:gz, b:[null,null,null]}); return {ok:true, snd:'tap'}; }
        if(a.k==='sign'){ if(W.signs.some(s=>s.x===gx&&s.z===gz)) return fail('Platz belegt'); if(W.ac<10) return fail('❌ Schild kostet 10 AC'); W.ac-=10; W.signs.push({id:agId(W), x:gx, z:gz, t:String(a.text||'Lager').slice(0,18), p:AG_PK[a.p]?a.p:null}); return {ok:true, snd:'tap'}; }
        return fail('?'); }
      case 'unbuild': { const gx=a.x|0, gz=a.z|0; let i=W.shelves.findIndex(s=>s.x===gx&&s.z===gz);
        if(i>=0){ if(W.shelves[i].b.some(Boolean)) return fail('Regal erst leer räumen'); W.shelves.splice(i,1); W.ac+=25; return {ok:true, msg:'🗑️ Regal abgebaut (+25 AC)'}; }
        i=W.signs.findIndex(s=>s.x===gx&&s.z===gz); if(i>=0){ W.signs.splice(i,1); W.ac+=5; return {ok:true, msg:'🗑️ Schild entfernt'}; } return fail('Hier ist nichts'); }
      case 'rename': { const err=agNameOk(a.nm); if(err) return fail(err); W.nm=String(a.nm).trim(); return {ok:true}; }
      case 'put': { if(!H) return fail('Du trägst nichts'); if(W.floor.length>=24) return fail('Zu viel auf dem Boden – räum erst auf');
        const x=Math.round((+a.x||0)*10)/10, z=Math.round((+a.z||0)*10)/10; if(!agFree(agBlocked(W),Math.floor(x),Math.floor(z))) return fail('Hier kannst du nichts ablegen');
        W.floor.push({id:agId(W), x, z, h:H}); setH(null); return {ok:true, msg:'⬇️ Abgelegt', snd:'tap'}; }
      case 'pickF': { if(H) return fail('Hände voll'); const i=W.floor.findIndex(f=>f.id===a.id); if(i<0) return fail('Schon weg'); const f=W.floor.splice(i,1)[0]; setH(f.h); return {ok:true, msg:'✋ Aufgehoben', snd:'tap'}; }
      case 'drop': { if(!H) return fail('?'); if(H.k==='box'){ if(W.dock.length>=14) return fail('Wareneingang voll'); W.dock.push({id:agId(W), p:H.p, n:H.n}); setH(null); return {ok:true, msg:'📦 Zurück zum Wareneingang'}; } return fail('Bring das zum Regal'); }
    }
    return fail('?');
  }
  // ---------- Simulation (Solo & Host) ----------
  function agSim(W, dt, now, opt){
    opt=opt||{};
    // LKW kommen an → Kartons auf den Wareneingang
    for(let i=W.trucks.length-1;i>=0;i--){ const t=W.trucks[i]; if(now>=t.at){ if(W.dock.length>=14){ t.at=now+5000; continue; } t.items.forEach(it=>{ for(let k=0;k<it.b;k++) if(W.dock.length<14) W.dock.push({id:agId(W), p:it.p, n:AG_BOX}); }); W.trucks.splice(i,1); W.arr=(W.arr||0)+1; opt.onArrive && opt.onArrive(); } }
    // Geldmaschinen
    const cap=agCollCap(W); W.coll=Math.min(cap, (W.coll||0)+agMachRate(W)*dt); W.collAt=now;
    // Zustellungen
    W.track.forEach(tr=>{ if(tr.st==='Unterwegs' && now>=tr.due){ const o=W.orders.find(x=>x.id===tr.id); const qc=(o&&o.qc)||70; const bonus=W.up.dhlx?1.1:1; let gxm=1; try{ if(gxWindow()) gxm=2; }catch(_){} const pay=Math.round(tr.val*bonus*(0.9+qc/500)*gxm);
      W.ac+=pay; W.earned+=pay; W.shipped++; W.xp+=Math.round(tr.val/4)+10; const stars=Math.min(5, 3+(qc>=80?1:0)+((o&&now-o.at<240000)?1:0)); W.rate=((W.rate||4)*Math.min(W.nr,40)+stars)/(Math.min(W.nr,40)+1); W.nr++;
      tr.st='Zugestellt'; tr.pay=pay; tr.stars=stars; (tr.who||[]).forEach(u=>{ W.bonus[u]=(W.bonus[u]||0)+Math.round(pay*0.25); }); if(o) W.orders.splice(W.orders.indexOf(o),1); opt.onPay && opt.onPay(pay, tr); } });
    // Neue Bestellungen
    const L=Object.keys(W.listings).filter(p=>AG_PK[p]); const maxO=3+(W.up.ads?1:0)+(W.up.ads2?2:0)+Math.floor(agLvl(W).l/3);
    const openN=W.orders.filter(o=>o.st==='open').length; const iv=(28000/((W.up.ads?1.5:1)*(W.up.ads2?1.6:1)))*(1.6-Math.min(1,(W.rate||4)/5)*0.6);
    if(L.length && openN<maxO && now-W.lastOrderAt>iv){ W.lastOrderAt=now; const items={}; let val=0; const nP=1+(Math.random()<0.4?1:0)+(W.up.ads2&&Math.random()<0.3?1:0);
      for(let k=0;k<nP;k++){ const p=L[Math.floor(Math.random()*L.length)], P=AG_PK[p], price=W.listings[p]; const ok=Math.random()<Math.max(0.08, Math.min(1, 1.55-price/P.sell)); if(!ok) continue; const q=1+Math.floor(Math.random()*(price<=P.sell?3:2)); items[p]=(items[p]||0)+q; }
      for(const p in items) val+=items[p]*W.listings[p];
      if(val>0) W.orders.push({id:agId(W), cust:AG_CUST[Math.floor(Math.random()*AG_CUST.length)], items, val, at:now, due:now+6*60000, st:'open', got:{}}); }
    // Abgelaufene Aufträge
    for(let i=W.orders.length-1;i>=0;i--){ const o=W.orders[i]; if(o.st==='open' && now>o.due){ W.orders.splice(i,1); W.rate=Math.max(1,(W.rate||4)-0.15); for(const u in W.act) if(W.act[u]===o.id) delete W.act[u]; for(const u in W.hands){ const h=W.hands[u]; if(h && h.k==='items' && h.order===o.id) h.order=null; } (W.floor||[]).forEach(f=>{ if(f.h && f.h.k==='items' && f.h.order===o.id) f.h.order=null; }); agLog(W,'⌛ Auftrag von @'+o.cust+' abgelaufen'); } }
    agWorkers(W, dt, now);
  }
  // ---------- Mitarbeiter-KI ----------
  function agWorkerGo(W, w, tx, tz, adj){ const B=agBlocked(W); const from=[Math.floor(w.x),Math.floor(w.z)]; if(!agFree(B,from[0],from[1])){ for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) if(agFree(B,from[0]+dx,from[1]+dz)){ from[0]+=dx; from[1]+=dz; break; } }
    const p=agPath(B, from, [Math.floor(tx),Math.floor(tz)], adj); if(!p) return false; w.path=p.map(c=>[c[0]+0.5,c[1]+0.5]); return true; }
  function agWorkers(W, dt, now){
    W.workers.forEach(w=>{
      if(w.path && w.path.length){ const n=w.path[0], dx=n[0]-w.x, dz=n[1]-w.z, d=Math.hypot(dx,dz), sp=3.0*dt; if(d<=sp){ w.x=n[0]; w.z=n[1]; w.path.shift(); } else { w.x+=dx/d*sp; w.z+=dz/d*sp; } return; }
      if(w.wait && now<w.wait) return; w.wait=0;
      const shelfFor=p=>{ // passendes Regal: Schild mit der Ware in der Nähe, sonst irgendein freies
        const free=W.shelves.filter(s=>s.b.some(b=>!b || (b.p===p && b.n<AG_BOX)));
        if(!free.length) return null; const sg=W.signs.filter(g=>g.p===p);
        const score=s=>{ let d=1e9; sg.forEach(g=>{ d=Math.min(d, Math.hypot(g.x-s.x,g.z-s.z)); }); return (sg.length? (d<3.5?0:100):50)+Math.hypot(s.x-w.x,s.z-w.z)*0.1; };
        return free.sort((a,b)=>score(a)-score(b))[0]; };
      if(w.k==='w_sort'){
        if(!w.h){ if(w.st==='toDock'){ const b=W.dock[0]; if(b && Math.hypot(w.x-3.5,w.z-2.5)<3.2){ W.dock.shift(); w.h={k:'box',p:b.p,n:b.n}; const s=shelfFor(b.p); if(s){ w.tgt=s.id; agWorkerGo(W,w,s.x,s.z,true); w.st='toShelf'; } else { W.dock.unshift(b); w.h=null; w.st='idle'; w.wait=now+3000; } } else w.st='idle'; return; }
          if(W.dock.length && shelfFor(W.dock[0].p)){ w.st='toDock'; if(!agWorkerGo(W,w,3,2,false)) agWorkerGo(W,w,3,3,false); } else { w.wait=now+1500; } return; }
        if(w.st==='toShelf'){ const s=W.shelves.find(x=>x.id===w.tgt); if(s){ let i=s.b.findIndex(b=>b&&b.p===w.h.p&&b.n+w.h.n<=AG_BOX); if(i>=0){ s.b[i].n+=w.h.n; w.h=null; } else { i=s.b.indexOf(null); if(i>=0){ s.b[i]={p:w.h.p,n:w.h.n}; w.h=null; } } }
          if(w.h){ const s2=shelfFor(w.h.p); if(s2){ w.tgt=s2.id; agWorkerGo(W,w,s2.x,s2.z,true); return; } W.dock.push(Object.assign({id:agId(W)},w.h)); w.h=null; } w.st='idle'; w.wait=now+600; return; }
        return; }
      if(w.k==='w_buy'){ if(Math.hypot(w.x-21.5,w.z-3.5)>0.6 && !w.sat){ w.sat=1; agWorkerGo(W,w,21,3,false); return; } w.wait=now+6000;
        const st=agStock(W), inc=agIncoming(W); for(const p of Object.keys(W.listings)){ const P=AG_PK[p]; if(!P) continue; if((st[p]||0)+(inc[p]||0)<10 && W.ac-P.buy*AG_BOX*2>80 && W.trucks.length<4){ agApply(W,'wk',{t:'buy',p,b:2},'Einkäufer'); break; } } return; }
      if(w.k==='w_pick'){
        if(!w.o){ const o=W.orders.find(x=>x.st==='open' && !x.wk && !Object.values(W.act).includes(x.id)); if(!o){ w.wait=now+2000; return; } o.wk=w.id; w.o=o.id; o.got=o.got||{}; w.st='pick'; }
        const o=W.orders.find(x=>x.id===w.o); if(!o||o.st!=='open'){ w.o=null; w.h=null; w.st='idle'; return; }
        if(w.st==='pick'){ const need=agOrderNeed(o); const p=Object.keys(need).find(k=>need[k]>0);
          if(!p){ w.st='toQc'; agWorkerGo(W,w,22,9,true); return; }
          const s=W.shelves.find(x=>x.b.some(b=>b&&b.p===p&&b.n>0)); if(!s){ w.wait=now+3000; return; }
          if(Math.hypot(s.x+0.5-w.x,s.z+0.5-w.z)>1.6){ agWorkerGo(W,w,s.x,s.z,true); return; }
          const i=s.b.findIndex(b=>b&&b.p===p&&b.n>0), b=s.b[i], take=Math.min(b.n,need[p]); b.n-=take; if(!b.n) s.b[i]=null; o.got[p]=(o.got[p]||0)+take; w.h={k:'items'}; w.wait=now+700; return; }
        if(w.st==='toQc'){ o.st='qc'; o.qc=60+Math.floor(Math.random()*25)+(W.up.qcpro?10:0); o.wk=null; w.o=null; w.h=null; w.st='idle'; w.wait=now+2500; return; }
        return; }
      if(w.k==='w_pack'){
        if(w.st==='toDhl'){ const o=W.orders.find(x=>x.id===w.o); if(o){ o.st='ship'; W.track.unshift({id:o.id, cust:o.cust, val:o.val, at:now, due:now+(W.up.dhlx?25000:50000), st:'Unterwegs', who:[]}); } w.h=null; w.o=null; w.st='idle'; w.wait=now+1000; return; }
        if(w.st==='packing'){ w.h={k:'parcel'}; w.st='toDhl'; agWorkerGo(W,w,23,18,true); return; }
        const o=W.orders.find(x=>x.st==='qc' && !x.pk); if(!o){ w.wait=now+2000; return; }
        if(Math.hypot(w.x-23,w.z-13.5)>1.9){ if(!agWorkerGo(W,w,22,13,true)) w.wait=now+2000; return; }
        o.pk=1; o.st='packed'; w.o=o.id; w.st='packing'; w.wait=now+2500; return; }
    });
  }
  // Offline: Geldmaschinen laufen bis zu 2 Std. weiter, Lieferungen kommen an
  function agCatchUp(W){ const now=Date.now(), dt=Math.min(7200, Math.max(0,(now-(W.collAt||now))/1000)); if(dt>1){ W.coll=Math.min(agCollCap(W),(W.coll||0)+agMachRate(W)*dt); } W.collAt=now; }
  // ---------- 3D-Ansicht des Lagers (eigene WebGL-Engine, nutzt R3X/R3G) – Roblox-Look ----------
  const AG_PADIC={m1:'coin',m2:'coin',m3:'coin',m4:'coin',m5:'coin',m6:'coin', ads:'news', ads2:'star', truck:'rocket', store2:'house', store3:'house', w_sort:'player', qcpro:'magnify', w_buy:'cart', pack2:'gift', dhlx:'bolt', w_pick:'backpack', w_pack:'box'};
  const AG_STIC={pc:'cart', laptop:'bag', qc:'magnify', pack:'box', dhl:'rocket', coll:'cash'};
  const AG_MTIC=['coin','cash','gold','diamond'];
  function agGLBase(cv){
    let gl=null; try{ gl=cv.getContext('webgl',{antialias:true, alpha:false}) || cv.getContext('experimental-webgl'); }catch(e){}
    if(!gl) return null;
    const VS='attribute vec3 p,n,c;attribute vec2 uv;uniform mat4 P,V,M;uniform vec3 tint;varying vec3 vN,vC,vW;varying vec2 vU;void main(){vec4 w=M*vec4(p,1.);vW=w.xyz;vN=mat3(M)*n;vC=c*tint;vU=uv;gl_Position=P*V*w;}';
    const FS='precision mediump float;uniform vec3 L,Lc,Amb,fogC,eye,sky,gnd;uniform float fogN,fogF,useTex,emis,alpha,unlit;uniform sampler2D tex;varying vec3 vN,vC,vW;varying vec2 vU;'+
      'void main(){vec4 tx=useTex>.5?texture2D(tex,vU):vec4(1.);vec3 col=vC*tx.rgb;vec3 o;if(unlit>.5){o=col;}else{vec3 nn=normalize(vN);float h=nn.y*.5+.5;vec3 amb=mix(gnd,sky,h)*Amb;float d=max(dot(nn,normalize(L)),0.);o=col*(amb+Lc*d)+col*emis;}'+
      'float fd=distance(vW,eye);o=mix(o,fogC,clamp((fd-fogN)/(fogF-fogN),0.,1.));float a=alpha*tx.a;if(a<0.03)discard;gl_FragColor=vec4(o,a);}';
    const sh=(t,s)=>{ const x=gl.createShader(t); gl.shaderSource(x,s); gl.compileShader(x); if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    let pr; try{ pr=gl.createProgram(); gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS)); gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS)); gl.linkProgram(pr); if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) return null; }catch(e){ return null; }
    gl.useProgram(pr);
    const A={}, U={}; ['p','n','c','uv'].forEach(k=>{ A[k]=gl.getAttribLocation(pr,k); if(A[k]>=0) gl.enableVertexAttribArray(A[k]); });
    ['P','V','M','tint','L','Lc','Amb','fogC','eye','sky','gnd','fogN','fogF','useTex','emis','alpha','unlit','tex'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
    const B={gl, U, bufs:[], texs:[]};
    B.upload=(G,old)=>{ const b=old&&old.b?old.b:gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(G.a),gl.STATIC_DRAW); if(!old) B.bufs.push(b); return {b, n:G.a.length/11}; };
    B.tex=(canvas,rep)=>{ const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
      if(rep){ gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR); }
      else { gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); }
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR); B.texs.push(t); return t; };
    B.draw=(m,M,o)=>{ if(!m||!m.n) return; o=o||{}; gl.bindBuffer(gl.ARRAY_BUFFER,m.b); const st=44;
      gl.vertexAttribPointer(A.p,3,gl.FLOAT,false,st,0); gl.vertexAttribPointer(A.n,3,gl.FLOAT,false,st,12); gl.vertexAttribPointer(A.c,3,gl.FLOAT,false,st,24); gl.vertexAttribPointer(A.uv,2,gl.FLOAT,false,st,36);
      gl.uniformMatrix4fv(U.M,false,M); gl.uniform3fv(U.tint,o.tint||[1,1,1]); gl.uniform1f(U.emis,o.emis||0); gl.uniform1f(U.alpha,o.alpha===undefined?1:o.alpha); gl.uniform1f(U.unlit,o.unlit?1:0);
      if(o.tex){ gl.uniform1f(U.useTex,1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,o.tex); gl.uniform1i(U.tex,0); } else gl.uniform1f(U.useTex,0);
      gl.drawArrays(gl.TRIANGLES,0,m.n); };
    const cvs=(w,h,f)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; f(c.getContext('2d'),w,h); return c; };
    const ec={}; B.emoji=(ch)=>{ if(ec[ch]) return ec[ch]; return (ec[ch]=B.tex(cvs(128,128,g=>{ g.font=reEmojiFont(96); g.textAlign='center'; g.textBaseline='middle'; g.fillText(ch,64,70); }))); };
    // Icons aus dem Icon-Pack (laden asynchron)
    const ic={}; B.icon=k=>{ if(ic[k]!==undefined) return ic[k]; ic[k]=null; const src=AG_ICO[k]; if(!src) return null; const im=new Image(); im.onload=()=>{ try{ ic[k]=B.tex(cvs(128,128,g=>g.drawImage(im,8,8,112,112))); }catch(e){} }; im.src=src; return null; };
    const tc={}; B.textTex=(txt,bg,fg)=>{ const k=txt+'|'+bg+'|'+fg; if(tc[k]) return tc[k]; return (tc[k]=B.tex(cvs(256,96,g=>{ g.fillStyle=bg||'#ffd60a'; g.beginPath(); g.roundRect?g.roundRect(5,5,246,86,18):g.rect(5,5,246,86); g.fill(); g.strokeStyle='#1b1430'; g.lineWidth=7; g.stroke();
      g.fillStyle=fg||'#1b1430'; g.font='900 40px ui-rounded,system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; let s=txt; while(g.measureText(s).width>226 && s.length>2) s=s.slice(0,-1); g.fillText(s,128,50); }))); };
    B.signTex=(name)=>B.tex(cvs(512,128,g=>{ const gr=g.createLinearGradient(0,0,0,128); gr.addColorStop(0,'#ffcf3a'); gr.addColorStop(1,'#ff8a00'); g.fillStyle=gr; g.beginPath(); g.roundRect?g.roundRect(6,6,500,116,26):g.rect(6,6,500,116); g.fill(); g.lineWidth=10; g.strokeStyle='#1b1430'; g.stroke();
      g.fillStyle='#ffffff55'; g.fillRect(24,16,464,16); let fs=72; const t=(name||'MEIN AGENT').toUpperCase(); g.font='900 '+fs+'px ui-rounded,system-ui,sans-serif'; while(g.measureText(t).width>440 && fs>30){ fs-=4; g.font='900 '+fs+'px ui-rounded,system-ui,sans-serif'; }
      g.textAlign='center'; g.textBaseline='middle'; g.lineJoin='round'; g.lineWidth=12; g.strokeStyle='#1b1430'; g.strokeText(t,256,70); g.fillStyle='#fff'; g.fillText(t,256,70); }));
    B.face=B.tex(cvs(128,128,g=>{ g.fillStyle='#1b1430'; g.beginPath(); g.ellipse(42,50,9,14,0,0,7); g.ellipse(86,50,9,14,0,0,7); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(45,44,3.5,0,7); g.arc(89,44,3.5,0,7); g.fill();
      g.strokeStyle='#1b1430'; g.lineWidth=7; g.lineCap='round'; g.beginPath(); g.arc(64,72,26,0.25*Math.PI,0.75*Math.PI); g.stroke(); }));
    B.tile=B.tex(cvs(128,128,(g,w,h)=>{ g.fillStyle='#fff'; g.fillRect(0,0,w,h); for(let i=0;i<500;i++){ const v=225+Math.floor(Math.random()*30); g.fillStyle='rgb('+v+','+v+','+v+')'; g.fillRect(Math.random()*w,Math.random()*h,2,2); }
      g.fillStyle='#00000026'; g.fillRect(0,0,w,3); g.fillRect(0,0,3,h); g.fillStyle='#ffffff80'; g.fillRect(3,3,w-3,2); g.fillRect(3,3,2,h-3); }));
    B.grass=B.tex(cvs(64,64,(g,w,h)=>{ g.fillStyle='#fff'; g.fillRect(0,0,w,h); for(let i=0;i<260;i++){ const v=200+Math.floor(Math.random()*55); g.fillStyle='rgb('+v+','+v+','+v+')'; g.fillRect(Math.random()*w,Math.random()*h,2,3); } }),1);
    B.road=B.tex(cvs(64,64,(g,w,h)=>{ g.fillStyle='#fff'; g.fillRect(0,0,w,h); for(let i=0;i<300;i++){ const v=205+Math.floor(Math.random()*50); g.fillStyle='rgb('+v+','+v+','+v+')'; g.fillRect(Math.random()*w,Math.random()*h,1.5,1.5); } }),1);
    B.quad=(()=>{ const G=R3G(); G.quad([-.5,0,0],[.5,0,0],[.5,1,0],[-.5,1,0],[0,0,1],'#ffffff',[0,1,1,1,1,0,0,0]); return B.upload(G); })();
    B.quadC=(()=>{ const G=R3G(); G.quad([-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0],[0,0,1],'#ffffff',[0,1,1,1,1,0,0,0]); return B.upload(G); })();
    B.flat=(()=>{ const G=R3G(); G.flat(0,0,0,1,1,'#ffffff',[0,1,1,1,1,0,0,0]); return B.upload(G); })();
    B.shadow=B.tex(cvs(64,64,g=>{ const gr=g.createRadialGradient(32,32,2,32,32,31); gr.addColorStop(0,'rgba(0,0,0,.45)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); }));
    B.glow=B.tex(cvs(64,64,g=>{ const gr=g.createRadialGradient(32,32,2,32,32,31); gr.addColorStop(0,'rgba(255,255,255,.9)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,64,64); }));
    B.dispose=()=>{ try{ B.bufs.forEach(b=>gl.deleteBuffer(b)); B.texs.forEach(t=>gl.deleteTexture(t)); const ext=gl.getExtension('WEBGL_lose_context'); if(ext) ext.loseContext(); }catch(e){} };
    return B;
  }
  // Figur (Spieler, Mitarbeiter) – Klötzchen-Look mit Gesicht
  function agFigMake(B, o){
    const part=f=>{ const G=R3G(); f(G); return B.upload(G); };
    const shirt=o.shirt, pants=o.pants||'#2a3550', skin=o.skin||'#f6c89a', hair=o.hair||'#2a1a10';
    return { legs:[0,1].map(()=>part(G=>{ G.box(0,-0.38,0,0.15,0.38,0.17,pants); G.box(0,-0.4,0.02,0.16,0.07,0.21,'#1b1430'); })),
      arms:[0,1].map(()=>part(G=>{ G.box(0,-0.32,0,0.12,0.32,0.13,shirt); G.box(0,-0.38,0,0.11,0.08,0.11,skin); })),
      torso:part(G=>{ G.box(0,0.38,0,0.36,0.4,0.21,shirt); G.box(0,0.38,0,0.37,0.05,0.22,R3X.shade(shirt,0.75)); if(o.vest){ G.box(0,0.42,0.005,0.38,0.32,0.22,o.vest); G.box(0,0.56,0.115,0.32,0.035,0.005,'#ffffff'); } G.box(0,0.78,0,0.1,0.05,0.1,skin); }),
      head:part(G=>{ G.box(0,-0.15,0,0.32,0.31,0.29,skin); G.box(0,0.12,-0.02,0.35,0.09,0.33,hair); G.box(0,-0.1,-0.16,0.35,0.27,0.05,hair);
        if(o.cap){ G.box(0,0.14,0,0.36,0.09,0.36,o.cap); G.box(0,0.15,0.21,0.32,0.03,0.16,o.cap); } }),
      ph:Math.random()*6, ry:0, lx:null, lz:null };
  }
  function agFigDraw(B, F, x, z, dt, t, carry){
    const dx=F.lx===null?0:x-F.lx, dz=F.lz===null?0:z-F.lz; F.lx=x; F.lz=z; const sp=Math.hypot(dx,dz)/Math.max(dt,0.001), moving=sp>0.25;
    if(moving){ const want=Math.atan2(dx,dz); let d=want-F.ry; while(d>Math.PI) d-=2*Math.PI; while(d<-Math.PI) d+=2*Math.PI; F.ry+=d*Math.min(1,dt*12); }
    F.ph+=dt*(moving?11:2); const sw=moving?Math.sin(F.ph)*0.7:0, br=moving?Math.abs(Math.sin(F.ph))*0.04:Math.sin(F.ph)*0.008;
    const root=R3X.mul(R3X.T(x,br,z),R3X.Ry(F.ry)), M=R3X.mul;
    B.draw(F.torso,root); B.draw(F.legs[0],M(root,M(R3X.T(-0.09,0.4,0),R3X.Rx(sw)))); B.draw(F.legs[1],M(root,M(R3X.T(0.09,0.4,0),R3X.Rx(-sw))));
    const arm=carry?-1.25:sw; B.draw(F.arms[0],M(root,M(R3X.T(-0.25,0.76,0),R3X.Rx(carry?arm:-arm)))); B.draw(F.arms[1],M(root,M(R3X.T(0.25,0.76,0),R3X.Rx(arm))));
    const hm=M(root,R3X.T(0,0.96,0)); B.draw(F.head,hm); B.draw(B.quad,M(hm,M(R3X.T(0,-0.3,0.147),R3X.S(0.29))),{tex:B.face});
    B.gl.depthMask(false); B.draw(B.flat,M(R3X.T(x,0.012,z),R3X.S(0.85)),{tex:B.shadow,unlit:1}); B.gl.depthMask(true);
    return root;
  }
  function agView(root, opt){
    const V={ok:false};
    const cv=document.createElement('canvas'); cv.className='agCv'; root.appendChild(cv);
    const B=agGLBase(cv); if(!B){ cv.remove(); return V; } V.ok=true; const gl=B.gl, U=B.U;
    const cam={yaw:0.5, pitch:0.9, dist:11, tx:12, tz:10}; V.cam=cam; let P=null, Vm=null, PV=null, vw=1, vh=1;
    let stat=null, statF=null, statG=null, statR=null, sig='', sprites=[], tags=[], floats=[], signT=null, signName=null;
    const boxModel=(G,x,y,z,s,col)=>{ G.box(x,y,z,s,s*0.8,s,col||'#d2a468'); G.box(x,y+s*0.8,z,s*1.01,0.012,s*0.2,'#e9c48a'); G.box(x,y+s*0.3,z+s*0.505,s*0.5,s*0.22,0.004,'#fff6e0'); };
    // Außenwelt: Bäume, Laternen, geparkte Autos (fest)
    const tree=(G,x,z,s)=>{ s=s||1; G.box(x,0,z,0.35*s,1.1*s,0.35*s,'#7a4a24'); G.box(x,1.0*s,z,1.5*s,0.9*s,1.5*s,'#35b04a'); G.box(x,1.8*s,z,1.0*s,0.7*s,1.0*s,'#4cc95e'); G.box(x,2.4*s,z,0.5*s,0.4*s,0.5*s,'#6ee07e'); };
    const lamp=(G,x,z)=>{ G.box(x,0,z,0.14,2.6,0.14,'#3b3f4a'); G.box(x,2.55,z+0.3,0.12,0.1,0.7,'#3b3f4a'); G.box(x,2.45,z+0.6,0.3,0.1,0.3,'#fff3b0'); };
    const car=(G,x,z,c,ry)=>{ G.box(x,0.18,z,1.6,0.5,0.9,c,ry); G.box(x-0.1*Math.cos(ry||0),0.68,z,0.9,0.4,0.8,'#cfe9ff',ry); [[-0.5,-0.42],[0.5,-0.42],[-0.5,0.42],[0.5,0.42]].forEach(([a,b])=>{ const cs=Math.cos(ry||0), sn=Math.sin(ry||0); G.cyl(x+a*cs+b*sn,0.0,z-a*sn+b*cs,0.2,0.28,'#1b1430',8); }); };
    function buildStatic(W){
      const G=R3G(), GF=R3G(), GG=R3G(), GR=R3G(); sprites=[]; tags=[]; floats=[]; const st=agStoreX(W);
      // Gras & Straße (Textur wiederholt)
      GG.flat(AG_WX/2,-0.03,AG_WZ/2,90,90,'#5cc14f',[0,45,45,45,45,0,0,0]); GR.flat(AG_WX/2,-0.02,-4.2,60,6.5,'#5d6470',[0,3,30,3,30,0,0,0]);
      for(let k=0;k<16;k++) G.box(-6+k*3.2,-0.012,-4.2,1.5,0.01,0.14,'#f2f2f2'); G.box(AG_WX/2,-0.015,-0.85,60,0.02,0.3,'#c9ccd3'); G.box(AG_WX/2,-0.015,-7.55,60,0.02,0.3,'#c9ccd3');
      [[-3,3],[-4,9],[-3.5,15],[-4,21],[29.5,6],[30,12],[29.5,18],[30.5,23],[3,23.5],[9,24],[16,23.5],[22,24.5],[-9,-10],[3,-10.5],[14,-10],[25,-10.5],[34,-10]].forEach(([x,z],i)=>tree(G,x,z,0.85+(i%3)*0.15));
      for(let k=0;k<5;k++) lamp(G,-2+k*8,-1.3); car(G,-3,-2.6+0.1,'#ff4757',0); car(G,31,-5.6,'#2e86ff',0); car(G,28.5,1.5,'#ffb020',Math.PI/2);
      // Boden innen: gefliest, Zonen eingefärbt
      for(let z=0;z<AG_WZ;z++) for(let x=0;x<AG_WX;x++){ const inS=x>=st[0]&&x<=st[1]&&z>=AG_STZ[0]&&z<=AG_STZ[1], dock=x>=AG_DOCK.x0&&x<=AG_DOCK.x1&&z>=AG_DOCK.z0&&z<=AG_DOCK.z1, off=x>=19&&z<=4, mz=x<=5&&z>=12;
        const c=dock?'#aab3c0':inS?'#dfe8f7':off?'#e6d6bd':mz?'#d5f0dc':'#c9d0db'; GF.flat(x+0.5,0,z+0.5,1,1,c); }
      // Markierungen
      const line=(x0,z0,x1,z1,c)=>{ if(x0===x1) G.box(x0,0.002,(z0+z1)/2,0.1,0.012,Math.abs(z1-z0),c); else G.box((x0+x1)/2,0.002,z0,Math.abs(x1-x0),0.012,0.1,c); };
      line(st[0],AG_STZ[0],st[1]+1,AG_STZ[0],'#ffc400'); line(st[0],AG_STZ[1]+1,st[1]+1,AG_STZ[1]+1,'#ffc400'); line(st[0],AG_STZ[0],st[0],AG_STZ[1]+1,'#ffc400'); line(st[1]+1,AG_STZ[0],st[1]+1,AG_STZ[1]+1,'#ffc400');
      for(let x=AG_DOCK.x0;x<=AG_DOCK.x1;x++) for(let k=0;k<2;k++) G.box(x+0.25+k*0.5,0.002,AG_DOCK.z1+0.95,0.5,0.012,0.12,k?'#1b1430':'#ffc400');
      // Wände mit Sockel & farbiger Oberkante
      const WH=2.2, wc='#f4efe6', base='#7d8796', trim='#ff8a00';
      const wall=(x,z,h)=>{ G.box(x,0,z,1,h,1,wc); G.box(x,0,z,1.02,0.35,1.02,base); G.box(x,h-0.01,z,1.04,0.1,1.04,trim); };
      for(let x=0;x<AG_WX;x++){ if(!(x>=1&&x<=6)) wall(x+0.5,0.5,WH); else G.box(x+0.5,1.9,0.5,1,0.3,1,wc); wall(x+0.5,AG_WZ-0.5,(x>=20&&x<=24)?0.5:WH*0.45); }
      for(let z=1;z<AG_WZ-1;z++){ wall(0.5,z+0.5,WH*0.45); wall(AG_WX-0.5,z+0.5,WH); }
      for(let x=1;x<=6;x++){ G.box(x+0.5,1.62,0.3,1,0.28,0.2,'#5b6575'); G.box(x+0.5,1.66,0.41,0.96,0.05,0.01,'#ffc400'); }
      // Firmenschild mit Agent-Namen auf der Rückwand
      G.box(13,WH,0.5,6.4,1.5,0.35,'#1b1430'); G.box(10.2,0,0.85,0.18,WH,0.18,'#1b1430'); G.box(15.8,0,0.85,0.18,WH,0.18,'#1b1430');
      if(signName!==(W.nm||'')){ signName=W.nm||''; signT=B.signTex(signName); }
      // Büro: Schreibtisch, Bildschirm, Laptop, Stuhl, Pflanze
      G.box(22.5,0.72,2.5,3.8,0.1,1.0,'#9b7650'); [[20.8,2.1],[24.2,2.1],[20.8,2.9],[24.2,2.9]].forEach(([x,z])=>G.box(x,0,z,0.1,0.72,0.1,'#5b4330'));
      G.box(21.5,0.82,2.2,1.1,0.66,0.07,'#1b1430'); G.box(21.5,0.86,2.24,1.0,0.56,0.01,'#2b6cff'); G.box(21.5,0.82,2.3,0.12,0.12,0.12,'#1b1430'); G.box(21.5,0.82,2.55,0.6,0.02,0.2,'#30343d'); G.box(20.95,0,2.3,0.32,0.55,0.55,'#2d2f3a'); G.box(20.95,0.4,2.58,0.2,0.04,0.01,'#2bd36b');
      G.box(23.5,0.82,2.6,0.75,0.03,0.48,'#c9ccd1'); G.box(23.5,0.85,2.36,0.75,0.45,0.03,'#c9ccd1'); G.box(23.5,0.88,2.38,0.66,0.38,0.01,'#ff8a00');
      G.box(22.5,0,3.6,0.55,0.45,0.55,'#ff4757'); G.box(22.5,0.45,3.88,0.55,0.55,0.1,'#ff4757'); G.cyl(22.5,0,3.6,0.05,0.3,'#333',6);
      G.box(25.0,0,1.6,0.45,0.45,0.45,'#c56a2c'); G.box(25.0,0.45,1.6,0.6,0.5,0.6,'#3cc35a'); G.box(25.0,0.95,1.6,0.35,0.3,0.35,'#5ed873');
      // QC-Tisch mit grauer Matte, Lineal & Lampe
      G.box(23,0.78,9.5,1.9,0.09,1.1,'#e9edf2'); [[22.15,9.05],[23.85,9.05],[22.15,9.95],[23.85,9.95]].forEach(([x,z])=>G.box(x,0,z,0.08,0.78,0.08,'#7d8796'));
      G.flat(23,0.875,9.5,1.6,0.9,'#b9bcc0'); G.box(22.25,0.875,9.5,0.09,0.01,0.9,'#1b1430'); G.box(23,0.875,9.98,1.6,0.01,0.09,'#1b1430');
      G.cyl(23.7,0.87,9.15,0.035,0.95,'#30343d',6); G.box(23.55,1.76,9.3,0.32,0.2,0.24,'#1b1430'); G.cyl(23.55,1.72,9.42,0.07,0.06,'#ffffff',8);
      // Pack-Tisch
      G.box(23,0.78,13.5,1.9,0.09,1.1,'#c49763'); [[22.15,13.05],[23.85,13.05],[22.15,13.95],[23.85,13.95]].forEach(([x,z])=>G.box(x,0,z,0.08,0.78,0.08,'#6b4a2a'));
      boxModel(G,23.6,0.87,13.3,0.35); boxModel(G,23.6,1.15,13.3,0.3); G.cyl(22.5,0.87,13.3,0.1,0.1,'#ffc400',10); G.box(22.6,0.87,13.75,0.42,0.18,0.3,'#f2f2f2');
      for(let k=0;k<3;k++) boxModel(G,24.3,k*0.32,13.0,0.36);
      // DHL-Abgabe (gelber Container)
      G.box(23.9,0,18.5,1.5,1.35,0.95,'#ffcc00'); G.box(23.9,0.95,18.98,1.5,0.18,0.01,'#d40511'); G.box(23.9,1.35,18.5,1.6,0.08,1.05,'#d40511'); G.box(23.9,0.55,18.98,0.7,0.12,0.02,'#1b1430');
      sprites.push({tex:B.textTex('DHL','#ffcc00','#d40511'),x:23.9,y:1.45,z:18.5,s:0.95});
      // Geld-Sammler (Plattform)
      G.cyl(5.5,0,18.5,0.62,0.1,'#1b1430',16); G.cyl(5.5,0.1,18.5,0.55,0.06,'#2bd36b',16); G.cyl(5.5,0.16,18.5,0.42,0.02,'#ffd60a',16);
      // Geldmaschinen
      W.machines.forEach(m=>{ const s=AG_MSLOTS[m.s]; if(!s) return; const T=AG_MT[m.t]||AG_MT[0]; G.box(s[0],0,s[1],0.96,0.12,0.96,'#1b1430'); G.box(s[0],0.12,s[1],0.88,0.78,0.88,'#3a4152'); G.box(s[0],0.5,s[1],0.9,0.08,0.9,T.c);
        G.box(s[0],0.25,s[1]+0.45,0.62,0.36,0.01,'#11151f'); G.box(s[0],0.33,s[1]+0.455,0.4,0.08,0.005,T.c); G.box(s[0]+0.58,0.1,s[1],0.32,0.07,0.28,'#9aa3ad');
        tags.push({x:s[0],y:1.75,z:s[1],h:'<b>'+T.n+'</b><small>'+T.rate+' AC/s</small>',c:'mach'}); floats.push({k:AG_MTIC[m.t]||'coin',x:s[0],y:1.45,z:s[1],s:0.42,spin:1}); });
      // Wareneingang & Regale
      sprites.push({tex:B.textTex('WARENEINGANG','#ffc400'),x:3.5,y:1.95,z:0.75,s:1.6,fixed:1});
      W.shelves.forEach(s=>{ const x=s.x+0.5, z=s.z+0.5; [[-0.43,-0.43],[0.43,-0.43],[-0.43,0.43],[0.43,0.43]].forEach(([a,b])=>G.box(x+a,0,z+b,0.08,1.8,0.08,'#2e6fd8'));
        G.box(x,1.78,z,0.95,0.05,0.95,'#2e6fd8');
        for(let k=0;k<3;k++){ G.box(x,0.05+k*0.58,z,0.94,0.05,0.94,'#ff8a00'); const b=s.b[k]; if(b){ const P=AG_PK[b.p]; boxModel(G,x,0.1+k*0.58,z,0.5); sprites.push({ch:P?P.i:'📦',x,y:0.12+k*0.58+0.4,z,s:0.32}); if(b.n<AG_BOX) tags.push({x,y:0.3+k*0.58,z,h:'<small>'+b.n+'</small>',c:'cnt'}); } } });
      W.signs.forEach(g=>{ const x=g.x+0.5, z=g.z+0.5; G.cyl(x,0,z,0.2,0.05,'#1b1430',8); G.cyl(x,0,z,0.04,1.6,'#7d8796',6); sprites.push({tex:B.textTex((g.p&&AG_PK[g.p]?AG_PK[g.p].i+' ':'')+g.t,'#ffc400'),x,y:1.5,z,s:1.1}); });
      W.dock.forEach((b,i)=>{ const x=AG_DOCK.x0+0.5+(i%5)*1.0, z=AG_DOCK.z0+0.5+Math.floor(i/5)*1.0; boxModel(G,x,0,z,0.6); sprites.push({ch:(AG_PK[b.p]||{}).i||'📦',x,y:0.55,z,s:0.36}); });
      // Abgelegte Sachen auf dem Boden
      (W.floor||[]).forEach(f=>{ const h=f.h||{}; if(h.k==='parcel'){ G.box(f.x,0,f.z,0.45,0.32,0.36,'#c8a06a'); G.box(f.x,0.32,f.z,0.46,0.012,0.1,'#e8d0a0'); G.box(f.x+0.05,0.12,f.z+0.181,0.22,0.14,0.005,'#ffcc00'); }
        else if(h.k==='box'){ boxModel(G,f.x,0,f.z,0.5); sprites.push({ch:(AG_PK[h.p]||{}).i||'📦',x:f.x,y:0.48,z:f.z,s:0.32}); }
        else { G.cyl(f.x,0,f.z,0.24,0.28,'#2e86ff',10,0.28); sprites.push({ch:'🧺',x:f.x,y:0.3,z:f.z,s:0.32}); } });
      // Kauf-Knöpfe (Tycoon-Pads)
      agPadsVisible(W).forEach(p=>{ const ok=W.ac>=p.cost && agLvl(W).l>=p.lvl; G.box(p.x,0,p.z,1.0,0.06,1.0,'#1b1430'); G.box(p.x,0.06,p.z,0.86,0.05,0.86,ok?'#2bd36b':'#ff4757'); G.box(p.x,0.11,p.z,0.62,0.012,0.62,ok?'#7dffa8':'#ff9aa4');
        floats.push({k:AG_PADIC[p.id]||'star',x:p.x,y:0.75,z:p.z,s:0.5,pad:ok}); tags.push({x:p.x,y:1.35,z:p.z,h:'<b>'+musEsc(p.n)+'</b><small>'+(agLvl(W).l<p.lvl?'🔒 Lv '+p.lvl:fmtAC(p.cost))+'</small>',c:'pad'+(ok?' ok':'')}); });
      // Stationen: schwebende Icons + Schilder
      [['pc','Einkauf'],['laptop','Shop'],['qc','QC'],['pack','Packen'],['dhl','DHL'],['coll','Sammler']].forEach(([k,t])=>{ const S=AG_ST[k]; floats.push({k:AG_STIC[k],x:S.x,y:k==='dhl'?2.25:k==='coll'?1.0:1.85,z:S.z,s:0.5}); tags.push({x:S.x,y:k==='dhl'?2.75:k==='coll'?1.55:2.35,z:S.z,h:'<span>'+t+'</span>',c:'st'}); });
      stat=B.upload(G, stat); statF=B.upload(GF, statF); statG=B.upload(GG, statG); statR=B.upload(GR, statR);
    }
    const sigOf=W=>[W.nm||'', W.shelves.map(s=>s.x+','+s.z+':'+s.b.map(b=>b?b.p+b.n:'-').join('/')).join(';'), W.signs.map(g=>g.x+','+g.z+g.t).join(';'), W.dock.map(b=>b.p).join(','), (W.floor||[]).map(f=>f.id).join(','), W.machines.map(m=>m.s+':'+m.t).join(','), Object.keys(W.up).join(','), agLvl(W).l, agPadsVisible(W).map(p=>p.id+(W.ac>=p.cost?1:0)).join(',')].join('|');
    // Overlay (Namensschilder etc.)
    const ov=document.createElement('div'); ov.className='agOv'; root.appendChild(ov); const tagEls=[]; const dyn=new Map();
    const proj=(x,y,z)=>{ if(!PV) return null; const m=PV, cx=m[0]*x+m[4]*y+m[8]*z+m[12], cy=m[1]*x+m[5]*y+m[9]*z+m[13], cw=m[3]*x+m[7]*y+m[11]*z+m[15]; if(cw<=0.05) return null; return [(cx/cw*0.5+0.5)*vw, (1-(cy/cw*0.5+0.5))*vh]; };
    V.proj=proj; V.size=()=>[vw,vh];
    const unproj=(sx,sy)=>{ const iv=R3X.inv(PV); if(!iv) return null; const nx=sx/vw*2-1, ny=1-sy/vh*2; const un=z=>{ const m=iv, x=m[0]*nx+m[4]*ny+m[8]*z+m[12], y=m[1]*nx+m[5]*ny+m[9]*z+m[13], zz=m[2]*nx+m[6]*ny+m[10]*z+m[14], w=m[3]*nx+m[7]*ny+m[11]*z+m[15]; return [x/w,y/w,zz/w]; };
      const a=un(-1), b=un(1), d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]]; if(Math.abs(d[1])<1e-6) return null; const t=-a[1]/d[1]; if(t<0) return null; return [a[0]+d[0]*t, a[2]+d[2]*t]; };
    V.unproj=unproj;
    function resize(){ const dpr=Math.min(1.5, window.devicePixelRatio||1), r=root.getBoundingClientRect(); vw=Math.max(50,r.width); vh=Math.max(50,r.height); cv.width=Math.round(vw*dpr); cv.height=Math.round(vh*dpr); cv.style.width=vw+'px'; cv.style.height=vh+'px'; gl.viewport(0,0,cv.width,cv.height); }
    V.cv=cv; V.B=B;
    const figs=new Map(); V.figFor=(key,o)=>{ let f=figs.get(key); if(!f){ f=agFigMake(B,o); figs.set(key,f); } return f; };
    const truckM=(()=>{ const G=R3G(); G.box(0,0.3,-0.2,1.8,1.6,3.2,'#ffffff'); G.box(0,0.3,-0.2,1.82,0.25,3.22,'#ff4757'); G.box(0,0.3,2.0,1.8,1.15,1.1,'#ff4757'); G.box(0,0.95,2.56,1.6,0.48,0.02,'#bfe6ff'); G.box(0,0.15,2.6,1.7,0.2,0.1,'#1b1430');
      [[-0.85,-1.1],[0.85,-1.1],[-0.85,2.0],[0.85,2.0]].forEach(([a,b])=>G.box(a,0,b,0.2,0.62,0.62,'#1b1430')); G.box(0,1.3,-1.81,1.5,0.55,0.01,'#ff4757'); return B.upload(G); })();
    const boxM=(()=>{ const G=R3G(); boxModel(G,0,0,0,0.5); return B.upload(G); })();
    const parcelM=(()=>{ const G=R3G(); G.box(0,0,0,0.45,0.32,0.36,'#c8a06a'); G.box(0,0.32,0,0.46,0.012,0.1,'#e8d0a0'); G.box(0.05,0.12,0.181,0.22,0.14,0.005,'#ffffff'); G.box(0.05,0.12,0.183,0.2,0.03,0.005,'#ffcc00'); return B.upload(G); })();
    const coinM=(()=>{ const G=R3G(); G.cyl(0,0,0,0.13,0.035,'#ffd60a',14); G.cyl(0,0.035,0,0.09,0.005,'#ffe98a',14); return B.upload(G); })();
    const gearM=(()=>{ const G=R3G(); G.cyl(0,-0.03,0,0.2,0.06,'#c9ccd1',8); for(let k=0;k<8;k++){ const a=k/8*Math.PI*2; G.box(Math.cos(a)*0.22,-0.03,Math.sin(a)*0.22,0.08,0.06,0.08,'#c9ccd1',-a); } return B.upload(G); })();
    const glowM=(()=>{ const G=R3G(); G.box(0,0,0,0.7,0.26,0.7,'#ffffff'); return B.upload(G); })();
    const arrowM=(()=>{ const G=R3G(); G.box(0,0.55,0,0.22,0.6,0.22,'#ff3b30'); G.cyl(0,0.0,0,0.0,0.55,'#ff3b30',4,0.42); return B.upload(G); })();
    V.frame=(W, t, dt, ents)=>{ const r=root.getBoundingClientRect(); if(Math.abs(r.width-vw)>1||Math.abs(r.height-vh)>1) resize();
      const s=sigOf(W); if(s!==sig || !stat){ sig=s; buildStatic(W); tagEls.forEach(e=>e.remove()); tagEls.length=0; tags.forEach(tg=>{ const d=document.createElement('div'); d.className='agTag '+tg.c; d.innerHTML=tg.h; ov.appendChild(d); tagEls.push(d); }); }
      const me=ents.me; cam.tx+=(me.x-cam.tx)*Math.min(1,dt*6); cam.tz+=(me.z-cam.tz)*Math.min(1,dt*6);
      const tgt=[cam.tx,0.5,cam.tz], eye=[tgt[0]+cam.dist*Math.sin(cam.yaw)*Math.cos(cam.pitch), tgt[1]+cam.dist*Math.sin(cam.pitch), tgt[2]+cam.dist*Math.cos(cam.yaw)*Math.cos(cam.pitch)];
      P=R3X.persp(0.9, vw/vh, 0.1, 160); Vm=R3X.look(eye,tgt); PV=R3X.mul(P,Vm);
      gl.clearColor(0.55,0.82,1,1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      gl.uniformMatrix4fv(U.P,false,P); gl.uniformMatrix4fv(U.V,false,Vm); gl.uniform3fv(U.eye,eye); gl.uniform3fv(U.L,[-0.45,1,0.35]); gl.uniform3fv(U.Lc,[0.5,0.47,0.42]);
      gl.uniform3fv(U.Amb,[0.72,0.72,0.74]); gl.uniform3fv(U.sky,[1.0,1.02,1.08]); gl.uniform3fv(U.gnd,[0.78,0.74,0.7]); gl.uniform3fv(U.fogC,[0.55,0.82,1]); gl.uniform1f(U.fogN,32+cam.dist); gl.uniform1f(U.fogF,80+cam.dist);
      const I=R3X.T(0,0,0); B.draw(statG,I,{tex:B.grass}); B.draw(statR,I,{tex:B.road}); B.draw(statF,I,{tex:B.tile}); B.draw(stat,I);
      if(signT) B.draw(B.quad,R3X.mul(R3X.T(13,WH_SIGN,0.69),new Float32Array([6,0,0,0, 0,1.3,0,0, 0,0,1,0, 0,0,0,1])),{tex:signT});
      // Maschinen-Animation + Münzen
      W.machines.forEach((m,i)=>{ const s2=AG_MSLOTS[m.s]; if(!s2) return; const T=AG_MT[m.t]||AG_MT[0]; B.draw(gearM,R3X.mul(R3X.T(s2[0],1.0,s2[1]),R3X.Ry(t/300*(1+m.t*0.5)+i)));
        B.draw(glowM,R3X.T(s2[0],0.9,s2[1]),{tint:R3X.col(T.c),emis:0.35+Math.sin(t/260+i)*0.2});
        const ph=((t/1000*(0.6+m.t*0.3))+i*0.37)%1; B.draw(coinM,R3X.mul(R3X.T(s2[0]+0.6+ph*0.6,0.2+Math.sin(ph*Math.PI)*0.25,s2[1]),R3X.Rx(ph*6))); });
      const pile=Math.min(16, Math.ceil((W.coll||0)/40)); for(let k=0;k<pile;k++){ const a=k*2.4; B.draw(coinM,R3X.T(5.5+Math.cos(a)*0.2*(k%3),0.18+k*0.04,18.5+Math.sin(a)*0.2*(k%3))); }
      (ents.trucks||[]).forEach(tr=>{ B.draw(truckM,R3X.mul(R3X.T(tr.x,0,tr.z),R3X.Ry(tr.ry||0))); });
      // Figuren
      (ents.figs||[]).forEach(e=>{ const F=V.figFor(e.key,e.look); const carry=!!e.h; const rt=agFigDraw(B,F,e.x,e.z,dt,t,carry);
        if(e.h){ const hm=R3X.mul(rt,R3X.T(0,0.66,0.34)); if(e.h.k==='box'){ B.draw(boxM,hm); gl.depthMask(false); B.draw(B.quad,R3X.mul(R3X.T(e.x,1.1,e.z),R3X.mul(R3X.Ry(cam.yaw),R3X.S(0.3))),{tex:B.emoji((AG_PK[e.h.p]||{}).i||'📦'),unlit:1}); gl.depthMask(true); }
          else if(e.h.k==='parcel') B.draw(parcelM,hm); else { gl.depthMask(false); B.draw(B.quad,R3X.mul(R3X.T(e.x,1.0,e.z),R3X.mul(R3X.Ry(cam.yaw),R3X.S(0.36))),{tex:B.emoji('🧺'),unlit:1}); gl.depthMask(true); } } });
      // Tutorial-Pfeil
      if(ents.arrow){ const a=ents.arrow, by=Math.abs(Math.sin(t/260))*0.35; B.draw(arrowM,R3X.mul(R3X.T(a.x,(a.y||1.6)+by,a.z),R3X.Ry(t/500)),{emis:0.35});
        gl.depthMask(false); B.draw(B.flat,R3X.mul(R3X.T(a.x,0.02,a.z),R3X.S(1.2+Math.sin(t/200)*0.15)),{tex:B.glow,unlit:1,tint:[1,0.35,0.3],alpha:0.8}); gl.depthMask(true); }
      // Schwebende Icons (Icon-Pack), Sprites
      gl.depthMask(false);
      floats.forEach((f,i)=>{ const tx=B.icon(f.k); if(!tx) return; const y=f.y+Math.sin(t/420+i)*0.08; const ry=f.spin?t/700+i:cam.yaw; B.draw(B.quadC,R3X.mul(R3X.mul(R3X.T(f.x,y,f.z),R3X.Ry(ry)),R3X.S(f.s)),{tex:tx,unlit:1});
        if(f.pad) B.draw(B.flat,R3X.mul(R3X.T(f.x,0.13,f.z),R3X.S(0.9+Math.sin(t/250+i)*0.08)),{tex:B.glow,unlit:1,tint:[0.6,1,0.7],alpha:0.7}); });
      sprites.forEach(sp=>{ const M=R3X.mul(R3X.mul(R3X.T(sp.x,sp.y,sp.z),R3X.Ry(sp.fixed?0:cam.yaw)),R3X.S(sp.s)); B.draw(B.quad,M,{tex:sp.tex||B.emoji(sp.ch),unlit:1}); }); gl.depthMask(true);
      // HTML-Schilder positionieren
      tags.forEach((tg,i)=>{ const d=tagEls[i]; if(!d) return; const p=proj(tg.x,tg.y,tg.z); if(!p||p[0]<-80||p[0]>vw+80||p[1]<-40||p[1]>vh+40){ d.style.display='none'; return; } d.style.display=''; d.style.transform='translate('+p[0].toFixed(1)+'px,'+p[1].toFixed(1)+'px)'; });
      const seen=new Set(); (ents.labels||[]).forEach(l=>{ seen.add(l.key); let d=dyn.get(l.key); if(!d){ d=document.createElement('div'); d.className='agTag '+(l.c||'name'); ov.appendChild(d); dyn.set(l.key,d); } if(d._h!==l.h){ d._h=l.h; d.innerHTML=l.h; } const p=proj(l.x,l.y,l.z); if(!p){ d.style.display='none'; return; } d.style.display=''; d.style.transform='translate('+p[0].toFixed(1)+'px,'+p[1].toFixed(1)+'px)'; });
      dyn.forEach((d,k)=>{ if(!seen.has(k)){ d.remove(); dyn.delete(k); } });
    };
    V.resize=resize; V.dispose=()=>{ B.dispose(); cv.remove(); ov.remove(); };
    resize(); return V;
  }
  const WH_SIGN=2.27;
  const fmtAC=v=>(v>=1e6?(Math.round(v/1e5)/10)+' Mio':v>=1e4?Math.round(v/1000)+'k':Math.round(v).toLocaleString('de-DE'))+' AC';
  function agPadsVisible(W){ const l=agLvl(W).l; return AG_PADS.filter(p=>!W.up[p.id] && (!p.req || W.up[p.req]) && l>=p.lvl-1); }
  // ---------- Spiel-Steuerung & Oberfläche ----------
  const AGR={open:false, mode:'solo', W:null, uid:'me', me:{x:18.5,z:6.5}, view:null, raf:0, last:0, panel:null, build:null, keys:{}, joy:{id:null,x:0,y:0}, others:{}, wkLerp:{}, lastArr:0, saveT:0, introShown:false, ready:false};
  const AG_COLS=['#2bd36b','#ff4fd8','#2e86ff','#ffb020'];
  const agI=(k,c)=>'<img class="agIco'+(c?' '+c:'')+'" src="'+(AG_ICO[k]||'')+'" alt="">';
  const agMyName=()=>{ try{ return CL.username||((loadAccountsList().find(a=>a.id===currentAccountId)||{}).name)||'Du'; }catch(e){ return 'Du'; } };
  const agMyUid=()=>{ try{ const e=clCur(); return (e && e.user && mpReady()) ? e.user.uid : 'me'; }catch(e){ return 'me'; } };
  function agW(){ if(AGR.mode==='team') return AGR.W; const s=agSlot(); return s&&s.kind==='solo'?s.w:null; }
  const agName=()=>{ const W=agW(), s=agSlot(); return (W&&W.nm)||(s&&s.name)||'Agent'; };
  const agCanSim=()=>AGR.mode==='solo' || (AGR.mode==='team' && AGN.lead);
  function agSnd(k){ try{ if(k==='coin') sfxCoin(); else if(k==='win') sfxWin(); else if(k==='err') sfxError(); else sfxTap(); }catch(e){} }
  function agDo(a){
    const W=agW(); if(!W) return {ok:false};
    if(AGR.mode==='team' && !AGN.lead){ agNetSend(a); return {ok:true, pending:true}; }
    const r=agApply(W, AGR.uid, a, agMyName());
    if(r.msg) showToast(r.msg); agSnd(r.ok?(r.snd||'tap'):'err'); if(r.coins) agCoinPop(r.coins);
    if(r.ok) agUnstick(); AGR.dirty=true; agHud(); agUiRefresh(); try{ agTutCheck(); }catch(e){} return r;
  }
  function agUiRefresh(){ if(AGR.panel==='os') agOsRender(); else if(AGR.panel && AGR.panel!=='qc' && AGR.panel!=='pack' && AGR.panel!=='sign') agPanelRender(); }
  // ---------- App öffnen / schließen ----------
  function agOpen(){
    try{ ag=agFix(ag); }catch(e){ ag=agDefault(); }
    ag.plays=(ag.plays||0)+1;
    const root=el('agRoot'); root.innerHTML=''; AGR.open=true; AGR.ready=false; AGR.uid=agMyUid(); AGR.panel=null; AGR.build=null;
    AGR.view=agView(root);
    root.insertAdjacentHTML('beforeend','<div class="agHud" id="agHud"></div><div class="agOrder hidden" id="agOrder"></div>'+
      '<div class="agSide"><button id="agBOrders">'+agI('scroll')+'<i id="agBOrdersN"></i></button><button id="agBBuild">'+agI('hammer')+'</button><button id="agBCam">'+agI('magnify')+'</button><button id="agBHelp">'+agI('question')+'</button></div>'+
      '<div class="agJoy" id="agJoy"><i></i></div><button class="agDrop hidden" id="agDrop">'+agI('box')+'<b>Ablegen</b></button><button class="agAct hidden" id="agAct"><span class="agActI"></span><b id="agActL"></b></button>'+
      '<div class="agTut hidden" id="agTut"></div><div class="agTutArr hidden" id="agTutArr"></div>'+
      '<div class="agPanel hidden" id="agPanel"></div><div class="agOs hidden" id="agOs"></div><div class="agBuildBar hidden" id="agBuildBar"></div><div class="agInvite hidden" id="agInvite"></div><div class="agCover hidden" id="agCover"></div>'+
      (AGR.view.ok?'':'<div class="agNoGl">😕 Dein Gerät unterstützt kein WebGL – Own Agent braucht 3D.</div>'));
    agBindInput();
    AGR.last=0; cancelAnimationFrame(AGR.raf); AGR.raf=requestAnimationFrame(agLoop);
    const go=()=>{ if(!AGR.open) return; if(!ag.slots.length) agCreateScreen(true); else agEnterSlot(ag.cur); agInvitesListen(); };
    if(!AGR.introShown){ AGR.introShown=true; agIntro(go); } else go();
  }
  function agLeave(){ if(!AGR.open) return; AGR.open=false; cancelAnimationFrame(AGR.raf); try{ agIntroStop(); }catch(e){} try{ agTeamLeave(true); }catch(e){} try{ agInvitesStop(); }catch(e){}
    if(AGR.view && AGR.view.dispose) AGR.view.dispose(); AGR.view=null; window.removeEventListener('keydown',agKD); window.removeEventListener('keyup',agKU); try{ saveCurrentAccount(); }catch(e){} }
  // Einen Agent betreten (solo: lokal, team: Cloud)
  function agEnterSlot(i){
    const s=ag.slots[i]; if(!s){ agCreateScreen(!ag.slots.length); return; } const mk=el('agMake'); if(mk) mk.remove(); ag.cur=i; AGR.me={x:18.5,z:6.5}; AGR.others={}; AGR.wkLerp={}; agPanelClose(); agOsClose();
    if(s.kind==='solo'){ AGR.mode='solo'; AGR.W=null; AGR.uid=agMyUid(); const W=s.w; agCatchUp(W); if(AGR.uid!=='me' && W.hands.me){ W.hands[AGR.uid]=W.hands.me; delete W.hands.me; }
      if(!W.nm && s.name) W.nm=s.name; AGR.ready=true; agCover(''); agHud();
      if(!s.name){ agNameScreen(i); return; }
      if(!ag.tutDone) setTimeout(()=>agTutStart(),300); }
    else { AGR.mode='team'; AGR.W=null; AGR.ready=false; agCover('<div class="agSpin"></div><b>Verbinde mit „'+musEsc(s.name)+'“ …</b><small>Team-Agent · Realtime Database</small>'); agTeamEnter(s); }
  }
  function agSwitch(i){ if(i===ag.cur && AGR.ready) return; try{ agTeamLeave(true); }catch(e){} agTutStop(true); try{ saveCurrentAccount(); }catch(e){} agEnterSlot(i); showToast('🔁 Agent gewechselt: '+(ag.slots[i]||{}).name); agSnd('win'); }
  function agCover(html){ const c=el('agCover'); if(!c) return; if(!html){ c.classList.add('hidden'); c.innerHTML=''; return; } c.classList.remove('hidden'); c.innerHTML='<div class="agCoverC">'+html+'</div>'; }
  // Nicht in Maschinen/Regalen stecken bleiben: auf nächste freie Kachel schieben
  function agUnstick(){ const W=agW(); if(!W) return; const B=agBlocked(W), me=AGR.me; const r=0.28; let bad=false; for(const [a,b] of [[0,0],[-r,-r],[r,-r],[-r,r],[r,r]]) if(!agFree(B,Math.floor(me.x+a),Math.floor(me.z+b))) bad=true;
    if(!bad) return; const nf=agNearestFree(B,me.x,me.z)||(agFree(B,Math.floor(me.x),Math.floor(me.z))?[Math.floor(me.x)+0.5,Math.floor(me.z)+0.5]:null); if(nf){ me.x=nf[0]; me.z=nf[1]; me.path=null; } }
  // ---------- Eingabe ----------
  function agKD(e){ if(!AGR.open||currentApp!=='agent') return; if(e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k=e.key.length===1?e.key.toLowerCase():e.key; if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)){ AGR.keys[k]=true; e.preventDefault(); } if(k==='e'||k===' '){ e.preventDefault(); const b=el('agAct'); if(b && !b.classList.contains('hidden')) b.click(); } if(k==='q'){ const b=el('agDrop'); if(b && !b.classList.contains('hidden')) b.click(); } }
  function agKU(e){ const k=e.key.length===1?e.key.toLowerCase():e.key; AGR.keys[k]=false; }
  function agBindInput(){
    window.addEventListener('keydown',agKD); window.addEventListener('keyup',agKU);
    const joy=el('agJoy'), knob=joy.querySelector('i'), J=AGR.joy;
    const jm=e=>{ if(e.pointerId!==J.id) return; const r=joy.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2, R0=r.width/2-10; let dx=e.clientX-cx, dy=e.clientY-cy; const d=Math.hypot(dx,dy); if(d>R0){ dx=dx/d*R0; dy=dy/d*R0; } J.x=dx/R0; J.y=dy/R0; knob.style.transform='translate('+dx+'px,'+dy+'px)'; };
    joy.addEventListener('pointerdown',e=>{ e.preventDefault(); J.id=e.pointerId; joy.setPointerCapture(e.pointerId); jm(e); }); joy.addEventListener('pointermove',jm);
    const je=e=>{ if(e.pointerId!==J.id) return; J.id=null; J.x=J.y=0; knob.style.transform=''; }; joy.addEventListener('pointerup',je); joy.addEventListener('pointercancel',je);
    el('agAct').onclick=()=>{ const a=AGR.action; if(a && a.fn) a.fn(); };
    el('agDrop').onclick=()=>{ const W=agW(); if(!W||!W.hands[AGR.uid]) return; agDo({t:'put', x:AGR.me.x, z:AGR.me.z}); };
    el('agBOrders').onclick=()=>agPanelOpen('orders'); el('agBBuild').onclick=()=>agBuildToggle(); el('agBHelp').onclick=()=>agPanelOpen('help');
    el('agBCam').onclick=()=>{ const c=AGR.view&&AGR.view.cam; if(!c) return; if(c.dist<14){ c.dist=20; c.pitch=1.15; } else { c.dist=9; c.pitch=0.85; } agSnd('tap'); };
    const V=AGR.view; if(!V || !V.ok) return; const cv=V.cv, ptr=new Map(); let drag=null, pinch=0;
    cv.addEventListener('pointerdown',e=>{ e.preventDefault(); cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId,{x:e.clientX,y:e.clientY}); if(ptr.size===1) drag={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:Date.now(),m:false}; else { drag=null; const p=[...ptr.values()]; pinch=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y); } });
    cv.addEventListener('pointermove',e=>{ if(!ptr.has(e.pointerId)) return; ptr.set(e.pointerId,{x:e.clientX,y:e.clientY}); const c=V.cam;
      if(ptr.size>=2){ const p=[...ptr.values()], d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y); if(pinch) c.dist=Math.max(4,Math.min(28,c.dist*pinch/d)); pinch=d; return; }
      if(!drag) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y; drag.x=e.clientX; drag.y=e.clientY; if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>7) drag.m=true; if(drag.m){ c.yaw-=dx*0.009; c.pitch=Math.max(0.35,Math.min(1.45,c.pitch+dy*0.006)); } });
    const pe=e=>{ if(!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId); if(ptr.size<2) pinch=0; if(drag && !drag.m && Date.now()-drag.t<450 && ptr.size===0) agTap(e.clientX,e.clientY); if(!ptr.size) drag=null; };
    cv.addEventListener('pointerup',pe); cv.addEventListener('pointercancel',pe);
    cv.addEventListener('wheel',e=>{ e.preventDefault(); V.cam.dist=Math.max(4,Math.min(28,V.cam.dist*(e.deltaY>0?1.1:0.9))); },{passive:false});
  }
  function agTap(px,py){ const V=AGR.view, W=agW(); if(!W||!AGR.ready) return; const r=V.cv.getBoundingClientRect(), hit=V.unproj(px-r.left,py-r.top); if(!hit) return;
    const gx=Math.floor(hit[0]), gz=Math.floor(hit[1]);
    if(AGR.build){ agBuildAt(gx,gz); return; }
    const B=agBlocked(W); const from=[Math.floor(AGR.me.x),Math.floor(AGR.me.z)]; const p=agPath(B, from, [gx,gz], !agFree(B,gx,gz)); if(p){ AGR.me.path=p.map(c=>[c[0]+0.5,c[1]+0.5]); agSnd('tap'); } }
  // ---------- Hauptschleife ----------
  function agLoop(t){
    if(!AGR.open) return; AGR.raf=requestAnimationFrame(agLoop);
    const dt=Math.min(0.1, AGR.last?(t-AGR.last)/1000:0); AGR.last=t; const now=Date.now(), W=agW();
    const dtS=Math.min(0.5, AGR.lastS?(now-AGR.lastS)/1000:0); AGR.lastS=now;
    if(!W || !AGR.ready){ if(AGR.view && AGR.view.ok && !AGR.introOn){ const E=agWorldDefault(''); AGR.view.frame(E, t, dt, {me:{x:13,z:8}, figs:[], labels:[], trucks:[]}); AGR.view.cam.yaw+=dt*0.08; } agNetTick(now); return; }
    if(agCanSim()) agSim(W, dtS, now, {onPay:(pay,tr)=>{ showToast('✅ @'+tr.cust+' hat das Paket – +'+fmtAC(pay)+' · '+'⭐'.repeat(tr.stars||4)); agSnd('coin'); }, onArrive:()=>{ AGR.lastArr=now; showToast('🚛 Lieferung ist da – Wareneingang!'); }});
    else if(W.coll!==undefined && W.machines.length) W.coll=Math.min(agCollCap(W),(W.coll||0)+agMachRate(W)*dtS);
    // Laufen
    const me=AGR.me; let jx=AGR.joy.x, jy=AGR.joy.y; const K=AGR.keys; if(K.a||K.ArrowLeft) jx-=1; if(K.d||K.ArrowRight) jx+=1; if(K.w||K.ArrowUp) jy-=1; if(K.s||K.ArrowDown) jy+=1;
    const m=Math.hypot(jx,jy), B=agBlocked(W), cam=AGR.view&&AGR.view.cam;
    if(!AGR.uT || t-AGR.uT>400){ AGR.uT=t; agUnstick(); }
    if(m>0.12 && !AGR.panel && cam){ if(m>1){ jx/=m; jy/=m; } me.path=null; const fx=-Math.sin(cam.yaw), fz=-Math.cos(cam.yaw), rx=Math.cos(cam.yaw), rz=-Math.sin(cam.yaw), sp=3.4*dt*Math.min(1,m);
      const mx=(fx*-jy+rx*jx)*sp, mz=(fz*-jy+rz*jx)*sp, ok=(x,z)=>{ const r=0.28; for(const [a,b] of [[-r,-r],[r,-r],[-r,r],[r,r]]) if(!agFree(B,Math.floor(x+a),Math.floor(z+b))) return false; return true; };
      if(ok(me.x+mx,me.z)) me.x+=mx; if(ok(me.x,me.z+mz)) me.z+=mz; }
    else if(me.path && me.path.length){ const n=me.path[0], dx=n[0]-me.x, dz=n[1]-me.z, d=Math.hypot(dx,dz), sp=3.4*dt; if(d<=sp){ me.x=n[0]; me.z=n[1]; me.path.shift(); } else { me.x+=dx/d*sp; me.z+=dz/d*sp; } }
    agNetTick(now);
    // Aktion in der Nähe
    if(!AGR.uiT || t-AGR.uiT>150){ AGR.uiT=t; agActionUpdate(); agOrderChip(); try{ agTutCheck(); }catch(e){} if(t-(AGR.hudT||0)>500){ AGR.hudT=t; agHud(); if(AGR.panel==='os') agOsSoft(); else if(AGR.panel==='orders') agPanelRender(true); } }
    // Darstellung
    if(AGR.view && AGR.view.ok){ const ents={me, figs:[], labels:[], trucks:[]}; const myH=W.hands[AGR.uid];
      const myC=AGR.mode==='team'?((AGN.members[AGR.uid]||{}).c||0)%4:0; ents.figs.push({key:'me'+myC, x:me.x, z:me.z, look:{shirt:AG_COLS[myC], cap:'#1b1430'}, h:myH}); ents.labels.push({key:'me', x:me.x, y:1.45, z:me.z, h:'<b>'+musEsc(agMyName())+'</b>', c:'name me'});
      Object.entries(AGR.others).forEach(([uid,o],i)=>{ if(o.x===undefined) return; o.rx=(o.rx===undefined?o.x:o.rx+(o.x-o.rx)*Math.min(1,dt*8)); o.rz=(o.rz===undefined?o.z:o.rz+(o.z-o.rz)*Math.min(1,dt*8));
        const oc=(o.c!==undefined?o.c:i+1)%4; ents.figs.push({key:'p_'+uid+oc, x:o.rx, z:o.rz, look:{shirt:AG_COLS[oc], cap:'#30343d'}, h:W.hands[uid]}); ents.labels.push({key:'p_'+uid, x:o.rx, y:1.45, z:o.rz, h:'<b>@'+musEsc(o.n||'?')+'</b>', c:'name'}); });
      W.workers.forEach(w=>{ const L=AGR.wkLerp[w.id]||(AGR.wkLerp[w.id]={x:w.x,z:w.z}); const k=agCanSim()?30:6; L.x+=(w.x-L.x)*Math.min(1,dt*k); L.z+=(w.z-L.z)*Math.min(1,dt*k); const WK=AG_WK[w.k]||{};
        ents.figs.push({key:'w_'+w.id, x:L.x, z:L.z, look:{shirt:'#3a3f4b', vest:WK.vest, cap:WK.vest, skin:['#f6c89a','#d9a27c','#a8714c','#7b4a2e'][w.id.length%4]}, h:w.h}); ents.labels.push({key:'w_'+w.id, x:L.x, y:1.4, z:L.z, h:'<small>'+(WK.n||'')+'</small>', c:'name wk'}); });
      W.trucks.forEach(tr=>{ const left=tr.at-now; if(left<4000){ const k=Math.max(0,left/4000); ents.trucks.push({x:3.5, z:-1.8-k*14, ry:0}); } });
      if(now-AGR.lastArr<3500){ const k=(now-AGR.lastArr)/3500; ents.trucks.push({x:3.5, z:-1.8-k*k*16, ry:0}); }
      if(AGR.build && AGR.build.hover) ents.labels.push({key:'ghost', x:AGR.build.hover[0]+0.5, y:0.2, z:AGR.build.hover[1]+0.5, h:'<span>'+(AGR.build.k==='shelf'?'🗄️':AGR.build.k==='sign'?'🪧':'🗑️')+'</span>', c:'ghost'});
      const ta=agTutWorldTarget(); if(ta) ents.arrow=ta;
      AGR.view.frame(W, t, dt, ents); agTutArrow(ta); }
    if(now-AGR.saveT>15000 && AGR.mode==='solo'){ AGR.saveT=now; try{ saveCurrentAccount(); }catch(e){} try{ agRankSolo(); }catch(e){} }
  }
  // ---------- Was kann man hier tun? ----------
  function agActionUpdate(){
    const W=agW(), me=AGR.me, H=W.hands[AGR.uid]||null, d=(x,z)=>Math.hypot(x-me.x,z-me.z), oid=W.act[AGR.uid], O=W.orders.find(o=>o.id===oid);
    let A=null; const cand=[];
    agPadsVisible(W).forEach(p=>{ if(d(p.x,p.z)<0.75) cand.push({d:0, label:(agLvl(W).l<p.lvl?'🔒 Ab Level '+p.lvl:'Kaufen · '+fmtAC(p.cost)), sub:p.n+(p.d?' – '+p.d:''), i:AG_PADIC[p.id]||'star', fn:()=>agDo({t:'pad',id:p.id}), hot:W.ac>=p.cost&&agLvl(W).l>=p.lvl}); });
    const S=AG_ST;
    if(d(S.pc.x,S.pc.z+0.8)<1.5) cand.push({d:d(S.pc.x,S.pc.z+0.8), label:'Computer', sub:'Einkauf · Shop · Agents', i:'cart', hot:true, fn:()=>agOsOpen()});
    if(d(S.laptop.x,S.laptop.z+0.8)<1.5) cand.push({d:d(S.laptop.x,S.laptop.z+0.8), label:'Laptop', sub:'Shop · Aufträge · Sendungen', i:'bag', fn:()=>agOsOpen('shop')});
    if(d(S.qc.x,S.qc.z)<1.7){ const ready=H&&H.k==='items'&&H.order&&(()=>{ const o=W.orders.find(x=>x.id===H.order); return o&&agOrderReady(o); })(); cand.push({d:d(S.qc.x,S.qc.z), label:ready?'QC-Fotos machen':'QC: erst Ware holen', i:'magnify', dim:!ready, hot:ready, fn:()=>{ if(ready) agQcOpen(); else showToast('📋 Wähle einen Auftrag und sammle die Ware aus den Regalen'); }}); }
    if(d(S.pack.x,S.pack.z)<1.7){ const n=W.orders.filter(o=>o.st==='qc'&&!o.pk).length; cand.push({d:d(S.pack.x,S.pack.z), label:H?'Hände voll':n?'Paket packen ('+n+')':'Nichts zu packen', i:'box', dim:!!H||!n, hot:!H&&n, fn:()=>{ if(!H&&n) agPackOpen(); }}); }
    if(d(S.dhl.x,S.dhl.z)<1.7) cand.push({d:d(S.dhl.x,S.dhl.z), label:H&&H.k==='parcel'?'Paket abgeben':'DHL-Abgabe', i:'rocket', dim:!(H&&H.k==='parcel'), hot:H&&H.k==='parcel', fn:()=>{ if(H&&H.k==='parcel') agDo({t:'ship'}); else showToast('📦 Erst ein Paket am Pack-Tisch packen'); }});
    if(d(S.coll.x,S.coll.z)<1.3) cand.push({d:d(S.coll.x,S.coll.z), label:'Einsammeln · '+fmtAC(Math.floor(W.coll||0)), i:'cash', hot:(W.coll||0)>=1, fn:()=>agDo({t:'collect'})});
    W.machines.forEach(m=>{ const s=AG_MSLOTS[m.s]; if(!s||d(s[0],s[1])>1.35) return; const T=AG_MT[m.t]; const cost=Math.round(AG_PADS.find(p=>p.slot===m.s).cost*(m.t+1)*1.6);
      cand.push({d:d(s[0],s[1])+0.1, label:m.t>=AG_MT.length-1?'Max. Stufe':'Upgrade · '+fmtAC(cost), sub:T.n+' → '+(AG_MT[m.t+1]||T).n, i:'upgrade', hot:m.t<AG_MT.length-1&&W.ac>=cost, fn:()=>agDo({t:'mup', s:m.s})}); });
    W.shelves.forEach(s=>{ const dd=d(s.x+0.5,s.z+0.5); if(dd>1.35) return; let c=null;
      if(H&&H.k==='box') c={label:'Einlagern', i:'box', hot:true, fn:()=>agDo({t:'store', s:s.id})};
      else if(H&&H.k==='items'&&!H.order) c={label:'Zurücklegen', i:'box', fn:()=>agDo({t:'store', s:s.id})};
      else if(O && O.st==='open' && (!H||(H.k==='items'&&H.order===O.id))){ const need=agOrderNeed(O); const b=s.b.find(b=>b&&b.n>0&&need[b.p]>0); if(b) c={label:'Für Auftrag nehmen', sub:AG_PK[b.p].i+' '+AG_PK[b.p].n, i:'backpack', hot:true, fn:()=>agDo({t:'pick', s:s.id})}; }
      if(!c && !H){ const i=s.b.findIndex(Boolean); if(i>=0) c={label:'Karton nehmen', sub:AG_PK[s.b[i].p].i+' '+s.b[i].n+'×', i:'box', fn:()=>agDo({t:'takeBox', s:s.id, i})}; }
      if(c){ c.d=dd; cand.push(c); } });
    if(!H) (W.floor||[]).forEach(f=>{ const dd=d(f.x,f.z); if(dd<1.0){ const h=f.h||{}; cand.push({d:dd-0.05, label:'Aufheben', sub:h.k==='box'?AG_PK[h.p].i+' Karton':h.k==='parcel'?'📦 Paket':'🧺 Ware', i:'backpack', hot:true, fn:()=>agDo({t:'pickF', id:f.id})}); } });
    if(me.x<AG_DOCK.x1+2 && me.z<AG_DOCK.z1+2){ if(!H && W.dock.length){ const b=W.dock[0]; cand.push({d:0.5, label:'Karton nehmen', sub:AG_PK[b.p].i+' '+AG_PK[b.p].n+' ('+b.n+')', i:'box', hot:true, fn:()=>agDo({t:'takeDock', id:b.id})}); } else if(H&&H.k==='box') cand.push({d:1.2, label:'Zurückstellen', i:'trade', fn:()=>agDo({t:'drop'})}); }
    cand.sort((a,b)=>a.d-b.d); A=cand[0]||null; AGR.action=A;
    const btn=el('agAct'); if(!btn) return; btn.classList.toggle('hidden', !A); if(A){ const key=A.i+A.label+(A.sub||'')+(A.dim?1:0)+(A.hot?1:0); if(btn._k!==key){ btn._k=key; btn.querySelector('.agActI').innerHTML=agI(A.i); el('agActL').innerHTML=musEsc(A.label)+(A.sub?'<small>'+musEsc(A.sub)+'</small>':''); btn.classList.toggle('dim',!!A.dim); btn.classList.toggle('hot',!!A.hot); } }
    const db=el('agDrop'); if(db) db.classList.toggle('hidden', !H);
  }
  function agHud(){ const h=el('agHud'); if(!h) return; const W=agW(); if(!W){ if(h._h!=='x'){ h._h='x'; h.innerHTML='<button class="agBack" id="agBack">‹</button>'; el('agBack').onclick=()=>openApp('home'); } return; }
    const L=agLvl(W), H=W.hands[AGR.uid], s=agSlot();
    const hand=!H?'':H.k==='box'?AG_PK[H.p].i+' Karton ('+H.n+')':H.k==='parcel'?'📦 Paket':'🧺 '+Object.entries(H.items).map(([p,n])=>AG_PK[p].i+n).join(' ');
    const team=AGR.mode==='team', on=team?Object.keys(AGN.online||{}).length:0;
    const html='<button class="agBack" id="agBack">‹</button><div class="agCoins">'+agI('coin')+'<div><b>'+fmtAC(W.ac)+'</b><small>'+musEsc(agName())+(team?' · 👥 '+Math.max(1,on)+' online':'')+'</small></div></div>'+
      '<div class="agLv">'+agI('star')+'<div><b>Lv '+L.l+' · '+(W.rate||4).toFixed(1)+'★</b><i><u style="width:'+Math.round(L.x/L.need*100)+'%"></u></i></div></div>'+(hand?'<div class="agHand">'+hand+'</div>':'');
    if(h._h!==html){ h._h=html; h.innerHTML=html; el('agBack').onclick=()=>openApp('home'); }
    const n=W.orders.filter(o=>o.st==='open').length; const bn=el('agBOrdersN'); if(bn) bn.textContent=n?n:''; }
  function agOrderChip(){ const c=el('agOrder'); if(!c) return; const W=agW(), o=W.orders.find(x=>x.id===W.act[AGR.uid]); if(!o||o.st!=='open'){ if(c._h!==''){ c._h=''; c.innerHTML=''; } c.classList.add('hidden'); return; }
    const left=Math.max(0,Math.round((o.due-Date.now())/1000)), need=agOrderNeed(o); const html=agI('scroll')+'<b>@'+musEsc(o.cust)+'</b>'+Object.keys(o.items).map(p=>'<span class="'+(need[p]<=0?'ok':'')+'">'+AG_PK[p].i+' '+((o.got&&o.got[p])||0)+'/'+o.items[p]+'</span>').join('')+'<em>⏱ '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+'</em>'+(agOrderReady(o)?'<span class="go">→ QC</span>':'');
    c.classList.remove('hidden'); if(c._h!==html){ c._h=html; c.innerHTML=html; } }
  function agCoinPop(v){ const r=el('agRoot'); if(!r) return; const d=document.createElement('div'); d.className='agPop'; d.innerHTML=agI('coin')+'+'+fmtAC(v); r.appendChild(d); setTimeout(()=>d.remove(),1300); }
  // ---------- Fenster (PC, Laptop, Aufträge, Lobby, Hilfe) ----------
  const agTime=ms=>{ const s=Math.max(0,Math.round(ms/1000)); return s>=60?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):s+' s'; };
  function agPanelOpen(k){ if(!agW()) return; agOsClose(); AGR.panel=k; el('agPanel').classList.remove('hidden'); agPanelRender(); agSnd('tap'); }
  function agPanelClose(){ if(AGR.panel!=='os') AGR.panel=null; const p=el('agPanel'); if(p){ p.classList.add('hidden'); p.innerHTML=''; } }
  function agOrdersHtml(W){
    const ord=W.orders.slice().sort((a,b)=>(a.st==='open'?0:1)-(b.st==='open'?0:1)||a.due-b.due);
    if(!ord.length) return '<div class="agEmpty">'+agI('scroll','big')+'Noch keine Bestellungen.<br><small>Stell im Agent-Shop (Computer) Ware online – Kunden bestellen dann automatisch.</small></div>';
    const mine=W.act[AGR.uid];
    return ord.map(o=>{ const st={open:'🟡 Offen',qc:'📸 QC fertig – packen',packed:'📦 Gepackt – zur DHL',ship:'🚚 Unterwegs'}[o.st]||o.st; const taken=Object.entries(W.act).find(([u,id])=>id===o.id && u!==AGR.uid);
      return '<div class="agOrd'+(mine===o.id?' on':'')+'"><div class="agOrdH"><b>@'+musEsc(o.cust)+'</b><span>'+fmtAC(o.val)+'</span></div><div class="agOrdI">'+Object.keys(o.items).map(p=>'<i>'+AG_PK[p].i+' '+o.items[p]+'× '+AG_PK[p].n+'</i>').join('')+'</div>'+
        '<div class="agOrdF"><small>'+st+(o.st==='open'?' · ⏱ <span data-due="'+o.due+'">'+agTime(o.due-Date.now())+'</span>':'')+(o.wk?' · 👷 Lagerist':'')+(taken?' · 👤 Mitspieler':'')+'</small>'+
        (o.st==='open'&&!o.wk&&!taken?(mine===o.id?'<em>✅ Aktiv</em>':'<button class="agB green" data-aord="'+o.id+'">Übernehmen</button>'):'')+'</div></div>'; }).join('');
  }
  function agPanelRender(soft){
    const p=el('agPanel'); if(!p||!AGR.panel) return; const W=agW(), L=agLvl(W), k=AGR.panel;
    if(soft){ p.querySelectorAll('[data-eta]').forEach(x=>x.textContent=agTime(+x.dataset.eta-Date.now())); p.querySelectorAll('[data-due]').forEach(x=>x.textContent=agTime(+x.dataset.due-Date.now())); return; }
    let h='<div class="agPCard"><button class="agPX" id="agPX">'+agI('close')+'</button>';
    if(k==='help'){
      h+='<div class="agPHead">'+agI('question')+'<h3>So funktioniert Own Agent</h3></div><ol class="agSteps">'+
        '<li>'+agI('cart')+'<span><b>Computer:</b> Bei Wang Logistics Kartons kaufen – der LKW bringt sie zum <b>Wareneingang</b>.</span></li>'+
        '<li>'+agI('box')+'<span><b>Einlagern:</b> Karton nehmen und ins <b>Regal</b> bringen. Mit dem Hammer baust du Regale &amp; Schilder.</span></li>'+
        '<li>'+agI('bag')+'<span><b>Agent-Shop</b> (Computer/Laptop): Ware online stellen → Kunden bestellen.</span></li>'+
        '<li>'+agI('scroll')+'<span><b>Auftrag übernehmen</b>, Ware holen, am <b>QC-Tisch</b> Fotos machen.</span></li>'+
        '<li>'+agI('rocket')+'<span><b>Packen</b> → <b>DHL</b> → Geld bei Zustellung.</span></li>'+
        '<li>'+agI('coin')+'<span><b>Kauf-Knöpfe</b> am Boden: Geldmaschinen, Upgrades &amp; Mitarbeiter.</span></li>'+
        '<li>'+agI('p4')+'<span><b>Agents</b> (Computer → Einstellungen): bis zu 2 Agents, allein oder als Team mit bis zu 4 Spielern.</span></li></ol>'+
        '<p class="agP">'+agI('coin','sm')+' Agent-Coins sind eine eigene Währung – <b>nicht</b> mit € kaufbar. Kein Pay-to-win!</p>'+
        '<div class="agBtnRow"><button class="agBtn blue" id="agTutAgain">'+agI('skip','sm')+' Tutorial nochmal</button><button class="agBtn green" id="agHelpOk">Alles klar!</button></div>';
    } else if(k==='orders'){
      h+='<div class="agPHead">'+agI('scroll')+'<h3>Aufträge</h3></div><div class="agList">'+agOrdersHtml(W)+'</div>';
    }
    h+='</div>'; p.innerHTML=h;
    el('agPX').onclick=agPanelClose; if(el('agHelpOk')) el('agHelpOk').onclick=agPanelClose; if(el('agTutAgain')) el('agTutAgain').onclick=()=>{ agPanelClose(); if(AGR.mode!=='solo'){ showToast('Das Tutorial geht nur in einem Solo-Agent'); return; } agTutStart(true); };
    p.onclick=e=>{ if(e.target===p) agPanelClose(); };
    p.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>agDo({t:'buy', p:b.dataset.buy, b:+b.dataset.b}));
    p.querySelectorAll('[data-ptab]').forEach(b=>b.onclick=()=>{ AGR.ptab=b.dataset.ptab; agPanelRender(); });
    p.querySelectorAll('[data-lst]').forEach(b=>b.onclick=()=>{ const P=AG_PK[b.dataset.lst]; agDo(W.listings[P.k]!==undefined?{t:'list',p:P.k,off:1}:{t:'list',p:P.k,price:P.sell}); });
    p.querySelectorAll('[data-pr]').forEach(b=>b.onclick=()=>{ const P=AG_PK[b.dataset.pr], cur=W.listings[P.k]||P.sell, step=Math.max(1,Math.round(P.sell*0.05)); agDo({t:'list',p:P.k,price:cur+(+b.dataset.d)*step}); });
    p.querySelectorAll('[data-aord]').forEach(b=>b.onclick=()=>{ agDo({t:'active', id:b.dataset.aord}); agPanelClose(); agOsClose(); });
  }
  // ---------- QC-Fotos (Minispiel) ----------
  function agQcOpen(){
    const W=agW(), H=W.hands[AGR.uid]; if(!H||H.k!=='items') return; const o=W.orders.find(x=>x.id===H.order); if(!o) return;
    const items=Object.keys(H.items), pro=!!W.up.qcpro; const S={shots:[], t0:performance.now(), raf:0, flash:0};
    const p=el('agPanel'); AGR.panel='qc'; p.classList.remove('hidden');
    p.innerHTML='<div class="agPCard qc"><button class="agPX" id="agPX">'+agI('close')+'</button><div class="agPHead">'+agI('magnify')+'<h3>QC-Fotos für @'+musEsc(o.cust)+'</h3></div><p class="agP">Drück auf <b>Foto</b>, wenn die Ware mittig im Rahmen liegt. 2 Fotos – der Kunde antwortet mit GL ✅ oder RL ❌.</p><canvas id="agQcCv" width="320" height="320"></canvas><div class="agShots" id="agShots"></div><button class="agBtn green big" id="agShot">📸 Foto</button></div>';
    const cv=el('agQcCv'), g=cv.getContext('2d'), emo=AG_PK[items[0]].i, emo2=items[1]?AG_PK[items[1]].i:null;
    const pos=t=>{ const sp=pro?0.55:1, a=t/1000*sp; return [160+Math.sin(a*1.7)*70+Math.sin(a*3.1)*18, 160+Math.cos(a*1.3)*60+Math.sin(a*2.3)*16]; };
    const drawMat=()=>{ g.fillStyle='#b9bcc0'; g.fillRect(0,0,320,320); g.fillStyle='rgba(0,0,0,.05)'; for(let i=0;i<14;i++) g.fillRect((i*53)%320,(i*97)%320,30,2);
      g.fillStyle='#151515'; g.fillRect(0,0,34,300); g.fillRect(0,286,320,34); g.fillStyle='#fff'; g.font='bold 10px system-ui'; g.textAlign='right';
      for(let k=0;k<=45;k++){ const y=286-k*6.2; if(y<4) break; g.fillRect(26,y,k%5?6:10,1); if(k%5===0) g.fillText(String(k),22,y+3); }
      g.textAlign='center'; for(let k=0;k<=45;k++){ const x=34+k*6.2; if(x>316) break; g.fillRect(x,286,1,k%5?6:10); if(k%5===0) g.fillText(String(k),x,312); } };
    const loop=t=>{ S.raf=requestAnimationFrame(loop); drawMat(); const [x,y]=pos(t-S.t0);
      g.save(); g.translate(x,y); g.rotate(Math.sin((t-S.t0)/700)*0.15); g.font='110px '+reEmojiFont(110).split('px ')[1]; g.textAlign='center'; g.textBaseline='middle'; g.fillText(emo,0,4); if(emo2){ g.font='60px '+reEmojiFont(60).split('px ')[1]; g.fillText(emo2,52,46); } g.restore();
      g.strokeStyle='rgba(255,255,255,.9)'; g.lineWidth=3; g.setLineDash([12,8]); g.strokeRect(105,105,110,110); g.setLineDash([]);
      g.strokeStyle='rgba(255,214,10,.9)'; g.beginPath(); g.moveTo(160,148); g.lineTo(160,172); g.moveTo(148,160); g.lineTo(172,160); g.stroke();
      if(S.flash>0){ g.fillStyle='rgba(255,255,255,'+S.flash+')'; g.fillRect(0,0,320,320); S.flash-=0.08; } };
    S.raf=requestAnimationFrame(loop);
    const close=()=>{ cancelAnimationFrame(S.raf); agPanelClose(); };
    el('agPX').onclick=close;
    el('agShot').onclick=()=>{ const [x,y]=pos(performance.now()-S.t0), dist=Math.hypot(x-160,y-160), sc=Math.max(0,Math.round(100-dist*(pro?0.6:0.85))); S.shots.push(sc); S.flash=0.9; agSnd('tap');
      const thumb=document.createElement('canvas'); thumb.width=thumb.height=64; thumb.getContext('2d').drawImage(cv,0,0,64,64); const wrap=document.createElement('div'); wrap.className='agShot'; wrap.appendChild(thumb); wrap.insertAdjacentHTML('beforeend','<b class="'+(sc>=50?'ok':'bad')+'">'+sc+'%</b>'); el('agShots').appendChild(wrap);
      if(S.shots.length>=2){ el('agShot').disabled=true; const avg=Math.round((S.shots[0]+S.shots[1])/2); el('agShot').textContent='⏳ @'+o.cust+' schaut sich die Fotos an …';
        setTimeout(()=>{ cancelAnimationFrame(S.raf); const r=agDo({t:'qc', score:avg}); if(r && !r.pending && !r.ok && r.rl){ agPanelClose(); setTimeout(()=>agQcOpen(),350); return; } agPanelClose(); }, 1100); } };
  }
  // ---------- Packen (Minispiel) ----------
  function agPackOpen(){
    const W=agW(), o=W.orders.find(x=>x.st==='qc'&&!x.pk); if(!o) return; const n=Object.values(o.items).reduce((a,b)=>a+b,0), need=n<=2?'S':n<=4?'M':'L', pro=!!W.up.pack2;
    const S={step:pro?1:0, tape:0}; const p=el('agPanel'); AGR.panel='pack'; p.classList.remove('hidden');
    const render=()=>{ let h='<div class="agPCard pack"><button class="agPX" id="agPX">'+agI('close')+'</button><div class="agPHead">'+agI('box')+'<h3>Paket für @'+musEsc(o.cust)+'</h3></div><div class="agPackItems">'+Object.keys(o.items).map(k=>AG_PK[k].i+' '+o.items[k]+'×').join(' · ')+'</div><div class="agBoxVis s'+S.step+'"><div class="agBoxLid"></div><div class="agTape" style="--n:'+S.tape+'"></div>'+(S.step>=3?'<div class="agLabel">DHL<small>@'+musEsc(o.cust)+'</small></div>':'')+'</div>';
      if(S.step===0) h+='<p class="agP">1️⃣ Welcher Karton passt? ('+n+' Teile)</p><div class="agRowBtns">'+['S','M','L'].map(s=>'<button data-bx="'+s+'">'+s+'</button>').join('')+'</div>';
      else if(S.step===1) h+='<p class="agP">2️⃣ Zukleben – tippe 3× auf das Klebeband</p><div class="agRowBtns"><button id="agTapeB">🧻 Kleben ('+S.tape+'/3)</button></div>';
      else if(S.step===2) h+='<p class="agP">3️⃣ Versand-Sticker draufkleben</p><div class="agRowBtns"><button id="agLblB">🏷️ Sticker</button></div>';
      else h+='<p class="agP">✅ Fertig verpackt!</p>';
      h+='</div>'; p.innerHTML=h; el('agPX').onclick=agPanelClose;
      p.querySelectorAll('[data-bx]').forEach(b=>b.onclick=()=>{ if(b.dataset.bx===need){ S.step=1; agSnd('tap'); render(); } else { showToast(b.dataset.bx<need?'Zu klein! 📦':'Zu groß – verschwendet Platz'); agSnd('err'); } });
      if(el('agTapeB')) el('agTapeB').onclick=()=>{ S.tape++; agSnd('tap'); if(S.tape>=3) S.step=2; render(); };
      if(el('agLblB')) el('agLblB').onclick=()=>{ S.step=3; render(); setTimeout(()=>{ agPanelClose(); agDo({t:'pack'}); }, 500); };
    }; render();
  }
  // ---------- Bauen: Regale & Schilder frei platzieren ----------
  function agBuildToggle(){ if(!agW()) return; if(AGR.build){ AGR.build=null; el('agBuildBar').classList.add('hidden'); return; } AGR.build={k:'shelf'}; agBuildBar(); agSnd('tap'); showToast('🔨 Tippe auf die Lagerfläche (gelbe Linie), um zu bauen'); }
  function agBuildBar(){ const b=el('agBuildBar'); b.classList.remove('hidden'); const k=AGR.build.k;
    b.innerHTML='<button data-bk="shelf" class="'+(k==='shelf'?'on':'')+'">'+agI('box')+'Regal<small>50 AC</small></button><button data-bk="sign" class="'+(k==='sign'?'on':'')+'">'+agI('pencil')+'Schild<small>10 AC</small></button><button data-bk="del" class="'+(k==='del'?'on':'')+'">'+agI('trash')+'Abbauen<small>½ zurück</small></button><button id="agBDone" class="done">'+agI('check')+'Fertig</button>';
    b.querySelectorAll('[data-bk]').forEach(x=>x.onclick=()=>{ AGR.build.k=x.dataset.bk; agBuildBar(); }); el('agBDone').onclick=agBuildToggle; }
  function agBuildAt(gx,gz){ const k=AGR.build.k; AGR.build.hover=[gx,gz];
    if(k==='shelf') agDo({t:'build', k:'shelf', x:gx, z:gz});
    else if(k==='del') agDo({t:'unbuild', x:gx, z:gz});
    else if(k==='sign'){ const p=el('agPanel'); AGR.panel='sign'; p.classList.remove('hidden'); const W=agW();
      p.innerHTML='<div class="agPCard"><button class="agPX" id="agPX">'+agI('close')+'</button><div class="agPHead">'+agI('pencil')+'<h3>Schild beschriften</h3></div><p class="agP">Markiere einen Bereich – der Sortierer räumt passende Ware dorthin.</p><div class="agSignGrid">'+AG_P.filter(P=>agLvl(W).l>=P.lvl).map(P=>'<button data-sg="'+P.k+'">'+P.i+' '+P.n+'</button>').join('')+'</div><div class="agSignOwn"><input id="agSgIn" maxlength="18" placeholder="Eigener Text, z. B. Retouren"><button id="agSgOk">OK</button></div></div>';
      el('agPX').onclick=agPanelClose; p.querySelectorAll('[data-sg]').forEach(b=>b.onclick=()=>{ agPanelClose(); const P=AG_PK[b.dataset.sg]; agDo({t:'build', k:'sign', x:gx, z:gz, text:P.n, p:P.k}); });
      el('agSgOk').onclick=()=>{ const t=(el('agSgIn').value||'').trim(); if(!t) return; agPanelClose(); agDo({t:'build', k:'sign', x:gx, z:gz, text:t}); }; } }
  // ---------- AgentOS: der Computer im Büro (Desktop, Fenster, Taskleiste) ----------
  const AG_APPS={
    wang:{n:'Wang Logistics', i:'cart', d:'Einkauf in China'}, shop:{n:'Agent-Shop', i:'bag', d:'Ware online stellen'}, orders:{n:'Aufträge', i:'scroll'}, track:{n:'Sendungen', i:'rocket'},
    team:{n:'Mitarbeiter', i:'stats'}, rank:{n:'Rangliste', i:'trophy'}, settings:{n:'Einstellungen', i:'settings', d:'Agents & Team'}, log:{n:'Verlauf', i:'news'}, help:{n:'Hilfe', i:'question'}
  };
  const AG_DESK=['wang','shop','orders','track','team','rank','settings','log','help'];
  AGR.os={wins:[], top:null, start:false, del:null};
  function agOsOpen(app){ if(!agW()) return; agPanelClose(); if(AGR.build) agBuildToggle(); AGR.panel='os'; const o=el('agOs'); o.classList.remove('hidden'); AGR.os.start=false; if(app) agOsWin(app, true); else agOsRender(); agSnd('tap'); try{ agTutCheck(); }catch(e){} }
  function agOsClose(){ const o=el('agOs'); if(o){ o.classList.add('hidden'); o.innerHTML=''; } if(AGR.panel==='os') AGR.panel=null; AGR.os.start=false; AGR.os.wins=[]; AGR.os.top=null; AGR.os.del=null; }
  function agOsWin(app, noSnd){ if(app==='help'){ agOsClose(); agPanelOpen('help'); return; } const O=AGR.os; if(!O.wins.includes(app)) O.wins.push(app); O.top=app; O.start=false; agOsRender(); if(!noSnd) agSnd('tap'); try{ agTutCheck(); }catch(e){} }
  function agOsCloseWin(app){ const O=AGR.os; O.wins=O.wins.filter(a=>a!==app); if(O.top===app) O.top=null; agOsRender(); agSnd('tap'); }
  const agClock=()=>new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
  function agOsRender(){
    const o=el('agOs'); if(!o||AGR.panel!=='os') return; const W=agW(); if(!W){ agOsClose(); return; } const O=AGR.os, s=agSlot();
    const body=o.querySelector('.agWinB'); const keep=body?{app:body.dataset.win, top:body.scrollTop}:null;
    let h='<div class="agDesk"><div class="agWall"><div class="agWallLogo">'+agI('box','big')+'<b>'+musEsc(agName())+'</b><small>AgentOS · '+(AGR.mode==='team'?'Team-Agent':'Solo-Agent')+'</small></div></div>'+
      '<div class="agIcons">'+AG_DESK.map(k=>'<button class="agDI" data-app="'+k+'" data-tut="ico-'+k+'">'+agI(AG_APPS[k].i)+'<span>'+AG_APPS[k].n+'</span>'+(k==='orders'&&W.orders.some(x=>x.st==='open')?'<i>'+W.orders.filter(x=>x.st==='open').length+'</i>':'')+(k==='settings'&&AGN.inv.length?'<i>'+AGN.inv.length+'</i>':'')+'</button>').join('')+'</div>';
    if(O.top){ const A=AG_APPS[O.top]; h+='<div class="agWin"><div class="agWinT">'+agI(A.i)+'<b>'+A.n+'</b><button class="agWinMin" id="agWinMin">–</button><button class="agWinX" id="agWinX">'+agI('close')+'</button></div><div class="agWinB" data-win="'+O.top+'">'+agOsApp(O.top, W)+'</div></div>'; }
    if(O.start) h+='<div class="agStart"><div class="agStartH">'+agI('player')+'<div><b>@'+musEsc(agMyName())+'</b><small>'+musEsc(agName())+'</small></div></div>'+AG_DESK.map(k=>'<button data-app="'+k+'">'+agI(AG_APPS[k].i,'sm')+AG_APPS[k].n+'</button>').join('')+'<button id="agStOff" class="off">'+agI('close','sm')+'Herunterfahren</button></div>';
    h+='</div><div class="agTask"><button class="agStartB'+(O.start?' on':'')+'" id="agStartB">'+agI('home')+'</button>'+'<div class="agTBs">'+O.wins.map(k=>'<button class="agTB'+(O.top===k?' on':'')+'" data-tb="'+k+'">'+agI(AG_APPS[k].i)+(O.top===k||O.wins.length<2?'<span>'+AG_APPS[k].n+'</span>':'')+'</button>').join('')+'</div>'+
      '<div class="agTray">'+agI('coin','sm')+'<b id="agOsAC">'+fmtAC(W.ac)+'</b><span id="agOsClk">'+agClock()+'</span></div><button class="agOff" id="agOsOff" title="Ausschalten"><i class="agPow"></i></button></div>';
    o.innerHTML=h;
    o.querySelectorAll('button[data-app]').forEach(b=>b.onclick=()=>agOsWin(b.dataset.app));
    o.querySelectorAll('[data-tb]').forEach(b=>b.onclick=()=>{ const k=b.dataset.tb; if(O.top===k){ O.top=null; } else O.top=k; agOsRender(); });
    el('agOsOff').onclick=agOsClose; el('agStartB').onclick=()=>{ O.start=!O.start; agOsRender(); }; if(el('agStOff')) el('agStOff').onclick=agOsClose;
    if(el('agWinX')) el('agWinX').onclick=()=>agOsCloseWin(O.top); if(el('agWinMin')) el('agWinMin').onclick=()=>{ O.top=null; agOsRender(); };
    o.querySelector('.agDesk').addEventListener('click',e=>{ if(O.start && !e.target.closest('.agStart') && !e.target.closest('#agStartB')){ O.start=false; agOsRender(); } });
    const nb=o.querySelector('.agWinB'); if(nb && keep && keep.app===nb.dataset.win) nb.scrollTop=keep.top;
    if(nb) agOsBind(nb.dataset.win, nb, W); try{ agTutHi(o); }catch(e){}
  }
  function agOsSoft(){ const o=el('agOs'); if(!o) return; const W=agW(); if(!W) return; const ac=el('agOsAC'); if(ac) ac.textContent=fmtAC(W.ac); const ck=el('agOsClk'); if(ck) ck.textContent=agClock();
    o.querySelectorAll('[data-eta]').forEach(x=>x.textContent=agTime(+x.dataset.eta-Date.now())); o.querySelectorAll('[data-due]').forEach(x=>x.textContent=agTime(+x.dataset.due-Date.now()));
    const sig=[W.trucks.length,W.orders.map(x=>x.id+x.st).join(),W.track.map(t=>t.st).join(),Object.keys(W.listings).join(),agLvl(W).l,Object.keys(AGN.members||{}).join(),Object.keys(AGN.online||{}).join(),W.ac>=0?Math.floor(W.ac/10):0].join('|');
    if(sig!==AGR.os.sig){ const ae=document.activeElement; if(ae && ae.tagName==='INPUT' && o.contains(ae)) return; AGR.os.sig=sig; agOsRender(); } }
  // Browser-Leiste für „Web-Apps“
  const agUrl=u=>'<div class="agUrl"><span>🔒</span><b>'+musEsc(u)+'</b></div>';
  function agOsApp(k, W){
    const L=agLvl(W);
    if(k==='wang'){
      let h=agUrl('wang-logistics.cn/großhandel')+'<div class="agWeb wang"><div class="agWebH"><b>Wang Logistics</b><small>🇨🇳 Großhandel · 1 Karton = '+AG_BOX+' Stück · Lieferung in '+(W.up.truck?'20':'45')+' s</small></div><div class="agGrid">'+
        AG_P.map(P=>{ const lock=L.l<P.lvl, c=P.buy*AG_BOX; return '<div class="agCard'+(lock?' lock':'')+'"><div class="agCardI">'+P.i+'</div><b>'+P.n+'</b><small>'+(lock?agI('lock','sm')+'Ab Level '+P.lvl:P.buy+' AC/Stk · Markt '+P.sell)+'</small>'+
          (lock?'':'<div class="agCardB"><button class="agB green'+(W.ac>=c?'':' no')+'" data-buy="'+P.k+'" data-b="1" data-tut="buy-'+P.k+'">1× '+fmtAC(c)+'</button><button class="agB blue'+(W.ac>=c*5?'':' no')+'" data-buy="'+P.k+'" data-b="5">5×</button></div>')+'</div>'; }).join('')+'</div>';
      if(W.trucks.length) h+='<div class="agSub">'+agI('rocket','sm')+' Unterwegs zu dir</div>'+W.trucks.map(t=>'<div class="agTruck">'+t.items.map(it=>AG_PK[it.p].i+' '+it.b+'× Karton '+AG_PK[it.p].n).join(', ')+'<b data-eta="'+t.at+'">'+agTime(t.at-Date.now())+'</b></div>').join('');
      return h+'</div>'; }
    if(k==='shop'){ return agUrl('agentshop.de/'+encodeURIComponent((agName()||'').toLowerCase().replace(/\s+/g,'')))+'<div class="agWeb shop"><div class="agWebH"><b>'+musEsc(agName())+' · Shop</b><small>Teurer = mehr Gewinn, aber weniger Kunden. Kunden bestellen automatisch.</small></div><div class="agList">'+
      AG_P.map(P=>{ const lock=L.l<P.lvl, on=W.listings[P.k]!==undefined, pr=W.listings[P.k]||P.sell, st=agStock(W)[P.k]||0;
        return '<div class="agRow'+(lock?' lock':'')+(on?' on':'')+'"><span class="agIc">'+P.i+'</span><div><b>'+P.n+(on?' <u class="agLive">LIVE</u>':'')+'</b><small>'+(lock?'🔒 Ab Level '+P.lvl:'Lager: '+st+' Stk · Markt '+P.sell+' AC')+'</small></div>'+
          (lock?'':(on?'<div class="agPrice"><button data-pr="'+P.k+'" data-d="-1">−</button><b>'+pr+'</b><button data-pr="'+P.k+'" data-d="1">+</button></div><button class="agB red sm" data-lst="'+P.k+'">Offline</button>':'<button class="agB green" data-lst="'+P.k+'" data-tut="lst-'+P.k+'">Online stellen</button>'))+'</div>'; }).join('')+'</div></div>'; }
    if(k==='orders') return '<div class="agList">'+agOrdersHtml(W)+'</div>';
    if(k==='track') return W.track.length?'<div class="agList">'+W.track.map(t=>'<div class="agTrk '+(t.st==='Zugestellt'?'done':'')+'"><b>📦 @'+musEsc(t.cust)+'</b><span>'+(t.st==='Zugestellt'?'✅ Zugestellt · +'+fmtAC(t.pay||t.val)+' '+'⭐'.repeat(t.stars||0):'🚚 Unterwegs · <span data-eta="'+t.due+'">'+agTime(t.due-Date.now())+'</span>')+'</span><i style="width:'+(t.st==='Zugestellt'?100:Math.round(Math.min(1,(Date.now()-t.at)/Math.max(1,t.due-t.at))*100))+'%"></i></div>').join('')+'</div>':'<div class="agEmpty">'+agI('rocket','big')+'Noch nichts verschickt.</div>';
    if(k==='team') return '<div class="agList">'+Object.keys(AG_WK).map(id=>{ const P=AG_PADK[id], has=!!W.up[id]; return '<div class="agRow'+(has?' on':'')+'"><span class="agIc">'+agI(AG_PADIC[id])+'</span><div><b>'+AG_WK[id].n+'</b><small>'+P.d+'</small></div><em>'+(has?'✅ Angestellt':'Lv '+P.lvl+' · '+fmtAC(P.cost))+'</em></div>'; }).join('')+'</div><p class="agP">Mitarbeiter stellst du über die Kauf-Knöpfe im Lager ein.</p>'+
      '<div class="agSub">'+agI('stats','sm')+' Statistik</div><div class="agStats"><span>Verschickt<b>'+W.shipped+'</b></span><span>Verdient<b>'+fmtAC(W.earned)+'</b></span><span>Maschinen<b>'+agMachRate(W).toFixed(1)+' AC/s</b></span><span>Bewertung<b>'+(W.rate||4).toFixed(2)+' ★</b></span></div>';
    if(k==='rank'){ setTimeout(()=>agTopLoad(el('agTop')),0); return '<div class="agWebH rank"><b>'+agI('trophy','sm')+' Beste Agents</b><small>Agentname · Spieler · Money (Agent-Coins)</small></div><div class="agList" id="agTop"><div class="agEmpty">Lädt …</div></div>'; }
    if(k==='log') return W.log.length?'<div class="agList">'+W.log.map(l=>'<div class="agLog">'+musEsc(l.t)+'<small>'+new Date(l.at).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+'</small></div>').join('')+'</div>':'<div class="agEmpty">Noch nichts passiert.</div>';
    if(k==='settings') return agSettingsHtml(W);
    return '';
  }
  function agSettingsHtml(W){
    const s=agSlot(), team=AGR.mode==='team', owner=team?!!(AGN.meta&&AGN.meta.owner===AGR.uid):true, D=AGR.os.del;
    let h='<div class="agSub">'+agI('player','sm')+' Deine Agents ('+ag.slots.length+'/'+AG_MAXSLOTS+')</div><div class="agList">'+ag.slots.map((x,i)=>{ const cur=i===ag.cur, w=x.kind==='solo'?x.w:(cur?W:null);
      return '<div class="agAcc'+(cur?' on':'')+'">'+agI(x.kind==='team'?'p4':'player')+'<div><b>'+musEsc(x.name||'(ohne Name)')+'</b><small>'+(x.kind==='team'?'Team-Agent'+(x.owner?' · 👑 Besitzer':''):'Solo-Agent')+(w?' · Lv '+agLvl(w).l+' · '+fmtAC(w.ac):'')+'</small></div>'+(cur?'<em>Aktiv</em>':'<button class="agB blue" data-sw="'+i+'">Wechseln</button>')+'</div>'; }).join('')+'</div>';
    if(ag.slots.length<AG_MAXSLOTS) h+='<button class="agBtn green" id="agNewAg">'+agI('plus','sm')+' Neuen Agent erstellen</button>';
    else h+='<p class="agP small">Maximal '+AG_MAXSLOTS+' Agents. Lösch einen, um Platz zu machen.</p>';
    if(AGN.inv.length) h+='<div class="agSub">'+agI('chat','sm')+' Einladungen</div>'+AGN.inv.map((x,i)=>'<div class="agAcc inv">'+agI('p4')+'<div><b>„'+musEsc(x.name||'?')+'“</b><small>von @'+musEsc(x.from)+'</small></div><button class="agB green" data-inacc="'+i+'">Beitreten</button><button class="agB" data-indec="'+i+'">'+agI('close','sm')+'</button></div>').join('');
    if(!s) return h;
    h+='<div class="agSub">'+agI('pencil','sm')+' „'+musEsc(s.name)+'“</div>';
    if(owner) h+='<div class="agInRow"><input id="agRenIn" maxlength="16" placeholder="Neuer Name" value="'+musEsc(s.name)+'"><button class="agB blue" id="agRenGo">Umbenennen</button></div>';
    if(team){ const M=AGN.members||{}, ids=Object.keys(M).sort((a,b)=>(M[a].at||0)-(M[b].at||0));
      h+='<div class="agSub">'+agI('p4','sm')+' Team ('+ids.length+'/4)</div><div class="agList">'+ids.map(id=>'<div class="agMem"><i style="background:'+AG_COLS[(M[id].c||0)%4]+'"></i><div><b>@'+musEsc(M[id].n||'?')+(AGN.meta&&AGN.meta.owner===id?' 👑':'')+'</b><small>'+(id===AGR.uid?'Du':AGN.online[id]?'🟢 im Lager':'⚪ offline')+(AGN.leadInfo&&AGN.leadInfo.uid===id?' · rechnet':'')+'</small></div>'+(owner&&id!==AGR.uid?'<button class="agB red sm" data-kick="'+id+'">Entfernen</button>':'')+'</div>').join('')+'</div>';
      if(ids.length<4) h+='<div class="agInRow"><input id="agInvIn" placeholder="@freund" maxlength="20" autocomplete="off"><button class="agB green" id="agInvGo">'+agI('addp','sm')+' Einladen</button></div><p class="agP small">Eingeladene können „'+musEsc(s.name)+'“ jederzeit selbst weiterspielen – auch wenn du offline bist.</p>';
    } else if(owner){ h+='<div class="agSub">'+agI('p4','sm')+' Mit Freunden spielen</div><p class="agP small">Mach aus diesem Agent einen Team-Agent (max. 4 Spieler). Fortschritt bleibt erhalten und liegt danach in der Cloud.</p><button class="agBtn blue" id="agConv"'+(mpReady()?'':' disabled')+'>'+agI('p4','sm')+' In Team-Agent umwandeln</button>'+(mpReady()?'':'<p class="agP small">Dafür brauchst du ein Online-Konto mit @username.</p>'); }
    const delTxt=team&&!owner?'Team verlassen':'Agent löschen';
    h+='<div class="agSub danger">'+agI('warn','sm')+' Gefahrenzone</div>'+(D===ag.cur?'<p class="agP small">Wirklich? '+(team&&owner?'Der Agent wird für <b>alle Mitglieder</b> gelöscht.':team?'Du verlierst den Zugriff auf diesen Team-Agent.':'Der ganze Fortschritt ist weg.')+'</p><div class="agBtnRow"><button class="agB" id="agDelNo">Abbrechen</button><button class="agB red" id="agDelYes">Ja, '+delTxt.toLowerCase()+'</button></div>':'<button class="agBtn red" id="agDel">'+agI('trash','sm')+' '+delTxt+'</button>');
    return h; }
  function agOsBind(k, b, W){
    b.querySelectorAll('[data-buy]').forEach(x=>x.onclick=()=>agDo({t:'buy', p:x.dataset.buy, b:+x.dataset.b}));
    b.querySelectorAll('[data-lst]').forEach(x=>x.onclick=()=>{ const P=AG_PK[x.dataset.lst]; agDo(W.listings[P.k]!==undefined?{t:'list',p:P.k,off:1}:{t:'list',p:P.k,price:P.sell}); });
    b.querySelectorAll('[data-pr]').forEach(x=>x.onclick=()=>{ const P=AG_PK[x.dataset.pr], cur=W.listings[P.k]||P.sell, step=Math.max(1,Math.round(P.sell*0.05)); agDo({t:'list',p:P.k,price:cur+(+x.dataset.d)*step}); });
    b.querySelectorAll('[data-aord]').forEach(x=>x.onclick=()=>{ agDo({t:'active', id:x.dataset.aord}); agOsClose(); });
    if(k!=='settings') return; const on=(id,f)=>{ const x=el(id); if(x) x.onclick=f; };
    b.querySelectorAll('[data-sw]').forEach(x=>x.onclick=()=>{ agOsClose(); agSwitch(+x.dataset.sw); });
    b.querySelectorAll('[data-inacc]').forEach(x=>x.onclick=()=>{ const v=AGN.inv[+x.dataset.inacc]; if(v){ agOsClose(); agInviteAccept(v); } });
    b.querySelectorAll('[data-indec]').forEach(x=>x.onclick=()=>{ const v=AGN.inv[+x.dataset.indec]; if(v) agInviteDecline(v); });
    b.querySelectorAll('[data-kick]').forEach(x=>x.onclick=()=>agTeamKick(x.dataset.kick));
    on('agNewAg',()=>{ agOsClose(); agCreateScreen(false); });
    on('agRenGo',async()=>{ if(await agRename(el('agRenIn').value)) agOsRender(); });
    on('agInvGo',async()=>{ const v=(el('agInvIn').value||'').trim(); if(v && await agTeamInvite(v)) el('agInvIn').value=''; });
    on('agConv',()=>agConvertTeam());
    on('agDel',()=>{ AGR.os.del=ag.cur; agOsRender(); }); on('agDelNo',()=>{ AGR.os.del=null; agOsRender(); }); on('agDelYes',()=>{ AGR.os.del=null; agSlotRemove(ag.cur); });
  }
  // ---------- Team-Agents: Welt liegt in der Firebase Realtime Database ----------
  // Jedes Team-Mitglied kann jederzeit spielen – auch wenn der Besitzer offline ist.
  // Wer zuerst online ist, wird „Lead“ (rechnet die Simulation); fällt er weg, übernimmt automatisch der Nächste.
  const AGN={M:null, db:null, tid:null, lead:false, leadInfo:null, members:{}, online:{}, meta:null, subs:[], actSub:null, posT:0, posLast:'', posBeat:0, worldT:0, worldSig:'', worldFull:0, wkT:0, leadT:0, rankT:0, resSeen:'', aseq:0, skew:0, inv:[], invSub:null, joinedOk:false, gotWorld:false, claiming:false};
  const agRtdbUrl=()=>(ONLINE_CONFIG && ONLINE_CONFIG.databaseURL) || ('https://'+ONLINE_CONFIG.projectId+'-default-rtdb.firebaseio.com');
  async function agNetDb(){
    if(!mpReady()) throw new Error('Für Team-Agents brauchst du ein Online-Konto mit @username (Einstellungen → Online-Konto).');
    const e=clCur(); if(!AGN.M) AGN.M=window.__AG_RTDB || await import(FB_SDK+'firebase-database.js');
    if(!AGN.db || AGN.dbKey!==e.key){ AGN.db=AGN.M.getDatabase(e.app, agRtdbUrl()); AGN.dbKey=e.key; } return AGN.db; }
  const agR=p=>AGN.M.ref(AGN.db,p);
  const agNow=()=>Date.now()+(AGN.skew||0);
  const agTB=()=>'agent/teams/'+AGN.tid;
  function agNetOff(){ AGN.subs.forEach(u=>{ try{ u(); }catch(e){} }); AGN.subs=[]; if(AGN.actSub){ try{ AGN.actSub(); }catch(e){} AGN.actSub=null; } }
  async function agTeamEnter(slot){
    try{
      await agNetDb(); const M=AGN.M, me=agMyUid(); if(me==='me') throw new Error('Für Team-Agents brauchst du ein Online-Konto mit @username.');
      agNetOff(); Object.assign(AGN,{tid:slot.tid, lead:false, leadInfo:null, members:{}, online:{}, meta:null, resSeen:'', worldSig:'', joinedOk:false, gotWorld:false, firstOnline:false, leadT:0, claiming:false});
      AGR.uid=me; const base=agTB(), tid=slot.tid, alive=()=>AGN.tid===tid && AGR.open;
      try{ AGN.subs.push(M.onValue(M.ref(AGN.db,'.info/serverTimeOffset'), s=>{ AGN.skew=+s.val()||0; })); }catch(e){}
      const mem=(await M.get(agR(base+'/members/'+me))).val(); if(!alive()) return;
      if(!mem){ agTeamGone('🚪 Du bist nicht mehr im Agent „'+slot.name+'“', tid); return; }
      AGN.subs.push(M.onValue(agR(base+'/meta'), s=>{ if(!alive()) return; const v=s.val(); if(!v){ if(AGN.joinedOk) agTeamGone('🗑️ Der Agent „'+slot.name+'“ wurde vom Besitzer gelöscht', tid); return; } AGN.meta=v; if(v.name && v.name!==slot.name) slot.name=v.name; slot.owner=v.owner===me; agHud(); }));
      AGN.subs.push(M.onValue(agR(base+'/members'), s=>{ if(!alive()) return; const v=s.val()||{}; if(!v[me]){ if(AGN.joinedOk) agTeamGone('🚪 Du wurdest aus „'+slot.name+'“ entfernt', tid); return; } AGN.joinedOk=true; AGN.members=v; agUiRefresh(); }));
      AGN.subs.push(M.onValue(agR(base+'/online'), s=>{ if(!alive()) return; const v=s.val()||{}, prev=AGN.online; AGN.online=v; if(AGN.firstOnline) Object.keys(v).filter(id=>!prev[id]&&id!==me).forEach(id=>showToast('👋 @'+(v[id].n||'?')+' ist jetzt im Lager')); AGN.firstOnline=true; for(const id in AGR.others) if(!v[id]) delete AGR.others[id]; agHud(); }));
      AGN.subs.push(M.onValue(agR(base+'/pos'), s=>{ if(!alive()) return; const v=s.val()||{}; for(const id in v){ if(id===me) continue; const o=AGR.others[id]||(AGR.others[id]={}); Object.assign(o, v[id]); } for(const id in AGR.others) if(!v[id]) delete AGR.others[id]; }));
      AGN.subs.push(M.onValue(agR(base+'/lead'), s=>{ if(!alive()) return; AGN.leadInfo=s.val(); const am=!!(AGN.leadInfo && AGN.leadInfo.uid===me); if(AGN.lead && !am) agLeadLost(); }));
      AGN.subs.push(M.onValue(agR(base+'/world'), s=>{ if(!alive()) return; const v=s.val(); if(!v){ AGN.gotWorld=true; if(!AGR.W){ AGR.W=agFixW(null, slot.name); agTeamReady(slot); } return; } if(AGN.lead) return;
        try{ const W=agFixW(JSON.parse(v), slot.name); if(AGR.W) W.workers.forEach(w=>{ const o=AGR.W.workers.find(x=>x.id===w.id); if(o){ w.x=o.x; w.z=o.z; } }); AGR.W=W; AGN.gotWorld=true; agTeamReady(slot); agGuestRes(W); agUiRefresh(); }catch(e){} }));
      AGN.subs.push(M.onValue(agR(base+'/wk'), s=>{ const v=s.val(); if(!v||AGN.lead||!AGR.W||!alive()) return; try{ JSON.parse(v).forEach(([id,x,z,h])=>{ const w=AGR.W.workers.find(q=>q.id===id); if(w){ w.x=x; w.z=z; w.h=h||null; } }); }catch(e){} }));
      const on=agR(base+'/online/'+me); await M.set(on,{n:CL.username, at:Date.now()}); try{ M.onDisconnect(on).remove(); M.onDisconnect(agR(base+'/pos/'+me)).remove(); }catch(e){}
    }catch(e){ if(AGN.tid!==slot.tid && AGN.tid) return; agTeamFail(slot, (e&&e.message)||String(e)); }
  }
  function agTeamFail(slot,msg){ AGR.ready=false; agCover('<b>⚠️ Team-Agent „'+musEsc(slot.name)+'“ lädt nicht</b><small>'+musEsc(msg)+'</small><div class="agBtnRow"><button class="agB blue" id="agCovRetry">Nochmal</button>'+(ag.slots.length>1?'<button class="agB" id="agCovOther">Anderer Agent</button>':'<button class="agB" id="agCovNew">Neuer Agent</button>')+'</div>');
    const on=(id,f)=>{ const x=el(id); if(x) x.onclick=f; }; on('agCovRetry',()=>agEnterSlot(ag.cur)); on('agCovOther',()=>agSwitch(ag.cur?0:1)); on('agCovNew',()=>{ agCover(''); agCreateScreen(false); }); }
  function agTeamReady(slot){ if(AGR.ready || AGR.mode!=='team') return; AGR.ready=true; agCover(''); agHud(); showToast('👥 Team-Agent „'+slot.name+'“'); agSnd('win'); }
  function agLeadGain(){ if(AGN.lead) return; const M=AGN.M, base=agTB(), me=AGR.uid; AGN.lead=true; if(!AGR.W) AGR.W=agFixW(null,(agSlot()||{}).name); agCatchUp(AGR.W); AGN.worldSig=''; AGN.worldFull=0;
    try{ M.onDisconnect(agR(base+'/lead')).remove(); }catch(e){}
    AGN.actSub=M.onChildAdded(agR(base+'/act'), s=>{ const v=s.val(); try{ M.remove(s.ref); }catch(e){} if(!AGN.lead||!v||!v.uid||!AGN.members[v.uid]||!AGR.W) return; let a=null; try{ a=JSON.parse(v.a); }catch(e){ return; }
      const r=agApply(AGR.W, v.uid, a, (AGN.members[v.uid]||{}).n); AGR.W.res=AGR.W.res||{}; AGR.W.res[v.uid]={id:v.id, ok:r.ok, msg:r.msg||'', snd:r.snd||'', rl:!!r.rl};
      if(v.uid===me){ AGN.resSeen=v.id; if(r.msg) showToast(r.msg); agSnd(r.ok?(r.snd||'tap'):'err'); } AGN.worldT=0; agUiRefresh(); }); }
  function agLeadLost(){ AGN.lead=false; if(AGN.actSub){ try{ AGN.actSub(); }catch(e){} AGN.actSub=null; } }
  function agWorldCore(W){ return JSON.stringify(Object.assign({}, W, {coll:Math.floor(W.coll||0), log:W.log.slice(0,15), workers:W.workers.map(w=>Object.assign({},w,{x:Math.round(w.x*10)/10, z:Math.round(w.z*10)/10, path:[]}))})); }
  function agTeamLeave(quiet){
    if(!AGN.tid) return; const M=AGN.M, base=agTB(), me=AGR.uid, wasLead=AGN.lead, W=AGR.W;
    agNetOff(); AGN.lead=false;
    try{ if(wasLead && W){ const h=W.hands[me]; if(h){ W.floor.push({id:agId(W), x:Math.round(AGR.me.x*10)/10, z:Math.round(AGR.me.z*10)/10, h}); delete W.hands[me]; } delete W.act[me]; M.set(agR(base+'/world'), agWorldCore(W)).catch(()=>{}); M.remove(agR(base+'/lead')).catch(()=>{}); agRankTeam(true); } }catch(e){}
    try{ M.remove(agR(base+'/online/'+me)).catch(()=>{}); M.remove(agR(base+'/pos/'+me)).catch(()=>{}); }catch(e){}
    AGN.tid=null; AGN.members={}; AGN.online={}; AGR.others={}; if(AGR.mode==='team'){ AGR.W=null; AGR.ready=false; }
  }
  function agTeamGone(msg, tid){ showToast(msg); agSnd('err'); const i=ag.slots.findIndex(s=>s.kind==='team'&&s.tid===tid); agTeamLeave(true); if(i>=0) ag.slots.splice(i,1); ag.cur=0; try{ saveCurrentAccount(); }catch(e){}
    if(!AGR.open) return; if(ag.slots.length) agEnterSlot(0); else { AGR.mode='solo'; agCreateScreen(true); } }
  function agNetSend(a){ if(!AGN.M||!AGN.tid) return; const id=(++AGN.aseq)+'_'+Date.now(); AGN.lastSend=id;
    AGN.M.push(agR(agTB()+'/act'), {uid:AGR.uid, id, a:JSON.stringify(a), t:Date.now()}).catch(()=>showToast('⚠️ Verbindung zum Team verloren')); }
  function agGuestRes(W){ const r=W.res&&W.res[AGR.uid]; if(!r||r.id===AGN.resSeen) return; const first=AGN.resSeen===''; AGN.resSeen=r.id; if(first && !AGN.lastSend) return; if(r.msg) showToast(r.msg); agSnd(r.ok?(r.snd||'tap'):'err'); if(r.rl && AGR.open) setTimeout(()=>agQcOpen(),350); try{ agTutCheck(); }catch(e){} }
  function agNetTick(now){
    if(AGR.mode!=='team' || !AGN.M || !AGN.tid || !AGN.joinedOk) return; const M=AGN.M, base=agTB(), me=AGR.uid;
    // Lead-Wahl
    if(AGN.gotWorld && now-AGN.leadT>3000){ AGN.leadT=now; const L=AGN.leadInfo, stale=!L || agNow()-(L.at||0)>12000;
      if(AGN.lead) M.set(agR(base+'/lead'),{uid:me, at:agNow(), n:CL.username}).catch(()=>{});
      else if(stale && !AGN.claiming && M.runTransaction){ AGN.claiming=true; M.runTransaction(agR(base+'/lead'), cur=>{ if(cur && cur.uid!==me && agNow()-(cur.at||0)<12000) return; return {uid:me, at:agNow(), n:CL.username}; })
        .then(r=>{ AGN.claiming=false; const v=r&&r.snapshot&&r.snapshot.val(); if(r && r.committed && v && v.uid===me && AGN.tid) agLeadGain(); }).catch(()=>{ AGN.claiming=false; }); } }
    if(!AGR.ready) return;
    // Position
    if(now-AGN.posT>160){ AGN.posT=now; const c=((AGN.members[me]||{}).c)||0, p={x:Math.round(AGR.me.x*100)/100, z:Math.round(AGR.me.z*100)/100, n:CL.username, c}; const k=p.x+','+p.z;
      if(k!==AGN.posLast || now-AGN.posBeat>4000){ AGN.posLast=k; AGN.posBeat=now; M.set(agR(base+'/pos/'+me), p).catch(()=>{}); } }
    if(!AGN.lead || !AGR.W) return; const W=AGR.W;
    // Welt speichern (nur bei Änderung, spätestens alle 8 s)
    if(now-AGN.worldT>450){ AGN.worldT=now; const sig=JSON.stringify(Object.assign({},W,{coll:Math.floor((W.coll||0)/5), collAt:0, workers:W.workers.map(w=>[w.id,w.st,w.o||'',!!w.h])}));
      if(sig!==AGN.worldSig || now-AGN.worldFull>8000){ AGN.worldSig=sig; AGN.worldFull=now; M.set(agR(base+'/world'), agWorldCore(W)).catch(()=>{}); } }
    if(W.workers.length && now-AGN.wkT>300){ AGN.wkT=now; const wk=JSON.stringify(W.workers.map(w=>[w.id,Math.round(w.x*10)/10,Math.round(w.z*10)/10,w.h||0])); if(wk!==AGN.wkLast){ AGN.wkLast=wk; M.set(agR(base+'/wk'), wk).catch(()=>{}); } }
    if(now-AGN.rankT>30000){ AGN.rankT=now; agRankTeam(); }
    // Wer offline ist, legt seine Sachen ab (sonst wären sie für immer weg)
    if(now-(AGN.dropT||0)>5000){ AGN.dropT=now; for(const id in W.hands){ if(id===me || AGN.online[id]) continue; const h=W.hands[id]; const o=AGR.others[id]||{}; if(h) W.floor.push({id:agId(W), x:o.x||21.5, z:o.z||6.5, h}); delete W.hands[id]; delete W.act[id]; } for(const id in W.act) if(id!==me && !AGN.online[id]) delete W.act[id]; }
  }
  // ---------- Rangliste: Agentname · Spieler x/4 · Money ----------
  function agRankTeam(force){ try{ if(!AGN.M||!AGN.tid||!AGR.W) return; const W=AGR.W; AGN.M.set(agR('agent/rank/'+AGN.tid), {n:W.nm||(agSlot()||{}).name||'?', e:Math.floor(W.earned||0), ac:Math.floor(W.ac||0), p:Math.max(1,Object.keys(AGN.members).length), lv:agLvl(W).l, at:Date.now()}).catch(()=>{}); }catch(e){} }
  async function agRankSolo(){ try{ const s=agSlot(); if(!s||s.kind!=='solo'||!s.name||!mpReady()) return; const now=Date.now(); if(now-(AGN.soloRankT||0)<30000) return; AGN.soloRankT=now; await agNetDb(); const W=s.w;
    await AGN.M.set(agR('agent/rank/'+agMyUid()+'_'+s.id), {n:s.name, e:Math.floor(W.earned||0), ac:Math.floor(W.ac||0), p:1, lv:agLvl(W).l, at:now}); }catch(e){} }
  async function agTopLoad(box){
    if(!box) return; if(!mpReady()){ box.innerHTML='<div class="agEmpty">'+agI('trophy','big')+'Die Rangliste gibt es nur mit Online-Konto (@username).</div>'; return; }
    try{ await agNetDb(); try{ await agRankSolo(); }catch(e){} const M=AGN.M; const q=(M.query&&M.orderByChild&&M.limitToLast)?M.query(agR('agent/rank'),M.orderByChild('ac'),M.limitToLast(30)):agR('agent/rank');
      const v=(await M.get(q)).val()||{}; const mine=new Set(ag.slots.map(s=>s.kind==='team'?s.tid:agMyUid()+'_'+s.id));
      const rows=Object.entries(v).map(([k,r])=>Object.assign({k},r)).filter(r=>r&&r.ac>=0&&r.n).sort((a,b)=>b.ac-a.ac).slice(0,30); if(!box.isConnected) return;
      box.innerHTML=rows.length?rows.map((r,i)=>'<div class="agRank'+(mine.has(r.k)?' me':'')+(i<3?' top'+(i+1):'')+'"><span class="agRk">'+(i<3?agI(['trophy','medal','star'][i]):'#'+(i+1))+'</span><div><b>'+musEsc(r.n)+'</b><small>Player '+Math.min(4,r.p||1)+'/4 · Lv '+(r.lv||1)+'</small></div><em>'+agI('coin','sm')+fmtAC(r.ac)+'</em></div>').join(''):'<div class="agEmpty">Noch keine Agents in der Rangliste – sei der Erste!</div>';
    }catch(e){ if(box.isConnected) box.innerHTML='<div class="agEmpty">⚠️ Rangliste lädt nicht ('+musEsc((e&&e.code)||(e&&e.message)||'offline')+')</div>'; } }
  // ---------- Agents anlegen, einladen, verlassen ----------
  const agNewId=()=>'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  async function agTeamCreate(name, fromW){ await agNetDb(); const M=AGN.M, me=agMyUid(); if(me==='me') throw new Error('Online-Konto nötig');
    const tid='T_'+Date.now().toString(36)+Math.random().toString(36).slice(2,8), base='agent/teams/'+tid;
    await M.set(agR(base+'/meta'), {name, owner:me, ownerN:CL.username, at:Date.now()}); await M.set(agR(base+'/members/'+me), {n:CL.username, c:0, at:Date.now()});
    const w=agFixW(fromW?JSON.parse(JSON.stringify(fromW)):null, name); w.nm=name; w.hands={}; w.act={}; w.res={}; await M.set(agR(base+'/world'), agWorldCore(w));
    return {id:agNewId(), kind:'team', tid, name, owner:true}; }
  async function agTeamInvite(name){ try{ if(AGR.mode!=='team'||!AGN.tid) throw new Error('Einladen geht nur in einem Team-Agent'); if(Object.keys(AGN.members).length>=4) throw new Error('Das Team ist voll (max. 4 Spieler)');
      const u=await mpFindUser(name); if(u.uid===AGR.uid) throw new Error('Das bist du selbst 😄'); if(AGN.members[u.uid]) throw new Error('@'+u.name+' ist schon im Team');
      await AGN.M.set(agR('agent/invites/'+u.uid+'/'+AGN.tid), {from:CL.username, name:agName(), at:Date.now()}); showToast('📨 Einladung an @'+u.name+' geschickt'); agSnd('win'); return true;
    }catch(e){ showToast('⚠️ '+(e.message||e)); agSnd('err'); return false; } }
  async function agInviteAccept(x){
    try{ if(ag.slots.length>=AG_MAXSLOTS) throw new Error('Du hast schon '+AG_MAXSLOTS+' Agents – lösch erst einen (Computer → Einstellungen)'); if(ag.slots.some(s=>s.tid===x.tid)) throw new Error('Du bist schon in diesem Team');
      await agNetDb(); const M=AGN.M, me=agMyUid(); const mem=(await M.get(agR('agent/teams/'+x.tid+'/members'))).val()||{}; if(Object.keys(mem).length>=4 && !mem[me]) throw new Error('Das Team ist schon voll (4/4)');
      const used=Object.values(mem).map(m=>m.c); let c=1; while(used.includes(c) && c<3) c++;
      await M.set(agR('agent/teams/'+x.tid+'/members/'+me), {n:CL.username, c, at:Date.now()}); try{ await M.remove(agR('agent/invites/'+me+'/'+x.tid)); }catch(e){}
      ag.slots.push({id:agNewId(), kind:'team', tid:x.tid, name:x.name||'Team', owner:false}); try{ saveCurrentAccount(); }catch(e){} agSwitch(ag.slots.length-1); showToast('🤝 Willkommen im Team „'+(x.name||'')+'“!');
    }catch(e){ showToast('⚠️ '+(e.message||e)); agSnd('err'); } }
  async function agTeamKick(uid){ try{ if(!AGN.meta||AGN.meta.owner!==AGR.uid) return; const base=agTB(); await AGN.M.remove(agR(base+'/members/'+uid)); AGN.M.remove(agR(base+'/pos/'+uid)).catch(()=>{}); AGN.M.remove(agR(base+'/online/'+uid)).catch(()=>{}); showToast('👋 Spieler entfernt'); }catch(e){ showToast('⚠️ '+(e.message||e)); } }
  async function agSlotRemove(i){ const s=ag.slots[i]; if(!s) return;
    try{ if(s.kind==='team'){ await agNetDb(); const M=AGN.M, me=agMyUid(), base='agent/teams/'+s.tid; if(i===ag.cur) agTeamLeave(true);
        if(s.owner){ try{ await M.remove(agR('agent/rank/'+s.tid)); }catch(e){} await M.remove(agR(base)); } else await M.remove(agR(base+'/members/'+me)); }
      else if(mpReady()){ try{ await agNetDb(); AGN.M.remove(agR('agent/rank/'+agMyUid()+'_'+s.id)).catch(()=>{}); }catch(e){} }
    }catch(e){ showToast('⚠️ '+(e.message||e)); agSnd('err'); return; }
    ag.slots.splice(i,1); if(ag.cur>=ag.slots.length) ag.cur=0; else if(i<ag.cur) ag.cur--; try{ saveCurrentAccount(); }catch(e){}
    agOsClose(); if(ag.slots.length) agEnterSlot(ag.cur); else { AGR.mode='solo'; AGR.ready=false; agCreateScreen(true); } }
  async function agRename(n){ const err=agNameOk(n); if(err){ showToast('⚠️ '+err); return false; } n=n.trim(); const s=agSlot(); if(!s) return false;
    if(s.kind==='solo'){ s.name=n; s.w.nm=n; }
    else { if(!AGN.meta||AGN.meta.owner!==AGR.uid){ showToast('Nur der Besitzer kann den Agent umbenennen'); return false; } try{ await AGN.M.set(agR(agTB()+'/meta/name'), n); }catch(e){ showToast('⚠️ '+(e.message||e)); return false; } s.name=n; agDo({t:'rename', nm:n}); }
    try{ saveCurrentAccount(); }catch(e){} showToast('✏️ Agent heißt jetzt „'+n+'“'); return true; }
  async function agConvertTeam(){ const s=agSlot(); if(!s||s.kind!=='solo') return; try{ const t=await agTeamCreate(s.name, s.w); ag.slots[ag.cur]=Object.assign(t,{id:s.id}); try{ saveCurrentAccount(); }catch(e){} agOsClose(); agEnterSlot(ag.cur); showToast('👥 „'+s.name+'“ ist jetzt ein Team-Agent – lade Freunde ein!'); }
    catch(e){ showToast('⚠️ '+(e.message||e)); agSnd('err'); } }
  // Einladungen empfangen
  async function agInvitesListen(){ try{ if(!mpReady()) return; await agNetDb(); agInvitesStop(); AGN.invSub=AGN.M.onValue(agR('agent/invites/'+agMyUid()), s=>{ const v=s.val()||{}; AGN.inv=Object.keys(v).map(t=>({tid:t, from:v[t].from, name:v[t].name, at:v[t].at})).filter(x=>Date.now()-(x.at||0)<3*86400000 && !ag.slots.some(s=>s.tid===x.tid)); agInviteBanner(); if(AGR.panel==='os') agOsRender(); }); }catch(e){} }
  function agInvitesStop(){ if(AGN.invSub){ try{ AGN.invSub(); }catch(e){} AGN.invSub=null; } }
  function agInviteDecline(x){ try{ AGN.M.remove(agR('agent/invites/'+agMyUid()+'/'+x.tid)); }catch(e){} }
  function agInviteBanner(){ const b=el('agInvite'); if(!b) return; const x=AGN.inv[0]; if(!x || AGR.introOn){ b.classList.add('hidden'); return; }
    b.classList.remove('hidden'); b.innerHTML=agI('p4')+'<span><b>@'+musEsc(x.from)+'</b> lädt dich zum Agent <b>„'+musEsc(x.name||'?')+'“</b> ein!</span><button class="agB green" id="agInvY">Beitreten</button><button class="agB" id="agInvN">'+agI('close','sm')+'</button>';
    el('agInvY').onclick=()=>{ b.classList.add('hidden'); agInviteAccept(x); }; el('agInvN').onclick=()=>{ agInviteDecline(x); b.classList.add('hidden'); }; }
  // ---------- Intro: „DÖNERGAME presents … YOUR AGENT …“ mit epischer Musik (WebAudio, selbst erzeugt) ----------
  const AGI={timers:[], mus:null};
  function agEpicMusic(){
    if(!soundOn) return null; let c; try{ c=ctx(); if(c.state==='suspended') c.resume(); }catch(e){ return null; }
    const t0=c.currentTime+0.05, out=c.createGain(); out.gain.value=0.0001; out.gain.exponentialRampToValueAtTime(0.55,t0+0.3);
    const comp=c.createDynamicsCompressor(); out.connect(comp); comp.connect(c.destination);
    const noiseBuf=(()=>{ const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; return b; })();
    const nodes=[]; const keep=n=>{ nodes.push(n); return n; };
    const hz=n=>440*Math.pow(2,(n-69)/12);
    const drum=(t,big)=>{ const o=keep(c.createOscillator()), g=c.createGain(); o.type='sine'; o.frequency.setValueAtTime(big?110:140,t); o.frequency.exponentialRampToValueAtTime(38,t+0.45); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(big?1.0:0.7,t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t+(big?1.2:0.7)); o.connect(g); g.connect(out); o.start(t); o.stop(t+1.3);
      const n=keep(c.createBufferSource()), f=c.createBiquadFilter(), ng=c.createGain(); n.buffer=noiseBuf; f.type='lowpass'; f.frequency.value=big?900:600; ng.gain.setValueAtTime(big?0.55:0.35,t); ng.gain.exponentialRampToValueAtTime(0.0001,t+0.3); n.connect(f); f.connect(ng); ng.connect(out); n.start(t); n.stop(t+0.4); };
    const brass=(notes,t,dur,vol,bright)=>notes.forEach(m=>[-7,7].forEach(det=>{ const o=keep(c.createOscillator()), f=c.createBiquadFilter(), g=c.createGain(); o.type='sawtooth'; o.frequency.value=hz(m); o.detune.value=det;
      f.type='lowpass'; f.Q.value=2; f.frequency.setValueAtTime(250,t); f.frequency.linearRampToValueAtTime(bright||1600,t+Math.min(1.2,dur*0.6)); f.frequency.linearRampToValueAtTime(500,t+dur);
      g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+Math.min(0.7,dur*0.4)); g.gain.setValueAtTime(vol,t+dur-0.35); g.gain.linearRampToValueAtTime(0.0001,t+dur); o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t+dur+0.05); }));
    const choir=(notes,t,dur)=>notes.forEach(m=>{ const o=keep(c.createOscillator()), lfo=keep(c.createOscillator()), lg=c.createGain(), g=c.createGain(); o.type='triangle'; o.frequency.value=hz(m); lfo.frequency.value=5.2; lg.gain.value=hz(m)*0.012; lfo.connect(lg); lg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.06,t+0.8); g.gain.linearRampToValueAtTime(0.0001,t+dur); o.connect(g); g.connect(out); o.start(t); lfo.start(t); o.stop(t+dur+0.05); lfo.stop(t+dur+0.05); });
    const whoosh=(t,dur)=>{ const n=keep(c.createBufferSource()), f=c.createBiquadFilter(), g=c.createGain(); n.buffer=noiseBuf; n.loop=true; f.type='bandpass'; f.Q.value=3; f.frequency.setValueAtTime(250,t); f.frequency.exponentialRampToValueAtTime(5000,t+dur); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.35,t+dur); g.gain.exponentialRampToValueAtTime(0.0001,t+dur+0.08); n.connect(f); f.connect(g); g.connect(out); n.start(t); n.stop(t+dur+0.1); };
    const crash=t=>{ const n=keep(c.createBufferSource()), f=c.createBiquadFilter(), g=c.createGain(); n.buffer=noiseBuf; f.type='highpass'; f.frequency.value=3500; g.gain.setValueAtTime(0.3,t); g.gain.exponentialRampToValueAtTime(0.0001,t+2.2); n.connect(f); f.connect(g); g.connect(out); n.start(t); n.stop(t+2.3); };
    // Ablauf (Sekunden): dunkler Anfang – Spannung – großer Schlag beim Logo
    brass([33,45],t0+0.2,8.2,0.05,500);
    drum(t0+0.35,true); brass([45,48,52],t0+0.4,2.7,0.07,1200);
    drum(t0+2.95,true); drum(t0+3.35); brass([41,45,48],t0+3.0,2.1,0.08,1500);
    drum(t0+4.6); drum(t0+4.8); drum(t0+4.95); whoosh(t0+4.3,1.1);
    drum(t0+5.45,true); crash(t0+5.45); brass([45,52,57,60,64],t0+5.45,2.9,0.085,2600); choir([69,72,76],t0+5.5,2.8);
    drum(t0+6.6); drum(t0+7.0,true);
    return {stop:()=>{ try{ out.gain.cancelScheduledValues(c.currentTime); out.gain.setValueAtTime(out.gain.value||0.3,c.currentTime); out.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+0.35); }catch(e){} setTimeout(()=>{ nodes.forEach(n=>{ try{ n.stop(); }catch(e){} }); try{ out.disconnect(); }catch(e){} },450); }};
  }
  function agIntroStop(){ AGI.timers.forEach(clearTimeout); AGI.timers=[]; if(AGI.mus){ AGI.mus.stop(); AGI.mus=null; } AGR.introOn=false; const x=el('agIntro'); if(x) x.remove(); }
  function agIntro(done){
    const root=el('agRoot'); if(!root){ done(); return; } AGR.introOn=true;
    root.insertAdjacentHTML('beforeend','<div class="agIntro" id="agIntro"><div class="agInA"><b>DÖNERGAME</b><small>presents</small></div><div class="agInB">YOUR AGENT<i>.</i><i>.</i><i>.</i></div>'+
      '<div class="agInC"><div class="agInLogo">'+agI('box')+'</div><b>OWN AGENT</b><small>Kaufen · QC · Packen · Versenden</small></div><div class="agInFlash"></div><div class="agInSkip">Tippen zum Überspringen</div></div>');
    const x=el('agIntro'); AGI.mus=agEpicMusic(); let fin=false;
    const end=()=>{ if(fin) return; fin=true; AGI.timers.forEach(clearTimeout); AGI.timers=[]; x.classList.add('out'); const m=AGI.mus; AGI.mus=null; if(m) setTimeout(()=>m.stop(),900); setTimeout(()=>{ AGR.introOn=false; x.remove(); agInviteBanner&&agInviteBanner(); done(); },650); };
    const at=(ms,f)=>AGI.timers.push(setTimeout(f,ms));
    at(250,()=>x.classList.add('p1')); at(2850,()=>x.classList.add('p2')); at(5400,()=>x.classList.add('p3')); at(8300,end);
    x.onclick=()=>{ if(AGI.mus){ AGI.mus.stop(); AGI.mus=null; } end(); };
  }
  // ---------- Agent erstellen ----------
  const AG_SUGG=['hettobuy','logobuy','hugobuy','dönerbuy','blitzbuy','nordbuy','kingbuy','bossbuy','turbobuy','goldbuy'];
  function agCreateScreen(first){
    const root=el('agRoot'); if(!root) return; const old=el('agMake'); if(old) old.remove(); agTutStop(true);
    const sug=AG_SUGG.slice().sort(()=>Math.random()-0.5).slice(0,4), online=mpReady(); let kind='solo';
    root.insertAdjacentHTML('beforeend','<div class="agMake" id="agMake"><div class="agMakeC">'+(first?'':'<button class="agPX" id="agMkX">'+agI('close')+'</button>')+
      '<div class="agMakeT"><small>'+(first?'Willkommen bei Own Agent':'Agent '+(ag.slots.length+1)+'/'+AG_MAXSLOTS)+'</small><b>YOUR AGENT…</b></div>'+
      '<label class="agLbl">Wie soll dein Agent heißen?</label><input id="agMkName" maxlength="16" placeholder="z. B. hettobuy" autocomplete="off" spellcheck="false">'+
      '<div class="agChips">'+sug.map(n=>'<button data-sug="'+n+'">'+n+'</button>').join('')+'</div><p class="agErr" id="agMkErr"></p>'+
      '<label class="agLbl">Wie willst du spielen?</label><div class="agKinds"><button data-kind="solo" class="on">'+agI('player')+'<b>Allein</b><small>Dein eigener Agent, geht auch offline</small></button>'+
      '<button data-kind="team"'+(online?'':' class="dis"')+'>'+agI('p4')+'<b>Mit Freunden</b><small>'+(online?'Team bis 4 Spieler – alle können jederzeit weiterspielen':'Online-Konto (@username) nötig')+'</small></button></div>'+
      '<button class="agBtn green big" id="agMkGo">'+agI('check','sm')+' Agent gründen!</button></div></div>');
    const nm=el('agMkName'), err=el('agMkErr'); setTimeout(()=>{ try{ nm.focus(); }catch(e){} },300);
    el('agMake').querySelectorAll('[data-sug]').forEach(b=>b.onclick=()=>{ nm.value=b.dataset.sug; err.textContent=''; agSnd('tap'); });
    el('agMake').querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{ if(b.dataset.kind==='team' && !online){ err.textContent='Für Team-Agents brauchst du ein Online-Konto mit @username (Einstellungen → Online-Konto).'; agSnd('err'); return; } kind=b.dataset.kind; el('agMake').querySelectorAll('[data-kind]').forEach(x=>x.classList.toggle('on',x===b)); agSnd('tap'); });
    if(el('agMkX')) el('agMkX').onclick=()=>{ el('agMake').remove(); if(!AGR.ready) agEnterSlot(ag.cur); };
    let busy=false;
    el('agMkGo').onclick=async()=>{ if(busy) return; const n=(nm.value||'').trim(), e=agNameOk(n); if(e){ err.textContent=e; agSnd('err'); return; } if(ag.slots.length>=AG_MAXSLOTS){ err.textContent='Du hast schon '+AG_MAXSLOTS+' Agents.'; return; }
      busy=true; el('agMkGo').textContent='⏳ Wird gegründet …';
      try{ let slot; if(kind==='team') slot=await agTeamCreate(n); else slot={id:agNewId(), kind:'solo', name:n, w:agWorldDefault(n)};
        try{ agTeamLeave(true); }catch(e){} ag.slots.push(slot); const i=ag.slots.length-1; try{ saveCurrentAccount(); }catch(e){} el('agMake').remove(); agEnterSlot(i); showToast('🎉 Agent „'+n+'“ gegründet!'); agSnd('win');
      }catch(x){ busy=false; el('agMkGo').innerHTML=agI('check','sm')+' Agent gründen!'; err.textContent=(x&&x.message)||String(x); agSnd('err'); } };
  }
  // Alter Spielstand ohne Namen
  function agNameScreen(i){
    const root=el('agRoot'); const s=ag.slots[i]; if(!root||!s) return;
    root.insertAdjacentHTML('beforeend','<div class="agMake" id="agMake"><div class="agMakeC"><div class="agMakeT"><small>Neu: Agents mit Namen</small><b>YOUR AGENT…</b></div><p class="agP">Dein Lager bleibt wie es ist – es braucht nur noch einen <b>Namen</b>.</p>'+
      '<input id="agMkName" maxlength="16" placeholder="z. B. hettobuy" autocomplete="off" spellcheck="false"><p class="agErr" id="agMkErr"></p><button class="agBtn green big" id="agMkGo">'+agI('check','sm')+' Speichern</button></div></div>');
    el('agMkGo').onclick=()=>{ const n=(el('agMkName').value||'').trim(), e=agNameOk(n); if(e){ el('agMkErr').textContent=e; agSnd('err'); return; } s.name=n; s.w.nm=n; try{ saveCurrentAccount(); }catch(e){} el('agMake').remove(); agSnd('win'); agEnterSlot(i); };
  }
  // ---------- Tutorial mit Pfeilen (nur im Solo-Agent) ----------
  const AGT={on:false, i:0, again:false};
  const agTutH=()=>{ const W=agW(); return W?W.hands[AGR.uid]||null:null; };
  const agTutOrder=W=>W.orders.find(o=>o.id==='tut');
  const agShelfFor=(W,p,want)=>{ let best=null, bd=1e9; W.shelves.forEach(s=>{ const ok=want==='has'?s.b.some(b=>b&&b.p===p&&b.n>0):s.b.some(b=>!b||(b.p===p&&b.n<AG_BOX)); if(!ok) return; const d=Math.hypot(s.x+0.5-AGR.me.x,s.z+0.5-AGR.me.z); if(d<bd){ bd=d; best=s; } }); return best?{x:best.x+0.5,z:best.z+0.5,y:2.3}:null; };
  const AG_TUT=[
    {txt:'Geh zum <b>Computer</b> im Büro (oben rechts) und tippe auf „Computer“.', tgt:()=>({x:21.5,z:3.3,y:2.3}), done:()=>AGR.panel==='os'},
    {txt:'Öffne <b>Wang Logistics</b> und kauf <b>1 Karton T-Shirts</b>.', tgt:()=>AGR.panel==='os'?null:{x:21.5,z:3.3,y:2.3}, hi:()=>AGR.panel!=='os'?null:AGR.os.top==='wang'?'[data-tut="buy-tee"]':'[data-tut="ico-wang"]',
      done:W=>W.trucks.length>0||W.dock.length>0||W.shelves.some(s=>s.b.some(Boolean))},
    {txt:'Der LKW ist unterwegs! Schließ den Computer, geh zum <b>Wareneingang</b> und nimm den Karton.', tgt:W=>W.dock.length||W.trucks.length?{x:3.5,z:2.5,y:2.0}:null, hi:()=>AGR.panel==='os'?'#agOsOff':null, go:W=>W.trucks.forEach(t=>{ t.at=Math.min(t.at,Date.now()+6000); }),
      done:W=>{ const H=agTutH(); return (H&&H.k==='box')||W.shelves.some(s=>s.b.some(Boolean)); }},
    {txt:'Bring den Karton zu einem <b>Regal</b> und tippe auf „Einlagern“.', tgt:W=>{ const H=agTutH(); return H&&H.k==='box'?agShelfFor(W,H.p,'free'):null; }, done:W=>W.shelves.some(s=>s.b.some(Boolean)) && !(agTutH()&&agTutH().k==='box')},
    {txt:'Zurück zum <b>Computer</b> → <b>Agent-Shop</b>: Stell <b>T-Shirts</b> online.', tgt:()=>AGR.panel==='os'?null:{x:21.5,z:3.3,y:2.3}, hi:()=>AGR.panel!=='os'?null:AGR.os.top==='shop'?'[data-tut="lst-tee"]':'[data-tut="ico-shop"]',
      done:W=>Object.keys(W.listings).length>0},
    {txt:'Ein Kunde hat bestellt! Tippe auf <b>Aufträge</b> und dann auf „Übernehmen“.', hi:()=>AGR.panel==='os'?'[data-aord]':AGR.panel==='orders'?'[data-aord]':'#agBOrders', done:W=>!!W.act[AGR.uid]||W.orders.some(o=>o.st!=='open')||W.track.length>0, go:W=>{ if(!agTutOrder(W) && !W.orders.length){ const p=W.listings.tee!==undefined?'tee':Object.keys(W.listings)[0]; W.orders.push({id:'tut', cust:'lena_k', items:{[p]:2}, val:2*(W.listings[p]||AG_PK[p].sell), at:Date.now(), due:Date.now()+10*60000, st:'open', got:{}}); showToast('🛍️ Neue Bestellung von @lena_k!'); agSnd('coin'); } }},
    {txt:'Hol die Ware aus dem <b>Regal</b> („Für Auftrag nehmen“).', tgt:W=>{ const o=W.orders.find(x=>x.id===W.act[AGR.uid]); if(!o) return null; const need=agOrderNeed(o), p=Object.keys(need).find(k=>need[k]>0); return p?agShelfFor(W,p,'has'):null; },
      done:W=>{ const H=agTutH(); if(H&&H.k==='items'&&H.order){ const o=W.orders.find(x=>x.id===H.order); return o&&agOrderReady(o); } return W.orders.some(o=>o.st!=='open')||W.track.length>0; }},
    {txt:'Ab zum <b>QC-Tisch</b>: Mach 2 Fotos, wenn die Ware mittig im Rahmen liegt.', tgt:()=>AGR.panel?null:{x:22.5,z:9.5,y:2.4}, done:W=>W.orders.some(o=>o.st==='qc'||o.st==='packed'||o.st==='ship')||W.track.length>0},
    {txt:'Jetzt am <b>Pack-Tisch</b> einpacken: Karton wählen, zukleben, Sticker drauf.', tgt:()=>AGR.panel?null:{x:22.5,z:13.5,y:2.4}, done:W=>{ const H=agTutH(); return (H&&H.k==='parcel')||W.track.length>0; }},
    {txt:'Bring das Paket zur <b>DHL-Abgabe</b>.', tgt:()=>({x:23.9,z:18.5,y:2.8}), done:W=>W.track.length>0}
  ];
  function agTutStart(again){ if(AGR.mode!=='solo'||!agW()) return; AGT.on=true; AGT.again=!!again; AGT.i=again?0:(ag.tutI||0); AGT.went={}; agTutRender(); agTutCheck(); }
  function agTutStop(silent){ AGT.on=false; const b=el('agTut'); if(b){ b.classList.add('hidden'); b.innerHTML=''; } const a=el('agTutArr'); if(a) a.classList.add('hidden'); document.querySelectorAll('#agRoot .agHi').forEach(x=>x.classList.remove('agHi')); }
  function agTutRender(){ const b=el('agTut'); if(!b||!AGT.on) return; const st=AG_TUT[AGT.i]; if(!st) return;
    b.classList.remove('hidden'); b.innerHTML='<div class="agTutTop"><b>Tutorial '+(AGT.i+1)+'/'+AG_TUT.length+'</b><i><u style="width:'+Math.round(AGT.i/AG_TUT.length*100)+'%"></u></i><button id="agTutSkip">Überspringen</button></div><p>'+st.txt+'</p>';
    el('agTutSkip').onclick=()=>{ agTutStop(); ag.tutDone=1; ag.tutI=0; showToast('Tutorial übersprungen – Hilfe gibt es immer beim ❓'); try{ saveCurrentAccount(); }catch(e){} }; }
  function agTutCheck(){ if(!AGT.on) return; const W=agW(); if(!W||AGR.mode!=='solo'){ agTutStop(); return; } let moved=false;
    while(AGT.on && AG_TUT[AGT.i] && AG_TUT[AGT.i].done(W)){ AGT.i++; ag.tutI=AGT.i; moved=true; }
    if(AGT.i>=AG_TUT.length){ agTutDone(); return; }
    const cur=AG_TUT[AGT.i]; if(cur.go && !AGT.went[AGT.i]){ AGT.went[AGT.i]=1; cur.go(W); AGR.dirty=true; }
    if(moved){ agTutRender(); agSnd('coin'); }
    const hs=cur.hi?cur.hi():null; document.querySelectorAll('#agRoot .agHi').forEach(x=>{ if(!hs||!x.matches(hs)) x.classList.remove('agHi'); }); if(hs){ const t=document.querySelector('#agRoot '+hs); if(t) t.classList.add('agHi'); } }
  function agTutHi(rootEl){ if(!AGT.on) return; const cur=AG_TUT[AGT.i]; const hs=cur&&cur.hi?cur.hi():null; if(!hs) return; const t=rootEl.querySelector(hs)||document.querySelector('#agRoot '+hs); if(t) t.classList.add('agHi'); }
  function agTutDone(){ const W=agW(); const first=!ag.tutDone && !AGT.again; agTutStop(); ag.tutDone=1; ag.tutI=0; if(first && W){ W.ac+=250; }
    try{ saveCurrentAccount(); }catch(e){} agSnd('win'); const p=el('agPanel'); if(!p) return; AGR.panel='done'; p.classList.remove('hidden');
    p.innerHTML='<div class="agPCard win"><div class="agWinBig">'+agI('trophy','huge')+'</div><h3 class="c">Geschafft, Agent!</h3><p class="agP c">Du hast deinen ersten Auftrag komplett erledigt. Sobald DHL zustellt, kommt das Geld.'+(first?'<br><b class="gold">+250 AC Startbonus</b>':'')+'</p>'+
      '<div class="agTips"><div>'+agI('coin')+'<span><b>Kauf-Knöpfe</b> am Boden: Geldmaschinen &amp; Upgrades</span></div><div>'+agI('player')+'<span><b>Mitarbeiter</b> machen die Arbeit für dich</span></div><div>'+agI('p4')+'<span><b>Team-Agent</b> mit Freunden: Computer → Einstellungen</span></div></div><button class="agBtn green big" id="agTutOk">Los geht’s!</button></div>';
    el('agTutOk').onclick=()=>agPanelClose(); }
  function agTutWorldTarget(){ if(!AGT.on) return null; const W=agW(), st=AG_TUT[AGT.i]; if(!W||!st||!st.tgt) return null; try{ return st.tgt(W); }catch(e){ return null; } }
  // Pfeil am Bildschirmrand, wenn das Ziel nicht zu sehen ist
  function agTutArrow(ta){ const a=el('agTutArr'); if(!a) return; if(!ta||!AGR.view||!AGR.view.proj||AGR.panel){ a.classList.add('hidden'); return; } const p=AGR.view.proj(ta.x,1.2,ta.z), sz=AGR.view.size(), w=sz[0], h=sz[1], m=48;
    if(p && p[0]>m && p[0]<w-m && p[1]>110 && p[1]<h-150){ a.classList.add('hidden'); return; }
    let dx, dy; if(p){ dx=p[0]-w/2; dy=p[1]-h/2; } else { const me=AGR.me, cam=AGR.view.cam; const vx=ta.x-me.x, vz=ta.z-me.z; const fx=-Math.sin(cam.yaw), fz=-Math.cos(cam.yaw), rx=Math.cos(cam.yaw), rz=-Math.sin(cam.yaw); dx=vx*rx+vz*rz; dy=-(vx*fx+vz*fz); }
    const ang=Math.atan2(dy,dx), k=Math.min((w/2-m)/Math.max(1e-3,Math.abs(Math.cos(ang))),(h/2-m-60)/Math.max(1e-3,Math.abs(Math.sin(ang))));
    a.classList.remove('hidden'); a.style.transform='translate('+(w/2+Math.cos(ang)*k-26).toFixed(0)+'px,'+(h/2+Math.sin(ang)*k-26).toFixed(0)+'px) rotate('+(ang*180/Math.PI).toFixed(0)+'deg)'; }
