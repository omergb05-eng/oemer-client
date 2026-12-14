  // ===== Event-Tabelle (vom Admin festgelegt): was jedes Event bringt =====
  // Reihenfolge: Money, Aktien, Casino, Fitness, Vinted, Influencer, Musiker, Clash of Döner
  const EV_CATS=['money','stk','casino','fit','vinted','inf','mus','cod'];
  const EV_CAT_N={money:'Money', stk:'Aktien', casino:'Casino', fit:'Fitness', vinted:'Vinted', inf:'Influencer', mus:'Musiker', cod:'Clash'};
  const EV_TABLE={prime:[1.5,1,2,2.5,3,2,1.5,2], vertiy:[1,1,1.5,2,3,2,1.5,2], tjr:[1,2,1.5,2.5,3,2,1.5,2], xmas:[2,1,1.5,1,2.5,1.5,2,1], halloween:[2,1.5,1,1,2.5,1.5,2,1],
    chipi:[1,1.5,1,1,2.5,1.5,2,1], gatito:[1,1.5,1,1,3,2,1.5,2], oiia:[1,1,1,2,2.5,2,1.5,2], concert:[2,1,1.5,2,3,2,1.5,2], badenough:[2,1,1.5,2,3,2,1.5,2],
    crab:[1,2,1.5,1,2.5,2,1.5,2], brazil:[2,1,1.5,2,3,1.5,2,1], espresso:[2,1,1.5,1,2.5,1.5,2,1], russia:[1,2,2,2,3,1.5,2,1]};
  const GX_FACTOR=1.5;
  const EV_FLAV={prime:'mit Musik & Lichtshow', vertiy:'die gelbe Kugel fällt vom Himmel', tjr:'Autos & Geld fliegen über den Bildschirm', xmas:'Schnee, Lichterketten & Schlitten', halloween:'Fledermäuse, Geister & Kürbisse',
    chipi:'die Chipi-Chapa-Katze wippt mit', gatito:'bei jedem „Miau miau" tanzt die Katze', oiia:'die Katze dreht sich ohne Pause', concert:'Madison Beer live: Make You Mine, yes baby oder Bad Enough', badenough:'rotes Neon, Glitch & fallende Herzen',
    crab:'Krabben-Rave mit Lasern', brazil:'Passo Bem Solto mit Lichtshow', espresso:'Sabrina Carpenter – pinkes Neon, Kaffeebohnen & dampfende Tasse', russia:'Schnee, tanzende Matrjoschkas & roter Stern'};
  const evFmtX=v=>String(v).replace('.',',')+'X';
  function evXDesc(x){ return EV_CATS.filter(c=>x[c]>1).map(c=>evFmtX(x[c])+' '+EV_CAT_N[c]).join(' · ')||'Nur Musik & Show'; }
  EV_ALL.forEach(e=>{ const t=EV_TABLE[e.key]; if(!t) return; e.x={}; EV_CATS.forEach((c,i)=>e.x[c]=t[i]);
    const flav=EV_FLAV[e.key]||'';
    e.mult=e.x.money; e.stk=e.x.stk>1?e.x.stk:0; e.desc=evXDesc(e.x)+(e.all?' · No Rebirth':'')+(flav?' – '+flav:''); });
  try{ GX_EV.mult=0; GX_EV.stk=0; GX_EV.add=false; GX_EV.desc='Mutation für alle: Lila Edition, pinkes Money & pinke Namen – ALLE Boosts ×1,5 (z. B. 2X Money → 3X), ohne Event 1,5X Money. Sterne fangen!'; }catch(e){}
  // Multiplikator einer Kategorie: stärkstes laufendes Event, Galaxy-Mutation multipliziert alles mit 1,5
  function evX(cat){ let m=1, gx=false;
    evListAll().forEach(c=>{ const e=c.ev; if(!e) return; if(e.key==='galaxy'){ gx=true; return; } let v=1;
      if(e.x) v=e.x[cat]||1;
      else if(cat==='money') v=e.mult||((e.key==='money'||e.all)?2:1);
      else if(cat==='stk') v=e.stk||((e.key==='stocks'||e.all)?2:1);
      else if(cat==='fit') v=e.fit||1;
      if(v>m) m=v; });
    let rr = gx ? Math.round(m*GX_FACTOR*100)/100 : m; if(cat==='money') rr=econBoostDamp(rr); return rr; }
  function evMoneyMult(){ return evX('money'); }
  function evStockMult(){ const v=evX('stk'); return v>1?v:2; }
  function evFitMult(){ return evX('fit'); }
  function evActive(key){ if(key==='stocks') return evX('stk')>1; if(key==='money') return evX('money')>1;
    return evListAll().some(c=>c.ev.key===key || (key==='norebirth' && !!c.ev.all)); }
  function casBoost(p, bet){ const m=evX('casino'); return (m>1 && p>bet) ? Math.round(bet+(p-bet)*m) : p; }
  function evBoostChips(){ return EV_CATS.map(c=>({c, v:evX(c)})).filter(o=>o.v>1); }