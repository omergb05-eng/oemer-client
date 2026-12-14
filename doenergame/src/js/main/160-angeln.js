  // ================= Angeln =================
  const RE_BAIT=250;
  const RE_RODS=[{n:'Bambus',p:0},{n:'Carbon',p:25000},{n:'Profi',p:150000},{n:'Meister',p:1000000},{n:'Legendär',p:7500000}];
  const RE_RAR={junk:{n:'Müll',c:'#9aa3b2',w:5.4,s:.3}, common:{n:'Gewöhnlich',c:'#cfd8e3',w:55,s:.6}, uncommon:{n:'Selten',c:'#5fd38a',w:25,s:.8}, rare:{n:'Rar',c:'#4fa3ff',w:11,s:1}, epic:{n:'Episch',c:'#b07bff',w:3,s:1.3}, legendary:{n:'Legendär',c:'#ffcf3a',w:.6,s:1.6}};
  const RE_FISH=[
    {k:'sardine',n:'Sardine',i:'🐟',r:'common',w:['sea','harbor','reef'],v:[120,400],kg:[.1,.3],hue:180},
    {k:'mackerel',n:'Makrele',i:'🐟',r:'common',w:['sea','harbor'],v:[200,600],kg:[.3,1],hue:140},
    {k:'perch',n:'Barsch',i:'🐟',r:'common',w:['lake'],v:[150,500],kg:[.2,1],hue:60},
    {k:'carp',n:'Karpfen',i:'🐟',r:'common',w:['lake'],v:[250,800],kg:[1,6],hue:20},
    {k:'mullet',n:'Meeräsche',i:'🐟',r:'common',w:['harbor'],v:[200,600],kg:[.5,2],hue:200},
    {k:'clown',n:'Clownfisch',i:'🐠',r:'common',w:['reef'],v:[300,700],kg:[.1,.2],hue:0},
    {k:'dorade',n:'Dorade',i:'🐠',r:'uncommon',w:['sea','reef'],v:[1000,3000],kg:[.5,2],hue:300},
    {k:'trout',n:'Forelle',i:'🐟',r:'uncommon',w:['lake'],v:[1000,2500],kg:[.5,3],hue:330},
    {k:'puffer',n:'Kugelfisch',i:'🐡',r:'uncommon',w:['reef','sea'],v:[1500,4000],kg:[.3,1.5],hue:0},
    {k:'crab',n:'Krabbe',i:'🦀',r:'uncommon',w:['harbor','reef'],v:[800,2500],kg:[.3,1.2],hue:0},
    {k:'zander',n:'Zander',i:'🐟',r:'uncommon',w:['lake'],v:[1500,4000],kg:[1,5],hue:100},
    {k:'tuna',n:'Thunfisch',i:'🐟',r:'rare',w:['sea'],v:[8000,25000],kg:[20,120],hue:230},
    {k:'pike',n:'Hecht',i:'🐟',r:'rare',w:['lake'],v:[6000,18000],kg:[3,15],hue:90},
    {k:'squid',n:'Tintenfisch',i:'🦑',r:'rare',w:['sea','harbor'],v:[7000,20000],kg:[1,8],hue:0},
    {k:'lobster',n:'Hummer',i:'🦞',r:'rare',w:['reef','harbor'],v:[10000,30000],kg:[1,5],hue:0},
    {k:'octo',n:'Oktopus',i:'🐙',r:'epic',w:['reef','harbor'],v:[40000,100000],kg:[3,20],hue:0},
    {k:'catfish',n:'Wels',i:'🐟',r:'epic',w:['lake'],v:[30000,80000],kg:[20,80],hue:30},
    {k:'sword',n:'Schwertfisch',i:'🐟',r:'epic',w:['sea'],v:[50000,120000],kg:[50,250],hue:250},
    {k:'shark',n:'Hai',i:'🦈',r:'legendary',w:['sea','reef'],v:[250000,600000],kg:[100,600],hue:0},
    {k:'giantcat',n:'Riesenwels',i:'🐟',r:'legendary',w:['lake'],v:[200000,500000],kg:[80,150],hue:10},
    {k:'golddoener',n:'Goldener Döner-Fisch',i:'🐟',r:'legendary',w:['sea','lake','reef','harbor'],v:[500000,800000],kg:[1,3],hue:45, gold:true},
    {k:'boot',n:'Alter Stiefel',i:'👢',r:'junk',w:['sea','lake','reef','harbor'],v:[0,0],kg:[.5,1],hue:0},
    {k:'can',n:'Blechdose',i:'🥫',r:'junk',w:['sea','lake','reef','harbor'],v:[5,20],kg:[.1,.2],hue:0},
    {k:'bottle',n:'Flaschenpost',i:'📜',r:'junk',w:['sea','reef','harbor'],v:[1000,15000],kg:[.3,.5],hue:0}
  ];
  function reFishState(){ re.fish=re.fish||{}; const F=re.fish; F.rod=Math.max(1,Math.min(5,F.rod||1)); F.caught=F.caught||{}; F.total=F.total||0; F.earned=F.earned||0; return F; }
  function reFishRoll(water){
    const F=reFishState(), L=F.rod-1, mult={rare:1+0.25*L, epic:1+0.35*L, legendary:1+0.5*L};
    const pool=RE_FISH.filter(f=>f.w.includes(water)); let tot=0; const ws=pool.map(f=>{ const n=pool.filter(x=>x.r===f.r).length; const w=RE_RAR[f.r].w*(mult[f.r]||1)/n; tot+=w; return w; });
    let x=Math.random()*tot; for(let i=0;i<pool.length;i++){ x-=ws[i]; if(x<=0) return pool[i]; } return pool[0];
  }
  function reFishOpen(a){
    if(!reIsAt(a.x,a.y,30)){ showToast('🎣 Fahr erst zum Angelplatz'); return; }
    const F=reFishState(), S={ph:'idle', t:0, a, bob:[0,0], fish:null, p:0, ten:0, hold:false, jerk:0, last:0, msg:'', wait:0, biteT:0, splash:[]};
    const water={sea:['#1c7fc4','#0b4a86'], lake:['#2e8fc9','#145c8f'], reef:['#33c3d6','#0f7ea6'], harbor:['#2b6f93','#163f5c']}[a.water];
    const f=reFullOpen('fish', reTopBar('🎣 '+musEsc(a.n), 'Köder '+fmtMoney(RE_BAIT)+' € · Angel: <span id="fiRod">'+RE_RODS[F.rod-1].n+'</span>')+
      '<div class="fiStage" id="fiStage"><canvas id="fiCv"></canvas><div class="fiMsg" id="fiMsg"></div><div class="fiTension hidden" id="fiTen"><i><b id="fiTenB"></b></i><span>Spannung</span><i class="prog"><b id="fiProgB"></b></i><span>Fortschritt</span></div><div class="fiCard hidden" id="fiCard"></div></div>'+
      '<div class="fiFoot"><button class="reBtn" id="fiUp"></button><button class="fiBig" id="fiBtn">🎣 Auswerfen</button><button class="reBtn" id="fiBook">📖</button></div>');
    rePresence('fish');
    const cv=el('fiCv'); let W=360, H=420, g=null, raf=0;
    const size=()=>{ const st=el('fiStage'); W=st.clientWidth; H=st.clientHeight; g=reFitCanvas(cv, W, H); };
    const upBtn=()=>{ const nx=RE_RODS[F.rod]; el('fiUp').innerHTML=nx?'⬆️ '+nx.n+'<small>'+fmtMoney(nx.p)+' €</small>':'🏅 Max'; el('fiUp').disabled=!nx; el('fiRod').textContent=RE_RODS[F.rod-1].n; };
    const btn=(t,cls)=>{ const b=el('fiBtn'); b.innerHTML=t; b.className='fiBig'+(cls?' '+cls:''); };
    const msg=t=>{ const m=el('fiMsg'); m.textContent=t; m.classList.toggle('show', !!t); };
    const horizon=()=>H*0.32;
    const target=()=>[W*(0.35+Math.random()*0.3), horizon()+ (H-horizon())*(0.25+Math.random()*0.3)];
    const draw=(t)=>{
      if(!g) return; const hz=horizon(), hr=new Date().getHours(), night=hr<6||hr>=21, eve=hr>=18&&hr<21;
      const sk=g.createLinearGradient(0,0,0,hz); sk.addColorStop(0,night?'#0b1030':eve?'#ff8a5c':'#5ec2ff'); sk.addColorStop(1,night?'#2a1b4f':eve?'#ffd29a':'#cdeeff'); g.fillStyle=sk; g.fillRect(0,0,W,hz);
      g.fillStyle=night?'#fff6d6':'#fff2a8'; g.beginPath(); g.arc(W*0.78,hz*0.45,night?14:20,0,Math.PI*2); g.fill();
      g.fillStyle='rgba(255,255,255,.8)'; [[.2,.3],[.55,.18]].forEach(([x,y],i)=>{ const cx=((x*W+t*0.01*(i+1))%(W+80))-40; g.beginPath(); g.ellipse(cx,hz*y,30,9,0,0,Math.PI*2); g.ellipse(cx+18,hz*y-5,20,8,0,0,Math.PI*2); g.fill(); });
      if(a.water==='lake'){ g.fillStyle='#3f7d3a'; g.beginPath(); g.moveTo(0,hz); for(let x=0;x<=W;x+=20) g.lineTo(x,hz-10-Math.sin(x*0.05)*8); g.lineTo(W,hz); g.fill(); }
      else if(a.water==='harbor'){ g.fillStyle='#4a5568'; for(let i=0;i<6;i++) g.fillRect(i*W/6+8,hz-14-((i*7)%10),W/6-14,14+((i*7)%10)); }
      const wg=g.createLinearGradient(0,hz,0,H); wg.addColorStop(0,water[0]); wg.addColorStop(1,water[1]); g.fillStyle=wg; g.fillRect(0,hz,W,H-hz);
      g.strokeStyle='rgba(255,255,255,.18)'; g.lineWidth=1.2; for(let k=0;k<14;k++){ const y=hz+12+k*(H-hz)/14, off=(t*0.02*(1+k*0.1))%40; g.beginPath(); for(let x=-40+off;x<W;x+=40){ g.moveTo(x,y); g.quadraticCurveTo(x+10,y-3,x+20,y); } g.stroke(); }
      // Fisch-Schatten
      if(S.ph==='wait'||S.ph==='bite'){ const p=Math.min(1,(t-S.t)/Math.max(1,S.wait)); const sx=S.bob[0]+Math.cos(t/400)*40*(1-p), sy=S.bob[1]+18+Math.sin(t/500)*12*(1-p); g.fillStyle='rgba(0,20,40,.25)'; g.beginPath(); g.ellipse(sx,sy,16,6,0,0,Math.PI*2); g.fill(); }
      // Steg
      g.fillStyle='#8a5a2b'; g.fillRect(0,H-46,W,46); g.fillStyle='#a8743c'; for(let x=0;x<W;x+=22) g.fillRect(x+1,H-46,20,44); g.fillStyle='rgba(0,0,0,.2)'; g.fillRect(0,H-46,W,4);
      // Rute & Schnur
      const rx=W*0.5, ry=H-40, tipX=W*0.5+40, tipY=H*0.52; g.strokeStyle='#3b2a1a'; g.lineWidth=4; g.beginPath(); g.moveTo(rx,ry); g.quadraticCurveTo(rx+10,(ry+tipY)/2,tipX,tipY); g.stroke();
      if(S.ph!=='idle'){ let bx=S.bob[0], by=S.bob[1];
        if(S.ph==='cast'){ const k=Math.min(1,(t-S.t)/600); bx=tipX+(S.bob[0]-tipX)*k; by=tipY+(S.bob[1]-tipY)*k-Math.sin(k*Math.PI)*80; }
        if(S.ph==='wait') by+=Math.sin(t/300)*1.5+(Math.random()<0.02?3:0);
        if(S.ph==='bite') by+=4+Math.sin(t/40)*3;
        if(S.ph==='reel'){ bx=S.bob[0]+(tipX-S.bob[0])*S.p/140; by=S.bob[1]+(tipY+60-S.bob[1])*S.p/160+Math.sin(t/60)*S.ten*0.04; }
        g.strokeStyle=S.ph==='reel'&&S.ten>75?'rgba(255,90,90,.9)':'rgba(255,255,255,.75)'; g.lineWidth=1; g.beginPath(); g.moveTo(tipX,tipY); g.quadraticCurveTo((tipX+bx)/2,Math.max(tipY,by)-20+(S.ph==='reel'?-S.ten*0.2:20),bx,by); g.stroke();
        g.fillStyle='#fff'; g.beginPath(); g.arc(bx,by,6,0,Math.PI*2); g.fill(); g.fillStyle='#ff3b30'; g.beginPath(); g.arc(bx,by,6,Math.PI,0); g.fill();
        if(S.ph==='bite'){ g.fillStyle='#ffd60a'; g.font='900 26px system-ui'; g.textAlign='center'; g.fillText('!',bx,by-16); }
        if(S.ph==='bite'||S.ph==='reel'){ g.strokeStyle='rgba(255,255,255,.5)'; g.lineWidth=1.5; const rr=(t/8)%24; g.beginPath(); g.ellipse(bx,by+3,8+rr,3+rr*0.3,0,0,Math.PI*2); g.stroke(); }
      }
      S.splash=S.splash.filter(p=>{ p.x+=p.vx; p.y+=p.vy; p.vy+=0.25; p.l--; g.fillStyle='rgba(255,255,255,'+(p.l/30)+')'; g.fillRect(p.x,p.y,3,3); return p.l>0; });
    };
    const splash=(x,y,n)=>{ for(let i=0;i<n;i++) S.splash.push({x,y,vx:(Math.random()-0.5)*4,vy:-Math.random()*4-1,l:30}); };
    const tick=t=>{
      const dt=S.last?Math.min(0.05,(t-S.last)/1000):0.016; S.last=t;
      if(S.ph==='cast' && t-S.t>600){ S.ph='wait'; S.t=t; S.wait=2500+Math.random()*(6500-F.rod*700); splash(S.bob[0],S.bob[1],10); msg('Warten …'); btn('⏳ Warten …','wait'); }
      else if(S.ph==='wait' && t-S.t>S.wait){ S.ph='bite'; S.t=t; S.biteT=1000+F.rod*120; S.fish=reFishRoll(a.water); splash(S.bob[0],S.bob[1],14); msg('Es beißt! JETZT ziehen!'); btn('❗ ZIEHEN!','hot'); if(navigator.vibrate) try{ navigator.vibrate(80); }catch(e){} }
      else if(S.ph==='bite' && t-S.t>S.biteT){ S.ph='idle'; msg('Zu langsam – der Fisch ist weg 🐟💨'); btn('🎣 Nochmal auswerfen'); sfxError(); }
      else if(S.ph==='reel'){
        const R=RE_RAR[S.fish.r], str=R.s, res=1+0.15*(F.rod-1);
        S.jerk-=dt; if(S.jerk<=0){ S.jerk=0.8+Math.random()*1.6; S.spike=0.35; }
        if(S.spike>0){ S.spike-=dt; S.ten+=55*str*dt/res; }
        if(S.hold){ S.p+=(26/(str*0.7+0.5))*dt*(1+0.1*(F.rod-1)); S.ten+=32*str*dt/res; }
        else { S.ten-=46*dt; S.p-=7*str*dt; }
        S.ten=Math.max(0,S.ten); el('fiTenB').style.width=Math.min(100,S.ten)+'%'; el('fiTenB').style.background=S.ten>80?'#ff4d6d':S.ten>55?'#ffb020':'#2bffa0'; el('fiProgB').style.width=Math.max(0,Math.min(100,S.p))+'%';
        if(S.ten>=100){ S.ph='idle'; el('fiTen').classList.add('hidden'); msg('💥 Schnur gerissen! Weniger fest ziehen.'); btn('🎣 Nochmal auswerfen'); sfxError(); }
        else if(S.p<=0){ S.ph='idle'; el('fiTen').classList.add('hidden'); msg('Der Fisch hat sich losgerissen …'); btn('🎣 Nochmal auswerfen'); sfxError(); }
        else if(S.p>=100){ S.ph='done'; el('fiTen').classList.add('hidden'); caught(); }
      }
      draw(t); raf=requestAnimationFrame(tick);
    };
    const caught=()=>{
      const fi=S.fish, R=RE_RAR[fi.r], kg=Math.round((fi.kg[0]+Math.random()*(fi.kg[1]-fi.kg[0]))*10)/10, val=Math.round(fi.v[0]+Math.random()*(fi.v[1]-fi.v[0])), isNew=!F.caught[fi.k];
      F.caught[fi.k]=(F.caught[fi.k]||0)+1; F.total++; if(kg>(F.best&&F.best[fi.k]||0)){ F.best=F.best||{}; F.best[fi.k]=kg; }
      msg(''); splash(W*0.5,H*0.55,20); fi.r==='legendary'||fi.r==='epic'?sfxWin():sfxCoin();
      const c=el('fiCard'); c.className='fiCard r-'+fi.r; c.innerHTML='<div class="fiRar" style="color:'+R.c+'">'+R.n.toUpperCase()+(isNew?' · NEU! 📖':'')+'</div><div class="fiEmoji'+(fi.gold?' gold':'')+'" style="filter:hue-rotate('+fi.hue+'deg)">'+fi.i+'</div><b>'+fi.n+'</b><small>'+kg.toLocaleString('de-DE')+' kg</small>'+
        '<div class="fiBtns">'+(val>0?'<button class="reBtn gold" id="fiSell">💰 Verkaufen +'+fmtMoney(val)+' €</button>':'<button class="reBtn" id="fiSell">🗑️ Wegwerfen</button>')+'</div>';
      let sold=false;
      el('fiSell').onclick=()=>{ if(sold) return; sold=true; if(val>0){ money=Math.round((money+val)*100)/100; F.earned+=val; logTx(val, 'Fisch verkauft: '+fi.n+' ('+a.n+')'); updateHud(); el('rfMoney').textContent=fmtMoney(money)+' €'; }
        c.className='fiCard hidden'; S.ph='idle'; btn('🎣 Auswerfen'); saveCurrentAccount(); };
      btn('✨ Gefangen!','wait'); saveCurrentAccount();
    };
    const press=()=>{
      if(S.ph==='idle'){ if(money<RE_BAIT){ showToast('❌ Kein Geld für Köder'); return; } money=Math.round((money-RE_BAIT)*100)/100; logTx(-RE_BAIT,'Köder ('+a.n+')'); updateHud(); el('rfMoney').textContent=fmtMoney(money)+' €';
        S.ph='cast'; S.t=performance.now(); S.bob=target(); msg(''); btn('🎣 …','wait'); sfxTap(); return; }
      if(S.ph==='bite'){ S.ph='reel'; S.p=22; S.ten=20; S.jerk=0.6; S.spike=0; el('fiTen').classList.remove('hidden'); msg('Gedrückt halten zum Kurbeln – nicht zu fest!'); btn('🌀 HALTEN zum Kurbeln','reel'); return; }
      if(S.ph==='wait'){ S.ph='idle'; msg('Zu früh gezogen – Köder weg 😅'); btn('🎣 Nochmal auswerfen'); }
    };
    const b=el('fiBtn');
    b.addEventListener('pointerdown', e=>{ e.preventDefault(); if(S.ph==='reel'){ S.hold=true; return; } press(); });
    const rel=()=>{ S.hold=false; }; b.addEventListener('pointerup', rel); b.addEventListener('pointercancel', rel); b.addEventListener('pointerleave', rel);
    el('fiUp').onclick=()=>{ const nx=RE_RODS[F.rod]; if(!nx) return; if(money<nx.p){ showToast('❌ Du brauchst '+fmtMoney(nx.p)+' €'); sfxError(); return; } money=Math.round((money-nx.p)*100)/100; logTx(-nx.p,'Angel gekauft: '+nx.n); updateHud(); F.rod++; upBtn(); el('rfMoney').textContent=fmtMoney(money)+' €'; sfxWin(); showToast('🎣 Neue Angel: '+nx.n+' – bessere Fische & stärkere Schnur'); saveCurrentAccount(); };
    el('fiBook').onclick=()=>reOpenModal('fishbook');
    el('rfBack').onclick=()=>{ if(S.ph==='reel'||S.ph==='bite'){ return; } rePresence(''); reFullClose(); };
    RE.fs=S; RE.fullStop=()=>cancelAnimationFrame(raf);
    upBtn(); requestAnimationFrame(()=>{ size(); raf=requestAnimationFrame(tick); });
  }