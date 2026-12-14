  // ===================================================================================
  // ============ Guthabenkarten (PayPal) → Kebux → Juwelen in Clash of Döner ============
  // ===================================================================================
  // Eigene Fantasie-Marke „KEBUX" (kein echtes Guthaben, nur im Spiel). 1 € = 1.000.000 Spielgeld.
  const GC_VALS=[{eur:10, kb:800, bonus:0},{eur:50, kb:4000, bonus:300},{eur:100, kb:8000, bonus:800},{eur:200, kb:16000, bonus:2000}];
  const GC_RATE=1e6;
  const GC_CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  function gcNewCode(){ let c=''; for(let i=0;i<16;i++) c+=GC_CH[Math.floor(Math.random()*GC_CH.length)]; return c; }
  const gcFmt=c=>String(c||'').replace(/(.{4})(?=.)/g,'$1-');
  const gcNorm=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  const gcList=()=>{ if(!Array.isArray(cod.gc)) cod.gc=[]; return cod.gc; };
  const KBI='<svg viewBox="0 0 24 24" class="kbI"><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M9 7.2v9.6M9 12.3l5.4-5.1M10.9 10.6l3.8 6.2" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // Logo: „KEBU" + ein X aus zwei gekreuzten Dönerspießen
  const GC_LOGO='<span class="gcLogo">KEBU<svg viewBox="0 0 40 44" class="gcX"><g stroke-linecap="round"><path d="M5 5 L35 39" stroke="#fff" stroke-width="4.2"/><path d="M35 5 L5 39" stroke="#fff" stroke-width="4.2"/></g><g fill="#fff"><ellipse cx="13" cy="14" rx="5.2" ry="3.6" transform="rotate(48 13 14)"/><ellipse cx="27" cy="30" rx="5.2" ry="3.6" transform="rotate(48 27 30)"/><ellipse cx="27" cy="14" rx="5.2" ry="3.6" transform="rotate(-48 27 14)"/><ellipse cx="13" cy="30" rx="5.2" ry="3.6" transform="rotate(-48 13 30)"/></g></svg></span>';
  // Hintergrund-Collage aus Bildern des eigenen Spiels
  function gcTiles(seed){ const pool=[]; try{ if(!CD_IMG._ok) cdMakeImages(); ['green','autumn','desert','night','galaxy'].forEach(t=>{ const u=cdArenaShot(t); if(u) pool.push({u, bg:'#244'}); }); CD_CARDS.forEach(c=>{ if(CD_IMG[c.id]) pool.push({u:CD_IMG[c.id], bg:'radial-gradient(circle at 50% 35%,'+CD_LOOK[c.id].bg[0]+','+CD_LOOK[c.id].bg[1]+')'}); }); ['gold','magie','mega'].forEach(k=>{ if(CD_IMG['box_'+k]) pool.push({u:CD_IMG['box_'+k], bg:'#1b2a5a'}); }); }catch(e){}
    const r=reRng(seed||7), cols=['#3a6bff','#ff6a3a','#7cc24c','#b14dff','#5ad1ff'];
    let h=''; for(let row=0; row<4; row++) for(let col=0; col<6; col++){ const p=pool.length?pool[Math.floor(r()*pool.length)]:null, x=-6+col*19+(row%2)*9, y=-12+row*30, rot=-12+r()*6, sc=0.8+r()*0.35;
      h+='<i class="gcT" style="left:'+x+'%;top:'+y+'%;transform:rotate('+rot.toFixed(1)+'deg) scale('+sc.toFixed(2)+');background:'+(p?p.bg:'#223')+'">'+(p?'<img src="'+p.u+'" alt="">':'')+'</i>';
      if(r()<0.45) h+='<b class="gcF" style="left:'+(x+3)+'%;top:'+(y+4)+'%;transform:rotate('+(rot+8).toFixed(1)+'deg);border-color:'+cols[Math.floor(r()*cols.length)]+'"></b>'; }
    return h; }
  function gcCardHtml(v, o){ o=o||{}; const top=v.bonus?'Erhalte bis zu <b>'+v.bonus.toLocaleString('de-DE')+'</b> Bonus-Kebux':'Erhalte <b>'+v.kb.toLocaleString('de-DE')+'</b> Kebux';
    return '<div class="gcCard'+(o.big?' big':'')+'"><div class="gcTiles">'+gcTiles(v.eur*13+7)+'</div><div class="gcShade"></div><div class="gcTop">'+top+'</div><div class="gcVal"><sup>€</sup>'+v.eur+'</div>'+GC_LOGO+
      (o.code?'<div class="gcCodeW"><small>Dein 16-stelliger Code</small><div class="gcScr" data-code="'+o.code+'"><span>'+gcFmt(o.code)+'</span><canvas></canvas></div></div>':'')+'</div>'; }
  // ---------- PayPal-Tab ----------
  function gcRender(){ const R=el('gcRoot'); if(!R) return; try{ cod=codFix(cod); }catch(e){}
    const L=gcList();
    let h='<div class="gcHead"><b>🎴 Guthabenkarten</b><span>Bezahle mit deinem Guthaben – du bekommst einen 16-stelligen Code für <b>Kebux</b>. Einlösen in ⚔️ Clash of Döner → Shop.</span></div><div class="gcGrid">';
    GC_VALS.forEach((v,i)=>{ const price=v.eur*GC_RATE; h+='<div class="gcItem">'+gcCardHtml(v)+'<div class="gcBuyRow"><div><b>'+v.eur+' € Karte</b><small>'+(v.kb+v.bonus).toLocaleString('de-DE')+' Kebux</small></div><button class="btn gold" data-gcbuy="'+i+'"'+(money<price?' disabled':'')+'>'+fmtMoney(price)+' €</button></div></div>'; });
    h+='</div><div class="infSectionHead" style="margin-top:14px;">🔑 Meine Codes</div>';
    h+=L.length?'<div class="gcList">'+L.slice().reverse().map(g=>'<div class="gcRow'+(g.used?' used':'')+'"><div class="gcRowV">€'+g.eur+'</div><div class="gcRowC"><b>'+gcFmt(g.c)+'</b><small>'+(g.used?'✅ eingelöst':'🟢 offen · '+(g.kb+(g.bonus||0)).toLocaleString('de-DE')+' Kebux')+'</small></div>'+(g.used?'':'<button class="gcCopy" data-gccopy="'+g.c+'">📋</button><button class="gcGo" data-gcgo="'+g.c+'">Einlösen</button>')+'</div>').join('')+'</div>':'<p style="opacity:.7;font-size:12px;">Noch keine Karten gekauft.</p>';
    R.innerHTML=h;
    R.querySelectorAll('[data-gcbuy]').forEach(b=>b.onclick=()=>gcBuy(+b.dataset.gcbuy));
    R.querySelectorAll('[data-gccopy]').forEach(b=>b.onclick=()=>gcCopy(b.dataset.gccopy));
    R.querySelectorAll('[data-gcgo]').forEach(b=>b.onclick=()=>{ CDU.redeem=b.dataset.gcgo; CDU.tab='shop'; openApp('cod'); }); }
  function gcCopy(c){ const t=gcFmt(c); try{ navigator.clipboard.writeText(t).then(()=>showToast('📋 Code kopiert'),()=>showToast('📋 '+t)); }catch(e){ showToast('📋 '+t); } }
  function gcBuy(i){ const v=GC_VALS[i], price=v.eur*GC_RATE; if(money<price){ showToast('💸 Nicht genug Guthaben ('+fmtMoney(price)+' € nötig)'); sfxError(); return; }
    spend(price, '🎴 Kebux-Guthabenkarte '+v.eur+' €', ()=>{ const g={c:gcNewCode(), eur:v.eur, kb:v.kb, bonus:v.bonus, t:Date.now(), used:false}; gcList().push(g); try{ saveCurrentAccount(); }catch(e){} sfxCoin(); gcRender(); gcShow(g); }, null, {noBonus:true}); }
  // Gekaufte Karte groß zeigen – Code freirubbeln
  function gcShow(g){ const v=GC_VALS.find(x=>x.eur===g.eur)||GC_VALS[0]; const O=document.createElement('div'); O.className='gcOv';
    O.innerHTML='<div class="gcOvIn"><div class="gcOvT">🎉 Karte gekauft!</div>'+gcCardHtml(v,{big:1, code:g.c})+'<p class="gcHint">Rubbel das silberne Feld frei 👆</p><div class="gcOvB"><button class="btn" id="gcOvCopy">📋 Kopieren</button><button class="btn gold" id="gcOvGo">⚔️ In Clash of Döner einlösen</button></div><button class="gcOvX" id="gcOvX">Schließen</button></div>';
    document.body.appendChild(O); const ph=el('phone'); if(ph) ph.appendChild(O);
    gcScratch(O.querySelector('.gcScr'));
    el('gcOvX').onclick=()=>O.remove(); el('gcOvCopy').onclick=()=>gcCopy(g.c); el('gcOvGo').onclick=()=>{ O.remove(); CDU.redeem=g.c; CDU.tab='shop'; openApp('cod'); }; }
  function gcScratch(box){ if(!box) return; const cv=box.querySelector('canvas'), r=box.getBoundingClientRect(), w=Math.max(10,Math.round(r.width)), h=Math.max(10,Math.round(r.height)); cv.width=w*2; cv.height=h*2; const g=cv.getContext('2d'); g.scale(2,2);
    const gr=g.createLinearGradient(0,0,w,h); gr.addColorStop(0,'#c9ced6'); gr.addColorStop(0.5,'#f2f4f7'); gr.addColorStop(1,'#a9b0bb'); g.fillStyle=gr; g.fillRect(0,0,w,h);
    g.fillStyle='#8a929e'; g.font='900 11px system-ui'; g.textAlign='center'; g.textBaseline='middle'; for(let x=14;x<w;x+=46) g.fillText('KEBUX', x, h/2+((x/46)%2?-6:6)); g.font='800 12px system-ui'; g.fillStyle='#5a626e'; g.fillText('HIER RUBBELN', w/2, h/2);
    let down=false, n=0; const rub=e=>{ const b=cv.getBoundingClientRect(), x=(e.clientX-b.left)/b.width*w, y=(e.clientY-b.top)/b.height*h; g.globalCompositeOperation='destination-out'; g.beginPath(); g.arc(x,y,13,0,7); g.fill(); g.globalCompositeOperation='source-over';
      if(++n%8===0){ const d=g.getImageData(0,0,cv.width,cv.height).data; let clear=0; for(let i=3;i<d.length;i+=64) if(d[i]<20) clear++; if(clear/(d.length/64)>0.55){ cv.style.transition='opacity .4s'; cv.style.opacity=0; setTimeout(()=>cv.remove(),400); sfxWin(); } } };
    cv.addEventListener('pointerdown', e=>{ down=true; cv.setPointerCapture(e.pointerId); rub(e); }); cv.addEventListener('pointermove', e=>{ if(down) rub(e); }); cv.addEventListener('pointerup', ()=>down=false);
    box.addEventListener('dblclick', ()=>{ cv.remove(); }); }
  // ---------- Clash of Döner: Kebux aufladen & Juwelen kaufen ----------
  const KB_SHOP=[{k:'g1', n:'Handvoll Juwelen', gems:80, kb:40},{k:'g2', n:'Beutel Juwelen', gems:500, kb:200},{k:'g3', n:'Eimer Juwelen', gems:1200, kb:400},{k:'g4', n:'Fass Juwelen', gems:2500, kb:800},{k:'g5', n:'Wagen Juwelen', gems:6500, kb:1800},{k:'g6', n:'Berg Juwelen', gems:14000, kb:3600},
    {k:'p1', n:'Mega Night ×5 (Legendär)', card:'mega', cards:5, kb:1500},{k:'p2', n:'Gold-Paket 50.000', gold:50000, kb:1000}];
  const kbGemIco=n=>'<div class="kbPile">'+Array.from({length:n},(_,i)=>'<i style="--i:'+i+'">'+CDI.gem+'</i>').join('')+'</div>';
  function kbShopHtml(){ const kb=cod.kebux||0;
    let h='<div class="kbHead"><div class="kbBal">'+KBI+'<b>'+kb.toLocaleString('de-DE')+'</b><small>Kebux</small></div><button class="cdBtn train small" id="kbRedeem"><span>Code einlösen</span></button></div>';
    h+='<div class="cdShopH">Juwelen für Kebux <span class="kbP2w">PAY TO WIN</span></div><div class="cdShop">'+KB_SHOP.filter(s=>s.gems).map((s,i)=>'<button class="cdOffer kb" data-kb="'+s.k+'">'+kbGemIco(Math.min(5,i+1))+'<b>'+s.gems.toLocaleString('de-DE')+' Juwelen</b><span class="kbPr">'+KBI+s.kb.toLocaleString('de-DE')+'</span></button>').join('')+'</div>';
    h+='<div class="cdShopH">Spezial</div><div class="cdShop">'+KB_SHOP.filter(s=>!s.gems).map(s=>'<button class="cdOffer kb" data-kb="'+s.k+'">'+(s.card?'<div class="kbCardI">'+cdCardHtml(s.card,{noUp:1,noLvl:1})+'</div>':'<div class="cdPile">'+CDI.gold+CDI.gold+CDI.gold+'</div>')+'<b>'+s.n+'</b><span class="kbPr">'+KBI+s.kb.toLocaleString('de-DE')+'</span></button>').join('')+'</div>';
    return h; }
  function kbBind(){ if(el('kbRedeem')) el('kbRedeem').onclick=()=>kbRedeemUi(''); document.querySelectorAll('[data-kb]').forEach(b=>b.onclick=()=>kbBuyUi(b.dataset.kb)); if(CDU.redeem){ const c=CDU.redeem; CDU.redeem=null; setTimeout(()=>kbRedeemUi(c), 250); } }
  function kbRedeemUi(pre){ const O=document.createElement('div'); O.className='cdModal'; O.innerHTML='<div class="kbBox"><div class="kbBT"><b>Kebux aufladen</b><button class="kbX">✕</button></div><p>Gib deinen 16-stelligen Code von der Guthabenkarte ein (PayPal → 🎴 Karten).</p><input id="kbCode" maxlength="19" placeholder="XXXX-XXXX-XXXX-XXXX" autocomplete="off" spellcheck="false" value="'+gcFmt(gcNorm(pre))+'"><div class="kbErr" id="kbErr"></div><button class="kbGo" id="kbGo">Einlösen</button></div>';
    (el('cdOver')||cdRoot()).appendChild(O); const inp=el('kbCode'); const close=()=>O.remove(); O.querySelector('.kbX').onclick=close; O.onclick=e=>{ if(e.target===O) close(); };
    inp.oninput=()=>{ const v=gcNorm(inp.value).slice(0,16); inp.value=gcFmt(v); el('kbErr').textContent=''; };
    el('kbGo').onclick=()=>{ const c=gcNorm(inp.value); if(c.length!==16){ el('kbErr').textContent='Der Code hat 16 Zeichen.'; sfxError(); return; } const g=gcList().find(x=>x.c===c);
      if(!g){ el('kbErr').textContent='❌ Ungültiger Code'; sfxError(); return; } if(g.used){ el('kbErr').textContent='⚠️ Dieser Code wurde schon eingelöst'; sfxError(); return; }
      g.used=true; g.usedAt=Date.now(); const add=g.kb+(g.bonus||0); cod.kebux=(cod.kebux||0)+add; cdSave(); close(); sfxWin(); cdLobby(); kbPopup('+'+add.toLocaleString('de-DE'), 'Kebux aufgeladen!'); };
    setTimeout(()=>{ try{ inp.focus(); }catch(e){} }, 50); }
  function kbPopup(big, small){ const O=document.createElement('div'); O.className='cdUpFx'; O.innerHTML='<div class="cdRays"></div><div class="kbBig">'+KBI+'<b>'+big+'</b></div><b>'+small+'</b>'; (el('cdOver')||cdRoot()).appendChild(O); O.onclick=()=>O.remove(); setTimeout(()=>O.remove(), 2200); }
  // „Item kaufen"-Dialog
  function kbBuyUi(k){ const s=KB_SHOP.find(x=>x.k===k); if(!s) return; const O=document.createElement('div'); O.className='kbBuyOv';
    const draw=()=>{ const bal=cod.kebux||0, ok=bal>=s.kb;
      O.innerHTML='<div class="kbBuy"><div class="kbBuyH"><span>Item kaufen</span><span class="kbBuyBal">'+KBI+bal.toLocaleString('de-DE')+'</span><button class="kbBuyX">✕</button></div>'+
        '<div class="kbBuyI"><div class="kbBuyIco">'+(s.gems?kbGemIco(4):s.card?cdCardHtml(s.card,{noUp:1,noLvl:1}):'<div class="cdPile">'+CDI.gold+'</div>')+'</div><div><b>'+s.n+(s.gems?' ('+s.gems.toLocaleString('de-DE')+' 💎)':'')+'</b><span>'+KBI+s.kb.toLocaleString('de-DE')+'</span></div></div>'+
        '<button class="kbBuyGo'+(ok?'':' low')+'">'+(ok?'Kaufen':'Kebux aufladen')+'</button></div>';
      O.querySelector('.kbBuyX').onclick=()=>O.remove(); O.onclick=e=>{ if(e.target===O) O.remove(); };
      O.querySelector('.kbBuyGo').onclick=()=>{ if(!ok){ O.remove(); kbRedeemUi(''); return; }
        cod.kebux-=s.kb; if(s.gems){ cod.gems+=s.gems; } if(s.gold) cod.gold+=s.gold; if(s.card){ if(!cod.cards[s.card]){ cod.cards[s.card]={l:1,n:s.cards-1}; cod.newC.push(s.card); } else cod.cards[s.card].n+=s.cards; }
        cdSave(); sfxWin(); O.remove(); cdLobby(); kbPopup(s.gems?'+'+s.gems.toLocaleString('de-DE')+' 💎':s.gold?'+'+s.gold.toLocaleString('de-DE')+' 🪙':'+'+s.cards+' 🌙', 'Gekauft!'); }; };
    draw(); (el('cdOver')||cdRoot()).appendChild(O); sfxOpen(); }


