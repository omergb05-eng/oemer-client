  // ================= ADMIN: Drehbuch („Admin Abuse“-Show vorbereiten, speichern, abspielen) =================
  const SHOW_KEY = SAVE_NS+'admShows';
  const SHOW_TYPES = {
    msg:{i:'📢', n:'Text', w:7}, ev:{i:'⚡', n:'Events', w:5}, poll:{i:'📊', n:'Umfrage', w:0}, gift:{i:'🎁', n:'Geschenk', w:5}, wait:{i:'⏱️', n:'Pause', w:30}, stop:{i:'⏹️', n:'Events stoppen', w:2}, snap:{i:'🫰', n:'Snap', w:8}, hack:{i:'💀', n:'Hack-Film', w:380}
  };
  let showEd=null; const SHOW={run:null};
  function showList(){ try{ return JSON.parse(localStorage.getItem(SHOW_KEY)||'[]')||[]; }catch(e){ return []; } }
  function showSaveList(l){ try{ localStorage.setItem(SHOW_KEY, JSON.stringify(l)); }catch(e){} }
  function showNewStep(t){
    const w=SHOW_TYPES[t].w;
    if(t==='msg') return {t, text:'', style:'gold', live:true, wait:w};
    if(t==='ev') return {t, keys:[], min:5, wait:w};
    if(t==='poll') return {t, q:'', opts:'Nein, Ja', sec:60, wait:70};
    if(t==='gift') return {t, amount:'1M', text:'', wait:w};
    if(t==='stop') return {t, wait:w};
    if(t==='snap') return {t, keys:[], min:5, text:'', wait:w};
    if(t==='hack') return {t, wait:w};
    return {t:'wait', wait:w};
  }
  function showStepLabel(st){
    const T=SHOW_TYPES[st.t];
    if(st.t==='msg') return T.i+' „'+(st.text||'…').slice(0,34)+'“';
    if(st.t==='ev') return T.i+' '+(st.keys.length?st.keys.map(k=>{ const e=EV_ALL.find(x=>x.key===k); return e?e.icon:''; }).join(' ')+' · '+st.min+' Min':'kein Event gewählt');
    if(st.t==='poll') return T.i+' '+(st.q||'Frage …').slice(0,34);
    if(st.t==='gift') return T.i+' '+(st.amount||'0')+' an alle';
    if(st.t==='stop') return T.i+' alle Events stoppen';
    if(st.t==='snap') return T.i+' Snap: '+(st.keys.length?st.keys.map(k=>{ const e=EV_ALL.find(x=>x.key===k); return e?e.icon:''; }).join(' ')+' · '+st.min+' Min':'kein Event gewählt');
    if(st.t==='hack') return T.i+' Hack-Film für alle (ca. 6 Min)';
    return T.i+' '+st.wait+' Sek warten';
  }
  function showDur(sc){ return sc.steps.reduce((a,s)=>a+(+s.wait||0),0); }
  function showFmtDur(sec){ return sec>=60 ? Math.floor(sec/60)+' Min '+(sec%60?sec%60+' Sek':'') : sec+' Sek'; }
  async function showExec(st){
    if(st.t==='msg') return admDoMsg(st.text, st.style, st.live);
    if(st.t==='ev') return admDoEvents(st.keys, Math.max(1, Math.min(240, +st.min||5)));
    if(st.t==='poll') return admDoPoll(st.q, String(st.opts||'').split(','), Math.max(10, Math.min(1800, +st.sec||60)));
    if(st.t==='gift') return admDoGift(parseAmt(st.amount), st.text);
    if(st.t==='stop') return adminWrite({events:[], event:null}, '⏹️ Alle Events gestoppt', '⏹️');
    if(st.t==='snap') return admDoSnap(st.keys, Math.max(1, Math.min(240, +st.min||5)), st.text);
    if(st.t==='hack') return admDoHack();
  }
  function showStart(sc){
    if(SHOW.run){ showToast('🎬 Es läuft schon eine Show'); return; }
    if(!sc.steps.length){ showToast('✏️ Die Show hat noch keine Schritte'); return; }
    SHOW.run={id:sc.id, name:sc.name, steps:JSON.parse(JSON.stringify(sc.steps)), i:-1, nextAt:0, timer:null};
    admLog('🎬', 'Show gestartet: '+sc.name); sfxWin();
    showNext();
  }
  async function showNext(){
    const R=SHOW.run; if(!R) return;
    R.i++;
    if(R.i>=R.steps.length){ admLog('🎬', 'Show beendet: '+R.name); showToast('🎬 Show „'+R.name+'“ beendet'); SHOW.run=null; if(currentApp==='admin') adminRender(); return; }
    const st=R.steps[R.i];
    try{ await showExec(st); }catch(e){}
    if(!SHOW.run || SHOW.run!==R) return;
    const w=Math.max(0, +st.wait||0)*1000; R.nextAt=Date.now()+w;
    R.timer=setTimeout(showNext, w);
    if(currentApp==='admin') adminRender();
  }
  function showStop(){ const R=SHOW.run; if(!R) return; clearTimeout(R.timer); SHOW.run=null; admLog('⏹️','Show abgebrochen: '+R.name); showToast('⏹️ Show abgebrochen'); if(currentApp==='admin') adminRender(); }
  function showSkip(){ const R=SHOW.run; if(!R) return; clearTimeout(R.timer); showNext(); }
  function showRunBar(){
    const R=SHOW.run; if(!R) return '';
    const st=R.steps[R.i], left=Math.max(0, R.nextAt-Date.now()), nx=R.steps[R.i+1];
    return '<div class="showRun"><div class="srTop"><b>🎬 '+musEsc(R.name)+'</b><span>Schritt '+(R.i+1)+'/'+R.steps.length+'</span></div>'+
      '<div class="srNow">'+(st?musEsc(showStepLabel(st)):'')+'</div>'+
      '<div class="srNext">'+(nx?'Als Nächstes: '+musEsc(showStepLabel(nx))+' in <b class="admT" data-end="'+R.nextAt+'">'+evMMSS(left)+'</b>':'Letzter Schritt · Ende in <b class="admT" data-end="'+R.nextAt+'">'+evMMSS(left)+'</b>')+'</div>'+
      '<div class="srBtns"><button class="admMini" id="srSkip">⏭️ Weiter</button><button class="admMini red" id="srStop">⏹️ Stopp</button></div></div>';
  }
  function showRunBind(){ if(el('srSkip')) el('srSkip').onclick=showSkip; if(el('srStop')) el('srStop').onclick=showStop; }
  function admShowHtml(){
    const esc=musEsc; let h='';
    if(showEd) return admShowEditHtml();
    const list=showList();
    h+=admPlanHtml();
    h+='<div class="admSec">Deine Shows <span>'+list.length+'</span></div>';
    h+='<p class="admHint" style="margin-top:0">Plane deinen „Admin Abuse“ vorher: Texte, Events, Umfragen und Geschenke in der richtigen Reihenfolge – mit Pausen dazwischen. Dann startest du alles mit einem Tipp. Lass das Admin-Panel bzw. das Spiel offen, solange die Show läuft.</p>';
    h+= list.length ? '<div class="admList">'+list.map(sc=>'<div class="showRow"><div class="srInfo"><b>'+esc(sc.name)+'</b><small>'+sc.steps.length+' Schritte · ca. '+showFmtDur(showDur(sc))+'</small><div class="srSteps">'+sc.steps.slice(0,8).map(st=>SHOW_TYPES[st.t].i).join(' ')+'</div></div>'+
      '<div class="srAct"><button class="admMini gold" data-shplay="'+sc.id+'"'+(SHOW.run?' disabled':'')+'>▶ Start</button><button class="admMini" data-shplan="'+sc.id+'" title="Automatisch starten">⏰</button><button class="admMini" data-shedit="'+sc.id+'">✏️</button><button class="admMini red" data-shdel="'+sc.id+'">🗑️</button></div></div>').join('')+'</div>'
      : '<div class="admEmpty">Noch keine Show gespeichert</div>';
    h+='<button class="admGo" id="shNew">＋ Neue Show planen</button>';
    if(!list.length) h+='<button class="admGo ghost" id="shDemo">✨ Beispiel-Show anlegen</button>';
    return h;
  }
  function admShowEditHtml(){
    const esc=musEsc, E=showEd;
    let h='<div class="admSec">Show bearbeiten</div><input id="shName" maxlength="40" placeholder="Name, z. B. Freitag Admin Abuse" value="'+esc(E.name)+'">';
    h+='<div class="showSum">'+E.steps.length+' Schritte · Dauer ca. '+showFmtDur(showDur(E))+'</div>';
    E.steps.forEach((st,i)=>{
      const T=SHOW_TYPES[st.t];
      h+='<div class="showStep"><div class="ssHead"><span class="ssNum">'+(i+1)+'</span><b>'+T.i+' '+T.n+'</b><span class="ssBtns"><button data-sup="'+i+'"'+(i?'':' disabled')+'>▲</button><button data-sdn="'+i+'"'+(i<E.steps.length-1?'':' disabled')+'>▼</button><button data-sdel="'+i+'" class="del">✕</button></span></div>';
      if(st.t==='msg'){
        h+='<textarea data-sf="'+i+':text" maxlength="120" placeholder="z. B. Hey Chat! Willkommen zum Admin Abuse 👑">'+esc(st.text)+'</textarea>'+
          '<div class="ssStyles">'+AS_STYLES.map(x=>'<button class="'+(st.style===x.k?'on':'')+'" data-sst="'+i+':'+x.k+'"><i class="sw-'+x.k+'"'+(x.c?' style="background:'+x.c+'"':'')+'></i></button>').join('')+'</div>'+
          '<label class="ssChk"><input type="checkbox" data-sck="'+i+':live"'+(st.live?' checked':'')+'> 🔴 Live (nur wer gerade spielt sieht es)</label>';
      } else if(st.t==='hack'){
        h+='<p class="admHint" style="margin:4px 0">💀 Startet den ganzen Hack-Film für alle (Intro, Kampf, Finale, Galaxy). Danach am besten ca. 380 Sek warten.</p>';
      } else if(st.t==='ev'||st.t==='snap'){
        if(st.t==='snap') h+='<input data-sf="'+i+':text" maxlength="40" placeholder="Snap-Text, z. B. DER ADMIN HAT GESCHNIPST" value="'+esc(st.text||'')+'">';
        h+='<div class="ssEvs">'+EV_ALL.map(e=>'<button class="'+(st.keys.includes(e.key)?'on':'')+'" data-sev="'+i+':'+e.key+'">'+e.icon+' '+esc(e.name)+'</button>').join('')+'</div>'+
          '<label class="ssNumIn"><span>Dauer</span><input type="number" min="1" max="240" data-sf="'+i+':min" value="'+st.min+'"><span>Min</span></label>';
      } else if(st.t==='poll'){
        h+='<input data-sf="'+i+':q" maxlength="140" placeholder="Frage, z. B. Soll 5X Money kommen?" value="'+esc(st.q)+'">'+
          '<input data-sf="'+i+':opts" maxlength="110" placeholder="Antworten mit Komma, z. B. Nein, Ja" value="'+esc(st.opts)+'">'+
          '<label class="ssNumIn"><span>Abstimmen für</span><input type="number" min="10" max="1800" data-sf="'+i+':sec" value="'+st.sec+'"><span>Sek</span></label>';
      } else if(st.t==='gift'){
        h+='<input data-sf="'+i+':amount" placeholder="Betrag, z. B. 1M" value="'+esc(st.amount)+'"><input data-sf="'+i+':text" maxlength="60" placeholder="Text (optional)" value="'+esc(st.text)+'">';
      }
      h+='<label class="ssNumIn wait"><span>'+(st.t==='wait'?'Warten':'Danach warten')+'</span><input type="number" min="0" max="3600" data-sf="'+i+':wait" value="'+st.wait+'"><span>Sek</span></label></div>';
    });
    h+='<div class="admSec">Schritt hinzufügen</div><div class="showAdd">'+Object.entries(SHOW_TYPES).map(([k,T])=>'<button data-sadd="'+k+'">'+T.i+' '+T.n+'</button>').join('')+'</div>';
    h+='<div class="showEdBtns"><button class="admGo ghost" id="shCancel">Abbrechen</button><button class="admGo" id="shSave">💾 Speichern</button></div>';
    return h;
  }
  function admShowBind(){
    const box=el('adminBody');
    if(!showEd){
      admPlanBind();
      if(el('shNew')) el('shNew').onclick=()=>{ showEd={id:'s'+Date.now(), name:'', steps:[showNewStep('msg')]}; adminRender(); };
      if(el('shDemo')) el('shDemo').onclick=()=>{ const l=showList(); l.unshift({id:'s'+Date.now(), name:'Admin Abuse (Beispiel)', steps:[
          {t:'msg', text:'Hey Chat! Willkommen zum Admin Abuse 👑', style:'rainbow', live:true, wait:8},
          {t:'ev', keys:['brazil'], min:5, wait:20},
          {t:'poll', q:'Soll als Nächstes 5X Money kommen?', opts:'Nein, Ja', sec:45, wait:50},
          {t:'msg', text:'Ihr habt entschieden … 5X MONEY! 🤑', style:'gold', live:true, wait:4},
          {t:'ev', keys:['money5'], min:5, wait:30},
          {t:'gift', amount:'1M', text:'Danke fürs Mitmachen!', wait:5}]}); showSaveList(l); adminRender(); };
      box.querySelectorAll('[data-shplay]').forEach(b=>b.onclick=()=>{ const sc=showList().find(x=>x.id===b.dataset.shplay); if(sc) showStart(sc); });
      box.querySelectorAll('[data-shedit]').forEach(b=>b.onclick=()=>{ const sc=showList().find(x=>x.id===b.dataset.shedit); if(sc){ showEd=JSON.parse(JSON.stringify(sc)); adminRender(); el('adminBody').scrollTop=0; } });
      box.querySelectorAll('[data-shdel]').forEach(b=>b.onclick=()=>{ const sc=showList().find(x=>x.id===b.dataset.shdel); if(!sc) return; clAsk('Show löschen?', '„'+sc.name+'“ wird gelöscht.', [{label:'Löschen', cls:'red', fn:()=>{ showSaveList(showList().filter(x=>x.id!==sc.id)); adminRender(); }},{label:'Abbrechen', cls:'ghost'}]); });
      return;
    }
    const E=showEd;
    el('shName').oninput=()=>{ E.name=el('shName').value; };
    box.querySelectorAll('[data-sf]').forEach(x=>x.oninput=()=>{ const [i,f]=x.dataset.sf.split(':'); const st=E.steps[+i]; st[f]=(x.type==='number')?(+x.value||0):x.value; const sum=box.querySelector('.showSum'); if(sum) sum.textContent=E.steps.length+' Schritte · Dauer ca. '+showFmtDur(showDur(E)); });
    box.querySelectorAll('[data-sck]').forEach(x=>x.onchange=()=>{ const [i,f]=x.dataset.sck.split(':'); E.steps[+i][f]=x.checked; });
    box.querySelectorAll('[data-sst]').forEach(b=>b.onclick=()=>{ const [i,k]=b.dataset.sst.split(':'); E.steps[+i].style=k; adminRender(); });
    box.querySelectorAll('[data-sev]').forEach(b=>b.onclick=()=>{ const [i,k]=b.dataset.sev.split(':'), st=E.steps[+i], j=st.keys.indexOf(k); if(j>=0) st.keys.splice(j,1); else st.keys.push(k); b.classList.toggle('on'); });
    box.querySelectorAll('[data-sup]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.sup; [E.steps[i-1],E.steps[i]]=[E.steps[i],E.steps[i-1]]; adminRender(); });
    box.querySelectorAll('[data-sdn]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.sdn; [E.steps[i+1],E.steps[i]]=[E.steps[i],E.steps[i+1]]; adminRender(); });
    box.querySelectorAll('[data-sdel]').forEach(b=>b.onclick=()=>{ E.steps.splice(+b.dataset.sdel,1); adminRender(); });
    box.querySelectorAll('[data-sadd]').forEach(b=>b.onclick=()=>{ E.steps.push(showNewStep(b.dataset.sadd)); adminRender(); setTimeout(()=>{ const sb=el('adminBody'); sb.scrollTop=sb.scrollHeight; },30); });
    el('shCancel').onclick=()=>{ showEd=null; adminRender(); };
    el('shSave').onclick=()=>{
      E.name=(E.name||'').trim()||'Show '+new Date().toLocaleDateString('de-DE');
      const l=showList(), i=l.findIndex(x=>x.id===E.id); if(i>=0) l[i]=E; else l.unshift(E); showSaveList(l);
      showEd=null; showToast('💾 Show gespeichert'); sfxCoin(); adminRender();
    };
  }
