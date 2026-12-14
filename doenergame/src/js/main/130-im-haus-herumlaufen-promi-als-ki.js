  // ================= Im Haus herumlaufen + Promi als KI =================
  const RE_ACT={S:['chillt auf dem Sofa','🛋️'],V:['schaut TV','📺'],N:['spielt Klavier','🎹'],m:['singt','🎤'],J:['legt auf','🎧'],G:['zockt am PC','🖥️'],H:['kocht','🍳'],K:['holt sich einen Snack','🧊'],T:['isst','🍽️'],A:['nimmt ein Bad','🛁'],k:['spielt Kicker','⚽'],X:['zockt Arcade','🕹️'],Q:['schaut die Fische an','🐠'],R:['liest','📚'],h:['spielt mit dem Hund','🐶'],c:['kuschelt mit der Katze','🐱'],F:['wärmt sich am Kamin','🔥'],d:['isst Döner','🥙'],E:['gießt die Palme','🌴'],P:['gießt die Pflanzen','🪴'],j:['macht Wäsche','🧺'],Y:['macht Fotos','📸'],s:['streamt','🔴'],Z:['zählt Geld','💰'],M:['übt Fortnite-Moves','🕺']};
  const RE_TALK={madison:['Hey! Schön, dass du da bist 💕','Willst du meinen neuen Song hören? 🎤','Das Klavier ist mein Lieblingsplatz 🎹','Bleib so lange du willst!'],
    speed:['SIUUUUU! ⚽','Bro, spiel Kicker mit mir!','Wer ist der GOAT? Ronaldo! 🐐','Ich bin live, sag Hallo! 🔴'],
    beast:['Ich gebe dir 1.000.000 € wenn … nee, Spaß 😅','Neue Challenge: 24 Std im Pool!','Hast du die Arcade-Automaten gesehen? 🕹️'],
    kai:['YOOO! Willkommen im Stream 🔴','Chat, wer ist das? 👀','Jeyko ist die beste Stadt!'],
    clix:['1v1 mich in Fortnite 🎮','Kein Lag hier, Glasfaser 😎','Ich hab gerade einen Win geholt!'],
    marlon:['Yo, was geht! 🏀','Komm, wir gehen live! 🔴','Lust auf ein 1-gegen-1?'],
    sabrina:['Hiii! Kaffee? ☕','Willkommen bei mir 💗','Ich übe gerade für die Tour 🎤'],
    travis:['Yeah! 🌵','Willkommen bei Cactus Jack','Hörst du den Beat? 🎧'],
    drake:['Willkommen im OVO-Haus 🦉','Toronto vibes hier ❄️','Setz dich, mach\'s dir bequem']};
  function reGameClock(){ try{ let m=Math.floor((Date.now()-lastHourAt)/GAME_HOUR_MS*60); m=Math.max(0,Math.min(59,m)); const h=gameHour||0; return {h, m, t:h+m/60, night:(h<6||h>=18)}; }catch(e){ return {h:12,m:0,t:12,night:false}; } }
  function reNightAmt(){ const c=reGameClock(), t=c.t; if(t>=7 && t<17) return 0; if(t>=19 || t<5) return 1; if(t>=17) return (t-17)/2; return 1-(t-5)/2; }
  function reRoomName(x,y){ if(y>=8) return x<=5?'im Schlafzimmer':'im Bad'; if(x>=6 && y<=3) return 'in der Küche'; return 'im Wohnzimmer'; }
  function reWalkable(I, x, y){ if(x<0||y<0||x>=RE_RW||y>=RE_RH) return false; const k=I.i[y*RE_RW+x]; return k==='.'||k==='D'; }
  function rePath(I, from, to){
    const key=(x,y)=>y*RE_RW+x, prev=new Map(), q=[from]; prev.set(key(from[0],from[1]), null);
    while(q.length){ const c=q.shift(); if(c[0]===to[0]&&c[1]===to[1]){ const out=[]; let k=key(c[0],c[1]); while(k!=null){ out.unshift([k%RE_RW, Math.floor(k/RE_RW)]); k=prev.get(k); } return out.slice(1); }
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=c[0]+dx, ny=c[1]+dy, nk=key(nx,ny); if(prev.has(nk) || !reWalkable(I,nx,ny)) continue; prev.set(nk, key(c[0],c[1])); q.push([nx,ny]); } }
    return null;
  }
  function reNearFree(I, x, y){ let best=null, bd=1e9; for(let j=0;j<RE_RH;j++) for(let i=0;i<RE_RW;i++){ if(!reWalkable(I,i,j)) continue; const d=Math.abs(i-x)+Math.abs(j-y)+(i===x||j===y?0:0.4); if(d<bd){ bd=d; best=[i,j]; } } return best; }
  function reWalker(I, start, col, label, img){ const p=reNearFree(I, start[0], start[1])||[0,0]; return {x:p[0], y:p[1], path:[], col, label, img, face:1}; }
  function reWalkStep(w, dt){ if(!w.path.length) return; const n=w.path[0], dx=n[0]-w.x, dy=n[1]-w.y, d=Math.hypot(dx,dy), sp=(w.speed||3.4)*dt;
    if(dx) w.face=dx>0?1:-1; if(d<=sp){ w.x=n[0]; w.y=n[1]; w.path.shift(); } else { w.x+=dx/d*sp; w.y+=dy/d*sp; } }
  function reWalkGo(I, w, tx, ty, adjacent){ const from=[Math.round(w.x), Math.round(w.y)]; let to=[tx,ty];
    if(!reWalkable(I,tx,ty) || adjacent){ let best=null, bd=1e9; [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([dx,dy])=>{ const nx=tx+dx, ny=ty+dy; if(!reWalkable(I,nx,ny)) return; const pth=rePath(I, from, [nx,ny]); if(pth && pth.length<bd){ bd=pth.length; best=[nx,ny]; } }); if(!best) return false; to=best; }
    const pth=rePath(I, from, to); if(!pth) return false; w.path=pth; return true; }
  function reDrawWalker(g, w, T, t, opt){
    const cx=(w.x+0.5)*T, cy=(w.y+0.5)*T, r=T*0.38, bob=w.path.length?Math.sin(t/90)*T*0.05:0;
    g.fillStyle='rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(cx, cy+r*0.95, r*0.85, r*0.3, 0, 0, Math.PI*2); g.fill();
    g.save(); g.translate(cx, cy-bob);
    g.fillStyle=w.col; g.strokeStyle=opt&&opt.ring||'#fff'; g.lineWidth=Math.max(2,T*0.08); g.beginPath(); g.arc(0,0,r,0,Math.PI*2); g.fill(); g.stroke();
    if(w.img && w.img.complete && w.img.naturalWidth){ g.save(); g.beginPath(); g.arc(0,0,r-1.5,0,Math.PI*2); g.clip(); g.drawImage(w.img,-r,-r,2*r,2*r); g.restore(); }
    else { g.fillStyle='#fff'; g.font='900 '+Math.round(r*0.9)+'px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(w.ini||'?',0,1); }
    g.restore();
    g.font='800 '+Math.max(9,Math.round(T*0.3))+'px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='bottom';
    const tw=g.measureText(w.label).width+10, ly=cy-r-bob-4; g.fillStyle='rgba(0,0,0,.6)'; g.beginPath(); g.roundRect?g.roundRect(cx-tw/2, ly-T*0.36, tw, T*0.36, 6):g.rect(cx-tw/2, ly-T*0.36, tw, T*0.36); g.fill();
    g.fillStyle=opt&&opt.labCol||'#fff'; g.fillText(w.label, cx, ly-2);
    if(w.bubble && w.bubbleUntil>Date.now()){ g.font='700 '+Math.max(10,Math.round(T*0.34))+'px system-ui,sans-serif'; const bw=Math.min(T*7.5, g.measureText(w.bubble).width+16), by=ly-T*0.46, bx=Math.max(bw/2+2, Math.min(RE_RW*T-bw/2-2, cx));
      g.fillStyle='#fff'; g.beginPath(); g.roundRect?g.roundRect(bx-bw/2, by-T*0.5, bw, T*0.5, 9):g.rect(bx-bw/2, by-T*0.5, bw, T*0.5); g.fill(); g.fillStyle='#111'; g.textBaseline='middle'; g.fillText(w.bubble, bx, by-T*0.25, bw-10); }
    if(w.zzz){ g.font=Math.round(T*0.4)+'px serif'; g.textBaseline='middle'; const k=(t/700)%1; g.globalAlpha=1-k; g.fillText('💤', cx+r*0.8, cy-r-k*T*0.6); g.globalAlpha=1; }
  }
  function reNightDraw(g, I, T, amt){
    if(amt<=0.01) return; const W=RE_RW*T, H=RE_RH*T;
    g.fillStyle='rgba(8,14,48,'+(0.52*amt).toFixed(3)+')'; g.fillRect(0,0,W,H);
    g.save(); g.globalCompositeOperation='lighter';
    for(let j=0;j<RE_RH;j++) for(let i=0;i<RE_RW;i++){ const k=I.i[j*RE_RW+i]; if(k!=='L' && k!=='V' && k!=='F' && k!=='G' && k!=='Q') continue;
      const x=i*T+T/2, y=j*T+T/2, R=T*(k==='L'?2.6:1.5), c=k==='V'||k==='G'?'120,170,255':k==='Q'?'90,220,255':'255,200,110';
      const lg=g.createRadialGradient(x,y,1,x,y,R); lg.addColorStop(0,'rgba('+c+','+(0.32*amt).toFixed(3)+')'); lg.addColorStop(1,'rgba('+c+',0)'); g.fillStyle=lg; g.fillRect(x-R,y-R,2*R,2*R); }
    g.restore();
  }
  function reNpcThink(I, npc, fam){
    const now=Date.now(), night=reGameClock().night;
    if(night){ if(npc.mode!=='sleep'){ const beds=[]; for(let k=0;k<I.i.length;k++) if(I.i[k]==='B') beds.push([k%RE_RW, Math.floor(k/RE_RW)]); const bd=beds[0]; npc.mode='sleep'; npc.act=null; npc.zzz=false; if(bd && reWalkGo(I, npc, bd[0], bd[1], true)){ npc.say=['geht ins Bett','😴']; } else npc.say=['schläft','😴']; } if(!npc.path.length){ npc.zzz=true; npc.say=['schläft','😴']; } return; }
    if(npc.mode==='sleep'){ npc.mode='day'; npc.zzz=false; npc.until=0; npc.bubble='Guten Morgen! ☀️'; npc.bubbleUntil=now+2500; }
    if(npc.path.length || now<npc.until) return;
    const spots=[]; for(let k=0;k<I.i.length;k++){ const c=I.i[k]; if(RE_ACT[c] && c!=='B') spots.push([k%RE_RW, Math.floor(k/RE_RW), c]); }
    if(!spots.length){ npc.until=now+4000; return; }
    const pick=spots[Math.floor(Math.random()*spots.length)];
    if(reWalkGo(I, npc, pick[0], pick[1], true)){ npc.act=pick[2]; npc.say=RE_ACT[pick[2]]; npc.until=now+6000+Math.random()*7000; } else npc.until=now+2000;
  }