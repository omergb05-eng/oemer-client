  // ===================================================================================
  // ============ SHARD SHOP: Shards aus dem Bosskampf gegen Events & Geld tauschen ============
  // ===================================================================================
  const fmtShards=n=>{ n=Math.floor(+n||0); if(n>=1e6) return (Math.floor(n/1e5)/10).toLocaleString('de-DE')+'M'; if(n>=1e4) return (Math.floor(n/100)/10).toLocaleString('de-DE')+'K'; return n.toLocaleString('de-DE'); };
  function shardIco(sz){ sz=sz||18; return '<svg class="shIco" viewBox="0 0 40 64" width="'+Math.round(sz*0.62)+'" height="'+sz+'" aria-hidden="true"><defs><linearGradient id="shA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#efd9ff"/><stop offset=".42" stop-color="#a64dff"/><stop offset="1" stop-color="#4b0fa8"/></linearGradient><linearGradient id="shB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a3cf0"/><stop offset="1" stop-color="#3a0a86"/></linearGradient></defs>'+
    '<g transform="rotate(14 20 32)"><path d="M22 2 L34 17 L31 50 L17 62 L6 46 L8 14 Z" fill="url(#shA)" stroke="#2a0660" stroke-width="2.4" stroke-linejoin="round"/><path d="M22 2 L34 17 L31 50 L17 62 L20 29 Z" fill="url(#shB)"/><path d="M22 2 L8 14 L12 21 L20 29 Z" fill="#fff" opacity=".42"/>'+
    '<rect x="11" y="25" width="4.5" height="4.5" rx=".8" fill="#5a16b8" opacity=".75"/><rect x="12" y="34" width="4.5" height="4.5" rx=".8" fill="#5a16b8" opacity=".75"/><rect x="24" y="22" width="4.5" height="4.5" rx=".8" fill="#2a0660" opacity=".6"/><rect x="24" y="33" width="4.5" height="4.5" rx=".8" fill="#2a0660" opacity=".6"/><rect x="22" y="44" width="4.5" height="4.5" rx=".8" fill="#2a0660" opacity=".6"/></g></svg>'; }
  const SS_EV_MIN=5;   // gekaufte Events laufen 5 Minuten (nur bei dir)
  const SS_ITEMS=[
    {id:'ev_money', t:'ev', key:'money', n:'2X Money', ico:'🍀', p:450, tag:SS_EV_MIN+' Min'},
    {id:'ev_concert', t:'ev', key:'concert', n:'Madison Beer', ico:'🎤', p:900, tag:SS_EV_MIN+' Min'},
    {id:'ev_brazil', t:'ev', key:'brazil', n:'Brazil Event', ico:'🇧🇷', p:900, tag:SS_EV_MIN+' Min'},
    {id:'ev_crab', t:'ev', key:'crab', n:'Crab Rave', ico:'🦀', p:900, tag:SS_EV_MIN+' Min'},
    {id:'snap', t:'snap', n:'Random Snap', ico:'🫰', p:2000, tag:'2 Events'},
    {id:'m10k', t:'money', v:1e4, n:'10K €', ico:'💵', p:500, tag:'+10.000 €'},
    {id:'m100k', t:'money', v:1e5, n:'100K €', ico:'💰', p:4500, tag:'+100.000 €'},
    {id:'m1m', t:'money', v:1e6, n:'1M €', ico:'💰', p:40000, tag:'+1 Mio. €'},
    {id:'m10m', t:'money', v:1e7, n:'10M €', ico:'🏦', p:300000, tag:'+10 Mio. €'},
    {id:'m1b', t:'money', v:1e9, n:'1B €', ico:'👑', p:2500000, tag:'+1 Mrd. €'}
  ];
  const SS_SNAP_POOL=['money','money3','money4','money5','stocks','brazil','crab','concert','prime','vertiy','tjr','xmas','halloween','chipi','gatito','oiia','russia','espresso'];
  // Persönliche Events (gekauft) – zählen nur für dich
  function ssPersonal(){ const now=Date.now(); try{ gxState.pev=(gxState.pev||[]).filter(e=>e && e.end>now); return gxState.pev; }catch(e){ return []; } }
  function ssEvAdd(key, min, delay){ const now=Date.now()+(delay||0), L=ssPersonal(), cur=L.find(e=>e.key===key && e.end>now);
    if(cur) cur.end+=min*60000; else L.push({key, start:now, end:now+min*60000, id:'p'+now+key}); }
  function ssBuy(id){ const it=SS_ITEMS.find(x=>x.id===id); if(!it) return; const have=gxState.sh||0;
    if(have<it.p){ showToast('💎 Zu wenig Shards – dir fehlen '+fmtShards(it.p-have)+'. Kämpf gegen '+HK_NAME+'!'); try{ sfxError(); }catch(e){} return; }
    const what=it.t==='ev'?it.n+' für '+SS_EV_MIN+' Minuten (nur bei dir)':it.t==='snap'?'2 zufällige Events mit Snap-Animation ('+SS_EV_MIN+' Minuten)':it.tag+' auf dein Konto';
    clAsk(it.ico+' '+it.n+' kaufen?', what+' für '+it.p.toLocaleString('de-DE')+' Shards.', [{label:'💎 Kaufen · '+fmtShards(it.p), cls:'', fn:()=>ssDo(it)}, {label:'Abbrechen', cls:'ghost'}]); }
  function ssDo(it){ if((gxState.sh||0)<it.p) return; gxState.sh-=it.p;
    if(it.t==='money'){ money=Math.round(((money||0)+it.v)*100)/100; try{ logTx(it.v,'Shard Shop: '+it.n); sfxCoin(); }catch(e){} showToast('💰 +'+fmtMoney(it.v)+' € aus dem Shard Shop'); }
    else if(it.t==='ev'){ ssEvAdd(it.key, SS_EV_MIN, 0); try{ evTick(); }catch(e){} showToast(it.ico+' '+it.n+' läuft jetzt '+SS_EV_MIN+' Minuten!'); }
    else { const pool=SS_SNAP_POOL.filter(k=>EV_ALL.some(e=>e.key===k)), a=pool.splice(Math.floor(Math.random()*pool.length),1)[0], b=pool.splice(Math.floor(Math.random()*pool.length),1)[0];
      [a,b].forEach(k=>ssEvAdd(k, SS_EV_MIN, typeof SNAP_DELAY==='number'?SNAP_DELAY:4600)); try{ openApp('home'); }catch(e){} setTimeout(()=>{ try{ snapPlay({keys:[a,b], min:SS_EV_MIN, text:'DU HAST GESCHNIPST'}); }catch(e){} },250); }
    try{ updateHud(); saveCurrentAccount(); }catch(e){} if(currentApp==='shards') ssRender(); }
  // ---- App ----
  let ssTick=null;
  function ssOpen(){ ssRender(); clearInterval(ssTick); ssTick=setInterval(()=>{ if(currentApp!=='shards'){ clearInterval(ssTick); return; } ssRender(true); },1000); }
  function ssNextBoss(){ const H=3600000, now=Date.now(); let s=Math.floor(now/H)*H+GX_MIN*60000; if(s+GX_DUR<=now) s+=H; return s; }
  function ssRender(soft){ const root=el('ssRoot'); if(!root) return; const sh=gxState.sh||0, L=gxBossLvl(), bw=gxBossWin(), unl=gxUnlocked()||MODDED, now=Date.now(), pev=ssPersonal();
    const boss=!unl?'<div class="ssBoss lock"><div class="ssBossMan">'+HK_MAN+'</div><div><b>🔒 Bosskampf gesperrt</b><small>Erst wenn der Owner den Hack-Angriff gestartet hat und '+HK_NAME+' zerstört ist, kommt der Boss jede Stunde mit Galaxy zurück.</small></div></div>':
      '<div class="ssBoss"><div class="ssBossMan">'+HK_MAN+'</div><div class="ssBossI"><b>⚔️ '+HK_NAME+' <em>Lv '+L+'</em></b><small>Bis zu '+shardIco(13)+' '+fmtShards(gxBossMax(L))+' pro Kampf · '+(gxState.bf||0)+' Kämpfe</small><i class="ssLvl"><u style="width:'+(L>=10?100:((gxState.bf||0)%10)*10)+'%"></u></i><small>'+(L>=10?'Max-Level 🔥':'Noch '+(10-((gxState.bf||0)%10))+' Kämpfe bis Lv '+(L+1)+' ('+fmtShards(gxBossMax(L+1))+')')+'</small></div>'+
      (bw?'<button class="ssFight" id="ssFight">⚔️ JETZT<br>KÄMPFEN</button>':'<div class="ssNext"><small>Nächster Kampf</small><b>'+new Date(ssNextBoss()).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+'</b><small>mit Galaxy</small></div>')+'</div>';
    const card=it=>{ const run=it.t==='ev'?pev.find(e=>e.key===it.key && e.start<=now):null, poor=sh<it.p;
      return '<div class="ssCard'+(it.t==='money'?' money':'')+'"><div class="ssTitle">'+musEsc(it.n)+'</div><div class="ssArt"><i class="ssRays"></i><span class="ssEmo">'+it.ico+'</span>'+(run?'<em class="ssTag on">▶ '+evMMSS(run.end-now)+'</em>':'<em class="ssTag">'+musEsc(it.tag)+'</em>')+'</div><button class="ssBuy'+(poor?' poor':'')+'" data-ssb="'+it.id+'">'+shardIco(22)+'<b>'+fmtShards(it.p)+'</b></button></div>'; };
    const html='<div class="ssTop"><button class="ssBack" id="ssBack">‹</button><div class="ssTit"><b>Shard Shop</b><small>Shards gibt es nur im Bosskampf</small></div><div class="ssBal">'+shardIco(22)+'<b>'+fmtShards(sh)+'</b></div></div>'+
      '<div class="ssBody">'+boss+'<div class="ssSec">⚡ Events <small>'+SS_EV_MIN+' Minuten · nur bei dir</small></div><div class="ssGrid">'+SS_ITEMS.filter(x=>x.t!=='money').map(card).join('')+'</div>'+
      '<div class="ssSec">💰 Geld</div><div class="ssGrid">'+SS_ITEMS.filter(x=>x.t==='money').map(card).join('')+'</div><p class="ssHint">💡 Alle 10 Bosskämpfe steigt das Boss-Level – mehr Shards pro Kampf (Lv 10: bis zu 100K).</p></div>';
    if(soft && root.dataset.sig===html) return; const sc=(root.querySelector('.ssBody')||{}).scrollTop||0; root.dataset.sig=html; root.innerHTML=html; const b=root.querySelector('.ssBody'); if(b) b.scrollTop=sc;
    el('ssBack').onclick=()=>openApp('home'); if(el('ssFight')) el('ssFight').onclick=()=>gxBossAsk();
    root.querySelectorAll('[data-ssb]').forEach(x=>x.onclick=()=>ssBuy(x.dataset.ssb)); }
