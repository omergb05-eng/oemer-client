  // ================= ADMIN: Aktionen als Funktionen (für Drehbuch & Buttons) =================
  async function admDoEvents(keys, min){
    keys=(keys||[]).filter(k=>EV_ALL.some(e=>e.key===k)); if(!keys.length) return;
    const now=Date.now(), cur=onLiveEvents(ON.live).filter(e=>!keys.includes(e.key));
    const add=keys.map((k,i)=>({id:'e'+now+'_'+i, key:k, start:now, end:now+min*60000}));
    const names=keys.map(k=>{ const e=EV_ALL.find(x=>x.key===k); return e.icon+' '+e.name; }).join(', ');
    await adminWrite({events:cur.concat(add), event:null}, '⚡ '+names+' für '+admMinLabel(min)+' gestartet', '⚡');
  }
  async function admDoMsg(text, style, live){
    const t=String(text||'').trim().slice(0,120); if(!t) return;
    await adminWrite({msg:{id:'m'+Date.now(), text:t, style:style||'white', until:Date.now()+(live?0.2:5)*60000, live:!!live}}, '📢 Nachricht: „'+t.slice(0,40)+'“', '📢');
  }
  async function admDoPoll(q, opts, sec){
    q=String(q||'').trim().slice(0,140); opts=(opts||[]).map(o=>String(o||'').trim().slice(0,24)).filter(Boolean).slice(0,4);
    if(!q || opts.length<2) return;
    const now=Date.now(), id='p'+now, until=now+sec*1000;
    try{ await ON.fs.setDoc(ON.fs.doc(ON.db,'polls',id), {q, opts, start:now, until}); }
    catch(e){ showToast('⛔ Umfrage: '+((e&&e.code)||'Fehler')); return; }
    await adminWrite({poll:{id, q, opts, start:now, until}}, '📊 Umfrage: „'+q.slice(0,40)+'“', '📊');
  }
  async function admDoGift(amount, text){
    const a=Math.round((+amount||0)*100)/100; if(!(a>0)) return;
    await adminWrite({gift:{id:'g'+Date.now(), amount:a, text:String(text||'').slice(0,60), until:Date.now()+7*86400000}}, '🎁 '+fmtMoney(a)+' an alle verschenkt', '🎁');
  }
