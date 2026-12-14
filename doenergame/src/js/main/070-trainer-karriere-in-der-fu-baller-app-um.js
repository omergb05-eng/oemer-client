  // ================= TRAINER-KARRIERE (in der Fußballer-App, umschaltbar) =================
  // ---- Formationen: [Position, x%, y%] – y=0 ist das gegnerische Tor ----
  const TR_FORMS = {
    '433':{n:'4-3-3', a:1.06, d:0.97, s:[['TW',50,93],['LV',13,73],['IV',37,79],['IV',63,79],['RV',87,73],['ZM',27,53],['ZDM',50,60],['ZM',73,53],['LF',15,24],['ST',50,15],['RF',85,24]]},
    '4231':{n:'4-2-3-1', a:1.03, d:1.03, s:[['TW',50,93],['LV',13,73],['IV',37,79],['IV',63,79],['RV',87,73],['ZDM',36,60],['ZDM',64,60],['LM',14,37],['ZOM',50,38],['RM',86,37],['ST',50,15]]},
    '442':{n:'4-4-2', a:1.0, d:1.02, s:[['TW',50,93],['LV',13,73],['IV',37,79],['IV',63,79],['RV',87,73],['LM',12,48],['ZM',38,53],['ZM',62,53],['RM',88,48],['ST',37,18],['ST',63,18]]},
    '41212':{n:'4-1-2-1-2', a:1.04, d:1.0, s:[['TW',50,93],['LV',13,73],['IV',37,79],['IV',63,79],['RV',87,73],['ZDM',50,62],['ZM',28,48],['ZM',72,48],['ZOM',50,35],['ST',37,17],['ST',63,17]]},
    '352':{n:'3-5-2', a:1.04, d:0.99, s:[['TW',50,93],['IV',27,77],['IV',50,80],['IV',73,77],['LM',10,48],['ZM',31,54],['ZDM',50,61],['ZM',69,54],['RM',90,48],['ST',37,18],['ST',63,18]]},
    '343':{n:'3-4-3', a:1.1, d:0.92, s:[['TW',50,93],['IV',27,77],['IV',50,80],['IV',73,77],['LM',12,50],['ZM',38,55],['ZM',62,55],['RM',88,50],['LF',18,24],['ST',50,15],['RF',82,24]]},
    '4141':{n:'4-1-4-1', a:0.97, d:1.07, s:[['TW',50,93],['LV',13,73],['IV',37,79],['IV',63,79],['RV',87,73],['ZDM',50,62],['LM',12,42],['ZM',37,46],['ZM',63,46],['RM',88,42],['ST',50,15]]},
    '532':{n:'5-3-2', a:0.9, d:1.13, s:[['TW',50,93],['LV',9,66],['IV',29,77],['IV',50,80],['IV',71,77],['RV',91,66],['ZM',29,50],['ZDM',50,57],['ZM',71,50],['ST',37,18],['ST',63,18]]}
  };
  const TR_STYLES = {
    bal:{n:'Ausgewogen', i:'⚖️', a:1, d:1, p:0, f:0, t:'Keine Stärken, keine Schwächen'},
    pos:{n:'Ballbesitz', i:'🎯', a:1.02, d:1.06, p:9, f:0, t:'Viel Ballbesitz, stark gegen Mauern'},
    press:{n:'Gegenpressing', i:'⚡', a:1.1, d:0.98, p:4, f:5, t:'Hohe Balleroberung, kostet viel Fitness'},
    counter:{n:'Konter', i:'🏹', a:1.04, d:1.03, p:-9, f:0, t:'Stark als Außenseiter und gegen Pressing'},
    wing:{n:'Flügelspiel', i:'↔️', a:1.05, d:0.99, p:0, f:1, t:'Braucht starke Außen – gut gegen Mauern'},
    long:{n:'Lange Bälle', i:'🚀', a:1.03, d:1.0, p:-6, f:-1, t:'Schnell nach vorne, gut gegen Pressing'},
    park:{n:'Mauern', i:'🧱', a:0.72, d:1.28, p:-16, f:-2, t:'Alles hinten rein – kaum eigene Chancen'}
  };
  // Wer schlägt wen (Bonus auf Angriff)
  const TR_BEATS = {pos:{park:1.07}, press:{pos:1.06, bal:1.03}, counter:{press:1.06, pos:1.04}, wing:{park:1.07, bal:1.02}, long:{press:1.05}, park:{counter:1.0}};
  const TR_MENT = [['Sehr defensiv',0.78,1.2],['Defensiv',0.9,1.1],['Ausgewogen',1,1],['Offensiv',1.13,0.9],['Alles nach vorn',1.3,0.76]];
  const TR_PRESS = [['Tief',0.97,1.03,-3],['Mittel',1,1,0],['Hoch',1.05,0.99,5]];
  const TR_POS = ['TW','IV','LV','RV','ZDM','ZM','ZOM','LM','RM','LF','RF','ST'];
  const TR_POSGRP = {TW:'TW', IV:'ABW', LV:'ABW', RV:'ABW', ZDM:'MIT', ZM:'MIT', ZOM:'MIT', LM:'MIT', RM:'MIT', LF:'ANG', RF:'ANG', ST:'ANG'};
  const TR_FIT = {TW:{TW:0}, IV:{IV:0,ZDM:3,LV:4,RV:4}, LV:{LV:0,LM:3,IV:4,RV:5}, RV:{RV:0,RM:3,IV:4,LV:5}, ZDM:{ZDM:0,ZM:2,IV:3},
    ZM:{ZM:0,ZDM:2,ZOM:2,LM:4,RM:4}, ZOM:{ZOM:0,ZM:2,ST:4,LF:4,RF:4}, LM:{LM:0,LF:2,LV:4,ZM:4,RM:5}, RM:{RM:0,RF:2,RV:4,ZM:4,LM:5},
    LF:{LF:0,LM:2,RF:3,ST:4,ZOM:5}, RF:{RF:0,RM:2,LF:3,ST:4,ZOM:5}, ST:{ST:0,LF:4,RF:4,ZOM:4}};
  function trPen(slot, pos){ if(slot===pos) return 0; if(slot==='TW'||pos==='TW') return 35; const m=TR_FIT[slot]||{}; return m[pos]!=null?m[pos]:12; }
  // ---- Namen nach Nationalität ----
  const TR_NAMES = {
    GER:{f:'🇩🇪', a:'Lukas Jonas Leon Finn Paul Felix Maximilian Niklas Tim Jan Luca Elias Moritz Julian Florian Kevin', b:'Müller Schmidt Schneider Fischer Weber Wagner Becker Hoffmann Koch Richter Wolf Krüger Neumann Braun Zimmermann Hartmann'},
    TUR:{f:'🇹🇷', a:'Emre Arda Kerem Mert Burak Can Yusuf Hakan Ozan Barış Cenk Kaan Ömer Semih Efe Oğuz', b:'Yılmaz Kaya Demir Şahin Çelik Aydın Öztürk Arslan Doğan Koç Kurt Aksoy Polat Erdem Güler Tekin'},
    ENG:{f:'🏴󠁧󠁢󠁥󠁮󠁧󠁿', a:'Harry Jack Oliver George Charlie James Mason Callum Reece Jordan Kyle Declan Aaron Ben Lewis Tom', b:'Smith Jones Taylor Brown Walker Wright Hughes Clarke Cooper Ward Bennett Mitchell Turner Hill Parker Shaw'},
    ESP:{f:'🇪🇸', a:'Pablo Sergio Álvaro Javier Dani Pedro Marcos Iker Rodrigo Mikel Raúl Adrián Hugo Martín Íñigo Carlos', b:'García Martínez López Sánchez Pérez Gómez Navarro Torres Ruiz Moreno Romero Ortega Delgado Castro Vidal Serrano'},
    ITA:{f:'🇮🇹', a:'Lorenzo Marco Alessandro Matteo Federico Davide Nicolò Giacomo Riccardo Andrea Simone Gianluca Tommaso Edoardo Pietro Luca', b:'Rossi Russo Ferrari Esposito Bianchi Romano Colombo Ricci Marino Greco Bruno Conti Gallo Fontana Moretti Barbieri'},
    FRA:{f:'🇫🇷', a:'Hugo Théo Lucas Antoine Matteo Nathan Rayan Adrien Jules Maxence Enzo Baptiste Mathis Clément Yanis Noah', b:'Martin Bernard Dubois Moreau Laurent Lefebvre Mercier Fontaine Girard Bonnet Lambert Rousseau Faure Garnier Chevalier Roux'},
    BRA:{f:'🇧🇷', a:'Gabriel Lucas Matheus Vinícius João Pedro Thiago Bruno Rafael Gustavo Felipe Caio Igor Diego Wesley Danilo', b:'Silva Santos Oliveira Souza Lima Pereira Costa Ribeiro Alves Carvalho Gomes Martins Rocha Barbosa Teixeira Nunes'},
    ARG:{f:'🇦🇷', a:'Santiago Mateo Julián Nicolás Enzo Thiago Facundo Gonzalo Franco Valentín Agustín Lisandro Tomás Ezequiel Rodrigo Bruno', b:'González Rodríguez Fernández López Díaz Romero Álvarez Acuña Molina Paredes Correa Medina Sosa Benítez Vega Ruiz'},
    POR:{f:'🇵🇹', a:'Diogo Rúben Bernardo Rafael Gonçalo Tiago Nuno André Francisco Pedro João Miguel Rui Vasco Hugo Fábio', b:'Silva Ferreira Costa Neves Mendes Carvalho Pereira Fonseca Dias Moreira Sousa Gomes Lopes Marques Pinto Ramos'},
    NED:{f:'🇳🇱', a:'Daan Sem Lars Tijn Jurriën Cody Xavi Ryan Joey Teun Bart Stefan Jesper Thijs Wout Ruben', b:'de Jong Jansen de Vries van Dijk Bakker Visser Smit Meijer de Boer Mulder Bos Vos Peters Hendriks Dekker Brouwer'},
    SAU:{f:'🇸🇦', a:'Mohammed Abdullah Salem Fahad Yasser Saud Firas Nawaf Sultan Hattan Ali Turki Saleh Abdulrahman Ayman Hassan', b:'Al-Dawsari Al-Shehri Al-Faraj Al-Malki Al-Ghamdi Al-Amri Al-Harbi Al-Qahtani Al-Otaibi Al-Najei Al-Bulaihi Al-Tambakti Al-Hamdan Al-Abed Al-Juwayr Al-Yami'},
    USA:{f:'🇺🇸', a:'Tyler Christian Weston Brenden Josh Ethan Caleb Miles Jordan Chris Matt Cole Ryan Luca Brandon Aidan', b:'Adams Johnson Miller Davis Wilson Anderson Thomas Moore Jackson White Harris Robinson Clark Lewis Young Allen'},
    SEN:{f:'🇸🇳', a:'Mohamed Youssef Ismaël Victor Amadou Moussa Samuel Wilfried Yves Ibrahima Cheikh Abdou Seydou Lamine Pape Idrissa', b:'Diallo Traoré Koné Mensah Ndiaye Osei Bamba Touré Camara Diop Sarr Fofana Cissé Sow Kouyaté Gueye'},
    MAR:{f:'🇲🇦', a:'Achraf Youssef Hakim Sofiane Azzedine Bilal Ilias Amine Nayef Yassine Brahim Selim Anass Zakaria Hamza Oussama', b:'El Idrissi Benali Amrabat Bounou Saïss Ennesyri Aguerd Mazraoui Ounahi Harit Zaroury El Khannouss Aboukhlal Attiat-Allah Tissoudali Hamdallah'}
  };
  const TR_LEAGUE_NAT = {bl:'GER', pl:'ENG', ll:'ESP', sa:'ITA', sl:'TUR', spl:'SAU', mls:'USA'};
  const TR_MIX = ['FRA','BRA','ARG','POR','NED','SEN','MAR','GER','ESP','ENG','ITA','TUR'];
  const TR_NAT_OF = {GER:'GER', TUR:'TUR', ENG:'ENG', ESP:'ESP', FRA:'FRA', POR:'POR', BRA:'BRA', ARG:'ARG', NED:'NED', ITA:'ITA', BEL:'NED', CRO:'GER', MAR:'MAR', SUI:'GER', AUT:'GER', POL:'GER', USA:'USA', JPN:'USA', BIH:'TUR', ALB:'TUR', KOS:'TUR', AZE:'TUR'};
  function trHash(str){ let h=2166136261; for(const c of String(str)){ h^=c.charCodeAt(0); h=Math.imul(h,16777619); } return Math.abs(h)||7; }
  function trName(r, nat){ const N=TR_NAMES[nat]||TR_NAMES.GER, A=N.a.split(' '), B=N.b.split(' '); return A[Math.floor(r()*A.length)]+' '+B[Math.floor(r()*B.length)]; }
  function trValue(ovr, age, pot){
    const af= age<=21?1.5 : age<=26?1.3 : age<=29?1 : age<=31?0.7 : age<=33?0.42 : 0.25;
    const v=10000*Math.exp((ovr-55)*0.27)*af*(1+Math.max(0,(pot||ovr)-ovr)*0.035);
    const m=v>=1e6?1e5:v>=1e5?1e4:1e3; return Math.max(5000, Math.round(v/m)*m);
  }
  const trWage = p=>Math.max(500, Math.round(p.val*0.0018/100)*100);
  const TR_SQUAD_POS = ['TW','TW','TW','IV','IV','IV','IV','LV','LV','RV','RV','ZDM','ZDM','ZM','ZM','ZM','ZOM','ZOM','LM','RM','LF','RF','ST','ST'];
  function trMakePlayer(r, pos, base, nat, id, first){
    const age=Math.round(18+Math.pow(r(),0.9)*16);
    let ovr=Math.round(base+(first?2:-3)+(r()-0.5)*7 - (age<21?4:0) + (age>31?-1:0));
    ovr=fbClamp(ovr,44,95);
    const pot=fbClamp(Math.round(ovr+Math.max(0,24-age)*(0.6+r()*1.4)), ovr, 96);
    const p={id, n:trName(r, nat), pos, ovr, pot, age, nat, fit:100, form:0, inj:0, g:0, a:0, apps:0, rs:0};
    p.val=trValue(ovr,age,pot); p.wage=trWage(p); return p;
  }
  function trNatFor(lk, r){ const home=TR_LEAGUE_NAT[lk]||'GER'; return r()<0.55 ? home : TR_MIX[Math.floor(r()*TR_MIX.length)]; }
  const TR_CACHE = {};
  function trTeamLeague(id){ for(const lk in FB_LEAGUES) if(FB_LEAGUES[lk].teams.some(t=>t.id===id)) return lk; return 'bl'; }
  function trAISquad(t){
    const key=t.id+'_'+(tr.season||1);
    if(TR_CACHE[key]) return TR_CACHE[key];
    const lk=trTeamLeague(t.id), r=fbRng(trHash(key)), seen={};
    const sq=TR_SQUAD_POS.map((pos,i)=>{ const first=!seen[pos]; seen[pos]=1; return trMakePlayer(r, pos, t.r, trNatFor(lk,r), 'p'+t.id+'_'+(tr.season||1)+'_'+i, first); });
    sq.forEach(p=>{ p.club=t.id; });
    return TR_CACHE[key]=sq;
  }
  function trNationSquad(N){
    const r=fbRng(trHash('nat_'+N.sh+'_'+(tr.season||1))), nat=TR_NAT_OF[N.sh]||'GER', seen={};
    return TR_SQUAD_POS.map((pos,i)=>{ const first=!seen[pos]; seen[pos]=1; const p=trMakePlayer(r, pos, N.r, nat, 'n'+N.sh+'_'+i, first); p.age=Math.max(20,p.age); return p; });
  }

  // ---- Zustand ----
  function trDefault(){ return {v:1, stage:'none', name:'', nation:'GER', rep:20, season:1, league:null, team:null, budget:0, squad:[], form:'433', xi:[], style:'bal', ment:2, press:1,
    leagues:null, prevTables:null, cup:null, eu:null, trust:60, obj:null, earned:0, history:[], trophies:{league:0,cup:0,cl:0,el:0,ecl:0,acl:0,ccc:0,tour:0,coy:0,motm:0}, gone:[], youth:[], offers:[], log:[], nt:null, tour:null,
    trial:null, sim:false, monthW:0, monthN:0, matches:0, wins:0, draws:0, losses:0}; }
  let tr = trDefault(), trView='intro', trTab='home', trM=null, trSelSlot=null, trMkt={pos:'ALL', max:0, sort:'ovr'}, trSquadSel=null;
  const trMyTeam = ()=>tr.league ? fbTeam(tr.league, tr.team) : null;
  const trMeta = ()=>fbMeta(tr.league||'bl');
  const trRounds = lk=>FB_SCHED[lk].length;
  function trRoundPairs(lk, r){ return FB_SCHED[lk][r].map(([h,a])=>tr.season%2===0?[a,h]:[h,a]); }
  function trNewLeagues(){ const L={}; for(const k in FB_LEAGUES) L[k]={table:FB_LEAGUES[k].teams.map(()=>({p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0})), results:[], round:0}; return L; }
  function trAddResult(lk,h,a,gh,ga){ const T=tr.leagues[lk].table, H=T[h], A=T[a]; H.p++; A.p++; H.gf+=gh; H.ga+=ga; A.gf+=ga; A.ga+=gh;
    if(gh>ga){ H.w++; A.l++; H.pts+=3; } else if(gh<ga){ A.w++; H.l++; A.pts+=3; } else { H.d++; A.d++; H.pts++; A.pts++; } }
  function trSorted(lk){ const T=tr.leagues[lk].table; return T.map((row,i)=>Object.assign({i},row)).sort((x,y)=>y.pts-x.pts || (y.gf-y.ga)-(x.gf-x.ga) || y.gf-x.gf || FB_LEAGUES[lk].teams[y.i].r-FB_LEAGUES[lk].teams[x.i].r); }
  function trPlayRound(lk, mine){
    const L=tr.leagues[lk]; if(L.round>=trRounds(lk)) return; const rr=[];
    trRoundPairs(lk, L.round).forEach(([h,a])=>{ let gh, ga;
      if(mine && lk===tr.league && (h===tr.team||a===tr.team)){ gh=mine[0]; ga=mine[1]; }
      else { const [lh,la]=fbLambdas(FB_LEAGUES[lk].teams[h].r+3*(Math.random()-0.5), FB_LEAGUES[lk].teams[a].r); gh=tipSamplePois(lh); ga=tipSamplePois(la); }
      trAddResult(lk,h,a,gh,ga); rr.push([h,a,gh,ga]); });
    L.results[L.round]=rr; L.round++;
  }
  const trMyRound = ()=>tr.leagues[tr.league].round;
  const trFrac = ()=>trMyRound()/trRounds(tr.league);
  function trWindow(){ if(tr.stage!=='career') return null; const r=trMyRound(), R=trRounds(tr.league), half=Math.floor(R/2); if(r<2) return 'Sommerpause'; if(r>=half && r<half+2) return 'Winterpause'; return null; }
  function trObjective(lk, idx){
    const order=FB_LEAGUES[lk].teams.map((t,i)=>i).sort((a,b)=>FB_LEAGUES[lk].teams[b].r-FB_LEAGUES[lk].teams[a].r), rk=order.indexOf(idx)+1, n=order.length;
    if(rk===1) return {pos:1, t:'Meisterschaft'}; if(rk<=3) return {pos:3, t:'Top 3'}; if(rk<=6) return {pos:6, t:'Europapokal (Top 6)'}; if(rk<=Math.ceil(n/2)) return {pos:Math.ceil(n/2), t:'Obere Tabellenhälfte'}; return {pos:n-3, t:'Klassenerhalt'};
  }
  function trBudgetFor(t){ const v=400000*Math.exp((t.r-64)*0.25); const m=v>=1e6?1e5:1e4; return Math.round(v/m)*m; }
  function trSalary(){ const t=trMyTeam(); return t ? Math.round(2000*Math.exp((t.r-64)*0.16)/50)*50 : 0; }
  function trPay(amount, label){
    amount=Math.round(amount*evMoneyMult()*(evActive('fussfieber')?2:1)); if(amount<=0) return 0;
    money=Math.round((money+amount)*100)/100; logTx(amount, 'Trainer: '+label); tr.earned+=amount; updateHud(); return amount;
  }
  function trLog(t){ tr.log.unshift({t, s:tr.season, at:Date.now()}); if(tr.log.length>40) tr.log.length=40; }

  // ---- Aufstellung ----
  function trPlayerById(id){ return tr.squad.find(p=>p.id===id) || (trM && trM.squad ? trM.squad.find(p=>p.id===id) : null); }
  function trEff(p, slot){ if(!p) return 30; const fitPen = p.fit<75 ? (75-p.fit)*0.22 : 0; return p.ovr - trPen(slot, p.pos) - fitPen + (p.form||0)*0.6 - (p.inj>0?40:0); }
  function trAutoXI(squad, form, keep){
    const F=TR_FORMS[form], used=new Set(), xi=new Array(11).fill(null);
    const avail=squad.filter(p=>!(p.inj>0) && !(p.red>0));
    // zuerst Positionen mit passendem Spieler, nach Stärke
    const order=F.s.map((s,i)=>i).sort((a,b)=>(F.s[a][0]==='TW'?-1:0)-(F.s[b][0]==='TW'?-1:0));
    for(const i of order){
      let best=null, bv=-1e9; const slot=F.s[i][0];
      for(const p of avail){ if(used.has(p.id)) continue; const v=trEff(p, slot)-(p.fit<55?20:0); if(v>bv){ bv=v; best=p; } }
      if(best){ xi[i]=best.id; used.add(best.id); }
    }
    return xi;
  }
  function trXIValid(){ const ids=new Set(tr.squad.map(p=>p.id)); return tr.xi.length===11 && tr.xi.every(id=>id && ids.has(id)); }
  function trEnsureXI(){ if(!trXIValid()) tr.xi=trAutoXI(tr.squad, tr.form); }
  function trTeamRatings(squad, xi, form){
    const F=TR_FORMS[form]; let sum=0, atk=0, an=0, dfn=0, dn=0;
    xi.forEach((id,i)=>{ const p=squad.find(q=>q.id===id), slot=F.s[i][0], e=trEff(p, slot); sum+=e;
      const g=TR_POSGRP[slot]; if(g==='ANG'||slot==='ZOM'||slot==='LM'||slot==='RM'){ atk+=e; an++; } if(g==='ABW'||slot==='TW'||slot==='ZDM'){ dfn+=e*(slot==='TW'?1.5:1); dn+=(slot==='TW'?1.5:1); } });
    const ovr=sum/11; return {ovr, atk:an?atk/an:ovr, def:dn?dfn/dn:ovr};
  }
  function trStyleWide(squad, xi, form){ const F=TR_FORMS[form]; let w=0, n=0; xi.forEach((id,i)=>{ const s=F.s[i][0]; if(['LM','RM','LF','RF','LV','RV'].includes(s)){ const p=squad.find(q=>q.id===id); w+=trEff(p,s); n++; } }); return n?w/n:0; }

  // ---- Wettbewerbe (Europa, Pokal, Turnier) ----
  function trQualify(lk, idx){ const order=tr.prevTables&&tr.prevTables[lk] ? tr.prevTables[lk] : FB_LEAGUES[lk].teams.map((t,i)=>i).sort((a,b)=>FB_LEAGUES[lk].teams[b].r-FB_LEAGUES[lk].teams[a].r);
    const pos=order.indexOf(idx)+1; for(const [c,u] of fbMeta(lk).q) if(pos<=u) return c; return null; }
  function trSetupComps(){
    const comp=trQualify(tr.league, tr.team);
    tr.eu = comp ? {comp, si:0, pts:0, out:false, won:false, log:[]} : null;
    tr.cup={si:0, out:false, won:false, log:[]};
  }
  function trEuroOpp(comp, si){ const c=FB_EU[comp], me=trMyTeam(), boost=si>=7?(si-6)*2:0, base=fbRegionPool(c.region||'uefa').filter(t=>t.n!==me.n);
    const pool=base.filter(t=>t.r>=c.min+boost && t.r<=c.max+boost); const t=pool[Math.floor(Math.random()*pool.length)]||base[0]; return {n:t.n, sh:t.sh, id:t.id, r:t.r, c1:t.c1, c2:t.c2}; }
  function trCupOpp(si){ const lk=tr.league, me=trMyTeam(), teams=FB_LEAGUES[lk].teams.filter(t=>t.id!==me.id);
    if(si<=1 && Math.random()<0.75){ const names=FB_CUP_LOW[lk]||FB_CUP_LOW.bl, n=names[Math.floor(Math.random()*names.length)]; return {n, sh:n.replace(/[^A-Za-zÄÖÜ]/g,'').slice(0,3).toUpperCase(), id:null, r:60+Math.floor(Math.random()*6)+si*2, c1:'#1d4f9a', c2:'#ffffff'}; }
    const lo=[60,64,68,72,74,76][si], pool=teams.filter(t=>t.r>=lo), src=pool.length?pool:teams, t=src[Math.floor(Math.random()*src.length)]; return {n:t.n, sh:t.sh, id:t.id, r:t.r, c1:t.c1, c2:t.c2}; }
  function trNextEvent(){
    if(tr.stage!=='career') return null;
    const f=trFrac(), me=trMyTeam(), L=FB_LEAGUES[tr.league], M=trMeta();
    if(tr.tour && !tr.tour.done && trMyRound()===0){ const T=tr.tour, N=FB_NATIONS.find(n=>n.sh===tr.nt); const ev=tourEvent(T, N); if(ev){ ev.squadNat=N; return ev; } }
    if(tr.eu && !tr.eu.out && !tr.eu.won && tr.eu.si<FB_EU_STAGES.length && FB_EU_STAGES[tr.eu.si].at<=f){
      const st=FB_EU_STAGES[tr.eu.si];
      if(!tr.eu.opp || tr.eu.oppFor!==tr.eu.si){ tr.eu.opp=trEuroOpp(tr.eu.comp, tr.eu.si); tr.eu.oppFor=tr.eu.si; tr.eu.home=Math.random()<0.5; }
      const o=tr.eu.opp, home=st.k==='F'?true:tr.eu.home;
      return {kind:'eu', comp:tr.eu.comp, title:FB_EU[tr.eu.comp].icon+' '+FB_EU[tr.eu.comp].name+' · '+st.label, h:home?me:o, a:home?o:me, myT:home?0:1, ko:tr.eu.si>=6};
    }
    if(tr.cup && !tr.cup.out && !tr.cup.won && tr.cup.si<FB_CUP_STAGES.length && FB_CUP_STAGES[tr.cup.si].at<=f){
      const st=FB_CUP_STAGES[tr.cup.si];
      if(!tr.cup.opp || tr.cup.oppFor!==tr.cup.si){ tr.cup.opp=trCupOpp(tr.cup.si); tr.cup.oppFor=tr.cup.si; tr.cup.home=tr.cup.si<=1?false:Math.random()<0.5; }
      const o=tr.cup.opp, home=st.k==='F'?true:tr.cup.home;
      return {kind:'cup', title:'🏆 '+M.cup+' · '+st.label, h:home?me:o, a:home?o:me, myT:home?0:1, ko:true};
    }
    const r=trMyRound(); if(r>=trRounds(tr.league)) return null;
    const pr=trRoundPairs(tr.league, r).find(([h,a])=>h===tr.team||a===tr.team), H=L.teams[pr[0]], A=L.teams[pr[1]], dz=fbDerby(H.id, A.id);
    return {kind:'lg', derby:dz, title:L.flag+' '+L.name+' · Spieltag '+(r+1)+(dz?' · 🔥 '+dz:''), h:H, a:A, myT:pr[0]===tr.team?0:1};
  }

  // ---- Turniere (WM / EM / Copa …) – auch für die Spieler-Karriere ----
  const TOUR_STAGES = ['Gruppe 1','Gruppe 2','Gruppe 3','Achtelfinale','Viertelfinale','Halbfinale','Finale'];
  const TOUR_EU = ['GER','ENG','ESP','FRA','POR','NED','ITA','BEL','CRO','SUI','AUT','POL','TUR','BIH','ALB','KOS','AZE'];
  function tourName(kind, sh){
    if(kind==='WM') return {n:'Weltmeisterschaft', i:'🌍'};
    if(TOUR_EU.includes(sh)) return {n:'Europameisterschaft', i:'🇪🇺'};
    if(sh==='BRA'||sh==='ARG') return {n:'Copa América', i:'🌎'};
    if(sh==='USA') return {n:'Gold Cup', i:'🏆'};
    if(sh==='MAR') return {n:'Afrika-Cup', i:'🌍'};
    return {n:'Asienmeisterschaft', i:'🌏'};
  }
  function tourNew(kind, sh){
    const nm=tourName(kind, sh), others=FB_NATIONS.filter(n=>n.sh!==sh).sort(()=>Math.random()-0.5);
    const group=[sh].concat(others.slice(0,3).map(n=>n.sh));
    return {kind, n:nm.n, i:nm.i, group, pts:[0,0,0,0], gd:[0,0,0,0], si:0, out:false, won:false, done:false, opp:null, log:[]};
  }
  function tourEvent(T, N){
    if(!T || T.done || !N) return null;
    let o;
    if(T.si<3){ o=FB_NATIONS.find(n=>n.sh===T.group[T.si+1]); }
    else { if(!T.opp || T.oppFor!==T.si){ const pool=FB_NATIONS.filter(n=>n.sh!==N.sh && !T.group.includes(n.sh) && n.r>=72+(T.si-3)*3); const pl=pool.length?pool:FB_NATIONS.filter(n=>n.sh!==N.sh); T.opp=pl[Math.floor(Math.random()*pl.length)].sh; T.oppFor=T.si; } o=FB_NATIONS.find(n=>n.sh===T.opp); }
    return {kind:'tour', title:T.i+' '+T.n+' · '+TOUR_STAGES[T.si], h:N, a:o, myT:0, ko:T.si>=3};
  }
  // Ergebnis eintragen, gibt Textzeilen zurück
  function tourResult(T, my, th, so){
    const lines=[]; const res=my>th?'w':my<th?'l':(so===true?'w':so===false?'l':'d');
    T.log.unshift(TOUR_STAGES[T.si]+': '+my+':'+th+(so!=null&&my===th?(so?' n.E.':' n.E. verloren'):''));
    if(T.si<3){
      T.pts[0]+= res==='w'?3:res==='d'?1:0; T.gd[0]+=my-th;
      const opp=T.si+1; T.pts[opp]+= res==='l'?3:res==='d'?1:0; T.gd[opp]+=th-my;
      // die anderen beiden Gruppenspiele simulieren
      const rest=[1,2,3].filter(x=>x!==opp), A=FB_NATIONS.find(n=>n.sh===T.group[rest[0]]), B=FB_NATIONS.find(n=>n.sh===T.group[rest[1]]);
      const [la,lb]=fbLambdas(A.r,B.r), ga=tipSamplePois(la), gb=tipSamplePois(lb);
      T.pts[rest[0]]+= ga>gb?3:ga===gb?1:0; T.pts[rest[1]]+= gb>ga?3:ga===gb?1:0; T.gd[rest[0]]+=ga-gb; T.gd[rest[1]]+=gb-ga;
      T.si++;
      if(T.si===3){
        const rank=[0,1,2,3].sort((a,b)=>T.pts[b]-T.pts[a] || T.gd[b]-T.gd[a] || Math.random()-0.5), pos=rank.indexOf(0)+1;
        if(pos<=2) lines.push('✅ '+T.n+': Gruppe als '+pos+'. überstanden ('+T.pts[0]+' Pkt)'); else { T.out=true; T.done=true; lines.push('❌ '+T.n+': Aus in der Gruppenphase ('+T.pts[0]+' Pkt, Platz '+pos+')'); }
      }
    } else {
      if(res==='w'){ if(T.si===6){ T.won=true; T.done=true; lines.push('🏆 '+T.n.toUpperCase()+' GEWONNEN!'); } else { T.si++; lines.push('✅ '+T.n+': weiter ins '+TOUR_STAGES[T.si]); } }
      else { T.out=true; T.done=true; lines.push('❌ '+T.n+': Aus im '+TOUR_STAGES[T.si]); }
    }
    T.opp=null; return {lines, res};
  }

  // ---- Live-Spiel (Trainer) ----
  function trAiStyle(t){ const r=fbRng(trHash('st'+t.n))(); return t.r>=84 ? (r<0.5?'pos':'press') : t.r>=76 ? ['bal','press','wing','counter'][Math.floor(r*4)] : ['counter','park','long','bal'][Math.floor(r*4)]; }
  function trStartMatch(ev, opts){
    opts=opts||{};
    const squad=opts.squad||tr.squad, myTeam=ev.myT===0?ev.h:ev.a, opp=ev.myT===0?ev.a:ev.h;
    let xi=(opts.xi||tr.xi).slice(); if(!opts.xi){ trEnsureXI(); xi=tr.xi.slice(); }
    if(xi.some(id=>{ const p=squad.find(q=>q.id===id); return !p || p.inj>0; })) xi=trAutoXI(squad, tr.form);
    const S={ev, squad, xi, form:tr.form, style:tr.style, ment:tr.ment, press:tr.press, opp, oppStyle:trAiStyle(opp), oppMent:2, me:myTeam,
      min:0, score:[0,0], stats:{sh:[0,0], sot:[0,0], xg:[0,0], poss:50}, ev2:[], subs:5, subbed:[], goals:{}, assists:{}, cards:{}, mfit:{}, done:false, paused:false, speed:1, last:0, half:false, so:null, trial:!!opts.trial, nat:!!opts.nat};
    xi.forEach(id=>{ const p=squad.find(q=>q.id===id); S.mfit[id]=p?p.fit:100; });
    S.injBefore=new Set(squad.filter(p=>p.inj>0).map(p=>p.id));
    trM=S; trView='match'; trRender();
    S.raf=requestAnimationFrame(trFrame);
  }
  function trSideStr(S){
    const R=trTeamRatings(S.squad.map(p=>Object.assign({},p,{fit:S.mfit[p.id]!=null?S.mfit[p.id]:p.fit})), S.xi, S.form);
    const F=TR_FORMS[S.form], st=TR_STYLES[S.style], m=TR_MENT[S.ment], pr=TR_PRESS[S.press];
    let atk=F.a*st.a*m[1]*pr[1], def=F.d*st.d*m[2]*pr[2];
    const ost=S.oppStyle; atk*=(TR_BEATS[S.style]&&TR_BEATS[S.style][ost])||1;
    if(S.style==='counter' && S.opp.r>R.ovr+2) atk*=1.06;
    if(S.style==='wing'){ const w=trStyleWide(S.squad, S.xi, S.form); atk*= w>=R.ovr ? 1.04 : 0.96; }
    const red=Object.values(S.cards).filter(c=>c==='r').length; atk*=Math.pow(0.82,red); def*=Math.pow(0.85,red);
    return {R, atk, def};
  }
  function trMinuteStep(S){
    const me=trSideStr(S), oppStyle=TR_STYLES[S.oppStyle], om=TR_MENT[S.oppMent];
    const myStr=me.R.ovr*0.6+me.R.atk*0.4, oppStr=S.opp.r;
    const home=S.ev.myT===0 && S.ev.kind!=='tour' && !S.trial;
    let [la,lb]=fbLambdas(home?myStr:oppStr, home?oppStr:myStr);
    let lMe=home?la:lb, lOp=home?lb:la;
    if(S.ev.myT===0 && !home){ /* neutral */ }
    let oppAtk=oppStyle.a*om[1]*((TR_BEATS[S.oppStyle]&&TR_BEATS[S.oppStyle][S.style])||1), oppDef=oppStyle.d*om[2];
    lMe*=me.atk/oppDef; lOp*=oppAtk/me.def;
    const my=S.ev.myT, th=1-my;
    // KI reagiert: führt sie spät, wird gemauert; liegt sie hinten, geht sie nach vorn
    const diff=S.score[th]-S.score[my]; S.oppMent = S.min>70 ? (diff>0?1:diff<0?3:2) : 2;
    S.stats.poss=fbClamp(Math.round(50+(myStr-oppStr)*0.8+TR_STYLES[S.style].p-oppStyle.p*0.6),25,75);
    [[my,lMe],[th,lOp]].forEach(([side,l])=>{
      const pg=l/90;
      if(Math.random()<pg*4.2){ S.stats.sh[side]++; const xg=0.05+Math.random()*0.25; S.stats.xg[side]+=xg; if(Math.random()<0.45) S.stats.sot[side]++; }
      if(Math.random()<pg) trGoal(S, side);
    });
    // Karten & Verletzungen (eigenes Team)
    if(Math.random()<0.012){ const id=S.xi[1+Math.floor(Math.random()*10)]; if(id && S.cards[id]!=='r'){ if(S.cards[id]==='y' || Math.random()<0.06){ S.cards[id]='r'; trTicker(S, '🟥 '+Math.round(S.min)+"' Rot für "+trPName(id)+'!', 'red'); S.xi=S.xi.map(x=>x===id?null:x); const p=S.squad.find(q=>q.id===id); if(p) p.red=1; } else { S.cards[id]='y'; trTicker(S, '🟨 '+Math.round(S.min)+"' Gelb für "+trPName(id)); } } }
    if(Math.random()<0.004){ const id=S.xi[1+Math.floor(Math.random()*10)]; const p=id&&S.squad.find(q=>q.id===id); if(p && !p.inj){ p.inj=1+Math.floor(Math.random()*4); trTicker(S, '🚑 '+Math.round(S.min)+"' "+p.n+' verletzt ('+p.inj+' Spiele)', 'red'); if(S.subs>0){ S.paused=true; S.needSub=id; } } }
    // Ermüdung
    const fat=0.13+(TR_STYLES[S.style].f+TR_PRESS[S.press][3])*0.012;
    S.xi.forEach(id=>{ if(id) S.mfit[id]=Math.max(0,(S.mfit[id]!=null?S.mfit[id]:100)-fat); });
  }
  function trPName(id){ const p=trM&&trM.squad.find(q=>q.id===id); return p?p.n:'?'; }
  function trGoal(S, side){
    S.score[side]++; S.stats.sot[side]++; S.stats.sh[side]++;
    const min=Math.max(1,Math.round(S.min));
    if(side===S.ev.myT){
      const F=TR_FORMS[S.form], w=S.xi.map((id,i)=>{ if(!id) return 0; const s=F.s[i][0]; const base={ST:9,LF:6,RF:6,ZOM:5,LM:3,RM:3,ZM:2.2,ZDM:1,LV:0.8,RV:0.8,IV:0.7,TW:0}[s]||1; const p=S.squad.find(q=>q.id===id); return base*Math.pow((p?p.ovr:60)/70,3); });
      const pick=ws=>{ const t=ws.reduce((a,b)=>a+b,0); let x=Math.random()*t; for(let i=0;i<ws.length;i++){ x-=ws[i]; if(x<=0) return i; } return ws.length-1; };
      const si=pick(w), sid=S.xi[si]; S.goals[sid]=(S.goals[sid]||0)+1;
      let aid=null; if(Math.random()<0.75){ const w2=w.map((x,i)=>i===si?0:x*0.6+(S.xi[i]&&['ZM','ZOM','LM','RM','LF','RF'].includes(F.s[i][0])?2:0)); const ai=pick(w2); aid=S.xi[ai]; if(aid) S.assists[aid]=(S.assists[aid]||0)+1; }
      trTicker(S, '⚽ '+min+"' TOR! "+trPName(sid)+(aid?' (Vorlage '+trPName(aid)+')':'')+' · '+S.score[0]+':'+S.score[1], 'goal');
      try{ beep(600,0.1); setTimeout(()=>beep(900,0.16),110); }catch(e){}
    } else {
      trTicker(S, '⚽ '+min+"' Tor für "+S.opp.n+' · '+S.score[0]+':'+S.score[1], 'opp');
      try{ beep(220,0.18,'sawtooth',0.08); }catch(e){}
    }
    S.flash={t:Date.now(), mine:side===S.ev.myT};
  }
  function trTicker(S, txt, cls){ S.ev2.unshift({txt, cls:cls||''}); if(S.ev2.length>40) S.ev2.length=40; }
  function trFrame(ts){
    const S=trM; if(!S || S.done) return;
    S.raf=requestAnimationFrame(trFrame);
    if(S.paused){ return; }
    if(S.last && ts-S.last < 180/S.speed) return; S.last=ts;
    if(!S.half && S.min>=45){ S.half=true; trTicker(S, '⏸️ Halbzeit · '+S.score[0]+':'+S.score[1]); S.paused=true; S.halfPause=true; trMatchUi(); return; }
    S.min+=1; trMinuteStep(S);
    if(S.min>=90){ trEndMatch(); return; }
    trMatchUi();
  }
  function trSimRest(){
    const S=trM; if(!S || S.done) return;
    S.paused=false; S.needSub=null;
    while(S.min<90){ if(!S.half && S.min>=45){ S.half=true; } S.min+=1; trMinuteStep(S); if(S.needSub){ trAutoSub(S, S.needSub); S.needSub=null; S.paused=false; } }
    trEndMatch();
  }
  function trAutoSub(S, outId){
    const F=TR_FORMS[S.form], i=S.xi.indexOf(outId); if(i<0 || S.subs<=0) return;
    const slot=F.s[i][0], bench=S.squad.filter(p=>!S.xi.includes(p.id) && !S.subbed.includes(p.id) && !(p.inj>0) && !(p.red>0));
    let best=null, bv=-1e9; bench.forEach(p=>{ const v=trEff(p,slot); if(v>bv){ bv=v; best=p; } });
    if(best){ S.xi[i]=best.id; S.subbed.push(outId); S.subs--; S.mfit[best.id]=best.fit; trTicker(S, '🔁 '+Math.round(S.min)+"' "+best.n+' für '+trPName(outId)); }
  }
  function trEndMatch(){
    const S=trM; if(!S || S.done) return;
    const my=S.score[S.ev.myT], th=S.score[1-S.ev.myT];
    if(S.ev.ko && my===th && S.so==null){
      const R=trSideStr(S).R; S.so=Math.random()<fbClamp(0.5+(R.ovr-S.opp.r)*0.015,0.25,0.75);
      trTicker(S, '🥅 Elfmeterschießen: '+(S.so?'Ihr gewinnt!':'Verloren …'), S.so?'goal':'opp');
    }
    S.done=true; cancelAnimationFrame(S.raf);
    trFinish(S);
  }
  function trFinish(S){
    const my=S.score[S.ev.myT], th=S.score[1-S.ev.myT], res=my>th?'w':my<th?'l':(S.so===true?'w':S.so===false?'l':'d');
    // Spielernoten
    const F=TR_FORMS[S.form], played=new Set(S.xi.filter(Boolean).concat(S.subbed)), ratings={};
    played.forEach(id=>{ const p=S.squad.find(q=>q.id===id); if(!p) return;
      let r=6.1+(Math.random()-0.45)*1.2+(S.goals[id]||0)*1.05+(S.assists[id]||0)*0.6+(res==='w'?0.4:res==='l'?-0.35:0)+(p.ovr-S.opp.r)*0.02;
      const slot=(F.s[S.xi.indexOf(id)]||[p.pos])[0]; if(th===0 && ['TW','IV','LV','RV','ZDM'].includes(slot)) r+=0.5; if(S.cards[id]==='r') r-=2;
      ratings[id]=Math.round(fbClamp(r,3,10)*10)/10; });
    let motm=null, mv=0; Object.entries(ratings).forEach(([id,r])=>{ if(r>mv){ mv=r; motm=id; } });
    S.ratings=ratings; S.motm=motm; S.res=res;
    const lines=[];
    if(S.trial){ trTrialAfter(S, res, lines); }
    else if(S.nat){ trNatAfter(S, res, lines); }
    else trCareerAfter(S, res, lines);
    S.lines=lines; trView='post'; trRender(); if(res==='w') sfxWin();
  }
  function trApplyFitness(squad, S){
    const rec=22*evFitMult();
    squad.forEach(p=>{
      const played=S.xi.includes(p.id)||S.subbed.includes(p.id);
      if(played && S.mfit[p.id]!=null) p.fit=Math.min(100, Math.max(20, Math.round(S.mfit[p.id]+rec*0.5)));
      else p.fit=Math.min(100, Math.round(p.fit+rec));
      if(S.injBefore && S.injBefore.has(p.id) && p.inj>0) p.inj--;
      if(p.red>0 && !S.cards[p.id]) p.red=0;
    });
  }
  function trCareerAfter(S, res, lines){
    const ev=S.ev, my=S.score[ev.myT], th=S.score[1-ev.myT], sal=trSalary();
    tr.matches++; if(res==='w') tr.wins++; else if(res==='d') tr.draws++; else tr.losses++;
    // Spielerstatistik & Entwicklung
    Object.entries(S.ratings).forEach(([id,r])=>{ const p=tr.squad.find(q=>q.id===id); if(!p) return; p.apps++; p.rs=(p.rs||0)+r; p.g+=(S.goals[id]||0); p.a+=(S.assists[id]||0); p.form=fbClamp(Math.round((r-6.6)*2),-3,3);
      if(p.age<=24 && p.pot>p.ovr && Math.random()<0.16){ p.ovr++; p.val=trValue(p.ovr,p.age,p.pot); p.wage=trWage(p); } });
    trApplyFitness(tr.squad, S);
    // Geld
    const kindM = ev.kind==='eu'?1.6:ev.kind==='cup'?1.3:ev.kind==='tour'?1.5:ev.derby?1.4:1;
    let pay=trPay(sal*kindM + (res==='w'?sal*0.5*kindM:res==='d'?sal*0.15:0), (ev.kind==='eu'?FB_EU[ev.comp].short+'-':ev.kind==='cup'?'Pokal-':ev.kind==='tour'?'Turnier-':'')+'Gehalt ('+S.ev.h.sh+' '+S.score[0]+':'+S.score[1]+' '+S.ev.a.sh+')');
    // Vertrauen des Vorstands
    const oppR=S.opp.r, myR=trTeamRatings(tr.squad, tr.xi, tr.form).ovr, fav=myR-oppR;
    let dt = res==='w' ? (fav<-4?7:4) : res==='d' ? (fav<-3?2:-1) : (fav>4?-7:-3);
    if(ev.kind!=='lg') dt=Math.round(dt*0.6);
    tr.trust=fbClamp(tr.trust+dt,0,100);
    if(ev.kind==='lg'){
      const target=trMyRound()+1;
      for(const lk in FB_LEAGUES){ if(lk===tr.league) trPlayRound(lk, S.score); else while(tr.leagues[lk].round<Math.min(target,trRounds(lk))) trPlayRound(lk); }
      tr.monthN++; if(res==='w') tr.monthW++;
      if(tr.monthN>=4){ if(tr.monthW>=4){ lines.push('🗓️ TRAINER DES MONATS! +'+fmtMoney(trPay(sal*3,'Trainer des Monats'))+' €'); tr.rep=Math.min(100,tr.rep+2); } tr.monthN=0; tr.monthW=0; }
      if(ev.derby && res==='w') lines.push('🔥 '+ev.derby+' gewonnen! +'+fmtMoney(trPay(sal,'Derbysieg'))+' €');
    }
    if(ev.kind==='eu'){
      const E=tr.eu, st=FB_EU_STAGES[E.si];
      E.log.unshift(st.label+': '+S.ev.h.sh+' '+S.score[0]+':'+S.score[1]+' '+S.ev.a.sh);
      if(E.si<6){ E.pts+=res==='w'?3:res==='d'?1:0; E.si++;
        if(E.si===6){ if(E.pts>=10){ E.si=7; lines.push('✅ '+FB_EU[E.comp].short+': direkt im Achtelfinale!'); } else if(E.pts>=7) lines.push('➡️ '+FB_EU[E.comp].short+': Play-off!'); else { E.out=true; lines.push('❌ '+FB_EU[E.comp].short+': ausgeschieden ('+E.pts+' Pkt)'); } } }
      else if(res==='w'){ if(st.k==='F'){ E.won=true; tr.trophies[E.comp]=(tr.trophies[E.comp]||0)+1; tr.rep=Math.min(100,tr.rep+12); lines.push('🏆 '+FB_EU[E.comp].name.toUpperCase()+' GEWONNEN! +'+fmtMoney(trPay(sal*25,FB_EU[E.comp].name))+' €'); } else { E.si=st.k==='PO'?7:E.si+1; lines.push('✅ Weiter: '+FB_EU_STAGES[E.si].label); } }
      else { E.out=true; lines.push('❌ Aus im '+st.label); }
      E.opp=null;
    }
    if(ev.kind==='cup'){
      const C=tr.cup, st=FB_CUP_STAGES[C.si], cn=trMeta().cup;
      C.log.unshift(st.label+': '+S.ev.h.sh+' '+S.score[0]+':'+S.score[1]+' '+S.ev.a.sh);
      if(res==='w'){ if(st.k==='F'){ C.won=true; tr.trophies.cup++; tr.rep=Math.min(100,tr.rep+6); lines.push('🏆 '+cn.toUpperCase()+' GEWONNEN! +'+fmtMoney(trPay(sal*10,cn))+' €'); } else { C.si++; lines.push('✅ '+cn+': weiter ins '+FB_CUP_STAGES[C.si].label); } }
      else { C.out=true; lines.push('❌ '+cn+': Aus im '+st.label); }
      C.opp=null;
    }
    // Spielerverkäufe: Angebote kommen rein
    if(Math.random()<0.25 && tr.squad.length>18){ trMakeOffer(); }
    if(tr.trust<=8 && ev.kind==='lg' && trMyRound()>=6){ trFired(lines); return; }
    if(ev.kind==='lg' && trMyRound()>=trRounds(tr.league)) trEndSeason(lines);
    S.pay=pay;
  }
  function trMakeOffer(){
    const cand=tr.squad.filter(p=>!tr.xi.includes(p.id) || Math.random()<0.25); if(!cand.length) return;
    const p=cand[Math.floor(Math.random()*cand.length)], clubs=fbRegionPool('uefa').concat(FB_LEAGUES.spl.teams, FB_LEAGUES.mls.teams).filter(t=>t.id!==trMyTeam().id && Math.abs(t.r-p.ovr)<=8);
    if(!clubs.length) return; const c=clubs[Math.floor(Math.random()*clubs.length)];
    const fee=Math.round(p.val*(0.8+Math.random()*0.5)/1000)*1000;
    tr.offers.unshift({pid:p.id, club:c.n, clubId:c.id, fee, at:Date.now()}); if(tr.offers.length>6) tr.offers.length=6;
    trLog('📨 '+c.n+' bietet '+fmtMoney(fee)+' für '+p.n);
  }
  function trFired(lines){
    lines.push('🚪 ENTLASSEN! Der Vorstand hat das Vertrauen verloren.');
    trLog('🚪 Entlassen bei '+trMyTeam().n);
    tr.history.unshift({season:tr.season, team:trMyTeam().n, pos:(trSorted(tr.league).findIndex(r=>r.i===tr.team)+1), fired:true});
    tr.rep=Math.max(0, tr.rep-10); tr.stage='fired'; tr.jobOffers=trJobOffers(true);
  }
  function trJobOffers(fired){
    const lim=66+tr.rep*0.3-(fired?4:0), all=[];
    FB_LEAGUE_ORDER.forEach(lk=>FB_LEAGUES[lk].teams.forEach((t,i)=>{ if(tr.stage==='career' && lk===tr.league && i===tr.team) return; if(t.r<=lim && t.r>=lim-12) all.push({lk,i}); }));
    all.sort(()=>Math.random()-0.5); const pick=all.slice(0,5);
    if(!pick.length){ const weakest=[]; FB_LEAGUE_ORDER.forEach(lk=>FB_LEAGUES[lk].teams.forEach((t,i)=>weakest.push({lk,i,r:t.r}))); weakest.sort((a,b)=>a.r-b.r); return weakest.slice(0,4).map(x=>({lk:x.lk,i:x.i})); }
    return pick.sort((a,b)=>fbTeam(b.lk,b.i).r-fbTeam(a.lk,a.i).r);
  }
  function trEndSeason(lines){
    for(const lk in FB_LEAGUES) while(tr.leagues[lk].round<trRounds(lk)) trPlayRound(lk);
    const tbl=trSorted(tr.league), pos=tbl.findIndex(r=>r.i===tr.team)+1, sal=trSalary(), obj=tr.obj||trObjective(tr.league,tr.team);
    lines.push('🏁 Saison '+tr.season+' beendet: Platz '+pos+' · Ziel: '+obj.t+' (Platz '+obj.pos+')');
    if(pos===1){ tr.trophies.league++; tr.rep=Math.min(100,tr.rep+10); lines.push('🏆 MEISTER! +'+fmtMoney(trPay(sal*20,'Meisterschaft'))+' €'); }
    const diff=obj.pos-pos;
    if(diff>=0){ tr.trust=Math.min(100,tr.trust+15+diff*2); tr.rep=Math.min(100,tr.rep+4+Math.min(8,diff)); lines.push('✅ Saisonziel erreicht! Der Vorstand ist zufrieden.'); trPay(sal*6,'Saisonziel erreicht'); }
    else { tr.trust=Math.max(0,tr.trust-12+diff*2); lines.push('⚠️ Saisonziel verpasst ('+(-diff)+' Plätze).'); }
    if(diff>=4 || (pos===1 && tr.cup&&tr.cup.won)){ tr.trophies.coy++; lines.push('🎖️ TRAINER DES JAHRES!'); tr.rep=Math.min(100,tr.rep+6); }
    tr.history.unshift({season:tr.season, team:trMyTeam().n, pos, obj:obj.t, cup:!!(tr.cup&&tr.cup.won), eu:tr.eu?(tr.eu.won?'🏆':tr.eu.out?'aus':'-'):null});
    if(tr.history.length>15) tr.history.length=15;
    tr.prevTables={}; for(const lk in FB_LEAGUES) tr.prevTables[lk]=trSorted(lk).map(r=>r.i);
    // Spieler altern, Junge wachsen, Alte hören auf
    const retired=[];
    tr.squad.forEach(p=>{ p.age++; p.g=0; p.a=0; p.apps=0; p.rs=0;
      if(p.age<=23 && p.pot>p.ovr) p.ovr=Math.min(p.pot, p.ovr+1+Math.floor(Math.random()*3));
      else if(p.age>=31) p.ovr=Math.max(40, p.ovr-Math.floor(Math.random()*3));
      p.val=trValue(p.ovr,p.age,p.pot); p.wage=trWage(p); if(p.age>=36 && Math.random()<0.6) retired.push(p); });
    if(retired.length){ tr.squad=tr.squad.filter(p=>!retired.includes(p)); lines.push('👋 Karriereende: '+retired.map(p=>p.n).join(', ')); }
    // Nationaltrainer: Turnier im Sommer
    if(tr.nt){ tr.tour=tourNew(tr.season%2===0?'WM':'EM', tr.nt); lines.push(tr.tour.i+' Sommer: '+tr.tour.n+' mit '+FB_NATIONS.find(n=>n.sh===tr.nt).n+'!'); }
    if(tr.trust<=15){ trFired(lines); return; }
    tr.season++; tr.leagues=trNewLeagues(); tr.gone=[]; tr.offers=[]; trSetupComps(); tr.obj=trObjective(tr.league, tr.team); tr.budget+=Math.round(trBudgetFor(trMyTeam())*0.6);
    tr.youth=trYouth(); tr.jobOffers=trJobOffers(false);
    if(tr.rep>=55 && !tr.nt) lines.push('📞 Nationalverbände sind an dir interessiert – schau unter „Verein“.');
    tr.squad.forEach(p=>{ p.fit=100; p.inj=0; p.red=0; });
    trEnsureXI();
  }
  function trYouth(){ const r=fbRng(trHash('y'+tr.season+(tr.team||0)+tr.league)), nat=TR_LEAGUE_NAT[tr.league]||'GER';
    return [0,1,2].map(i=>{ const pos=TR_POS[1+Math.floor(r()*11)], p=trMakePlayer(r, pos, (trMyTeam()?trMyTeam().r:70)-12, r()<0.7?nat:TR_MIX[Math.floor(r()*TR_MIX.length)], 'y'+tr.season+'_'+i+'_'+Math.floor(r()*1e6), false);
      p.age=16+Math.floor(r()*2); p.pot=fbClamp(p.ovr+12+Math.floor(r()*20),60,94); p.val=trValue(p.ovr,p.age,p.pot); p.wage=trWage(p); return p; }); }
  function trTakeJob(lk, i){
    const t=fbTeam(lk,i);
    tr.league=lk; tr.team=i; tr.stage='career';
    if(!tr.leagues) tr.leagues=trNewLeagues();
    tr.squad=trAISquad(t).map(p=>Object.assign({},p,{id:'m'+p.id, club:null}));
    tr.budget=trBudgetFor(t); tr.trust=60; tr.obj=trObjective(lk,i); tr.offers=[]; tr.gone=[]; tr.youth=trYouth(); tr.jobOffers=[];
    // laufende Saison: neuer Verein steigt in die aktuelle Runde ein
    trSetupComps(); if(tr.leagues[lk].round>=2){ tr.cup={si:0,out:true,won:false,log:['Pokal: mit neuem Verein nicht spielberechtigt']}; if(tr.eu){ tr.eu.out=true; tr.eu.log=['Europa: Einstieg erst nächste Saison']; } }
    tr.xi=trAutoXI(tr.squad, tr.form);
    trLog('✍️ Neuer Job: '+t.n); showToast('✍️ Du bist neuer Trainer von '+t.n+'!'); sfxWin();
    trView='hub'; trTab='home'; trRender();
  }

  // ---- Probespiele (Trainerlehrgang) ----
  function trTrialStart(){
    const nm=(el('trNameIn')&&el('trNameIn').value||'').trim().slice(0,18); if(!nm){ showToast('✏️ Gib zuerst deinen Namen ein'); sfxError(); return; }
    tr.name=nm; tr.nation=(el('trNatSel')&&el('trNatSel').value)||'GER'; tr.season=tr.season||1;
    const r=fbRng(trHash('trial'+nm)), seen={};
    const squad=TR_SQUAD_POS.map((pos,i)=>{ const first=!seen[pos]; seen[pos]=1; const p=trMakePlayer(r,pos,71,TR_NAT_OF[tr.nation]||'GER','t'+i,first); return p; });
    const opps=[]; FB_LEAGUE_ORDER.forEach(lk=>FB_LEAGUES[lk].teams.forEach(t=>{ if(t.r>=69 && t.r<=75) opps.push(t); }));
    opps.sort(()=>Math.random()-0.5);
    tr.trial={squad, games:[], opp:[opps[0], opps[1]||opps[0]].sort((a,b)=>a.r-b.r).map(t=>({n:t.n, sh:t.sh, id:t.id, r:t.r, c1:t.c1, c2:t.c2}))};
    tr.stage='trial'; tr.xi=trAutoXI(squad, tr.form); trView='trial'; trRender();
  }
  const TR_TRIAL_TEAM = {n:'Lehrgangs-Elf', sh:'LGE', id:null, r:71, c1:'#2bffa0', c2:'#04101f'};
  function trTrialPlay(){
    const T=tr.trial, k=T.games.length; if(k>=2) return;
    const o=T.opp[k]; tr.trial.xi=tr.xi.slice();
    trStartMatch({kind:'trial', title:'🎓 Probespiel '+(k+1)+'/2 · Trainerlehrgang', h:TR_TRIAL_TEAM, a:o, myT:0, ko:false}, {squad:T.squad, xi:tr.xi, trial:true});
  }
  function trTrialAfter(S, res, lines){
    const T=tr.trial; T.games.push({res, my:S.score[0], th:S.score[1], opp:S.opp.n, style:S.style, form:S.form});
    T.squad.forEach(p=>{ p.fit=100; p.inj=0; p.red=0; });
    lines.push(res==='w'?'✅ Sieg! Die Prüfer sind beeindruckt.':res==='d'?'➖ Unentschieden – solide.':'❌ Niederlage – die Prüfer machen sich Notizen.');
    if(T.games.length>=2){
      const pts=T.games.reduce((a,g)=>a+(g.res==='w'?3:g.res==='d'?1:0),0), gd=T.games.reduce((a,g)=>a+g.my-g.th,0);
      tr.rep=fbClamp(20+pts*4+gd*2,10,45); T.done=true; T.pts=pts; T.gd=gd;
      lines.push('🎓 Lehrgang beendet: '+pts+' Punkte, Tordifferenz '+(gd>0?'+':'')+gd+' – Ruf '+tr.rep);
    }
  }
  function trTrialOffers(){ const lim=64+tr.rep*0.25, list=[]; FB_LEAGUE_ORDER.forEach(lk=>FB_LEAGUES[lk].teams.forEach((t,i)=>{ if(t.r<=lim) list.push({lk,i}); }));
    list.sort((a,b)=>fbTeam(b.lk,b.i).r-fbTeam(a.lk,a.i).r); const top=list.slice(0,10).sort(()=>Math.random()-0.5).slice(0,4); return top.sort((a,b)=>fbTeam(b.lk,b.i).r-fbTeam(a.lk,a.i).r); }

  // ---- Nationalmannschaft (Turnier) ----
  function trNatPlay(ev){
    const N=ev.squadNat, squad=trNationSquad(N); tr.ntXi=trAutoXI(squad, tr.form);
    trStartMatch(ev, {squad, xi:tr.ntXi, nat:true});
  }
  function trNatAfter(S, res, lines){
    const T=tr.tour, my=S.score[0], th=S.score[1], r=tourResult(T, my, th, S.so);
    lines.push(...r.lines);
    trPay(trSalary()*0.8+(res==='w'?trSalary()*0.5:0), 'Länderspiel ('+T.n+')');
    if(T.won){ tr.trophies.tour++; tr.rep=Math.min(100,tr.rep+15); lines.push('🌍 Unglaublich! +'+fmtMoney(trPay(2500000,T.n+'-Titel'))+' €'); }
  }

  // ---- Transfermarkt ----
  function trMarket(){
    const me=trMyTeam(), out=[], gone=new Set(tr.gone);
    FB_LEAGUE_ORDER.forEach(lk=>FB_LEAGUES[lk].teams.forEach(t=>{ if(t.id===me.id) return; trAISquad(t).forEach(p=>{ if(!gone.has(p.id)) out.push(p); }); }));
    return out;
  }
  function trPrice(p){ return Math.round(p.val*(evActive('deadline')?0.75:1)/1000)*1000; }
  function trTeamById(id){ for(const lk in FB_LEAGUES){ const t=FB_LEAGUES[lk].teams.find(x=>x.id===id); if(t) return t; } return null; }
  function trBuyChance(p, factor){
    const club=trTeamById(p.club), squad=club?trAISquad(club):[], star=squad.length && p.ovr>=Math.max(...squad.map(x=>x.ovr))-1;
    let c=fbClamp(0.15+(factor-0.85)*1.6-(star?0.25:0)+(evActive('deadline')?0.15:0)+tr.rep*0.003, 0.03, 0.97);
    if(club && trMyTeam().r < club.r-8) c*=0.55; // Spieler wechselt ungern zu viel schwächeren Vereinen
    return c;
  }
  function trBuy(p, factor){
    if(!trWindow()){ showToast('🔒 Transfers nur in Sommer- oder Winterpause'); sfxError(); return; }
    if(tr.squad.length>=30){ showToast('⚠️ Kader voll (30) – erst jemanden abgeben'); sfxError(); return; }
    const fee=Math.round(trPrice(p)*factor/1000)*1000;
    if(fee>tr.budget){ showToast('❌ Zu wenig Transferbudget ('+fmtMoney(tr.budget)+')'); sfxError(); return; }
    const club=trTeamById(p.club), chance=trBuyChance(p, factor);
    if(Math.random()<chance){
      tr.budget-=fee; tr.gone.push(p.id); const np=Object.assign({}, p, {id:'m'+p.id+'_'+Date.now().toString(36), club:null, fit:100, form:0, g:0, a:0, apps:0, rs:0});
      tr.squad.push(np); trLog('✍️ '+np.n+' ('+np.ovr+') für '+fmtMoney(fee)+' von '+(club?club.n:'?')+' geholt'); showToast('✍️ '+np.n+' unterschreibt! −'+fmtMoney(fee)); sfxWin();
    } else { showToast('❌ '+(club?club.n:'Der Verein')+' lehnt ab'+(factor<1.1?' – biete mehr':'')); sfxError(); }
    trRender();
  }
  function trSell(pid, fee, club){
    const p=tr.squad.find(x=>x.id===pid); if(!p) return;
    if(tr.squad.length<=16){ showToast('⚠️ Mindestens 16 Spieler im Kader'); sfxError(); return; }
    tr.squad=tr.squad.filter(x=>x.id!==pid); tr.xi=tr.xi.map(id=>id===pid?null:id); trEnsureXI();
    tr.budget+=fee; tr.offers=tr.offers.filter(o=>o.pid!==pid); trLog('💰 '+p.n+' für '+fmtMoney(fee)+' an '+club+' verkauft'); showToast('💰 '+p.n+' verkauft: +'+fmtMoney(fee)); sfxCoin(); trSquadSel=null; trRender();
  }
  function trSellOffers(p){ const clubs=fbRegionPool('uefa').concat(FB_LEAGUES.spl.teams).filter(t=>t.id!==trMyTeam().id && Math.abs(t.r-p.ovr)<=10).sort(()=>Math.random()-0.5).slice(0,3);
    return clubs.map(c=>({club:c.n, fee:Math.round(p.val*(0.7+Math.random()*0.4)*(trWindow()?1:0.85)/1000)*1000})); }
