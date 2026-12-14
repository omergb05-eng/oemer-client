  // ===================================================================================
  // ============ HACK-ANGRIFF (Film-Event vom Admin) & GALAXY-MUTATION ============
  // ===================================================================================
  // Zeitplan des Films in Sekunden ab Start (für alle gleich, weil an die Startzeit gebunden)
  const HK_T={term:3, victim:17, news:27, editA:45, hacker:73.5, owner:81.5, editB:90.5, title:109, fight:112, fightEnd:322};   // Intro ~1:52 inkl. 2 Edits · Kampf: 3:30 Min.
  const HK_BOSS_DUR=150;   // stündlicher Bosskampf: 2:30 Min.
  const hkFEnd=()=>HK.boss?HK_T.fight+HK_BOSS_DUR:HK_T.fightEnd;
  const HK_NAME='U7E.exe';
  const HK_HP_PER=450;                       // Lebenspunkte des Hackers pro mitkämpfendem Spieler
  const HK_TAUNT=['Ihr seid viel zu langsam!','Ich lösche eure Dönerläden …','Eure Agents gehören jetzt mir.','Firewall? Lächerlich.','Noch 10.000 Viren unterwegs!','Owner, du kannst sie nicht retten.'];
  const HK_TAUNT3=['IHR KÖNNT MICH NICHT AUFHALTEN!','Ich verschlüssele ALLES!','💣 Viel Spaß mit meinen Bomben!','Mein Schild ist unzerstörbar!'];
  const HK_TAUNT2=['W-was?! Wie macht ihr das?','Stopp! STOPP!','Das ist unmöglich …','Mein Code … er bricht!'];
  const HK={on:false, id:null, at:0, by:'', local:false, el:null, raf:0, scene:'', hits:0, sent:-1, total:0, parts:1, top:[], sub:null, done:false, won:null, endAt:0, mus:null, vir:[], nid:0, spawnT:0, tauntT:0, laserT:0, ownerN:{}, typing:null, fx:[]};
  // Galaxy: jede volle Stunde um :15 für 2 Minuten (sobald freigeschaltet)
  const GX_MIN=15, GX_DUR=120000;
  const GX_EV={key:'galaxy', icon:'🌌', name:'Galaxy', dur:120, mult:2, stk:2, add:true, song:'galaxyAudio', desc:'Mutation für alle: Lila Edition, pinkes Money & pinke Namen, +2X Money & Aktien zusätzlich (z. B. 4X-Event → 6X), Sterne fangen'};
  EV_ALL.push(GX_EV);
  let gxState={until:0, stars:0, total:0, hk:{}, sh:0, bf:0, bh:{}, pev:[]};
  function gxFix(g){ g=Object.assign({until:0, stars:0, total:0, hk:{}, sh:0, bf:0, bh:{}, pev:[]}, g||{}); if(!g.hk||typeof g.hk!=='object') g.hk={}; if(!g.bh||typeof g.bh!=='object') g.bh={}; if(!Array.isArray(g.pev)) g.pev=[]; g.sh=Math.max(0,Math.floor(+g.sh||0)); g.bf=Math.max(0,Math.floor(+g.bf||0)); return g; }
  function gxUnlocked(){ try{ if(MODDED) return true; const g=ON&&ON.live&&ON.live.galaxy; return !!(g && g.on && Date.now()>=(g.since||0)) || schedHackDone(); }catch(e){ return false; } }
  let gxLocal={start:0, end:0};   // nach dem Boss-Kampf: Galaxy sofort für alle, die dabei waren
  function gxWindow0(){ const now=Date.now(); let g=null; try{ g=ON&&ON.live&&ON.live.galaxy; }catch(e){}
    try{ const ae=evAdmin.find(e=>e.key==='galaxy' && e.end>now && (!e.start||e.start<=now)); if(ae) return {start:ae.start||now, end:ae.end, admin:true}; }catch(e){}
    try{ if(gxLocal.end>now) return {start:gxLocal.start, end:gxLocal.end}; }catch(e){}
    if(g && g.post && now>=g.post.from && now<g.post.to) return {start:g.post.from, end:g.post.to};
    if(g && g.force && now<g.force) return {start:g.force-GX_DUR, end:g.force};
    if(!gxUnlocked()) return null; const H=3600000, s=Math.floor(now/H)*H+GX_MIN*60000; return now>=s && now<s+GX_DUR ? {start:s, end:s+GX_DUR} : null; }
  // Während Galaxy hat JEDER die Mutation (pinkes Money & Name) – nur solange Galaxy läuft
  function gxMutOn(){ try{ return !!gxWindow(); }catch(e){ return false; } }
  function hkMuted(){ try{ return HK.on; }catch(e){ return false; } }
  // ---------- Musik & Geräusche (WebAudio, selbst erzeugt) ----------
  function hkAudio(){
    if(!soundOn) return null; let c; try{ c=ctx(); if(c.state==='suspended') c.resume(); }catch(e){ return null; }
    const out=c.createGain(); out.gain.value=0.5; const comp=c.createDynamicsCompressor(); out.connect(comp); comp.connect(c.destination);
    const nb=(()=>{ const b=c.createBuffer(1,c.sampleRate,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; return b; })();
    const nodes=new Set(); const reg=n=>{ nodes.add(n); n.onended=()=>nodes.delete(n); return n; }; const hz=m=>440*Math.pow(2,(m-69)/12);
    const A={c, out, loops:[]};
    A.tone=(f,t,d,type,v,f2)=>{ const o=reg(c.createOscillator()), g=c.createGain(); o.type=type||'sine'; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v||0.2,t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t+d); o.connect(g); g.connect(out); o.start(t); o.stop(t+d+0.05); };
    A.noise=(t,d,v,ft,ff)=>{ const n=reg(c.createBufferSource()), f=c.createBiquadFilter(), g=c.createGain(); n.buffer=nb; n.loop=true; f.type=ft||'lowpass'; f.frequency.value=ff||1200; g.gain.setValueAtTime(v||0.3,t); g.gain.exponentialRampToValueAtTime(0.0001,t+d); n.connect(f); f.connect(g); g.connect(out); n.start(t); n.stop(t+d+0.05); };
    A.kick=(t,v)=>{ A.tone(130,t,0.35,'sine',v||0.8,40); A.noise(t,0.05,0.2,'lowpass',900); };
    A.chord=(ms,t,d,v,cut)=>ms.forEach(m=>[-6,6].forEach(det=>{ const o=reg(c.createOscillator()), f=c.createBiquadFilter(), g=c.createGain(); o.type='sawtooth'; o.frequency.value=hz(m); o.detune.value=det; f.type='lowpass'; f.frequency.setValueAtTime(300,t); f.frequency.linearRampToValueAtTime(cut||1800,t+Math.min(1,d*0.5));
      g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(v||0.06,t+Math.min(0.6,d*0.3)); g.gain.linearRampToValueAtTime(0.0001,t+d); o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t+d+0.05); }));
    A.siren=(t,d)=>{ const o=reg(c.createOscillator()), g=c.createGain(); o.type='sawtooth'; for(let k=0;k<d/0.5;k++){ o.frequency.setValueAtTime(k%2?620:860,t+k*0.5); } g.gain.setValueAtTime(0.05,t); g.gain.setValueAtTime(0.0001,t+d); o.connect(g); g.connect(out); o.start(t); o.stop(t+d+0.05); };
    A.drone=(t,d)=>{ [33,40].forEach(m=>{ const o=reg(c.createOscillator()), f=c.createBiquadFilter(), g=c.createGain(), l=reg(c.createOscillator()), lg=c.createGain(); o.type='sawtooth'; o.frequency.value=hz(m); f.type='lowpass'; f.frequency.value=260; l.frequency.value=0.3; lg.gain.value=140; l.connect(lg); lg.connect(f.frequency);
      g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.12,t+1.5); g.gain.linearRampToValueAtTime(0.0001,t+d); o.connect(f); f.connect(g); g.connect(out); o.start(t); l.start(t); o.stop(t+d+0.1); l.stop(t+d+0.1); }); };
    // Kampf-Beat: 132 BPM, Bass-Arpeggio in a-Moll
    A.fightLoop=()=>{ const bpm=132, sp=60/bpm/2; let next=c.currentTime+0.05, step=0; const bass=[45,45,52,45,48,45,52,50];
      const iv=setInterval(()=>{ while(next<c.currentTime+0.25){ if(step%4===0) A.kick(next,0.7); if(step%2===1) A.noise(next,0.04,0.08,'highpass',7000); if(step%8===4) A.noise(next,0.15,0.18,'bandpass',1800);
        A.tone(hz(bass[step%8]),next,sp*0.9,'square',0.05); if(step%16===0) A.chord([57,60,64],next,sp*16,0.025,1400); next+=sp; step++; } },60); A.loops.push(iv); };
    A.stopLoops=()=>{ A.loops.forEach(clearInterval); A.loops=[]; };
    A.stop=()=>{ A.stopLoops(); try{ out.gain.setTargetAtTime(0.0001,c.currentTime,0.15); }catch(e){} setTimeout(()=>{ nodes.forEach(n=>{ try{ n.stop(); }catch(e){} }); try{ out.disconnect(); }catch(e){} },700); };
    return A;
  }
  const hkNow=()=>HK.mus?HK.mus.c.currentTime:0;
  // ---------- Bausteine ----------
  const HK_MAN='<svg viewBox="0 0 200 240" class="hkMan" aria-hidden="true"><defs><linearGradient id="hkHood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3140"/><stop offset="1" stop-color="#07080c"/></linearGradient><radialGradient id="hkEyeG"><stop offset="0" stop-color="#ff5050"/><stop offset="1" stop-color="#ff0000" stop-opacity="0"/></radialGradient></defs>'+
    '<path d="M100 6 C38 8 20 70 24 120 C28 172 18 204 2 240 L198 240 C182 204 172 172 176 120 C180 70 162 8 100 6Z" fill="url(#hkHood)" stroke="#000" stroke-width="3"/>'+
    '<path d="M100 38 C62 40 52 80 54 112 C56 148 76 170 100 172 C124 170 144 148 146 112 C148 80 138 40 100 38Z" fill="#030407"/>'+
    '<circle cx="84" cy="104" r="22" fill="url(#hkEyeG)" class="hkGlowE"/><circle cx="116" cy="104" r="22" fill="url(#hkEyeG)" class="hkGlowE"/>'+
    '<path d="M64 96 Q100 82 136 96 L132 112 Q100 104 68 112Z" fill="#0d0f15" stroke="#ff2a2a" stroke-width="2"/><rect x="74" y="100" width="20" height="6" rx="3" fill="#ff4040" class="hkEye"/><rect x="106" y="100" width="20" height="6" rx="3" fill="#ff4040" class="hkEye"/>'+
    '<path d="M80 142 L90 136 L100 144 L110 136 L120 142" stroke="#ff2a2a" stroke-width="3" fill="none" stroke-linejoin="round" class="hkMouth"/><path d="M40 200 L70 186 M160 200 L130 186" stroke="#000" stroke-width="3"/></svg>';
  const hkEl=id=>HK.el?HK.el.querySelector(id):null;
  function hkType(box, lines, speed, done){ clearInterval(HK.typing); let li=0, ci=0; box.innerHTML=''; let cur=null;
    HK.typing=setInterval(()=>{ if(li>=lines.length){ clearInterval(HK.typing); done&&done(); return; } if(!cur){ cur=document.createElement('div'); box.appendChild(cur); } const L=lines[li]; ci++; cur.textContent=L.slice(0,ci); try{ if(HK.mus && ci%2) HK.mus.tone(1600+Math.random()*400,hkNow(),0.02,'square',0.03); }catch(e){}
      if(ci>=L.length){ li++; ci=0; cur=null; box.scrollTop=box.scrollHeight; } }, speed||28); }
  function hkSub(who, txt, cls){ const s=hkEl('#hkSub'); if(!s) return; s.className='hkSub show '+(cls||''); s.innerHTML='<b>'+musEsc(who)+'</b><span></span>'; const sp=s.querySelector('span'); let i=0; clearInterval(hkSub._t); hkSub._t=setInterval(()=>{ i++; sp.textContent=txt.slice(0,i); if(i>=txt.length) clearInterval(hkSub._t); },32); }
  // ---------- Start / Stopp ----------
  function hkCheckLive(){
    const h=hkPickLive(); const now=Date.now();
    if(HK.on && !HK.local && (!h || h.id!==HK.id)){ hkAbort('🛑 Der Admin hat den Film beendet'); return; }
    if(!h || !h.id || !h.at || HK.on) return; const t=(now-h.at)/1000; if(t<-1 || t>HK_T.fightEnd-10) return;
    if(gxState.hk[h.id]==='done') return; if(!currentAccountId) return; if(!el('startScreen').classList.contains('hidden')) return;
    hkStart({id:h.id, at:h.at, by:h.by||'Owner'});
  }
  function hkStart(o){
    if(HK.on) return; Object.assign(HK,{test:!!o.test, boss:!!o.boss, lvl:o.lvl||1, netTot:undefined, myNet:0, on:true, id:o.id, at:o.at, by:o.by||'Owner', local:!!o.local, scene:'', hits:0, sent:-1, total:0, parts:1, top:[], done:false, won:null, endAt:0, vir:[], nid:0, spawnT:0, tauntT:0, laserT:0, ownerN:{}, me:null});
    try{ if(currentApp==='agent'){} }catch(e){}
    const ph=el('phone'); const d=document.createElement('div'); d.id='hkFilm'; d.className='hkFilm'; ph.appendChild(d); HK.el=d;
    d.innerHTML='<canvas class="hkNoise" id="hkNoise" width="90" height="190"></canvas><div class="hkStage" id="hkStage"></div><div class="hkSub" id="hkSub"></div><div class="hkBars"><i></i><i></i></div><div class="hkFlash" id="hkFlash"></div>';
    HK.mus=hkAudio(); try{ musicSync(); }catch(e){}
    if(!HK.local) hkNetJoin();
    cancelAnimationFrame(HK.raf); HK.raf=requestAnimationFrame(hkLoop);
  }
  function hkAbort(msg){ hkFinish(); if(msg) showToast(msg); }
  function hkFinish(){ if(!HK.on) return; (HK.tm||[]).forEach(clearTimeout); HK.tm=[]; if(HK.done && !HK.boss){ const n=Date.now(); gxLocal={start:n, end:n+5*60000}; } HK.on=false; cancelAnimationFrame(HK.raf); clearInterval(HK.typing); clearInterval(hkSub._t); if(HK.mus){ HK.mus.stop(); HK.mus=null; } if(HK.sub){ try{ HK.sub(); }catch(e){} HK.sub=null; }
    el('phone').classList.remove('hkShake','hkGlitchy'); if(HK.el){ const x=HK.el; x.classList.add('out'); setTimeout(()=>x.remove(),600); } HK.el=null; try{ musicSync(); }catch(e){} try{ updateHud(); }catch(e){} }
  // ---------- gemeinsamer Kampf über die Realtime Database ----------
  async function hkNetJoin(){ try{ if(!mpReady()) return; await agNetDb(); const M=AGN.M, me=agMyUid(); HK.me=me; const id=HK.id;
      HK.sub=M.onValue(agR('events/hack/'+id+'/p'), s=>{ if(HK.id!==id) return; const v=s.val()||{}; let tot=0, n=0; const arr=[];
        Object.entries(v).forEach(([u,x])=>{ const k=Math.max(0,+x.n||0); tot+=k; if(u===me) HK.myNet=k; if(k>0||u===me) n++; arr.push({u, n:k, nm:x.nm||'?', o:!!x.o});
          if(x.o && u!==me){ const prev=HK.ownerN[u]||0; if(k-prev>=40 && HK.scene==='fight') hkLaserFx('👑 @'+(x.nm||'Owner')+' feuert den Owner-Laser!'); HK.ownerN[u]=k; } });
        HK.netTot=tot; HK.parts=Math.max(1,n); HK.top=arr.sort((a,b)=>b.n-a.n); }); }catch(e){} }
  function hkNetPush(force){ if(HK.local||!HK.me||!AGN.M) return; const now=Date.now(); if(!force && (HK.sent===HK.hits || now-(HK.sentT||0)<900)) return; HK.sent=HK.hits; HK.sentT=now;
    AGN.M.set(agR('events/hack/'+HK.id+'/p/'+HK.me), {n:HK.hits, nm:CL.username||'?', o:ON.admin?true:false, at:now}).catch(()=>{}); }
  function hkHp(){ const tot=Math.round(Math.max(1,HK.parts)*HK_HP_PER*(HK.boss?1+0.12*((HK.lvl||1)-1):1)); const dmg=HK.local||HK.netTot===undefined?HK.hits:Math.max(HK.hits, HK.netTot-(HK.myNet||0)+HK.hits); return {tot, left:Math.max(0,tot-dmg)}; }
  // ---------- Hauptschleife: Szenen nach Zeit ----------
  function hkLoop(){
    if(!HK.on) return; HK.raf=requestAnimationFrame(hkLoop); const t=(Date.now()-HK.at)/1000; if(t<0) return;
    let sc=t<HK_T.term?'glitch':t<HK_T.victim?'term':t<HK_T.news?'victim':t<HK_T.editA?'news':t<HK_T.hacker?'editA':t<HK_T.owner?'hacker':t<HK_T.editB?'owner':t<HK_T.title?'editB':t<HK_T.fight?'title':'fight';
    if(HK.done) sc=HK.scene; else if(sc==='fight' && t>=hkFEnd()){ hkEnd(false); return; }
    if(sc!==HK.scene){ const late=!HK.scene && sc!=='glitch'; if(late && sc!=='fight'){ /* Später dazugekommen: direkt zum Kampf springen, wenn es bald losgeht */ } HK.scene=sc; hkScene(sc, late); }
    hkNoise(sc);
    if(sc==='fight' && !HK.done) hkFight(t);
  }
  function hkNoise(sc){ const cv=hkEl('#hkNoise'); if(!cv) return; const on=sc==='glitch'||(sc==='fight'&&HK.bite>Date.now())||sc==='crash'; if(!on && cv.style.opacity==='0') return; cv.style.opacity=on?(sc==='glitch'?0.55:sc==='crash'?0.16:0.3):0; if(!on) return;
    const g=cv.getContext('2d'), im=g.createImageData(90,190); for(let i=0;i<im.data.length;i+=4){ const v=Math.random()*255; im.data[i]=v*(Math.random()<0.1?1.4:1); im.data[i+1]=v*0.9; im.data[i+2]=v; im.data[i+3]=255; } g.putImageData(im,0,0); }
  function hkMatrix(box){ if(!box) return; const cv=document.createElement('canvas'); box.appendChild(cv); const r=box.getBoundingClientRect(), W=cv.width=Math.max(60,Math.round(r.width/2)), H=cv.height=Math.max(60,Math.round(r.height/2)), g=cv.getContext('2d'), fs=8, cols=Math.ceil(W/fs), y=Array.from({length:cols},()=>Math.random()*-40), ch='01アイウエオカキクケコU7E$#';
    const iv=setInterval(()=>{ if(!cv.isConnected){ clearInterval(iv); return; } g.fillStyle='rgba(0,8,0,0.18)'; g.fillRect(0,0,W,H); g.font=fs+'px monospace'; for(let i=0;i<cols;i++){ g.fillStyle=Math.random()<0.05?'#d8ffe0':'#21d45a'; g.fillText(ch[Math.floor(Math.random()*ch.length)], i*fs, y[i]*fs); y[i]=y[i]*fs>H && Math.random()>0.96?0:y[i]+1; } },55); }
  function hkLater(f,ms){ HK.tm=HK.tm||[]; HK.tm.push(setTimeout(f,ms)); }
  function hkScene(sc, late){
    const st=hkEl('#hkStage'), A=HK.mus, ph=el('phone'), at=hkNow(); if(!st) return; (HK.tm||[]).forEach(clearTimeout); HK.tm=[]; clearInterval(hkSub._t); clearInterval(HK.typing); HK.el.className='hkFilm sc-'+sc; const sub=hkEl('#hkSub'); if(sub) sub.className='hkSub';
    if(sc==='glitch'){ ph.classList.add('hkShake','hkGlitchy'); st.innerHTML='<div class="hkWarn">⚠</div>'; if(A){ A.noise(at,0.5,0.4,'bandpass',2400); A.kick(at+0.1,1); A.noise(at+1.2,0.3,0.35,'highpass',3000); A.kick(at+1.6,0.9); A.noise(at+2.2,0.6,0.5,'bandpass',900); } }
    else if(sc==='term'){ ph.classList.remove('hkShake'); const who=musEsc(CL.username||'spieler');
      st.innerHTML='<div class="hkMatrix" id="hkMx"></div><div class="hkTerm big"><div class="hkTermH"><i></i><i></i><i></i><b>U7E@darknet: ~/u7e.exe</b></div><div class="hkLines" id="hkLines"></div><div class="hkCrack"><small>admin-passwort</small><b id="hkPw">????????</b></div><div class="hkHex" id="hkHex"></div><div class="hkProg"><span>Übernahme</span><i><u id="hkProgU"></u></i><b id="hkProgN">0%</b></div></div>';
      if(A){ A.drone(at,14); for(let k=0;k<14;k++) A.tone(90,at+k*1,0.25,'sine',0.25,50); }
      hkMatrix(hkEl('#hkMx'));
      hkType(hkEl('#hkLines'), ['U7E@darknet:~$ ./u7e.exe --target dönerphone','[*] scanne netzwerk …','    3 server gefunden · eu-west · live','[*] nmap -sS -p 443,8080 server.dönerphone','    443/tcp   open   https','    8080/tcp  open   admin-panel','[*] brute-force auf /admin …','[+] PASSWORT GEKNACKT','[*] lade spielerdatenbank …','[+] '+(HK.parts>1?HK.parts:'alle')+' konten gefunden · ziel: @'+who,'[*] injiziere u7e.payload …','[+] hintertür installiert','[*] deaktiviere backups & firewall …','[+] ZUGRIFF ERLANGT. hallo @'+who+' :)'], 24);
      const PW='d0n3r_k1ng', cs='abcdefghijklmnopqrstuvwxyz0123456789_#$%&'; let pf=0; const t0=performance.now();
      const iv=setInterval(()=>{ if(HK.scene!=='term'){ clearInterval(iv); return; } const k=(performance.now()-t0)/1000;
        const p=Math.min(100,k/13*100), u=hkEl('#hkProgU'), n=hkEl('#hkProgN'); if(u) u.style.width=p+'%'; if(n) n.textContent=Math.floor(p)+'%';
        const pw=hkEl('#hkPw'); if(pw){ pf=Math.min(PW.length, Math.floor(Math.max(0,k-3)/0.45)); pw.textContent=PW.slice(0,pf)+Array.from({length:PW.length-pf},()=>cs[Math.floor(Math.random()*cs.length)]).join(''); pw.classList.toggle('ok', pf>=PW.length); if(pf>=PW.length && !iv.ok){ iv.ok=1; if(A) A.tone(1320,hkNow(),0.25,'square',0.08); } }
        const hx=hkEl('#hkHex'); if(hx){ const L=Array.from({length:3},()=>'0x'+Math.floor(Math.random()*0xffffff).toString(16).padStart(6,'0')+'  '+Array.from({length:6},()=>Math.floor(Math.random()*256).toString(16).padStart(2,'0')).join(' ')); hx.textContent=L.join('\n'); }
      },70); }
    else if(sc==='victim'){ const who=musEsc(CL.username||'spieler'), m=Math.max(0,money||0);
      st.innerHTML='<div class="hkVic"><div class="hkVicTop"><b id="hkVicClock">'+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+'</b><small>📱 Handy von @'+who+'</small></div><div class="hkVicBal"><small>Kontostand</small><b id="hkVicN">'+fmtMoney(m)+'</b></div><div class="hkNots" id="hkNots"></div><div class="hkTake" id="hkTake"><div class="hkSkull">☠</div><b>DIESES GERÄT GEHÖRT JETZT</b><i>'+HK_NAME+'</i></div><div class="hkGreen" id="hkGreen"></div></div>';
      const N=[['🔐','Neue Anmeldung','Unbekanntes Gerät · '+HK_NAME],['🔑','Passwort geändert','Dein DönerPhone-Passwort wurde geändert'],['💸','Überweisung','−'+fmtMoney(m*0.4)+' an '+HK_NAME],['🏪','Dönerladen übertragen','Neuer Besitzer: '+HK_NAME],['🤖','Own Agent übernommen','Agent folgt jetzt '+HK_NAME],['💸','Überweisung','−'+fmtMoney(m*0.6)+' an '+HK_NAME],['🛡️','Firewall','DEAKTIVIERT']];
      N.forEach((x,i)=>hkLater(()=>{ const b=hkEl('#hkNots'); if(!b) return; const d=document.createElement('div'); d.className='hkNot'+(i>=5?' bad':''); d.innerHTML='<i>'+x[0]+'</i><span><b>'+x[1]+'</b><small>'+musEsc(x[2])+'</small></span>'; b.prepend(d); if(b.children.length>4) b.lastChild.remove(); if(A){ A.tone(i>=5?320:1046,hkNow(),0.12,i>=5?'square':'sine',0.1); A.tone(i>=5?260:1318,hkNow()+0.1,0.14,i>=5?'square':'sine',0.08); } }, 300+i*950));
      const t0=performance.now(); const dr=()=>{ if(HK.scene!=='victim') return; const k=Math.min(1,Math.max(0,(performance.now()-t0-1500)/5500)), n=hkEl('#hkVicN'); if(n) n.textContent=fmtMoney(Math.max(0,m*(1-k))); requestAnimationFrame(dr); }; dr();
      hkLater(()=>{ const g=hkEl('#hkGreen'); if(g){ g.classList.add('on'); hkType(g, ['> rm -rf /handy/@'+who,'> chmod 000 konto','> owner = '+HK_NAME], 24); } ph.classList.add('hkGlitchy'); if(A){ A.noise(hkNow(),1.2,0.35,'bandpass',1400); } }, 6800);
      hkLater(()=>{ const t=hkEl('#hkTake'); if(t) t.classList.add('on'); if(A){ A.kick(hkNow(),1.1); A.noise(hkNow(),0.8,0.4,'highpass',2500); } }, 8200); }
    else if(sc==='news'){ ph.classList.remove('hkGlitchy');
      st.innerHTML='<div class="hkChat"><div class="hkChatTop"><i>MB</i><div><b>MrBeast <u>✔</u></b><small>DönerPhone · Direktnachricht</small></div><span>● LIVE</span></div><div class="hkMsgs" id="hkMsgs"></div><div class="hkDel"><span>🗑️ Löschung läuft</span><i><u id="hkDelU"></u></i><b id="hkDelN">0%</b></div><div class="hkFeed" id="hkFeed"></div></div>';
      const MSG=[['mb','Yo … ist bei euch auch alles weg?? 😳'],['mb','Mein Konto steht auf 0,00 €. ALLES gelöscht.'],['mb','Die Dönerläden sind leer und die Börse ist eingefroren 📉'],['sys','⚠️ '+HK_NAME+': „Ich lösche jetzt die Immobilien auf der Insel.“'],['mb','Meine Villa auf Döneria ist einfach … weg 🏝️'],['mb','Das ist KEIN Event. Ruft den Owner, schnell!! 🚨']];
      MSG.forEach((m,i)=>{ hkLater(()=>{ const b=hkEl('#hkMsgs'); if(!b) return; const ty=document.createElement('div'); ty.className='hkMsg '+m[0]+' typing'; ty.innerHTML='<i></i><i></i><i></i>'; b.appendChild(ty); b.scrollTop=b.scrollHeight;
        hkLater(()=>{ ty.className='hkMsg '+m[0]; ty.textContent=m[1]; b.scrollTop=b.scrollHeight; if(A){ A.tone(m[0]==='sys'?330:1175,hkNow(),0.1,m[0]==='sys'?'square':'sine',0.1); A.tone(m[0]==='sys'?260:1568,hkNow()+0.09,0.12,m[0]==='sys'?'square':'sine',0.08); } },700); }, 400+i*2700); });
      const FEED=['🗑️ 12.402 Spielerkonten gelöscht','🗑️ 3.118 Dönerläden gelöscht','🗑️ Aktienmarkt gelöscht','🗑️ 941 Own Agents gelöscht','🗑️ Immobilien auf Döneria gelöscht','🗑️ Bestenliste gelöscht','🗑️ Backups gelöscht'];
      FEED.forEach((f,i)=>hkLater(()=>{ const b=hkEl('#hkFeed'); if(!b) return; const d=document.createElement('div'); d.textContent=f; b.prepend(d); if(b.children.length>3) b.lastChild.remove(); },1200+i*2300));
      if(A){ A.drone(at,18); for(let k=0;k<9;k++) A.noise(at+1+k*2,0.4,0.18,'bandpass',600); }
      const t0=performance.now(); const pr=()=>{ if(HK.scene!=='news') return; const k=Math.min(0.97,(performance.now()-t0)/17000), u=hkEl('#hkDelU'), n=hkEl('#hkDelN'); if(u) u.style.width=(k*100)+'%'; if(n) n.textContent=Math.floor(k*100)+'%'; requestAnimationFrame(pr); }; pr(); }
    else if(sc==='hacker'){ ph.classList.remove('hkGlitchy'); const m=Math.max(0,money||0);
      st.innerHTML='<div class="hkRain"></div><div class="hkHacker">'+HK_MAN+'<div class="hkName">'+HK_NAME+'</div></div><div class="hkDrain"><small>Dein Konto</small><b id="hkDrainN">'+fmtMoney(m)+'</b></div>';
      if(A){ A.drone(at,10); for(let k=0;k<10;k++) A.kick(at+k*0.8,0.55); }
      hkLater(()=>hkSub(HK_NAME,'Hallo, DönerPhone. Ich bin '+HK_NAME+'.','red'),500); hkLater(()=>hkSub(HK_NAME,'Euer Geld. Eure Läden. Eure Agents. Ab jetzt gehört alles MIR.','red'),3600); hkLater(()=>hkSub(HK_NAME,'Versucht ruhig, mich aufzuhalten … hahaha.','red'),7300);
      const t0=performance.now(); const dr=()=>{ if(HK.scene!=='hacker') return; const k=Math.min(1,(performance.now()-t0)/8000), n=hkEl('#hkDrainN'); if(n){ n.textContent=fmtMoney(Math.max(0,m*(1-k*k))); } requestAnimationFrame(dr); }; dr(); }
    else if(sc==='owner'){ const who=HK.by||'Owner';
      st.innerHTML='<div class="hkCall"><div class="hkCallTop"><small>📞 Eingehender Videoanruf</small><b>@'+musEsc(who)+'</b><span>👑 Owner von DönerPhone</span></div><div class="hkOwner"><div class="hkCrown">👑</div><div class="hkAv">'+musEsc(who.charAt(0).toUpperCase())+'</div><i class="hkRing"></i><i class="hkRing r2"></i></div><div class="hkCallBtns"><span class="no">✕</span><span class="yes">📞</span></div></div>';
      if(A){ [0,0.4,1.4,1.8].forEach(d=>A.tone(880,at+d,0.25,'sine',0.12)); A.chord([48,52,55,60],at+2.2,6.5,0.05,1500); }
      hkLater(()=>{ if(HK.el) HK.el.classList.add('callOn'); },2000);
      hkLater(()=>hkSub('@'+who+' 👑','Leute! Das ist KEIN Event von mir – das System wurde gehackt!','gold'),2300);
      hkLater(()=>hkSub('@'+who+' 👑','Wenn wir die Firewall nicht zurückholen, ist alles weg. Ich kämpfe mit euch – ALLE MITMACHEN!','gold'),5400); }
    else if(sc==='editA'||sc==='editB'){ ph.classList.remove('hkShake','hkGlitchy'); hkEditRun(sc.slice(-1)); }
    else if(sc==='title'){ st.innerHTML='<div class="hkTitle"><small>LIVE-EVENT</small><b>VERTEIDIGT<br>DAS SYSTEM!</b><span>3 Phasen · 3:30 Minuten · Viren, Codes &amp; Bomben – alle zusammen!</span></div>'; if(A){ A.kick(at,1); A.noise(at,1.2,0.25,'highpass',4000); A.chord([45,52,57],at,2.8,0.07,2600); } }
    else if(sc==='fight'){ ph.classList.remove('hkShake','hkGlitchy'); hkFightUi(late); if(A) A.fightLoop(); }
  }
  // ---------- Kampf: 3 Phasen ----------
  // Phase 1: Viren antippen · Phase 2: Firewall-Codes eintippen · Phase 3: RAGE (schnell, Bomben, Schild-Knoten)
  const hkPhase=()=>{ const h=hkHp(), p=h.left/h.tot; return Math.max(HK.ph||1, p>0.66?1:p>0.33?2:3); };
  function hkFightUi(late){ const st=hkEl('#hkStage');
    st.innerHTML='<div class="hkFTop"><div class="hkFMan">'+HK_MAN+'</div><div class="hkFInfo"><b>'+HK_NAME+(HK.boss?' <em class="hkLv">Lv '+HK.lvl+'</em>':'')+' <small id="hkPhN">Phase 1/3</small></b><i class="hkHp"><u id="hkHpU"></u><em id="hkHpN"></em><s></s><s class="b"></s></i><span id="hkFStat"></span></div></div><div class="hkTaunt" id="hkTaunt"></div>'+
      '<div class="hkArena" id="hkArena"></div><div class="hkPad hidden" id="hkPad"></div><div class="hkPhase" id="hkPhase"></div><div class="hkFBot"><div class="hkMy"><small>Deine Treffer</small><b id="hkMyN">0</b></div>'+(ON.admin||(HK.local&&!HK.boss)?'<button class="hkLaser" id="hkLaser">⚡ OWNER-LASER<small id="hkLaserS">bereit</small></button>':'')+'</div>';
    const ar=hkEl('#hkArena'); ar.addEventListener('pointerdown',e=>{ const v=e.target.closest('.hkV'); if(!v) return; e.preventDefault(); hkHit(v); });
    const lz=hkEl('#hkLaser'); if(lz) lz.onclick=()=>{ const now=Date.now(); if(now-HK.laserT<6000) return; HK.laserT=now; HK.hits+=30; hkLaserFx('👑 Owner-Laser: −30!'); hkNetPush(true); };
    HK.ph=0; if(HK.boss) hkSub(HK_NAME,'Ich bin zurück – Level '+HK.lvl+'! Diesmal entkommt ihr mir nicht …','red'); else if(late) hkSub('System','Der Hacker greift gerade an – kämpf mit!','red'); }
  function hkPhaseIntro(n){ const box=hkEl('#hkPhase'), f=HK.el; if(f) f.classList.toggle('rage', n===3);
    const T=['','PHASE 1 · VIREN','PHASE 2 · FIREWALL-CODES','PHASE 3 · RAGE'], D=['','Tippe die Viren weg!','Tippe die Codes ein – jeder Code: −25','Schnell! Keine 💣 antippen – 🛡️ braucht 3 Treffer'];
    if(box){ box.innerHTML='<b>'+T[n]+'</b><small>'+D[n]+'</small>'; box.classList.remove('show'); void box.offsetWidth; box.classList.add('show'); }
    const ph=hkEl('#hkPhN'); if(ph) ph.textContent='Phase '+n+'/3';
    if(n===2){ hkSub(HK_NAME,'Ihr nervt! Ich sperre die Firewall – knackt doch meine Codes!','red'); hkPadNew(); }
    if(n===3){ hkSub(HK_NAME,'GENUG! Jetzt zeige ich euch, was ich wirklich kann!','red'); const pd=hkEl('#hkPad'); if(pd) pd.classList.add('hidden'); }
    if(HK.mus){ const at=hkNow(); HK.mus.kick(at,1.1); HK.mus.noise(at,0.8,0.3,'highpass',3000); if(n===3) HK.mus.siren(at,3); } }
  // Phase 2: Code-Tastatur
  function hkPadNew(){ const pd=hkEl('#hkPad'); if(!pd) return; const len=4+Math.floor(Math.random()*2); HK.code=Array.from({length:len},()=>Math.floor(Math.random()*10)).join(''); HK.codeIn='';
    pd.classList.remove('hidden','bad'); pd.innerHTML='<div class="hkCode"><small>FIREWALL-CODE</small><b id="hkCodeS">'+HK.code.split('').map(c=>'<i>'+c+'</i>').join('')+'</b></div><div class="hkKeys">'+[1,2,3,4,5,6,7,8,9,0].map(n=>'<button data-k="'+n+'">'+n+'</button>').join('')+'</div>';
    pd.querySelectorAll('[data-k]').forEach(b=>b.addEventListener('pointerdown',e=>{ e.preventDefault(); hkKey(b.dataset.k); })); }
  function hkKey(k){ if(HK.done||!HK.code) return; const want=HK.code[HK.codeIn.length], pd=hkEl('#hkPad'), cs=hkEl('#hkCodeS');
    if(k===want){ HK.codeIn+=k; if(cs) cs.querySelectorAll('i').forEach((x,i)=>x.classList.toggle('ok',i<HK.codeIn.length)); if(HK.mus) HK.mus.tone(700+HK.codeIn.length*120,hkNow(),0.08,'square',0.06);
      if(HK.codeIn.length>=HK.code.length){ HK.hits+=25; HK.code=''; if(HK.mus){ HK.mus.tone(1320,hkNow(),0.2,'triangle',0.15); HK.mus.tone(1760,hkNow()+0.1,0.25,'triangle',0.12); } const ar=hkEl('#hkArena'); if(ar){ const p=document.createElement('i'); p.className='hkPop gold'; p.textContent='−25 FIREWALL'; p.style.left='40%'; p.style.top='40%'; ar.appendChild(p); setTimeout(()=>p.remove(),700); } hkNetPush(true); setTimeout(()=>{ if(hkPhase()===2) hkPadNew(); },250); } }
    else { HK.codeIn=''; HK.hits=Math.max(0,HK.hits-3); if(pd){ pd.classList.remove('bad'); void pd.offsetWidth; pd.classList.add('bad'); } if(cs) cs.querySelectorAll('i').forEach(x=>x.classList.remove('ok')); if(HK.mus) HK.mus.noise(hkNow(),0.2,0.25,'bandpass',500); } }
  function hkSpawn(ph){ const ar=hkEl('#hkArena'); if(!ar) return; const r=Math.random();
    let k=r<0.05?'key':r<0.3?'code':r<0.6?'bug':r<0.85?'ufo':'skull'; if(ph===3){ k=r<0.2?'bomb':r<0.32?'shield':r<0.36?'key':r<0.6?'code':r<0.8?'bug':'ufo'; }
    const b=document.createElement('button'); b.className='hkV '+k; b.dataset.id=++HK.nid; b.dataset.k=k; b.dataset.hp=k==='shield'?3:1;
    b.innerHTML=k==='key'?'🔑':k==='code'?'<span>'+['0xDEAD','rm -rf','HACK','U7E','sudo','DROP'][Math.floor(Math.random()*6)]+'</span>':k==='bug'?'🦠':k==='ufo'?'👾':k==='bomb'?'💣':k==='shield'?'🛡️':'💀';
    b.style.left=(8+Math.random()*76)+'%'; b.style.top=(4+Math.random()*(ph===2?38:80))+'%'; ar.appendChild(b); HK.vir.push({b, born:Date.now(), k}); }
  function hkHit(b){ if(b.dataset.dead) return; const k=b.dataset.k, A=HK.mus;
    if(k==='shield'){ const hp=(+b.dataset.hp||1)-1; b.dataset.hp=hp; if(hp>0){ b.classList.remove('hitS'); void b.offsetWidth; b.classList.add('hitS'); if(A) A.tone(300,hkNow(),0.08,'square',0.08); return; } }
    b.dataset.dead=1; const v=k==='key'?15:k==='shield'?12:k==='bomb'?-10:1; HK.hits=Math.max(0,HK.hits+v);
    if(k==='bomb'){ HK.bite=Date.now()+400; const f=hkEl('#hkFlash'); if(f){ f.className='hkFlash'; void f.offsetWidth; f.className='hkFlash go'; } if(A){ A.kick(hkNow(),1.2); A.noise(hkNow(),0.5,0.4,'lowpass',700); } }
    else if(A){ if(k==='key'||k==='shield'){ A.tone(1320,hkNow(),0.2,'triangle',0.15); A.tone(1760,hkNow()+0.08,0.25,'triangle',0.12); } else A.tone(500+Math.random()*300,hkNow(),0.07,'square',0.06,1400); }
    const ar=hkEl('#hkArena'); if(ar){ const p=document.createElement('i'); p.className='hkPop'+(v>=12?' gold':v<0?' bad':''); p.textContent=(v>0?'+':'')+v; p.style.left=b.style.left; p.style.top=b.style.top; ar.appendChild(p); setTimeout(()=>p.remove(),700); }
    b.classList.add('dead'); setTimeout(()=>b.remove(),260); HK.vir=HK.vir.filter(x=>x.b!==b); }
  function hkLaserFx(txt){ const ar=hkEl('#hkArena'); if(ar){ const z=document.createElement('i'); z.className='hkBeam'; ar.appendChild(z); setTimeout(()=>z.remove(),700); } const f=hkEl('#hkFlash'); if(f){ f.className='hkFlash gold'; void f.offsetWidth; f.className='hkFlash gold go'; }
    if(HK.mus){ HK.mus.tone(220,hkNow(),0.5,'sawtooth',0.15,1800); HK.mus.noise(hkNow(),0.4,0.2,'highpass',3000); } if(txt) hkSub('⚡',txt,'gold'); }
  function hkFight(t){ const now=Date.now(), ph=hkPhase();
    if(ph!==HK.ph){ HK.ph=ph; hkPhaseIntro(ph); }
    if(ph===2 && !HK.code) { const pd=hkEl('#hkPad'); if(pd && pd.classList.contains('hidden')) hkPadNew(); }
    const C=ph===1?{iv:380,max:7,life:3400,bite:2}:ph===2?{iv:950,max:3,life:3600,bite:2}:{iv:250,max:10,life:2500,bite:3};
    if(now-HK.spawnT>C.iv && HK.vir.length<C.max){ HK.spawnT=now; hkSpawn(ph); }
    HK.vir.slice().forEach(v=>{ const age=now-v.born;
      if(age>C.life){ v.b.remove(); HK.vir=HK.vir.filter(x=>x!==v); if(v.k==='key'||v.k==='bomb') return; HK.hits=Math.max(0,HK.hits-C.bite); const f=hkEl('#hkFlash'); if(f){ f.className='hkFlash'; void f.offsetWidth; f.className='hkFlash go'; } if(HK.mus) HK.mus.noise(hkNow(),0.25,0.25,'bandpass',600); }
      else if(age>C.life-800 && v.k!=='bomb' && v.k!=='key') v.b.classList.add('warn'); });
    const hp=hkHp(), u=hkEl('#hkHpU'), n=hkEl('#hkHpN'), s=hkEl('#hkFStat'), my=hkEl('#hkMyN'), ls=hkEl('#hkLaserS'); const pc=hp.left/hp.tot*100;
    if(u) u.style.width=pc.toFixed(1)+'%'; if(n) n.textContent='Firewall '+Math.round(100-pc)+'%'; if(my) my.textContent=HK.hits;
    const left=Math.max(0,Math.ceil(hkFEnd()-t)); if(s) s.textContent='👥 '+HK.parts+' Spieler · ⏱ '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
    if(ls){ const w=6000-(now-HK.laserT); ls.textContent=w>0?(w/1000).toFixed(1)+' s':'bereit'; ls.parentNode.classList.toggle('cd',w>0); }
    if(now-HK.tauntT>6000){ HK.tauntT=now; const L=ph===3?HK_TAUNT3:pc<50?HK_TAUNT2:HK_TAUNT, tb=hkEl('#hkTaunt'); if(tb){ tb.textContent=L[Math.floor(Math.random()*L.length)]; tb.classList.remove('show'); void tb.offsetWidth; tb.classList.add('show'); } }
    hkNetPush(false);
    if(hp.left<=0) hkEnd(true);
  }
  // ---------- Ende: Absturz → Galaxie ----------
  function hkEnd(won){ if(HK.done) return; (HK.tm||[]).forEach(clearTimeout); HK.tm=[]; HK.done=true; HK.won=won; HK.endAt=Date.now(); hkNetPush(true); const A=HK.mus; if(A) A.stopLoops(); HK.vir=[];
    if(HK.boss){ hkBossEnd(won); return; }
    HK.won=true; hkMachine(won); }
  function hkCrash(txt, then){ const st=hkEl('#hkStage'), A=HK.mus, at=hkNow(); HK.scene='crash'; HK.el.className='hkFilm sc-crash';
    st.innerHTML='<div class="hkHacker crash">'+HK_MAN+'<div class="hkName">'+HK_NAME+'</div></div>'; hkSub(HK_NAME, txt, 'red');
    if(A){ A.noise(at,2.5,0.35,'bandpass',800); A.tone(400,at,2.5,'sawtooth',0.12,40); A.kick(at+2.6,1.2); A.noise(at+2.6,2.5,0.5,'highpass',2500); }
    el('phone').classList.add('hkShake'); hkLater(()=>{ el('phone').classList.remove('hkShake'); const f=hkEl('#hkFlash'); if(f){ f.className='hkFlash white'; void f.offsetWidth; f.className='hkFlash white go'; } then&&then(); },2700); }
  // Owner kommt mit einer Maschine: die Energie ALLER Spieler wird zu einer Energiewelle
  function hkMachine(early){ const st=hkEl('#hkStage'), A=HK.mus, at=hkNow(), who=HK.by||'Owner', n=Math.max(1,HK.parts||1); HK.scene='machine'; HK.el.className='hkFilm sc-machine';
    st.innerHTML='<div class="hkMHack">'+HK_MAN+'</div><div class="hkMBeam" id="hkMBeam"></div><div class="hkMach" id="hkMach"><i class="r1"></i><i class="r2"></i><i class="r3"></i><div class="hkCore">⚡</div></div>'+
      '<div class="hkMOwner"><span>👑</span><b>@'+musEsc(who)+'</b><small>mit der Döner-Maschine</small></div><div class="hkPow"><span>⚡ Energie aller Spieler</span><i><u id="hkPowU"></u></i><b id="hkPowN">0 / '+n+'</b></div><div class="hkSparks" id="hkSparks"></div>';
    hkSub('@'+who+' 👑', early?'Stopp, '+HK_NAME+'! Leute – gebt mir eure ENERGIE! Alle zusammen!':'Jetzt ist Schluss, '+HK_NAME+'! Alle Spieler – gebt mir eure Energie!','gold');
    if(A){ A.drone(at,6); for(let k=0;k<12;k++) A.tone(220+k*55,at+k*0.3,0.28,'sawtooth',0.05,260+k*60); }
    const t0=performance.now(); const ch=()=>{ if(HK.scene!=='machine') return; const k=Math.min(1,(performance.now()-t0)/3800), u=hkEl('#hkPowU'), nn=hkEl('#hkPowN'); if(u) u.style.width=(k*100)+'%'; if(nn) nn.textContent=Math.max(1,Math.round(k*n))+' / '+n+' Spieler';
      const sp=hkEl('#hkSparks'); if(sp && Math.random()<0.5){ const d=document.createElement('i'); d.style.left=(Math.random()*100)+'%'; d.style.setProperty('--dx',(50-Math.random()*100)+'px'); sp.appendChild(d); setTimeout(()=>d.remove(),900); }
      if(k<1) requestAnimationFrame(ch); }; ch();
    hkLater(()=>{ if(!HK.el) return; HK.el.classList.add('fire'); hkSub('@'+who+' 👑','ENERGIEWELLE!!!','gold'); const f=hkEl('#hkFlash'); if(f){ f.className='hkFlash gold'; void f.offsetWidth; f.className='hkFlash gold go'; }
      if(HK.mus){ const a=hkNow(); HK.mus.kick(a,1.3); HK.mus.noise(a,1.6,0.45,'highpass',2200); HK.mus.tone(110,a,1.8,'sawtooth',0.2,1760); } try{ if(navigator.vibrate) navigator.vibrate([80,40,200]); }catch(e){} }, 4000);
    hkLater(()=>hkCrash('N-NEIN … diese Energie … das ist … UNMÖGLICH …', ()=>hkGalaxy()), 5600); }
  function hkIslandPath(){ try{ return RE_COAST_D; }catch(e){ return 'M150 92 C330 40 590 90 630 240 C610 420 640 700 560 900 C420 980 250 960 180 860 C100 700 90 400 150 92Z'; } }
  function hkGalaxy(){ if(!HK.el) return; const st=hkEl('#hkStage'), A=HK.mus, at=hkNow(); HK.scene='galaxy'; HK.el.className='hkFilm sc-galaxy';
    st.innerHTML='<div class="gxUp" id="gxUp"></div><div class="gxFall" id="gxFall"><canvas class="gxCv" id="gxCv"></canvas></div><svg class="gxIsle" id="gxIsle" viewBox="0 0 700 1100" preserveAspectRatio="xMidYMid meet"><defs><radialGradient id="gxIsG"><stop offset="0" stop-color="#ffb3f0"/><stop offset="1" stop-color="#7b2cff"/></radialGradient></defs><path class="sea" d="M-200 -200H900V1300H-200Z"/><path class="land" d="'+hkIslandPath()+'"/><path class="glow" d="'+hkIslandPath()+'"/></svg>'+
      '<div class="gxStory" id="gxStory"></div><div class="gxReveal" id="gxReveal"><small>NEUE MUTATION</small><b class="gxBig">GALAXY</b><div class="gxChips"><span>▶ Startet JETZT für alle</span><span>⏰ Danach jede Stunde um :'+String(GX_MIN).padStart(2,'0')+'</span><span>⚔️ Stündlicher Bosskampf · 💎 Shards</span><span>🌌 Alle Event-Boosts ×1,5</span></div></div><div class="hkRes" id="hkRes"></div>';
    hkSub('',''); const sb=hkEl('#hkSub'); if(sb) sb.className='hkSub';
    if(A){ A.chord([45,52,57,60,64],at+0.2,5,0.06,2400); [69,72,76,81,84,88].forEach((m,i)=>A.tone(440*Math.pow(2,(m-69)/12),at+1+i*0.22,1.4,'triangle',0.08)); }
    hkGalaxyCanvas(); const story=hkEl('#gxStory'); if(story) story.textContent='Die Energiewelle schoss weiter … bis hoch in die Galaxie.';
    hkLater(()=>{ if(!HK.el) return; HK.el.classList.add('fall'); if(story){ story.style.opacity=0; setTimeout(()=>{ story.textContent='Die Galaxie verlor ihren Halt … und stürzte auf die Döner-Insel!'; story.style.opacity=1; },400); } if(HK.mus) HK.mus.noise(hkNow(),3,0.25,'lowpass',500); }, 2600);
    hkLater(()=>{ if(!HK.el) return; HK.el.classList.add('impact'); const f=hkEl('#hkFlash'); if(f){ f.className='hkFlash white'; void f.offsetWidth; f.className='hkFlash white go'; } el('phone').classList.add('hkShake'); setTimeout(()=>el('phone').classList.remove('hkShake'),900);
      if(HK.mus){ const a=hkNow(); HK.mus.kick(a,1.4); HK.mus.chord([41,48,53,57,60,65],a,6,0.07,3000); HK.mus.noise(a,3,0.3,'highpass',5000); } if(story) story.textContent='Seitdem liegt die Galaxie auf Döneria – und alle sind mutiert.'; }, 5600);
    hkLater(()=>{ if(HK.el) HK.el.classList.add('reveal'); },7000); hkLater(()=>hkResults(),12000); }
  function hkGalaxyCanvas(){ const cv=hkEl('#gxCv'); if(!cv) return; const r=cv.getBoundingClientRect(); const W=cv.width=Math.round(r.width*Math.min(2,devicePixelRatio||1)), H=cv.height=Math.round(r.height*Math.min(2,devicePixelRatio||1)); const g=cv.getContext('2d');
    const P=[], cols=['#ff4fd8','#b14dff','#5ad1ff','#ffffff','#ff9ef0']; for(let i=0;i<900;i++){ const arm=i%3, d=Math.pow(Math.random(),0.6), a=arm*2.094+d*4.2+(Math.random()-0.5)*0.6; P.push({d, a, s:Math.random()*1.8+0.4, c:cols[Math.floor(Math.random()*cols.length)]}); }
    const bg=[]; for(let i=0;i<160;i++) bg.push([Math.random()*W,Math.random()*H,Math.random()*1.5+0.3]);
    const t0=performance.now(); const draw=()=>{ if(!HK.el||!cv.isConnected) return; const t=(performance.now()-t0)/1000; g.fillStyle='rgba(5,2,18,0.35)'; g.fillRect(0,0,W,H); g.fillStyle='#fff'; bg.forEach(b=>{ g.globalAlpha=0.4+0.4*Math.sin(t*2+b[0]); g.fillRect(b[0],b[1],b[2],b[2]); }); g.globalAlpha=1;
      const cx=W/2, cy=H*0.42, R=Math.min(W,H)*0.45*Math.min(1,t/3.2+0.08), rot=t*0.35; g.globalCompositeOperation='lighter';
      const core=g.createRadialGradient(cx,cy,0,cx,cy,R*0.35); core.addColorStop(0,'rgba(255,220,255,.9)'); core.addColorStop(1,'rgba(177,77,255,0)'); g.fillStyle=core; g.beginPath(); g.arc(cx,cy,R*0.35,0,7); g.fill();
      P.forEach(p=>{ const a=p.a+rot*(1.4-p.d), x=cx+Math.cos(a)*p.d*R, y=cy+Math.sin(a)*p.d*R*0.55; g.fillStyle=p.c; g.globalAlpha=0.75; g.fillRect(x,y,p.s,p.s); }); g.globalAlpha=1; g.globalCompositeOperation='source-over'; requestAnimationFrame(draw); }; draw(); }
  function hkResults(){ const box=hkEl('#hkRes'); if(!box) return; const id=HK.id, won=HK.won;
    let rank=0, n=HK.parts; if(HK.top && HK.top.length && HK.me){ rank=HK.top.findIndex(x=>x.u===HK.me)+1; n=HK.top.filter(x=>x.n>0).length||1; }
    const already=gxState.hk[id]==='done'; let reward=0;
    if(!already && !HK.local){ reward=Math.round(Math.min(5e10, Math.max(won?250000:50000, (money||0)*(won?0.05:0.01))));       money=Math.round(((money||0)+reward)*100)/100; try{ logTx(reward, won?'Hack abgewehrt':'Hack-Event'); }catch(e){} gxState.hk[id]='done'; try{ updateHud(); saveCurrentAccount(); }catch(e){} }
    box.innerHTML='<div class="hkResC"><div class="hkResT">🏆 HACK ZERSTÖRT!</div><div class="hkResR"><span>Deine Treffer<b>'+HK.hits+'</b></span>'+(rank?'<span>Platz<b>'+rank+'/'+n+'</b></span>':'')+'<span>Belohnung<b>'+(HK.local?'Vorschau':reward?'+'+fmtMoney(reward):'—')+'</b></span></div>'+
      '<div class="hkMut">🌌 <b class="gxName">GALAXY</b> startet jetzt für alle!<small>5 Minuten Lila Edition · pinkes Money &amp; Namen · alle Boosts ×1,5 · Sterne fangen ✦</small></div>'+
      (HK.top&&HK.top.length>1?'<div class="hkTop">'+HK.top.filter(x=>x.n>0).slice(0,3).map((x,i)=>'<span>'+['🥇','🥈','🥉'][i]+' @'+musEsc(x.nm)+' <b>'+x.n+'</b></span>').join('')+'</div>':'')+
      '<div class="hkSafe">✅ Alle Konten wiederhergestellt · ab jetzt jede Stunde Bosskampf um 💎 Shards</div><button class="hkGo" id="hkGo">Zurück ins Spiel</button></div>';
    box.classList.add('show'); if(HK.mus) HK.mus.tone(988,hkNow(),0.3,'triangle',0.12);
    el('hkGo').onclick=()=>hkFinish(); setTimeout(()=>{ if(HK.on && HK.id===id) hkFinish(); },45000); }
  // ---------- Bosskampf jede Stunde (mit Galaxy) → Shards ----------
  // Boss-Level: alle 10 Kämpfe +1 (max. Lv 10) · max. Shards pro Kampf = 1.000 × Level² (Lv 1: 1k … Lv 10: 100k)
  const gxBossLvl=()=>Math.min(10, 1+Math.floor((gxState.bf||0)/10));
  const gxBossMax=L=>1000*L*L;
  function gxBossWin(){ try{ if(!gxUnlocked() && !MODDED) return null; const w=gxWindow(); if(!w) return null; const key='b'+w.start; return gxState.bh[key]?null:{w, key}; }catch(e){ return null; } }
  function gxBossAsk(){ const b=gxBossWin(); if(!b){ showToast('⚔️ Der Boss kommt wieder mit der nächsten Galaxy'); return; } const L=gxBossLvl();
    clAsk('⚔️ Gegen '+HK_NAME+' kämpfen?', 'Boss Level '+L+' · bis zu '+fmtShards(gxBossMax(L))+' Shards. Du kannst nur einmal pro Galaxy kämpfen – wenn du jetzt startest, zählt der Versuch.', [
      {label:'⚔️ Ja, kämpfen!', cls:'red', fn:()=>gxBossGo()}, {label:'Später', cls:'ghost'}]); }
  function gxBossGo(){ const b=gxBossWin(); if(!b || HK.on) return; gxState.bh[b.key]='start'; const ks=Object.keys(gxState.bh); if(ks.length>40) delete gxState.bh[ks[0]]; try{ saveCurrentAccount(); }catch(e){}
    const p=el('gxBossPop'); if(p) p.remove(); try{ openApp('home'); }catch(e){}
    setTimeout(()=>hkStart({id:b.key, at:Date.now()-HK_T.fight*1000, by:HK_NAME, local:true, boss:true, lvl:gxBossLvl()}),250); }
  function gxBossPop(b){ if(el('gxBossPop')) return; const L=gxBossLvl(), d=document.createElement('div'); d.id='gxBossPop'; d.className='gxBossPop';
    d.innerHTML='<div class="gbpScan"></div><div class="gbpHead">⚠️ HACK-ALARM</div><div class="gbpMan">'+HK_MAN+'</div><b>'+HK_NAME+' ist zurück!</b><small>Boss Lv '+L+' · bis zu '+shardIco()+' '+fmtShards(gxBossMax(L))+'</small><div class="gbpBtns"><button id="gbpGo">⚔️ Zum Bosskampf</button><button id="gbpNo" class="ghost">Später</button></div>';
    el('phone').appendChild(d); if(typeof sfxError==='function') try{ sfxError(); }catch(e){}
    el('gbpGo').onclick=()=>{ d.remove(); gxBossAsk(); }; el('gbpNo').onclick=()=>{ d.remove(); }; setTimeout(()=>{ if(d.isConnected) d.remove(); },25000); }
  function hkBossEnd(won){ if(HK.test){ hkCrash('Test vorbei …', ()=>hkFinish()); return; } const st=hkEl('#hkStage'), L=HK.lvl||1, max=gxBossMax(L), hp=hkHp(), frac=Math.max(0,Math.min(1,1-hp.left/hp.tot)), got=won?max:Math.max(25,Math.round(max*frac*0.7));
    gxState.sh=(gxState.sh||0)+got; gxState.bf=(gxState.bf||0)+1; gxState.bh[HK.id]='done'; try{ updateHud(); saveCurrentAccount(); }catch(e){}
    const L2=gxBossLvl(), toNext=L2>=10?0:10-(gxState.bf%10);
    hkCrash(won?'N-NEIN … nicht schon wieder …':'Hahaha … das war knapp. Bis zur nächsten Galaxy!', ()=>{ if(!HK.el) return; HK.scene='bossres'; HK.el.className='hkFilm sc-galaxy';
      st.innerHTML='<div class="hkRes show" id="hkRes"><div class="hkResC"><div class="hkResT">'+(won?'🏆 BOSS BESIEGT!':'⏱️ ZEIT UM!')+'</div><div class="gbpGain">'+shardIco(54)+'<b>+'+fmtShards(got)+'</b><small>Shards'+(won?'':' · '+Math.round(frac*100)+' % Schaden')+'</small></div>'+
        '<div class="hkResR"><span>Treffer<b>'+HK.hits+'</b></span><span>Boss-Kämpfe<b>'+gxState.bf+'</b></span><span>Boss-Level<b>'+L2+(L2>L?' ⬆️':'')+'</b></span></div>'+
        '<div class="hkSafe">'+(L2>L?'🎉 Level-Up! Ab jetzt bis zu '+fmtShards(gxBossMax(L2))+' Shards':toNext?'Noch '+toNext+' Kämpfe bis Level '+(L2+1):'Max-Level erreicht 🔥')+'</div><div class="gbpBtns"><button class="hkGo" id="hkGo">💎 Zum Shard Shop</button><button class="hkGo ghost" id="hkGo2">Zurück ins Spiel</button></div></div></div>';
      hkSub('',''); const sb=hkEl('#hkSub'); if(sb) sb.className='hkSub'; if(HK.mus){ HK.mus.tone(988,hkNow(),0.3,'triangle',0.12); HK.mus.tone(1318,hkNow()+0.12,0.4,'triangle',0.1); }
      el('hkGo').onclick=()=>{ hkFinish(); setTimeout(()=>openApp('shards'),300); }; el('hkGo2').onclick=()=>hkFinish(); }); }
  // ---------- Galaxy-Mutation ----------
  function gxHud(){ const on=gxMutOn(); try{ el('hud').classList.toggle('gxOn', on); el('phone').classList.toggle('gxTheme', !!gxWindow() && !HK.on); }catch(e){} }
  const GX={layer:null, spawnT:0, raf:0, last:false, popped:{}};
  function gxTick(){
    const w=gxWindow(), on=!!w && !HK.on && !!currentAccountId; gxHud();
    if(on && !GX.layer){ const d=document.createElement('div'); d.id='gxLayer'; d.className='gxLayer'; d.innerHTML='<div class="gxNeb"></div><button class="gxBossB hidden" id="gxBossB">⚔️ Boss</button><div class="gxBanner"><i>🌌</i><b class="gxName">GALAXY</b><span id="gxLeft"></span></div>'; el('phone').appendChild(d); GX.layer=d; el('gxBossB').onclick=e=>{ e.stopPropagation(); gxBossAsk(); };
      if(!GX.last && !(w&&w.admin)) onShoutQ('🌌 GALAXY – alle sind mutiert! Alle Boosts ×1,5 – fang die Sterne!', {tag:'🌌 GALAXY-MUTATION', style:'pink', ms:5000}); }
    if(!on && GX.layer){ GX.layer.remove(); GX.layer=null; } GX.last=on; if(!on) return;
    const l=el('gxLeft'); if(l) l.textContent=evMMSS(w.end-Date.now());
    const bw=gxBossWin(), bb=el('gxBossB'); if(bb) bb.classList.toggle('hidden', !bw); if(bw && !GX.popped[bw.key]){ GX.popped[bw.key]=1; gxBossPop(bw); }
    if(Date.now()-GX.spawnT>2200 && GX.layer.querySelectorAll('.gxStar').length<3){ GX.spawnT=Date.now(); const s=document.createElement('button'); s.className='gxStar'; s.textContent='✦'; s.style.left=(10+Math.random()*75)+'%'; s.style.top=(18+Math.random()*60)+'%'; s.style.setProperty('--dx',(Math.random()*60-30)+'px');
      s.onclick=e=>{ e.stopPropagation(); if(s.dataset.d) return; s.dataset.d=1; s.classList.add('got'); setTimeout(()=>s.remove(),400); gxStar(); }; GX.layer.appendChild(s); setTimeout(()=>{ if(s.isConnected && !s.dataset.d) s.remove(); },4200); }
  }
  function gxStar(){ const b=Math.round(Math.max(5000, Math.min((money||0)*0.0012, 2e8))); money=Math.round(((money||0)+b)*100)/100; gxState.stars=(gxState.stars||0)+1; try{ logTx(b,'Galaxy-Stern'); }catch(e){} try{ updateHud(); sfxCoin(); }catch(e){}
    showToast('✦ Galaxy-Stern +'+fmtMoney(b)); }
  setInterval(()=>{ try{ hkCheckLive(); }catch(e){} try{ gxTick(); }catch(e){} }, 1000);
  let concertSeen=''; setInterval(()=>{ try{ const c=evListAll().find(x=>x.ev.key==='concert'); if(c && c.id!==concertSeen){ concertSeen=c.id; const x=concertPick(c.start); showToast('🎤 Madison singt jetzt: „'+x.n+'“'); } }catch(e){} }, 2000);
  // ---------- Admin: Film starten, Galaxy steuern ----------
  function admHackHtml(){ const d=ON.live||{}, h=d.hack, g=d.galaxy||{}, now=Date.now(); const run=h&&h.at&&now<h.at+(HK_T.fightEnd+30)*1000;
    let x='<div class="admSec">💀 Hack-Angriff (Film)</div><div class="admCard"><p>Alle Spieler, die gerade online sind, sehen einen kurzen Film: Das System wird gehackt, jemand wird live gehackt (grünes Terminal, sein Handy wird übernommen), dann ein Edit mit Phonk-Beat über <b>U7E.exe</b>, er spricht zu allen, du rufst als Owner an und ein zweiter Edit (Owner vs. Hacker, Countdown) startet den Kampf. Vorher schreibt MrBeast live, wie alles gelöscht wird. Dann kämpfen alle 3:30 Minuten in 3 Phasen (Viren · Firewall-Codes · Rage mit Bomben). Am Ende kommst du mit der Maschine: die Energie aller Spieler zerstört den Hack (immer Sieg), die Welle trifft die Galaxie und sie fällt auf die Insel. Danach läuft für alle 5 Minuten <b>Galaxy</b> – und ab dann jede Stunde der Bosskampf um 💎 Shards.</p>'+
      (run?'<p class="admHint">🔴 Läuft gerade'+(now<h.at?' – startet in '+Math.ceil((h.at-now)/1000)+' s':'')+'</p><button class="admGo red" id="admHkStop">⏹️ Film abbrechen</button>':'<button class="admGo red" id="admHkGo">💀 Hack-Film für alle starten</button>')+
      '<button class="admGo ghost" id="admHkPrev">👁️ Vorschau nur für mich</button><button class="admGo ghost" id="admBossPrev">⚔️ Bosskampf testen (ohne Belohnung)</button><button class="admGo ghost" id="admShardGift">💎 Mir 10.000 Shards geben</button><p class="admHint">Der Film startet 8 Sekunden nach dem Tippen, damit alle gleichzeitig dabei sind. Dauer ca. 6 Minuten (Intro mit 2 Edits ≈ 1:50, Kampf 3:30, Finale).</p></div>';
    x+='<div class="admSec">🌌 Galaxy-Mutation</div><div class="admCard"><p>'+(g.on?'✅ Freigeschaltet'+(g.since>now?' ab '+new Date(g.since).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}):''):'🔒 Noch gesperrt – wird mit dem Hack-Film freigeschaltet')+'. Jede volle Stunde um :'+String(GX_MIN).padStart(2,'0')+' für 2 Minuten bekommen ALLE die Mutation: Lila Edition in allen Apps, pinkes Money &amp; pinke Namen, alle Event-Boosts ×1,5 (z. B. 2X → 3X) und Sterne zum Fangen. Nach Galaxy ist alles wieder normal. Galaxy kannst du auch im Tab ⚡ Events als normales Event mit eigener Dauer starten.</p>'+
      (g.force>now?'<p class="admHint">🔴 Test läuft noch '+evMMSS(g.force-now)+'</p>':'')+'<div class="admRow2"><button class="admGo" id="admGxNow">🌌 Galaxy jetzt (2 Min)</button><button class="admGo ghost" id="admGxTog">'+(g.on?'🔒 Sperren':'🔓 Freischalten')+'</button></div></div>';
    return x; }
  function admHackBind(){ const on=(id,f)=>{ const b=el(id); if(b) b.onclick=f; };
    on('admHkGo',()=>{ const now=Date.now(), at=now+8000; adminWrite({hack:{id:'hk'+now, at, by:CL.username||((ON.user&&ON.user.displayName)||'Owner')}, galaxy:{on:true, since:at+(HK_T.fightEnd+40)*1000, post:{from:at+(HK_T.fightEnd+35)*1000, to:at+(HK_T.fightEnd+35)*1000+5*60000}}}, '💀 Hack-Film startet in 8 s für alle', '💀'); });
    on('admHkStop',()=>adminWrite({hack:null}, '⏹️ Hack-Film abgebrochen', '⏹️'));
    on('admBossPrev',()=>{ openApp('home'); setTimeout(()=>hkStart({id:'btest'+Date.now(), at:Date.now()-HK_T.fight*1000, by:HK_NAME, local:true, boss:true, test:true, lvl:gxBossLvl()}),400); });
    on('admShardGift',()=>{ gxState.sh=(gxState.sh||0)+10000; try{ updateHud(); saveCurrentAccount(); }catch(e){} showToast('💎 +10.000 Shards'); });
    on('admHkPrev',()=>{ openApp('home'); setTimeout(()=>hkStart({id:'local'+Date.now(), at:Date.now()+300, by:CL.username||'Owner', local:true}),400); });
    on('admGxNow',()=>adminWrite({galaxy:{force:Date.now()+GX_DUR}}, '🌌 Galaxy für 2 Minuten gestartet', '🌌'));
    on('admGxTog',()=>{ const g=(ON.live&&ON.live.galaxy)||{}; adminWrite({galaxy:{on:!g.on, since:Date.now()}}, g.on?'🔒 Galaxy gesperrt':'🔓 Galaxy freigeschaltet', '🌌'); });
  }

  // ---------- EDIT-Sequenzen (wie ein TikTok-Edit): Beat-Schnitte, Zoom-Punches, RGB-Split, Slow-Mo, Phonk ----------
  const HK_BPM=130, HK_BEAT=60/HK_BPM;
  // Phonk-Beat (WebAudio): verzerrter Bus, Cowbell-Melodie, 808 mit Glide, Claps, Hi-Hats, Riser
  function hkPhonk(A, a0, total, M){ if(!A) return; const c=A.c, hz=m=>440*Math.pow(2,(m-69)/12);
    const bus=c.createGain(); bus.gain.value=0.9; const sh=c.createWaveShaper(); const cv=new Float32Array(1024); for(let i=0;i<1024;i++){ const x=i/512-1; cv[i]=Math.tanh(x*2.4); } sh.curve=cv;
    const lp=c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=18000; lp.Q.value=0.7; bus.connect(sh); sh.connect(lp); lp.connect(A.out);
    const nb=(()=>{ const b=c.createBuffer(1,c.sampleRate,c.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; return b; })();
    const env=(g,t,v,d)=>{ g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v,t+0.004); g.gain.exponentialRampToValueAtTime(0.0001,t+d); };
    const noise=(t,d,v,type,f,q)=>{ const n=c.createBufferSource(), fl=c.createBiquadFilter(), g=c.createGain(); n.buffer=nb; n.loop=true; fl.type=type; fl.frequency.value=f; if(q) fl.Q.value=q; env(g,t,v,d); n.connect(fl); fl.connect(g); g.connect(bus); n.start(t); n.stop(t+d+0.05); };
    const bell=(m,t,v,muf)=>{ const f=hz(m), g=c.createGain(), bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=muf?700:f*1.9; bp.Q.value=muf?0.8:1.4; env(g,t,v,0.24);
      [1,1.4836].forEach(k=>{ const o=c.createOscillator(); o.type='square'; o.frequency.value=f*k; o.connect(bp); o.start(t); o.stop(t+0.3); }); bp.connect(g); g.connect(bus); };
    const b808=(m,t,d,v)=>{ const o=c.createOscillator(), g=c.createGain(), f=hz(m); o.type='sine'; o.frequency.setValueAtTime(f*2.2,t); o.frequency.exponentialRampToValueAtTime(f,t+0.06); o.frequency.setValueAtTime(f,t+d*0.6); o.frequency.exponentialRampToValueAtTime(f*0.82,t+d);
      g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(v,t+0.008); g.gain.setValueAtTime(v*0.8,t+d*0.7); g.gain.exponentialRampToValueAtTime(0.0001,t+d); o.connect(g); g.connect(bus); o.start(t); o.stop(t+d+0.05); };
    const kick=(t,v)=>{ const o=c.createOscillator(), g=c.createGain(); o.frequency.setValueAtTime(160,t); o.frequency.exponentialRampToValueAtTime(42,t+0.12); env(g,t,v,0.32); o.connect(g); g.connect(bus); o.start(t); o.stop(t+0.4); noise(t,0.02,v*0.35,'highpass',3000); };
    const clap=(t,v)=>{ [0,0.012,0.024].forEach(d=>noise(t+d,0.09,v,'bandpass',1500,0.9)); noise(t+0.03,0.22,v*0.5,'bandpass',1200,0.6); };
    const hat=(t,v)=>noise(t,0.035,v,'highpass',8000);
    const MEL=M.kind==='B'?[73,0,76,0,80,0,81,80, 0,76,0,73,76,0,0,0, 73,0,76,0,80,0,83,81, 80,0,76,0,78,0,80,0]:[78,78,0,78,81,0,78,0, 76,0,73,76,0,78,0,0, 78,78,0,78,81,0,83,81, 0,78,76,0,73,0,71,0];
    const BASS=M.kind==='B'?[33,33,28,31]:[30,30,33,28];
    const sp=HK_BEAT/4, totS=Math.round(total*4), drop=M.drop*4; let step=Math.max(0,Math.floor((c.currentTime-a0)/sp)), done=false;
    const inR=(b,arr)=>(arr||[]).some(r=>b>=r[0]&&b<r[1]);
    // Slow-Mo: Musik wird dumpf (Tiefpass), danach wieder voll
    (M.lp||[]).forEach(r=>{ const t1=a0+r[0]*HK_BEAT, t2=a0+r[1]*HK_BEAT; if(t2<c.currentTime) return; lp.frequency.setValueAtTime(18000,Math.max(c.currentTime,t1-0.01)); lp.frequency.exponentialRampToValueAtTime(650,Math.max(c.currentTime,t1)+0.25); lp.frequency.setValueAtTime(650,t2-0.05); lp.frequency.exponentialRampToValueAtTime(18000,t2+0.02); });
    // Riser vor dem Drop
    { const t1=a0+(M.drop-4)*HK_BEAT, t2=a0+M.drop*HK_BEAT-0.12; if(t2>c.currentTime){ const n=c.createBufferSource(), fl=c.createBiquadFilter(), g=c.createGain(); n.buffer=nb; n.loop=true; fl.type='bandpass'; fl.Q.value=2; const s0=Math.max(c.currentTime,t1);
      fl.frequency.setValueAtTime(400,s0); fl.frequency.exponentialRampToValueAtTime(7000,t2); g.gain.setValueAtTime(0.0001,s0); g.gain.exponentialRampToValueAtTime(0.35,t2); g.gain.setValueAtTime(0.0001,t2+0.01); n.connect(fl); fl.connect(g); g.connect(bus); n.start(s0); n.stop(t2+0.05); } }
    const iv=setInterval(()=>{ if(done) return; while(a0+step*sp<c.currentTime+0.3){ if(step>=totS){ done=true; clearInterval(iv); return; } const t=a0+step*sp; if(t>=c.currentTime-0.02){ const b=step/4, s16=step%16, bar=Math.floor((step-drop)/16);
          if(step<drop){ // Intro: dumpfe Cowbell + Herzschlag
            if(step>=8 && MEL[step%32]) bell(MEL[step%32], t, 0.06, true); if(s16===0) b808(BASS[0], t, 1.2, 0.35); }
          else if(inR(b, M.stop)){ if(s16===0) b808(BASS[0], t, 1.6, 0.5); if(MEL[step%32] && step%2===0) bell(MEL[step%32], t, 0.08, false); }
          else { const roll=inR(b, M.roll);
            if(s16===0 || s16===10) { kick(t, 0.95); b808(BASS[((bar%4)+4)%4], t, s16===0?HK_BEAT*2.4:HK_BEAT*1.3, 0.55); }
            if(s16===4 || s16===12) clap(t, 0.5);
            if(roll){ hat(t, 0.16); if(step%2===0) clap(t, 0.18+0.3*((b-M.roll[0][0])/4)); }
            else if(step%2===0) hat(t, 0.12); else if(s16===15 && bar%2===1){ hat(t,0.1); hat(t+sp/2,0.08); }
            if(MEL[step%32]) bell(MEL[step%32], t, 0.13, false);
            if(step===drop){ noise(t, 1.6, 0.4, 'highpass', 2500); kick(t,1.2); } } }
        step++; } },40);
    A.loops.push(iv); }
  // ---------- Bausteine für die Shots ----------
  const edBig=(t,c)=>{ const L=Math.max(...String(t).replace(/<[^>]+>/g,'\n').split(/\n/).map(x=>x.length)); if(!/num|dim/.test(c||'')) c=(c||'')+(L>9?' l10':L>6?' l7':L>4?' l5':''); return '<div class="edBig '+String(c||'').split(' ').filter(Boolean).map(x=>'eb-'+x).join(' ')+'">'+t+'</div>'; };
  const edTyp=t=>'<div class="edType">'+t+'</div>';
  const edMan=c=>'<div class="edMan '+(c?'em-'+c:'')+'">'+HK_MAN+'</div>';
  const edOwnerAv=()=>{ const who=HK.by||'Owner'; return '<div class="edOwn"><div class="edCrown">👑</div><div class="edAv">'+musEsc(who.charAt(0).toUpperCase())+'</div></div>'; };
  function hkEditShots(kind){ const who=musEsc(HK.by||'Owner'), me=musEsc(CL.username||'spieler'), m=Math.max(0,money||0);
    if(kind==='A') return [
      {b:4, c:'black', h:edTyp('sie dachten, er ist weg …')},
      {b:2, c:'black', h:edTyp('aber …')},
      {b:2, c:'black flick', h:edMan('ghost')},
      {b:1, c:'black', h:edBig('?','dim')},
      {b:1, c:'black', h:''},
      {b:2, c:'red', fx:'white', h:edMan('hero')},
      {b:1, c:'red', fx:'flash', h:edBig('U7E','rgb')},
      {b:1, c:'black', h:edBig('.EXE','rgb red')},
      {b:2, c:'red', h:'<svg class="edEyes" viewBox="0 0 200 140"><defs><filter id="edGl" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><path d="M-20 140 C0 40 60 0 100 0 C140 0 200 40 220 140Z" fill="#11141c"/><path d="M10 140 C24 70 60 34 100 34 C140 34 176 70 190 140Z" fill="#020305"/><path d="M30 62 Q100 40 170 62 L164 86 Q100 72 36 86Z" fill="#0d0f15" stroke="#ff2a2a" stroke-width="2"/><g filter="url(#edGl)" class="edEyeG"><rect x="52" y="68" width="34" height="8" rx="4" fill="#ff3030"/><rect x="114" y="68" width="34" height="8" rx="4" fill="#ff3030"/></g><path d="M78 112 L90 104 L100 114 L110 104 L122 112" stroke="#ff2a2a" stroke-width="3" fill="none"/></svg>'},
      {b:1, c:'black', h:'<div class="edSkull">☠</div>'},
      {b:1, c:'red', fx:'flash', h:edBig('SYSTEM<br>ÜBERNOMMEN','sm')},
      {b:2, c:'black', h:edBig('ER IST')},
      {b:2, c:'red', fx:'shake', h:edBig('ZURÜCK.','red')},
      {b:2, c:'matrix', h:'<div class="edMx" id="edMx"></div>'+edMan('small'), after:()=>hkMatrix(hkEl('#edMx'))},
      {b:2, c:'black', h:'<div class="edStats"><div><span>HACKS</span><i></i><b>9.999</b></div><div><span>SERVER</span><i></i><b>3/3</b></div><div><span>GNADE</span><i></i><b>0</b></div><div><span>SCHWÄCHE</span><i></i><b>???</b></div></div>'},
      {b:1, c:'red', h:'<div class="edMoney"><small>@'+me+'</small><b>0,00 €</b></div>'},
      {b:1, c:'black', fx:'flash', h:edBig('DELETED','stamp')},
      {b:1, c:'red', h:'<div class="edEmo">🏪🔥</div>'},
      {b:1, c:'black', h:edBig('SERVER ✖','sm red')},
      {b:4, c:'bw', slow:1, h:edMan('slow')+'<div class="edLow">kein server ist sicher.</div>'},
      {b:2, c:'black', fx:'white', h:edBig('KEINE')},
      {b:2, c:'red', fx:'shake', h:edBig('GNADE.','red')},
      {b:4, c:'red', h:'<div class="edTri">'+edMan('t1')+edMan('t2')+edMan('t3')+'</div>'},
      {b:2, c:'black', h:edBig('<s>DÖNERPHONE</s>','sm')},
      {b:1, c:'black', h:edBig('GEHÖRT')},
      {b:1, c:'red', fx:'flash', h:edBig('MIR.','red')},
      {b:4, c:'black', h:'<svg class="edIsle" viewBox="0 0 700 1100"><path d="'+hkIslandPath()+'"/><circle cx="330" cy="420" r="16"/><circle cx="420" cy="640" r="12"/><circle cx="260" cy="760" r="10"/></svg><div class="edLow">döneria · infiziert</div>'},
      ...Array.from({length:8},(_,i)=>({b:0.5, c:i%2?'black':'red', fx:i===7?'white':'', h:[edMan('hero'),edBig('U7E','rgb'),'<div class="edSkull">☠</div>',edBig('.EXE','rgb red')][i%4]})),
      {b:6, c:'card', slow:1, h:'<div class="edCard"><div class="edCardMan">'+HK_MAN+'</div><div class="edCardT"><small>CHARAKTER</small><b>U7E.exe</b><span>Der Hacker</span><div class="edMeter"><i></i></div><em>GEFAHRENSTUFE: MAX</em></div></div>'},
      {b:1, c:'black', h:''}];
    return [
      {b:3, c:'black', h:edTyp('aber einer kann ihn stoppen …')},
      {b:1, c:'black', h:''},
      {b:2, c:'gold', fx:'gold', h:'<div class="edSkull es-gold">👑</div>'},
      {b:2, c:'gold', h:edBig('@'+who,'gold sm')},
      {b:2, c:'black', fx:'shake', h:edBig('DER OWNER','gold')},
      {b:2, c:'gold', h:'<div class="edStats es-gold"><div><span>ADMIN</span><i></i><b>MAX</b></div><div><span>FIREWALL</span><i></i><b>BEREIT</b></div><div><span>ANGST</span><i></i><b>0</b></div></div>'},
      {b:1, c:'black', h:'<div class="edEmo">🛡️</div>'},
      {b:1, c:'gold', h:'<div class="edEmo">⚡</div>'},
      {b:1, c:'black', h:'<div class="edEmo">💻</div>'},
      {b:1, c:'gold', fx:'gold', h:edBig('BEREIT.','gold')},
      {b:4, c:'vs', h:'<div class="edVs"><div class="edVsL">'+edMan('vsm')+'<b>U7E.exe</b></div><div class="edVsR">'+edOwnerAv()+'<b>@'+who+'</b></div><div class="edVsX">VS</div></div>'},
      {b:2, c:'red', h:edBig('1 HACKER','red sm')},
      {b:2, c:'red', fx:'shake', h:edBig('10.000<br>VIREN','red sm')},
      {b:2, c:'black', h:edBig('UND IHR?','gold')},
      {b:2, c:'gold', h:'<div class="edCrowd">'+Array.from({length:24},(_,k)=>'<i style="--d:'+(k*0.025).toFixed(3)+'">👤</i>').join('')+'<b>+ ALLE SPIELER</b></div>'},
      {b:4, c:'gold', fx:'white', slow:1, h:edBig('ALLE<br>ZUSAMMEN','gold')},
      {b:2, c:'black', fx:'flash', h:edBig('3','num')},
      {b:2, c:'black', fx:'flash', h:edBig('2','num')},
      {b:2, c:'black', fx:'flash', h:edBig('1','num')},
      {b:2, c:'gold', fx:'white', h:edBig('LOS!','gold')}]; }
  function hkEditRun(kind){ const st=hkEl('#hkStage'), A=HK.mus, ph=el('phone'); if(!st) return; const T0=kind==='A'?HK_T.editA:HK_T.editB, SH=hkEditShots(kind);
    let acc=0; SH.forEach(s=>{ s.s=acc; acc+=s.b; });
    st.innerHTML='<div class="hkEd" id="hkEd"><div class="hkEdCam" id="hkEdCam"><div class="hkEdShot" id="hkEdShot"></div></div><div class="hkEdGrain"></div><div class="hkEdVig"></div><div class="hkEdLb"><i></i><i></i></div></div>';
    const cam=hkEl('#hkEdCam'), shot=hkEl('#hkEdShot'), sc='edit'+kind;
    const el0=(Date.now()-HK.at)/1000-T0;
    const lpR=SH.filter(s=>s.slow).map(s=>[s.s, s.s+s.b]), stopR=kind==='A'?[[SH[SH.length-2].s, acc]]:[], rollR=kind==='A'?[[SH[SH.length-10].s, SH[SH.length-2].s]]:[[SH[SH.length-4].s, SH[SH.length-1].s]];
    if(A) hkPhonk(A, hkNow()-el0, acc, {kind, drop:kind==='A'?10:4, lp:lpR.filter(r=>!stopR.some(q=>q[0]===r[0])), stop:stopR, roll:rollR});
    let cur=-1;
    const fx=f=>{ if(!f) return; if(f==='shake'){ ph.classList.add('hkShake'); hkLater(()=>ph.classList.remove('hkShake'), 380); return; } const fl=hkEl('#hkFlash'); if(fl){ fl.className='hkFlash '+(f==='flash'?'':f); void fl.offsetWidth; fl.className='hkFlash '+(f==='flash'?'':f)+' go'; } };
    const loop=()=>{ if(!HK.on || HK.scene!==sc) return; requestAnimationFrame(loop);
      const e=(Date.now()-HK.at)/1000-T0, beat=e/HK_BEAT; let i=SH.findIndex(s=>beat>=s.s && beat<s.s+s.b); if(i<0) i=beat<0?0:SH.length-1;
      if(i!==cur){ cur=i; const s=SH[i]; shot.className='hkEdShot '+String(s.c||'').split(' ').filter(Boolean).map(x=>'ed-'+x).join(' '); shot.innerHTML=s.h||''; if(s.after) try{ s.after(); }catch(_){} if(Math.abs(beat-s.s)<0.6) fx(s.fx); }
      const s=SH[cur], local=Math.max(0,beat-s.s), ph1=beat-Math.floor(beat), dropped=beat>=(kind==='A'?10:4);
      let sc1=1, rot=0, ab=0, bl=0;
      if(s.slow){ sc1=1.02+0.14*(local/s.b); ab=1; bl=local<0.3?2:0; }
      else if(dropped){ const k=Math.exp(-ph1*7); sc1=1+0.085*k; ab=7*k; rot=(Math.floor(beat)%2?1:-1)*1.2*k; bl=k>0.8?1.5:0; }
      else { sc1=1+0.02*Math.sin(e*2); }
      cam.style.transform='scale('+sc1.toFixed(4)+') rotate('+rot.toFixed(3)+'deg)'; cam.style.setProperty('--ab', ab.toFixed(2)+'px'); cam.style.filter=bl?'blur('+bl+'px)':'none'; };
    loop(); }
