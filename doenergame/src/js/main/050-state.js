  // ================= STATE =================
  // MODDED = Testversion: viel Geld, alle Apps offen, Darkweb gratis, eigene Spielstände.
  const MODDED = false;

  // ------- Kompakte Geldbeträge: 1,5k · 2M · 3,4B · 1T · 2Qa … (Anzeige + Eingabe) -------
  const MONEY_UNITS=['','k','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
  function fmtMoney(n){
    n=Number(n); if(!isFinite(n)) return '0';
    const neg=n<0; let a=Math.abs(n);
    if(a<1000) return (neg?'-':'')+a.toFixed(2).replace('.',',');
    let i=0; while(a>=1000 && i<MONEY_UNITS.length-1){ a/=1000; i++; }
    let s=(a>=100?a.toFixed(1):a.toFixed(2));
    if(parseFloat(s)>=1000 && i<MONEY_UNITS.length-1){ a=parseFloat(s)/1000; i++; s=a.toFixed(2); }
    s=s.replace(/\.?0+$/,'');
    return (neg?'-':'')+s.replace('.',',')+MONEY_UNITS[i];
  }
  // Liest Eingaben wie "1M", "2,5k", "1.000.000", "750", "3qa"
  function parseAmt(v){
    if(typeof v==='number') return v;
    let str=String(v==null?'':v).trim().toLowerCase().replace(/[\s€]/g,'');
    if(!str) return NaN;
    const m=str.match(/^([+-]?\d[\d.,]*)(k|m|b|t|qa|qi|sx|sp|oc|no|dc)?$/);
    if(!m) return NaN;
    let num=m[1];
    const dots=(num.match(/\./g)||[]).length, commas=(num.match(/,/g)||[]).length;
    if(dots && commas){ num = num.lastIndexOf(',')>num.lastIndexOf('.') ? num.replace(/\./g,'').replace(',','.') : num.replace(/,/g,''); }
    else if(commas>1) num=num.replace(/,/g,'');
    else if(commas===1) num=num.replace(',','.');
    else if(dots>1 || (!m[2] && /^[+-]?\d{1,3}\.\d{3}$/.test(num))) num=num.replace(/\./g,'');
    let val=parseFloat(num); if(!isFinite(val)) return NaN;
    if(m[2]) val*=Math.pow(1000, MONEY_UNITS.map(u=>u.toLowerCase()).indexOf(m[2]));
    return val;
  }
  // Alle Euro-Beträge ab 1.000 im Text automatisch kürzen
  const MONEY_TXT_RE=/([1-9]\d{0,2}(?:\.\d{3})+(?:,\d+)?|\d{4,}(?:[.,]\d{1,2})?)(\s?)€/g;
  function compactMoneyText(t){
    if(!t || t.indexOf('€')<0) return t;
    return t.replace(MONEY_TXT_RE, (all, num, sp)=>{
      let v;
      if(num.indexOf(',')>=0) v=parseFloat(num.replace(/\./g,'').replace(',','.'));
      else if(/^\d+\.\d{1,2}$/.test(num)) v=parseFloat(num);
      else v=parseFloat(num.replace(/\./g,''));
      return (isFinite(v) && v>=1000) ? fmtMoney(v)+sp+'€' : all;
    });
  }
  (function(){
    const SKIP={SCRIPT:1, STYLE:1, TEXTAREA:1, INPUT:1, AUDIO:1};
    const fixNode=n=>{ const t=n.data; if(t.indexOf('€')<0) return; const c=compactMoneyText(t); if(c!==t) n.data=c; };
    const walk=root=>{
      if(root.nodeType===3){ fixNode(root); return; }
      if(root.nodeType!==1 || SKIP[root.nodeName]) return;
      const w=document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode:n=>n.parentNode&&SKIP[n.parentNode.nodeName]?2:1});
      let n; while((n=w.nextNode())) fixNode(n);
    };
    const obs=new MutationObserver(list=>{
      for(const r of list){
        if(r.type==='characterData') fixNode(r.target);
        else r.addedNodes.forEach(walk);
      }
    });
    const start=()=>{ walk(document.body); obs.observe(document.body, {subtree:true, childList:true, characterData:true}); };
    if(document.body) start(); else document.addEventListener('DOMContentLoaded', start);
    // Auch Beträge, die auf Canvas gezeichnet werden (Charts)
    const ft=CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText=function(txt, ...rest){ return ft.call(this, typeof txt==='string'?compactMoneyText(txt):txt, ...rest); };
  })();
  const SAVE_NS = MODDED ? 'doenerchaosMOD_' : 'doenerchaos_';
  let money=0, lives=3, ordersDone=0, phase='idle';
  let currentOrder=null, progressIndex=0, cutProgress=0;
  let timeLeft=0, maxTime=9000, timerInterval=null;
  let rebirthLevel=0;
  let upgrades={knife:0,patience:0,tip:0};
  let cleanliness=100;
  let employees={cleaner:false,cashier:false,grillmaster:false};
  let selectedAgent=AGENTS[0], market=[], warehouse=[], vinted=[], trend=null, activePromo=null;
  let transactions=[]; // {desc, amount, t}
  // Geld-Prüfung (nur im Admin-Panel sichtbar): Geldänderungen OHNE PayPal-Buchung, mit der App, in der sie passiert sind
  let txAudit=[], txAuLast=null, txAuLogged=0;
  setInterval(()=>{ try{
    if(!currentAccountId){ txAuLast=null; return; }
    if(txAuLast==null){ txAuLast=money; txAuLogged=0; return; }
    const d=Math.round((money-txAuLast-txAuLogged)*100)/100; txAuLast=money; txAuLogged=0;
    if(Math.abs(d)<1) return;
    const app=currentApp||'?', top=txAudit[0], now=Date.now();
    if(top && top.app===app && now-top.t<60000 && Math.sign(top.a)===Math.sign(d)){ top.a=Math.round((top.a+d)*100)/100; top.n=(top.n||1)+1; top.t=now; }
    else { txAudit.unshift({a:d, app, t:now, n:1}); if(txAudit.length>120) txAudit.length=120; }
  }catch(e){} }, 3000);
  let cashbackPoints=0;
  let pendingSpend=null, pendingCancel=null;
  const PAYPAL_CONFIRM_THRESHOLD=120;
  let assets=[], holdings={}, tradeInterval=null, currentAssetKey=null, chartTimeframe=60;
  let ownedBusinesses=[], currentBusinessId=null;
  let selectedMachine = SLOT_MACHINES[0];
  let tickets = 0;
  let darkwebUnlocked=false, dwOrders=[], dwInventory=[], dwListings=[], dwInbox=[], dwTestGranted=false;
  let bj = null; // {bet, playerHand, dealerHand, phase}

  const el=id=>document.getElementById(id);
  const moneyCount=el('moneyCount'), lifeCount=el('lifeCount'), orderCount=el('orderCount');
  const timerBar=el('timerBar'), dishTitle=el('dishTitle'), priceTag=el('priceTag');
  const plate=el('plate'), tray=el('tray'), feedback=el('feedback'), modRow=el('modRow');
  const acceptBtn=el('acceptBtn'), sellBtn=el('sellBtn'), nextBtn=el('nextBtn');
  const customerAvatar=el('customerAvatar'), customerName=el('customerName'), dishPlate=el('dishPlate');

  function showFeedback(text, ok){
    feedback.textContent=text; feedback.style.color= ok?'#8be08a':'#ff6a5a';
    feedback.classList.remove('show'); void feedback.offsetWidth; feedback.classList.add('show');
  }
  function showToast(text){
    const t=el('globalToast'); t.textContent=text;
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  }

  // ------- PayPal: Zahlungen, Bestätigung, Cashback, Transaktionsverlauf -------
  function logTx(amount, desc){
    transactions.unshift({desc, amount:Math.round(amount*100)/100, t:Date.now()});
    if(transactions.length>200) transactions.length=200;
    txAuLogged+=Math.round(amount*100)/100;
  }
  function spend(amount, desc, onSuccess, onCancel, opts){
    const noBonus=!!(opts&&opts.noBonus);
    function doSpend(){
      money=Math.round((money-amount)*100)/100;
      logTx(-amount, desc);
      if(!noBonus) cashbackPoints += Math.floor(amount*10);
      let jackpot=false;
      if(!noBonus && Math.random()<0.03){
        money=Math.round((money+amount)*100)/100;
        logTx(amount, '🎉 Rabattaktion: Geld zurück ('+desc+')');
        jackpot=true;
        showFeedback('🎉 Rabattaktion! Geld zurück!', true);
      }
      updateHud();
      onSuccess(jackpot);
    }
    if(amount>PAYPAL_CONFIRM_THRESHOLD){
      pendingSpend=doSpend; pendingCancel=onCancel||null;
      el('paypalConfirmAmount').textContent=amount.toFixed(2)+'€';
      el('paypalConfirmDesc').textContent=desc;
      el('paypalConfirmScreen').classList.remove('hidden');
    } else doSpend();
  }
  el('paypalConfirmYesBtn').addEventListener('click', ()=>{
    el('paypalConfirmScreen').classList.add('hidden');
    const fn=pendingSpend; pendingSpend=null; pendingCancel=null;
    if(fn) fn();
  });
  el('paypalConfirmNoBtn').addEventListener('click', ()=>{
    el('paypalConfirmScreen').classList.add('hidden');
    const cancelFn=pendingCancel; pendingSpend=null; pendingCancel=null;
    if(cancelFn) cancelFn();
  });
  function updateHud(){
    moneyCount.textContent=fmtMoney(money); lifeCount.textContent=lives; orderCount.textContent=ordersDone;
    try{ const sc=el('shardCount'); if(sc){ const t=fmtShards(gxState.sh||0); if(sc.textContent!==t) sc.textContent=t; const ic=el('shIcoH'); if(ic && !ic.firstChild) ic.innerHTML=shardIco(16); const g=el('ssGlyph'); if(g && !g.firstChild) g.innerHTML=shardIco(40); } }catch(e){}
  }
  function permKnifeBonus(){ return rebirthLevel>=1?1:0; }
  function permPatienceBonus(){ return rebirthLevel>=2?2000:0; }
  function permTipBonus(){ return rebirthLevel>=3?1:0; }
  function rebirthMultiplier(){ return rebirthLevel>0 ? REBIRTH_LEVELS[rebirthLevel-1].multiplier : 1; }
  function meatCutNeeded(){ return Math.max(1, 3-upgrades.knife-permKnifeBonus()-(employees.grillmaster?1:0)); }
  function unlockedMenu(){ return MENU.slice(0, Math.min(MENU.length, 2+Math.floor(ordersDone/2))); }
  function meatIcon(){ return currentOrder.meatVariant ? currentOrder.meatVariant.icon : ING.meat.icon; }
  function meatLabel(){ return currentOrder.meatVariant ? currentOrder.meatVariant.label : ING.meat.label; }
  function iconFor(key){ return key==='meat' ? meatIcon() : ING[key].icon; }
  function labelFor(key){ return key==='meat' ? meatLabel() : ING[key].label; }
  function randItem(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

  function pickOrder(){
    const pool=unlockedMenu(); const dish=pool[Math.floor(Math.random()*pool.length)];
    let ings=[...dish.base]; let price=dish.price; let mods=[]; let meatVariant=null;
    if(ings.includes('meat')) meatVariant = randItem(MEAT_VARIANTS);
    if(ings.includes('onion') && Math.random()<0.3){ ings=ings.filter(i=>i!=='onion'); mods.push({icon:'🚫🧅',label:'ohne Zwiebeln'}); }
    if(ings.includes('sauce_garlic') && Math.random()<0.35){ ings=ings.map(i=>i==='sauce_garlic'?'sauce_scharf':i); mods.push({icon:'🌶️',label:'scharf'}); }
    if(Math.random()<0.45){ const dk=randItem(DRINKS); ings=[...ings,dk]; price+=1.5; mods.push({icon:ING[dk].icon,label:ING[dk].label}); }
    return {dish, ings, price:Math.round(price*10)/10, mods, customer:randItem(CUSTOMERS), meatVariant};
  }

  function highlightNext(){
    tray.querySelectorAll('.ingredient').forEach(b=>b.classList.remove('next'));
    const needed=currentOrder.ings[progressIndex];
    if(needed===undefined) return;
    const btn=tray.querySelector('.ingredient[data-key="'+needed+'"]');
    if(btn) btn.classList.add('next');
  }
  function buildTray(){
    let poolKeys=new Set(currentOrder.ings);
    while(poolKeys.size<8) poolKeys.add(ALL_KEYS[Math.floor(Math.random()*ALL_KEYS.length)]);
    const keys=[...poolKeys].sort(()=>Math.random()-0.5);
    tray.innerHTML='';
    keys.forEach(key=>{
      const b=document.createElement('button'); b.className='ingredient'; b.dataset.key=key;
      b.innerHTML='<div class="ico">'+iconFor(key)+'</div><div class="label">'+labelFor(key)+'</div>';
      b.addEventListener('click',()=>onIngredientTap(key));
      tray.appendChild(b);
    });
    highlightNext(); refreshMeatBadge();
  }
  function buildPlate(){
    plate.innerHTML='';
    currentOrder.ings.forEach((key,i)=>{
      const s=document.createElement('div'); s.className='slot'+(i<progressIndex?' filled':'');
      s.textContent = i<progressIndex ? iconFor(key) : '';
      plate.appendChild(s);
    });
  }
  function refreshMeatBadge(){
    const btn=tray.querySelector('.ingredient[data-key="meat"]'); if(!btn) return;
    const needed=currentOrder.ings[progressIndex];
    const old=btn.querySelector('.cutBadge'); if(old) old.remove();
    if(needed==='meat'){ const b=document.createElement('div'); b.className='cutBadge'; b.textContent=cutProgress+'/'+meatCutNeeded(); btn.appendChild(b); }
  }

  function arriveCustomer(){
    currentOrder=pickOrder(); progressIndex=0; cutProgress=0; phase='preview';
    customerAvatar.textContent=currentOrder.customer.icon; customerName.textContent=currentOrder.customer.name;
    dishPlate.textContent=currentOrder.dish.icon;
    dishTitle.textContent=currentOrder.dish.name+(currentOrder.meatVariant?' ('+currentOrder.meatVariant.label+')':'');
    priceTag.textContent=currentOrder.price.toFixed(2)+' €';
    modRow.innerHTML='';
    currentOrder.mods.forEach(m=>{ const c=document.createElement('span'); c.className='modChip'; c.textContent=m.icon+' '+m.label; modRow.appendChild(c); });
    buildPlate(); tray.innerHTML='';
    sellBtn.style.display='none'; nextBtn.style.display='none'; acceptBtn.style.display='block';
    timerBar.style.width='100%'; timerBar.style.background='var(--mustard)';
  }
  function acceptOrder(){
    acceptBtn.style.display='none'; phase='prepping'; buildTray();
    maxTime=Math.max(4500, 10000-ordersDone*180)+upgrades.patience+permPatienceBonus();
    timeLeft=maxTime; startTimer();
  }
  acceptBtn.addEventListener('click', acceptOrder);

  function startTimer(){
    clearInterval(timerInterval);
    timerInterval=setInterval(()=>{
      timeLeft-=100;
      const pct=Math.max(0,(timeLeft/maxTime)*100);
      timerBar.style.width=pct+'%'; timerBar.style.background = pct<25?'#c23b1f':'#F4A93B';
      if(timeLeft<=0){ clearInterval(timerInterval); timerInterval=null; loseLife('Kunde ist genervt gegangen!'); }
    },100);
  }
  function pauseGameTimer(){ if(timerInterval){ clearInterval(timerInterval); timerInterval=null; } }
  function resumeGameTimer(){ if(phase==='prepping' && !timerInterval) startTimer(); }

  function onIngredientTap(key){
    if(phase!=='prepping') return;
    const needed=currentOrder.ings[progressIndex];
    if(key!==needed){ showFeedback('Falsche Zutat!', false); sfxError(); return; }
    if(key==='meat'){
      cutProgress++;
      if(cutProgress<meatCutNeeded()){ sfxTap(); refreshMeatBadge(); return; }
    }
    sfxTap();
    progressIndex++; cutProgress=0;
    buildPlate(); highlightNext(); refreshMeatBadge();
    if(progressIndex>=currentOrder.ings.length){ clearInterval(timerInterval); timerInterval=null; phase='readyToSell'; sellBtn.style.display='block'; }
  }

  sellBtn.addEventListener('click', ()=>{
    if(phase!=='readyToSell') return;
    const tipFactor=Math.max(0, timeLeft/maxTime);
    const tip=Math.round((1+upgrades.tip+permTipBonus())*tipFactor*10)/10;
    let earned=Math.round((currentOrder.price+tip)*10)/10;
    earned=Math.round(earned*rebirthMultiplier()*10)/10;
    let dirty=false;
    if(cleanliness<30){ earned=Math.round(earned*0.8*10)/10; dirty=true; }
    if(employees.cashier){ earned=Math.round((earned+1)*10)/10; }
    if(activePromo){ earned=Math.round(earned*activePromo.mult*10)/10; activePromo.remaining--; if(activePromo.remaining<=0) activePromo=null; }
    const evX=evMoneyMult(); if(evX>1) earned=Math.round(earned*evX*10)/10;
    money=Math.round((money+earned)*10)/10; ordersDone++;
    try{ const wk=mpWeek(); if(mpState.kw!==wk){ mpState.kw=wk; mpState.kn=0; } mpState.kn++; }catch(e){}
    logTx(earned, currentOrder.dish.name+' verkauft'+(evX>1?' (2X)':''));
    tickWarehouse();
    tickVintedListings();
    if(!employees.cleaner) cleanliness=Math.max(0, cleanliness-8);
    updateHud(); sfxSell();
    showFeedback(dirty?('+'+earned.toFixed(2)+'€ (schmutzige Theke!)'):('+'+earned.toFixed(2)+'€ verkauft!'), true);
    sellBtn.style.display='none';
    if(ordersDone%5===0){ pickTrend(); openShop(); }
    else { phase='waiting'; nextBtn.style.display='block'; }
  });
  nextBtn.addEventListener('click', ()=>{ nextBtn.style.display='none'; arriveCustomer(); });

  function loseLife(reason){
    lives--; updateHud(); showFeedback(reason, false); sfxLose();
    if(lives<=0) endGame();
    else { phase='waiting'; nextBtn.style.display='block'; }
  }
  function endGame(){
    phase='idle';
    el('overText').textContent='Du hast '+ordersDone+' Kunden bedient und '+money.toFixed(2)+'€ verdient.';
    el('overScreen').classList.remove('hidden');
  }

  // ------- Upgrade shop (every 5 sales) -------
  const shopDefs=[
    {label:'Schärferes Messer (-1 Schnitt für Fleisch)', max:2, get:()=>upgrades.knife, cost:()=>25+upgrades.knife*25, apply:()=>upgrades.knife++},
    {label:'Geduldigere Kunden (+1500ms Zeit)', max:5, get:()=>upgrades.patience/1500, cost:()=>20+(upgrades.patience/1500)*15, apply:()=>upgrades.patience+=1500},
    {label:'Stammkunden-Trinkgeld (+Bonus pro Verkauf)', max:5, get:()=>upgrades.tip, cost:()=>22+upgrades.tip*18, apply:()=>upgrades.tip++},
    {label:'Extra Herz (mehr Fehlertoleranz)', max:3, get:()=>0, cost:()=>40, apply:()=>lives++}
  ];
  function renderShop(){
    const list=el('shopList'); list.innerHTML='';
    shopDefs.forEach(def=>{
      const level=def.get(); const maxed=level>=def.max; const cost=Math.round(def.cost()*10)/10;
      const row=document.createElement('div'); row.className='shopItem';
      row.innerHTML='<div class="desc">'+def.label+(maxed?' (Max)':'')+'</div>';
      const btn=document.createElement('button'); btn.textContent=maxed?'✓':cost.toFixed(2)+'€'; btn.disabled=maxed||money<cost;
      btn.addEventListener('click',()=>{ if(!maxed&&money>=cost){ money=Math.round((money-cost)*10)/10; def.apply(); updateHud(); renderShop(); sfxCoin(); } });
      row.appendChild(btn); list.appendChild(row);
    });
    const nextIdx=Math.min(MENU.length, 2+Math.floor(ordersDone/2));
    el('unlockMsg').textContent = nextIdx<MENU.length ? 'Nächstes Gericht in '+(2-(ordersDone%2))+' Verkäufen: '+MENU[nextIdx].name : 'Alle Gerichte freigeschaltet! 🎉';
  }
  function showFeierabendTab(tab){
    document.querySelectorAll('#feierabendTabs button').forEach(b=>b.classList.toggle('active', b.dataset.ftab===tab));
    ['upgrades','mitarbeiter','bewertung','werbung'].forEach(t=>el('fTab'+t.charAt(0).toUpperCase()+t.slice(1)).classList.toggle('hidden', t!==tab));
    if(tab==='mitarbeiter'){ renderClean(); renderStaff(); }
    if(tab==='bewertung') renderRating();
    if(tab==='werbung') renderPromos();
  }
  document.querySelectorAll('#feierabendTabs button').forEach(b=>b.addEventListener('click', ()=>{ showFeierabendTab(b.dataset.ftab); sfxOpen(); }));

  function openShop(){ phase='idle'; renderShop(); showFeierabendTab('upgrades'); el('shopScreen').classList.remove('hidden'); }
  el('continueBtn').addEventListener('click', ()=>{ el('shopScreen').classList.add('hidden'); arriveCustomer(); });

  // ------- Import / Vinted / Werbung -------
  const CATEGORY_WEIGHT = {'Jacke':1.0,'Schuhe':1.3,'Hoodie':0.7,'Shirt':0.3,'Hose':0.6,'Cap':0.2};
  const CATEGORY_ICON = {'Jacke':'🧥','Schuhe':'👟','Hoodie':'👕','Shirt':'👕','Hose':'👖','Cap':'🧢'};
  // Fotos von Unsplash pro Marke + Kleidungsstück (fehlt eins, kommt ein neutrales Foto der Kategorie; offline das Emoji)
  const CLOTH_PHOTOS = {
    'Nike|Jacke':'photo-1704827336211-67d8f6ab43df',
    'Nike|Schuhe':'photo-1542291026-7eec264c27ff',
    'Nike|Hoodie':'photo-1580906853305-5702e648164e',
    'Nike|Shirt':'photo-1585032767761-878270336a0b',
    'Nike|Hose':'photo-1580906853203-f493cea9ff28',
    'Nike|Cap':'photo-1776857260275-5ecdbdceff83',
    'Adidas|Jacke':'photo-1769971435965-34f388c01a42',
    'Adidas|Schuhe':'photo-1651013691313-81b822df0044',
    'Adidas|Hoodie':'photo-1772110549578-125d25cfe76f',
    'Adidas|Shirt':'photo-1598403031688-e7cfd2c222c4',
    'Adidas|Cap':'photo-1767881776552-a86718247167',
    'Puma|Schuhe':'photo-1608231387042-66d1773070a5',
    'Puma|Hoodie':'photo-1633991201073-2a8d6c43508a',
    'Ralph Lauren|Jacke':'photo-1572539188687-4113c4b74e8f',
    'Ralph Lauren|Shirt':'photo-1790072442444-3270f6623c5e',
    'Gucci|Schuhe':'photo-1575176647993-a8a6f538e940',
    'Gucci|Hoodie':'photo-1762391965624-279023a2481d',
    'Gucci|Shirt':'photo-1649439081580-c871799f19b8',
    'Gucci|Cap':'photo-1717145687863-157e7195a295',
    'Moncler|Hoodie':'photo-1781705580508-8a5d98fae60c',
    'Moncler|Shirt':'photo-1781705580475-ba86eb972446',
    'Generic|Jacke':'photo-1543076447-215ad9ba6923',
    'Generic|Schuhe':'photo-1770217613980-75974d128acc',
    'Generic|Hoodie':'photo-1620799140188-3b2a02fd9a77',
    'Generic|Shirt':'photo-1778671394516-8270eac13c42',
    'Generic|Hose':'photo-1714143136372-ddaf8b606da7',
    'Generic|Cap':'photo-1691256676359-20e5c6d4bc92'
  };
  const CLOTH_CROP = {'Nike|Hoodie':'top','Nike|Hose':'bottom'}; // gleiches Foto, anderer Ausschnitt
  const clothImgFailed=new Set();
  function clothPicHtml(brand, category){
    const icon=CATEGORY_ICON[category]||'👕';
    let k=brand+'|'+category;
    if(!CLOTH_PHOTOS[k]) k='Generic|'+category;
    if(!CLOTH_PHOTOS[k] || clothImgFailed.has(k)) return icon;
    return '<img class="clothImg" src="https://images.unsplash.com/'+CLOTH_PHOTOS[k]+'?auto=format&fit=crop&crop='+(CLOTH_CROP[k]||'entropy')+'&w=360&h=360&q=70" alt="'+brand+' '+category+'" loading="lazy" decoding="async" data-ic="'+icon+'" data-cloth="'+k+'">';
  }
  let activeCategory='alle';
  let selectedAgentByItem={};
  let cart=[]; // {brand,category,weight,agentKey,price,qty}

  const AGENT_PRICE_BASE = {litbuy:1.0, obbuy:1.05, cnfans:1.15};
  function makeMarketItem(){
    const brand=randItem(BRANDS), category=randItem(CATEGORIES);
    const baseline=Math.round(20+Math.random()*70);
    const weight=CATEGORY_WEIGHT[category];
    const agentPrices={};
    AGENTS.forEach(a=>{ const variance=0.58+Math.random()*0.62; /* Buff: ImportHub ~10 % günstiger */ agentPrices[a.key]=Math.round(baseline*AGENT_PRICE_BASE[a.key]*variance*10)/10; });
    return {id:Math.random().toString(36).slice(2), brand, category, weight, baseline, agentPrices};
  }
  function refreshMarket(){ market=Array.from({length:14}, makeMarketItem); selectedAgentByItem={}; }
  function pickTrend(){ trend = Math.random()<0.5 ? {kind:'brand',value:randItem(BRANDS)} : {kind:'category',value:randItem(CATEGORIES)}; }
  function rollQuality(agent){ const r=Math.random(); if(r<agent.chances.top) return 'top'; if(r<agent.chances.top+agent.chances.ok) return 'ok'; return 'trash'; }
  function tickWarehouse(){
    warehouse.forEach(i=>i.ordersLeft--);
    const arrived=warehouse.filter(i=>i.ordersLeft<=0);
    warehouse=warehouse.filter(i=>i.ordersLeft>0);
    arrived.forEach(item=>vinted.push({brand:item.brand, category:item.category, basePrice:item.baseline, quality:rollQuality(item.agent)}));
  }
  function itemMatchesTrend(item){ if(!trend) return false; return (trend.kind==='brand'&&item.brand===trend.value)||(trend.kind==='category'&&item.category===trend.value); }
  function vintedPrice(item){ let p=item.basePrice*1.3; if(itemMatchesTrend(item)) p*=2; return Math.round(p*10)/10; }   // Buff: +30 % statt +5 %, Trend ×2

  function showImportTab(tab){
    document.querySelectorAll('#importTabs button').forEach(b=>b.classList.toggle('active', b.dataset.itab===tab));
    ['shop','cart','transit'].forEach(t=>el('importTab'+t.charAt(0).toUpperCase()+t.slice(1)).classList.toggle('hidden', t!==tab));
    if(tab==='cart') renderCart();
    if(tab==='transit') renderWarehouse();
  }
  document.querySelectorAll('#importTabs button').forEach(b=>b.addEventListener('click',()=>{ showImportTab(b.dataset.itab); sfxOpen(); }));

  function renderCategoryPills(){
    const pills=el('categoryPills'); pills.innerHTML='';
    ['alle',...CATEGORIES].forEach(cat=>{
      const btn=document.createElement('button'); btn.textContent=cat==='alle'?'Alle':cat;
      btn.className = cat===activeCategory ? 'active' : '';
      btn.addEventListener('click', ()=>{ activeCategory=cat; renderCategoryPills(); renderMarket(); });
      pills.appendChild(btn);
    });
  }
  function addToCart(item, agentKey){
    const price=item.agentPrices[agentKey];
    const existing=cart.find(c=>c.brand===item.brand && c.category===item.category && c.agentKey===agentKey);
    if(existing) existing.qty++;
    else cart.push({brand:item.brand, category:item.category, weight:item.weight, agentKey, price, qty:1});
    updateCartCount(); sfxCoin();
  }
  function updateCartCount(){ el('cartCount').textContent = cart.reduce((s,c)=>s+c.qty,0); }

  function pageQuote(){
    const items = activeCategory==='alle' ? market : market.filter(i=>i.category===activeCategory);
    const byAgent={}; let goods=0;
    items.forEach(item=>{
      const cheapestKey = Object.keys(item.agentPrices).reduce((a,b)=> item.agentPrices[a]<item.agentPrices[b]?a:b);
      const ak = selectedAgentByItem[item.id] || cheapestKey;
      goods += item.agentPrices[ak];
      byAgent[ak] = (byAgent[ak]||0) + item.weight;
    });
    let shipping=0; Object.values(byAgent).forEach(w=>{ shipping+=shippingCostForWeight(w); });
    return {items, goods:Math.round(goods*100)/100, shipping:Math.round(shipping*100)/100, total:Math.round((goods+shipping)*100)/100};
  }
  function updateBuyPageBtn(){
    const q=pageQuote(), b=el('buyPageBtn');
    b.textContent = q.items.length ? '⚡ Ganze Seite holen · '+q.items.length+' Artikel · '+q.total.toFixed(2)+'€ inkl. Versand' : '⚡ Ganze Seite holen';
    b.disabled = !q.items.length || money<q.total;
  }
  el('buyPageBtn').addEventListener('click', ()=>{
    const q=pageQuote(); if(!q.items.length || money<q.total) return;
    spend(q.total, 'ImportHub: ganze Seite ('+q.items.length+' Artikel)', ()=>{
      q.items.forEach(item=>{
        const cheapestKey = Object.keys(item.agentPrices).reduce((a,b)=> item.agentPrices[a]<item.agentPrices[b]?a:b);
        const ak = selectedAgentByItem[item.id] || cheapestKey;
        const agent=AGENTS.find(a=>a.key===ak);
        warehouse.push({brand:item.brand, category:item.category, baseline:item.agentPrices[ak], agent, ordersLeft:agent.wait});
      });
      refreshMarket(); renderMarket(); updateHud(); sfxWin();
      showToast('📦 '+q.items.length+' Artikel bestellt – neue Seite geladen!');
      showImportTab('transit');
    });
  });
  function renderMarket(){
    const list=el('marketList'); list.innerHTML='';
    setTimeout(updateBuyPageBtn,0);
    const items = activeCategory==='alle' ? market : market.filter(i=>i.category===activeCategory);
    items.forEach(item=>{
      const cheapestKey = Object.keys(item.agentPrices).reduce((a,b)=> item.agentPrices[a]<item.agentPrices[b]?a:b);
      if(!selectedAgentByItem[item.id]) selectedAgentByItem[item.id]=cheapestKey;
      const card=document.createElement('div'); card.className='productCard'; card.style.flexDirection='column';
      card.innerHTML =
        '<div style="display:flex; gap:10px;">'+
          '<div class="productImg">'+clothPicHtml(item.brand, item.category)+'</div>'+
          '<div class="productInfo">'+
            '<div class="pTitle">'+item.brand+' '+item.category+'</div>'+
            '<div class="pSub">Gewicht ~'+item.weight+'kg</div>'+
            '<div class="agentPriceRow" data-id="'+item.id+'"></div>'+
          '</div>'+
        '</div>';
      const priceRow = card.querySelector('.agentPriceRow');
      AGENTS.forEach(a=>{
        const price=item.agentPrices[a.key];
        const btn=document.createElement('button'); btn.className='agentPriceBtn'
          +(a.key===cheapestKey?' cheapest':'')+(selectedAgentByItem[item.id]===a.key?' selected':'');
        btn.innerHTML = price.toFixed(2)+'€<span class="aName">'+a.name+(a.key===cheapestKey?' 🏆':'')+'</span>';
        btn.addEventListener('click', ()=>{ selectedAgentByItem[item.id]=a.key; renderMarket(); });
        priceRow.appendChild(btn);
      });
      const addBtn=document.createElement('button'); addBtn.className='addToCartBtn';
      addBtn.textContent='🛒 In den Warenkorb';
      addBtn.addEventListener('click', ()=> addToCart(item, selectedAgentByItem[item.id]));
      card.appendChild(addBtn);
      list.appendChild(card);
    });
  }

  function shippingCostForWeight(weight){ return Math.round(weight*10*10)/10; } // 10€ pro kg: 1kg=10€, 2kg=20€, 3kg=30€...
  let shippingCoupon=null; // {pct:40} | null
  let couponApplied=false;
  function renderCart(){
    const groupsEl=el('cartGroups'); groupsEl.innerHTML='';
    el('cartEmptyMsg').style.display = cart.length===0 ? 'block' : 'none';
    let grandTotal=0, grandShipping=0;
    AGENTS.forEach(agent=>{
      const lines = cart.filter(c=>c.agentKey===agent.key);
      if(lines.length===0) return;
      let subtotal=0, weight=0;
      const group=document.createElement('div'); group.className='cartGroup';
      let linesHtml='';
      lines.forEach((line,idx)=>{
        subtotal += line.price*line.qty; weight += line.weight*line.qty;
        linesHtml += '<div class="cartLine"><div class="clInfo"><b>'+line.brand+'</b> '+line.category+'<br>'+line.price.toFixed(2)+'€ / Stück</div>'+
          '<div class="qtyCtrl"><button data-act="dec" data-agent="'+agent.key+'" data-idx="'+idx+'">−</button><span>'+line.qty+'</span><button data-act="inc" data-agent="'+agent.key+'" data-idx="'+idx+'">+</button></div></div>';
      });
      const shipping = shippingCostForWeight(weight);
      grandTotal += subtotal; grandShipping += shipping;
      group.innerHTML = '<div class="cgHeader"><span>'+agent.name+'</span><span>'+agent.wait+' Best. Wartezeit</span></div>'+linesHtml+
        '<div class="cgSubtotal">Zwischensumme: '+subtotal.toFixed(2)+'€ · Versand ('+weight.toFixed(1)+'kg à 10€): '+shipping.toFixed(2)+'€</div>';
      groupsEl.appendChild(group);
    });
    groupsEl.querySelectorAll('button[data-act]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const agentKey=btn.dataset.agent; const idx=parseInt(btn.dataset.idx);
        const lines=cart.filter(c=>c.agentKey===agentKey); const line=lines[idx];
        if(btn.dataset.act==='inc') line.qty++;
        else { line.qty--; if(line.qty<=0) cart.splice(cart.indexOf(line),1); }
        updateCartCount(); renderCart();
      });
    });
    const couponBanner=el('couponBanner');
    let shippingAfterCoupon=grandShipping;
    if(shippingCoupon){
      couponBanner.classList.remove('hidden');
      couponBanner.innerHTML='🎟️ Du hast einen <b>'+shippingCoupon.pct+'% Versand-Coupon</b>! '+
        '<label style="display:flex; align-items:center; gap:6px; margin-top:4px; font-weight:normal;"><input type="checkbox" id="couponCheckbox" '+(couponApplied?'checked':'')+'> Jetzt einlösen</label>';
      el('couponCheckbox') && el('couponCheckbox').addEventListener('change', e=>{ couponApplied=e.target.checked; renderCart(); });
      if(couponApplied) shippingAfterCoupon = Math.round(grandShipping*(1-shippingCoupon.pct/100)*10)/10;
    } else { couponBanner.classList.add('hidden'); couponApplied=false; }
    const total=grandTotal+shippingAfterCoupon;
    el('cartSummary').innerHTML = cart.length===0 ? '' :
      '<div class="sumRow"><span>Warenwert</span><span>'+grandTotal.toFixed(2)+'€</span></div>'+
      '<div class="sumRow"><span>Versand gesamt'+(couponApplied?' (-'+shippingCoupon.pct+'%)':'')+'</span><span>'+shippingAfterCoupon.toFixed(2)+'€</span></div>'+
      '<div class="sumRow total"><span>Gesamtpreis</span><span>'+total.toFixed(2)+'€</span></div>';
    el('submitCartBtn').disabled = cart.length===0 || !el('agreeCheckbox').checked || money<total;
    el('submitCartBtn').dataset.total = total.toFixed(2);
  }
  el('agreeCheckbox').addEventListener('change', renderCart);
  el('submitCartBtn').addEventListener('click', ()=>{
    const total=parseFloat(el('submitCartBtn').dataset.total||'0');
    if(cart.length===0 || money<total || !el('agreeCheckbox').checked) return;
    spend(total, 'ImportHub Bestellung ('+cart.reduce((s,c)=>s+c.qty,0)+' Artikel)', ()=>{
      cart.forEach(line=>{
        const agent=AGENTS.find(a=>a.key===line.agentKey);
        for(let i=0;i<line.qty;i++) warehouse.push({brand:line.brand, category:line.category, baseline:line.price, agent, ordersLeft:Math.max(1,agent.wait-1)});   // Buff: 1 Verkauf schneller da
      });
      cart=[]; el('agreeCheckbox').checked=false;
      if(couponApplied){ shippingCoupon=null; couponApplied=false; }
      updateCartCount(); updateHud(); renderCart(); sfxWin();
      showImportTab('transit');
    });
  });
  function renderWarehouse(){
    const list=el('warehouseList'); list.innerHTML='';
    if(warehouse.length===0){ list.innerHTML='<p style="opacity:.7;">Kein Lagerbestand unterwegs.</p>'; return; }
    warehouse.forEach(item=>{
      const row=document.createElement('div'); row.className='listItem';
      row.innerHTML='<div class="info">'+item.brand+' '+item.category+' ('+item.agent.name+')<br>Ankunft in '+Math.max(0,item.ordersLeft)+' Verkäufen</div>';
      list.appendChild(row);
    });
  }
  const CONDITIONS = ['Gut','Sehr gut','Wie neu','Neu'];
  const BUYER_NAMES = ['ruukii02','lea_crssss','sneakerlifestyle','juleb1184','vintagefan_23','mode.mira','streetwear_tom','secondhand_lisa','klamotten_kai','resale_nina'];
  let activeListings=[]; // {id,brand,category,quality,title,desc,price,recommended,cond,likes}
  let salesInbox=[]; // {id,buyer,title,price}
  let activeVCategory='alle';
  let listingDraftItem=null;

  function sellChanceFor(price, recommended){
    const ratio = price/recommended;
    return Math.max(0.08, Math.min(0.7, 0.64 - (ratio-1)*0.4));   // Buff: verkauft schneller
  }
  function tickVintedListings(){
    const stillActive=[];
    activeListings.forEach(l=>{
      const chance = sellChanceFor(l.price, l.recommended);
      if(Math.random()<chance){
        salesInbox.unshift({id:Math.random().toString(36).slice(2), buyer:randItem(BUYER_NAMES), title:l.title, price:l.price});
      } else stillActive.push(l);
    });
    activeListings=stillActive;
    updateVintedBadges();
  }
  function updateVintedBadges(){
    const unlistedBadge=el('unlistedCount'), inboxBadge=el('inboxBadge');
    if(vinted.length>0){ unlistedBadge.textContent=vinted.length; unlistedBadge.classList.add('show'); } else unlistedBadge.classList.remove('show');
    if(salesInbox.length>0){ inboxBadge.textContent=salesInbox.length; inboxBadge.classList.add('show'); } else inboxBadge.classList.remove('show');
    const homeBadge = document.querySelector('[data-app="vinted"] .homeBadge');
    if(homeBadge){ if(salesInbox.length>0){ homeBadge.textContent=salesInbox.length; homeBadge.style.display='flex'; } else homeBadge.style.display='none'; }
  }

  function showVintedTab(tab){
    document.querySelectorAll('#vintedTabs button').forEach(b=>b.classList.toggle('active', b.dataset.vtab===tab));
    ['feed','sell','inbox'].forEach(t=>el('vTab'+t.charAt(0).toUpperCase()+t.slice(1)).classList.toggle('hidden', t!==tab));
    if(tab==='feed') renderVintedFeed();
    if(tab==='sell') renderUnlisted();
    if(tab==='inbox') renderInbox();
  }
  document.querySelectorAll('#vintedTabs button').forEach(b=>b.addEventListener('click', ()=>{ showVintedTab(b.dataset.vtab); sfxOpen(); }));

  function renderVCategoryPills(){
    const pills=el('vCategoryPills'); pills.innerHTML='';
    ['alle',...CATEGORIES].forEach(cat=>{
      const btn=document.createElement('button'); btn.textContent=cat==='alle'?'Alle':cat;
      btn.className = cat===activeVCategory ? 'active' : '';
      btn.addEventListener('click', ()=>{ activeVCategory=cat; renderVCategoryPills(); renderVintedFeed(); });
      pills.appendChild(btn);
    });
  }
  function renderVintedFeed(){
    el('trendDisplay').textContent = trend ? '🔥 Trend: '+trend.value : '';
    const grid=el('vintedFeed'); grid.innerHTML='';
    const items = activeVCategory==='alle' ? activeListings : activeListings.filter(l=>l.category===activeVCategory);
    if(items.length===0){ grid.innerHTML='<div style="grid-column:1/-1; opacity:.6; font-size:12px; text-align:center; padding:20px 0;">Noch keine aktiven Inserate. Geh zu "Verkaufen"!</div>'; return; }
    items.forEach(l=>{
      const card=document.createElement('div'); card.className='vintedCard';
      card.innerHTML =
        '<div class="vImg">'+clothPicHtml(l.brand, l.category)+'<div class="vHeart">♥ '+l.likes+'</div></div>'+
        '<div class="vInfo"><div class="vTitle">'+l.title+'</div><div class="vCond">'+l.cond+'</div><div class="vPrice">'+l.price.toFixed(2)+'€</div></div>';
      grid.appendChild(card);
    });
  }

  function renderUnlisted(){
    const list=el('unlistedList'); list.innerHTML='';
    el('listingForm').classList.add('hidden'); listingDraftItem=null;
    el('listAllBtn').style.display = vinted.length>1 ? 'block' : 'none';
    if(vinted.length===0){ list.innerHTML='<p style="opacity:.7; font-size:12px;">Noch keine importierten Artikel. Kauf etwas in ImportHub!</p>'; return; }
    vinted.forEach((item,idx)=>{
      const rec=vintedPrice(item);
      const row=document.createElement('div'); row.className='unlistedCard';
      row.innerHTML='<div class="uImg">'+clothPicHtml(item.brand, item.category)+'</div>'+
        '<div class="uInfo"><b>'+item.brand+' '+item.category+'</b><br>Eingekauft für '+item.basePrice.toFixed(2)+'€ · Empfehlung '+rec.toFixed(2)+'€</div>';
      const btn=document.createElement('button'); btn.textContent='Inserieren';
      btn.addEventListener('click', ()=> openListingForm(item, idx));
      row.appendChild(btn); list.appendChild(row);
    });
  }
  el('listAllBtn').addEventListener('click', ()=>{
    vinted.forEach(item=>{
      const rec=vintedPrice(item);
      activeListings.push({
        id:Math.random().toString(36).slice(2), brand:item.brand, category:item.category,
        quality:item.quality, title:'Neue '+item.brand+' '+item.category, desc:'', price:rec,
        recommended:rec, cond:randItem(CONDITIONS), likes:Math.floor(Math.random()*25)
      });
    });
    const count=vinted.length;
    vinted=[];
    updateVintedBadges(); renderUnlisted(); sfxCoin();
    showToast('📋 '+count+' Artikel zur Empfehlung inseriert!');
  });
  function openListingForm(item, idx){
    listingDraftItem={item, idx, recommended:vintedPrice(item)};
    el('listTitle').value = 'Neue '+item.brand+' '+item.category;
    el('listDesc').value='';
    el('listPrice').value = listingDraftItem.recommended.toFixed(2);
    updatePriceHint();
    el('listingForm').classList.remove('hidden');
  }
  function updatePriceHint(){
    if(!listingDraftItem) return;
    const cap = listingDraftItem.recommended+100;
    let price = parseAmt(el('listPrice').value)||listingDraftItem.recommended;
    if(price>cap){ price=cap; el('listPrice').value=cap.toFixed(2); }
    el('listPrice').max = cap.toFixed(2);
    const chance = sellChanceFor(price, listingDraftItem.recommended);
    el('priceHint').textContent = 'Empfehlung: '+listingDraftItem.recommended.toFixed(2)+'€ · Maximal '+cap.toFixed(2)+'€ (Empfehlung +100€) · Je günstiger, desto schneller verkauft (aktuell ~'+Math.round(chance*100)+'% Chance pro Kunde)';
  }
  el('listPrice').addEventListener('input', updatePriceHint);
  el('cancelListBtn').addEventListener('click', ()=>{ el('listingForm').classList.add('hidden'); listingDraftItem=null; });
  el('publishListBtn').addEventListener('click', ()=>{
    if(!listingDraftItem) return;
    const cap = listingDraftItem.recommended+100;
    const price = Math.min(cap, Math.max(1, parseAmt(el('listPrice').value)||listingDraftItem.recommended));
    const title = el('listTitle').value.trim() || ('Neue '+listingDraftItem.item.brand+' '+listingDraftItem.item.category);
    activeListings.push({
      id:Math.random().toString(36).slice(2), brand:listingDraftItem.item.brand, category:listingDraftItem.item.category,
      quality:listingDraftItem.item.quality, title, desc:el('listDesc').value.trim(), price,
      recommended:listingDraftItem.recommended, cond:randItem(CONDITIONS), likes:Math.floor(Math.random()*25)
    });
    vinted.splice(listingDraftItem.idx,1);
    listingDraftItem=null; el('listingForm').classList.add('hidden');
    updateVintedBadges(); renderUnlisted(); sfxCoin();
  });

  function renderInbox(){
    const list=el('inboxList'); list.innerHTML='';
    el('inboxEmptyMsg').style.display = salesInbox.length===0 ? 'block' : 'none';
    el('sendAllBtn').style.display = salesInbox.length>1 ? 'block' : 'none';
    salesInbox.forEach((msg,idx)=>{
      const row=document.createElement('div'); row.className='msgRow';
      row.innerHTML='<div class="msgAvatar">'+msg.buyer.charAt(0).toUpperCase()+'</div>'+
        '<div class="msgInfo"><b>'+msg.buyer+'</b> hat gekauft:<br>'+msg.title+' · '+msg.price.toFixed(2)+'€</div>';
      const btn=document.createElement('button'); btn.className='sendBtn'; btn.textContent='Versenden';
      btn.addEventListener('click', ()=>{
        const vx=evX('vinted'), vAmt=Math.round(msg.price*vx*100)/100;
        money=Math.round((money+vAmt)*100)/100;
        logTx(vAmt, 'Vinted-Verkauf: '+msg.title+(vx>1?' (2X)':''));
        salesInbox.splice(idx,1);
        updateHud(); updateVintedBadges(); renderInbox(); sfxWin();
      });
      row.appendChild(btn); list.appendChild(row);
    });
  }
  el('sendAllBtn').addEventListener('click', ()=>{
    if(salesInbox.length===0) return;
    const total=Math.round(salesInbox.reduce((s,m)=>s+m.price,0)*evX('vinted')*100)/100;
    money=Math.round((money+total)*100)/100;
    logTx(total, 'Vinted: '+salesInbox.length+' Verkäufe gesammelt versendet');
    salesInbox=[];
    updateHud(); updateVintedBadges(); renderInbox(); sfxWin();
    showToast('📤 Alle Verkäufe versendet: +'+total.toFixed(2)+'€');
  });
  function renderPromos(){
    el('promoActive').textContent = activePromo ? 'Aktiv: '+activePromo.name+' — noch '+activePromo.remaining+' Verkäufe' : 'Keine Kampagne aktiv.';
    const list=el('promoList'); list.innerHTML='';
    PROMOS.forEach(p=>{
      const row=document.createElement('div'); row.className='listItem';
      row.innerHTML='<div class="info"><b>'+p.name+'</b><br>'+p.desc+'</div>';
      const btn=document.createElement('button'); btn.textContent=p.cost+'€'; btn.disabled=money<p.cost;
      btn.addEventListener('click',()=>{ if(money>=p.cost){ spend(p.cost, 'Werbung: '+p.name, ()=>{ activePromo={name:p.name,mult:p.mult,remaining:p.orders}; renderPromos(); sfxCoin(); }); } });
      row.appendChild(btn); list.appendChild(row);
    });
  }

  // ------- Trading -------
  function initAssets(saved){
    assets = ASSET_DEFS.map(a=>({...a, price:a.start, base:a.start, fair:a.start, prev:a.start, history:[a.start], raw:[a.start]}));
    const src = saved || tradeSavedState;
    if(Array.isArray(src)){
      src.forEach(sa=>{
        const a=assets.find(x=>x.key===sa.key); if(!a) return;
        if(sa.price>0) a.price=a.prev=sa.price;
        a.fair = sa.fair>0 ? sa.fair : a.price;
        if(Array.isArray(sa.history)&&sa.history.length) a.history=sa.history.slice(-30);
        if(Array.isArray(sa.raw)&&sa.raw.length) a.raw=sa.raw.slice(-600);
      });
    }
    assets.forEach(a=>{ a.secHi=a.secLo=a.price; });
  }
  let tradeSavedState=null, tradeSub=0, tradeWasBoost=false;
  function tradeStateForSave(){
    return assets.map(a=>({key:a.key, price:+a.price.toPrecision(6), fair:+a.fair.toPrecision(6),
      history:a.history.slice(-30).map(v=>+v.toPrecision(6)), raw:a.raw.slice(-600).map(v=>+v.toPrecision(6))}));
  }
  function tradeGauss(){ let u=0,v=0; while(u===0)u=Math.random(); v=Math.random(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
  function fmtPx(p){ return (p>=1?p.toFixed(2):p>=0.01?p.toFixed(4):p.toFixed(6))+'€'; }
  const TRADE_LO=Math.log(0.01), TRADE_HI=Math.log(8);
  function tradeClampLog(l){ if(l<TRADE_LO) l=TRADE_LO+(TRADE_LO-l)*0.5; if(l>TRADE_HI) l=TRADE_HI-(l-TRADE_HI)*0.5; return Math.max(TRADE_LO,Math.min(TRADE_HI,l)); }
  // Nach einem Boost-Event: kein Rücksprung auf den Startwert. Komplett abgestürzte Coins werden delistet
  // (Bestand wird zum Endkurs ausgezahlt) und danach neu gelistet – so lohnt sich "am Boden alles kaufen" nicht mehr automatisch.
  function tradeSettle(){
    assets.forEach(a=>{
      if(a.price < a.base*0.05){
        const h=holdings[a.key];
        if(h){
          const proceeds=h.units*a.price, profit=proceeds-h.units*h.avgPrice;
          money=Math.round((money+proceeds)*100)/100; delete holdings[a.key];
          logTx(proceeds, 'Delisting '+a.symbol+' (Auszahlung zum Endkurs)');
          try{ taxTrade(profit, a.symbol); }catch(e){}
          updateHud();
        }
        showToast('⚠️ '+a.symbol+' wurde nach dem Crash delistet und neu gelistet'+(h?' – Bestand zum Endkurs ausgezahlt.':'.'));
        const np=a.base*(0.6+Math.random()*0.5);
        a.price=a.prev=a.fair=np; a.history=[np]; a.raw=[np]; a.secHi=a.secLo=np;
      }
    });
  }
  function tickPrices(){            // läuft alle 100 ms
    const boost = evActive('stocks');
    tradeSub++;
    const second = tradeSub%10===0;
    if(!boost && !second) return;
    if(tradeWasBoost && !boost) tradeSettle();
    tradeWasBoost = boost;
    assets.forEach(a=>{
      if(!(a.fair>0)) a.fair=a.price;
      if(a.secHi==null){ a.secHi=a.secLo=a.price; }
      a.prev=a.price;
      if(boost){
        // ⚡ Event: 10 Ticks pro Sekunde, symmetrisch rauf/runter (log-Raum) – kein eingebauter Rücksprung
        const sm=evStockMult()/2;
        // fair: ohne eingebauten Aufwärtstrend (Volatilitäts-Drift wird ausgeglichen) → reines Glück + Timing, kein sicherer Gewinn
        const sd=a.vol*1.15*sm;
        let lr = tradeGauss()*sd - sd*sd/2;
        if(Math.random()<0.006*sm){ const J=(0.25+Math.random()*0.8)*Math.sqrt(sm); lr += (Math.random()<0.5?-1:1)*J - Math.log(Math.cosh(J)); }
        lr = Math.max(-0.45, Math.min(0.45, lr));
        const l = Math.max(Math.log(0.2), Math.min(Math.log(5), tradeClampLog(Math.log(a.price/a.base)+lr)));
        a.price = a.base*Math.exp(l);
        a.fair = a.price;                       // der "faire" Wert wandert mit – nach dem Event bleibt der Kurs dort
      } else {
        // Fairer Wert: Zufallspfad ohne Trend; nur weit weg vom Startwert (unter 0,25× / über 4×) zieht er sanft zurück
        // → „billig kaufen & warten“ ist kein sicherer Trick mehr
        let lf = Math.log(a.fair/a.base); const fs=a.vol*0.22;
        const pull = lf>1.386 ? (lf-1.386)*0.0003 : lf<-1.386 ? (lf+1.386)*0.0003 : 0;
        lf += tradeGauss()*fs - fs*fs/2 - pull;
        a.fair = a.base*Math.exp(tradeClampLog(lf));
        const dev = Math.log(a.price/a.fair), ps=a.vol*0.22;
        let lr = -dev*0.025 + tradeGauss()*ps - ps*ps/2;
        // Nachrichten-Sprünge: verschieben auch den fairen Wert (bleiben größtenteils) → kein sicherer Rückprall
        if(Math.random()<0.03){ const J=a.vol*1.6*(Math.random()<0.5?-1:1); lr += J-Math.log(Math.cosh(J)); a.fair *= Math.exp(J*0.75-Math.log(Math.cosh(J*0.75))); }
        a.price = a.base*Math.exp(tradeClampLog(Math.log(a.price/a.base)+lr));
      }
      a.price = Math.max(0.000001, +a.price.toPrecision(6));
      if(a.price>a.secHi) a.secHi=a.price; if(a.price<a.secLo) a.secLo=a.price;
      if(second){
        a.history.push(a.price); if(a.history.length>30) a.history.shift();
        if(!a.raw) a.raw=[a.price];
        a.raw.push(a.price); if(a.raw.length>1800) a.raw.shift();
        a.secHi=a.secLo=a.price;
      }
    });
    el('tradeLiveBar').classList.toggle('on', boost);
    el('chartLiveBar').classList.toggle('on', boost);
    if(currentApp==='trading') tradingLive();
    if(currentApp==='asset-chart' && (boost ? tradeSub%2===0 : true)) renderAssetChart();
  }
  function sparkline(history){
    if(!history||!history.length) history=[0,0];
    const w=56,h=22; const min=Math.min(...history), max=Math.max(...history); const range=(max-min)||1;
    const pts = history.map((v,i)=> (i/Math.max(1,history.length-1)*w).toFixed(1)+','+(h-((v-min)/range)*h).toFixed(1)).join(' ');
    const color = history[history.length-1]>=history[0] ? '#8be08a' : '#ff6a5a';
    return '<svg viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'"><polyline points="'+pts+'" fill="none" stroke="'+color+'" stroke-width="2"/></svg>';
  }
  const TIMEFRAMES = [
    {label:'10 Sek', ticks:10},
    {label:'1 Min', ticks:60},
    {label:'5 Min', ticks:300}
  ];
  function buildCandles(raw, bucketSize, maxCandles){
    const candles=[];
    for(let i=0;i<raw.length;i+=bucketSize){
      const slice=raw.slice(i, i+bucketSize);
      if(slice.length===0) continue;
      candles.push({open:slice[0], close:slice[slice.length-1], high:Math.max(...slice), low:Math.min(...slice)});
    }
    return candles.slice(-maxCandles);
  }
  function liveCandles(a, bucket, max){
    const raw=(a.raw||[a.price]).slice(-bucket*max);
    const c=buildCandles(raw, bucket, max);
    if(c.length){ const L=c[c.length-1]; L.close=a.price; L.high=Math.max(L.high,a.secHi||a.price,a.price); L.low=Math.min(L.low,a.secLo||a.price,a.price); }
    return c;
  }
  function renderCandleChart(candles, livePx){
    if(candles.length===0) return '<p style="opacity:.6; font-size:11px; text-align:center; padding:20px 0;">Noch nicht genug Kursdaten für diesen Zeitrahmen – etwas warten.</p>';
    const w=320, h=160, pad=6;
    const allVals=candles.flatMap(c=>[c.high,c.low]);
    const min=Math.min(...allVals), max=Math.max(...allVals); const range=(max-min)||1;
    const candleW=(w-pad*2)/candles.length;
    let svg='<svg viewBox="0 0 '+w+' '+h+'" width="100%" height="'+h+'">';
    candles.forEach((c,i)=>{
      const x=pad+i*candleW+candleW/2;
      const yOpen=h-((c.open-min)/range)*h, yClose=h-((c.close-min)/range)*h;
      const yHigh=h-((c.high-min)/range)*h, yLow=h-((c.low-min)/range)*h;
      const up=c.close>=c.open;
      const color=up?'#2fe08a':'#ff4d5a';
      const bodyTop=Math.min(yOpen,yClose), bodyH=Math.max(1.5, Math.abs(yClose-yOpen));
      svg+='<line x1="'+x+'" y1="'+yHigh+'" x2="'+x+'" y2="'+yLow+'" stroke="'+color+'" stroke-width="1.2"/>';
      svg+='<rect x="'+(x-candleW*0.32)+'" y="'+bodyTop+'" width="'+(candleW*0.64)+'" height="'+bodyH+'" fill="'+color+'"/>';
    });
    if(livePx!=null){
      const yl=Math.max(6,Math.min(h-2,h-((livePx-min)/range)*h));
      svg+='<line x1="0" x2="'+w+'" y1="'+yl+'" y2="'+yl+'" stroke="#ffd60a" stroke-width="1" stroke-dasharray="3 3" opacity=".8"/>';
      svg+='<rect x="'+(w-58)+'" y="'+(yl-7)+'" width="58" height="13" rx="4" fill="#ffd60a"/><text x="'+(w-29)+'" y="'+(yl+3)+'" text-anchor="middle" font-size="8.5" font-weight="700" fill="#111">'+fmtPx(livePx)+'</text>';
    }
    svg+='</svg>';
    return svg;
  }
  function renderTimeframeRow(){
    const row=el('timeframeRow'); row.innerHTML='';
    TIMEFRAMES.forEach(tf=>{
      const btn=document.createElement('button'); btn.textContent=tf.label;
      btn.className = tf.ticks===chartTimeframe ? 'active' : '';
      btn.addEventListener('click', ()=>{ chartTimeframe=tf.ticks; renderAssetChart(); });
      row.appendChild(btn);
    });
  }
  function renderAssetChart(){
    const a=assets.find(x=>x.key===currentAssetKey); if(!a) return;
    el('chartHeaderTitle').textContent=a.icon+' '+a.symbol+' Chart';
    const cp=el('chartPrice'); cp.textContent=fmtPx(a.price);
    cp.className = a.price>a.prev?'up':a.price<a.prev?'dn':cp.className;
    const ref = a.raw && a.raw.length>chartTimeframe ? a.raw[a.raw.length-1-chartTimeframe] : (a.raw?a.raw[0]:a.price);
    tradeMark(a); const changePct=((a.price-ref)/ref*100);
    const chEl=el('chartChange'); chEl.textContent=(changePct>=0?'▲ ':'▼ ')+Math.abs(changePct).toFixed(2)+'%';
    chEl.style.color = changePct>=0 ? '#8be08a' : '#ff6a5a';
    if(!el('timeframeRow').childElementCount || el('timeframeRow').dataset.tf!=String(chartTimeframe)){ renderTimeframeRow(); el('timeframeRow').dataset.tf=String(chartTimeframe); }
    const candles=liveCandles(a, chartTimeframe, 40);
    el('candleChartWrap').innerHTML=renderCandleChart(candles, a.price);
    const h=holdings[a.key];
    const holdEl=el('chartHoldingInfo'), sellBtn=el('chartSellBtn');
    if(h){
      tradeMark(a); const q=tradeSellQuote(a, h.units), get=q.proceeds, pl=get-h.units*h.avgPrice;
      holdEl.innerHTML='Bestand: '+h.units.toFixed(4)+' · Kurswert '+fmtMoney(h.units*a.price)+'<br>Beim Verkauf bekommst du <b>'+fmtMoney(get)+'</b> · <span style="color:'+(pl>=0?'#8be08a':'#ff6a5a')+';">'+(pl>=0?'+':'-')+fmtMoney(Math.abs(pl))+'</span><br><span style="opacity:.6;font-size:10px">inkl. '+(tradeFee()*100).toFixed(1).replace('.',',')+' % Gebühr'+(q.impact>0.005?' & '+(q.impact*100).toFixed(1).replace('.',',')+' % Kurswirkung':'')+'</span>';
      sellBtn.style.display='block';
      sellBtn.textContent='Verkaufen · +'+fmtMoney(get)+' €';
    } else { holdEl.textContent='Keine Position gehalten.'; sellBtn.style.display='none'; }
    document.querySelectorAll('[data-camt]').forEach(btn=>{
      const amt=parseFloat(btn.dataset.camt);
      btn.disabled=money<amt;
      btn.onclick=()=>buyAsset(a.key, amt);
    });
    el('chartCustomBuyBtn').onclick=()=>{
      const amt=parseAmt(el('chartCustomAmt').value);
      if(amt>0 && money>=amt){ buyAsset(a.key, amt); el('chartCustomAmt').value=''; }
    };
    sellBtn.onclick=()=>{ sellAsset(a.key); renderAssetChart(); };
  }

  function refreshTradingView(){
    if(currentApp==='trading') renderTrading();
    if(currentApp==='asset-chart') renderAssetChart();
    if(currentApp==='darkweb') renderDarkweb();
  }
  // Handelsgebühr + begrenzte Marktliquidität: große Orders bewegen den Kurs (wie an einer echten Börse)
  const TRADE_LIQ = {btc:5e8, eth:3e8, bnb:15e7, sol:1e8, xrp:75e6, ada:6e7, doge:5e7, dot:6e7, avax:75e6, ltc:75e6, shd:5e7};
  // Was der Spieler gerade sieht: genau dieser Kurs wird beim Verkauf genommen (max. 1,2 s alt)
  const tradeShown={};
  function tradeMark(a){ tradeShown[a.key]={px:a.price, t:Date.now()}; }
  function tradeShownPx(a){ const x=tradeShown[a.key]; return (x && Date.now()-x.t<1200 && x.px>0) ? x.px : a.price; }
  function tradeSellNow(a, h){ return tradeSellQuote(Object.assign({}, a, {price:tradeShownPx(a)}), h.units); }
  function tradeFee(){ return evActive('stocks') ? 0.03 : 0.015; }
  function tradeLiq(a){ return TRADE_LIQ[a.key] || 5e6; }
  function tradeImp(x){ return 0.15*(1-Math.exp(-x/0.15)); }
  function tradeBuyQuote(a, amt){ const net=amt*(1-tradeFee()), L=tradeLiq(a), imp=tradeImp(net/(2*L)), avg=a.price*(1+imp); return {units:net/avg, avg, post:a.price*(1+2*imp), impact:imp}; }
  function tradeSellQuote(a, units){ const v=units*a.price, L=tradeLiq(a), imp=tradeImp(v/(2*L)), gross=v*(1-imp); return {proceeds:gross*(1-tradeFee()), post:a.price/(1+2*imp), impact:imp}; }
  function buyAsset(key, amt){
    const a=assets.find(x=>x.key===key);
    if(!a){ return; }
    if(!(amt>0) || money<amt){ showToast('⚠️ Ungültiger Betrag oder nicht genug Guthaben.'); return; }
    const px=tradeShownPx(a), q0=tradeBuyQuote(Object.assign({}, a, {price:px}), amt), t0=Date.now(), qi=q0.impact;
    spend(amt, 'Krypto-Kauf: '+a.symbol+' zu '+fmtPx(px)+' €'+(qi>0.03?' · ⚠️ große Order: Kurs steigt beim Kauf um ca. '+(qi*200).toFixed(0)+' %, beim Verkauf fällt er wieder':''), ()=>{
      const fresh=Date.now()-t0<20000, q=fresh?q0:tradeBuyQuote(a, amt), units=q.units;
      if(!fresh) showToast('⏱️ Bestätigung hat zu lange gedauert – aktueller Kurs genommen');
      if(holdings[key]){ const h=holdings[key]; const totalUnits=h.units+units; h.avgPrice=(h.avgPrice*h.units+(amt/units)*units)/totalUnits; h.units=totalUnits; }
      else holdings[key]={units, avgPrice:amt/units};
      a.price=+(fresh ? a.price*(q.post/px) : q.post).toPrecision(6); if(evActive('stocks')) a.fair=a.price;
      if(q.impact>0.01) showToast('📈 Kurswirkung deiner Order: +'+(q.impact*200).toFixed(1)+' % · Gebühr '+(tradeFee()*100).toFixed(1)+' %');
      refreshTradingView(); sfxCoin();
    }, null, {noBonus:true});
  }
  function sellAsset(key){
    const a=assets.find(x=>x.key===key); const h=holdings[key]; if(!a||!h) return;
    const q=tradeSellNow(a, h);
    let proceeds=Math.round(q.proceeds*100)/100; let profit=proceeds - h.units*h.avgPrice;
    a.price=Math.max(0.000001, +q.post.toPrecision(6)); if(evActive('stocks')) a.fair=a.price;
    money=Math.round((money+proceeds)*100)/100; delete holdings[key];
    logTx(proceeds, 'Krypto-Verkauf: '+a.symbol+(profit>=0?' (+':' (')+profit.toFixed(2)+'€)');
    taxTrade(profit, a.symbol);
    updateHud(); refreshTradingView();
    showToast('💰 Verkauft: +'+fmtMoney(proceeds)+' € (inkl. '+(tradeFee()*100).toFixed(1).replace('.',',')+' % Gebühr'+(q.impact>0.005?' & '+(q.impact*100).toFixed(1).replace('.',',')+' % Kurswirkung':'')+')');
    if(profit>=0) sfxWin(); else sfxLose();
  }
  let tradeRows={}, tradeSig='';
  function tradeHoldHtml(a){
    const h=holdings[a.key]; if(!h) return '';
    tradeMark(a); const get=tradeSellQuote(a, h.units).proceeds, pl=get-h.units*h.avgPrice;
    return 'Bestand: '+h.units.toFixed(4)+' · Verkauf bringt <b>'+fmtMoney(get)+'</b> · <span style="color:'+(pl>=0?'#8be08a':'#ff6a5a')+'">'+(pl>=0?'+':'-')+fmtMoney(Math.abs(pl))+'</span>';
  }
  function tradingLive(){
    const sig=assets.map(a=>a.key+(holdings[a.key]?1:0)).join();
    if(sig!==tradeSig || !el('tradingList').childElementCount){ renderTrading(); return; }
    let totalValue=0, totalCost=0;
    assets.forEach(a=>{
      const r=tradeRows[a.key]; if(!r) return;
      const ref = a.history.length>1 ? a.history[a.history.length-2] : a.price;
      const ch=(a.price-ref)/ref*100;
      tradeMark(a); r.px.textContent=fmtPx(a.price);
      r.px.className='tPx '+(a.price>a.prev?'up':a.price<a.prev?'dn':'');
      r.ch.textContent=(ch>=0?'▲ ':'▼ ')+Math.abs(ch).toFixed(2)+'%'; r.ch.style.color=ch>=0?'#8be08a':'#ff6a5a';
      r.sp.innerHTML=sparkline(a.history.concat([a.price]));
      const h=holdings[a.key];
      if(h){ totalValue+=h.units*a.price; totalCost+=h.units*h.avgPrice; r.hold.innerHTML=tradeHoldHtml(a); if(r.sb) r.sb.textContent='Verkaufen · +'+fmtMoney(tradeSellQuote(a,h.units).proceeds); }
      r.btns.forEach(b=>{ b.disabled=money<+b.dataset.v; });
    });
    tradeSummary(totalValue,totalCost);
  }
  function tradeSummary(totalValue,totalCost){
    const diff=totalValue-totalCost;
    el('portfolioSummary').textContent = totalValue>0
      ? 'Portfolio-Wert: '+fmtMoney(totalValue)+' · '+(diff>=0?'+':'-')+fmtMoney(Math.abs(diff))
      : 'Noch keine Coins gekauft.';
  }
  function renderTrading(){
    const list=el('tradingList'); list.innerHTML='';
    tradeRows={}; tradeSig=assets.map(a=>a.key+(holdings[a.key]?1:0)).join();
    let totalValue=0, totalCost=0;
    assets.forEach(a=>{
      const prev = a.history.length>1 ? a.history[a.history.length-2] : a.price;
      const changePct = ((a.price-prev)/prev*100);
      const changeColor = changePct>=0 ? '#8be08a' : '#ff6a5a';
      const arrow = changePct>=0 ? '▲' : '▼';
      const h = holdings[a.key];
      if(h){ totalValue+=h.units*a.price; totalCost+=h.units*h.avgPrice; }
      const holdingHtml = '<div class="tHold" style="font-size:11px; margin-top:4px;">'+tradeHoldHtml(a)+'</div>';
      const row=document.createElement('div'); row.className='listItem'; row.style.flexDirection='column'; row.style.alignItems='stretch';
      row.innerHTML =
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">'+
          '<div style="display:flex; align-items:center; gap:8px; min-width:78px;">'+
            '<div style="font-size:20px;">'+a.icon+'</div>'+
            '<div><b>'+a.symbol+'</b><br><span style="font-size:9.5px; opacity:.7;">'+a.name+'</span></div>'+
          '</div>'+
          '<span class="tSpark">'+sparkline(a.history.concat([a.price]))+'</span>'+
          '<div style="text-align:right;">'+
            '<div class="tPx">'+fmtPx(a.price)+'</div>'+
            '<div class="tCh" style="font-size:11px; color:'+changeColor+';">'+arrow+' '+Math.abs(changePct).toFixed(2)+'%</div>'+
          '</div>'+
        '</div>'+holdingHtml;
      const chartBtn=document.createElement('button'); chartBtn.textContent='📊 Kerzenchart öffnen';
      chartBtn.style.cssText='margin-top:6px; width:100%; background:#ffffff12; color:#fff; border:1px solid #ffffff30; padding:6px; border-radius:10px; font-weight:bold; font-size:10.5px;';
      chartBtn.addEventListener('click', ()=>{ currentAssetKey=a.key; openApp('asset-chart'); });
      row.appendChild(chartBtn);
      const customWrap=document.createElement('div'); customWrap.style.cssText='display:flex; gap:6px; margin-top:6px;';
      const customInput=document.createElement('input'); customInput.type='text'; customInput.autocomplete='off'; customInput.min='1'; customInput.placeholder='Betrag € (z.B. 2,5k)';
      customInput.style.cssText='flex:1; background:#ffffff12; border:1px solid #ffffff30; border-radius:10px; padding:6px 8px; color:#fff; font-size:11px;';
      const customBuyBtn=document.createElement('button'); customBuyBtn.textContent='Kaufen';
      customBuyBtn.style.cssText='background:linear-gradient(90deg,#5ad1ff,#0a84ff); color:#fff; border:none; padding:6px 12px; border-radius:10px; font-weight:bold; font-size:10.5px;';
      customBuyBtn.addEventListener('click', ()=>{
        const amt=parseAmt(customInput.value);
        if(amt>0 && money>=amt) buyAsset(a.key, amt);
      });
      customWrap.appendChild(customInput); customWrap.appendChild(customBuyBtn);
      row.appendChild(customWrap);
      const btnRow=document.createElement('div'); btnRow.style.cssText='display:flex; gap:6px; margin-top:6px;';
      [10,25,50].forEach(amtVal=>{
        const b=document.createElement('button'); b.textContent='Kauf '+amtVal+'€'; b.disabled=money<amtVal; b.dataset.v=amtVal;
        b.style.cssText='background:var(--mustard); color:var(--night); border:none; padding:6px 4px; border-radius:12px; font-weight:bold; font-size:10.5px; flex:1;';
        b.addEventListener('click', ()=>buyAsset(a.key, amtVal));
        btnRow.appendChild(b);
      });
      if(h){
        const sb=document.createElement('button'); sb.className='tSell'; sb.textContent='Verkaufen · +'+fmtMoney(tradeSellQuote(a,h.units).proceeds);
        sb.style.cssText='background:#3a6ea5; color:#fff; border:none; padding:6px 8px; border-radius:12px; font-weight:bold; font-size:10.5px; flex:1;';
        sb.addEventListener('click', ()=>sellAsset(a.key));
        btnRow.appendChild(sb);
      }
      row.appendChild(btnRow); list.appendChild(row);
      tradeRows[a.key]={px:row.querySelector('.tPx'), ch:row.querySelector('.tCh'), sp:row.querySelector('.tSpark'), hold:row.querySelector('.tHold'), sb:btnRow.querySelector('.tSell'), btns:[...btnRow.querySelectorAll('button[data-v]')]};
    });
    tradeSummary(totalValue,totalCost);
  }

  // ------- Dein Weg: Unternehmen kaufen, aufbauen, verkaufen -------
  const BUSINESS_TEMPLATES = [
    {key:'cafe', name:'Café Sonnenschein', icon:'☕', price:2500,
      story:'Der Inhaber hat sich mit der Miete übernommen und muss dringend verkaufen. Die Stammkunden lieben den Kaffee – es fehlt nur an Struktur.'},
    {key:'repair', name:'TechRepair Pro', icon:'🔧', price:6000,
      story:'Zwei Konkurrenten haben den Preis unterboten. Trotzdem: gute Bewertungen und treue Kundschaft sind noch da.'},
    {key:'market', name:'GreenGrocer Markt', icon:'🥦', price:12000,
      story:'Hohe Einkaufspreise haben die Marge aufgefressen. Mit besserem Einkauf und Werbung ist viel Potenzial drin.'},
    {key:'gym', name:'FitFabrik Gym', icon:'🏋️', price:25000,
      story:'Nach Corona blieben die Mitglieder weg. Die Geräte sind noch gut, aber ohne Marketing bleibt das Studio leer.'},
    {key:'studio', name:'Pixel Studio', icon:'🎨', price:45000,
      story:'Die Werbeagentur verlor ihren größten Kunden. Das Team ist top, es fehlt nur an neuen Aufträgen.'},
    {key:'autohaus', name:'Autohaus Stern', icon:'🚗', price:80000,
      story:'Der Gründer geht in Rente, die Kinder wollen nicht übernehmen. Gute Lage, aber die Verkäufer sind unmotiviert.'},
    {key:'hotel', name:'Hotel Seeblick', icon:'🏨', price:150000,
      story:'Traumlage am See, aber veraltete Zimmer und schlechte Online-Bewertungen. Mit Personal und Ausbau eine Goldgrube.'},
    {key:'logistik', name:'Logistik Nord GmbH', icon:'🚚', price:300000,
      story:'Ein insolventer Spediteur mit Lagerhallen und Fuhrpark. Riskant und teuer – aber das größte Geschäft auf dem Markt.'},
    {key:'gastro', name:'Burger-Kette „Smash Bros.“', icon:'🍔', price:1500000,
      story:'Zwölf Filialen, aber jede kocht ihr eigenes Süppchen. Wer Struktur reinbringt, baut ein Imperium.'},
    {key:'tech', name:'Tech-Startup NovaAI', icon:'🤖', price:4000000,
      story:'Geniales Produkt, chaotisches Management. Die Investoren sind abgesprungen – jetzt kannst du übernehmen.'},
    {key:'immo', name:'Immobilienfirma Skyline', icon:'🏙️', price:10000000,
      story:'Hunderte Wohnungen, viele leer und renovierungsbedürftig. Langsam, teuer – und am Ende eine Gelddruckmaschine.'},
    {key:'airline', name:'Airline SkyWings', icon:'✈️', price:25000000,
      story:'Eine angeschlagene Fluggesellschaft kurz vor der Pleite. Das größte Risiko im Spiel – und der größte Gewinn, wenn du sie rettest.'}
  ];
  // Mitarbeiter: Werte als Anteil vom Kaufpreis (P) pro Spieltag
  const BIZ_STAFF = [
    {key:'aushilfe', icon:'🧑', name:'Aushilfe',  rev:0.0009, wage:0.0003, hire:0.01, minLevel:1, max:99, desc:'Günstig, kleiner Umsatz-Plus.'},
    {key:'fach',     icon:'👷', name:'Fachkraft', rev:0.0020, wage:0.0008, hire:0.03, minLevel:2, max:99, desc:'Mehr Umsatz pro Kopf. Ab Level 2.'},
    {key:'manager',  icon:'🧑‍💼', name:'Manager',  rev:0.0070, wage:0.0025, hire:0.10, minLevel:3, max:1,  desc:'Großer Umsatz-Plus, erledigt Kundenwünsche automatisch (+12 Fortschritt, +1 % Reputation pro Tag). Ab Level 3, max. 1.'}
  ];
  const BIZ_UPGRADES = [
    {key:'flaeche', icon:'🏗️', name:'Größere Fläche',      costF:0.06, desc:'+1 Platz für Mitarbeiter'},
    {key:'equip',   icon:'🛠️', name:'Bessere Ausstattung', costF:0.05, desc:'+8 % Umsatz'},
    {key:'digital', icon:'🖥️', name:'Online-Shop & Kasse', costF:0.04, desc:'+6 % Umsatz'},
    {key:'einkauf', icon:'🤝', name:'Einkauf & Verträge',  costF:0.03, desc:'−8 % Lohnkosten'}
  ];
  const BIZ_UPG_MAX = 5, BIZ_BASE_SLOTS = 2;
  const BUYERS = ['Investor Marcus Vogel','Risikokapitalgeberin Elena Cross','Unternehmerin Sophie Lang','Milliardär Tom Ricci','Family Office Nordwind','Beteiligungsfonds Atlas Capital'];

  const WISH_COOLDOWN_MS = 12000;
  const GAME_HOUR_MS = 25000; // 1 Spielstunde = 25 echte Sekunden → 1 Tag = 10 Min (Tag 5 Min, Nacht 5 Min)
  let gameHour = 0, gameDay = 0, daysSinceLastCoupon = 0, lastHourAt = Date.now();
  const ADVISOR_PLANS = [
    {days:30,  label:'1 Monat',  cost:80,  f:0.02},
    {days:180, label:'6 Monate', cost:400, f:0.08},
    {days:360, label:'12 Monate', cost:650, f:0.13}
  ];
  const AD_PLANS = [
    {days:30,  label:'1 Monat',  cost:60,  f:0.03, boost:20},
    {days:180, label:'6 Monate', cost:280, f:0.12, boost:32},
    {days:360, label:'12 Monate', cost:480, f:0.20, boost:45}
  ];
  function bizPlanCost(plan, biz){ return Math.max(plan.cost, Math.round(bizP(biz)*plan.f)); }
  const BIZ_EVENTS = [
    {icon:'📦', title:'Lieferengpass!', text:'Ein Lieferant hat Probleme. Zahlst du für Express-Lieferung, um Kunden nicht zu verlieren?',
      amt:biz=>Math.max(30, Math.round(bizP(biz)*0.01)), yes:'Express zahlen ({amt})', no:'Abwarten',
      applyYes:(biz,a)=>{ if(money>=a){ money=Math.round((money-a)*100)/100; logTx(-a, biz.name+': Express-Lieferung'); biz.rep=Math.min(100,biz.rep+5); } },
      applyNo:biz=>{ biz.rep=Math.max(0,biz.rep-8); }},
    {icon:'⭐', title:'Kundenbeschwerde', text:'Ein Kunde ist unzufrieden und droht mit einer schlechten Bewertung. Bietest du eine Entschädigung an?',
      amt:biz=>Math.max(20, Math.round(bizP(biz)*0.006)), yes:'Entschädigung ({amt})', no:'Ignorieren',
      applyYes:(biz,a)=>{ if(money>=a){ money=Math.round((money-a)*100)/100; logTx(-a, biz.name+': Entschädigung'); biz.rep=Math.min(100,biz.rep+6); } },
      applyNo:biz=>{ biz.rep=Math.max(0,biz.rep-12); }},
    {icon:'📈', title:'Investoren-Angebot', text:'Ein Investor bietet dir {amt} für 10 % Unternehmensanteile. Annehmen?',
      amt:biz=>Math.round(bizValuation(biz)*0.12), yes:'Annehmen', no:'Ablehnen',
      applyYes:(biz,a)=>{ if(biz.ownership-10>=20){ biz.ownership-=10; money=Math.round((money+a)*100)/100; logTx(a, randItem(BUYERS)+' investiert in '+biz.name); } },
      applyNo:biz=>{}},
    {icon:'🕵️', title:'Steuerprüfung', text:'Das Finanzamt kündigt eine Prüfung an. Ohne Steuerberater drohen empfindliche Strafen!',
      amt:biz=>Math.max(60, Math.round(bizP(biz)*0.015)), yes:'Anwalt engagieren ({amt})', no:'Risiko eingehen',
      applyYes:(biz,a)=>{ if(money>=a){ money=Math.round((money-a)*100)/100; logTx(-a, biz.name+': Anwaltskosten'); } },
      applyNo:biz=>{ if(!biz.hasAdvisor){ const fine=Math.round(bizValuation(biz)*0.12*100)/100; money=Math.round(Math.max(0,money-fine)*100)/100; logTx(-fine, biz.name+': Steuerstrafe'); biz.rep=Math.max(0,biz.rep-15); } else { biz.rep=Math.min(100,biz.rep+5); } }},
    {icon:'🎉', title:'Viraler Moment', text:'Ein Social-Media-Post über dein Unternehmen geht viral! Nutzt du den Schwung mit einer Rabattaktion?',
      amt:biz=>Math.max(25, Math.round(bizP(biz)*0.008)), yes:'Rabattaktion ({amt})', no:'Nichts tun',
      applyYes:(biz,a)=>{ if(money>=a){ money=Math.round((money-a)*100)/100; logTx(-a, biz.name+': Rabattaktion'); biz.progress+=20; biz.rep=Math.min(100,biz.rep+10); checkLevelUp(biz); } },
      applyNo:biz=>{}},
    {icon:'🧑‍🍳', title:'Mitarbeiter will mehr Gehalt', text:'Ein Angestellter droht zu kündigen. Zahlst du einen Bonus, damit er bleibt?',
      amt:biz=>Math.max(40, Math.round(bizP(biz)*0.01)), yes:'Bonus zahlen ({amt})', no:'Gehen lassen',
      applyYes:(biz,a)=>{ if(money>=a){ money=Math.round((money-a)*100)/100; logTx(-a, biz.name+': Mitarbeiter-Bonus'); biz.rep=Math.min(100,biz.rep+3); } },
      applyNo:biz=>{ bizEnsure(biz); const r=['aushilfe','fach'].find(k=>biz.staff[k]>0); if(r){ biz.staff[r]--; showToast('👋 Ein Mitarbeiter hat '+biz.name+' verlassen'); } else biz.rep=Math.max(0,biz.rep-5); }}
  ];
  let bizEventQueue=[];

  function bizProgressNeeded(biz){ return 240 + (biz.level-1)*150; }
  function bizP(biz){ const t=BUSINESS_TEMPLATES.find(t=>t.key===biz.key); return t ? t.price : 1000; }
  function bizEnsure(biz){
    if(!biz.staff) biz.staff={aushilfe:0, fach:0, manager:0};
    if(!biz.upg) biz.upg={flaeche:0, equip:0, digital:0, einkauf:0};
    if(biz.invested==null) biz.invested=0;
  }
  function bizSlots(biz){ bizEnsure(biz); return BIZ_BASE_SLOTS + biz.upg.flaeche; }
  function bizStaffCount(biz){ bizEnsure(biz); return BIZ_STAFF.reduce((n,r)=>n+(biz.staff[r.key]||0),0); }
  function bizRevMult(biz, withAds){
    bizEnsure(biz);
    let m=(1+(biz.level-1)*0.25)*(0.6+biz.rep/250)*(1+biz.upg.equip*0.08)*(1+biz.upg.digital*0.06);
    if(withAds && biz.adDaysLeft>0) m*=(1+biz.adBoost/100);
    return m;
  }
  function bizWageFactor(biz){ bizEnsure(biz); return 1-biz.upg.einkauf*0.08; }
  // Tagesrechnung (100 % der Firma). Dein Anteil = net × ownership.
  function bizParts(biz, noAds){
    bizEnsure(biz); const P=bizP(biz);
    let raw=P*0.007; BIZ_STAFF.forEach(r=>{ raw+=P*r.rev*(biz.staff[r.key]||0); });
    const gross=raw*bizRevMult(biz, !noAds);
    let wages=0; BIZ_STAFF.forEach(r=>{ wages+=P*r.wage*(biz.staff[r.key]||0); });
    wages*=bizWageFactor(biz);
    const profit=gross-wages;
    const tax=(biz.hasAdvisor && profit>0) ? profit*0.19 : 0;
    return {gross, wages, tax, net:profit-tax};
  }
  function bizValuation(biz){
    const P=bizP(biz), p=bizParts(biz, true);
    return Math.round(P*(0.5+0.1*biz.level)*(0.6+biz.rep/250) + (biz.invested||0)*0.6 + Math.max(0,p.gross-p.wages)*12);
  }
  function bizDailyGross(biz){ return Math.round(bizParts(biz).gross*100)/100; }
  function bizDailyNet(biz){ return Math.round(bizParts(biz).net*biz.ownership/100*100)/100; }
  // Grobe Schätzung: voll ausgebaut, Level 5, 100 % Reputation, Steuerberater, ohne Werbung
  function bizPotential(price){
    const raw=price*(0.007+0.007+(BIZ_BASE_SLOTS+BIZ_UPG_MAX-1)*0.002);
    const gross=raw*2.0*1.0*1.4*1.3, wages=price*(0.0025+(BIZ_BASE_SLOTS+BIZ_UPG_MAX-1)*0.0008)*0.6;
    return Math.round((gross-wages)*0.81);
  }
  const fmtEuro0 = n=>Math.round(n).toLocaleString('de-DE')+' €';

  function queueBizEvent(biz){
    const template=randItem(BIZ_EVENTS);
    bizEventQueue.push({biz, template});
    showNextBizEvent();
  }
  function showNextBizEvent(){
    if(bizEventQueue.length===0 || focusBusy()) return;
    if(!el('bizEventScreen').classList.contains('hidden')) return;
    const item = bizEventQueue[0], {biz, template} = item;
    if(item.amt==null) item.amt = template.amt ? template.amt(biz) : 0;
    const a=fmtEuro0(item.amt);
    el('bizEventIcon').textContent=template.icon;
    el('bizEventBiz').textContent=biz.icon+' '+biz.name;
    el('bizEventText').textContent=template.text.replace('{amt}', a);
    el('bizEventYesBtn').textContent=template.yes.replace('{amt}', a);
    el('bizEventNoBtn').textContent=template.no;
    el('bizEventScreen').classList.remove('hidden');
  }
  function resolveBizEvent(accepted){
    const item=bizEventQueue.shift(); if(!item) return;
    const {biz, template}=item;
    if(accepted) template.applyYes(biz, item.amt||0); else template.applyNo(biz, item.amt||0);
    updateHud();
    if(currentApp==='business' && currentBusinessId===biz.id) renderBusinessDetail();
    el('bizEventScreen').classList.add('hidden');
    setTimeout(showNextBizEvent, 400);
  }
  el('bizEventYesBtn').addEventListener('click', ()=>resolveBizEvent(true));
  el('bizEventNoBtn').addEventListener('click', ()=>resolveBizEvent(false));

  let dayInterval=null;
  function advanceGameDay(){
    gameDay++;
    ownedBusinesses.forEach(biz=>{
      bizEnsure(biz);
      const p=bizParts(biz), bx=evMoneyMult();
      // 2X Money: Umsatz doppelt, Löhne und Steuerberater-Anteil bleiben normal
      let net = bx>1 ? (p.gross*bx - p.wages - p.tax) : p.net;
      net = Math.round(net*biz.ownership/100*100)/100;
      if(net>0){ money=Math.round((money+net)*100)/100; logTx(net, biz.name+' Tageseinkommen'+(bx>1?' (2X)':'')); }
      else if(net<0){ const loss=Math.min(money, -net); money=Math.round((money-loss)*100)/100; if(loss>0) logTx(-loss, biz.name+' Verlust (Löhne)'); }
      if(biz.staff.manager>0){ biz.progress+=12; biz.rep=Math.min(100, biz.rep+1); checkLevelUp(biz); }
      if(biz.hasAdvisor){ biz.advisorDaysLeft--; if(biz.advisorDaysLeft<=0){ biz.hasAdvisor=false; showToast('👔 Steuerberater-Vertrag bei '+biz.name+' abgelaufen'); } }
      if(biz.adDaysLeft>0){ biz.adDaysLeft--; if(biz.adDaysLeft<=0){ biz.adBoost=0; showToast('📢 Werbekampagne bei '+biz.name+' beendet'); } }
      biz.daysToEvent--;
      if(biz.daysToEvent<=0){ queueBizEvent(biz); biz.daysToEvent=3+Math.floor(Math.random()*3); }
      if(!(biz.staff.manager>0) && !(biz.adDaysLeft>0) && biz.rep>20) biz.rep=Math.max(20, biz.rep-1); // ohne Manager & Werbung sinkt der Ruf
    });
    infDayTick();
    musDayTick();
    taxDayTick();
    try{ reDayTick(); }catch(e){}
    daysSinceLastCoupon++;
    if(daysSinceLastCoupon>=15){
      daysSinceLastCoupon=0;
      if(!shippingCoupon){ shippingCoupon={pct:40}; showToast('🎟️ Neuer 40% Versand-Coupon erhalten! (ImportHub)'); }
    }
    updateHud();
    if(currentApp==='business') renderBusinessDetail();
    if(currentApp==='weg') renderWeg();
    if(currentApp==='influencer') renderInfHome();
    if(currentApp==='import') renderCart();
  }
  function startDayTicker(){
    clearInterval(dayInterval);
    lastHourAt=Date.now();
    dayInterval=setInterval(()=>{
      gameHour++; lastHourAt=Date.now();
      if(gameHour>=24){ gameHour=0; advanceGameDay(); }
    }, GAME_HOUR_MS);
  }

  function renderHomeBusinessIcons(){
    const section=el('bizIconSection'), grid=el('bizIconGrid');
    grid.innerHTML='';
    if(ownedBusinesses.length===0){ section.classList.add('hidden'); return; }
    section.classList.remove('hidden');
    ownedBusinesses.forEach(biz=>{
      const btn=document.createElement('button'); btn.className='appIcon';
      btn.innerHTML='<div class="glyph g-biz">'+biz.icon+'</div><div class="lbl">'+biz.name+'</div>';
      btn.addEventListener('click', ()=>openBusiness(biz.id));
      grid.appendChild(btn);
    });
  }

  function renderWeg(){
    const totalDay=ownedBusinesses.reduce((s,b)=>s+bizDailyNet(b),0);
    const totalVal=ownedBusinesses.reduce((s,b)=>s+bizValuation(b)*b.ownership/100,0);
    el('wegSummary').innerHTML='<div><div class="ws1">Gewinn aller Firmen</div><div class="ws2">'+fmtEuro0(totalDay)+' / Tag</div></div>'+
      '<div class="ws3">'+ownedBusinesses.length+(ownedBusinesses.length===1?' Firma':' Firmen')+'<br>Wert: '+fmtEuro0(totalVal)+'</div>';
    const owned=el('ownedBizList'); owned.innerHTML='';
    if(ownedBusinesses.length===0){ owned.innerHTML='<p style="opacity:.7; font-size:12px;">Noch kein Unternehmen gekauft.</p>'; }
    ownedBusinesses.forEach(biz=>{
      const row=document.createElement('div'); row.className='ownedBizRow';
      row.innerHTML='<div class="obIcon">'+biz.icon+'</div><div class="obInfo"><b>'+biz.name+'</b><br>Level '+biz.level+'/5 · 👥 '+bizStaffCount(biz)+' · <span style="color:#8be08a; font-weight:bold;">'+fmtEuro0(bizDailyNet(biz))+'/Tag</span></div>';
      const btn=document.createElement('button'); btn.textContent='Verwalten';
      btn.style.cssText='background:var(--mustard); color:var(--night); border:none; padding:7px 12px; border-radius:14px; font-weight:bold; font-size:11.5px;';
      btn.addEventListener('click', ()=>openBusiness(biz.id));
      row.appendChild(btn); owned.appendChild(row);
    });

    const market=el('wegMarket'); market.innerHTML='';
    BUSINESS_TEMPLATES.forEach(tmpl=>{
      const alreadyOwned = ownedBusinesses.some(b=>b.key===tmpl.key);
      const card=document.createElement('div'); card.className='bizCard';
      card.innerHTML='<div class="bTitle">'+tmpl.icon+' '+tmpl.name+'</div><div class="bStory">'+tmpl.story+'</div><div class="bMeta"><div class="bPrice">'+fmtEuro0(tmpl.price)+'</div><div class="bPot">voll ausgebaut bis ~'+fmtEuro0(bizPotential(tmpl.price))+'/Tag</div></div>';
      const btn=document.createElement('button'); btn.className='btn'; btn.style.cssText='width:100%; padding:10px; font-size:13px;';
      if(alreadyOwned){ btn.textContent='Bereits gekauft'; btn.disabled=true; }
      else { btn.textContent='Kaufen'; btn.disabled = money<tmpl.price;
        btn.addEventListener('click', ()=>{
          spend(tmpl.price, 'Unternehmenskauf: '+tmpl.name, ()=>{
            ownedBusinesses.push({id:Math.random().toString(36).slice(2), key:tmpl.key, name:tmpl.name, icon:tmpl.icon,
              level:1, progress:0, rep:45, ownership:100, hasAdvisor:false, advisorDaysLeft:0, adBoost:0, adDaysLeft:0,
              daysToEvent:4+Math.floor(Math.random()*3), lastWishTime:0,
              staff:{aushilfe:0, fach:0, manager:0}, upg:{flaeche:0, equip:0, digital:0, einkauf:0}, invested:0});
            renderWeg(); renderHomeBusinessIcons(); sfxWin();
          }, null, {noBonus:true});
        });
      }
      card.appendChild(btn); market.appendChild(card);
    });
  }

  el('bizBackBtn').addEventListener('click', ()=>openApp(isAppUnlocked('weg') ? 'weg' : 'home'));
  function openBusiness(id){
    currentBusinessId=id;
    openApp('business');
  }
  function getCurrentBiz(){ return ownedBusinesses.find(b=>b.id===currentBusinessId); }

  function checkLevelUp(biz){
    while(biz.level<5 && biz.progress>=bizProgressNeeded(biz)){
      biz.progress-=bizProgressNeeded(biz); biz.level++;
      showToast('🎉 '+biz.name+' ist jetzt Level '+biz.level+'!');
    }
    if(biz.level>=5) biz.progress=Math.min(biz.progress, bizProgressNeeded(biz));
  }

  function renderBusinessDetail(){
    const biz=getCurrentBiz(); if(!biz) return;
    el('bizHeaderTitle').textContent=biz.icon+' '+biz.name;
    el('bizLevel').textContent=biz.level+' / 5';
    const needed=bizProgressNeeded(biz);
    el('bizProgFill').style.width=(biz.level>=5 ? 100 : Math.min(100,(biz.progress/needed)*100))+'%';
    el('bizProgFill').style.background = biz.level>=5 ? 'var(--gold)' : 'linear-gradient(90deg,var(--flame),var(--gold))';
    el('bizRep').innerHTML = biz.rep>=60 ? '<span class="badgeGood">'+biz.rep+'%</span>' : '<span class="badgeBad">'+biz.rep+'%</span>';
    el('bizOwnership').textContent = biz.ownership+'%';

    bizEnsure(biz);
    const parts=bizParts(biz), P=bizP(biz);
    el('bizValuation').textContent = fmtEuro0(bizValuation(biz));
    el('bizDailyNet').textContent = fmtEuro0(bizDailyNet(biz))+' /Tag';
    el('bizDailyGrid').innerHTML =
      '<span>Umsatz</span><span>+'+fmtEuro0(parts.gross)+'</span>'+
      '<span>Löhne</span><span>−'+fmtEuro0(parts.wages)+'</span>'+
      '<span>Steuer (Berater)</span><span>'+(biz.hasAdvisor?'−'+fmtEuro0(parts.tax):'0 €')+'</span>'+
      '<span>Dein Anteil</span><span>'+biz.ownership+' %</span>';
    let breakdown = biz.hasAdvisor ? '' : '⚠️ Ohne Steuerberater: keine Steuer, aber Risiko bei Prüfungen. ';
    if(biz.adDaysLeft>0) breakdown += '📢 Werbe-Boost +'+biz.adBoost+' % aktiv.';
    el('bizDailyBreakdown').textContent = breakdown;

    // Mitarbeiter
    const slots=bizSlots(biz), used=bizStaffCount(biz), mult=bizRevMult(biz,true), wf=bizWageFactor(biz);
    el('bizSlotText').textContent=used+' / '+slots;
    el('bizSlotBar').innerHTML=Array.from({length:slots},(_,i)=>'<span class="'+(i<used?'on':'')+'"></span>').join('');
    const sl=el('bizStaffList'); sl.innerHTML='';
    BIZ_STAFF.forEach(r=>{
      const cnt=biz.staff[r.key]||0, hireCost=Math.round(P*r.hire);
      const card=document.createElement('div'); card.className='bizStaff';
      card.innerHTML='<div class="sTop"><div class="sIco">'+r.icon+'</div><div class="sInfo"><b>'+r.name+'</b><br>'+r.desc+'<br>'+
        '<span class="badgeGood">+'+fmtEuro0(P*r.rev*mult)+' Umsatz</span> · Lohn −'+fmtEuro0(P*r.wage*wf)+' pro Tag</div><div class="sCount">×'+cnt+'</div></div>';
      const btns=document.createElement('div'); btns.className='sBtns';
      const fire=document.createElement('button'); fire.className='sFire'; fire.textContent='Entlassen'; fire.disabled=cnt<1;
      fire.onclick=()=>{ biz.staff[r.key]--; sfxTap(); renderBusinessDetail(); renderWeg(); };
      const hire=document.createElement('button'); hire.className='sHire';
      let block='';
      if(biz.level<r.minLevel) block='Ab Level '+r.minLevel;
      else if(cnt>=r.max) block='Maximum erreicht';
      else if(used>=slots) block='Keine Plätze frei';
      hire.textContent = block || ('Einstellen · '+fmtEuro0(hireCost));
      hire.disabled = !!block || money<hireCost;
      hire.onclick=()=>{
        spend(hireCost, biz.name+': '+r.name+' eingestellt', ()=>{
          biz.staff[r.key]=(biz.staff[r.key]||0)+1; biz.progress+=5; checkLevelUp(biz);
          renderBusinessDetail(); renderWeg(); sfxCoin(); showToast(r.icon+' '+r.name+' eingestellt!');
        });
      };
      btns.appendChild(fire); btns.appendChild(hire); card.appendChild(btns); sl.appendChild(card);
    });

    // Ausbau
    const ul=el('bizUpgList'); ul.innerHTML='';
    BIZ_UPGRADES.forEach(u=>{
      const lvl=biz.upg[u.key]||0, cost=Math.round(P*u.costF*(lvl+1));
      const row=document.createElement('div'); row.className='taskRow';
      row.innerHTML='<div style="font-size:24px;">'+u.icon+'</div><div class="tInfo"><b>'+u.name+'</b> <span class="upgDots">'+'●'.repeat(lvl)+'<span class="off">'+'●'.repeat(BIZ_UPG_MAX-lvl)+'</span></span><br>'+u.desc+' pro Stufe</div>';
      const b=document.createElement('button');
      if(lvl>=BIZ_UPG_MAX){ b.textContent='MAX'; b.disabled=true; }
      else { b.textContent=fmtEuro0(cost); b.disabled=money<cost;
        b.onclick=()=>{ spend(cost, biz.name+': '+u.name+' Stufe '+(lvl+1), ()=>{
          biz.upg[u.key]=lvl+1; biz.invested=(biz.invested||0)+cost; biz.progress+=10; checkLevelUp(biz);
          renderBusinessDetail(); renderWeg(); sfxWin(); showToast(u.icon+' '+u.name+' → Stufe '+(lvl+1));
        }); };
      }
      row.appendChild(b); ul.appendChild(row);
    });

    // Kundenwunsch mit Cooldown
    const wishBtn=el('wishTaskBtn');
    const remain = biz.lastWishTime ? WISH_COOLDOWN_MS-(Date.now()-biz.lastWishTime) : 0;
    if(remain>0){
      wishBtn.disabled=true; wishBtn.textContent='⏳ '+Math.ceil(remain/1000)+'s';
      clearTimeout(wishBtn._t);
      wishBtn._t=setTimeout(()=>{ if(currentApp==='business' && currentBusinessId===biz.id) renderBusinessDetail(); }, remain+80);
    } else {
      wishBtn.disabled=false; wishBtn.textContent='Erledigen';
    }
    wishBtn.onclick=()=>{
      if(biz.lastWishTime && Date.now()-biz.lastWishTime<WISH_COOLDOWN_MS) return;
      biz.lastWishTime=Date.now();
      biz.progress+=8; biz.rep=Math.min(100,biz.rep+3);
      checkLevelUp(biz);
      renderBusinessDetail(); renderWeg(); sfxCoin();
    };

    // Steuerberater-Pläne
    el('advisorStatus').innerHTML = biz.hasAdvisor
      ? '<span class="badgeGood">Aktiv – noch '+biz.advisorDaysLeft+' Tage</span>'
      : '<span class="badgeBad">Kein Steuerberater</span>';
    const advisorRow=el('advisorPlans'); advisorRow.innerHTML='';
    ADVISOR_PLANS.forEach(plan=>{
      const btn=document.createElement('button'); const pc=bizPlanCost(plan,biz);
      btn.innerHTML=plan.label+'<span class="planCost">'+fmtEuro0(pc)+'</span>';
      btn.disabled = money<pc;
      btn.addEventListener('click', ()=>{
        spend(pc, biz.name+': Steuerberater ('+plan.label+')', ()=>{
          biz.hasAdvisor=true; biz.advisorDaysLeft=plan.days; biz.progress+=15;
          checkLevelUp(biz); renderBusinessDetail(); renderWeg(); sfxCoin();
        });
      });
      advisorRow.appendChild(btn);
    });

    // Werbe-Pläne
    el('adStatus').innerHTML = biz.adDaysLeft>0
      ? '<span class="badgeGood">Aktiv (+'+biz.adBoost+'%) – noch '+biz.adDaysLeft+' Tage</span>'
      : '<span class="badgeBad">Keine Kampagne aktiv</span>';
    const adRow=el('adPlans'); adRow.innerHTML='';
    AD_PLANS.forEach(plan=>{
      const btn=document.createElement('button'); const pc=bizPlanCost(plan,biz);
      btn.innerHTML=plan.label+' (+'+plan.boost+'%)<span class="planCost">'+fmtEuro0(pc)+'</span>';
      btn.disabled = money<pc;
      btn.addEventListener('click', ()=>{
        spend(pc, biz.name+': Werbung ('+plan.label+')', ()=>{
          biz.adDaysLeft=plan.days; biz.adBoost=plan.boost; biz.progress+=20;
          checkLevelUp(biz); renderBusinessDetail(); renderWeg(); sfxCoin();
        });
      });
      adRow.appendChild(btn);
    });

    const invRow=el('invRow'); invRow.innerHTML='';
    [0.02,0.05,0.10,0.25].forEach(f=>{
      const amt=Math.max(30, Math.round(P*f/10)*10);
      const btn=document.createElement('button'); btn.textContent=fmtEuro0(amt);
      btn.disabled = money<amt || biz.level>=5;
      btn.onclick = ()=>{
        if(money<amt) return;
        spend(amt, biz.name+': Kapitaleinlage', ()=>{
          biz.progress+=amt/P*300; biz.invested=(biz.invested||0)+amt;
          checkLevelUp(biz);
          renderBusinessDetail(); renderWeg(); sfxCoin();
        });
      };
      invRow.appendChild(btn);
    });

    const equityRow=el('equitySellRow'); equityRow.innerHTML='';
    [10,20,30].forEach(pct=>{
      const btn=document.createElement('button'); btn.textContent=pct+'% abgeben';
      btn.disabled = biz.ownership-pct<20;
      btn.addEventListener('click', ()=>{
        const payout=Math.round(bizValuation(biz)*pct/100*10)/10;
        const buyer=randItem(BUYERS);
        biz.ownership-=pct; money=Math.round((money+payout)*100)/100;
        logTx(payout, buyer+' investiert in '+biz.name);
        updateHud(); renderBusinessDetail(); renderWeg(); sfxWin();
        showToast('+'+payout.toFixed(2)+'€ von '+buyer);
      });
      equityRow.appendChild(btn);
    });

    const sellBtn=el('sellBizFullBtn');
    sellBtn.disabled = biz.level<3;
    sellBtn.textContent = biz.level<3 ? 'Erst ab Level 3 verkaufbar' : 'Komplett verkaufen für '+fmtEuro0(bizValuation(biz)*biz.ownership/100);
    sellBtn.onclick = ()=>{
      if(biz.level<3) return;
      const payout=Math.round(bizValuation(biz)*biz.ownership/100*10)/10;
      const buyer=randItem(BUYERS);
      money=Math.round((money+payout)*100)/100;
      logTx(payout, biz.name+' verkauft an '+buyer);
      ownedBusinesses=ownedBusinesses.filter(b=>b.id!==biz.id);
      updateHud(); renderHomeBusinessIcons(); sfxWin();
      showToast('🤝 An '+buyer+' verkauft: +'+payout.toFixed(2)+'€');
      openApp('home');
    };
  }

  // ------- Mobile: Autokauf-App -------
  const CAR_MODELS = [
    // Sportwagen (25) — von Hypercar bis Muscle Car
    {key:'chiron', brand:'Bugatti', model:'Chiron', cat:'Sportwagen', icon:'🏎️', price:2800000, ps:1500, z100:2.4, top:420},
    {key:'jesko', brand:'Koenigsegg', model:'Jesko', cat:'Sportwagen', icon:'🏎️', price:3200000, ps:1600, z100:2.5, top:480},
    {key:'huayra', brand:'Pagani', model:'Huayra', cat:'Sportwagen', icon:'🏎️', price:2600000, ps:764, z100:2.8, top:383},
    {key:'p1', brand:'McLaren', model:'P1', cat:'Sportwagen', icon:'🏎️', price:1400000, ps:916, z100:2.8, top:350},
    {key:'laferrari', brand:'Ferrari', model:'LaFerrari', cat:'Sportwagen', icon:'🏎️', price:1600000, ps:963, z100:2.9, top:350},
    {key:'720s', brand:'McLaren', model:'720S', cat:'Sportwagen', icon:'🏎️', price:280000, ps:720, z100:2.9, top:341},
    {key:'296gtb', brand:'Ferrari', model:'296 GTB', cat:'Sportwagen', icon:'🏎️', price:320000, ps:830, z100:2.9, top:330},
    {key:'revuelto', brand:'Lamborghini', model:'Revuelto', cat:'Sportwagen', icon:'🏎️', price:560000, ps:1015, z100:2.5, top:350},
    {key:'gt3rs', brand:'Porsche', model:'911 GT3 RS', cat:'Sportwagen', icon:'🚘', price:240000, ps:525, z100:3.2, top:296},
    {key:'huracan', brand:'Lamborghini', model:'Huracán', cat:'Sportwagen', icon:'🚘', price:220000, ps:640, z100:2.9, top:325},
    {key:'gtr', brand:'Nissan', model:'GT-R', cat:'Sportwagen', icon:'🚘', price:115000, ps:570, z100:2.9, top:315},
    {key:'r8', brand:'Audi', model:'R8', cat:'Sportwagen', icon:'🚘', price:175000, ps:620, z100:3.1, top:331},
    {key:'m4', brand:'BMW', model:'M4 Competition', cat:'Sportwagen', icon:'🚘', price:95000, ps:510, z100:3.9, top:290},
    {key:'z06', brand:'Chevrolet', model:'Corvette Z06', cat:'Sportwagen', icon:'🚘', price:130000, ps:670, z100:2.6, top:314},
    {key:'amggt', brand:'Mercedes-AMG', model:'GT', cat:'Sportwagen', icon:'🚘', price:165000, ps:585, z100:3.2, top:318},
    {key:'db11', brand:'Aston Martin', model:'DB11', cat:'Sportwagen', icon:'🚘', price:210000, ps:630, z100:3.7, top:322},
    {key:'vantage', brand:'Aston Martin', model:'Vantage', cat:'Sportwagen', icon:'🚘', price:150000, ps:665, z100:3.5, top:325},
    {key:'mc20', brand:'Maserati', model:'MC20', cat:'Sportwagen', icon:'🚘', price:220000, ps:630, z100:2.9, top:325},
    {key:'emira', brand:'Lotus', model:'Emira', cat:'Sportwagen', icon:'🚘', price:90000, ps:400, z100:4.3, top:290},
    {key:'hellcat', brand:'Dodge', model:'Challenger SRT Hellcat', cat:'Sportwagen', icon:'🚘', price:85000, ps:717, z100:3.6, top:326},
    {key:'gt500', brand:'Ford', model:'Mustang Shelby GT500', cat:'Sportwagen', icon:'🚘', price:95000, ps:760, z100:3.3, top:290},
    {key:'camaro', brand:'Chevrolet', model:'Camaro ZL1', cat:'Sportwagen', icon:'🚘', price:78000, ps:650, z100:3.5, top:314},
    {key:'supra', brand:'Toyota', model:'GR Supra', cat:'Sportwagen', icon:'🚘', price:68000, ps:387, z100:4.1, top:250},
    {key:'a110', brand:'Alpine', model:'A110', cat:'Sportwagen', icon:'🚘', price:62000, ps:300, z100:4.2, top:250},
    {key:'taycan', brand:'Porsche', model:'Taycan Turbo S', cat:'Sportwagen', icon:'🚘', price:190000, ps:761, z100:2.8, top:260},
    {key:'grss', brand:'Toyota', model:'GR Super Sport', cat:'Sportwagen', icon:'🏎️', price:2200000, ps:1000, z100:2.6, top:330},

    // Familienautos (25) — Kompakt, Limousine, SUV, Van
    {key:'golf', brand:'Volkswagen', model:'Golf 8', cat:'Familienauto', icon:'🚗', price:32000, ps:150, z100:8.5, top:224},
    {key:'astra', brand:'Opel', model:'Astra', cat:'Familienauto', icon:'🚗', price:27000, ps:130, z100:9.2, top:210},
    {key:'focus', brand:'Ford', model:'Focus', cat:'Familienauto', icon:'🚗', price:26500, ps:125, z100:9.5, top:207},
    {key:'corolla', brand:'Toyota', model:'Corolla', cat:'Familienauto', icon:'🚗', price:28000, ps:140, z100:9.1, top:200},
    {key:'octavia', brand:'Skoda', model:'Octavia', cat:'Familienauto', icon:'🚗', price:29500, ps:150, z100:8.5, top:220},
    {key:'a3', brand:'Audi', model:'A3', cat:'Familienauto', icon:'🚗', price:34000, ps:150, z100:8.4, top:216},
    {key:'series3', brand:'BMW', model:'3er Limousine', cat:'Familienauto', icon:'🚗', price:45000, ps:184, z100:7.6, top:230},
    {key:'passat', brand:'Volkswagen', model:'Passat Variant', cat:'Familienauto', icon:'🚗', price:38000, ps:150, z100:8.9, top:216},
    {key:'insignia', brand:'Opel', model:'Insignia', cat:'Familienauto', icon:'🚗', price:33000, ps:145, z100:9.0, top:213},
    {key:'mazda3', brand:'Mazda', model:'3', cat:'Familienauto', icon:'🚗', price:28500, ps:122, z100:10.4, top:196},
    {key:'touran', brand:'Volkswagen', model:'Touran', cat:'Familienauto', icon:'🚙', price:38000, ps:150, z100:9.9, top:199},
    {key:'gle', brand:'Mercedes-Benz', model:'GLE', cat:'Familienauto', icon:'🚙', price:78000, ps:249, z100:6.7, top:234},
    {key:'q7', brand:'Audi', model:'Q7', cat:'Familienauto', icon:'🚙', price:72000, ps:231, z100:7.1, top:235},
    {key:'x5', brand:'BMW', model:'X5', cat:'Familienauto', icon:'🚙', price:75000, ps:265, z100:6.5, top:240},
    {key:'xc90', brand:'Volvo', model:'XC90', cat:'Familienauto', icon:'🚙', price:68000, ps:250, z100:7.8, top:230},
    {key:'tiguan', brand:'Volkswagen', model:'Tiguan', cat:'Familienauto', icon:'🚙', price:42000, ps:150, z100:9.6, top:196},
    {key:'kodiaq', brand:'Skoda', model:'Kodiaq', cat:'Familienauto', icon:'🚙', price:41000, ps:150, z100:9.8, top:198},
    {key:'sorento', brand:'Kia', model:'Sorento', cat:'Familienauto', icon:'🚙', price:47000, ps:194, z100:9.1, top:193},
    {key:'santafe', brand:'Hyundai', model:'Santa Fe', cat:'Familienauto', icon:'🚙', price:46000, ps:198, z100:9.3, top:193},
    {key:'cx5', brand:'Mazda', model:'CX-5', cat:'Familienauto', icon:'🚙', price:36000, ps:165, z100:9.7, top:203},
    {key:'crv', brand:'Honda', model:'CR-V', cat:'Familienauto', icon:'🚙', price:39000, ps:184, z100:9.4, top:196},
    {key:'rav4', brand:'Toyota', model:'RAV4', cat:'Familienauto', icon:'🚙', price:38500, ps:222, z100:8.1, top:180},
    {key:'xtrail', brand:'Nissan', model:'X-Trail', cat:'Familienauto', icon:'🚙', price:37000, ps:158, z100:10.4, top:180},
    {key:'5008', brand:'Peugeot', model:'5008', cat:'Familienauto', icon:'🚐', price:40000, ps:130, z100:11.0, top:188},
    {key:'sharan', brand:'Volkswagen', model:'Sharan', cat:'Familienauto', icon:'🚐', price:44000, ps:150, z100:10.5, top:195},
    {key:'u_noire', brand:'Bugatti', model:'La Voiture Noire „Obsidian“', cat:'Unikate', icon:'💎', price:2500000000, ps:1600, z100:2.3, top:420},
    {key:'u_boat', brand:'Rolls-Royce', model:'Boat Tail „Perlmutt“', cat:'Unikate', icon:'💎', price:4000000000, ps:563, z100:4.9, top:250},
    {key:'u_sp3', brand:'Ferrari', model:'Daytona SP3 „24K Gold“', cat:'Unikate', icon:'💎', price:6000000000, ps:840, z100:2.8, top:340},
    {key:'u_cc850', brand:'Koenigsegg', model:'CC850 „Diamond Weave“', cat:'Unikate', icon:'💎', price:9000000000, ps:1385, z100:2.5, top:450},
    {key:'u_zonda', brand:'Pagani', model:'Zonda „Galaxy“ Einzelstück', cat:'Unikate', icon:'💎', price:15000000000, ps:800, z100:2.9, top:355},
    {key:'u_veneno', brand:'Lamborghini', model:'Veneno „Kebab Royale“', cat:'Unikate', icon:'💎', price:25000000000, ps:750, z100:2.8, top:355},
    {key:'u_divo', brand:'Bugatti', model:'Divo „Madera Crown“', cat:'Unikate', icon:'💎', price:40000000000, ps:1500, z100:2.4, top:380}
  ];
  const CAR_CATEGORIES = ['Sportwagen','Familienauto','Unikate'];
  const DAMAGE_TYPES = [
    {key:'none', label:'Kein Schaden · Scheckheft', sev:'gut', min:0, max:0, weight:35},
    {key:'engine', label:'⚠️ Motorschaden', sev:'schwer', min:0.40, max:0.55, weight:13},
    {key:'gearbox', label:'⚠️ Getriebeschaden', sev:'schwer', min:0.25, max:0.35, weight:13},
    {key:'accident', label:'💥 Unfallschaden (Karosserie)', sev:'mittel', min:0.20, max:0.40, weight:14},
    {key:'rust', label:'🦠 Durchrostung', sev:'mittel', min:0.15, max:0.25, weight:13},
    {key:'electric', label:'🔌 Elektronikdefekt', sev:'leicht', min:0.10, max:0.20, weight:12}
  ];
  const SELLERS = ['Autohaus Nord','Privat: M. Keller','Privat: S. Brand','Autohaus Rheinblick','Privat: J. Ottmann','Premium Cars GmbH','Privat: T. Feldmann','Autowelt Süd'];
  const RIM_STYLES = [{key:'sport',label:'Sport ⚙️'},{key:'chrom',label:'Chrom ✨'},{key:'matt',label:'Mattschwarz ⬛'},{key:'renn',label:'Rennsport 🏁'},{key:'klass',label:'Klassisch 🎩'}];
  const TIRE_STYLES = [{key:'sommer',label:'☀️ Sommerreifen'},{key:'sport',label:'🏁 Sportreifen'},{key:'allwetter',label:'🌦️ Allwetter'},{key:'winter',label:'❄️ Winterreifen'},{key:'offroad',label:'🪨 Offroad'}];
  const COLOR_SWATCHES = ['#e63946','#1d3557','#2a9d8f','#f4a93b','#ffffff','#1c1c1e','#ffd60a','#7b2fd6'];

  let carFeed=[], savedCars=[], carCart=[], garage=[];
  let activeCarCategory='alle';
  let currentCarId=null;

  function weightedPickArr(arr){ const total=arr.reduce((s,x)=>s+x.weight,0); let roll=Math.random()*total; for(const x of arr){ if(roll<x.weight) return x; roll-=x.weight; } return arr[0]; }
  function findCarModel(key){ return CAR_MODELS.find(c=>c.key===key) || ((key&&String(key).slice(0,3)==='om_')?omModelOf(String(key).slice(3)):undefined); }
  // Echte Fotos für einzelne Modelle (sonst Emoji)
  const CAR_IMAGES = {
    gt3rs:'data:image/jpeg;base64,{{asset:images/main-state-gt3rs}}',
    db11:'data:image/jpeg;base64,{{asset:images/main-state-db11}}',
    chiron:'data:image/jpeg;base64,{{asset:images/main-state-chiron}}',
    hellcat:'data:image/jpeg;base64,{{asset:images/main-state-hellcat}}',
    m4:'data:image/jpeg;base64,{{asset:images/main-state-m4}}',
    grss:'data:image/jpeg;base64,{{asset:images/main-state-grss}}',
    a110:'data:image/jpeg;base64,{{asset:images/main-state-a110}}',
    gtr:'data:image/jpeg;base64,{{asset:images/main-state-gtr}}',
    p1:'data:image/jpeg;base64,{{asset:images/main-state-p1}}'
  };
  // Weitere Fotos von Unsplash (werden aus dem Internet geladen – offline erscheint das Emoji)
  const CAR_WEB_PHOTOS = {
    'huayra':'photo-1597935526289-3fb74b52e2ae',
    'laferrari':'photo-1596449560029-25e1bac915d6',
    'huracan':'photo-1657217674164-9cbf85acfc6d',
    'r8':'photo-1603584173870-7f23fdae1b7a',
    'taycan':'photo-1618213221550-c32da08997db',
    'mc20':'photo-1724931109432-375b3edd440b',
    'amggt':'photo-1599767958551-276fcac34484',
    'z06':'photo-1617255148661-afb26d4f933e',
    'vantage':'photo-1608340821332-3a73fadd890c',
    'gt500':'photo-1753475560073-597230a4fd5e',
    'camaro':'photo-1720959807690-4c9542dfe41c',
    'golf':'photo-1655285867371-4ff90c90318c',
    'x5':'photo-1615908397724-6dc711db34a7',
    'gle':'photo-1611168935847-4bf3f7291cde',
    'tiguan':'photo-1655286182008-2a6578c7f487',
    'passat':'photo-1557215121-f6da31003be7',
    'rav4':'photo-1617469767053-d3b523a0b982',
    'octavia':'photo-1673822317394-6fd502a324e6',
    'kodiaq':'photo-1751615713841-6468b0a2441e',
    'sorento':'photo-1693456356273-b0bfab25c4bf',
    'santafe':'photo-1646728502468-06d9c7b3c2c2',
    '5008':'photo-1742811969388-d73cc0413d76',
    'xtrail':'photo-1593912123154-f4c8072e9a02',
    '720s':'photo-1637088500061-32cc39d33a7b',
    '296gtb':'photo-1721139430306-a13f8a6a6d5a',
    'series3':'photo-1647966008754-814349917adf',
    'a3':'photo-1655126673689-d9d0eac9c80e',
    'crv':'photo-1708148246994-b7b3c818090d',
    'jesko':'photo-1698249173956-43c9c3dcd2f3',
    'revuelto':'photo-1570829174962-38c53efc5e5a',
    'emira':'photo-1681758043756-c2f84b1b0629',
    'supra':'photo-1642308400105-b03fe22320ab',
    'astra':'photo-1662253273497-178e41451e43',
    'focus':'photo-1708849894321-2c9bc515df0e',
    'corolla':'photo-1623869675781-80aa31012a5a',
    'insignia':'photo-1590590202163-32abd9ba85cd',
    'mazda3':'photo-1562614528-47b2bcb5ee1c',
    'touran':'photo-1541899481282-d53bffe3c35d',
    'q7':'photo-1622701579527-dcd1bb5fbb9b',
    'xc90':'photo-1629897048514-3dd7414fe72a',
    'cx5':'photo-1743114713466-f12a85992a75',
    'sharan':'photo-1658489199682-b3bccbd21885'
  };
  for(const k in CAR_WEB_PHOTOS){ if(!CAR_IMAGES[k]) CAR_IMAGES[k]='https://images.unsplash.com/'+CAR_WEB_PHOTOS[k]+'?auto=format&fit=crop&crop=entropy&w=640&h=360&q=70'; }
  const carImgFailed=new Set();
  function carPicIsWeb(model){ const src=carImgSrc(model.key); return !!src && src.startsWith('http') && !carImgFailed.has(model.key); }
  function carHasPic(model){ const src=carImgSrc(model.key); return !!src && !carImgFailed.has(model.key); }
  function carPicHtml(model){
    if(!carHasPic(model)) return model.icon;
    const web=carImgSrc(model.key).startsWith('http');
    return '<img src="'+carImgSrc(model.key)+'" alt="'+model.brand+' '+model.model+'"'+(web?' loading="lazy" decoding="async" data-ic="'+model.icon+'" data-car="'+model.key+'"':'')+'>';
  }
  // Bild lädt nicht (z.B. offline) -> Emoji anzeigen
  document.addEventListener('error', e=>{
    const t=e.target;
    if(!t || t.tagName!=='IMG' || !t.dataset) return;
    const d=t.dataset;
    if(!(d.car || d.cloth || d.av || d.hw)) return;
    if(d.next){ const arr=d.next.split('|'); const nx=arr.shift(); if(arr.length) d.next=arr.join('|'); else delete d.next; t.src=nx; return; } // nächste Bildquelle probieren
    if(d.car) carImgFailed.add(d.car); else if(d.cloth) clothImgFailed.add(d.cloth); else if(d.av) avImgFailed.add(d.av); else hwImgFailed.add(d.hw);
    const p=t.parentNode;
    if(d.av && p && typeof COLLABS!=='undefined'){ const c=COLLABS.find(x=>x.name===d.av); if(c){ p.innerHTML=collabIniHtml(c); return; } }
    t.replaceWith(t.dataset.ic||'🚗');
    if(p){
      if(p.classList.contains('grSwatch')) p.style.padding='';
      const cr=p.querySelector('.heroCredit'); if(cr) cr.remove();
    }
  }, true);

  function makeCarListing(){
    const car=randItem(CAR_MODELS.filter(c=>c.cat!=='Unikate'));
    const dmg=weightedPickArr(DAMAGE_TYPES);
    const reduction = dmg.min + Math.random()*(dmg.max-dmg.min);
    const isHyperExpensive = car.price>500000;
    const km = isHyperExpensive ? Math.floor(Math.random()*2000) : Math.floor(Math.random()*(car.cat==='Sportwagen'?70000:180000));
    const year = 2026 - Math.floor(Math.random()*(isHyperExpensive?4:16));
    const price = Math.max(500, Math.round(car.price*(1-reduction)*(1-km/1200000)/100)*100);
    return {id:Math.random().toString(36).slice(2), carKey:car.key, dmg, km, year, price, seller:randItem(SELLERS)};
  }
  function refreshCarFeed(){ carFeed=[0,1,2,3,4,5,6,7,8,9].map(makeCarListing); }

  function showMobileTab(tab){
    document.querySelectorAll('#mobileTabs button').forEach(b=>b.classList.toggle('active', b.dataset.mtab===tab));
    ['feed','saved','cart'].forEach(t=>el('mTab'+t.charAt(0).toUpperCase()+t.slice(1)).classList.toggle('hidden', t!==tab));
    if(tab==='feed') renderCarFeed();
    if(tab==='saved') renderSavedCars();
    if(tab==='cart') renderCarCart();
  }
  document.querySelectorAll('#mobileTabs button').forEach(b=>b.addEventListener('click', ()=>{ showMobileTab(b.dataset.mtab); sfxOpen(); }));

  function renderCarCategoryPills(){
    const pills=el('carCategoryPills'); pills.innerHTML='';
    ['alle',...CAR_CATEGORIES].forEach(cat=>{
      const btn=document.createElement('button'); btn.textContent=cat==='alle'?'Alle':cat;
      btn.className = cat===activeCarCategory ? 'active' : '';
      btn.addEventListener('click', ()=>{ activeCarCategory=cat; renderCarCategoryPills(); renderCarFeed(); });
      pills.appendChild(btn);
    });
  }
  function updateMobileBadges(){
    const sc=el('savedCount'), cc=el('carCartCount');
    if(savedCars.length>0){ sc.textContent=savedCars.length; sc.classList.add('show'); } else sc.classList.remove('show');
    if(carCart.length>0){ cc.textContent=carCart.length; cc.classList.add('show'); } else cc.classList.remove('show');
  }
  function carListingCard(listing, context){
    const car=findCarModel(listing.carKey);
    const card=document.createElement('div'); card.className='carCard';
    const showOld = listing.dmg.key!=='none';
    card.innerHTML =
      '<div class="ccTop">'+
        '<div class="ccImg">'+carPicHtml(car)+'</div>'+
        '<div class="ccInfo">'+
          '<div class="ccTitle">'+car.brand+' '+car.model+'</div>'+
          '<div class="ccMeta">'+listing.year+' · '+listing.km.toLocaleString('de-DE')+' km · '+listing.seller+'</div>'+
          '<div class="ccPriceRow">'+(showOld?'<span class="ccOldPrice">'+car.price.toLocaleString('de-DE')+'€</span>':'')+'<span class="ccPrice">'+listing.price.toLocaleString('de-DE')+'€</span></div>'+
          '<span class="dmgBadge '+listing.dmg.sev+'">'+listing.dmg.label+'</span>'+
          (showOld ? '<div class="ccRepair">🔧 Reparatur in der Garage: ~'+Math.max(100, Math.round((car.price*(1-listing.km/1200000)-listing.price)*0.5/100)*100).toLocaleString('de-DE')+'€</div>' : '')+
        '</div>'+
      '</div><div class="ccActions"></div>';
    const actions=card.querySelector('.ccActions');
    if(context==='feed' || context==='saved'){
      const isSaved = savedCars.some(s=>s.id===listing.id);
      const saveBtn=document.createElement('button'); saveBtn.className='ccSaveBtn'+(isSaved?' saved':''); saveBtn.textContent=isSaved?'❤️ Gemerkt':'🤍 Merken';
      saveBtn.addEventListener('click', ()=>{
        if(isSaved){ savedCars=savedCars.filter(s=>s.id!==listing.id); }
        else savedCars.push(listing);
        updateMobileBadges(); renderCarFeed(); renderSavedCars();
      });
      actions.appendChild(saveBtn);
      const cartBtn=document.createElement('button'); cartBtn.className='ccCartBtn'; cartBtn.textContent='🛒 In den Warenkorb';
      const inCart = carCart.some(c=>c.id===listing.id);
      cartBtn.disabled=inCart; if(inCart) cartBtn.textContent='Im Warenkorb ✓';
      cartBtn.addEventListener('click', ()=>{ carCart.push(listing); updateMobileBadges(); renderCarFeed(); renderSavedCars(); renderCarCart(); sfxCoin(); });
      actions.appendChild(cartBtn);
    } else if(context==='cart'){
      const buyBtn=document.createElement('button'); buyBtn.className='ccBuyBtn'; buyBtn.textContent='Kaufen für '+listing.price.toLocaleString('de-DE')+'€';
      buyBtn.disabled = money<listing.price;
      buyBtn.addEventListener('click', ()=>{
        spend(listing.price, car.brand+' '+car.model+' gekauft', ()=>{
          const marketBase=car.price*(1-listing.km/1200000);
          garage.push({id:Math.random().toString(36).slice(2), carKey:car.key, nickname:car.brand+' '+car.model,
            color:'#e63946', rim:'sport', tire:'sommer', spoiler:false, tuning:0, purchasePrice:listing.price,
            km:listing.km, year:listing.year, marketBase, reduction:Math.max(0, 1-listing.price/marketBase),
            dmgKey:listing.dmg.key, dmgLabel:listing.dmg.label, dmgSev:listing.dmg.sev, repairUntil:0});
          carCart=carCart.filter(c=>c.id!==listing.id);
          savedCars=savedCars.filter(s=>s.id!==listing.id);
          el('garageIcon').classList.remove('hidden');
          updateMobileBadges(); renderCarCart(); sfxWin();
          showToast('🚗 '+car.brand+' '+car.model+' steht jetzt in deiner Garage!');
        });
      });
      const removeBtn=document.createElement('button'); removeBtn.className='ccSaveBtn'; removeBtn.textContent='Entfernen';
      removeBtn.addEventListener('click', ()=>{ carCart=carCart.filter(c=>c.id!==listing.id); updateMobileBadges(); renderCarCart(); });
      actions.appendChild(buyBtn); actions.appendChild(removeBtn);
    }
    return card;
  }
  function renderCarFeed(){
    const list=el('carFeedList'); list.innerHTML='';
    const items = activeCarCategory==='Unikate' ? CAR_MODELS.filter(c=>c.cat==='Unikate').map(c=>({id:'uni_'+c.key, carKey:c.key, dmg:DAMAGE_TYPES[0], km:0, year:2026, price:c.price, seller:'💎 Isla Auktionshaus'})) : activeCarCategory==='alle' ? carFeed : carFeed.filter(l=>findCarModel(l.carKey).cat===activeCarCategory);
    if(items.length===0){ list.innerHTML='<p style="opacity:.7; font-size:12px;">Keine Anzeigen in dieser Kategorie. Lade neue!</p>'; return; }
    items.forEach(l=>list.appendChild(carListingCard(l,'feed')));
  }
  function renderSavedCars(){
    const list=el('carSavedList'); list.innerHTML='';
    el('savedEmptyMsg').style.display = savedCars.length===0 ? 'block':'none';
    savedCars.forEach(l=>list.appendChild(carListingCard(l,'saved')));
  }
  function renderCarCart(){
    const list=el('carCartList'); list.innerHTML='';
    el('cartEmptyMsg2').style.display = carCart.length===0 ? 'block':'none';
    carCart.forEach(l=>list.appendChild(carListingCard(l,'cart')));
    const total=carCart.reduce((s,l)=>s+l.price,0);
    el('carCartTotal').textContent = carCart.length>0 ? 'Gesamt: '+total.toLocaleString('de-DE')+'€' : '';
  }
  el('refreshCarsBtn').addEventListener('click', ()=>{ refreshCarFeed(); renderCarFeed(); });

  // ------- Garage & Customizer -------
  function findOwnedCar(id){ return garage.find(c=>c.id===id); }
  function carTunedPs(car, model){ return Math.round(model.ps*(1+car.tuning*0.15)); }
  const REPAIR_SECONDS = {leicht:30, mittel:60, schwer:120};
  function carDamaged(car){ return !!car.dmgKey && car.dmgKey!=='none'; }
  function carInRepair(car){ return carDamaged(car) && car.repairUntil>0; }
  function carRepairCost(car){ return Math.max(100, Math.round(car.marketBase*car.reduction*0.5/100)*100); }
  function carValueBase(car){
    const hpf = (car.hp==null?100:Math.max(0,Math.min(100,car.hp)));
    const f = 0.5+0.5*hpf/100; // Karosserie-HP senkt den Wert
    if(car.marketBase) return car.marketBase*(carDamaged(car) ? (1-car.reduction) : 1)*f;
    return car.purchasePrice*f;
  }
  const CAR_TUNE_COST=[5000,15000,40000];
  function carTuneSpent(car){ let t=0; for(let i=0;i<(car.tuning||0);i++) t+=CAR_TUNE_COST[i]||0; return t; }
  function carResaleValue(car, model){ return Math.round(carValueBase(car)*0.9 + carTuneSpent(car)*0.6); }
  function carRepairTick(){
    const now=Date.now(); let done=false;
    garage.forEach(car=>{
      if(carInRepair(car) && now>=car.repairUntil){
        car.dmgKey='none'; car.repairUntil=0; done=true;
        showToast('🔧 '+car.nickname+' ist repariert!'); sfxWin();
      }
    });
    if(done){ if(currentApp==='garage') renderGarage(); if(currentApp==='car-detail') renderCarDetail(); }
    document.querySelectorAll('[data-repcd]').forEach(sp=>{
      const car=findOwnedCar(sp.dataset.repcd); if(!car||!carInRepair(car)) return;
      const left=Math.max(0,Math.ceil((car.repairUntil-now)/1000)); sp.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
    });
  }
  function carStateHtml(car){
    if(carInRepair(car)) return '<div class="grState" style="color:#f4d03f;">🔧 In der Werkstatt · noch <span data-repcd="'+car.id+'">…</span></div>';
    if(carDamaged(car)) return '<div class="grState"><span class="dmgBadge '+car.dmgSev+'">'+car.dmgLabel+'</span></div>';
    return '<div class="grState" style="color:#8be08a;">✅ Top Zustand</div>';
  }

  function renderGarage(){
    const list=el('garageList'); list.innerHTML='';
    if(garage.length){
      const ban=document.createElement('div'); ban.className='drvGarageBanner';
      ban.innerHTML = driveUnlocked()
        ? '<span class="ico">🏁</span><div><b>Straßenrennen</b><br>Tippe bei einem Auto auf „Fahren“. 🏆 Highscore: '+driveBest.score.toLocaleString('de-DE')+' · verdient: '+fmtMoney(driveStats.earned)+' €</div>'
        : '<span class="ico">🔒</span><div><b>Straßenrennen</b><br>Mit deinen Autos fahren und Geld sammeln – ab Rebirth '+DRV_REBIRTH+'.</div>';
      list.appendChild(ban);
    }
    el('garageEmptyMsg').style.display = garage.length===0 ? 'block':'none';
    garage.forEach(car=>{
      const model=findCarModel(car.carKey);
      const row=document.createElement('div'); row.className='garageRow';
      row.innerHTML='<div class="grSwatch" style="background:'+car.color+';'+(carHasPic(model)?'padding:2px;':'')+'">'+carPicHtml(model)+'</div>'+
        '<div class="grInfo"><b>'+car.nickname+'</b><br>'+model.brand+' '+model.model+' · '+carTunedPs(car,model)+' PS'+carStateHtml(car)+'<div class="grHp">🛡️ HP '+carHp(car)+'/100'+(car.best?' · 🏆 '+car.best.toLocaleString('de-DE'):'')+'</div></div>';
      const btns=document.createElement('div'); btns.className='grBtns';
      const btn=document.createElement('button'); btn.textContent = carDamaged(car)&&!carInRepair(car) ? '🔧 Reparieren' : 'Anpassen';
      btn.addEventListener('click', ()=>{ currentCarId=car.id; openApp('car-detail'); });
      const drive=document.createElement('button'); drive.className='grDrive'+(driveUnlocked()?'':' locked');
      drive.textContent = driveUnlocked() ? '🏁 Fahren' : '🔒 Fahren';
      drive.addEventListener('click', ()=>openDrive(car.id));
      btns.appendChild(drive); btns.appendChild(btn); row.appendChild(btns); list.appendChild(row);
    });
  }

  function renderCarDetail(){
    const car=findOwnedCar(currentCarId); if(!car) return;
    const model=findCarModel(car.carKey);
    el('carHero').style.background='radial-gradient(circle at 30% 20%, '+car.color+'cc, '+car.color+'55)';
    el('carHeroEmoji').innerHTML=carPicHtml(model)+(carPicIsWeb(model)?'<div class="heroCredit">📷 Foto: Unsplash</div>':'');
    el('carHeroSpoiler').textContent = car.spoiler ? '🪽' : '';
    el('carHeroName').textContent=car.nickname;
    el('carHeroModel').textContent=model.brand+' '+model.model;
    el('statPs').textContent=carTunedPs(car,model)+' PS';
    el('stat0100').textContent=model.z100+'s';
    el('statTop').textContent=model.top+' km/h';
    el('statResale').textContent=carResaleValue(car,model).toLocaleString('de-DE')+'€';

    const rb=el('carRepairBox');
    if(carInRepair(car)){
      rb.innerHTML='<div class="rbRow"><span>Status</span><b style="color:#f4d03f;">🔧 Wird repariert</b></div><div class="rbRow"><span>Fertig in</span><b data-repcd="'+car.id+'">…</b></div><div style="opacity:.75;">Während der Reparatur kannst du das Auto nicht verkaufen.</div>';
    } else if(carDamaged(car)){
      const cost=carRepairCost(car), after=Math.round(car.marketBase*0.9*(0.5+0.5*carHp(car)/100) + carTuneSpent(car)*0.6);
      rb.innerHTML='<div class="rbRow"><span>Schaden</span><span class="dmgBadge '+car.dmgSev+'" style="margin:0;">'+car.dmgLabel+'</span></div>'+
        '<div class="rbRow"><span>Reparaturkosten</span><b>'+cost.toLocaleString('de-DE')+'€</b></div>'+
        '<div class="rbRow"><span>Dauer</span><b>'+(REPAIR_SECONDS[car.dmgSev]||60)+' Sek.</b></div>'+
        '<div class="rbRow"><span>Wert danach</span><b class="badgeGood">'+after.toLocaleString('de-DE')+'€</b></div>';
      const b=document.createElement('button'); b.className='btn gold'; b.textContent='🔧 Jetzt reparieren ('+cost.toLocaleString('de-DE')+'€)';
      b.disabled=money<cost;
      b.onclick=()=>{ spend(cost, car.nickname+': Reparatur', ()=>{ car.repairUntil=Date.now()+(REPAIR_SECONDS[car.dmgSev]||60)*1000; renderCarDetail(); renderGarage(); sfxCoin(); showToast('🔧 '+car.nickname+' ist in der Werkstatt'); }); };
      rb.appendChild(b);
    } else {
      rb.innerHTML='<div class="rbRow" style="margin:0;"><span>Zustand</span><b class="badgeGood">✅ Kein Schaden</b></div>';
    }

    { const hp=carHp(car), cost=carHpRepairCost(car);
      const hb=document.createElement('div'); hb.style.marginTop='10px';
      hb.innerHTML='<div class="rbRow"><span>🛡️ Karosserie-HP</span><b>'+hp+' / 100</b></div><div class="hpRepairRow"><div class="drvHpBar"><div class="drvHpFill'+(hp<30?' low':hp<60?' mid':'')+'" style="width:'+hp+'%"></div></div></div>'+
        '<div style="opacity:.7; margin-top:6px;">HP sinkt bei Unfällen im Straßenrennen. Weniger HP = weniger Wert und weniger Geld pro Coin.</div>';
      if(hp<100){ const b=document.createElement('button'); b.className='btn'; b.textContent='🛠️ Ausbeulen & lackieren ('+fmtMoney(cost)+' €)'; b.disabled=money<cost;
        b.onclick=()=>spend(cost, car.nickname+': Karosserie repariert', ()=>{ car.hp=100; renderCarDetail(); renderGarage(); sfxWin(); showToast('🛠️ '+car.nickname+' ist wieder bei 100 HP'); });
        hb.appendChild(b); }
      rb.appendChild(hb); }
    el('carNameInput').value=car.nickname;
    el('carColorInput').value=car.color;

    const swRow=el('carSwatchRow'); swRow.innerHTML='';
    COLOR_SWATCHES.forEach(c=>{
      const sw=document.createElement('button'); sw.className='sw'; sw.style.background=c; sw.type='button';
      sw.addEventListener('click', ()=>{ car.color=c; renderCarDetail(); });
      swRow.appendChild(sw);
    });

    const rimRow=el('rimPickRow'); rimRow.innerHTML='';
    RIM_STYLES.forEach(r=>{
      const btn=document.createElement('button'); btn.textContent=r.label; btn.className = car.rim===r.key?'active':'';
      btn.addEventListener('click', ()=>{ car.rim=r.key; renderCarDetail(); });
      rimRow.appendChild(btn);
    });
    const tireRow=el('tirePickRow'); tireRow.innerHTML='';
    TIRE_STYLES.forEach(t=>{
      const btn=document.createElement('button'); btn.textContent=t.label; btn.className = car.tire===t.key?'active':'';
      btn.addEventListener('click', ()=>{ car.tire=t.key; renderCarDetail(); });
      tireRow.appendChild(btn);
    });
    const spoilerRow=el('spoilerPickRow'); spoilerRow.innerHTML='';
    [{key:true,label:'An'},{key:false,label:'Aus'}].forEach(o=>{
      const btn=document.createElement('button'); btn.textContent=o.label; btn.className = car.spoiler===o.key?'active':'';
      btn.addEventListener('click', ()=>{ car.spoiler=o.key; renderCarDetail(); });
      spoilerRow.appendChild(btn);
    });

    const TUNING_COST=CAR_TUNE_COST;
    el('tuningStageText').textContent='Stufe '+car.tuning+' / 3 · aktuell '+carTunedPs(car,model)+' PS';
    const upBtn=el('tuningUpBtn');
    if(car.tuning>=3){ upBtn.textContent='Maximale Stufe erreicht'; upBtn.disabled=true; }
    else {
      const cost=TUNING_COST[car.tuning];
      upBtn.textContent='Stufe '+(car.tuning+1)+' kaufen ('+cost.toLocaleString('de-DE')+'€)';
      upBtn.disabled = money<cost;
      upBtn.onclick=()=>{ spend(cost, model.brand+' '+model.model+' Tuning', ()=>{ car.tuning++; renderCarDetail(); sfxWin(); }); };
    }

    el('carNameInput').oninput=()=>{ car.nickname=el('carNameInput').value.trim()||model.brand+' '+model.model; el('carHeroName').textContent=car.nickname; renderGarage(); };
    el('carColorInput').oninput=()=>{ car.color=el('carColorInput').value; renderCarDetail(); };

    el('sellCarBtn').textContent='Auto verkaufen für '+carResaleValue(car,model).toLocaleString('de-DE')+'€';
    el('sellCarBtn').disabled = carInRepair(car);
    el('sellCarBtn').onclick=()=>{
      if(carInRepair(car)) return;
      const payout=carResaleValue(car,model);
      money=Math.round((money+payout)*100)/100;
      logTx(payout, car.nickname+' verkauft');
      garage=garage.filter(c=>c.id!==car.id); if(car.omId) omDropFromOm(car.omId);
      if(garage.length===0) el('garageIcon').classList.add('hidden');
      updateHud(); showToast('🏷️ '+car.nickname+' verkauft: +'+payout.toLocaleString('de-DE')+'€');
      openApp('garage');
    };
  }
