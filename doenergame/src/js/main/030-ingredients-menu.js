  // ================= Ingredients / Menu =================
  const ING = {
    meat:{icon:'🥩',label:'Fleisch'}, bread:{icon:'🫓',label:'Fladenbrot'}, salad:{icon:'🥬',label:'Salat'},
    onion:{icon:'🧅',label:'Zwiebeln'}, tomato:{icon:'🍅',label:'Tomate'}, cheese:{icon:'🧀',label:'Käse'},
    fries:{icon:'🍟',label:'Pommes'}, falafel:{icon:'🧆',label:'Falafel'}, rice:{icon:'🍚',label:'Reis'},
    dough:{icon:'🫔',label:'Teigfladen'}, lemon:{icon:'🍋',label:'Zitrone'},
    sauce_garlic:{icon:'🥣',label:'Knoblauchsauce'}, sauce_scharf:{icon:'🌶️',label:'Scharfe Sauce'}, sauce_kraeuter:{icon:'🌿',label:'Kräutersauce'},
    drink_ayran:{icon:'🥛',label:'Ayran'}, drink_cola:{icon:'🥤',label:'Cola'}, drink_water:{icon:'💧',label:'Wasser'}
  };
  const ALL_KEYS = Object.keys(ING);
  const DRINKS = ['drink_ayran','drink_cola','drink_water'];
  const MEAT_VARIANTS = [{icon:'🥩',label:'Rindfleisch'},{icon:'🍗',label:'Hähnchenfleisch'},{icon:'🍢',label:'Lammspieß'}];
  const MENU = [
    {name:'Döner Kebab', icon:'🥙', price:6, base:['meat','bread','salad','onion','tomato','sauce_garlic']},
    {name:'Pommes Box', icon:'🍟', price:3, base:['fries','sauce_garlic']},
    {name:'Dürüm Döner', icon:'🌯', price:7, base:['meat','bread','salad','sauce_scharf']},
    {name:'Falafel-Teller', icon:'🧆', price:6, base:['falafel','rice','salad','sauce_kraeuter']},
    {name:'Lahmacun', icon:'🫔', price:5, base:['dough','meat','salad','lemon']},
    {name:'Käse-Döner', icon:'🧀', price:8, base:['meat','bread','cheese','salad','sauce_garlic']}
  ];
  const CUSTOMERS = [
    {icon:'👨',name:'Herr Meier'},{icon:'👩',name:'Frau Klein'},{icon:'🧔',name:'Bora'},{icon:'👵',name:'Oma Erna'},
    {icon:'👴',name:'Opa Hans'},{icon:'🧑‍🦱',name:'Ayşe'},{icon:'👱',name:'Finn'},{icon:'🧕',name:'Zeynep'},
    {icon:'👷',name:'Bauarbeiter Tom'},{icon:'🧑‍🎓',name:'Studentin Lea'}
  ];
  // Rebirth: du verlierst NUR dein Geld. Alles andere (Upgrades, Autos, Aktien, Firmen, Fortschritt) bleibt.
  // Dafür gibt es dauerhaft mehr Geld pro Verkauf und neue Apps.
  const REBIRTH_LEVELS = [
    {level:1, requirement:200,   multiplier:1.25, bonus:'+25% Geld pro Verkauf, Messer dauerhaft -1 Schnitt', unlocks:[]},
    {level:2, requirement:600,   multiplier:1.5,  bonus:'+50% Geld pro Verkauf, mehr Kundengeduld', unlocks:['trading']},
    {level:3, requirement:2000,  multiplier:1.75, bonus:'+75% Geld pro Verkauf, mehr Trinkgeld', unlocks:['import','vinted']},
    {level:4, requirement:6000,  multiplier:2.0,  bonus:'+100% Geld pro Verkauf, Titel "Dönermeister"', unlocks:['mobile','weg']},
    {level:5, requirement:18000, multiplier:2.5,  bonus:'+150% Geld pro Verkauf, Zugang zur Unterwelt', unlocks:['darkweb']}
  ];
  const APP_UNLOCKS = {trading:2, import:3, vinted:3, mobile:4, weg:4, darkweb:5};
  const APP_NAMES = {trading:'📈 Trading', import:'📦 ImportHub', vinted:'🛍️ Vinted', mobile:'🚘 Ömobile', weg:'🧭 Dein Weg', darkweb:'🧅 Darkweb'};
  // Admin kann Apps live für alle deaktivieren (live/state.appsOff). Admin selbst & Mod-Version dürfen trotzdem rein.
  const ADM_APPS=[['doener','🥙','Dönerladen'],['paypal','🅿️','PayPal'],['trading','📈','Trading'],['import','📦','ImportHub'],['vinted','🛍️','Vinted'],['mobile','🚘','Ömobile'],['weg','🧭','Dein Weg'],['darkweb','🧅','Darkweb'],['garage','🏁','Meine Garage']];
  function appsOffList(){ try{ const l=ON&&ON.live&&ON.live.appsOff; return Array.isArray(l)?l.filter(k=>ADM_APPS.some(a=>a[0]===k)):[]; }catch(e){ return []; } }
  function appOff(id){ return appsOffList().includes(id); }
  function appOffBypass(){ try{ return MODDED || !!(ON && ON.admin); }catch(e){ return false; } }
  function appOffName(id){ const a=ADM_APPS.find(x=>x[0]===id); return a?a[1]+' '+a[2]:id; }
  // ---- Server-Uhr (gegen Uhr-Verstellen) & Auto-Update über version.txt ----
  const BUILD_ID='20261210-192159';
  let SRV_OFF=0;
  function gNow(){ return Date.now()+SRV_OFF; }
  async function verCheck(boot){
    if(!/^https?:$/.test(location.protocol)) return;
    try{
      const r=await fetch('version.txt?t='+Date.now(), {cache:'no-store'});
      const d=r.headers.get('date'); if(d){ const t=Date.parse(d); if(t>0){ const off=t-Date.now(); if(Math.abs(off)>90000) SRV_OFF=off; else SRV_OFF=0; } }
      if(!r.ok) return; const v=(await r.text()).trim(); if(!/^[0-9-]{8,20}$/.test(v)) return; VER_LATEST=v; if(v===BUILD_ID) return;
      let tried=''; try{ tried=sessionStorage.getItem('dpUpd')||''; }catch(e){}
      if(tried===v) return;
      const go=()=>{ try{ sessionStorage.setItem('dpUpd', v); }catch(e){} try{ saveCurrentAccount(); }catch(e){} try{ clSave(true); }catch(e){} setTimeout(()=>location.replace(location.pathname+'?v='+v), 350); };
      if(boot) go(); else verBanner(go);
    }catch(e){}
  }
  function verBanner(go){ if(document.getElementById('verBan')) return; const b=document.createElement('button'); b.id='verBan'; b.textContent='🔄 Neue Version da – tippen zum Laden';
    b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 14px);z-index:99999;border:0;border-radius:999px;padding:12px 18px;font:800 14px system-ui,sans-serif;color:#1a1200;background:linear-gradient(135deg,#ffd60a,#ff9f0a);box-shadow:0 10px 30px #0008';
    b.onclick=go; document.body.appendChild(b); }
  setTimeout(()=>verCheck(true), 400); setInterval(()=>verCheck(false), 180000);
  document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) verCheck(false); });
  // Online-Funktionen nur auf der offiziellen Seite (eine heruntergeladene, veränderte Datei kommt nicht in Rangliste/Senden/Grundbuch)
  const ONLINE_HOSTS=['donergame.nekoweb.org'];
  function hostOk(){ try{ return ONLINE_HOSTS.includes(location.hostname); }catch(e){ return false; } }
  function isAppUnlocked(id){ return MODDED || evActive('norebirth') || (APP_UNLOCKS[id]||0) <= rebirthLevel || (typeof DG!=='undefined'&&DG.gateOpen?DG.gateOpen(id):false); }

  // ------- Echtzeit-Events: alle 30 echten Minuten (xx:00 und xx:30) -------
  const EV_INTERVAL = 30*60*1000;
  const EVENTS = [
    {key:'brazil',    icon:'🇧🇷', name:'Brazil Event',    dur:120, all:true, song:'brazilAudio', fx:'brazil', desc:'Passo Bem Solto mit Lichtshow – alle 3 Boosts auf einmal'},
    {key:'stocks',    icon:'🚀', name:'Trading 2X',      dur:120, desc:'Aktien-Boost: Kurse springen doppelt so stark'},
    {key:'concert',   icon:'🎤', name:'Madison Beer Concert', dur:120, all:true, song:'concertAudio', fx:'concert', desc:'Alle 3 Boosts auf einmal: 2X Money, Aktien-Boost und No Rebirth – mit Musik'},
    {key:'crab',      icon:'🦀', name:'Crab Rave',       dur:120, all:true, song:'crabAudio', fx:'crab', desc:'Krabben-Rave mit Lasern – alle 3 Boosts auf einmal'}
  ];
  // Extra-Event, das nur der Admin starten kann (gehört nicht zur normalen 30-Min-Rotation)
  // Extra-Events, die nur der Admin starten kann (gehören nicht zur normalen 30-Min-Rotation)
  const EV_ADMIN_ONLY = [];
  const EV_ALL = EVENTS.concat(EV_ADMIN_ONLY);
  const CONCERT_SONGS=[{id:'concertAudio',n:'Make You Mine'},{id:'yesBabyAudio',n:'yes baby'},{id:'badEnoughAudio',n:'Bad Enough'}];
  function concertPick(start){ return CONCERT_SONGS[0]; }
  function concertPickOld(start){ let h=Math.floor((start||0)/60000)>>>0; h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0; h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0; h=(h^(h>>>16))>>>0; return CONCERT_SONGS[h%3]; }
  function concertCur(){ try{ const c=evListAll().find(x=>x.ev.key==='concert'); return c?concertPick(c.start):null; }catch(e){ return null; } }
  (()=>{ const ce=EVENTS.find(e=>e.key==='concert'); if(ce){ delete ce.song; Object.defineProperty(ce,'song',{get(){ const x=concertCur(); return x?x.id:'concertAudio'; }, enumerable:true, configurable:true}); ce.desc='Madison Beer live – Make You Mine. Alle 3 Boosts auf einmal'; } })();
  let evForced=null, evAdmin=[], evLastSig=null, evLastList=[], evInterval=null;
  // Musik-Events (Madison Beer, Brazil, Crab Rave) immer zur vollen Stunde, alle anderen zur halben Stunde
  const EV_MUSIC = EVENTS.filter(e=>e.song), EV_OTHER = EVENTS.filter(e=>!e.song);
  function evRot(){ try{ const r=ON && ON.live && ON.live.rot; if(r && Array.isArray(r.keys)) return {keys:r.keys.filter(k=>EV_ALL.some(e=>e.key===k)), every:r.every===60?60:30}; }catch(e){} return null; }
  function evIntv(){ const r=evRot(); return r ? r.every*60000 : EV_INTERVAL; }