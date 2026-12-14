  // ===================================================================================
  // ============ v1.00: Geplanter Admin Abuse, Events-App, Admin-Werkzeuge ============
  // ===================================================================================
  const APP_VER='1.00', APP_VER_TAG='Release';
  let VER_LATEST='';
  const AB_WEEK=7*86400000, AB_WD=['So','Mo','Di','Mi','Do','Fr','Sa'];
  const abFmt=t=>{ const d=new Date(t); return AB_WD[d.getDay()]+', '+d.toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})+' · '+d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' Uhr'; };
  const abIn=ms=>{ if(ms<=0) return 'jetzt'; const m=Math.ceil(ms/60000), d=Math.floor(m/1440), h=Math.floor((m%1440)/60), mm=m%60; return 'in '+(d?d+' Tg ':'')+(h?h+' Std ':'')+(!d?mm+' Min':''); };
  // ---------- Geplante Shows (laufen bei allen Spielern automatisch – auch wenn der Admin offline ist) ----------
  function abList(){ try{ const l=ON&&ON.live&&ON.live.abuse; return Array.isArray(l)?l.filter(a=>a && a.id && a.at && Array.isArray(a.steps)):[]; }catch(e){ return []; } }
  const abDur=ab=>{ const s=ab.steps; if(!s.length) return 0; const L=s[s.length-1]; let d=(L.off||0)+(L.wait||0)*1000; s.forEach(st=>{ if(st.t==='ev'||st.t==='snap') d=Math.max(d,(st.off||0)+(st.t==='snap'?SNAP_DELAY:0)+(st.min||5)*60000); if(st.t==='hack') d=Math.max(d,(st.off||0)+(HK_T.fightEnd+60)*1000); }); return d; };
  function abOccs(ab, now){ if(!ab.wk) return [ab.at]; const k=Math.floor((now-ab.at)/AB_WEEK); const out=[]; for(let j=Math.max(0,k-1); j<=Math.max(0,k+1); j++) out.push(ab.at+j*AB_WEEK); return out; }
  function abNext(ab, now){ const d=abDur(ab); const o=abOccs(ab,now).filter(s=>s+d>now).sort((a,b)=>a-b); return o.length?{start:o[0], end:o[0]+d}:null; }
  let abCache={t:0, v:null};
  function schedItems(){ const now=Date.now(); if(abCache.v && now-abCache.t<1000) return abCache.v; const R={events:[], snaps:[], msgs:[], gifts:[], hacks:[]};
    abList().forEach(ab=>{ abOccs(ab, now).forEach(s=>{ const evs=[], key=ab.id+'_'+s;
      ab.steps.forEach((st,i)=>{ const tt=s+(st.off||0);
        if(st.t==='ev') (st.keys||[]).forEach((k,j)=>evs.push({id:key+'_'+i+'_'+j, key:k, start:tt, end:tt+(st.min||5)*60000, sch:1}));
        else if(st.t==='snap'){ R.snaps.push({id:'sn'+key+'_'+i, at:tt, keys:st.keys||[], min:st.min||5, text:st.text||''}); (st.keys||[]).forEach((k,j)=>evs.push({id:key+'_'+i+'_'+j, key:k, start:tt+SNAP_DELAY, end:tt+SNAP_DELAY+(st.min||5)*60000, sch:1})); }
        else if(st.t==='stop') evs.forEach(e=>{ if(e.start<tt && e.end>tt) e.end=tt; });
        else if(st.t==='msg') R.msgs.push({id:'m'+key+'_'+i, t:tt, text:st.text||'', style:st.style||'white', live:!!st.live});
        else if(st.t==='gift') R.gifts.push({id:'g'+key+'_'+i, t:tt, amount:+st.amount||0, text:st.text||''});
        else if(st.t==='hack') R.hacks.push({id:'hks'+key+'_'+i, at:tt+8000, by:ab.by||'Owner'}); });
      R.events=R.events.concat(evs); }); });
    abCache={t:now, v:R}; return R; }
  function schedEvents(){ const now=Date.now(); return schedItems().events.filter(e=>e.end>now && EV_ALL.some(x=>x.key===e.key)); }
  function schedHackNow(){ const now=Date.now(); return schedItems().hacks.filter(h=>now>=h.at-1000 && now<h.at+(HK_T.fightEnd-10)*1000).sort((a,b)=>b.at-a.at)[0]||null; }
  function schedHackDone(){ const now=Date.now(); return schedItems().hacks.some(h=>now>=h.at+(HK_T.fightEnd+40)*1000); }
  function schedGxPost(){ const now=Date.now(); for(const h of schedItems().hacks){ const f=h.at+(HK_T.fightEnd+35)*1000; if(now>=f && now<f+5*60000) return {start:f, end:f+5*60000}; } return null; }
  function hkPickLive(){ const s=schedHackNow(); if(s) return s; try{ return ON&&ON.live&&ON.live.hack; }catch(e){ return null; } }
  // Alle aktiven Events aus (auch automatische) & Events komplett aus
  function evSkip(id){ try{ const s=ON&&ON.live&&ON.live.skip; return !!(s && Array.isArray(s.ids) && s.until>Date.now() && s.ids.includes(id)); }catch(e){ return false; } }
  const evAllOff=()=>{ try{ return !!(ON&&ON.live&&ON.live.evOff); }catch(e){ return false; } };
  function gxWindow(){ return null; if(evAllOff()) return null; let w=gxWindow0(); if(!w){ try{ w=schedGxPost(); }catch(e){} } if(w && !w.admin && evSkip('gx'+w.start)) return null; return w; }
  // Nachrichten, Geschenke, Snaps aus geplanten Shows · "Alle gleich" vom Admin
  setInterval(()=>{ try{
    if(!currentAccountId || !el('startScreen').classList.contains('hidden')) return; const now=Date.now(), S=schedItems(), seen=onSeenList();
    S.msgs.forEach(m=>{ if(now>=m.t && now<m.t+(m.live?60000:6*3600000) && !seen.includes(m.id) && m.text){ onMarkSeen(m.id); onShoutQ(m.text, m.live?{style:m.style,ms:6000}:{style:m.style}); } });
    S.gifts.forEach(g=>{ if(now>=g.t && now<g.t+86400000 && g.amount>0 && !adminGifts.includes(g.id)){ adminGifts.push(g.id); if(adminGifts.length>60) adminGifts=adminGifts.slice(-60);
      money=Math.round((money+g.amount)*100)/100; logTx(g.amount,'Geschenk vom Admin'); updateHud(); try{ sfxCoin(); saveCurrentAccount(); }catch(e){} onShoutQ('+'+fmtMoney(g.amount)+(g.text?' – '+g.text:''), {kind:'gift', ms:6500}); } });
    S.snaps.forEach(sn=>{ if(now>=sn.at && now<sn.at+20000 && !snapSeen(sn.id)) snapPlay(sn); });
    const q=ON.live&&ON.live.equal; if(q && q.id && q.until>now && !adminGifts.includes('eq'+q.id)){ adminGifts.push('eq'+q.id); if(adminGifts.length>60) adminGifts=adminGifts.slice(-60); const parts=[];
      if(q.money!=null && isFinite(q.money)){ money=Math.max(0,Math.round(+q.money*100)/100); parts.push('Geld '+fmtMoney(money)+' €'); }
      if(q.rb!=null && isFinite(q.rb)){ rebirthLevel=Math.max(0,Math.min(REBIRTH_LEVELS.length,Math.floor(q.rb))); parts.push('Rebirth '+rebirthLevel); try{ applyAppLocks(); }catch(e){} }
      if(q.sh!=null && isFinite(q.sh)){ gxState.sh=Math.max(0,Math.floor(q.sh)); parts.push('Shards '+fmtShards(gxState.sh)); }
      try{ updateHud(); saveCurrentAccount(); }catch(e){} if(parts.length) onShoutQ('👑 Der Admin hat alle gleichgestellt: '+parts.join(' · '), {style:'gold', ms:7000}); }
  }catch(e){} }, 2000);
  // geplante Events brauchen regelmäßig eine neue Auswertung (Start/Ende ohne neue Nachricht vom Server)
  setInterval(()=>{ try{ if(ON && ON.live && (abList().length || (ON.live.skip && ON.live.skip.until>Date.now()))) onApplyLive(ON.live); }catch(e){} }, 4000);

  // ---------- Admin: Show planen (Datum, Uhrzeit, jede Woche) ----------
  let admPlan=null;
  function abFromShow(sc, at, wk){ let off=0; const steps=[]; let skipped=0;
    sc.steps.forEach(st=>{ const w=Math.max(0,+st.wait||0); if(st.t==='poll'){ skipped++; off+=w*1000; return; }
      const o={t:st.t, off, wait:w}; if(st.t==='msg'){ o.text=String(st.text||'').slice(0,120); o.style=st.style||'white'; o.live=!!st.live; }
      if(st.t==='ev'||st.t==='snap'){ o.keys=(st.keys||[]).filter(k=>EV_ALL.some(e=>e.key===k)); o.min=Math.max(1,Math.min(240,+st.min||5)); if(st.t==='snap') o.text=String(st.text||'').slice(0,40); }
      if(st.t==='gift'){ o.amount=Math.round(parseAmt(st.amount)*100)/100||0; o.text=String(st.text||'').slice(0,60); }
      steps.push(o); off+=w*1000; });
    return {ab:{id:'ab'+Date.now(), at, wk:!!wk, name:String(sc.name||'Admin Abuse').slice(0,40), by:CL.username||'Owner', steps}, skipped}; }
  function admPlanHtml(){ const esc=musEsc, now=Date.now(); let h='';
    if(admPlan){ const sc=showList().find(x=>x.id===admPlan.id);
      h+='<div class="admCard abPlan"><div class="admSec" style="margin-top:0">⏰ „'+esc(sc?sc.name:'Show')+'“ automatisch starten</div>'+
        '<div class="abRow"><label>Datum<input type="date" id="abDate" value="'+admPlan.date+'"></label><label>Uhrzeit<input type="time" id="abTime" value="'+admPlan.time+'"></label></div>'+
        '<div class="abDays">'+[1,2,3,4,5,6,0].map(d=>'<button data-abd="'+d+'">'+AB_WD[d]+'</button>').join('')+'</div>'+
        '<label class="ssChk"><input type="checkbox" id="abWk"'+(admPlan.wk?' checked':'')+'> 🔁 Jede Woche wiederholen</label>'+
        '<p class="admHint">Die Show startet zur Uhrzeit automatisch bei allen Spielern – auch wenn du offline bist. Umfragen werden dabei übersprungen.</p>'+
        '<div class="showEdBtns"><button class="admGo ghost" id="abCancel">Abbrechen</button><button class="admGo gold" id="abSave">⏰ Planen</button></div></div>'; }
    const L=abList().map(a=>({a, n:abNext(a,now)})).filter(x=>x.n).sort((x,y)=>x.n.start-y.n.start);
    h+='<div class="admSec">⏰ Geplanter Admin Abuse <span>'+L.length+'</span></div>';
    h+=L.length?'<div class="admList">'+L.map(({a,n})=>{ const run=n.start<=now; return '<div class="showRow"><div class="srInfo"><b>'+esc(a.name)+(a.wk?' <i class="live" style="background:#5ac8fa">WÖCHENTLICH</i>':'')+(run?' <i class="live">LÄUFT</i>':'')+'</b><small>'+abFmt(n.start)+' · '+(run?'endet '+abIn(n.end-now):abIn(n.start-now))+'</small><div class="srSteps">'+a.steps.slice(0,10).map(st=>(SHOW_TYPES[st.t]||{i:'•'}).i).join(' ')+'</div></div><div class="srAct"><button class="admMini red" data-abdel="'+esc(a.id)+'">🗑️</button></div></div>'; }).join('')+'</div>'
      :'<div class="admEmpty">Nichts geplant – tippe bei einer Show auf ⏰</div>';
    return h; }
  function admPlanBind(){ const box=el('adminBody');
    box.querySelectorAll('[data-shplan]').forEach(b=>b.onclick=()=>{ const t=new Date(Date.now()+86400000); admPlan={id:b.dataset.shplan, date:t.toISOString().slice(0,10), time:'00:00', wk:false}; adminRender(); el('adminBody').scrollTop=0; });
    box.querySelectorAll('[data-abdel]').forEach(b=>b.onclick=()=>{ const id=b.dataset.abdel; clAsk('Geplanten Admin Abuse löschen?', 'Er startet dann nicht mehr automatisch.', [{label:'Löschen', cls:'red', fn:()=>adminWrite({abuse:abList().filter(a=>a.id!==id)}, '🗑️ Geplanter Admin Abuse gelöscht', '🗑️')},{label:'Abbrechen', cls:'ghost'}]); });
    if(!admPlan) return;
    const sync=()=>{ admPlan.date=el('abDate').value; admPlan.time=el('abTime').value; admPlan.wk=el('abWk').checked; };
    ['abDate','abTime'].forEach(k=>el(k).oninput=sync); el('abWk').onchange=sync;
    box.querySelectorAll('[data-abd]').forEach(b=>b.onclick=()=>{ const want=+b.dataset.abd, d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+1); while(d.getDay()!==want) d.setDate(d.getDate()+1); const p=n=>String(n).padStart(2,'0'); el('abDate').value=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()); sync(); });
    el('abCancel').onclick=()=>{ admPlan=null; adminRender(); };
    el('abSave').onclick=()=>{ sync(); const sc=showList().find(x=>x.id===admPlan.id); if(!sc){ admPlan=null; adminRender(); return; } const at=new Date(admPlan.date+'T'+(admPlan.time||'00:00')).getTime();
      if(!(at>Date.now()+30000)){ showToast('⏰ Wähle eine Zeit in der Zukunft'); sfxError(); return; } if(!sc.steps.length){ showToast('✏️ Die Show hat noch keine Schritte'); return; }
      const {ab, skipped}=abFromShow(sc, at, admPlan.wk), now=Date.now(); const keep=abList().filter(a=>abNext(a,now)).slice(-9);
      adminWrite({abuse:keep.concat([ab])}, '⏰ „'+ab.name+'“ geplant: '+abFmt(at)+(ab.wk?' (jede Woche)':'')+(skipped?' · '+skipped+' Umfrage übersprungen':''), '⏰'); admPlan=null; }; }
  // ---------- Admin: Show-Schritte Snap & Hack-Film ----------
  async function admDoSnap(keys, min, text){ keys=(keys||[]).filter(k=>EV_ALL.some(e=>e.key===k)); if(!keys.length) return; const now=Date.now();
    const add=keys.map((k,i)=>({id:'e'+now+'_'+i, key:k, start:now+SNAP_DELAY, end:now+SNAP_DELAY+min*60000})), cur=onLiveEvents(ON.live).filter(e=>!e.sch && !keys.includes(e.key));
    await adminWrite({events:cur.concat(add), event:null, snap:{id:'s'+now, at:now, keys, ids:add.map(x=>x.id), min, text:String(text||'').trim().slice(0,40)}}, '🫰 SNAP! '+keys.length+' Event'+(keys.length===1?'':'s')+' für '+min+' Min', '🫰'); }
  async function admDoHack(){ const now=Date.now(), at=now+8000; await adminWrite({hack:{id:'hk'+now, at, by:CL.username||((ON.user&&ON.user.displayName)||'Owner')}, galaxy:{on:true, since:at+(HK_T.fightEnd+40)*1000, post:{from:at+(HK_T.fightEnd+35)*1000, to:at+(HK_T.fightEnd+35)*1000+5*60000}}}, '💀 Hack-Film startet in 8 s für alle', '💀'); }
  // ---------- Admin: alle aktiven Events aus · Events komplett aus ----------
  function admAllActiveOff(){ const now=Date.now(), L=evListAll().filter(c=>!c.own), ids=L.map(c=>c.id), until=Math.max(now+60000, ...L.map(c=>c.end||0));
    clAsk('Alle aktiven Events aus?', L.length?'Gerade laufen: '+L.map(c=>c.ev.icon+' '+c.ev.name).join(', ')+'. Auch automatische Events (z. B. das 0:00-Event) und Galaxy werden beendet.':'Gerade läuft kein Event.', [
      {label:'⛔ Alle ausschalten', cls:'red', fn:()=>adminWrite({events:[], event:null, skip:{ids, until}}, '⛔ Alle aktiven Events ausgeschaltet', '⛔')}, {label:'Abbrechen', cls:'ghost'}]); }
  function admEvOffHtml(){ const off=evAllOff(), r=evRot(); return '<div class="admSec">⚡ Events komplett</div><div class="admCard"><p>'+(off?'⛔ <b>Alle Events sind AUS</b> – keine automatischen Events, keine Admin-Events, keine Galaxy. Gekaufte Shop-Events laufen weiter.':'✅ Events sind an'+(r&&!r.keys.length?' (automatische Rotation aus)':'')+'.')+'</p>'+
    '<div class="admPBtns"><button class="admPB '+(off?'give':'zero')+'" id="admEvMaster">'+(off?'✅ Events wieder AN':'⛔ Events komplett AUS')+'</button><button class="admPB take" id="admEvNow">⏹️ Laufende aus</button></div></div>'; }
  function admEvOffBind(){ if(el('admEvMaster')) el('admEvMaster').onclick=()=>{ const off=evAllOff(); adminWrite({evOff:!off}, off?'✅ Events wieder an':'⛔ Alle Events komplett aus', off?'✅':'⛔'); }; if(el('admEvNow')) el('admEvNow').onclick=admAllActiveOff; }
  // ---------- Admin: alle Spieler gleich setzen ----------
  const admEq={money:'', rb:'', sh:''};
  function admEqHtml(){ const esc=musEsc, q=ON.live&&ON.live.equal, now=Date.now();
    return '<div class="admSec">⚖️ Alle Spieler gleich setzen</div><div class="admCard"><p class="admHint" style="margin-top:0">Was du ausfüllst, wird bei <b>jedem</b> Spieler genau auf diesen Wert gesetzt (einmal, sobald er online kommt – 7 Tage lang). Leere Felder bleiben, wie sie sind.</p>'+
      '<div class="abRow"><label>💶 Geld<input id="admEqM" placeholder="z. B. 1M" value="'+esc(admEq.money)+'"></label><label>🔁 Rebirth<input id="admEqR" type="number" min="0" max="'+REBIRTH_LEVELS.length+'" placeholder="0–'+REBIRTH_LEVELS.length+'" value="'+esc(admEq.rb)+'"></label><label>💎 Shards<input id="admEqS" type="number" min="0" placeholder="z. B. 0" value="'+esc(admEq.sh)+'"></label></div>'+
      '<div class="admPBtns"><button class="admPB set" id="admEqGo">⚖️ Für alle gleich setzen</button><button class="admPB take" id="admEqSh0">💎 Shards von allen wegnehmen</button></div>'+
      (q&&q.until>now?'<p class="admHint">Aktiv: '+[q.money!=null?'Geld '+fmtMoney(q.money):'', q.rb!=null?'Rebirth '+q.rb:'', q.sh!=null?'Shards '+q.sh:''].filter(Boolean).join(' · ')+' · noch '+abIn(q.until-now).replace('in ','')+' <button class="admMini" id="admEqStop">Beenden</button></p>':'')+'</div>'; }
  function admEqBind(){ if(!el('admEqGo')) return; const sync=()=>{ admEq.money=el('admEqM').value; admEq.rb=el('admEqR').value; admEq.sh=el('admEqS').value; }; ['admEqM','admEqR','admEqS'].forEach(k=>el(k).oninput=sync);
    const send=(q,txt)=>clAsk('Wirklich für ALLE?', txt+' – das kann man nicht rückgängig machen.', [{label:'⚖️ Ja, für alle', cls:'red', fn:()=>adminWrite({equal:Object.assign({id:'q'+Date.now(), until:Date.now()+7*86400000}, q)}, '⚖️ '+txt, '⚖️')},{label:'Abbrechen', cls:'ghost'}]);
    el('admEqGo').onclick=()=>{ sync(); const q={}; const parts=[]; if(admEq.money.trim()!==''){ const a=parseAmt(admEq.money); if(!(a>=0)){ showToast('✏️ Geld-Betrag prüfen'); return; } q.money=Math.round(a*100)/100; parts.push('Geld '+fmtMoney(q.money)); }
      if(admEq.rb.trim()!==''){ q.rb=Math.max(0,Math.min(REBIRTH_LEVELS.length,Math.floor(+admEq.rb||0))); parts.push('Rebirth '+q.rb); } if(admEq.sh.trim()!==''){ q.sh=Math.max(0,Math.floor(+admEq.sh||0)); parts.push('Shards '+q.sh); }
      if(!parts.length){ showToast('✏️ Mindestens ein Feld ausfüllen'); return; } send(q, 'Alle: '+parts.join(' · ')); };
    el('admEqSh0').onclick=()=>send({sh:0}, 'Shards von allen Spielern auf 0');
    if(el('admEqStop')) el('admEqStop').onclick=()=>adminWrite({equal:null}, '⏹️ Gleichsetzen beendet', '⏹️'); }
  // ---------- Admin: Shards bei einem Spieler ----------
  async function admPShard(mode){ const p=admP.sel; if(!p) return; const a=Math.floor(parseAmt(admP.amt)); if(!(a>=0) || (mode!=='set' && !a)){ showToast('✏️ Anzahl Shards eingeben (z. B. 500 oder 10k)'); return; }
    try{ await ON.fs.addDoc(ON.fs.collection(ON.db,'adminOps'), {toUid:p.uid, toName:p.username, mode:'sh', amount:mode==='take'?-a:a, set:mode==='set', note:admP.note.trim().slice(0,60), at:Date.now(), applied:false});
      const txt='@'+p.username+': Shards '+(mode==='set'?'auf '+a.toLocaleString('de-DE')+' gesetzt':(mode==='take'?'−':'+')+a.toLocaleString('de-DE')); showToast('💎 '+txt); admLog('💎', txt); sfxWin(); admP.amt=''; adminRender(); }
    catch(e){ showToast(e&&e.code==='permission-denied'?'⛔ Keine Admin-Rechte':'⚠️ Fehler: '+((e&&e.code)||'')); sfxError(); } }
  // ---------- Admin: Infos für die Events-App ----------
  const NW_KINDS=[['info','ℹ️','Info'],['abuse','👑','Admin Abuse'],['update','🔄','Update'],['warn','⚠️','Wichtig']];
  const admNw={k:'info', title:'', text:'', date:'', time:'20:00'};
  function nwList(){ try{ const l=ON&&ON.live&&ON.live.news; return Array.isArray(l)?l.filter(n=>n&&n.id):[]; }catch(e){ return []; } }
  function admNewsHtml(){ const esc=musEsc, L=nwList();
    let h='<div class="admSec">📰 Neuer Eintrag in der Events-App</div><div class="admChips">'+NW_KINDS.map(([k,i,n])=>'<button class="admChip'+(admNw.k===k?' on':'')+'" data-nwk="'+k+'">'+i+' '+n+'</button>').join('')+'</div>'+
      '<input id="nwTitle" maxlength="60" placeholder="Titel, z. B. Admin Abuse am Dienstag!" value="'+esc(admNw.title)+'"><textarea id="nwText" maxlength="400" placeholder="Text …">'+esc(admNw.text)+'</textarea>'+
      (admNw.k==='abuse'?'<div class="abRow"><label>Datum<input type="date" id="nwDate" value="'+admNw.date+'"></label><label>Uhrzeit<input type="time" id="nwTime" value="'+admNw.time+'"></label></div>':'')+
      '<div class="admPBtns"><button class="admPB give" id="nwGo">📰 Veröffentlichen</button><button class="admPB set" id="nwTpl">🔄 Vorlage: Update / Cache leeren</button></div>';
    h+='<div class="admSec">Veröffentlicht <span>'+L.length+'</span></div>'+(L.length?'<div class="admList">'+L.map(n=>{ const K=NW_KINDS.find(k=>k[0]===n.k)||NW_KINDS[0]; return '<div class="showRow"><div class="srInfo"><b>'+K[1]+' '+esc(n.title||K[2])+'</b><small>'+(n.when?abFmt(n.when)+' · ':'')+'gepostet '+new Date(n.at).toLocaleDateString('de-DE')+'</small></div><div class="srAct"><button class="admMini red" data-nwdel="'+esc(n.id)+'">🗑️</button></div></div>'; }).join('')+'</div>':'<div class="admEmpty">Noch keine Einträge</div>');
    h+='<p class="admHint">Geplante Shows (⏰ im Tab 🎬 Show) erscheinen automatisch in der Events-App mit Countdown.</p>';
    return h; }
  function admNewsBind(){ const box=el('adminBody');
    box.querySelectorAll('[data-nwk]').forEach(b=>b.onclick=()=>{ admNw.k=b.dataset.nwk; if(admNw.k==='abuse' && !admNw.date){ const t=new Date(Date.now()+86400000); admNw.date=t.toISOString().slice(0,10); } adminRender(); });
    el('nwTitle').oninput=()=>admNw.title=el('nwTitle').value; el('nwText').oninput=()=>admNw.text=el('nwText').value; if(el('nwDate')){ el('nwDate').oninput=()=>admNw.date=el('nwDate').value; el('nwTime').oninput=()=>admNw.time=el('nwTime').value; }
    el('nwTpl').onclick=()=>{ admNw.k='update'; admNw.title='Neue Version '+APP_VER+' ist da!'; admNw.text='Wenn du noch die alte Version siehst: Seite neu laden. Hilft das nicht, den Browser-Cache leeren (Einstellungen → Browserdaten löschen → Bilder & Dateien im Cache) und die Seite neu öffnen.'; adminRender(); };
    el('nwGo').onclick=()=>{ const title=admNw.title.trim(), text=admNw.text.trim(); if(!title && !text){ showToast('✏️ Titel oder Text eingeben'); return; } const n={id:'n'+Date.now(), k:admNw.k, title:title.slice(0,60), text:text.slice(0,400), at:Date.now()};
      if(admNw.k==='abuse'){ const w=new Date(admNw.date+'T'+(admNw.time||'20:00')).getTime(); if(w>0) n.when=w; }
      adminWrite({news:[n].concat(nwList()).slice(0,30)}, '📰 In der Events-App veröffentlicht', '📰'); admNw.title=''; admNw.text=''; };
    box.querySelectorAll('[data-nwdel]').forEach(b=>b.onclick=()=>adminWrite({news:nwList().filter(n=>n.id!==b.dataset.nwdel)}, '🗑️ Eintrag gelöscht', '🗑️')); }
  // ---------- App: Events & Infos ----------
  const nwSeenKey=()=>SAVE_NS+'newsSeen';
  function nwUnread(){ let s=0; try{ s=+localStorage.getItem(nwSeenKey())||0; }catch(e){} const now=Date.now(); let n=nwList().filter(x=>x.at>s).length; n+=abList().filter(a=>{ const nx=abNext(a,now); return nx && (+a.id.slice(2)||0)>s; }).length; return n; }
  function nwBadge(){ const ic=document.querySelector('.appIcon[data-app="news"] .glyph'); if(!ic) return; const n=nwUnread(); let b=ic.querySelector('.nwBadge'); if(!n){ if(b) b.remove(); return; } if(!b){ b=document.createElement('i'); b.className='nwBadge'; ic.appendChild(b); } b.textContent=n>9?'9+':n; }
  setInterval(()=>{ try{ nwBadge(); if(currentApp==='news') nwRender(true); }catch(e){} }, 3000);
  function nwOpen(){ try{ localStorage.setItem(nwSeenKey(), String(Date.now())); }catch(e){} nwRender(); nwBadge(); }
  function nwRender(soft){ const root=el('nwRoot'); if(!root) return; const esc=musEsc, now=Date.now();
    const newer=VER_LATEST && VER_LATEST!==BUILD_ID;
    let h='<div class="nwTop"><button class="ssBack" id="nwBack">‹</button><div class="ssTit"><b>Events & Infos</b><small>Admin Abuse · Updates · Wichtiges</small></div></div><div class="nwBody">';
    h+='<div class="nwVer'+(newer?' old':'')+'"><div><small>DönerPhone</small><b>Version '+APP_VER+' · '+APP_VER_TAG+'</b><em>Build '+BUILD_ID+'</em></div>'+(newer?'<div class="nwUpd"><b>⚠️ Neue Version verfügbar</b><small>Seite neu laden. Klappt das nicht: Browser-Cache leeren und neu öffnen.</small><button id="nwReload">🔄 Jetzt aktualisieren</button></div>':'<span class="nwOk">✅ Neuester Stand</span>')+'</div>';
    const live=evListAll(); if(live.length) h+='<div class="nwSec">🔴 Gerade live</div><div class="nwLive">'+live.map(c=>'<span>'+c.ev.icon+' '+esc(c.ev.name)+' <b>'+evMMSS(c.end-now)+'</b></span>').join('')+'</div>';
    const ab=abList().map(a=>({a, n:abNext(a,now)})).filter(x=>x.n).map(x=>({t:x.n.start, end:x.n.end, title:x.a.name, wk:x.a.wk, auto:1}));
    const manual=nwList().filter(n=>n.k==='abuse' && n.when && n.when>now-3*3600000).map(n=>({t:n.when, title:n.title||'Admin Abuse', text:n.text}));
    const all=ab.concat(manual).sort((x,y)=>x.t-y.t);
    h+='<div class="nwSec">👑 Admin Abuse</div>'+(all.length?all.map(x=>{ const run=x.t<=now && (!x.end || x.end>now); return '<div class="nwAb'+(run?' run':'')+'"><div class="nwAbT"><b>'+esc(x.title)+'</b>'+(x.wk?'<i>jede Woche</i>':'')+'</div><small>'+abFmt(x.t)+'</small>'+(x.text?'<p>'+esc(x.text)+'</p>':'')+'<em>'+(run?'🔴 LÄUFT JETZT':'⏳ '+abIn(x.t-now))+'</em></div>'; }).join(''):'<div class="nwEmpty">Gerade ist kein Admin Abuse angekündigt – schau später wieder rein!</div>');
    const up=(!evAllOff() && typeof evUpcoming==='function'?evUpcoming(4):[]).map(u=>({t:u.start, n:u.ev.icon+' '+esc(u.ev.name)}));
    try{ if(!evAllOff() && gxUnlocked()){ const H=3600000; let s=Math.floor(now/H)*H+GX_MIN*60000; if(s+GX_DUR<=now) s+=H; up.push({t:s, n:'🌌 Galaxy + ⚔️ Bosskampf'}); } }catch(e){}
    up.sort((a,b)=>a.t-b.t);
    h+='<div class="nwSec">⚡ Nächste Events</div>'+(up.length?up.slice(0,5).map(u=>'<div class="nwEv"><span>'+new Date(u.t).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+'</span><b>'+u.n+'</b></div>').join(''):'<div class="nwEmpty">'+(evAllOff()?'Events sind gerade vom Admin ausgeschaltet':'Keine Events geplant')+'</div>');
    const posts=nwList().filter(n=>n.k!=='abuse');
    h+='<div class="nwSec">📌 Infos</div>'+(posts.length?posts.map(n=>{ const K=NW_KINDS.find(k=>k[0]===n.k)||NW_KINDS[0]; return '<div class="nwPost k-'+n.k+'"><div class="nwPT"><span>'+K[1]+'</span><b>'+esc(n.title||K[2])+'</b></div>'+(n.text?'<p>'+esc(n.text)+'</p>':'')+'<small>'+new Date(n.at).toLocaleDateString('de-DE')+'</small></div>'; }).join(''):'<div class="nwEmpty">Keine neuen Infos</div>');
    h+='<div class="madeBy home">Made by <b>Ömer</b></div></div>';
    if(soft && root.dataset.sig===h) return; const sc=(root.querySelector('.nwBody')||{}).scrollTop||0; root.dataset.sig=h; root.innerHTML=h; const b=root.querySelector('.nwBody'); if(b) b.scrollTop=sc;
    el('nwBack').onclick=()=>openApp('home'); if(el('nwReload')) el('nwReload').onclick=()=>{ try{ saveCurrentAccount(); clSave(true); }catch(e){} setTimeout(()=>location.replace(location.pathname+'?v='+(VER_LATEST||Date.now())),300); }; }
  // Hat ein geplanter Hack-Film stattgefunden, schaltet der Admin-Client Galaxy dauerhaft frei
  let abGxDone=false; setInterval(()=>{ try{ if(abGxDone || !ON.admin || !ON.live) return; const g=ON.live.galaxy; if(g && g.on) return; if(schedItems().hacks.some(h=>Date.now()>=h.at+(HK_T.fightEnd+40)*1000)){ abGxDone=true; adminWrite({galaxy:{on:true, since:Date.now()}}, '🌌 Galaxy freigeschaltet (geplanter Hack-Film)', '🌌'); } }catch(e){} }, 15000);
