  // ===== Admin-Panel: Navigation in 4 Bereichen statt 13 Tabs nebeneinander =====
  const ADM_NAV=[
    {g:'live', n:'Live', i:'🔴', c:'#ff375f', tabs:[['events','⚡','Events']]},
    {g:'com',  n:'Community', i:'💬', c:'#0a84ff', tabs:[['msg','📢','Text'],['poll','📊','Umfrage'],['filter','🚫','Filter']]},
    {g:'eco',  n:'Spieler', i:'👥', c:'#30d158', tabs:[['players','👥','Spieler'],['gift','🎁','Geld'],['cars','🚘','Autos']]},
    {g:'sys',  n:'System', i:'⚙️', c:'#ffd60a', tabs:[['apps','📱','Apps'],['auto','🔁','Auto'],['log','📋','Log']]},
    {g:'dev',  n:'Entwickler', i:'🛠️', c:'#bf5af2', tabs:[['devsec','🔐','Schutz']]}];
  const ADM_DESC={events:'Boost- & Musik-Events für alle starten oder stoppen', show:'Shows bauen, planen & automatisch starten', snap:'Mehrere Events auf einmal per Fingerschnipp', hack:'Hack-Film, Boss & Galaxy steuern', mini:'Mini-Events: Sets, Takt & Dauer einstellen', cars:'Ömobile-Bestellungen sofort liefern',
    msg:'Nachricht an alle Spieler schicken', poll:'Umfrage starten & Ergebnisse sehen', news:'Infos & Termine für die Events-App', filter:'Chat-Filter & gesperrte Wörter',
    players:'Spieler suchen, beschenken & verwalten', gift:'Geld an alle verschenken & Spieler angleichen', apps:'Apps & Events an- oder ausschalten', auto:'Automatische Event-Rotation', log:'Was zuletzt passiert ist', devsk:'Item-Shop-Skins anlegen, Dateien & Preise festlegen', devnpc:'Eigene 3D-Modelle für Promis in der Immobilien-App', devsec:'Passwort & automatische Sperre'};
  const ADM_LAST={};
  function admNavHtml(){ const cur=ADM_NAV.find(G=>G.tabs.some(t=>t[0]===admTab))||ADM_NAV[0]; ADM_LAST[cur.g]=admTab; const T=cur.tabs.find(t=>t[0]===admTab)||cur.tabs[0];
    return '<div class="admNav"><div class="admGrps">'+ADM_NAV.map(G=>'<button data-atab="'+(ADM_LAST[G.g]||G.tabs[0][0])+'" class="'+(G===cur?'on':'')+'" style="--gc:'+G.c+'"><i>'+G.i+'</i><span>'+G.n+'</span></button>').join('')+'</div>'+
      '<div class="admTabs" style="--gc:'+cur.c+'">'+cur.tabs.map(t=>'<button data-atab="'+t[0]+'" class="'+(t[0]===admTab?'on':'')+'"><i>'+t[1]+'</i><span>'+t[2]+'</span></button>').join('')+'</div></div>'+
      '<div class="admTitle" style="--gc:'+cur.c+'"><b>'+T[1]+' '+T[2]+'</b><small>'+(ADM_DESC[T[0]]||'')+'</small></div>'; }
  // Aktive Boosts + Event-Tabelle im Events-Tab
  function admBoostHtml(){ const b=evBoostChips(), gx=evListAll().some(c=>c.ev.key==='galaxy');
    let h='<div class="admBoost"><div class="admBoostT">Gerade aktiv'+(gx?' <span class="admGx">🌌 Galaxy ×1,5</span>':'')+'</div>'+(b.length?'<div class="admBoostC">'+b.map(o=>'<span><b>'+evFmtX(o.v)+'</b>'+EV_CAT_N[o.c]+'</span>').join('')+'</div>':'<div class="admBoostE">Keine Boosts – alles normal (1X)</div>')+'</div>';
    h+='<details class="admTbl"><summary>📊 Event-Tabelle – was jedes Event bringt</summary><div class="admTblW"><table><tr><th>Event</th>'+EV_CATS.map(c=>'<th>'+({money:'💵<br>Money',stk:'📈<br>Aktien',casino:'🎰<br>Casino',fit:'💪<br>Fit',vinted:'🛍️<br>Vinted',inf:'🎥<br>Infl.',mus:'🎤<br>Musik',cod:'⚔️<br>Clash'}[c])+'</th>').join('')+'</tr>'+
      Object.keys(EV_TABLE).filter(k=>k!=='badenough').map(k=>{ const e=EV_ALL.find(x=>x.key===k); if(!e) return ''; return '<tr><td>'+e.icon+' '+musEsc(e.name.replace(' (Sabrina)','').replace('Madison Beer Concert','Madison Beer'))+'</td>'+EV_CATS.map(c=>{ const v=e.x[c]; return '<td class="v'+String(v).replace('.','')+'">'+evFmtX(v)+'</td>'; }).join('')+'</tr>'; }).join('')+
      '</table></div><p class="admHint">🌌 Läuft die Galaxy-Mutation, wird jeder Wert ×1,5 genommen (z. B. 2X → 3X).</p></details>';
    return h; }
