  // ================= ADMIN: Inventar eines Spielers (Casino, Aktien, Rebirth, Autos) =================
  const admInv={uid:null, data:null, loading:false, err:'', tk:'', stKey:'', stAmt:'', carKey:''};
  async function admInvLoad(uid){
    admInv.uid=uid; admInv.data=null; admInv.err=''; admInv.loading=true; adminRender();
    try{
      const d=await ON.fs.getDoc(ON.fs.doc(ON.db,'users',uid));
      if(!d.exists() || !d.data().save){ admInv.err='Kein Cloud-Spielstand (Spieler hat sein Konto nicht verbunden).'; }
      else { const x=saveDecode(d.data().save); admInv.data=Object.assign({savedAt:d.data().updatedAt||0}, x&&x.s?x.s:{}); }
      admInv.estates={}; admInv.wipe=[];
      try{ const q=await ON.fs.getDocs(ON.fs.query(ON.fs.collection(ON.db,'estates'), ON.fs.where('owner','==',uid))); q.docs.forEach(x=>{ admInv.estates[x.id]=x.data(); }); }catch(e){}
    }catch(e){ admInv.err = e&&e.code==='permission-denied' ? '⛔ Keine Leserechte – Firestore-Regeln aktualisieren (Admin darf users lesen).' : 'Fehler: '+((e&&e.code)||e.message||''); }
    admInv.loading=false; if(currentApp==='admin') adminRender();
  }
  async function admInvOp(mode, extra, label){
    const p=admP.sel; if(!p) return;
    try{
      await ON.fs.addDoc(ON.fs.collection(ON.db,'adminOps'), Object.assign({toUid:p.uid, toName:p.username, mode, amount:0, note:admP.note.trim().slice(0,60), at:Date.now(), applied:false}, extra||{}));
      showToast('👑 @'+p.username+': '+label); admLog('🧰', '@'+p.username+': '+label); sfxWin();
      // Vorschau sofort anpassen
      const D=admInv.data; if(D){
        if(mode==='tk') D.tickets = extra.set ? Math.max(0,extra.amount) : Math.max(0,(D.tickets||0)+extra.amount);
        if(mode==='rb') D.rebirthLevel=extra.amount;
        if(mode==='stkDel' && D.holdings) delete D.holdings[extra.key];
        if(mode==='carDel' && Array.isArray(D.garage)) D.garage=D.garage.filter(c=>c.id!==extra.carId);
        if(mode==='reTake'){ const ids=extra.pid==='*'?admInvHouses().map(x=>x.pid):[extra.pid]; ids.forEach(id=>{ if(D.re&&D.re.fam&&id.startsWith('fam_')) delete D.re.fam[id.slice(4)]; if(D.re&&D.re.owned) delete D.re.owned[id]; if(admInv.estates) delete admInv.estates[id]; }); if(extra.refund) D.money=(D.money||0)+(extra.est||0); }
        if(mode==='wipe'){ const W=extra.parts; if(W.includes('money')) D.money=0; if(W.includes('tickets')) D.tickets=0; if(W.includes('stocks')) D.holdings={}; if(W.includes('cars')) D.garage=[];
          if(W.includes('estate')){ if(D.re) D.re.owned={}; admInv.estates={}; } if(W.includes('tx')){ D.transactions=[]; D.txAudit=[]; } admInv.wipe=[]; }
        if(mode==='carAdd'){ const m=findCarModel(extra.carKey); D.garage=(D.garage||[]).concat([{id:'pending', carKey:extra.carKey, nickname:m?m.brand+' '+m.model:extra.carKey, purchasePrice:m?m.price:0}]); }
        D._pending=true;
      }
      adminRender();
    }catch(e){ showToast(e&&e.code==='permission-denied'?'⛔ Keine Admin-Rechte':'⚠️ Fehler: '+((e&&e.code)||'')); sfxError(); }
  }
  function admInvHtml(){
    const esc=musEsc, p=admP.sel; if(!p) return '';
    if(admInv.uid!==p.uid) return '<button class="admGo ghost" id="admInvOpen">📂 Inventar ansehen (Casino, Aktien, Autos, Häuser, Daten löschen)</button>';
    if(admInv.loading) return '<div class="admEmpty">Lade Spielstand …</div>';
    if(admInv.err) return '<div class="admEmpty">'+esc(admInv.err)+'</div><button class="admMini" id="admInvRe">↻ Nochmal</button>';
    const D=admInv.data||{}, hold=D.holdings||{}, garage=Array.isArray(D.garage)?D.garage:[];
    let h='<div class="invBox"><div class="invHead"><b>📂 Inventar von @'+esc(p.username)+'</b><button class="admMini" id="admInvRe">↻</button></div>';
    h+='<p class="admHint" style="margin:0 0 8px">Stand der letzten Cloud-Speicherung'+(D.savedAt?' ('+new Date(D.savedAt).toLocaleString('de-DE',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+' Uhr)':'')+'. Änderungen kommen an, sobald der Spieler online ist.'+(D._pending?' <b style="color:#ffd60a">Vorschau inkl. offener Änderungen.</b>':'')+'</p>';
    h+='<div class="invGrid"><div><span>💰</span><b>'+fmtMoney(D.money||0)+'</b><small>Geld</small></div><div><span>🎫</span><b>'+(D.tickets||0).toLocaleString('de-DE')+'</b><small>Casino-Tickets</small></div><div><span>🔁</span><b>'+(D.rebirthLevel||0)+'</b><small>Rebirth</small></div><div><span>🚗</span><b>'+garage.length+'</b><small>Autos</small></div></div>';
    h+=admTxHtml(D);
    // Casino
    h+='<div class="invSec">🎰 Casino-Tickets</div><div class="admSearch"><input id="invTk" placeholder="Anzahl, z. B. 10k" value="'+esc(admInv.tk)+'"><button class="admMini gold" data-inv="tkAdd">＋</button><button class="admMini" data-inv="tkSub">－</button><button class="admMini" data-inv="tkSet">＝</button></div>';
    // Rebirth
    h+='<div class="invSec">🔁 Rebirth-Stufe</div><div class="admChips">'+[0,1,2,3,4,5].map(n=>'<button class="admChip'+((D.rebirthLevel||0)===n?' on':'')+'" data-rb="'+n+'">'+n+'</button>').join('')+'</div>';
    // Aktien
    const keys=Object.keys(hold);
    h+='<div class="invSec">📈 Aktien & Krypto</div>';
    h+= keys.length ? keys.map(k=>{ const def=(typeof ASSET_DEFS!=='undefined'?ASSET_DEFS:[]).find(a=>a.key===k), live=(assets||[]).find(a=>a.key===k), val=live?hold[k].units*live.price:null;
        return '<div class="invRow"><span>'+esc(def?(def.symbol||def.name):k)+'</span><small>'+(+hold[k].units).toLocaleString('de-DE',{maximumFractionDigits:4})+' Stück'+(val!=null?' · ≈ '+fmtMoney(val):'')+'</small><button class="admMini red" data-stdel="'+esc(k)+'">Entfernen</button></div>'; }).join('')
      : '<div class="admEmpty" style="padding:8px">Keine Aktien</div>';
    const defs=(typeof ASSET_DEFS!=='undefined'?ASSET_DEFS:[]);
    h+='<div class="admSearch"><select id="invStKey">'+defs.map(a=>'<option value="'+a.key+'"'+(admInv.stKey===a.key?' selected':'')+'>'+esc(a.symbol||a.name)+'</option>').join('')+'</select><input id="invStAmt" placeholder="Wert in €, z. B. 1M" value="'+esc(admInv.stAmt)+'"><button class="admMini gold" id="invStAdd">＋</button></div>';
    // Autos
    h+='<div class="invSec">🚗 Autos in der Garage</div>';
    h+= garage.length ? garage.map(c=>'<div class="invRow"><span>'+esc(c.nickname||c.carKey)+'</span><small>'+(c.purchasePrice?fmtMoney(c.purchasePrice):'')+(c.tuning?' · Tuning '+c.tuning:'')+'</small>'+(c.id==='pending'?'<small>⏳</small>':'<button class="admMini red" data-cardel="'+esc(c.id)+'">Entfernen</button>')+'</div>').join('')
      : '<div class="admEmpty" style="padding:8px">Keine Autos</div>';
    // Immobilien
    const hs=admInvHouses();
    h+='<div class="invSec">🏝️ Immobilien ('+hs.length+')</div>';
    h+= hs.length ? hs.map(x=>'<div class="invRow"><span>'+esc(x.n)+(x.cloud?'':' <i title="nur im Spielstand">💾</i>')+'</span><small>≈ '+fmtMoney(x.val)+'</small><button class="admMini gold" data-resell="'+esc(x.pid)+'" title="Verkaufen: Spieler bekommt 88 %">💰</button><button class="admMini red" data-redel="'+esc(x.pid)+'" title="Ohne Geld entfernen">🗑️</button></div>').join('')
        +'<div class="admPBtns"><button class="admPB set" id="admReSellAll">💰 Alle verkaufen (88 %)</button><button class="admPB take" id="admReDelAll">🗑️ Alle entfernen</button></div>'
      : '<div class="admEmpty" style="padding:8px">Keine Immobilien</div>';
    h+='<p class="admHint" style="margin:4px 0 0">💰 = Haus geht zurück an die Bank, Spieler bekommt 88 % vom Wert · 🗑️ = weg ohne Geld. Das Haus ist sofort wieder frei auf der Karte.</p>';
    // Daten teilweise löschen
    const wp=admInv.wipe||[];
    h+='<div class="invSec">🧹 Daten teilweise löschen</div><div class="admChips">'+ADM_WIPE.map(([k,l])=>'<button class="admChip'+(wp.includes(k)?' on':'')+'" data-wipe="'+k+'">'+l+'</button>').join('')+'</div>';
    h+='<button class="admGo danger" id="admWipeGo"'+(wp.length?'':' disabled')+'>🧹 '+(wp.length?wp.length+' Bereich'+(wp.length>1?'e':'')+' löschen':'Bereiche oben auswählen')+'</button>';
    h+='<div class="admSearch"><select id="invCar">'+CAR_MODELS.slice().sort((a,b)=>b.price-a.price).map(m=>'<option value="'+m.key+'"'+(admInv.carKey===m.key?' selected':'')+'>'+esc(m.brand+' '+m.model)+' · '+fmtMoney(m.price)+'</option>').join('')+'</select><button class="admMini gold" id="invCarAdd">＋ Schenken</button></div>';
    return h+'</div>';
  }
  // ---- PayPal-Verlauf & Geld-Prüfung eines Spielers ----
  const ADM_TXF=[['all','Alle'],['in','Einnahmen'],['out','Ausgaben'],['big','≥ 1 Mio.']];
  function admAgo(t){ if(!t) return ''; const m=Math.round((Date.now()-t)/60000); return m<1?'gerade':m<60?'vor '+m+' Min':m<1440?'vor '+Math.round(m/60)+' Std':'vor '+Math.round(m/1440)+' T'; }
  const ADM_APPN={doener:'🥙 Dönerladen', casino:'🎰 Casino', home:'🏠 Homescreen', settings:'⚙️ Einstellungen', paypal:'🅿️ PayPal', admin:'👑 Admin', rangliste:'🏆 Rangliste', garage:'🏁 Garage', knast:'⛓️ Knast'};
  const admAppN = a=>APP_NAMES[a]||ADM_APPN[a]||a;
  function admTxKey(d){ return String(d||'').replace(/\([^)]*\)/g,'').replace(/@[\w.]+/g,'@…').replace(/[\d.,]+\s*(€|k|M|Mio\.?|Mrd\.?)?/g,'#').replace(/\s+/g,' ').trim().slice(0,46); }
  function admTxHtml(D){
    const esc=musEsc, tx=Array.isArray(D.transactions)?D.transactions:[], au=Array.isArray(D.txAudit)?D.txAudit:[], f=admInv.txf||'all';
    let h='<div class="invSec">💳 PayPal-Verlauf ('+tx.length+')</div>';
    const ins=tx.filter(x=>x.amount>0), sumIn=ins.reduce((a,x)=>a+x.amount,0), sumOut=tx.filter(x=>x.amount<0).reduce((a,x)=>a+x.amount,0);
    h+='<div class="txSum"><div><small>Einnahmen</small><b class="pos">+'+fmtMoney(sumIn)+'</b></div><div><small>Ausgaben</small><b class="neg">'+fmtMoney(sumOut)+'</b></div><div><small>Ohne Buchung</small><b class="'+(au.reduce((a,x)=>a+Math.max(0,x.a),0)>0?'warn':'')+'">+'+fmtMoney(au.reduce((a,x)=>a+Math.max(0,x.a),0))+'</b></div></div>';
    // Woher kommt das Geld?
    const g={}; ins.forEach(x=>{ const k=admTxKey(x.desc); g[k]=g[k]||{s:0,n:0}; g[k].s+=x.amount; g[k].n++; });
    const top=Object.entries(g).sort((a,b)=>b[1].s-a[1].s).slice(0,6);
    if(top.length){ const mx=top[0][1].s||1; h+='<div class="txTopHead">📊 Woher kommt das Geld?</div>'+top.map(([k,v])=>'<div class="txTop"><span>'+esc(k)+(v.n>1?' <i>×'+v.n+'</i>':'')+'</span><b>+'+fmtMoney(v.s)+'</b><em style="width:'+Math.max(4,v.s/mx*100)+'%"></em></div>').join(''); }
    h+='<div class="admChips" style="margin-top:8px">'+ADM_TXF.map(([k,l])=>'<button class="admChip'+(f===k?' on':'')+'" data-txf="'+k+'">'+l+'</button>').join('')+'</div>';
    const list=tx.filter(x=>f==='in'?x.amount>0:f==='out'?x.amount<0:f==='big'?Math.abs(x.amount)>=1e6:true).slice(0, admInv.txAll?200:25);
    const big=Math.max(1e6, (D.money||0)*0.25);
    h+= list.length ? '<div class="txList">'+list.map(x=>'<div class="txRowA'+(x.amount>=big?' sus':'')+'"><span>'+(x.amount>=big?'🔺 ':'')+esc(x.desc)+'</span><small>'+admAgo(x.t)+'</small><b class="'+(x.amount>=0?'pos':'neg')+'">'+(x.amount>=0?'+':'')+fmtMoney(x.amount)+'</b></div>').join('')+'</div>' : '<div class="admEmpty" style="padding:8px">Keine Einträge</div>';
    if(!admInv.txAll && tx.length>25) h+='<button class="admMini" id="admTxAll">Alle '+tx.length+' anzeigen</button>';
    // Ohne Buchung
    h+='<div class="invSec">❓ Geld ohne PayPal-Buchung</div><p class="admHint" style="margin:0 0 6px">Geld, das sich verändert hat, ohne dass es im Verlauf steht – mit der App, die gerade offen war. Normal: Dönerladen-Verkäufe & Trinkgeld. Große Beträge in anderen Apps = möglicher Glitch.</p>';
    if(au.length){
      const byApp={}; au.forEach(x=>{ if(x.a>0){ byApp[x.app]=(byApp[x.app]||0)+x.a; } });
      h+='<div class="admChips">'+Object.entries(byApp).sort((a,b)=>b[1]-a[1]).map(([a,v])=>'<span class="admChip on" style="cursor:default">'+esc(admAppN(a))+' +'+fmtMoney(v)+'</span>').join('')+'</div>';
      h+='<div class="txList">'+au.slice(0,15).map(x=>'<div class="txRowA'+(x.a>=big?' sus':'')+'"><span>'+esc(admAppN(x.app))+(x.n>1?' <i>×'+x.n+'</i>':'')+'</span><small>'+admAgo(x.t)+'</small><b class="'+(x.a>=0?'pos':'neg')+'">'+(x.a>=0?'+':'')+fmtMoney(x.a)+'</b></div>').join('')+'</div>';
    } else h+='<div class="admEmpty" style="padding:8px">Noch keine Daten (wird ab diesem Update aufgezeichnet)</div>';
    return h;
  }
  const ADM_WIPE=[['money','💰 Geld'],['tickets','🎫 Tickets'],['stocks','📈 Aktien'],['cars','🚗 Autos'],['estate','🏝️ Immobilien'],['biz','🏢 Firmen'],['fb','⚽ Fußballer'],['tr','📋 Trainer'],['inf','📱 Influencer'],['mus','🎤 Musiker'],['dw','🧅 Darkweb'],['fish','🎣 Angeln & Golf'],['tx','💳 PayPal-Verlauf']];
  function admInvHouses(){
    const D=admInv.data||{}, own=(D.re&&D.re.owned)||{}, fam=(D.re&&D.re.fam)||{}, cl=admInv.estates||{}, ids=[...new Set(Object.keys(own).concat(Object.keys(fam).map(k=>'fam_'+k), Object.keys(cl)))];
    return ids.map(pid=>{ if(pid.startsWith('fam_')){ const f=reFam(pid.slice(4)), x=fam[pid.slice(4)]; return {pid, n:f?f.n+' X @'+(admP.sel?admP.sel.username:'?'):pid, cloud:!!cl[pid], val:Math.round((x&&x.paid)||(cl[pid]&&cl[pid].price)||RE_FAM_PRICE[pid.slice(4)]||0)}; }
      const p=(typeof reProp==='function')?reProp(pid):null; const tr=(D.re&&D.re.trend&&p&&D.re.trend[p.d])||1; return {pid, n:p?p.n:pid, cloud:!!cl[pid], val:p?Math.round(p.price*tr):0}; });
  }
  async function admReTake(pid, refund){
    const p=admP.sel; if(!p) return; const ids=pid==='*'?admInvHouses().map(x=>x.pid):[pid];
    const est=refund?admInvHouses().filter(x=>ids.includes(x.pid)).reduce((a,x)=>a+Math.round(x.val*0.88),0):0;
    for(const id of ids){ if(admInv.estates && admInv.estates[id]){ try{ await ON.fs.deleteDoc(ON.fs.doc(ON.db,'estates',id)); }catch(e){ showToast('⚠️ Grundbuch: '+((e&&e.code)||'Fehler')); return; } } }
    const nm=pid==='*'?'alle Immobilien':((admInvHouses().find(x=>x.pid===pid)||{}).n||pid);
    admInvOp('reTake', {pid, refund:!!refund, est}, (refund?'💰 '+nm+' verkauft (≈ +'+fmtMoney(est)+')':'🗑️ '+nm+' entfernt'));
  }
  function admInvBind(){
    const p=admP.sel; if(!p) return;
    document.querySelectorAll('#adminBody [data-txf]').forEach(b=>b.onclick=()=>{ admInv.txf=b.dataset.txf; adminRender(); });
    if(el('admTxAll')) el('admTxAll').onclick=()=>{ admInv.txAll=true; adminRender(); };
    if(el('admInvOpen')) el('admInvOpen').onclick=()=>admInvLoad(p.uid);
    if(el('admInvRe')) el('admInvRe').onclick=()=>admInvLoad(p.uid);
    if(!admInv.data) return;
    el('invTk').oninput=()=>{ admInv.tk=el('invTk').value; };
    document.querySelectorAll('#adminBody [data-inv]').forEach(b=>b.onclick=()=>{ const a=Math.floor(parseAmt(admInv.tk)||0), k=b.dataset.inv; if(!(a>0) && k!=='tkSet'){ showToast('✏️ Anzahl eingeben'); return; }
      if(k==='tkAdd') admInvOp('tk', {amount:a, set:false}, '+'+a.toLocaleString('de-DE')+' Tickets');
      else if(k==='tkSub') admInvOp('tk', {amount:-a, set:false}, '−'+a.toLocaleString('de-DE')+' Tickets');
      else admInvOp('tk', {amount:Math.max(0,a), set:true}, 'Tickets auf '+Math.max(0,a).toLocaleString('de-DE')+' gesetzt'); admInv.tk=''; });
    document.querySelectorAll('#adminBody [data-rb]').forEach(b=>b.onclick=()=>admInvOp('rb', {amount:+b.dataset.rb}, 'Rebirth auf '+b.dataset.rb+' gesetzt'));
    document.querySelectorAll('#adminBody [data-stdel]').forEach(b=>b.onclick=()=>admInvOp('stkDel', {key:b.dataset.stdel}, 'Aktie '+b.dataset.stdel+' entfernt'));
    el('invStKey').onchange=()=>{ admInv.stKey=el('invStKey').value; };
    el('invStAmt').oninput=()=>{ admInv.stAmt=el('invStAmt').value; };
    el('invStAdd').onclick=()=>{ const a=parseAmt(admInv.stAmt), k=el('invStKey').value; if(!(a>0)){ showToast('✏️ Wert eingeben'); return; } admInvOp('stkAdd', {key:k, amount:a}, 'Aktien '+k+' im Wert von '+fmtMoney(a)+' gegeben'); admInv.stAmt=''; };
    document.querySelectorAll('#adminBody [data-cardel]').forEach(b=>b.onclick=()=>admInvOp('carDel', {carId:b.dataset.cardel}, 'Auto entfernt'));
    document.querySelectorAll('#adminBody [data-resell]').forEach(b=>b.onclick=()=>{ const x=admInvHouses().find(h=>h.pid===b.dataset.resell); clAsk('Verkaufen?', (x?x.n:'Haus')+' von @'+p.username+' an die Bank verkaufen? Spieler bekommt 88 % (≈ '+fmtMoney(x?x.val*0.88:0)+').', [{label:'💰 Verkaufen', cls:'', fn:()=>admReTake(b.dataset.resell, true)},{label:'Abbrechen', cls:'ghost'}]); });
    document.querySelectorAll('#adminBody [data-redel]').forEach(b=>b.onclick=()=>{ const x=admInvHouses().find(h=>h.pid===b.dataset.redel); clAsk('Entfernen?', (x?x.n:'Haus')+' wird @'+p.username+' ohne Geld weggenommen.', [{label:'🗑️ Entfernen', cls:'danger', fn:()=>admReTake(b.dataset.redel, false)},{label:'Abbrechen', cls:'ghost'}]); });
    if(el('admReSellAll')) el('admReSellAll').onclick=()=>clAsk('Alle verkaufen?', 'Alle Immobilien von @'+p.username+' an die Bank – Spieler bekommt 88 % vom Wert.', [{label:'💰 Alle verkaufen', cls:'', fn:()=>admReTake('*', true)},{label:'Abbrechen', cls:'ghost'}]);
    if(el('admReDelAll')) el('admReDelAll').onclick=()=>clAsk('Alle entfernen?', 'Alle Immobilien von @'+p.username+' werden ohne Geld entfernt.', [{label:'🗑️ Alle entfernen', cls:'danger', fn:()=>admReTake('*', false)},{label:'Abbrechen', cls:'ghost'}]);
    document.querySelectorAll('#adminBody [data-wipe]').forEach(b=>b.onclick=()=>{ admInv.wipe=admInv.wipe||[]; const k=b.dataset.wipe, i=admInv.wipe.indexOf(k); if(i>=0) admInv.wipe.splice(i,1); else admInv.wipe.push(k); adminRender(); });
    if(el('admWipeGo')) el('admWipeGo').onclick=()=>{ const W=(admInv.wipe||[]).slice(); if(!W.length) return; const names=W.map(k=>(ADM_WIPE.find(x=>x[0]===k)||[k,k])[1]).join(', ');
      clAsk('Wirklich löschen?', 'Bei @'+p.username+' wird zurückgesetzt: '+names+'. Das kann man nicht rückgängig machen.', [{label:'🧹 Löschen', cls:'danger', fn:async()=>{
        if(W.includes('estate')){ for(const id of Object.keys(admInv.estates||{})){ try{ await ON.fs.deleteDoc(ON.fs.doc(ON.db,'estates',id)); }catch(e){} } }
        admInvOp('wipe', {parts:W}, '🧹 gelöscht: '+names); }},{label:'Abbrechen', cls:'ghost'}]); };
    el('invCar').onchange=()=>{ admInv.carKey=el('invCar').value; };
    el('invCarAdd').onclick=()=>{ const k=el('invCar').value, m=findCarModel(k); admInvOp('carAdd', {carKey:k}, (m?m.brand+' '+m.model:k)+' geschenkt'); };
  }
