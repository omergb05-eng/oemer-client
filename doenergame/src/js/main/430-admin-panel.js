  // ================= ADMIN-PANEL =================
  let admTab='events';
  let admSel={evs:['money4'], evMin:5, msgMin:0.2, msg:'', style:'white', giftAmt:'', giftText:''};
  const ADM_EV_MIN=[1,2,3,5,10,15,20,30,45,60,90,120];
  const ADM_MSG_MIN=[{v:0.2,l:'🔴 Live'},{v:5,l:'5 Min'},{v:15,l:'15 Min'},{v:60,l:'1 Std'},{v:360,l:'6 Std'},{v:1440,l:'24 Std'}];
  const ADM_GIFT_QUICK=['10k','100k','1M','10M','100M'];
  const ADM_GROUPS=[{t:'Boost',keys:['stocks']},{t:'Musik-Events',note:'Mit Song & Lichtshow – es läuft immer nur ein Song',keys:['concert','brazil','crab']}];
  const admMinLabel = m => m>=60 && m%60===0 ? (m/60)+' Std' : m>=60 ? Math.floor(m/60)+' Std '+(m%60)+' Min' : m+' Min';
  function admLog(icon, text){ try{ const l=JSON.parse(localStorage.getItem(SAVE_NS+'admLog')||'[]'); l.unshift({t:Date.now(), i:icon, x:text}); localStorage.setItem(SAVE_NS+'admLog', JSON.stringify(l.slice(0,60))); }catch(e){} }
  function admLogList(){ try{ return JSON.parse(localStorage.getItem(SAVE_NS+'admLog')||'[]'); }catch(e){ return []; } }
  function adminOpen(){ onAuthInit(); adminRender(); }
  function admFilterHtml(){
    const ex=chExtra();
    let h='<div class="admSec">🚫 Chat-Filter</div><p class="admHint" style="margin:0 0 10px">Eingebaut: deutsche & englische Beleidigungen und rassistische Wörter (auch mit Leetspeak wie hur3n50hn). <b>1. Mal:</b> Nachricht wird blockiert + Mahnung. <b>2. Mal:</b> automatische Sperre. Entsperren unter 👥 Spieler setzt auch die Mahnung zurück.</p>';
    h+='<div class="admSec">Eigene Wörter</div><div class="admFRow"><input id="admFIn" maxlength="30" placeholder="Wort hinzufügen …" autocomplete="off"><button class="admMini gold" id="admFAdd">+ Sperren</button></div>';
    h+=ex.length?'<div class="admChips">'+ex.map(w=>'<button class="admChip" data-fdel="'+musEsc(w)+'">'+musEsc(w)+' ✕</button>').join('')+'</div>':'<div class="admEmpty">Noch keine eigenen Wörter</div>';
    h+='<div class="admSec">Test</div><div class="admFRow"><input id="admFTest" placeholder="Satz testen …" autocomplete="off"><span id="admFRes" class="admFRes"></span></div>';
    return h;
  }
  function admFilterBind(){
    const add=()=>{ const w=(el('admFIn').value||'').toLowerCase().replace(/[^a-zäöüß]/g,'').replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss'); if(w.length<3){ showToast('Mindestens 3 Buchstaben'); return; }
      const ex=chExtra(); if(ex.includes(w)){ showToast('Steht schon drin'); return; } adminWrite({chatBan:ex.concat([w]).slice(-200)}, '🚫 „'+w+'“ im Chat gesperrt', '🚫'); };
    el('admFAdd').onclick=add; el('admFIn').onkeydown=e=>{ if(e.key==='Enter') add(); };
    document.querySelectorAll('#adminBody [data-fdel]').forEach(b=>b.onclick=()=>{ const w=b.dataset.fdel; adminWrite({chatBan:chExtra().filter(x=>x!==w)}, '✅ „'+w+'“ wieder erlaubt', '✅'); });
    el('admFTest').oninput=()=>{ const v=el('admFTest').value, r=el('admFRes'); if(!v){ r.textContent=''; return; } const bad=chBadHit(v); r.textContent=bad?'🚫 blockiert':'✅ ok'; r.className='admFRes '+(bad?'bad':'ok'); };
  }
  function admAppsHtml(){
    const off=appsOffList();
    let h='<div class="admSec">Apps an / aus'+(off.length?'<button class="admMini" id="admAppsAllOn">Alle an</button>':'')+'</div>';
    h+='<p class="admHint" style="margin:0 0 10px">Tippe auf eine App, um sie für <b>alle Spieler</b> sofort zu deaktivieren oder wieder zu aktivieren. Wer gerade drin ist, landet auf dem Homescreen. Du als Admin kommst trotzdem rein.</p>';
    h+='<div class="admApps">'+ADM_APPS.map(([k,i,n])=>'<button class="admApp'+(off.includes(k)?' off':'')+'" data-appt="'+k+'"><span>'+i+'</span><b>'+musEsc(n)+'</b><i>'+(off.includes(k)?'AUS':'AN')+'</i></button>').join('')+'</div>';
    h+='<p class="admHint">'+(off.length?'⛔ '+off.length+' App'+(off.length>1?'s':'')+' deaktiviert':'✅ Alle Apps sind an')+'. Einstellungen, Knast & Admin lassen sich nicht abschalten.</p>';
    h+=admEvOffHtml();
    return h;
  }
  function admAppsBind(){
    document.querySelectorAll('#adminBody [data-appt]').forEach(b=>b.onclick=()=>{ const k=b.dataset.appt, off=appsOffList(), on=off.includes(k);
      const next=on?off.filter(x=>x!==k):off.concat([k]);
      adminWrite({appsOff:next}, (on?'✅ ':'⛔ ')+appOffName(k)+(on?' aktiviert':' deaktiviert'), on?'✅':'⛔'); });
    if(el('admAppsAllOn')) el('admAppsAllOn').onclick=()=>adminWrite({appsOff:[]}, '✅ Alle Apps wieder aktiviert', '✅');
    admEvOffBind();
  }
