  // ================= Golf (solo & Duell) =================
  const RE_GOLF_FEE=2000, RE_GW=360, RE_GH=560, RE_GHOLES=3;
  function reGolfState(){ re.golf=re.golf||{}; const G=re.golf; G.rounds=G.rounds||0; G.wins=G.wins||0; G.best=G.best||0; G.hio=G.hio||0; return G; }
  function reGolfHole(seed, i){
    const r=reRng((seed*31+i*977+13)>>>0), tee=[RE_GW/2+(r()-0.5)*150, RE_GH-46], cup=[RE_GW/2+(r()-0.5)*190, 70+r()*50];
    const m1=[RE_GW/2+(r()-0.5)*220, RE_GH*0.66], m2=[RE_GW/2+(r()-0.5)*220, RE_GH*0.4], path=[tee,m1,m2,cup], fw=64+r()*24;
    let len=0; for(let k=1;k<path.length;k++) len+=reDist(path[k-1],path[k]);
    const bunk=[], trees=[]; const nb=1+Math.floor(r()*3);
    for(let k=0;k<nb;k++){ const seg=1+Math.floor(r()*2), a=path[seg], b=path[seg+1], t=0.3+r()*0.5, side=r()<.5?-1:1; bunk.push([a[0]+(b[0]-a[0])*t+side*(fw*0.45+r()*20), a[1]+(b[1]-a[1])*t, 14+r()*12]); }
    bunk.push([cup[0]+(r()<.5?-1:1)*(40+r()*10), cup[1]+12+r()*20, 12+r()*6]);
    const water = r()<0.6 ? [(m1[0]+m2[0])/2+(r()-0.5)*60, (m1[1]+m2[1])/2, 46+r()*50, 14+r()*10] : null;
    for(let k=0;k<5+Math.floor(r()*5);k++){ const x=20+r()*(RE_GW-40), y=150+r()*(RE_GH-260); let d=1e9; for(let s=1;s<path.length;s++){ d=Math.min(d, reSegDist([x,y],path[s-1],path[s])); } if(d>fw*0.6+14) trees.push([x,y,9+r()*6]); }
    return {tee, cup, path, fw, bunk, water, trees, par: len>430?4:3, seed, i};
  }
  function reSegDist(p,a,b){ const vx=b[0]-a[0], vy=b[1]-a[1], l=vx*vx+vy*vy, t=l?Math.max(0,Math.min(1,((p[0]-a[0])*vx+(p[1]-a[1])*vy)/l)):0; return Math.hypot(p[0]-(a[0]+vx*t), p[1]-(a[1]+vy*t)); }
  function reGolfSurf(Hh, x, y){
    if(Hh.water){ const [wx,wy,rx,ry]=Hh.water; if(((x-wx)/rx)**2+((y-wy)/ry)**2<1) return 'water'; }
    for(const b of Hh.bunk) if(Math.hypot(x-b[0],y-b[1])<b[2]) return 'sand';
    if(Math.hypot(x-Hh.cup[0],y-Hh.cup[1])<46) return 'green';
    for(let s=1;s<Hh.path.length;s++) if(reSegDist([x,y],Hh.path[s-1],Hh.path[s])<Hh.fw/2) return 'fair';
    return 'rough';
  }
  function reGolfDrawHole(g, Hh, t){
    g.fillStyle='#3f8a3a'; g.fillRect(0,0,RE_GW,RE_GH); for(let y=0;y<RE_GH;y+=28){ g.fillStyle='rgba(255,255,255,.035)'; g.fillRect(0,y,RE_GW,14); }
    const P=Hh.path; g.lineCap='round'; g.lineJoin='round';
    g.save(); g.globalAlpha=1;
    const stroke=(w,c)=>{ g.strokeStyle=c; g.lineWidth=w; g.beginPath(); g.moveTo(P[0][0],P[0][1]); for(let k=1;k<P.length;k++) g.lineTo(P[k][0],P[k][1]); g.stroke(); };
    stroke(Hh.fw+8,'#4f9a45'); stroke(Hh.fw,'#6dbb57'); g.restore();
    g.fillStyle='#5fae4c'; g.beginPath(); g.arc(Hh.cup[0],Hh.cup[1],52,0,Math.PI*2); g.fill(); g.fillStyle='#8fdc72'; g.beginPath(); g.arc(Hh.cup[0],Hh.cup[1],46,0,Math.PI*2); g.fill();
    g.save(); g.beginPath(); g.arc(Hh.cup[0],Hh.cup[1],46,0,Math.PI*2); g.clip(); g.fillStyle='rgba(255,255,255,.07)'; for(let k=-46;k<46;k+=16) g.fillRect(Hh.cup[0]+k,Hh.cup[1]-46,8,92); g.restore();
    if(Hh.water){ const [wx,wy,rx,ry]=Hh.water; g.fillStyle='#2b86c4'; g.beginPath(); g.ellipse(wx,wy,rx+3,ry+3,0,0,Math.PI*2); g.fill(); g.fillStyle='#3aa6e0'; g.beginPath(); g.ellipse(wx,wy,rx,ry,0,0,Math.PI*2); g.fill(); g.strokeStyle='rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(wx-rx*0.2,wy-ry*0.2,rx*0.5,ry*0.3,0,Math.PI*1.1,Math.PI*1.8); g.stroke(); }
    Hh.bunk.forEach(([x,y,rr])=>{ g.fillStyle='#d9c48c'; g.beginPath(); g.arc(x,y,rr+2,0,Math.PI*2); g.fill(); g.fillStyle='#efe0b0'; g.beginPath(); g.arc(x,y,rr,0,Math.PI*2); g.fill(); });
    g.fillStyle='#9ad97e'; g.fillRect(Hh.tee[0]-16,Hh.tee[1]-8,32,16);
    Hh.trees.forEach(([x,y,rr])=>{ g.fillStyle='rgba(0,0,0,.25)'; g.beginPath(); g.arc(x+4,y+5,rr,0,Math.PI*2); g.fill(); g.fillStyle='#21582a'; g.beginPath(); g.arc(x,y,rr,0,Math.PI*2); g.fill(); g.fillStyle='#2f7536'; g.beginPath(); g.arc(x-rr*.25,y-rr*.25,rr*.6,0,Math.PI*2); g.fill(); });
    g.fillStyle='#111'; g.beginPath(); g.arc(Hh.cup[0],Hh.cup[1],5.5,0,Math.PI*2); g.fill();
    g.strokeStyle='#eee'; g.lineWidth=1.6; g.beginPath(); g.moveTo(Hh.cup[0],Hh.cup[1]); g.lineTo(Hh.cup[0],Hh.cup[1]-30); g.stroke();
    const wv=Math.sin((t||0)/180)*3; g.fillStyle='#ff3b30'; g.beginPath(); g.moveTo(Hh.cup[0],Hh.cup[1]-30); g.lineTo(Hh.cup[0]+16,Hh.cup[1]-25+wv*0.3); g.lineTo(Hh.cup[0],Hh.cup[1]-20); g.fill();
  }
  // opt: {mode:'solo'|'duelA'|'duelB', seed, to, toName, duel}
  function reGolfStart(opt){
    const club=RE_ACTS.find(x=>x.id==='golf');
    if(!reIsAt(club.x,club.y,30)){ showToast('⛳ Fahr erst zum Golfclub'); reStartRoute(reNearest(club.x,club.y), {x:club.x,y:club.y,label:club.n,act:'golf'}); return; }
    if(opt.mode==='solo'){ if(money<RE_GOLF_FEE){ showToast('❌ Startgebühr: '+fmtMoney(RE_GOLF_FEE)+' €'); return; } money=Math.round((money-RE_GOLF_FEE)*100)/100; logTx(-RE_GOLF_FEE,'Golf: Startgebühr'); updateHud(); }
    const seed=opt.seed||Math.floor(Math.random()*1e9), holes=[...Array(RE_GHOLES)].map((_,i)=>reGolfHole(seed,i));
    const S={opt, seed, holes, hi:0, strokes:[0,0,0], ball:null, vel:[0,0], last:null, aim:null, moving:false, sunk:false, trail:[], msgT:0};
    const sub=opt.mode==='solo'?'Solo · 3 Löcher · Gebühr '+fmtMoney(RE_GOLF_FEE)+' €':opt.mode==='duelA'?'Duell gegen @'+musEsc(opt.toName)+' – gleiche Löcher für beide':'Duell gegen @'+musEsc(opt.duel.fromName)+' · Ziel: weniger als '+opt.duel.a+' Schläge';
    const f=reFullOpen('golf', reTopBar('⛳ Royal Golf Club', sub)+'<div class="goStage" id="goStage"><canvas id="goCv"></canvas><div class="goHud" id="goHud"></div><div class="goMsg" id="goMsg"></div><div class="goCard hidden" id="goCard"></div></div><div class="goFoot"><small>Ziehen &amp; loslassen – je weiter, desto fester. Wasser = +1 Schlag.</small></div>');
    rePresence('golf');
    const cv=el('goCv'); let g=null, sc=1, raf=0, ox=0, oy=0;
    const size=()=>{ const st=el('goStage'), w=st.clientWidth, h=st.clientHeight; sc=Math.min(w/RE_GW, h/RE_GH); g=reFitCanvas(cv, RE_GW*sc, RE_GH*sc); const dpr=Math.min(2.5, window.devicePixelRatio||1); g.setTransform(dpr*sc,0,0,dpr*sc,0,0); };
    const H=()=>S.holes[S.hi];
    const tot=()=>S.strokes.reduce((a,b)=>a+b,0), parTot=()=>S.holes.reduce((a,h)=>a+h.par,0);
    const hud=()=>{ const h=H(); el('goHud').innerHTML='<span>Loch <b>'+(S.hi+1)+'/'+RE_GHOLES+'</b></span><span>Par <b>'+h.par+'</b></span><span>Schläge <b>'+S.strokes[S.hi]+'</b></span><span>Gesamt <b>'+tot()+'</b></span>'; };
    const msg=(t,ms)=>{ const m=el('goMsg'); m.textContent=t; m.classList.add('show'); clearTimeout(S.msgT); S.msgT=setTimeout(()=>m.classList.remove('show'), ms||1600); };
    const startHole=()=>{ const h=H(); S.ball=h.tee.slice(); S.last=h.tee.slice(); S.vel=[0,0]; S.moving=false; S.sunk=false; S.trail=[]; hud(); msg('Loch '+(S.hi+1)+' · Par '+h.par, 1400); };
    const pt=ev=>{ const r=cv.getBoundingClientRect(); return [(ev.clientX-r.left)/sc, (ev.clientY-r.top)/sc]; };
    cv.addEventListener('pointerdown', e=>{ if(S.moving||S.sunk||S.over) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); S.aim={s:pt(e), c:pt(e)}; });
    cv.addEventListener('pointermove', e=>{ if(S.aim) S.aim.c=pt(e); });
    const shoot=e=>{ if(!S.aim) return; const dx=S.aim.s[0]-S.aim.c[0], dy=S.aim.s[1]-S.aim.c[1], d=Math.hypot(dx,dy); S.aim=null; if(d<8) return;
      const pw=Math.min(d,150)/150, v=pw*12.5; S.vel=[dx/d*v, dy/d*v]; S.last=S.ball.slice(); S.moving=true; S.strokes[S.hi]++; hud(); sfxTap(); };
    cv.addEventListener('pointerup', shoot); cv.addEventListener('pointercancel', ()=>{ S.aim=null; });
    const step=()=>{
      const h=H(); if(!S.moving) return;
      for(let sub=0;sub<2;sub++){
        S.ball[0]+=S.vel[0]/2; S.ball[1]+=S.vel[1]/2;
        if(S.ball[0]<5||S.ball[0]>RE_GW-5){ S.vel[0]*=-0.6; S.ball[0]=Math.max(5,Math.min(RE_GW-5,S.ball[0])); }
        if(S.ball[1]<5||S.ball[1]>RE_GH-5){ S.vel[1]*=-0.6; S.ball[1]=Math.max(5,Math.min(RE_GH-5,S.ball[1])); }
        for(const tr of h.trees){ const dx=S.ball[0]-tr[0], dy=S.ball[1]-tr[1], d=Math.hypot(dx,dy); if(d<tr[2]+4){ const nx=dx/d, ny=dy/d, dot=S.vel[0]*nx+S.vel[1]*ny; if(dot<0){ S.vel[0]-=2*dot*nx; S.vel[1]-=2*dot*ny; S.vel[0]*=0.55; S.vel[1]*=0.55; } S.ball[0]=tr[0]+nx*(tr[2]+4.1); S.ball[1]=tr[1]+ny*(tr[2]+4.1); } }
        const sp=Math.hypot(S.vel[0],S.vel[1]), dc=Math.hypot(S.ball[0]-h.cup[0],S.ball[1]-h.cup[1]);
        if(dc<6){ if(sp<5.2){ S.moving=false; S.sunk=true; S.ball=h.cup.slice(); holed(); return; } else { S.vel[0]+=(S.ball[0]-h.cup[0])*0.15; S.vel[1]+=(S.ball[1]-h.cup[1])*0.15; } }
      }
      const surf=reGolfSurf(h, S.ball[0], S.ball[1]), fr={green:0.976, fair:0.979, rough:0.955, sand:0.89, water:0.9}[surf];
      S.vel[0]*=fr; S.vel[1]*=fr; S.trail.push(S.ball.slice()); if(S.trail.length>24) S.trail.shift();
      if(Math.hypot(S.vel[0],S.vel[1])<0.06){ S.moving=false; S.vel=[0,0];
        if(surf==='water'){ S.strokes[S.hi]++; S.ball=S.last.slice(); msg('💦 Wasser! +1 Strafschlag'); hud(); sfxError(); }
        else if(surf==='sand') msg('🏖️ Bunker');
        if(S.strokes[S.hi]>=8 && !S.sunk){ S.strokes[S.hi]=8; msg('Maximum erreicht – nächstes Loch'); S.sunk=true; setTimeout(nextHole, 1300); }
      }
    };
    const holed=()=>{ const h=H(), n=S.strokes[S.hi], d=n-h.par, name=n===1?'HOLE IN ONE!! 🤯':d<=-2?'Eagle! 🦅':d===-1?'Birdie! 🐦':d===0?'Par ✅':d===1?'Bogey':'+'+d;
      msg(name, 1800); hud(); if(n===1){ reGolfState().hio++; } (d<0?sfxWin:sfxCoin)(); setTimeout(nextHole, 1600); };
    const nextHole=()=>{ if(S.hi<RE_GHOLES-1){ S.hi++; startHole(); } else finish(); };
    const finish=async()=>{
      S.over=true; const G=reGolfState(), n=tot(), par=parTot(); G.rounds++; if(!G.best||n<G.best) G.best=n;
      let h='<b class="goTitle">Runde beendet</b><div class="goRows">'+S.holes.map((x,i)=>'<div><span>Loch '+(i+1)+'</span><small>Par '+x.par+'</small><b class="'+(S.strokes[i]<x.par?'pos':S.strokes[i]>x.par?'neg':'')+'">'+S.strokes[i]+'</b></div>').join('')+'</div><div class="goTot">'+n+' Schläge · '+(n-par>0?'+':'')+(n-par)+' zu Par</div>';
      if(opt.mode==='solo'){ const hio=S.strokes.filter(x=>x===1).length, prize=Math.round((Math.max(0,par+2-n)*4000*(1+(rebirthLevel||0)*0.25)+hio*25000)/100)*100;
        if(prize>0){ money=Math.round((money+prize)*100)/100; logTx(prize,'Golf: Preisgeld ('+n+' Schläge)'); updateHud(); }
        h+='<div class="goPrize">'+(prize>0?'🏆 Preisgeld +'+fmtMoney(prize)+' €':'Kein Preisgeld – unter '+(par+2)+' Schlägen gibt’s Geld')+'</div>';
      } else if(opt.mode==='duelA'){
        h+='<div class="goPrize" id="goDuelSt">📨 Sende Herausforderung an @'+musEsc(opt.toName)+' …</div>';
      } else { const a=opt.duel.a, win=n<a?'me':n>a?'them':'draw'; h+='<div class="goPrize">'+(win==='me'?'🏆 Du gewinnst gegen @'+musEsc(opt.duel.fromName)+' ('+n+' : '+a+')':win==='them'?'😤 @'+musEsc(opt.duel.fromName)+' war besser ('+a+' : '+n+')':'🤝 Unentschieden ('+n+' : '+a+')')+'</div>'; if(win==='me') G.wins++; }
      h+='<div class="goBtns"><button class="reBtn" id="goAgain">⛳ Neue Runde</button><button class="reBtn gold" id="goDone">Fertig</button></div>';
      const c=el('goCard'); c.innerHTML=h; c.classList.remove('hidden'); saveCurrentAccount();
      el('goDone').onclick=()=>{ rePresence(''); reFullClose(); }; el('goAgain').onclick=()=>reGolfStart({mode:'solo'});
      if(opt.mode==='duelA') try{ await reGolfDuelSend(opt, n, par, seed); el('goDuelSt').textContent='📨 Herausforderung an @'+opt.toName+' gesendet – '+n+' Schläge vorgelegt!'; }catch(err){ el('goDuelSt').textContent='⚠️ Senden fehlgeschlagen ('+((err&&err.code)||'offline')+')'; }
      if(opt.mode==='duelB') try{ await reGolfDuelAnswer(opt.duel, n); }catch(err){ showToast('⚠️ Ergebnis nicht gespeichert'); }
    };
    const draw=t=>{
      if(!g) return; const h=H(); reGolfDrawHole(g, h, t);
      if(S.trail.length>1){ g.strokeStyle='rgba(255,255,255,.35)'; g.lineWidth=2; g.beginPath(); g.moveTo(S.trail[0][0],S.trail[0][1]); S.trail.forEach(p=>g.lineTo(p[0],p[1])); g.stroke(); }
      if(S.aim && !S.moving){ const dx=S.aim.s[0]-S.aim.c[0], dy=S.aim.s[1]-S.aim.c[1], d=Math.hypot(dx,dy), pw=Math.min(d,150)/150; if(d>4){ const ux=dx/d, uy=dy/d, L=40+pw*170;
        g.strokeStyle='rgba(255,255,255,.85)'; g.setLineDash([5,6]); g.lineWidth=2; g.beginPath(); g.moveTo(S.ball[0],S.ball[1]); g.lineTo(S.ball[0]+ux*L,S.ball[1]+uy*L); g.stroke(); g.setLineDash([]);
        g.fillStyle='rgba(0,0,0,.45)'; g.fillRect(12,RE_GH-130,12,110); g.fillStyle=pw>0.85?'#ff4d6d':pw>0.55?'#ffb020':'#2bffa0'; g.fillRect(12,RE_GH-20-110*pw,12,110*pw); } }
      if(S.ball && !S.sunk){ g.fillStyle='rgba(0,0,0,.3)'; g.beginPath(); g.arc(S.ball[0]+1.5,S.ball[1]+2,4.4,0,Math.PI*2); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(S.ball[0],S.ball[1],4.4,0,Math.PI*2); g.fill(); }
    };
    const loop=t=>{ step(); draw(t); raf=requestAnimationFrame(loop); };
    el('rfBack').onclick=()=>{ if(!S.over && opt.mode!=='solo'){ clAsk('Duell abbrechen?', 'Dann zählt die Runde nicht.', [{label:'Abbrechen', fn:()=>{ rePresence(''); reFullClose(); }},{label:'Weiterspielen', cls:'ghost'}]); return; } rePresence(''); reFullClose(); };
    RE.gs=S; RE.fullStop=()=>cancelAnimationFrame(raf);
    requestAnimationFrame(()=>{ size(); startHole(); raf=requestAnimationFrame(loop); });
  }
  async function reGolfDuelSend(opt, n, par, seed){
    if(!reOnline()) throw {code:'offline'}; const e=clCur(), uid=e.user.uid;
    await ON.fs.setDoc(ON.fs.doc(e.db,'golfDuels','g'+Date.now().toString(36)+'_'+uid.slice(0,6)), {from:uid, fromName:CL.username, to:opt.to, toName:opt.toName, seed, a:n, par, status:'open', seenA:false, at:Date.now()});
  }
  async function reGolfDuelAnswer(d, n){
    const e=clCur(), uid=e.user.uid, win=n<d.a?uid:n>d.a?d.from:'draw';
    await ON.fs.updateDoc(d.ref, {status:'done', b:n, winner:win, doneAt:Date.now()});
  }
  async function reGolfDuelDecline(id){ const d=(RE.golfIn||[]).find(x=>x.id===id); if(!d) return; try{ await ON.fs.updateDoc(d.ref, {status:'declined'}); showToast('Herausforderung abgelehnt'); }catch(e){ showToast('⚠️ Fehler'); } }
