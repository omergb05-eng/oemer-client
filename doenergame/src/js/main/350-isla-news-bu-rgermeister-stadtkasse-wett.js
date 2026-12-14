  // =====================================================================================
  // ============ ISLA NEWS · Bürgermeister · Stadtkasse · Wetter-Anzeige (Immobilien-Karte) ============
  // =====================================================================================
  const RN={mayor:null, kasse:null, at:0, loading:false, i:0};
  // ---------- 🗳️ Bürgermeister-Wahl: jeden Tag, per Los – Stimmen erhöhen die Chance, Geld spielt keine Rolle ----------
  // Wer kandidiert (kostenlos), bekommt 1 Los. Jede Stimme eines anderen Spielers gibt +1 Los (max. +10).
  // Um Mitternacht (UTC) wird gelost – alle Geräte berechnen mit demselben Startwert dasselbe Ergebnis.
  const RV={cands:null, voters:null, today:null, next:null};
  const rvDay0=t=>{ const d=new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
  const rvDayStr=t=>new Date(rvDay0(t)).toISOString().slice(0,10);
  function rvHash(str){ let h=2166136261; for(let i=0;i<str.length;i++){ h^=str.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return h; }
  function rvRng(seed){ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15), t|1); t^=t+Math.imul(t^(t>>>7), t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
  // Wer stand zum Stichtag D0 auf dem Wahlzettel, und wem galt welche Stimme?
  function rvBallot(D0){ const C=(RV.cands||[]).filter(r=>r.username && r.candSince>0 && r.candSince<D0 && (r.candOn || (r.candEnd||0)>=D0));
    const votes={}; (RV.voters||[]).forEach(r=>{ let to=null; if(r.voteAt && r.voteAt<D0) to=r.voteFor; else if(r.votePrevAt && r.votePrevAt<D0) to=r.votePrevFor; if(to && to!==r.uid) votes[to]=(votes[to]||0)+1; });
    const L=C.map(r=>({uid:r.uid, name:r.username, votes:votes[r.uid]||0})).sort((a,b)=>a.uid<b.uid?-1:1);
    L.forEach(x=>x.tix=1+Math.min(10, x.votes)); const T=L.reduce((s,x)=>s+x.tix,0); L.forEach(x=>x.chance=T?x.tix/T:0); return {L, T}; }
  function rvDraw(D0){ const B=rvBallot(D0); if(!B.L.length) return null; const r=rvRng(rvHash('isla-mayor-'+new Date(D0).toISOString().slice(0,10)))()*B.T; let acc=0;
    for(const x of B.L){ acc+=x.tix; if(r<acc) return Object.assign({n:B.L.length}, x); } return Object.assign({n:B.L.length}, B.L[B.L.length-1]); }
  function rvCompute(){ const now=Date.now(), D0=rvDay0(now); const w=rvDraw(D0);
    RV.today=w; RV.next=rvBallot(rvDay0(now)+86400000);   // Stand für morgen: alle bisherigen Kandidaturen & Stimmen
    RN.mayor=w?{name:w.name, uid:w.uid, chance:w.chance, n:w.n, votes:w.votes, top:[]}:{name:null, top:[]}; }
  function rvMe(){ try{ const e=clCur(); return (clLinkedAcc() && e && e.user) ? e.user.uid : null; }catch(e){ return null; } }
  function rvCan(){ try{ return mpReady(); }catch(e){ return false; } }
  function rvCand(on){ if(!rvCan()) return showToast('🌐 Dafür brauchst du ein Online-Konto mit @username (Einstellungen)');
    econ.cand=econ.cand||{}; const now=Date.now();
    if(on){ if(!econ.cand.on){ econ.cand.on=true; econ.cand.since=now; econ.cand.end=0; } showToast('🗳️ Du kandidierst! Ab Mitternacht bist du im Lostopf.'); }
    else { econ.cand.on=false; econ.cand.end=now; showToast('Kandidatur zurückgezogen'); }
    try{ saveCurrentAccount(); clSave(true); }catch(e){} setTimeout(()=>{ rmCityLoad(true); }, 1500); rvLocalPatch(); rmNewsOpen(); }
  function rvVote(uid, name){ if(!rvCan()) return showToast('🌐 Dafür brauchst du ein Online-Konto mit @username (Einstellungen)');
    if(uid===rvMe()) return showToast('Du kannst dich nicht selbst wählen 😉');
    econ.vote=econ.vote||{}; const now=Date.now(), D0=rvDay0(now);
    if(econ.vote.at && econ.vote.at<D0){ econ.vote.puid=econ.vote.uid; econ.vote.pat=econ.vote.at; }
    econ.vote.uid=uid; econ.vote.name=name; econ.vote.at=now;
    try{ saveCurrentAccount(); clSave(true); }catch(e){} showToast('🗳️ Deine Stimme geht an @'+name+' – zählt ab Mitternacht.'); setTimeout(()=>{ rmCityLoad(true); }, 1500); rvLocalPatch(); rmNewsOpen(); }
  // Eigene Änderung sofort anzeigen (bevor die Datenbank antwortet)
  function rvLocalPatch(){ const me=rvMe(); if(!me) return; const F=econLbFields(); const up=(arr)=>{ if(!arr) return; let r=arr.find(x=>x.uid===me); if(!r){ r={uid:me, username:(typeof CL!=='undefined'&&CL.username)||'?'}; arr.push(r); } Object.assign(r, F); };
    if(F.candSince) up(RV.cands=RV.cands||[]); if(F.voteAt) up(RV.voters=RV.voters||[]); rvCompute(); }
  function rvHtml(){ const me=rvMe(), can=rvCan(), N=RV.next||{L:[]}, myC=econ.cand&&econ.cand.on, myV=econ.vote&&econ.vote.uid;
    const left=rvDay0(Date.now())+86400000-Date.now(), hh=Math.floor(left/3600000), mm=Math.floor(left%3600000/60000);
    let h='<div class="rvBox"><div class="rvHead"><b>🗳️ Wahl für morgen</b><span>Auslosung in '+hh+' Std. '+mm+' Min.</span></div>'+
      '<p class="rvInfo">Jeder kann kandidieren – kostenlos. Jeder Kandidat hat <b>1 Los</b>, jede Stimme gibt <b>+1 Los</b> (max. +10). Geld zählt nicht.</p>';
    if(N.L.length) h+='<div class="rvList">'+N.L.slice().sort((a,b)=>b.tix-a.tix).map(x=>'<div class="rvC'+(x.uid===me?' me':'')+(x.uid===myV?' voted':'')+'"><span class="rvAv">'+musEsc((x.name||'?').charAt(0).toUpperCase())+'</span><span class="rvN"><b>@'+musEsc(x.name)+'</b><small>'+x.votes+' Stimme'+(x.votes===1?'':'n')+' · '+Math.round(x.chance*100)+' % Chance</small></span>'+
      (x.uid===me?'<em>Du</em>':x.uid===myV?'<em class="ok">✓ gewählt</em>':'<button data-rvv="'+musEsc(x.uid)+'" data-rvn="'+musEsc(x.name)+'">Wählen</button>')+'</div>').join('')+'</div>';
    else h+='<div class="rvEmpty">Noch niemand kandidiert – sei der Erste!</div>';
    h+=can?'<button class="rvGo'+(myC?' ghost':'')+'" id="rvCand">'+(myC?'Kandidatur zurückziehen':'👑 Ich kandidiere')+'</button>':'<p class="rvInfo">🌐 Zum Kandidieren & Wählen brauchst du ein Online-Konto mit @username.</p>';
    return h+'</div>'; }
  function rvBind(){ const b=el('rvCand'); if(b) b.onclick=()=>rvCand(!(econ.cand&&econ.cand.on)); document.querySelectorAll('[data-rvv]').forEach(x=>x.onclick=()=>rvVote(x.dataset.rvv, x.dataset.rvn)); }
  function rmMayor(){ return RN.mayor; }
  async function rmCityLoad(force){ if(RN.loading || (!force && Date.now()-RN.at<300000)) return; RN.loading=true;
    try{ if(typeof ON==='undefined' || !ON || !ON.fs || !ON.db) throw 0; const F=ON.fs;
      const [b,c,v]=await Promise.all([F.getDocs(F.query(F.collection(ON.db,'leaderboard'), F.orderBy('taxAll','desc'), F.limit(100))),
        F.getDocs(F.query(F.collection(ON.db,'leaderboard'), F.where('candSince','>',0), F.limit(300))),
        F.getDocs(F.query(F.collection(ON.db,'leaderboard'), F.where('voteAt','>',0), F.limit(1000)))]);
      RV.cands=c.docs.map(d=>Object.assign({uid:d.id}, d.data())); RV.voters=v.docs.map(d=>Object.assign({uid:d.id}, d.data()));
      rvCompute();
      RN.kasse=b.docs.reduce((s,d)=>s+(+d.data().taxAll||0),0); RN.at=Date.now();
    }catch(e){ RN.at=Date.now()-240000; }
    RN.loading=false; try{ if(RM3.built) rm3Labels(); }catch(e){} try{ if(currentApp==='immobilien'){ rmHud(); if(!el('reNews').classList.contains('hidden')) rmNewsOpen(); } }catch(e){} }
  const rmHr=t=>new Date(t).toLocaleTimeString('de-DE',{hour:'2-digit', minute:'2-digit'});
  function rmHeadlines(W){ const out=[]; const T=WX_T[W.w];
    if(W.flood && W.flood.length) out.push({i:'🌊', t:'Hochwasser in '+W.flood.map(f=>f.n).join(' & ')+' – Straßen überflutet, bitte umfahren!', c:'warn'});
    if(W.w==='storm') out.push({i:'⛈️', t:'Unwetterwarnung: Gewitter über Isla Döneria bis '+rmHr(W.until)+' Uhr', c:'warn'});
    if(W.w==='snow') out.push({i:'❄️', t:'Schnee auf der Insel – die Berge von Blacky Hilly sind weiß', c:''});
    if(W.w==='heat') out.push({i:'🥵', t:'Hitzewelle: '+W.temp+'° – Strände in Miami & Ibiza überfüllt', c:'warn'});
    if(W.w==='fog') out.push({i:'🌫️', t:'Dichter Nebel an der Küste – Sicht unter 200 m', c:''});
    out.push({i:T.i, t:T.n+', '+W.temp+'° · '+WX_SE[W.se]+' auf Isla Döneria', c:''});
    const M=RN.mayor; if(M && M.name) out.push({i:'👑', t:'Bürgermeister heute: @'+M.name+' – per Los gewählt'+(M.n>1?' aus '+M.n+' Kandidaten':''), c:'gold'});
    else out.push({i:'🗳️', t:'Heute kein Bürgermeister – kandidiere kostenlos, morgen wird gelost!', c:''});
    try{ const n=(RV.next&&RV.next.L.length)||0; if(n) out.push({i:'🗳️', t:n+' Kandidat'+(n>1?'en':'')+' für die Wahl morgen – jede Stimme zählt!', c:''}); }catch(e){}
    if(RN.kasse) out.push({i:'💰', t:'Stadtkasse: '+fmtMoney(RN.kasse)+' € – finanziert neue Straßen, Parks & Laternen', c:''});
    try{ const ev=evListAll(); if(ev && ev.length) out.push({i:'🎉', t:'Event läuft: '+ev.map(c=>c.ev.icon+' '+c.ev.name).join(' + '), c:'ev'}); }catch(e){}
    try{ const lux=RE_PROPS.filter(p=>p.lux && !reOwnerOf(p)).length; if(lux) out.push({i:'🏝️', t:'Noch '+lux+' Luxus-Anwesen zu haben – ab '+fmtMoney(6e9)+' €', c:''}); }catch(e){}
    const hk=Math.floor(Date.now()/3600000); const jam=['Stau auf der Ibiza-Brücke – 12 Min. Verzögerung','Freie Fahrt auf der I-95','Baustelle am Kreisverkehr Jeyko','Viel Verkehr Richtung Miami Beach','Unfall am Wüstenpass geräumt – alles frei'][Math.floor(wxHash(hk*29)*5)];
    out.push({i:'🚗', t:jam, c:''});
    out.push({i:{autumn:'🍂', winter:'⛄', spring:'🌸', summer:'🏖️'}[W.se], t:{autumn:'Herbst auf Isla: bunte Blätter im Everglow-Wald', winter:'Winter auf Isla: Glühwein am Rathausplatz', spring:'Frühling: die Kirschbäume im Park blühen', summer:'Sommer: Hochsaison an allen Stränden'}[W.se], c:''});
    return out; }
  function rmHud(){ const B=el('reWxBar'); if(!B) return; const W=wxNow(), T=WX_T[W.w]; const H=rmHeadlines(W); const h=H[RN.i%H.length];
    try{ const rr=el('reRoot'); if(rr){ if(!el('reWxFx')){ const fx=document.createElement('div'); fx.id='reWxFx'; rr.appendChild(fx); }
      [['wxRain','rain'],['wxStorm','storm'],['wxSnow','snow'],['wxFog','fog'],['wxHeat','heat']].forEach(([c,w])=>rr.classList.toggle(c, W.w===w)); } }catch(e){}
    try{ const ch=el('reChips'), rr=el('reRoot'); if(ch && rr){ const A=ch.getBoundingClientRect(), Bq=rr.getBoundingClientRect(); if(A.height) B.style.top=Math.round(A.bottom-Bq.top+6)+'px'; } }catch(e){}
    B.innerHTML='<button class="reWx'+(W.flood||W.w==='storm'?' warn':'')+'" id="reWxB"><b>'+T.i+'</b><span>'+W.temp+'°</span><small>'+T.n+'</small></button>'+
      '<button class="reTick '+(h.c||'')+'" id="reTick"><i>'+h.i+'</i><span>'+musEsc(h.t)+'</span></button>';
    el('reWxB').onclick=ev=>{ ev.stopPropagation(); rmNewsOpen(); try{ sfxTap(); }catch(e){} };
    el('reTick').onclick=ev=>{ ev.stopPropagation(); rmNewsOpen(); try{ sfxTap(); }catch(e){} }; }
  setInterval(()=>{ try{ if(currentApp!=='immobilien') return; RN.i++; rmHud(); rmCityLoad(false); }catch(e){} }, 6500);
  // Blitze bei Gewitter (auch in der 2D-Karte)
  (function rmFlash(){ setTimeout(rmFlash, 3500+Math.random()*7000); try{ if(currentApp!=='immobilien') return; const rr=el('reRoot'); if(!rr || !rr.classList.contains('wxStorm')) return; rr.classList.add('wxFlash'); setTimeout(()=>rr.classList.remove('wxFlash'), 90); setTimeout(()=>{ rr.classList.add('wxFlash'); setTimeout(()=>rr.classList.remove('wxFlash'), 70); }, 180); try{ if(RM3.wx) RM3.wx.flash=1; }catch(e){} }catch(e){} })();
  function rmNewsOpen(){ const O=el('reNews'); if(!O) return; rmCityLoad(false); const W=wxNow(), T=WX_T[W.w], M=RN.mayor;
    const fc=[]; for(let k=1;k<=8;k++){ const t=W.until+(k-1)*10800000; const w=wxAt(t+60000); fc.push('<div><small>'+rmHr(t)+'</small><b>'+WX_T[w.w].i+'</b><span>'+w.temp+'°</span></div>'); }
    const H=rmHeadlines(W);
    O.innerHTML='<div class="rnIn"><div class="rnHead"><div><b>ISLA NEWS</b><small>'+new Date().toLocaleDateString('de-DE',{weekday:'long', day:'numeric', month:'long'})+'</small></div><button class="rnX" id="rnX">✕</button></div>'+
      '<div class="rnWx'+(W.flood||W.w==='storm'?' warn':'')+'"><div class="rnNow"><b>'+T.i+'</b><div><strong>'+W.temp+'°</strong><span>'+T.n+' · '+WX_SE[W.se]+'</span><small>gilt bis '+rmHr(W.until)+' Uhr'+(W.live?' · vom Admin gesetzt':'')+'</small></div></div><div class="rnFc">'+fc.join('')+'</div>'+
        (W.flood&&W.flood.length?'<div class="rnAlert">🌊 <b>Hochwasser</b> in '+W.flood.map(f=>musEsc(f.n)).join(' & ')+' – das Wasser steht auf den Straßen.</div>':'')+'</div>'+
      '<div class="rnMayor"><div class="rnCrown">👑</div><div><small>BÜRGERMEISTER HEUTE</small><b>'+(M&&M.name?'@'+musEsc(M.name):(M?'noch niemand':'wird geladen …'))+'</b><span>'+(M&&M.name?'Ausgelost'+(M.n>1?' aus '+M.n+' Kandidaten':'')+' · hatte '+Math.round((M.chance||1)*100)+' % Chance · '+M.votes+' Stimme'+(M.votes===1?'':'n'):'Jeden Tag wird unter allen Kandidaten gelost. Der Gewinner bekommt die goldene Statue am Kreisverkehr in Jeyko.')+'</span></div></div>'+
      rvHtml()+
      '<div class="rnKasse"><span>🏛️ Stadtkasse</span><b>'+(RN.kasse?fmtMoney(RN.kasse)+' €':'–')+'</b><small>Deine Steuern gesamt: '+fmtMoney((typeof econ!=='undefined'&&econ.taxAll)||0)+' €</small></div>'+
      '<div class="rnSec">MELDUNGEN</div><div class="rnList">'+H.map(h=>'<div class="'+(h.c||'')+'"><i>'+h.i+'</i><span>'+musEsc(h.t)+'</span></div>').join('')+'</div></div>';
    O.classList.remove('hidden'); try{ rvBind(); }catch(e){} el('rnX').onclick=()=>{ O.classList.add('hidden'); try{ sfxTap(); }catch(e){} }; O.onclick=e=>{ if(e.target===O) O.classList.add('hidden'); }; }
  // ---------- Admin: Wetter setzen ----------
  function admWxHtml(){ const L=(ON.live&&ON.live.wx)||null, on=L&&L.until>Date.now();
    return '<div class="admSec">🌦️ Wetter auf der Insel</div><div class="admCard"><p class="admHint">Automatisch wechselt das Wetter alle 3 Std. nach Jahreszeit (für alle gleich). Hier kannst du es für 60 Min. festlegen.'+(on?' <b>Aktiv: '+WX_T[L.w].i+' '+WX_T[L.w].n+(L.flood?' + 🌊':'')+' bis '+rmHr(L.until)+'</b>':'')+'</p>'+
      '<div class="admWxB">'+[['auto','🔄','Auto'],['clear','☀️','Sonne'],['cloudy','⛅','Wolken'],['rain','🌧️','Regen'],['storm','⛈️','Gewitter'],['fog','🌫️','Nebel'],['snow','🌨️','Schnee'],['heat','🥵','Hitze'],['flood','🌊','Hochwasser']].map(([k,i,n])=>'<button data-awx="'+k+'"><i>'+i+'</i>'+n+'</button>').join('')+'</div></div>'; }
  function admWxBind(){ document.querySelectorAll('[data-awx]').forEach(b=>b.onclick=()=>{ const k=b.dataset.awx;
    if(k==='auto') adminWrite({wx:null}, '🔄 Wetter wieder automatisch', '🌦️');
    else adminWrite({wx:{w:k==='flood'?'storm':k, flood:k==='flood', until:Date.now()+3600000}}, (k==='flood'?'🌊 Hochwasser':WX_T[k].i+' '+WX_T[k].n)+' für 60 Min. gesetzt', '🌦️'); }); }
