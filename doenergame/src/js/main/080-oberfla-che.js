  // ================= OBERFLÄCHE =================
  const trE = fbEsc;
  function trOvrClass(o){ return o>=85?'o5':o>=78?'o4':o>=70?'o3':o>=62?'o2':'o1'; }
  function trPChip(p, extra){ return '<span class="trOvr '+trOvrClass(p.ovr)+'">'+p.ovr+'</span>'+(extra||''); }
  function trRender(){
    const box=el('trRoot'); if(!box) return;
    el('fbHdrInfo').textContent = tr.stage==='career' ? FB_LEAGUES[tr.league].flag+' Saison '+tr.season+' · ST '+Math.min(trRounds(tr.league),trMyRound()+1)+'/'+trRounds(tr.league) : '';
    if(trView==='match' && trM) return trMatchRender();
    if(trView==='post' && trM) return trPostRender();
    if(tr.stage==='none') return trIntroRender();
    if(tr.stage==='trial'){ if(tr.trial && tr.trial.done) return trTrialEndRender(); return trTrialRender(); }
    if(tr.stage==='fired') return trFiredRender();
    return trHubRender();
  }
  function trIntroRender(){
    const box=el('trRoot');
    box.innerHTML='<div class="fbHero trHero"><div class="fbHeroGlow"></div><div class="fbHeroKicker">TRAINER-KARRIERE</div><div class="fbHeroTitle">Vom Lehrgang<br>zum Weltmeister-Trainer</div>'+
      '<div class="fbHeroText">Bestehe den <b>Trainerlehrgang</b>: 2 Probespiele, in denen du Formation und Taktik selbst wählst. Je besser du abschneidest, desto bessere Vereine bieten dir einen Job an. Danach: Kader bauen, Transfers, Liga, Pokal, Europa – und vielleicht die Nationalmannschaft bei der WM.</div></div>'+
      '<label class="fbLabel" for="trNameIn">Dein Trainername</label><input id="trNameIn" class="fbInput" maxlength="18" placeholder="z.B. Ömer" value="'+trE(tr.name||fb.name||'')+'">'+
      '<label class="fbLabel" for="trNatSel">Nationalität</label><select id="trNatSel" class="fbInput">'+FB_NATIONS.map(n=>'<option value="'+n.sh+'"'+(n.sh===(tr.nation||fb.nation||'GER')?' selected':'')+'>'+n.flag+' '+n.n+'</option>').join('')+'</select>'+
      '<button class="fbBtn primary" id="trStartBtn">🎓 Trainerlehrgang starten</button>';
    el('trStartBtn').onclick=trTrialStart;
  }
  function trTrialRender(){
    const T=tr.trial, k=T.games.length, o=T.opp[Math.min(1,k)];
    let h='<div class="trBanner"><b>🎓 Trainerlehrgang · Probespiel '+(k+1)+'/2</b><span>Gegner: '+trE(o.n)+' (Stärke '+o.r+'). Stell Formation & Taktik ein und spiel das Spiel.</span></div>';
    if(T.games.length) h+='<div class="trMiniRes">'+T.games.map((g,i)=>'<span class="'+g.res+'">Spiel '+(i+1)+': '+g.my+':'+g.th+' vs '+trE(g.opp)+'</span>').join('')+'</div>';
    h+=trTacticsHtml(T.squad, true);
    h+='<button class="fbBtn primary" id="trTrialGo">▶ Probespiel '+(k+1)+' starten</button>';
    el('trRoot').innerHTML=h; trTacticsBind(T.squad, true);
    el('trTrialGo').onclick=trTrialPlay;
  }
  function trTrialEndRender(){
    const T=tr.trial; const offers=T.offersList||(T.offersList=trTrialOffers());
    let h='<div class="fbResultHead">🎓 Lehrgang bestanden!</div><div class="fbStatRow"><div><b>'+T.pts+'</b>Punkte</div><div><b>'+(T.gd>0?'+':'')+T.gd+'</b>Tordifferenz</div><div><b>'+tr.rep+'</b>Ruf</div></div>';
    h+='<div class="fbPanelHead" style="margin:6px 0 8px">JOBANGEBOTE</div>'+offers.map(o=>trJobCard(o.lk,o.i)).join('');
    el('trRoot').innerHTML=h; trJobBind();
  }
  function trJobCard(lk,i){ const t=fbTeam(lk,i), ob=trObjective(lk,i);
    return '<div class="fbOffer">'+fbLogo(t)+'<div class="fbOfInfo"><b>'+trE(t.n)+'</b>'+FB_LEAGUES[lk].flag+' '+FB_LEAGUES[lk].short+' · Stärke '+t.r+'<br>Budget '+fmtMoney(trBudgetFor(t))+' · Ziel: '+ob.t+'</div><button data-job="'+lk+':'+i+'">Übernehmen</button></div>'; }
  function trJobBind(){ document.querySelectorAll('#trRoot [data-job]').forEach(b=>b.onclick=()=>{ const [lk,i]=b.dataset.job.split(':'); if(tr.trial){ tr.trial=null; } trTakeJob(lk,+i); }); }
  function trFiredRender(){
    const offers=tr.jobOffers&&tr.jobOffers.length?tr.jobOffers:(tr.jobOffers=trJobOffers(true));
    el('trRoot').innerHTML='<div class="trBanner bad"><b>🚪 Du wurdest entlassen</b><span>Kein Weltuntergang – diese Vereine wollen dich trotzdem:</span></div>'+offers.map(o=>trJobCard(o.lk,o.i)).join('')+
      '<button class="fbBtn ghost" id="trRestart">Ganz neu anfangen (Lehrgang)</button>';
    trJobBind(); el('trRestart').onclick=()=>{ const nm=tr.name, nat=tr.nation; tr=trDefault(); tr.name=nm; tr.nation=nat; trRender(); };
  }
  const TR_TABS=[['home','Übersicht'],['tactic','Taktik'],['squad','Kader'],['market','Transfers'],['cal','Spielplan'],['table','Tabelle'],['club','Verein'],['trophy','Erfolge']];
  function trHubRender(){
    trEnsureXI();
    let h='<div class="fbTabs trTabs">'+TR_TABS.map(([k,l])=>'<button data-tt="'+k+'" class="'+(trTab===k?'active':'')+'">'+l+(k==='market'&&tr.offers.length?' <i class="trDot">'+tr.offers.length+'</i>':'')+'</button>').join('')+'</div><div id="trTab"></div>';
    el('trRoot').innerHTML=h;
    el('trRoot').querySelectorAll('[data-tt]').forEach(b=>b.onclick=()=>{ trTab=b.dataset.tt; trSquadSel=null; trSelSlot=null; sfxOpen(); trHubRender(); });
    ({home:trHomeTab, tactic:trTacticTab, squad:trSquadTab, market:trMarketTab, cal:trCalTab, table:trTableTab, club:trClubTab, trophy:trTrophyTab})[trTab]();
  }
  function trHomeTab(){
    const t=trMyTeam(), ev=trNextEvent(), tbl=trSorted(tr.league), pos=tbl.findIndex(r=>r.i===tr.team)+1, R=trTeamRatings(tr.squad, tr.xi, tr.form), win=trWindow();
    let h='<div class="trClubHead">'+fbLogo(t,'big')+'<div><b>'+trE(t.n)+'</b><span>'+FB_LEAGUES[tr.league].flag+' '+FB_LEAGUES[tr.league].name+' · Platz '+pos+'</span><span>Trainer '+trE(tr.name)+' · Ruf '+tr.rep+'</span></div></div>';
    h+='<div class="trKpis"><div><b>'+Math.round(R.ovr)+'</b>Team-OVR</div><div><b>'+fmtMoney(tr.budget)+'</b>Budget</div><div><b>'+tr.trust+'%</b>Vorstand</div><div><b>'+fmtMoney(trSalary())+'</b>Gehalt/Spiel</div></div>';
    h+='<div class="trTrust"><i style="width:'+tr.trust+'%;background:'+(tr.trust>60?'#2bffa0':tr.trust>30?'#ffb020':'#ff4d6d')+'"></i></div><div class="trObj">🎯 Saisonziel: <b>'+trE((tr.obj||trObjective(tr.league,tr.team)).t)+'</b></div>';
    h+=trEnergyHtml();
    if(win) h+='<div class="fbWindow">🔁 '+win+' – Transferfenster offen!'+(evActive('deadline')?' ⏰ DEADLINE DAY: −25 %':'')+'</div>';
    if(ev){
      const opp=ev.myT===0?ev.a:ev.h, os=TR_STYLES[trAiStyle(opp)];
      h+='<div class="fbNext '+ev.kind+(ev.comp?' '+ev.comp:'')+(ev.derby?' derby':'')+'"><div class="fbNextLabel">NÄCHSTES SPIEL · '+trE(ev.title).toUpperCase()+'</div><div class="fbNextTeams">'+
        '<div class="fbNextTeam">'+fbLogo(ev.h,'big')+'<span>'+trE(ev.h.n)+'</span></div><div class="fbNextVs">VS</div><div class="fbNextTeam">'+fbLogo(ev.a,'big')+'<span>'+trE(ev.a.n)+'</span></div></div>'+
        '<div class="trScout">🔎 Gegner spielt meist <b>'+os.i+' '+os.n+'</b> · Stärke '+opp.r+'</div>'+
        '<div class="trBtnRow"><button class="fbBtn primary" id="trPlay">▶ Spiel starten</button><button class="fbBtn" id="trQuick">⏭️ Simulieren</button></div></div>';
      h+='<button class="fbBtn small" id="trSim5" style="margin-bottom:10px">⏩ Autopilot: so viele Spiele wie die Energie reicht (max. 4)</button>';
    }
    if(tr.log.length) h+='<div class="fbPanel" style="margin-bottom:10px"><div class="fbPanelHead">NEWS</div>'+tr.log.slice(0,6).map(x=>'<div class="trNews">'+trE(x.t)+'</div>').join('')+'</div>';
    el('trTab').innerHTML=h;
    if(el('trPlay')) el('trPlay').onclick=()=>trPlayNext(false);
    if(el('trQuick')) el('trQuick').onclick=()=>trPlayNext(true);
    if(el('trSim5')) el('trSim5').onclick=()=>trSimMany(4);
    ['trPlay','trQuick','trSim5'].forEach(id=>{ const b=el(id); if(b) b.classList.toggle('trTired', trEnergy()<TR_EN_COST); });
  }
  // Team-Energie: jedes Spiel kostet Energie, sie lädt mit der Zeit wieder auf (wie Fitness beim Fußballer)
  const TR_EN_COST = 25, TR_EN_REGEN_MS = 7000;
  function trEnergy(){
    const now=gNow(); if(tr.energy==null){ tr.energy=100; tr.enAt=now; }
    const add=Math.max(0, now-(tr.enAt||now))/TR_EN_REGEN_MS*evFitMult();
    tr.energy=fbClamp(tr.energy+add, 0, 100); tr.enAt=now; return tr.energy;
  }
  function trUseEnergy(silent){
    if(trEnergy()<TR_EN_COST){ if(!silent){ showToast('😮‍💨 Dein Team ist platt – warte, bis die Team-Energie wieder '+TR_EN_COST+' % hat'); sfxError(); } return false; }
    tr.energy-=TR_EN_COST; return true;
  }
  function trEnergyHtml(){
    const e=Math.floor(trEnergy()), wait=e>=TR_EN_COST?0:Math.ceil((TR_EN_COST-trEnergy())*TR_EN_REGEN_MS/evFitMult()/1000);
    return '<div class="fbPanel" style="margin-bottom:10px"><div class="fbPanelHead">TEAM-ENERGIE · <span id="trEnVal">'+e+'</span>%'+(evFitMult()>1?' · ⚡ '+evFitMult()+'X':'')+'</div><div class="fbFitness"><div id="trEnBar" style="width:'+e+'%; background-position:'+(100-e)+'% 0"></div></div><div class="trEnHint" id="trEnHint">'+(wait?'⏳ Nächstes Spiel in '+wait+' s':'Ein Spiel kostet '+TR_EN_COST+' % · '+Math.floor(e/TR_EN_COST)+' Spiel'+(Math.floor(e/TR_EN_COST)===1?'':'e')+' möglich')+'</div></div>';
  }
  setInterval(()=>{ try{ if(currentApp!=='fussball' || fbMode!=='trainer' || trView!=='hub' || trTab!=='home' || !el('trEnVal')) return;
    const e=Math.floor(trEnergy()), wait=e>=TR_EN_COST?0:Math.ceil((TR_EN_COST-trEnergy())*TR_EN_REGEN_MS/evFitMult()/1000);
    el('trEnVal').textContent=e; el('trEnBar').style.width=e+'%'; el('trEnBar').style.backgroundPosition=(100-e)+'% 0';
    el('trEnHint').textContent = wait ? '⏳ Nächstes Spiel in '+wait+' s' : 'Ein Spiel kostet '+TR_EN_COST+' % · '+Math.floor(e/TR_EN_COST)+' Spiel'+(Math.floor(e/TR_EN_COST)===1?'':'e')+' möglich';
    ['trPlay','trQuick','trSim5'].forEach(id=>{ const b=el(id); if(b) b.classList.toggle('trTired', e<TR_EN_COST); });
  }catch(e){} }, 1000);
  function trPlayNext(quick){
    const ev=trNextEvent(); if(!ev) return;
    if(!trUseEnergy()) return;
    if(ev.kind==='tour'){ trNatPlay(ev); } else trStartMatch(ev);
    if(quick) trSimRest();
  }
  function trSimMany(n){
    n=Math.min(n, Math.floor(trEnergy()/TR_EN_COST));
    if(n<1){ trUseEnergy(); return; }
    const lines=[]; let w=0,d=0,l=0;
    for(let k=0;k<n;k++){
      if(tr.stage!=='career') break; const ev=trNextEvent(); if(!ev) break;
      if(!trUseEnergy(true)) break;
      trEnsureXI(); tr.xi=trAutoXI(tr.squad, tr.form);
      if(ev.kind==='tour') trNatPlay(ev); else trStartMatch(ev);
      trSimRest(); const S=trM; if(S.res==='w') w++; else if(S.res==='d') d++; else l++;
      lines.push((S.res==='w'?'✅':S.res==='d'?'➖':'❌')+' '+S.ev.h.sh+' '+S.score[0]+':'+S.score[1]+' '+S.ev.a.sh+(S.lines.length?' · '+S.lines.join(' · '):''));
      if(trView!=='post') break;
    }
    trM=null; trView='hub'; trTab='home'; trRender();
    showToast('⏩ '+w+' Siege, '+d+' Remis, '+l+' Niederlagen'); trLog('⏩ Autopilot: '+w+'S '+d+'U '+l+'N');
    lines.slice().reverse().forEach(x=>trLog(x));
    trHubRender();
  }
  // ---- Taktik / Aufstellung ----
  function trTacticsHtml(squad, trial){
    const F=TR_FORMS[tr.form], R=trTeamRatings(squad, tr.xi, tr.form);
    let h='<div class="trFormRow">'+Object.entries(TR_FORMS).map(([k,f])=>'<button data-form="'+k+'" class="'+(tr.form===k?'on':'')+'">'+f.n+'</button>').join('')+'</div>';
    h+='<div class="trPitch">'+F.s.map((s,i)=>{ const p=squad.find(q=>q.id===tr.xi[i]); const pen=p?trPen(s[0],p.pos):0;
      return '<button class="trSlot'+(trSelSlot===i?' sel':'')+(pen>=10?' bad':pen>0?' meh':'')+'" data-slot="'+i+'" style="left:'+s[1]+'%;top:'+s[2]+'%"><span class="trSlotOvr '+(p?trOvrClass(p.ovr):'')+'">'+(p?Math.round(trEff(p,s[0])):'–')+'</span><span class="trSlotN">'+(p?trE(p.n.split(' ').slice(-1)[0]):'leer')+'</span><span class="trSlotP">'+s[0]+(p&&p.fit<70?' 🔋'+p.fit:'')+'</span></button>'; }).join('')+'</div>';
    h+='<div class="trKpis"><div><b>'+Math.round(R.ovr)+'</b>Gesamt</div><div><b>'+Math.round(R.atk)+'</b>Angriff</div><div><b>'+Math.round(R.def)+'</b>Abwehr</div></div>';
    if(trSelSlot!=null){
      const slot=F.s[trSelSlot][0], list=squad.filter(p=>!(p.inj>0)).map(p=>({p, e:trEff(p,slot), inXi:tr.xi.includes(p.id)})).sort((a,b)=>b.e-a.e);
      h+='<div class="trPick"><div class="fbPanelHead">WER SPIELT AUF '+slot+'?</div>'+list.slice(0,14).map(x=>'<button class="trPickRow'+(x.inXi?' in':'')+'" data-pick="'+x.p.id+'">'+trPChip(x.p)+'<span class="nm">'+trE(x.p.n)+'<small>'+x.p.pos+' · '+x.p.age+' J. · 🔋'+x.p.fit+(x.inXi?' · in der Elf':'')+'</small></span><b>'+Math.round(x.e)+'</b></button>').join('')+'</div>';
    } else h+='<div class="fbNote" style="color:#8ea3d9;margin:4px 0 8px">Tippe auf einen Spieler im Feld, um ihn auszutauschen. Zahl = Stärke auf dieser Position (falsche Position kostet Punkte).</div>';
    h+='<button class="fbBtn small" id="trAuto">🤖 Beste Elf automatisch aufstellen</button>';
    h+='<div class="fbPanelHead" style="margin:12px 0 6px">SPIELSTIL</div><div class="trStyleGrid">'+Object.entries(TR_STYLES).map(([k,s])=>'<button data-style="'+k+'" class="'+(tr.style===k?'on':'')+'"><b>'+s.i+' '+s.n+'</b><small>'+s.t+'</small></button>').join('')+'</div>';
    h+='<div class="fbPanelHead" style="margin:12px 0 6px">MENTALITÄT</div><div class="trSeg">'+TR_MENT.map((m,i)=>'<button data-ment="'+i+'" class="'+(tr.ment===i?'on':'')+'">'+m[0]+'</button>').join('')+'</div>';
    h+='<div class="fbPanelHead" style="margin:12px 0 6px">PRESSING</div><div class="trSeg">'+TR_PRESS.map((m,i)=>'<button data-press="'+i+'" class="'+(tr.press===i?'on':'')+'">'+m[0]+'</button>').join('')+'</div>';
    return h;
  }
  function trTacticsBind(squad, trial){
    const rer=()=>{ if(trial) trTrialRender(); else trHubRender(); };
    const root=el('trRoot');
    root.querySelectorAll('[data-form]').forEach(b=>b.onclick=()=>{ tr.form=b.dataset.form; tr.xi=trAutoXI(squad, tr.form); trSelSlot=null; sfxTap(); rer(); });
    root.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.slot; trSelSlot = trSelSlot===i?null:i; sfxTap(); rer(); });
    root.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{ const id=b.dataset.pick, i=trSelSlot, j=tr.xi.indexOf(id); if(j>=0) tr.xi[j]=tr.xi[i]; tr.xi[i]=id; trSelSlot=null; sfxTap(); rer(); });
    if(el('trAuto')) el('trAuto').onclick=()=>{ tr.xi=trAutoXI(squad, tr.form); trSelSlot=null; showToast('🤖 Beste Elf aufgestellt'); rer(); };
    root.querySelectorAll('[data-style]').forEach(b=>b.onclick=()=>{ tr.style=b.dataset.style; sfxTap(); rer(); });
    root.querySelectorAll('[data-ment]').forEach(b=>b.onclick=()=>{ tr.ment=+b.dataset.ment; sfxTap(); rer(); });
    root.querySelectorAll('[data-press]').forEach(b=>b.onclick=()=>{ tr.press=+b.dataset.press; sfxTap(); rer(); });
  }
  function trTacticTab(){ el('trTab').innerHTML=trTacticsHtml(tr.squad,false); trTacticsBind(tr.squad,false); }
  // ---- Kader ----
  function trSquadTab(){
    const groups=[['TW','Torhüter'],['ABW','Abwehr'],['MIT','Mittelfeld'],['ANG','Angriff']], wages=tr.squad.reduce((a,p)=>a+p.wage,0);
    let h='<div class="trKpis"><div><b>'+tr.squad.length+'</b>Spieler</div><div><b>'+fmtMoney(tr.squad.reduce((a,p)=>a+p.val,0))+'</b>Kaderwert</div><div><b>'+fmtMoney(wages)+'</b>Gehälter</div></div>';
    if(trSquadSel){ const p=tr.squad.find(x=>x.id===trSquadSel); if(p) h+=trPlayerCard(p); }
    groups.forEach(([g,l])=>{
      const ps=tr.squad.filter(p=>TR_POSGRP[p.pos]===g).sort((a,b)=>b.ovr-a.ovr); if(!ps.length) return;
      h+='<div class="trSqHead">'+l+'</div>'+ps.map(p=>'<button class="trSqRow'+(tr.xi.includes(p.id)?' xi':'')+(trSquadSel===p.id?' sel':'')+'" data-sq="'+p.id+'">'+trPChip(p)+'<span class="nm">'+(TR_NAMES[p.nat]?TR_NAMES[p.nat].f:'')+' '+trE(p.n)+'<small>'+p.pos+' · '+p.age+' J. · Pot '+p.pot+(p.apps?' · Ø '+(p.rs/p.apps).toFixed(1).replace('.',','):'')+(p.g?' · ⚽'+p.g:'')+'</small></span><span class="st">'+(p.inj>0?'🚑'+p.inj:p.red>0?'🟥':'🔋'+p.fit)+'</span></button>').join('');
    });
    if(tr.youth && tr.youth.length){
      h+='<div class="trSqHead">🌱 Jugendakademie</div>'+tr.youth.map(p=>'<div class="trSqRow">'+trPChip(p)+'<span class="nm">'+trE(p.n)+'<small>'+p.pos+' · '+p.age+' J. · Potenzial <b style="color:#2bffa0">'+p.pot+'</b></small></span><button class="trMini" data-ypro="'+p.id+'">Hochziehen</button></div>').join('');
    }
    el('trTab').innerHTML=h;
    el('trTab').querySelectorAll('[data-sq]').forEach(b=>b.onclick=()=>{ trSquadSel = trSquadSel===b.dataset.sq?null:b.dataset.sq; sfxTap(); trSquadTab(); el('fbBody').scrollTop=0; });
    el('trTab').querySelectorAll('[data-ypro]').forEach(b=>b.onclick=()=>{ const p=tr.youth.find(y=>y.id===b.dataset.ypro); if(!p) return; if(tr.squad.length>=30){ showToast('⚠️ Kader voll'); return; } tr.youth=tr.youth.filter(y=>y!==p); tr.squad.push(Object.assign({},p,{id:'m'+p.id})); showToast('🌱 '+p.n+' ist jetzt Profi!'); sfxWin(); trSquadTab(); });
    trPlayerCardBind();
  }
  function trPlayerCard(p){
    const offers=trSquadSel===p.id ? (p._offers||(p._offers=trSellOffers(p))) : [];
    return '<div class="trPCard"><div class="trPCtop">'+trPChip(p)+'<div><b>'+trE(p.n)+'</b><span>'+(TR_NAMES[p.nat]?TR_NAMES[p.nat].f:'')+' '+p.pos+' · '+p.age+' Jahre · Potenzial '+p.pot+'</span></div></div>'+
      '<div class="trKpis"><div><b>'+fmtMoney(p.val)+'</b>Marktwert</div><div><b>'+fmtMoney(p.wage)+'</b>Gehalt</div><div><b>'+p.apps+'</b>Spiele</div><div><b>'+p.g+'/'+p.a+'</b>Tore/Vorl.</div></div>'+
      '<div class="fbPanelHead" style="margin:6px 0">VERKAUFEN '+(trWindow()?'':'<small style="color:#ffb020">(nur im Transferfenster)</small>')+'</div>'+
      offers.map((o,i)=>'<div class="trOffer"><span>'+trE(o.club)+'</span><b>'+fmtMoney(o.fee)+'</b><button class="trMini" data-sell="'+i+'"'+(trWindow()?'':' disabled')+'>Annehmen</button></div>').join('')+
      '<button class="fbBtn ghost" id="trRelease">Vertrag auflösen (ablösefrei gehen lassen)</button></div>';
  }
  function trPlayerCardBind(){
    const p=tr.squad.find(x=>x.id===trSquadSel); if(!p) return;
    document.querySelectorAll('#trTab [data-sell]').forEach(b=>b.onclick=()=>{ const o=p._offers[+b.dataset.sell]; trSell(p.id, o.fee, o.club); });
    if(el('trRelease')) el('trRelease').onclick=()=>{ if(tr.squad.length<=16){ showToast('⚠️ Mindestens 16 Spieler'); return; } tr.squad=tr.squad.filter(x=>x!==p); tr.xi=tr.xi.map(id=>id===p.id?null:id); trEnsureXI(); trSquadSel=null; showToast('👋 '+p.n+' verlässt den Verein'); trSquadTab(); };
  }
  // ---- Transfermarkt ----
  function trMarketTab(){
    const win=trWindow(), M=trMkt; let h='';
    h+='<div class="trKpis"><div><b>'+fmtMoney(tr.budget)+'</b>Budget</div><div><b>'+tr.squad.length+'/30</b>Kader</div><div><b>'+(win?'offen':'zu')+'</b>Fenster</div></div>';
    if(!win) h+='<div class="trBanner"><b>🔒 Transferfenster geschlossen</b><span>Kaufen & Verkaufen geht nur in der Sommerpause (Spieltag 1–2) und Winterpause. Angebote kannst du dir trotzdem anschauen.</span></div>';
    if(evActive('deadline')) h+='<div class="fbWindow">⏰ DEADLINE DAY – alle Spieler 25 % günstiger, Vereine verkaufen eher!</div>';
    if(tr.offers.length){ h+='<div class="fbPanelHead" style="margin:6px 0 8px">ANGEBOTE FÜR DEINE SPIELER</div>'+tr.offers.map((o,i)=>{ const p=tr.squad.find(x=>x.id===o.pid); if(!p) return ''; return '<div class="trOffer"><span>'+trE(o.club)+' will <b>'+trE(p.n)+'</b> ('+p.ovr+')</span><b>'+fmtMoney(o.fee)+'</b><button class="trMini" data-oacc="'+i+'"'+(win?'':' disabled')+'>Verkaufen</button><button class="trMini ghost" data-orej="'+i+'">✕</button></div>'; }).join(''); }
    h+='<div class="fbPanelHead" style="margin:10px 0 8px">SPIELER SUCHEN</div><div class="trSeg">'+[['ALL','Alle'],['TW','TW'],['ABW','Abwehr'],['MIT','Mittelf.'],['ANG','Angriff']].map(([k,l])=>'<button data-mpos="'+k+'" class="'+(M.pos===k?'on':'')+'">'+l+'</button>').join('')+'</div>';
    h+='<div class="trSeg">'+[['ovr','Stärkste'],['young','Talente'],['cheap','Schnäppchen']].map(([k,l])=>'<button data-msort="'+k+'" class="'+(M.sort===k?'on':'')+'">'+l+'</button>').join('')+'</div>';
    h+='<label class="trRange"><span>Max. Preis: <b id="trMaxL">'+(M.max?fmtMoney(M.max):'Budget')+'</b></span><input type="range" id="trMax" min="0" max="100" value="'+(M.maxPct||100)+'"></label>';
    let list=trMarket().filter(p=>M.pos==='ALL'||TR_POSGRP[p.pos]===M.pos); const lim=M.max||tr.budget;
    list=list.filter(p=>trPrice(p)<=Math.max(lim, 0));
    if(M.sort==='young') list=list.filter(p=>p.age<=21).sort((a,b)=>b.pot-a.pot);
    else if(M.sort==='cheap') list.sort((a,b)=>(b.ovr/Math.log(trPrice(b)+10))-(a.ovr/Math.log(trPrice(a)+10)));
    else list.sort((a,b)=>b.ovr-a.ovr);
    list=list.slice(0,30);
    h+=list.length?list.map(p=>{ const c=trTeamById(p.club); return '<div class="trMk">'+trPChip(p)+'<span class="nm">'+(TR_NAMES[p.nat]?TR_NAMES[p.nat].f:'')+' '+trE(p.n)+'<small>'+p.pos+' · '+p.age+' J. · Pot '+p.pot+' · '+(c?trE(c.sh):'')+'</small></span><span class="pr">'+fmtMoney(trPrice(p))+'</span><button class="trMini" data-buy="'+p.id+'"'+(win?'':' disabled')+'>Bieten</button></div>'; }).join('') : '<div class="fbNote" style="color:#8ea3d9">Keine Spieler in diesem Preisrahmen.</div>';
    el('trTab').innerHTML=h;
    const T=el('trTab');
    T.querySelectorAll('[data-mpos]').forEach(b=>b.onclick=()=>{ M.pos=b.dataset.mpos; trMarketTab(); });
    T.querySelectorAll('[data-msort]').forEach(b=>b.onclick=()=>{ M.sort=b.dataset.msort; trMarketTab(); });
    el('trMax').oninput=()=>{ const v=+el('trMax').value; M.maxPct=v; M.max=v>=100?0:Math.round(tr.budget*v/100/1000)*1000; el('trMaxL').textContent=M.max?fmtMoney(M.max):'Budget'; };
    el('trMax').onchange=()=>trMarketTab();
    T.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{ const p=trMarket().find(x=>x.id===b.dataset.buy); if(!p) return; const base=trPrice(p);
      const pc=f=>Math.round(trBuyChance(p,f)*100)+' %';
      clAsk('Angebot für '+p.n, p.pos+' · '+p.ovr+' OVR · '+p.age+' Jahre · Marktwert '+fmtMoney(base)+'. Wie viel bietest du? Mehr Geld = höhere Chance, dass der Verein zusagt.', [
        {label:'90 % · '+fmtMoney(Math.round(base*0.9/1000)*1000)+' · Chance '+pc(0.9), cls:'ghost', fn:()=>trBuy(p,0.9)},
        {label:'110 % · '+fmtMoney(Math.round(base*1.1/1000)*1000)+' · Chance '+pc(1.1), fn:()=>trBuy(p,1.1)},
        {label:'130 % · '+fmtMoney(Math.round(base*1.3/1000)*1000)+' · Chance '+pc(1.3), cls:'green', fn:()=>trBuy(p,1.3)},
        {label:'Abbrechen', cls:'ghost'}]); });
    T.querySelectorAll('[data-oacc]').forEach(b=>b.onclick=()=>{ const o=tr.offers[+b.dataset.oacc]; trSell(o.pid, o.fee, o.club); });
    T.querySelectorAll('[data-orej]').forEach(b=>b.onclick=()=>{ tr.offers.splice(+b.dataset.orej,1); trMarketTab(); });
  }
  function trCalTab(){
    const lk=tr.league, L=FB_LEAGUES[lk], R=trRounds(lk); let h='';
    if(tr.tour && !tr.tour.done) h+='<div class="fbCalRow cup"><span class="md">'+tr.tour.i+'</span><span class="opp">'+trE(tr.tour.n)+' · '+TOUR_STAGES[tr.tour.si]+'</span><span class="fbRes">–</span></div>';
    for(let r=0;r<R;r++){
      if(tr.cup) FB_CUP_STAGES.forEach((st,i)=>{ if(Math.ceil(st.at*R)!==r) return; const past=tr.cup.si>i||(tr.cup.out&&tr.cup.si<=i); h+='<div class="fbCalRow cup"><span class="md">POKAL</span><span class="ha">🏆</span><span class="opp">'+trE(trMeta().cup)+' · '+st.label+'</span><span class="fbRes">'+(tr.cup.won&&i===5?'🏆':tr.cup.out&&tr.cup.si===i?'✕':past?'✓':'–')+'</span></div>'; });
      if(tr.eu) FB_EU_STAGES.forEach((st,i)=>{ if(Math.ceil(st.at*R)!==r) return; const past=tr.eu.si>i||(tr.eu.out&&tr.eu.si<=i); h+='<div class="fbCalRow eu"><span class="md">'+FB_EU[tr.eu.comp].short+'</span><span class="ha">🌍</span><span class="opp">'+st.label+'</span><span class="fbRes">'+(past?'✓':'–')+'</span></div>'; });
      if(r===Math.floor(R/2)) h+='<div class="fbCalRow win"><span class="md">❄️</span><span class="opp">Winterpause · Transferfenster</span></div>';
      const pr=trRoundPairs(lk,r).find(([a,b])=>a===tr.team||b===tr.team), home=pr[0]===tr.team, opp=L.teams[home?pr[1]:pr[0]];
      const res=(tr.leagues[lk].results[r]||[]).find(x=>x[0]===tr.team||x[1]===tr.team); let rh='<span class="fbRes">–</span>';
      if(res){ const my=home?res[2]:res[3], th=home?res[3]:res[2]; rh='<span class="fbRes '+(my>th?'w':my<th?'l':'d')+'">'+res[2]+':'+res[3]+'</span>'; }
      h+='<div class="fbCalRow'+(r===trMyRound()?' next':'')+'"><span class="md">ST '+(r+1)+'</span><span class="ha">'+(home?'H':'A')+'</span>'+fbLogo(opp,'mini')+'<span class="opp">'+trE(opp.n)+'</span>'+rh+'</div>';
    }
    el('trTab').innerHTML='<div class="fbPanelHead" style="margin-bottom:8px">SAISON '+tr.season+' · '+L.flag+' '+L.name.toUpperCase()+'</div>'+h;
  }
  let trTblLk=null;
  function trTableTab(){
    const lk=trTblLk||tr.league, L=FB_LEAGUES[lk], tbl=trSorted(lk), n=tbl.length, M=fbMeta(lk), qc={cl:'cl',el:'el',ecl:'ecl',acl:'cl',ccc:'cl'};
    const zone=i=>{ for(const [c,u] of M.q) if(i<u) return qc[c]; return (M.releg && i>=n-M.releg) ? 'ab' : ''; };
    let h='<div class="fbLeagueSeg">'+FB_LEAGUE_ORDER.map(k=>'<button data-tl="'+k+'" class="'+(k===lk?'active':'')+'">'+FB_LEAGUES[k].flag+' '+FB_LEAGUES[k].short+'</button>').join('')+'</div>';
    h+='<table class="fbTable"><tr><th>#</th><th style="text-align:left">Verein</th><th>Sp</th><th>S</th><th>U</th><th>N</th><th>Tore</th><th>Pkt</th></tr>';
    tbl.forEach((r,i)=>{ const t=L.teams[r.i]; h+='<tr class="'+(lk===tr.league&&r.i===tr.team?'me ':'')+zone(i)+'"><td>'+(i+1)+'</td><td class="team">'+fbLogo(t,'mini')+t.sh+'</td><td>'+r.p+'</td><td>'+r.w+'</td><td>'+r.d+'</td><td>'+r.l+'</td><td>'+r.gf+':'+r.ga+'</td><td class="pts">'+r.pts+'</td></tr>'; });
    el('trTab').innerHTML=h+'</table>';
    el('trTab').querySelectorAll('[data-tl]').forEach(b=>b.onclick=()=>{ trTblLk=b.dataset.tl; trTableTab(); });
  }
  function trClubTab(){
    let h='<div class="fbPanel" style="margin-bottom:10px"><div class="fbPanelHead">VORSTAND</div><div style="font-size:12px;line-height:1.55">Vertrauen <b>'+tr.trust+'%</b> · Ruf <b>'+tr.rep+'/100</b><br>Ziel: <b>'+trE((tr.obj||{t:'-'}).t)+'</b><br><span style="color:#8ea3d9">Siege gegen stärkere Gegner bringen viel Vertrauen. Fällt es unter 10 %, wirst du entlassen.</span></div></div>';
    // Nationalmannschaft
    h+='<div class="fbPanel" style="margin-bottom:10px"><div class="fbPanelHead">NATIONALMANNSCHAFT (NEBENBEI)</div>';
    if(tr.nt){ const N=FB_NATIONS.find(n=>n.sh===tr.nt); h+='<div class="fbClubLine"><span class="fbFlag big">'+N.flag+'</span><div><b>Nationaltrainer '+N.n+'</b><br><span style="color:#8ea3d9">Turnier im Sommer: abwechselnd WM und kontinentales Turnier</span></div></div><button class="fbBtn ghost" id="trNtQuit">Amt niederlegen</button>'; }
    else if(tr.rep>=55){ const ok=FB_NATIONS.filter(n=>n.r<=58+tr.rep*0.32).sort((a,b)=>b.r-a.r).slice(0,5); h+='<div style="font-size:11px;color:#8ea3d9;margin-bottom:6px">Diese Verbände bieten dir den Job an:</div>'+ok.map(n=>'<div class="fbOffer"><span class="fbFlag">'+n.flag+'</span><div class="fbOfInfo"><b>'+n.n+'</b>Stärke '+n.r+'</div><button data-nt="'+n.sh+'">Annehmen</button></div>').join(''); }
    else h+='<div style="font-size:11.5px;color:#8ea3d9">Ab Ruf 55 melden sich Nationalverbände (du: '+tr.rep+').</div>';
    h+='</div>';
    // Jobangebote
    const win=trWindow(); const offers=tr.jobOffers||[];
    h+='<div class="fbPanelHead" style="margin:4px 0 8px">JOBANGEBOTE '+(win?'':'<small style="color:#ffb020">(Wechsel in Sommer-/Winterpause)</small>')+'</div>';
    h+= offers.length ? offers.map(o=>trJobCard(o.lk,o.i)).join('') : '<div class="fbNote" style="color:#8ea3d9">Neue Angebote kommen am Saisonende – je besser dein Ruf, desto größer die Vereine.</div>';
    h+='<button class="fbBtn ghost" id="trQuitAll" style="margin-top:14px">Trainerkarriere beenden</button>';
    el('trTab').innerHTML=h;
    document.querySelectorAll('#trTab [data-nt]').forEach(b=>b.onclick=()=>{ tr.nt=b.dataset.nt; showToast('🏳️ Du bist jetzt Nationaltrainer!'); sfxWin(); trClubTab(); });
    if(el('trNtQuit')) el('trNtQuit').onclick=()=>{ tr.nt=null; tr.tour=null; trClubTab(); };
    document.querySelectorAll('#trTab [data-job]').forEach(b=>b.onclick=()=>{ if(!trWindow()){ showToast('🔒 Wechsel nur in Sommer- oder Winterpause'); sfxError(); return; } const wk=tr.season+':'+trWindow(); if(tr.moveKey===wk){ showToast('🔒 Nur ein Jobwechsel pro Transferfenster'); sfxError(); return; } tr.moveKey=wk; const [lk,i]=b.dataset.job.split(':'); trTakeJob(lk,+i); });
    el('trQuitAll').onclick=()=>clAsk('Trainerkarriere beenden?','Verein, Kader und Titel deiner Trainerkarriere werden gelöscht.',[{label:'Ja, beenden', cls:'red', fn:()=>{ const nm=tr.name, nat=tr.nation; tr=trDefault(); tr.name=nm; tr.nation=nat; trView='intro'; trRender(); }},{label:'Abbrechen', cls:'ghost'}]);
  }
  function trTrophyTab(){
    const A=tr.trophies, items=[['🏆','Meisterschaften',A.league],['🏅','Pokalsiege',A.cup],['⭐','Champions League',A.cl],['🥈','Europa League',A.el],['🥉','Conference L.',A.ecl],['🌏','AFC CL',A.acl],['🌎','CONCACAF',A.ccc],['🌍','WM / EM',A.tour],['🎖️','Trainer d. Jahres',A.coy]];
    let h='<div class="trKpis"><div><b>'+tr.matches+'</b>Spiele</div><div><b>'+tr.wins+'</b>Siege</div><div><b>'+(tr.matches?Math.round(tr.wins/tr.matches*100):0)+'%</b>Siegquote</div><div><b>'+fmtMoney(tr.earned)+'</b>verdient</div></div>';
    h+='<div class="fbTrophies">'+items.map(([i,l,v])=>'<div class="'+(v?'got':'')+'"><span>'+i+'</span><b>'+(v||0)+'</b><small>'+l+'</small></div>').join('')+'</div>';
    if(tr.history.length) h+='<div class="fbPanel" style="margin-top:12px"><div class="fbPanelHead">STATIONEN</div>'+tr.history.map(x=>'<div style="font-size:11.5px;padding:3px 0">Saison '+x.season+' · '+trE(x.team)+' · Platz '+x.pos+(x.fired?' · entlassen':'')+(x.cup?' · 🏅 Pokal':'')+'</div>').join('')+'</div>';
    el('trTab').innerHTML=h;
  }
  // ---- Live-Spiel-Ansicht ----
  function trMatchRender(){
    const S=trM, h=S.ev.h, a=S.ev.a;
    el('trRoot').innerHTML='<div class="fbMatchTitle '+S.ev.kind+(S.ev.comp?' '+S.ev.comp:'')+'">'+trE(S.ev.title)+'</div>'+
      '<div class="fbSb"><div class="fbSbTeam">'+fbLogo(h,'mini')+'<span>'+h.sh+'</span></div><div class="fbSbMid"><div class="fbSbScore" id="trSc">0 : 0</div><div class="fbSbMin" id="trMin">0\'</div></div><div class="fbSbTeam right">'+fbLogo(a,'mini')+'<span>'+a.sh+'</span></div></div>'+
      '<div class="trMom"><i id="trMomL"></i><i id="trMomR"></i></div>'+
      '<div class="trStats" id="trStats"></div>'+
      '<div class="trLiveBtns"><button class="fbBtn small" id="trPause">⏸ Taktik & Wechsel</button><button class="fbBtn small" id="trSpeed">⏩ 2×</button><button class="fbBtn small" id="trSimEnd">⏭️ Ende</button></div>'+
      '<div id="trPausePanel"></div>'+
      '<div class="fbTicker trTick" id="trTick"></div>';
    el('trPause').onclick=()=>{ S.paused=!S.paused; S.halfPause=false; trMatchUi(); };
    el('trSpeed').onclick=()=>{ S.speed=S.speed===1?2.5:1; el('trSpeed').textContent=S.speed===1?'⏩ 2×':'▶️ 1×'; };
    el('trSimEnd').onclick=()=>trSimRest();
    trMatchUi();
  }
  function trMatchUi(){
    const S=trM; if(!S || trView!=='match' || !el('trSc')) return;
    el('trSc').textContent=S.score[0]+' : '+S.score[1]; el('trMin').textContent=Math.min(90,Math.round(S.min))+"'";
    const my=S.ev.myT, p=S.stats.poss, pl= my===0?p:100-p;
    el('trMomL').style.width=pl+'%'; el('trMomR').style.width=(100-pl)+'%';
    const st=S.stats, row=(l,a,b)=>'<div><span>'+a+'</span><small>'+l+'</small><span>'+b+'</span></div>';
    el('trStats').innerHTML=row('Ballbesitz', pl+'%', (100-pl)+'%')+row('Schüsse', st.sh[0], st.sh[1])+row('Aufs Tor', st.sot[0], st.sot[1])+row('xG', st.xg[0].toFixed(1), st.xg[1].toFixed(1));
    el('trTick').innerHTML=S.ev2.slice(0,10).map(e=>'<div class="'+e.cls+'">'+trE(e.txt)+'</div>').join('')||'<div>⏱️ Anpfiff</div>';
    el('trPause').textContent=S.paused?'▶ Weiter':'⏸ Taktik & Wechsel';
    const pp=el('trPausePanel');
    if(S.paused){
      const F=TR_FORMS[S.form], bench=S.squad.filter(q=>!S.xi.includes(q.id) && !S.subbed.includes(q.id) && !(q.inj>0) && !(q.red>0)).sort((x,y)=>y.ovr-x.ovr);
      let h='<div class="trPausePanel">'+(S.needSub?'<div class="trBanner bad"><b>🚑 Verletzung!</b><span>Wechsle '+trE(trPName(S.needSub))+' aus.</span></div>':S.halfPause?'<div class="trBanner"><b>⏸️ Halbzeit</b><span>Zeit für Ansagen und Wechsel.</span></div>':'');
      h+='<div class="fbPanelHead">MENTALITÄT</div><div class="trSeg">'+TR_MENT.map((m,i)=>'<button data-lm="'+i+'" class="'+(S.ment===i?'on':'')+'">'+m[0]+'</button>').join('')+'</div>';
      h+='<div class="fbPanelHead" style="margin-top:8px">SPIELSTIL</div><div class="trSeg wrap">'+Object.entries(TR_STYLES).map(([k,s])=>'<button data-ls="'+k+'" class="'+(S.style===k?'on':'')+'">'+s.i+' '+s.n+'</button>').join('')+'</div>';
      h+='<div class="fbPanelHead" style="margin-top:8px">WECHSEL · noch '+S.subs+'</div>';
      h+='<div class="trSubs">'+S.xi.map((id,i)=>{ if(!id) return ''; const q=S.squad.find(x=>x.id===id); return '<button class="trSubOut'+(S.subOut===id?' on':'')+'" data-so="'+id+'"><b>'+F.s[i][0]+'</b> '+trE(q.n.split(' ').slice(-1)[0])+' <small>🔋'+Math.round(S.mfit[id])+(S.cards[id]==='y'?' 🟨':'')+'</small></button>'; }).join('')+'</div>';
      if(S.subOut && S.subs>0) h+='<div class="fbPanelHead" style="margin-top:6px">REIN KOMMT …</div>'+bench.slice(0,10).map(q=>'<button class="trPickRow" data-si="'+q.id+'">'+trPChip(q)+'<span class="nm">'+trE(q.n)+'<small>'+q.pos+' · 🔋'+q.fit+'</small></span><b>'+Math.round(trEff(q, F.s[S.xi.indexOf(S.subOut)][0]))+'</b></button>').join('');
      h+='<button class="fbBtn primary" id="trResume">▶ Weiterspielen</button></div>';
      pp.innerHTML=h;
      pp.querySelectorAll('[data-lm]').forEach(b=>b.onclick=()=>{ S.ment=+b.dataset.lm; trMatchUi(); });
      pp.querySelectorAll('[data-ls]').forEach(b=>b.onclick=()=>{ S.style=b.dataset.ls; trMatchUi(); });
      pp.querySelectorAll('[data-so]').forEach(b=>b.onclick=()=>{ S.subOut = S.subOut===b.dataset.so?null:b.dataset.so; trMatchUi(); });
      pp.querySelectorAll('[data-si]').forEach(b=>b.onclick=()=>{ const i=S.xi.indexOf(S.subOut), q=S.squad.find(x=>x.id===b.dataset.si); if(i<0||!q||S.subs<=0) return;
        trTicker(S, '🔁 '+Math.round(S.min)+"' "+q.n+' für '+trPName(S.subOut)); S.subbed.push(S.subOut); S.xi[i]=q.id; S.mfit[q.id]=q.fit; S.subs--; if(S.needSub===S.subOut) S.needSub=null; S.subOut=null; trMatchUi(); });
      el('trResume').onclick=()=>{ if(S.needSub && S.subs>0){ trAutoSub(S, S.needSub); S.needSub=null; } S.paused=false; S.halfPause=false; trMatchUi(); };
    } else pp.innerHTML='';
  }
  function trPostRender(){
    const S=trM, rt=Object.entries(S.ratings).sort((a,b)=>b[1]-a[1]);
    const scorers=Object.entries(S.goals).map(([id,g])=>trPName(id)+(g>1?' ×'+g:'')).join(', ');
    let h='<div class="fbMatchTitle">'+trE(S.ev.title)+'</div><div class="fbPostScore">'+fbLogo(S.ev.h,'big')+'<span>'+S.score[0]+' : '+S.score[1]+'</span>'+fbLogo(S.ev.a,'big')+'</div>';
    h+='<div class="fbRating"><b>'+(S.res==='w'?'SIEG':S.res==='d'?'REMIS':'NIEDERLAGE')+'</b><span>'+(S.so!=null&&S.score[0]===S.score[1]?(S.so?'im Elfmeterschießen':'im Elfmeterschießen verloren'):scorers?'⚽ '+trE(scorers):'')+'</span></div>';
    h+='<div class="trStats">'+[['Ballbesitz',S.stats.poss,100-S.stats.poss],['Schüsse',S.stats.sh[0],S.stats.sh[1]],['Aufs Tor',S.stats.sot[0],S.stats.sot[1]],['xG',S.stats.xg[0].toFixed(1),S.stats.xg[1].toFixed(1)]].map(([l,a,b])=>{ if(S.ev.myT===1 && l==='Ballbesitz'){ const t=a; a=b; b=t; } return '<div><span>'+a+'</span><small>'+l+'</small><span>'+b+'</span></div>'; }).join('')+'</div>';
    h+='<div class="fbPanel" style="margin:8px 0"><div class="fbPanelHead">SPIELERNOTEN</div>'+rt.slice(0,11).map(([id,r])=>'<div class="trRate"><span>'+(id===S.motm?'⭐ ':'')+trE(trPName(id))+'</span><b class="'+(r>=7.5?'g':r<6?'b':'')+'">'+r.toFixed(1).replace('.',',')+'</b></div>').join('')+'</div>';
    if(S.pay) h+='<div class="fbWindow">💶 +'+fmtMoney(S.pay)+' € Trainergehalt & Prämien</div>';
    if(S.lines && S.lines.length) h+='<div class="fbPanel" style="margin-bottom:8px">'+S.lines.map(x=>'<div class="trNews">'+trE(x)+'</div>').join('')+'</div>';
    h+='<button class="fbBtn primary" id="trPostOk">Weiter</button>';
    el('trRoot').innerHTML=h;
    el('trPostOk').onclick=()=>{ trM=null; trView='hub'; trTab='home'; trRender(); el('fbBody').scrollTop=0; };
  }
  // ---- Moduswechsel Spieler <-> Trainer ----
  let fbMode='player';
  function fbModeSet(m){
    if(m===fbMode) return;
    if(fbM && !fbM.done){ showToast('⚽ Erst das laufende Spiel beenden'); sfxError(); return; }
    if(trM && !trM.done){ showToast('📋 Erst das laufende Trainer-Spiel beenden'); sfxError(); return; }
    if(fbShot){ cancelAnimationFrame(fbShot.raf); fbShot=null; }
    fbMode=m; sfxOpen(); fbOpen();
  }
  function trOpen(){
    FB_VIEWS.forEach(x=>el(x).classList.add('hidden'));
    el('trRoot').classList.remove('hidden');
    if(trView!=='match' && trView!=='post') trView = tr.stage==='career' ? 'hub' : trView;
    trRender();
  }
  function trLeave(){ if(trM && !trM.done && trView==='match'){ trSimRest(); } }

