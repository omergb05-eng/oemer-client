  // =====================================================================================
  // ============ 🛠️ ENTWICKLER-BEREICH (Admin-Panel, zusätzlich mit eigenem Passwort) ============
  // =====================================================================================
  // Das Passwort wird nie im Klartext gespeichert: in Firestore (live/state → devLock) liegt nur ein
  // PBKDF2-SHA-256-Hash (210.000 Runden + zufälliges Salz). Entsperrt bleibt der Bereich nur in diesem Tab
  // und sperrt sich nach Inaktivität automatisch wieder. Schreiben dürfen sowieso nur eingetragene Admins.
  // Passwort vergessen? Firestore → live → state → Feld „devLock“ löschen, danach neues Passwort festlegen.
  const DEV_ITER=210000, DEV_TABS=['devsk','devnpc','devsec'];
  const DV={fail:0, waitUntil:0, busy:false, msg:'', msgBad:false, pw:{}, sk:null, npc:null, del:null, mem:null, dirtySk:false, dirtyNpc:false};
  const devLockCfg=()=>{ try{ const L=ON.live && ON.live.devLock; return (L && L.hash && L.salt) ? L : null; }catch(e){ return null; } };
  const devIdle=()=>{ let m=20; try{ m=+localStorage.getItem('dpDevIdle')||20; }catch(e){} return [10,20,60].indexOf(m)>=0?m:20; };
  const devHex=b=>Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('');
  async function devHash(pw, saltHex, it){
    if(!(window.crypto && crypto.subtle)) throw new Error('nocrypto');
    const key=await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
    const salt=new Uint8Array(saltHex.match(/../g).map(h=>parseInt(h,16)));
    return devHex(await crypto.subtle.deriveBits({name:'PBKDF2', hash:'SHA-256', salt, iterations:it||DEV_ITER}, key, 256)); }
  const devSalt=()=>{ const a=new Uint8Array(16); crypto.getRandomValues(a); return devHex(a); };
  const devEq=(a,b)=>{ a=String(a||''); b=String(b||''); if(a.length!==b.length) return false; let d=0; for(let i=0;i<a.length;i++) d|=a.charCodeAt(i)^b.charCodeAt(i); return d===0; };
  function devSessGet(){ let S=null; try{ S=JSON.parse(sessionStorage.getItem('dpDevOk')||'null'); }catch(e){} return S||DV.mem; }
  function devSessSet(S){ DV.mem=S; try{ if(S) sessionStorage.setItem('dpDevOk', JSON.stringify(S)); else sessionStorage.removeItem('dpDevOk'); }catch(e){} }
  function devIsOpen(){ const L=devLockCfg(), S=devSessGet(); if(!L || !S || !ON.user) return false;
    return S.h===L.hash.slice(0,24) && S.uid===ON.user.uid && Date.now()-S.t < devIdle()*60000; }
  function devTouch(){ const S=devSessGet(); if(S && devIsOpen()){ S.t=Date.now(); devSessSet(S); } }
  function devUnlockAs(L){ devSessSet({h:L.hash.slice(0,24), uid:ON.user.uid, t:Date.now()}); }
  function devLockNow(msg){ devSessSet(null); DV.pw={}; DV.sk=null; DV.npc=null; DV.dirtySk=DV.dirtyNpc=false; DV.msg=msg||''; DV.msgBad=false; }
  // Ganze Felder ersetzen (damit gelöschte Slots wirklich verschwinden)
  async function devWrite(patch, okText, icon){ const R=ON.fs.doc(ON.db,'live','state');
    try{ await ON.fs.updateDoc(R, patch); }
    catch(e){ if(e && e.code==='not-found'){ try{ await ON.fs.setDoc(R, patch, {merge:true}); }catch(e2){ return devWErr(e2); } } else return devWErr(e); }
    try{ ON.live=Object.assign({}, ON.live||{}, patch); }catch(e){}
    showToast(okText); try{ sfxWin(); }catch(e){} try{ admLog(icon||'🛠️', okText.replace(/^\S+\s/,'')); }catch(e){} return true; }
  function devWErr(e){ showToast(e&&e.code==='permission-denied' ? '⛔ Keine Admin-Rechte' : '⚠️ Fehler: '+((e&&e.code)||'offline')); try{ sfxError(); }catch(_){} return false; }
  // ── Promis: eigenes Modell für Prominenten-Häuser ──────────────────────────────────────────
  function devNpcAll(){ try{ if(ON.live){ const A=ON.live.npc||{}; skCfgPut('dpNpcCfg', A); return A; } }catch(e){} return skCfgGet('dpNpcCfg')||{}; }
  function devNpcCfg(id){ const N=devNpcAll()[id]; return (N && typeof N==='object') ? N : null; }
  function devNpcLook(f, base){ try{ const N=f && devNpcCfg(f.id);
      if(N && N.on!==false && N.file && typeof DP3!=='undefined' && DP3 && DP3.extReg){ const id='npc_'+f.id; DP3.extReg(id, N.file);
        if(DP3.extState(id)!=='err'){ const L=Object.assign({}, base, {ext:id}); delete L.real; return L; } } }catch(e){}
    return base; }
  // ── Oberfläche ────────────────────────────────────────────────────────────────────────────
  const dvE=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const dvPw=(k,ph,auto)=>'<label class="dvF"><span>'+ph+'</span><input type="password" data-pw="'+k+'" value="'+dvE(DV.pw[k]||'')+'" autocomplete="'+(auto||'current-password')+'" maxlength="128" placeholder="••••••••"></label>';
  const dvMsg=()=>DV.msg?'<div class="dvMsg'+(DV.msgBad?' bad':'')+'">'+dvE(DV.msg)+'</div>':'';
  function dvStrength(p){ p=p||''; let s=0; if(p.length>=8) s++; if(p.length>=12) s++; if(/[a-z]/.test(p)&&/[A-Z]/.test(p)) s++; if(/\d/.test(p)) s++; if(/[^A-Za-z0-9]/.test(p)) s++; return Math.min(4, s); }
  function dvStatePill(st){ return '<span class="dvPill '+(st==='ok'?'ok':st==='err'?'bad':st==='load'?'load':'')+'">'+(st==='ok'?'✓ geladen':st==='err'?'✗ nicht gefunden':st==='load'?'⏳ lädt …':'• ungeprüft')+'</span>'; }
  function devLockHtml(){ if(!ON.live) return '<div class="dvLock"><div class="dvShield">⏳</div><h3>Verbinde …</h3><p>Die Daten werden aus der Datenbank geladen.</p></div>'; const L=devLockCfg(), wait=Math.max(0, Math.ceil((DV.waitUntil-Date.now())/1000));
    if(!L){ const st=dvStrength(DV.pw.n1);
      return '<div class="dvLock"><div class="dvShield">🛡️</div><h3>Entwickler-Bereich einrichten</h3><p>Leg ein eigenes Passwort fest. Ohne dieses Passwort kommt niemand in Skins, Promi-Modelle & Einstellungen – auch nicht mit Admin-Login.</p>'+
        dvPw('n1','Neues Passwort (mind. 8 Zeichen)','new-password')+'<div class="dvMeter" data-s="'+st+'"><i></i><i></i><i></i><i></i></div>'+dvPw('n2','Passwort wiederholen','new-password')+dvMsg()+
        '<button class="admGo" id="dvSet"'+(DV.busy?' disabled':'')+'>'+(DV.busy?'⏳ Wird verschlüsselt …':'🔐 Passwort festlegen')+'</button><p class="dvSmall">Tipp: ein Satz aus mehreren Wörtern ist sicher und gut zu merken.</p></div>'; }
    return '<div class="dvLock"><div class="dvShield">🔒</div><h3>Gesperrt</h3><p>Gib dein Entwickler-Passwort ein.</p>'+dvPw('u','Passwort')+dvMsg()+
      '<button class="admGo" id="dvUnlock"'+(DV.busy||wait?' disabled':'')+'>'+(DV.busy?'⏳ Prüfe …':wait?'⏳ Warte '+wait+' s':'🔓 Entsperren')+'</button>'+
      '<details class="dvForgot"><summary>Passwort vergessen?</summary><p>Öffne die Firebase-Konsole → Firestore → <b>live</b> → <b>state</b> und lösche das Feld <b>devLock</b>. Danach kannst du hier ein neues Passwort festlegen.</p></details></div>'; }
  function devBarHtml(){ const S=devSessGet(); const left=S?Math.max(0, Math.ceil((devIdle()*60000-(Date.now()-S.t))/60000)):0;
    return '<div class="dvBar"><span class="dvDot"></span><b>Entsperrt</b><small>sperrt nach '+left+' Min. ohne Aktivität</small><button id="dvLockBtn">🔒 Sperren</button></div>'; }
  function devSkRowsInit(){ if(DV.sk) return DV.sk; DV.sk=skExtList(true).map(o=>({id:o.id, n:o.n, file:o.file, p:o.p, d:o.d||'', leg:!!o.leg, neu:!!o.neu, on:o.on!==false, c:o.c})); return DV.sk; }
  const devWaitHtml=()=>'<div class="dvEmpty">⏳ Daten werden aus der Datenbank geladen … einen Moment.</div>';
  function devSkHtml(){ if(!ON.live) return devWaitHtml(); const rows=devSkRowsInit(), live=skLiveShop(), feat=Array.isArray(live.feat)?live.feat:[];
    let h='<div class="dvIntro"><b>🧥 Shop-Skins</b><span>Die 4 Standard-Skins hat jeder. Alles, was im Item-Shop verkauft wird, legst du hier an: Datei hochladen → Slot anlegen → speichern.</span></div>';
    if(!rows.length) h+='<div class="dvEmpty">Noch keine Shop-Skins. Tippe auf <b>➕ Neuer Skin</b>.</div>';
    rows.forEach((r,i)=>{ const st=(typeof DP3!=='undefined'&&DP3)?DP3.extState(r.id):null;
      h+='<div class="dvRow c-'+dvE(r.c)+(r.on?'':' off')+'" data-dsk="'+i+'"><div class="dvRowH"><span class="dvSw"></span><b>'+dvE(r.n||r.id)+'</b><code>'+dvE(r.id)+'</code>'+dvStatePill(st)+
        '<button class="dvDel'+(DV.del===r.id?' sure':'')+'" data-ddel="'+i+'">'+(DV.del===r.id?'Wirklich löschen?':'🗑️')+'</button></div>'+
        '<div class="dvG2"><label class="dvF"><span>Name</span><input data-f="n" maxlength="30" value="'+dvE(r.n)+'"></label><label class="dvF"><span>Preis (Kebux)</span><input data-f="p" type="number" min="500" max="100000" step="500" value="'+r.p+'"></label></div>'+
        '<label class="dvF"><span>Datei auf deinem Server</span><input data-f="file" maxlength="120" value="'+dvE(r.file)+'" placeholder="./models/skins/datei.glb" spellcheck="false"></label>'+
        '<label class="dvF"><span>Beschreibung (optional)</span><input data-f="d" maxlength="160" value="'+dvE(r.d)+'" placeholder="z. B. Limitiert – nur diese Woche"></label>'+
        '<div class="dvTg"><label><input type="checkbox" data-f="on" '+(r.on?'checked':'')+'><span>Im Shop</span></label><label><input type="checkbox" data-f="leg" '+(r.leg?'checked':'')+'><span>Legendär</span></label><label><input type="checkbox" data-f="neu" '+(r.neu?'checked':'')+'><span>NEU</span></label>'+
        '<select data-f="c">'+Object.keys(SK_COLS).map(c=>'<option value="'+c+'" '+(c===r.c?'selected':'')+'>'+({blue:'Blau',purple:'Lila',orange:'Orange',green:'Grün',pink:'Pink',red:'Rot',gold:'Gold',teal:'Türkis',black:'Schwarz',brown:'Braun'}[c]||c)+'</option>').join('')+'</select></div></div>'; });
    const pool=rows.filter(r=>r.on);
    h+='<div class="admRow2"><button class="admGo ghost" id="dvSkAdd">➕ Neuer Skin</button><button class="admGo ghost" id="dvSkTest">🔄 Dateien prüfen</button></div>';
    if(pool.length) h+='<div class="admSec" style="margin-top:14px">⭐ Highlights (große Karten oben)</div><div class="dvG2">'+[0,1].map(i=>'<select class="dvSel" data-feat="'+i+'"><option value="">Automatisch</option>'+pool.map(s=>'<option value="'+dvE(s.id)+'" '+(feat[i]===s.id?'selected':'')+'>'+dvE(s.n||s.id)+'</option>').join('')+'</select>').join('')+'</div>';
    h+='<button class="admGo dvSave'+(DV.dirtySk?' dirty':'')+'" id="dvSkSave">💾 Skins speichern'+(DV.dirtySk?' · ungespeichert':'')+'</button>'+
      '<p class="dvSmall">⚠️ Die ID (grau) nie nachträglich ändern – Käufe hängen an ihr. Ausblenden statt löschen, wenn den Skin schon jemand gekauft hat.</p>';
    return h; }
  function devNpcRowsInit(){ if(DV.npc) return DV.npc; const fams=(typeof RE_FAMOUS!=='undefined'&&Array.isArray(RE_FAMOUS))?RE_FAMOUS:[];
    DV.npc=fams.map(f=>{ const N=devNpcCfg(f.id)||{}; return {id:f.id, n:f.n, tag:f.tag||'', file:N.file||'', on:!!(N.file && N.on!==false)}; }); return DV.npc; }
  function devNpcHtml(){ if(!ON.live) return devWaitHtml(); const rows=devNpcRowsInit();
    let h='<div class="dvIntro"><b>⭐ Promi-Modelle</b><span>Gib einem Promi in der Immobilien-App ein eigenes 3D-Modell. Ohne Datei bleibt die normale Spielfigur. Rig, Größe & Animationen passt das Spiel automatisch an.</span></div>';
    if(!rows.length) h+='<div class="dvEmpty">Keine Promis gefunden.</div>';
    rows.forEach((r,i)=>{ const st=(typeof DP3!=='undefined'&&DP3&&r.file)?DP3.extState('npc_'+r.id):null;
      h+='<div class="dvRow npc'+(r.on?'':' off')+'" data-dnp="'+i+'"><div class="dvRowH"><span class="dvAv">'+dvE((r.n||'?').charAt(0))+'</span><b>'+dvE(r.n)+'</b><small>'+dvE(r.tag)+'</small>'+(r.file?dvStatePill(st):'<span class="dvPill">Standard</span>')+'</div>'+
        '<label class="dvF"><span>Modell-Datei</span><input data-f="file" maxlength="120" value="'+dvE(r.file)+'" placeholder="./models/npc/'+dvE(r.id.replace(/^fm_/,''))+'.glb" spellcheck="false"></label>'+
        '<div class="dvTg"><label><input type="checkbox" data-f="on" '+(r.on?'checked':'')+'><span>Eigenes Modell benutzen</span></label></div></div>'; });
    h+='<div class="admRow2"><button class="admGo ghost" id="dvNpTest">🔄 Dateien prüfen</button></div>'+
      '<button class="admGo dvSave'+(DV.dirtyNpc?' dirty':'')+'" id="dvNpSave">💾 Promis speichern'+(DV.dirtyNpc?' · ungespeichert':'')+'</button>'+
      '<p class="dvSmall">Lade die Dateien z. B. in einen Ordner <b>models/npc/</b> neben deiner index.html. Groß/Kleinschreibung beachten, keine Leerzeichen.</p>';
    return h; }
  function devSecHtml(){ const L=devLockCfg(), idle=devIdle(), st=dvStrength(DV.pw.c1);
    return '<div class="dvIntro"><b>🔐 Schutz</b><span>Passwort ändern und einstellen, wann sich der Bereich von selbst sperrt.</span></div>'+
      '<div class="admSec">Automatisch sperren nach</div><div class="dvSeg">'+[10,20,60].map(m=>'<button data-idle="'+m+'" class="'+(m===idle?'on':'')+'">'+m+' Min.</button>').join('')+'</div>'+
      '<div class="admSec" style="margin-top:14px">Passwort ändern'+(L&&L.at?'<small>zuletzt '+new Date(L.at).toLocaleDateString('de-DE')+'</small>':'')+'</div>'+
      dvPw('c0','Aktuelles Passwort')+dvPw('c1','Neues Passwort (mind. 8 Zeichen)','new-password')+'<div class="dvMeter" data-s="'+st+'"><i></i><i></i><i></i><i></i></div>'+dvPw('c2','Neues Passwort wiederholen','new-password')+dvMsg()+
      '<button class="admGo" id="dvChg"'+(DV.busy?' disabled':'')+'>'+(DV.busy?'⏳ Wird verschlüsselt …':'🔁 Passwort ändern')+'</button>'+
      '<div class="dvInfo"><b>So ist der Bereich geschützt</b><ul><li>Das Passwort wird nur als PBKDF2-Hash (SHA-256, 210.000 Runden, zufälliges Salz) gespeichert – nie im Klartext.</li><li>Entsperrt bleibt er nur in diesem Browser-Tab und nur für dein Admin-Konto.</li><li>Nach falscher Eingabe wächst die Wartezeit (bis 60 s).</li><li>Speichern dürfen zusätzlich nur eingetragene Admins (Firestore-Regeln).</li></ul></div>'; }
  function devHtml(){ if(!devIsOpen()) return devLockHtml();
    const body=admTab==='devnpc'?devNpcHtml():admTab==='devsec'?devSecHtml():devSkHtml();
    return devBarHtml()+'<div class="dvWrap">'+body+'</div>'; }
  // ── Aktionen ────────────────────────────────────────────────────────────────────────────
  const devSay=(m,bad)=>{ DV.msg=m||''; DV.msgBad=!!bad; };
  async function devDoSet(){ const a=DV.pw.n1||'', b=DV.pw.n2||'';
    if(a.length<8) return devSay('Mindestens 8 Zeichen, bitte.', true), adminRender();
    if(a!==b) return devSay('Die beiden Passwörter sind nicht gleich.', true), adminRender();
    DV.busy=true; devSay(''); adminRender();
    try{ const salt=devSalt(), hash=await devHash(a, salt, DEV_ITER); const L={salt, hash, it:DEV_ITER, at:Date.now(), by:ON.user.uid};
      if(await devWrite({devLock:L}, '🔐 Entwickler-Passwort festgelegt', '🔐')){ devUnlockAs(L); DV.pw={}; } }
    catch(e){ devSay(e&&e.message==='nocrypto'?'Dein Browser kann hier nicht verschlüsseln (nur über https möglich).':'Fehler beim Verschlüsseln.', true); }
    DV.busy=false; adminRender(); }
  async function devDoUnlock(){ const L=devLockCfg(); if(!L || DV.busy || Date.now()<DV.waitUntil) return; const pw=DV.pw.u||''; if(!pw) return;
    DV.busy=true; devSay(''); adminRender();
    let ok=false; try{ ok=devEq(await devHash(pw, L.salt, L.it||DEV_ITER), L.hash); }catch(e){ devSay('Dein Browser kann hier nicht verschlüsseln (nur über https möglich).', true); }
    DV.busy=false; DV.pw={};
    if(ok){ DV.fail=0; devUnlockAs(L); devSay(''); showToast('🔓 Entwickler-Bereich entsperrt'); try{ sfxCoin(); }catch(e){} }
    else if(!DV.msg){ DV.fail++; const w=Math.min(60, Math.pow(2, DV.fail)); DV.waitUntil=Date.now()+w*1000; devSay('Falsches Passwort.'+(DV.fail>1?' ('+DV.fail+'. Versuch)':''), true); try{ sfxError(); }catch(e){}
      setTimeout(()=>{ try{ if(/^dev/.test(admTab)) adminRender(); }catch(e){} }, w*1000+60); }
    adminRender(); }
  async function devDoChange(){ const L=devLockCfg(); if(!L || DV.busy) return; const o=DV.pw.c0||'', a=DV.pw.c1||'', b=DV.pw.c2||'';
    if(a.length<8) return devSay('Das neue Passwort braucht mindestens 8 Zeichen.', true), adminRender();
    if(a!==b) return devSay('Die neuen Passwörter sind nicht gleich.', true), adminRender();
    DV.busy=true; devSay(''); adminRender();
    try{ if(!devEq(await devHash(o, L.salt, L.it||DEV_ITER), L.hash)){ DV.busy=false; devSay('Das aktuelle Passwort stimmt nicht.', true); return adminRender(); }
      const salt=devSalt(), hash=await devHash(a, salt, DEV_ITER); const N={salt, hash, it:DEV_ITER, at:Date.now(), by:ON.user.uid};
      if(await devWrite({devLock:N}, '🔁 Entwickler-Passwort geändert', '🔐')){ devUnlockAs(N); DV.pw={}; devSay('✓ Neues Passwort gilt ab sofort.'); } }
    catch(e){ devSay('Fehler beim Verschlüsseln.', true); }
    DV.busy=false; adminRender(); }
  function devTestFiles(list){ if(typeof DP3==='undefined' || !DP3) return; let n=0;
    try{ if(window.caches) caches.open('dp-thumbs-v1').then(c=>c.keys().then(ks=>ks.forEach(r=>{ const k=decodeURIComponent(r.url.split('/__dpthumb/')[1]||''); if(list.some(([id])=>k.indexOf(id+'_')===0)){ c.delete(r); try{ SKT.cache.delete(k); }catch(e){} } }))).catch(()=>{}); }catch(e){}
    list.forEach(([id,file])=>{ if(!file) return; n++; DP3.extReg(id, file); const go=()=>DP3.extLoad(id).then(()=>adminRender(), ()=>adminRender());
      if(DP3.extForget) DP3.extForget(id).then(go, go); else go(); });
    showToast(n?'🔄 '+n+' Datei'+(n>1?'en werden':' wird')+' geprüft …':'Keine Dateien eingetragen'); setTimeout(()=>{ try{ adminRender(); }catch(e){} }, 300); }
  function devBind(){ const box=el('adminBody'); if(!box) return;
    box.querySelectorAll('[data-pw]').forEach(inp=>{ inp.oninput=()=>{ DV.pw[inp.dataset.pw]=inp.value;
        const m=inp.closest('.admCard, .dvLock, .dvWrap')||box; const mt=m.querySelector('.dvMeter'); if(mt && /^(n1|c1)$/.test(inp.dataset.pw)) mt.dataset.s=dvStrength(inp.value); devTouch(); };
      inp.onkeydown=ev=>{ if(ev.key==='Enter'){ ev.preventDefault(); const b=el('dvUnlock')||el('dvSet')||el('dvChg'); if(b && !b.disabled) b.click(); } }; });
    const fb=box.querySelector('[data-pw="u"]')||box.querySelector('[data-pw="n1"]'); if(fb && !fb.value) setTimeout(()=>{ try{ fb.focus({preventScroll:true}); }catch(e){} }, 30);
    if(el('dvSet')) el('dvSet').onclick=devDoSet;
    if(el('dvUnlock')) el('dvUnlock').onclick=devDoUnlock;
    if(!devIsOpen()) return;
    if(!box._dvT){ box._dvT=1; box.addEventListener('pointerdown', ()=>{ if(/^dev/.test(admTab)) devTouch(); }, {passive:true}); }
    el('dvLockBtn').onclick=()=>{ devLockNow(); showToast('🔒 Entwickler-Bereich gesperrt'); adminRender(); };
    if(admTab==='devsk' && DV.sk){
      box.querySelectorAll('[data-dsk]').forEach(row=>{ const r=DV.sk[+row.dataset.dsk];
        row.querySelectorAll('[data-f]').forEach(inp=>{ inp.onchange=inp.oninput=()=>{ const f=inp.dataset.f; r[f]=inp.type==='checkbox'?inp.checked:f==='p'?skPrice(inp.value):inp.value.trim();
          DV.dirtySk=true; const sb=el('dvSkSave'); if(sb){ sb.classList.add('dirty'); sb.textContent='💾 Skins speichern · ungespeichert'; }
          if(f==='on') row.classList.toggle('off', !r.on); if(f==='n') row.querySelector('.dvRowH b').textContent=r.n||r.id; devTouch(); }; }); });
      box.querySelectorAll('[data-ddel]').forEach(b=>b.onclick=()=>{ const r=DV.sk[+b.dataset.ddel]; if(DV.del!==r.id){ DV.del=r.id; adminRender(); setTimeout(()=>{ if(DV.del===r.id){ DV.del=null; try{ adminRender(); }catch(e){} } }, 4000); return; }
        DV.sk.splice(+b.dataset.ddel, 1); DV.del=null; DV.dirtySk=true; adminRender(); });
      el('dvSkAdd').onclick=()=>{ const ids=new Set(DV.sk.map(r=>r.id)); let n=1; while(ids.has('skin_'+String(n).padStart(2,'0'))) n++; const id='skin_'+String(n).padStart(2,'0');
        DV.sk.push({id, n:'Neuer Skin '+n, file:'./models/skins/'+id+'.glb', p:8000, d:'', leg:false, neu:true, on:true, c:'blue'}); DV.dirtySk=true; adminRender();
        setTimeout(()=>{ const rows=box.querySelectorAll('[data-dsk]'); const last=rows[rows.length-1]; if(last){ try{ last.scrollIntoView({block:'center', behavior:'smooth'}); }catch(e){} } }, 40); };
      el('dvSkTest').onclick=()=>devTestFiles(DV.sk.map(r=>[r.id, r.file]));
      el('dvSkSave').onclick=async()=>{ const ext={}; DV.sk.forEach(r=>{ ext[r.id]={n:String(r.n||r.id).slice(0,30), file:String(r.file||'').slice(0,120), p:skPrice(r.p), d:String(r.d||'').slice(0,160), leg:!!r.leg, neu:!!r.neu, on:!!r.on, c:SK_COLS[r.c]?r.c:'blue'}; });
        const feat=[...box.querySelectorAll('[data-feat]')].map(s=>s.value).filter(v=>v && ext[v]);
        if(await devWrite({shop:{ext, feat}}, '🧥 Shop-Skins gespeichert', '🧥')){ DV.dirtySk=false; SK_MAP=null; try{ skAll(); }catch(e){} DV.sk=null; adminRender(); } };
    }
    if(admTab==='devnpc' && DV.npc){
      box.querySelectorAll('[data-dnp]').forEach(row=>{ const r=DV.npc[+row.dataset.dnp];
        row.querySelectorAll('[data-f]').forEach(inp=>{ inp.onchange=inp.oninput=()=>{ const f=inp.dataset.f; r[f]=inp.type==='checkbox'?inp.checked:inp.value.trim();
          if(f==='file' && r.file && inp.type!=='checkbox'){ r.on=true; const cb=row.querySelector('[data-f="on"]'); if(cb) cb.checked=true; }
          row.classList.toggle('off', !r.on); DV.dirtyNpc=true; const sb=el('dvNpSave'); if(sb){ sb.classList.add('dirty'); sb.textContent='💾 Promis speichern · ungespeichert'; } devTouch(); }; }); });
      el('dvNpTest').onclick=()=>devTestFiles(DV.npc.filter(r=>r.file).map(r=>['npc_'+r.id, r.file]));
      el('dvNpSave').onclick=async()=>{ const npc={}; DV.npc.forEach(r=>{ if(r.file) npc[r.id]={file:String(r.file).slice(0,120), on:!!r.on}; });
        if(await devWrite({npc}, '⭐ Promi-Modelle gespeichert', '⭐')){ DV.dirtyNpc=false; DV.npc=null; adminRender(); } };
    }
    if(admTab==='devsec'){
      box.querySelectorAll('[data-idle]').forEach(b=>b.onclick=()=>{ try{ localStorage.setItem('dpDevIdle', b.dataset.idle); }catch(e){} devTouch(); adminRender(); });
      el('dvChg').onclick=devDoChange;
    }
  }
  // Auto-Sperre: abgelaufene Sitzung → Sperrbildschirm zeigen
  setInterval(()=>{ try{ if(typeof currentApp!=='undefined' && currentApp==='admin' && /^dev/.test(admTab)){ const S=devSessGet(); if(S && !devIsOpen()){ devLockNow('Automatisch gesperrt – bitte erneut entsperren.'); adminRender(); } else if(S){ const b=document.querySelector('.dvBar small'); if(b){ const left=Math.max(0, Math.ceil((devIdle()*60000-(Date.now()-S.t))/60000)); b.textContent='sperrt nach '+left+' Min. ohne Aktivität'; } } } }catch(e){} }, 15000);

  // ------- Darkweb (Fantasie-Marktplatz im Spiel, Währung: Shadow Coin SHD) -------
  const DARKWEB_FEE = 10000;
  const DARKWEB_FREE_TEST = MODDED;   // nur in der Modded-Testversion gratis
  const DW_MAX_MARKUP = 0.5;          // Verkaufspreis max. +50% über Marktwert
  const DW_TEST_MONEY = 2000000;
  const DW_MODES = [{wait:0,risk:0.75,label:'Direkt'},{wait:120,risk:0.45,label:'2 Min'},{wait:300,risk:0.05,label:'5 Min'}];
  const DW_CATS = {waffen:'🔫 Waffen', drogen:'🌿 Drogen', meds:'💊 Medikamente'};
  const DW_ITEMS = [
    {key:'klinge',cat:'waffen',icon:'🗡️',name:'Schattenklinge',val:6},
    {key:'taser',cat:'waffen',icon:'⚡',name:'Neon-Taser',val:8.8},
    {key:'revolver',cat:'waffen',icon:'🤠',name:'Rost-Revolver',val:18},
    {key:'pistole',cat:'waffen',icon:'🔫',name:'Phantom-Pistole Mk1',val:24},
    {key:'karabiner',cat:'waffen',icon:'🎯',name:'Nachtsicht-Karabiner',val:56},
    {key:'drohne',cat:'waffen',icon:'🛸',name:'Kampfdrohne X9',val:80},
    {key:'kraut',cat:'drogen',icon:'🌿',name:'Nachtkraut',val:4},
    {key:'haze',cat:'drogen',icon:'💨',name:'Blue Haze',val:11.2},
    {key:'pilze',cat:'drogen',icon:'🍄',name:'Glitzerpilze',val:14},
    {key:'kristall',cat:'drogen',icon:'💎',name:'Neon-Kristalle',val:32},
    {key:'nebel',cat:'drogen',icon:'🌫️',name:'Weißer Nebel',val:48},
    {key:'schmerz',cat:'meds',icon:'💊',name:'Schmerz-Tabs Forte',val:3.2},
    {key:'schlaf',cat:'meds',icon:'😴',name:'Schlafdrops Z',val:6.4},
    {key:'anti',cat:'meds',icon:'🧪',name:'Antibio-Schmuggelpack',val:9.6},
    {key:'fokus',cat:'meds',icon:'🧠',name:'Fokus-Kapseln X',val:12},
    {key:'serum',cat:'meds',icon:'🧬',name:'Wunder-Serum',val:72}
  ];
  const DW_SELLERS = ['GhostPharm','Nachtschmied','Vault_Kollektiv','Silent_Trader','Kellerlager','MrGrau','OnionOma','Schwarzmarkt_Sven','NullKommaNix','Hafenbande'];
  const DW_SCAM_SELLERS = ['xX_BestDeal_Xx','Geschenk_König','SuperPreis777','Glücks_Max99','0815_Rabatt','Gratis_Guru'];
  const DW_GOOD_SUBS = ['Diskreter Versand, Verkäufer seit 2 Jahren.','Geprüfte Ware, 98% positive Bewertungen.','Kleine Menge, fairer Preis.','Zuverlässig und pünktlich.','Original verpackt, keine Rückfragen.','Stammlieferant – Kunden kaufen wieder.'];
  const DW_SCAM_SUBS = ['🔥🔥 UNFASSBAR!!! Nur HEUTE 90% RABATT – 100% echt, ehrlich!!!','Der Trick, den dir KEINER verrät – jetzt zugreifen!!!','GRATIS Versand + Bonus!!! Klick jetzt oder bereue es!','Letzte 2 Stück!!! Schnell sein, bevor es weg ist!!!','Kein Zoll – kein Risiko – SOFORT bei dir! 💯💯💯','Du wirst es nicht glauben!!! Alle anderen sind zu teuer!!!'];

  let dwMarket=[], dwDemand={}, dwCat='alle', dwTab='market', dwDraft=null, dwMarketAt=0, dwInterval=null, dwTickN=0;
  const dwRound2 = n=>Math.round(n*100)/100;
  const dwFmt = n=>dwRound2(n).toFixed(2);
  const dwEsc = t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dwItem = key=>DW_ITEMS.find(i=>i.key===key);
  const dwUid = ()=>Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36);
  const dwShd = ()=>assets.find(a=>a.key==='shd');
  const dwBal = ()=>holdings.shd ? holdings.shd.units : 0;
  const dwEur = shd=>{ const a=dwShd(); return a ? shd*a.price : 0; };
  const dwValue = key=>{ const it=dwItem(key); return dwRound2(it.val*(dwDemand[key]||1)); };
  const dwMaxPrice = key=>dwRound2(dwValue(key)*(1+DW_MAX_MARKUP));
  function dwPay(amt){ const h=holdings.shd; if(!h||h.units<amt-1e-9) return false; h.units-=amt; if(h.units<1e-6) delete holdings.shd; return true; }
  function dwReceive(amt){
    const a=dwShd(); if(!a) return;
    const h=holdings.shd;
    if(h){ const t=h.units+amt; h.avgPrice=(h.avgPrice*h.units+a.price*amt)/t; h.units=t; } else holdings.shd={units:amt, avgPrice:a.price};
  }
  function dwChance(ratio){ return ratio<=0.8?0.30 : ratio<=1.0?0.18 : ratio<=1.2?0.09 : ratio<=1.35?0.045 : 0.02; }
  function dwChanceLabel(ratio){ return ratio<=1.0?'🟢 hoch' : ratio<=1.2?'🟡 mittel' : '🔴 niedrig'; }

  function dwRefreshMarket(){
    DW_ITEMS.forEach(it=>{ dwDemand[it.key]=dwRound2(0.85+Math.random()*0.4); });
    const list=[];
    for(let i=0;i<14;i++){
      const it=randItem(DW_ITEMS), scam=Math.random()<0.3, val=dwValue(it.key);
      list.push({
        id:'m'+dwUid()+i, key:it.key, scam,
        seller: scam ? randItem(DW_SCAM_SELLERS) : randItem(DW_SELLERS),
        price: scam ? Math.max(0.05, dwRound2(val*(0.05+Math.random()*0.1))) : dwRound2(val*(0.3+Math.random()*0.2)),
        sub: scam ? randItem(DW_SCAM_SUBS) : randItem(DW_GOOD_SUBS),
        rating: scam ? 5.0 : Math.round((4.1+Math.random()*0.8)*10)/10,
        reviews: scam ? Math.floor(Math.random()*9) : 60+Math.floor(Math.random()*900),
        eta: 100+Math.floor(Math.random()*200)
      });
    }
    dwMarket=list; dwMarketAt=Date.now();
  }

  function dwOpen(){
    if(!dwMarket.length || Date.now()-dwMarketAt>180000) dwRefreshMarket();
    dwShowTab(dwTab||'market');
  }
  function dwShowTab(tab){
    dwTab=tab;
    document.querySelectorAll('#dwTabs button').forEach(b=>b.classList.toggle('active', b.dataset.dwtab===tab));
    ['market','orders','sell','wallet'].forEach(t=>el('dwPane'+t.charAt(0).toUpperCase()+t.slice(1)).classList.toggle('hidden', t!==tab));
    if(tab==='orders'){ dwOrders.forEach(o=>{ if(o.status!=='ship') o.seen=true; }); }
    renderDarkweb();
  }
  function dwUpdateBadges(){
    const unseen=dwOrders.filter(o=>o.status!=='ship' && !o.seen).length;
    const ob=el('dwOrdersBadge'), sb=el('dwSellBadge'), hb=el('dwHomeBadge');
    ob.textContent=unseen; ob.classList.toggle('show', unseen>0);
    sb.textContent=dwInbox.length; sb.classList.toggle('show', dwInbox.length>0);
    const total=unseen+dwInbox.length;
    hb.textContent=total; hb.style.display= total>0?'flex':'none';
  }
  function dwRenderHeader(){
    const a=dwShd(); if(!a) return;
    const bal=dwBal();
    el('dwBal').textContent=dwFmt(bal)+' SHD';
    el('dwBalEur').textContent='≈ '+dwEur(bal).toFixed(2)+' €';
    el('dwRate').textContent='1 SHD = '+a.price.toFixed(2)+' €';
    el('dwSpark').innerHTML=sparkline(a.history);
  }

  function renderDarkweb(){
    el('dwGate').classList.toggle('hidden', darkwebUnlocked);
    el('dwMain').classList.toggle('hidden', !darkwebUnlocked);
    dwUpdateBadges();
    if(!darkwebUnlocked){
      el('dwGateTest').classList.toggle('hidden', !DARKWEB_FREE_TEST);
      el('dwUnlockBtn').textContent = DARKWEB_FREE_TEST ? '🧪 Kostenlos freischalten (Test)' : 'Für '+DARKWEB_FEE.toLocaleString('de-DE')+' € freischalten';
      return;
    }
    dwRenderHeader();
    if(dwTab==='market') dwRenderMarket();
    else if(dwTab==='orders') dwRenderOrders();
    else if(dwTab==='sell') dwRenderSell();
    else dwRenderWallet();
  }

  function dwRenderMarket(){
    const pills=el('dwCats'); pills.innerHTML='';
    [['alle','Alle']].concat(Object.entries(DW_CATS)).forEach(([k,label])=>{
      const b=document.createElement('button'); b.textContent=label; b.className=dwCat===k?'active':'';
      b.onclick=()=>{ dwCat=k; dwRenderMarket(); }; pills.appendChild(b);
    });
    const box=el('dwMarketList'); box.innerHTML='';
    const list=dwMarket.filter(l=>dwCat==='alle' || dwItem(l.key).cat===dwCat);
    if(!list.length){ box.innerHTML='<div class="dwEmpty">Keine Angebote. Lade neu.</div>'; return; }
    list.forEach(l=>{
      const it=dwItem(l.key);
      const rev = l.reviews===0 ? 'neu dabei' : '⭐ '+l.rating.toFixed(1)+' ('+l.reviews+')';
      const d=document.createElement('div'); d.className='dwCard';
      d.innerHTML='<div class="ic">'+it.icon+'</div>'+
        '<div class="inf"><b>'+dwEsc(it.name)+'</b><div class="sub">'+dwEsc(l.sub)+'</div>'+
        '<div class="meta">👤 '+dwEsc(l.seller)+' · '+rev+'<br>Marktwert ca. '+dwFmt(dwValue(l.key))+' SHD · Lieferung ~'+Math.ceil(l.eta/60)+' Min</div></div>'+
        '<div class="act"><div><div class="pr">'+dwFmt(l.price)+' SHD</div><div class="pe">≈ '+dwEur(l.price).toFixed(0)+' €</div></div></div>';
      const btn=document.createElement('button'); btn.className='dwBtn'; btn.textContent='Kaufen';
      btn.disabled = dwBal() < l.price - 1e-9;
      btn.onclick=()=>dwBuy(l.id);
      d.querySelector('.act').appendChild(btn);
      box.appendChild(d);
    });
  }
  function dwBuy(id){
    const l=dwMarket.find(x=>x.id===id); if(!l) return;
    if(dwBal()<l.price-1e-9){ showToast('⚠️ Nicht genug SHD – im Wallet aufladen.'); sfxError(); return; }
    dwPay(l.price);
    dwOrders.unshift({id:'o'+dwUid(), key:l.key, price:l.price, scam:l.scam, seller:l.seller, arriveAt:Date.now()+l.eta*1000, status:'ship', seen:false});
    dwMarket=dwMarket.filter(x=>x.id!==id);
    if(dwOrders.length>25) dwOrders.length=25;
    sfxCoin(); showToast('✅ Bestellt: '+dwItem(l.key).name+' (Lieferung in ~'+Math.ceil(l.eta/60)+' Min)');
    renderDarkweb();
  }

  function dwRenderOrders(){
    const box=el('dwOrderList'); box.innerHTML='';
    if(!dwOrders.length){ box.innerHTML='<div class="dwEmpty">Noch nichts bestellt.</div>'; return; }
    const now=Date.now();
    dwOrders.forEach(o=>{
      const it=dwItem(o.key); let st;
      if(o.status==='ship'){ const left=Math.max(0,Math.ceil((o.arriveAt-now)/1000)); st='<span class="dwStatus ship">🚚 Unterwegs – noch '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+'</span>'; }
      else if(o.status==='done') st='<span class="dwStatus done">✅ Angekommen – liegt im Lager</span>';
      else st='<span class="dwStatus scam">💀 Scam – Verkäufer ist verschwunden</span>';
      const d=document.createElement('div'); d.className='dwCard';
      d.innerHTML='<div class="ic">'+it.icon+'</div><div class="inf"><b>'+dwEsc(it.name)+'</b><div class="meta">👤 '+dwEsc(o.seller)+' · bezahlt '+dwFmt(o.price)+' SHD</div><div style="margin-top:4px;">'+st+'</div></div>';
      if(o.status!=='ship'){
        const b=document.createElement('button'); b.className='dwBtn ghost'; b.textContent='Entfernen'; b.style.alignSelf='center';
        b.onclick=()=>{ dwOrders=dwOrders.filter(x=>x.id!==o.id); renderDarkweb(); };
        d.appendChild(b);
      }
      box.appendChild(d);
    });
  }

  // ---- Verkauf ----
  function dwRenderSell(){
    el('dwShipAllBtn').classList.toggle('hidden', dwInbox.length<2);
    const ib=el('dwInboxList'); ib.innerHTML='';
    if(!dwInbox.length) ib.innerHTML='<div class="dwEmpty">Keine offenen Verkäufe.</div>';
    dwInbox.forEach(s=>{
      const it=dwItem(s.key);
      const d=document.createElement('div'); d.className='dwCard';
      d.innerHTML='<div class="ic">'+it.icon+'</div><div class="inf"><b>'+dwEsc(s.title)+'</b><div class="meta">Käufer: '+dwEsc(s.buyer)+'<br>zahlt '+dwFmt(s.price)+' SHD (≈ '+dwEur(s.price).toFixed(0)+' €)</div></div>';
      const b=document.createElement('button'); b.className='dwBtn orange'; b.textContent='📦 Versenden'; b.style.alignSelf='center';
      b.onclick=()=>dwShip(s.id); d.appendChild(b); ib.appendChild(d);
    });

    const sb=el('dwStockList'); sb.innerHTML='';
    const groups={};
    dwInventory.forEach(u=>{ (groups[u.key]=groups[u.key]||[]).push(u); });
    const keys=Object.keys(groups);
    if(!keys.length) sb.innerHTML='<div class="dwEmpty">Lager leer. Kaufe im Markt etwas ein.</div>';
    keys.forEach(k=>{
      const it=dwItem(k), arr=groups[k], avg=arr.reduce((a,u)=>a+u.paid,0)/arr.length;
      const d=document.createElement('div'); d.className='dwCard';
      d.innerHTML='<div class="ic">'+it.icon+'</div><div class="inf"><b>'+dwEsc(it.name)+' ×'+arr.length+'</b><div class="meta">Einkauf Ø '+dwFmt(avg)+' SHD · Marktwert '+dwFmt(dwValue(k))+' SHD<br>Max. Verkaufspreis '+dwFmt(dwMaxPrice(k))+' SHD</div></div>';
      const b=document.createElement('button'); b.className='dwBtn'; b.textContent='Verkaufsseite'; b.style.alignSelf='center';
      b.onclick=()=>dwOpenForm(k); d.appendChild(b); sb.appendChild(d);
    });

    const lb=el('dwListingList'); lb.innerHTML='';
    if(!dwListings.length) lb.innerHTML='<div class="dwEmpty">Keine aktiven Verkaufsseiten.</div>';
    dwListings.forEach(l=>{
      const it=dwItem(l.key);
      const d=document.createElement('div'); d.className='dwCard';
      d.innerHTML='<div class="ic">'+it.icon+'</div><div class="inf"><b>'+dwEsc(l.title)+'</b><div class="meta">'+(l.desc?dwEsc(l.desc)+'<br>':'')+'Preis '+dwFmt(l.price)+' SHD · Risiko '+Math.round((l.risk||0)*100)+' %<br>⏳ Käufer kommt in <span data-dwcd="'+l.id+'">–</span></div></div>';
      const b=document.createElement('button'); b.className='dwBtn ghost'; b.textContent='Zurückziehen'; b.style.alignSelf='center';
      b.onclick=()=>{ dwListings=dwListings.filter(x=>x.id!==l.id); dwInventory.push({id:l.unitId||dwUid(), key:l.key, paid:l.paid}); renderDarkweb(); };
      d.appendChild(b); lb.appendChild(d);
    });
  }
  function dwOpenForm(key){
    dwDraft=key; const it=dwItem(key);
    el('dwListForm').classList.remove('hidden');
    el('dwFormTitle').value=it.name;
    el('dwFormDesc').value='';
    el('dwFormPrice').value=dwValue(key);
    el('dwFormTitleHead').textContent='Verkaufsseite: '+it.name;
    dwFormHint();
    el('dwListForm').scrollIntoView({behavior:'smooth', block:'center'});
  }
  function dwFormHint(){
    if(!dwDraft) return;
    const p=parseAmt(el('dwFormPrice').value), v=dwValue(dwDraft), mx=dwMaxPrice(dwDraft);
    const unit=dwInventory.find(u=>u.key===dwDraft);
    let txt='Marktwert: '+dwFmt(v)+' SHD · Max. erlaubt: '+dwFmt(mx)+' SHD (+'+Math.round(DW_MAX_MARKUP*100)+' % über Marktwert)';
    if(p>0){
      if(p>mx+1e-9) txt+='<br>⛔ Preis zu hoch';
      else if(unit){ const g=p-unit.paid; txt+='<br>Dein Gewinn: '+(g>=0?'+':'')+dwFmt(g)+' SHD (≈ '+dwEur(g).toFixed(0)+' €)'; }
    }
    txt+='<br>Wähle unten, wie du verkaufst. Je schneller, desto riskanter.';
    el('dwFormHint').innerHTML=txt;
  }
  function dwPublish(modeIdx){
    if(!dwDraft || jail) return;
    const mode=DW_MODES[modeIdx];
    const idx=dwInventory.findIndex(u=>u.key===dwDraft);
    if(idx<0){ showToast('⚠️ Nichts mehr im Lager.'); el('dwListForm').classList.add('hidden'); dwDraft=null; return; }
    const price=dwRound2(parseAmt(el('dwFormPrice').value));
    const title=el('dwFormTitle').value.trim();
    if(!title){ showToast('⚠️ Titel fehlt.'); sfxError(); return; }
    if(!(price>0)){ showToast('⚠️ Preis ungültig.'); sfxError(); return; }
    const mx=dwMaxPrice(dwDraft);
    if(price>mx+1e-9){ showToast('⚠️ Max. '+dwFmt(mx)+' SHD (+'+Math.round(DW_MAX_MARKUP*100)+' % über Marktwert).'); sfxError(); return; }
    const u=dwInventory.splice(idx,1)[0];
    const l={id:'l'+dwUid(), unitId:u.id, key:u.key, paid:u.paid, title, desc:el('dwFormDesc').value.trim(), price, risk:mode.risk, readyAt:Date.now()+mode.wait*1000};
    el('dwListForm').classList.add('hidden'); dwDraft=null;
    if(mode.wait===0){ dwListings.push(l); dwResolveSale(l); renderDarkweb(); return; }
    dwListings.push(l);
    sfxOpen(); showToast('🏷️ Verkaufsseite online. Käufer kommt in '+mode.label+'.');
    renderDarkweb();
  }
  function dwResolveSale(l){
    dwListings=dwListings.filter(x=>x.id!==l.id);
    if(Math.random()<(l.risk||0)){
      showToast('🚨 Polizei! Beim Verkauf von "'+l.title+'" erwischt!');
      goToJail('Beim Darkweb-Verkauf von „'+l.title+'“ erwischt.');
      return;
    }
    dwInbox.push({id:'s'+dwUid(), key:l.key, title:l.title, price:l.price, paid:l.paid, buyer:'ghost_'+(1000+Math.floor(Math.random()*9000))});
    sfxCoin(); showToast('🔔 Darkweb: Käufer für "'+l.title+'" gefunden – jetzt versenden!');
  }
  function dwShip(id){
    const s=dwInbox.find(x=>x.id===id); if(!s) return;
    const got=dwRound2(s.price*evMoneyMult());
    dwReceive(got); dwInbox=dwInbox.filter(x=>x.id!==id);
    const profit=got-s.paid;
    sfxCoin(); showToast('💸 +'+dwFmt(got)+' SHD ('+(profit>=0?'+':'')+dwFmt(profit)+' Gewinn)'+(got>s.price?' · 2X!':''));
    renderDarkweb();
  }

  // ---- Wallet ----
  function dwRenderWallet(){
    const a=dwShd(), h=holdings.shd;
    let html='<div class="statRow"><span>Kurs</span><span>'+(a?a.price.toFixed(2):'–')+' €</span></div>'+
             '<div class="statRow"><span>Bestand</span><span>'+dwFmt(dwBal())+' SHD</span></div>'+
             '<div class="statRow"><span>Wert</span><span>'+dwEur(dwBal()).toFixed(2)+' €</span></div>';
    if(h && a){ const pl=(a.price-h.avgPrice)*h.units; html+='<div class="statRow"><span>Gewinn/Verlust</span><span style="color:'+(pl>=0?'#8be08a':'#ff6a5a')+'">'+(pl>=0?'+':'')+pl.toFixed(2)+' €</span></div>'; }
    html+='<div class="statRow"><span>Aktive Bestellungen</span><span>'+dwOrders.filter(o=>o.status==='ship').length+'</span></div>';
    html+='<div class="statRow"><span>Verkaufsseiten</span><span>'+dwListings.length+'</span></div>';
    el('dwWalletStats').innerHTML=html;
  }
  function dwSellShd(frac){
    const a=dwShd(), h=holdings.shd; if(!a||!h){ showToast('⚠️ Kein SHD vorhanden.'); return; }
    const u=h.units*frac, q=tradeSellQuote(a, u); let proceeds=q.proceeds, profit=proceeds-u*h.avgPrice;
    a.price=Math.max(0.000001, +q.post.toPrecision(6));
    money=dwRound2(money+proceeds); h.units-=u; if(h.units<1e-6) delete holdings.shd;
    logTx(proceeds,'Krypto-Verkauf: SHD'+(profit>=0?' (+':' (')+profit.toFixed(2)+'€)');
    taxTrade(profit, 'SHD');
    updateHud(); renderDarkweb(); if(profit>=0) sfxWin(); else sfxLose();
  }

  function dwUnlock(){
    function done(){ darkwebUnlocked=true; sfxWin(); showToast('🧅 Darkweb freigeschaltet!'); renderDarkweb(); }
    if(DARKWEB_FREE_TEST){ done(); return; }
    if(money<DARKWEB_FEE){ showToast('⚠️ Du brauchst '+DARKWEB_FEE.toLocaleString('de-DE')+' €.'); sfxError(); return; }
    spend(DARKWEB_FEE, 'Darkweb-Zugang', done);
  }
  function dwGrantTest(){
    if(!MODDED || dwTestGranted || !dwShd()) return;
    dwTestGranted=true; money=dwRound2(money+DW_TEST_MONEY); dwReceive(25);
    updateHud(); showToast('🧪 Test-Bonus: +'+DW_TEST_MONEY.toLocaleString('de-DE')+' € und 25 SHD');
  }

  function dwTick(){
    if(!dwShd()) return;
    const now=Date.now(); let changed=false;
    dwOrders.forEach(o=>{
      if(o.status==='ship' && now>=o.arriveAt){
        const it=dwItem(o.key);
        if(o.scam){ o.status='scam'; showToast('💀 Darkweb: Scam! '+it.name+' kommt nie an.'); sfxLose(); }
        else { o.status='done'; dwInventory.push({id:'u'+dwUid(), key:o.key, paid:o.price}); showToast('📦 Darkweb: '+it.name+' ist angekommen!'); sfxWin(); }
        o.seen = (currentApp==='darkweb' && dwTab==='orders'); changed=true;
      }
    });
    if(!jail){
      const due=dwListings.filter(l=>l.readyAt && now>=l.readyAt);
      for(const l of due){ dwResolveSale(l); changed=true; if(jail) break; }
    }
    document.querySelectorAll('[data-dwcd]').forEach(sp=>{
      const l=dwListings.find(x=>x.id===sp.dataset.dwcd); if(!l) return;
      const left=Math.max(0,Math.ceil((l.readyAt-now)/1000)); sp.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
    });
    dwUpdateBadges();
    if(currentApp==='darkweb' && darkwebUnlocked){
      dwRenderHeader();
      if(dwTab==='orders') dwRenderOrders();
      else if(changed) renderDarkweb();
    }
  }

  el('dwTabs').addEventListener('click', e=>{ const b=e.target.closest('button[data-dwtab]'); if(b) dwShowTab(b.dataset.dwtab); });
  el('dwUnlockBtn').addEventListener('click', dwUnlock);
  el('dwRefreshBtn').addEventListener('click', ()=>{ dwRefreshMarket(); dwRenderMarket(); sfxTap(); });
  el('dwShipAllBtn').addEventListener('click', ()=>{ dwInbox.slice().forEach(s=>dwShip(s.id)); });
  document.querySelectorAll('[data-dwmode]').forEach(b=>b.addEventListener('click', ()=>dwPublish(parseInt(b.dataset.dwmode))));
  el('dwFormCancel').addEventListener('click', ()=>{ el('dwListForm').classList.add('hidden'); dwDraft=null; });
  el('dwFormPrice').addEventListener('input', dwFormHint);
  document.querySelectorAll('[data-dwbuy]').forEach(b=>b.addEventListener('click', ()=>buyAsset('shd', parseFloat(b.dataset.dwbuy))));
  el('dwBuyCustomBtn').addEventListener('click', ()=>{ const v=parseAmt(el('dwBuyCustom').value); if(v>0){ buyAsset('shd', v); el('dwBuyCustom').value=''; } else showToast('⚠️ Betrag eingeben.'); });
  document.querySelectorAll('[data-dwsell]').forEach(b=>b.addEventListener('click', ()=>dwSellShd(parseFloat(b.dataset.dwsell))));

  // ------- Finanzamt & Knast -------
  const TAX = { tradeFree:1000, tradeHigh:10000, tradeRate:0.10, tradeHighRate:0.19,
                casinoFree:1000, casinoBook:5000, casinoRate:0.10,
                bookSec:300, mahnSec:180, mahnFee:0.20 };
  const JAIL_SEC = 60, JAIL_WRONG_SEC = 10, JAIL_Q = 5, JAIL_MAX_WRONG = 1;
  const JAIL_QUESTIONS = [
    {q:'Ein Schläger und ein Ball kosten zusammen 1,10 €. Der Schläger kostet 1,00 € mehr als der Ball. Was kostet der Ball?', a:['0,05 €','0,10 €','0,01 €','0,15 €']},
    {q:'5 Maschinen brauchen 5 Minuten für 5 Teile. Wie lange brauchen 100 Maschinen für 100 Teile?', a:['5 Minuten','100 Minuten','20 Minuten','1 Minute']},
    {q:'Seerosen verdoppeln jeden Tag ihre Fläche und bedecken nach 48 Tagen den ganzen See. Nach wie vielen Tagen war der halbe See bedeckt?', a:['47','24','46','36']},
    {q:'Welche Zahl folgt? 2, 3, 5, 9, 17, …', a:['33','25','31','34']},
    {q:'Wie viele Primzahlen gibt es zwischen 1 und 50?', a:['15','13','16','17']},
    {q:'Was ist 17 × 23?', a:['391','381','401','371']},
    {q:'Wie groß ist die Quersumme von 2¹⁰?', a:['7','10','9','5']},
    {q:'Welches chemische Element hat die Ordnungszahl 79?', a:['Gold','Silber','Platin','Quecksilber']},
    {q:'Du überholst im Rennen den Zweitplatzierten. Auf welchem Platz bist du jetzt?', a:['Zweiter','Erster','Dritter','Kommt drauf an']},
    {q:'Ziegenproblem: 3 Türen, hinter einer ein Auto. Du wählst eine Tür, der Moderator öffnet eine andere mit einer Ziege. Wie hoch ist deine Chance aufs Auto, wenn du wechselst?', a:['2/3','1/2','1/3','3/4']},
    {q:'Wie viele Sekunden hat ein Tag?', a:['86.400','84.600','36.000','68.400']},
    {q:'Was ist die Ableitung von x³?', a:['3x²','x²','3x','x⁴/4']},
    {q:'Wie viele Diagonalen hat ein Sechseck?', a:['9','6','12','8']},
    {q:'Wie groß ist die Summe der Innenwinkel eines Fünfecks?', a:['540°','360°','480°','720°']},
    {q:'Ein Vater ist viermal so alt wie sein Sohn. In 20 Jahren ist er doppelt so alt. Wie alt ist der Sohn heute?', a:['10','5','15','20']},
    {q:'Was ist log₂(256)?', a:['8','16','7','128']},
    {q:'Welche dieser Zahlen ist KEINE Primzahl?', a:['91','89','97','83']},
    {q:'Auf wie viele Arten kann man 5 verschiedene Bücher in eine Reihe stellen?', a:['120','25','60','720']},
    {q:'Wie viel sind 15 % von 15 % von 10.000?', a:['225','150','2.250','300']},
    {q:'Ein Zug fährt 60 km mit 30 km/h und danach 60 km mit 60 km/h. Wie hoch ist die Durchschnittsgeschwindigkeit?', a:['40 km/h','45 km/h','50 km/h','42 km/h']},
    {q:'Wie wahrscheinlich ist es, mit zwei Würfeln zusammen genau 7 zu würfeln?', a:['1/6','1/12','7/36','1/8']},
    {q:'Marias Vater hat fünf Töchter: Lala, Lele, Lili und Lolo. Wie heißt die fünfte?', a:['Maria','Lulu','Lala','Lea']},
    {q:'Was ist die Hexadezimalzahl FF im Dezimalsystem?', a:['255','256','240','215']},
    {q:'Was ist die Binärzahl 101101 im Dezimalsystem?', a:['45','41','53','37']},
    {q:'Was ist die Hauptstadt von Australien?', a:['Canberra','Sydney','Melbourne','Perth']},
    {q:'Wie viele Knochen hat ein erwachsener Mensch?', a:['206','186','256','212']},
    {q:'Welches Gas macht den größten Teil der Erdatmosphäre aus?', a:['Stickstoff','Sauerstoff','Kohlendioxid','Argon']},
    {q:'Wer bewies die Unvollständigkeitssätze der Mathematik?', a:['Kurt Gödel','Alan Turing','David Hilbert','Bertrand Russell']},
    {q:'Alle Blups sind Razzen und alle Razzen sind Lazzen. Sind dann alle Blups Lazzen?', a:['Ja, immer','Nein','Nur manche','Kann man nicht sagen']},
    {q:'Wie groß ist der Winkel zwischen Stunden- und Minutenzeiger um 3:15 Uhr?', a:['7,5°','0°','15°','2,5°']},
    {q:'Wie viele Quadrate (alle Größen) gibt es in einem 3×3-Gitter?', a:['14','9','13','10']},
    {q:'10 Personen geben sich jeweils genau einmal die Hand. Wie viele Händedrücke gibt es?', a:['45','100','90','50']},
    {q:'Welches Land hat mit Überseegebieten die meisten Zeitzonen?', a:['Frankreich','Russland','USA','China']},
    {q:'Wie viel einer radioaktiven Substanz ist nach drei Halbwertszeiten noch übrig?', a:['12,5 %','25 %','33 %','6,25 %']},
    {q:'Was ergibt 2⁰ + 0² + 1⁰?', a:['2','1','3','0']},
    {q:'Ein Bauer hat 17 Schafe. Alle bis auf 9 sterben. Wie viele leben noch?', a:['9','8','17','0']},
    {q:'Wie viele Monate im Jahr haben 28 Tage?', a:['12','1','2','11']},
    {q:'Ein Ziegel wiegt 1 kg plus einen halben Ziegel. Wie schwer ist ein Ziegel?', a:['2 kg','1,5 kg','1 kg','3 kg']},
    {q:'Was ist die kleinste vollkommene Zahl (gleich der Summe ihrer echten Teiler)?', a:['6','28','12','1']},
    {q:'Welche Säure befindet sich im menschlichen Magen?', a:['Salzsäure','Schwefelsäure','Zitronensäure','Essigsäure']},
    {q:'Was ist 6! (6 Fakultät)?', a:['720','120','36','5.040']},
    {q:'Wie viele Ecken hat ein Ikosaeder?', a:['12','20','30','10']},
    {q:'Wie oft überdecken sich Stunden- und Minutenzeiger in 12 Stunden?', a:['11-mal','12-mal','24-mal','10-mal']},
    {q:'Wer stellte die Formel E = h · f auf?', a:['Max Planck','Albert Einstein','Niels Bohr','Werner Heisenberg']},
    {q:'In einer Schublade liegen 10 schwarze und 10 weiße Socken. Wie viele musst du im Dunkeln mindestens ziehen, um sicher ein gleichfarbiges Paar zu haben?', a:['3','2','11','10']},
    {q:'Was ist die Summe aller Zahlen von 1 bis 100?', a:['5.050','5.000','10.100','4.950']},
    {q:'Wie viele Herzen hat ein Oktopus?', a:['3','1','2','8']},
    {q:'3 Katzen fangen 3 Mäuse in 3 Minuten. Wie viele Katzen fangen 100 Mäuse in 100 Minuten?', a:['3','100','33','300']},
    {q:'Welches Metall ist bei Raumtemperatur flüssig?', a:['Quecksilber','Gallium','Blei','Zinn']},
    {q:'Welche Zahl folgt? 1, 11, 21, 1211, 111221, …', a:['312211','122211','112221','311221']},
    {q:'Wie viele Kanten hat ein Würfel?', a:['12','8','6','24']},
    {q:'Was ist √144 + √169?', a:['25','24','27','26']},
    {q:'Wie schnell ist Licht im Vakuum ungefähr?', a:['300.000 km/s','30.000 km/s','3.000.000 km/s','150.000 km/s']},
    {q:'Welche Summenformel hat Schwefelsäure?', a:['H₂SO₄','H₂SO₃','HCl','HNO₃']},
    {q:'Eine Uhr schlägt um 6 Uhr sechsmal und braucht dafür 5 Sekunden. Wie lange braucht sie um 12 Uhr für 12 Schläge?', a:['11 Sekunden','10 Sekunden','12 Sekunden','10,5 Sekunden']},
    {q:'Eine Schnecke klettert tagsüber 3 m einen 10 m tiefen Brunnen hoch und rutscht nachts 2 m ab. An welchem Tag ist sie oben?', a:['8.','10.','7.','9.']},
    {q:'Was ist größer: 2¹⁰ oder 10³?', a:['2¹⁰','10³','Beide gleich','Kommt drauf an']},
    {q:'Welcher dieser Planeten dreht sich rückwärts (retrograd) um seine Achse?', a:['Venus','Mars','Merkur','Jupiter']},
    {q:'Wie viele Nullen hat eine Billion (deutsche Zählweise)?', a:['12','9','15','6']},
    {q:'Ein Buch kostet 10 € plus die Hälfte seines eigenen Preises. Was kostet das Buch?', a:['20 €','15 €','10 €','30 €']}
  ];
  const AUDIT_QUESTIONS = [
    {q:'Wie hoch ist der reguläre Mehrwertsteuersatz in Deutschland?', a:['19 %','16 %','21 %','7 %']},
    {q:'Wie hoch ist der ermäßigte Mehrwertsteuersatz in Deutschland?', a:['7 %','5 %','10 %','9 %']},
    {q:'Wie heißt das Online-Portal für die Steuererklärung in Deutschland?', a:['ELSTER','STEUERFIX','FINAMT','TAXDE']},
    {q:'Wie heißt die Steuer auf Kapitalerträge wie Aktiengewinne?', a:['Abgeltungsteuer','Gewerbesteuer','Erbschaftsteuer','Grundsteuer']},
    {q:'Wie heißt der Brief, mit dem das Finanzamt deine Steuer festsetzt?', a:['Steuerbescheid','Steuerbeleg','Steuerantrag','Steuerauszug']},
    {q:'Was sind 19 % von 25.000 €?', a:['4.750 €','4.500 €','5.250 €','4.950 €']},
    {q:'Was sind 10 % von 7.350 €?', a:['735 €','73,50 €','7.350 €','753 €']},
    {q:'Was sind 19 % von 12.000 €?', a:['2.280 €','2.200 €','1.900 €','2.380 €']},
    {q:'Ab welchem Casino-Gewinn pro Runde musst du in der Knast-App verbuchen?', a:['5.000 🎫','1.000 🎫','10.000 🎫','500 🎫']},
    {q:'Wie viel Steuern zahlst du auf mehr als 10.000 € Trading-Gewinn auf einen Schlag?', a:['19 %','10 %','25 %','7 %']},
    {q:'Was passiert, wenn du eine Mahnung vom Finanzamt ignorierst?', a:['Knast','Nichts','Rabatt','Eine E-Mail']},
    {q:'Wie heißt der Aufschlag für zu spät gezahlte Steuern?', a:['Säumniszuschlag','Strafzins','Mahnbonus','Verzugsprämie']}
  ];

  let taxItems=[], taxLog=[], jail=null, jailQuiz=null, jailStats={stays:0, escapes:0, paidTax:0, lastReason:''}, jailAsked=[], auditDaysLeft=4;
  let taxPopupQueue=[], taxPopupOpen=null, knTab='amt', knInterval=null;
  const knR2 = n=>Math.round(n*100)/100;
  const knEuro = n=>knR2(n).toLocaleString('de-DE',{minimumFractionDigits:2, maximumFractionDigits:2})+' €';
  const knTime = sec=>{ sec=Math.max(0,Math.ceil(sec)); return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'); };
  function knShuffle(arr){ const a=arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
  function knLogPaid(desc, amount){
    taxLog.unshift({desc, amount:knR2(amount)}); if(taxLog.length>30) taxLog.length=30;
    jailStats.paidTax=knR2((jailStats.paidTax||0)+amount);
  }

  // Zelle als Bild (SVG). Suffix hält die IDs eindeutig, wenn das Bild zweimal vorkommt.
  function jailSvg(sfx, small){
    const h = small?150:200;
    let bars='';
    for(let x=10; x<320; x+=34) bars+='<rect x="'+x+'" y="0" width="7" height="'+h+'" fill="url(#bv'+sfx+')"/>';
    return '<svg viewBox="0 0 320 '+h+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Gefängniszelle">'+
      '<defs>'+
        '<pattern id="br'+sfx+'" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="#3b4048"/><path d="M0 0H40M0 10H40M0 20H40M10 0V10M30 10V20" stroke="#2a2e35" stroke-width="2"/></pattern>'+
        '<linearGradient id="bv'+sfx+'" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#4a5058"/><stop offset=".45" stop-color="#d3d8df"/><stop offset="1" stop-color="#3f444c"/></linearGradient>'+
        '<linearGradient id="bh'+sfx+'" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4a5058"/><stop offset=".45" stop-color="#d3d8df"/><stop offset="1" stop-color="#3f444c"/></linearGradient>'+
        '<radialGradient id="lp'+sfx+'" cx=".72" cy=".15" r=".8"><stop offset="0" stop-color="#bcd4ff" stop-opacity=".28"/><stop offset="1" stop-color="#bcd4ff" stop-opacity="0"/></radialGradient>'+
      '</defs>'+
      '<rect width="320" height="'+h+'" fill="url(#br'+sfx+')"/>'+
      '<rect width="320" height="'+h+'" fill="url(#lp'+sfx+')"/>'+
      '<rect y="'+(h-40)+'" width="320" height="40" fill="#22252a"/>'+
      '<rect x="200" y="22" width="72" height="46" rx="3" fill="#0b1a33" stroke="#1b1e23" stroke-width="4"/>'+
      '<circle cx="254" cy="38" r="8" fill="#f2f0d8"/>'+
      '<path d="M218 22V68M236 22V68M254 22V68" stroke="#1b1e23" stroke-width="4"/>'+
      '<g transform="translate(0,'+(h-200)+')">'+
        '<rect x="22" y="122" width="112" height="10" rx="4" fill="#c9c2b0"/>'+
        '<rect x="22" y="130" width="112" height="12" rx="3" fill="#6b5a45"/>'+
        '<rect x="28" y="142" width="6" height="18" fill="#4a3f31"/><rect x="122" y="142" width="6" height="18" fill="#4a3f31"/>'+
        '<circle cx="80" cy="82" r="12" fill="#e0b38a"/>'+
        '<path d="M70 78q10-12 20 0" fill="#3a2a1d"/>'+
        '<rect x="66" y="95" width="28" height="32" rx="9" fill="#f07a1a"/>'+
        '<rect x="69" y="122" width="10" height="36" rx="4" fill="#d9690f"/><rect x="81" y="122" width="10" height="36" rx="4" fill="#d9690f"/>'+
        '<rect x="70" y="106" width="20" height="9" rx="2" fill="#fff3e0"/>'+
        '<text x="80" y="113" font-size="7" text-anchor="middle" fill="#3a1d05" font-family="Courier New,monospace" font-weight="bold">4711</text>'+
      '</g>'+
      bars+
      '<rect x="0" y="8" width="320" height="8" fill="url(#bh'+sfx+')"/>'+
      '<rect x="0" y="'+(h-22)+'" width="320" height="8" fill="url(#bh'+sfx+')"/>'+
      '<rect x="286" y="'+(h/2-14)+'" width="26" height="30" rx="3" fill="#7b818a" stroke="#4a5058" stroke-width="2"/>'+
      '<circle cx="299" cy="'+(h/2-3)+'" r="4" fill="#1b1e23"/><rect x="297.5" y="'+(h/2-1)+'" width="3" height="8" fill="#1b1e23"/>'+
    '</svg>';
  }

  // ---- Steuern ----
  function taxAddBooking(desc, gain, rate){
    const tax=knR2(gain*rate);
    taxItems.push({id:'t'+dwUid(), desc, gain:knR2(gain), rate, tax, left:TAX.bookSec, stage:0});
    showToast('📑 Finanzamt: '+knEuro(tax)+' Steuern – in der Knast-App verbuchen! (5 Min)');
    knUpdateBadges(); if(currentApp==='knast') renderKnast();
  }
  function taxTrade(profit, label){
    if(!(profit>=TAX.tradeFree)) return;
    if(profit>TAX.tradeHigh){ taxAddBooking('Trading-Gewinn '+label, profit, TAX.tradeHighRate); return; }
    const t=knR2(profit*TAX.tradeRate);
    money=knR2(money-t); logTx(-t, 'Aktiensteuer 10 % ('+label+')'); knLogPaid('Aktiensteuer 10 % ('+label+')', t);
    updateHud(); showToast('🏛️ Aktiensteuer 10 %: -'+knEuro(t));
  }
  function taxCasino(gain, game){
    if(!(gain>=TAX.casinoFree)) return;
    if(gain>=TAX.casinoBook){ taxAddBooking('Casino-Gewinn ('+game+')', gain, TAX.casinoRate); return; }
    const t=Math.ceil(gain*TAX.casinoRate);
    tickets=Math.max(0, tickets-t); knLogPaid('Casinosteuer 10 % ('+game+')', t);
    showToast('🏛️ Casinosteuer 10 %: -'+t+' 🎫');
  }
  function taxBook(id){
    const it=taxItems.find(x=>x.id===id); if(!it) return false;
    if(money<it.tax){ showToast('⚠️ Nicht genug Geld: '+knEuro(it.tax)+' nötig.'); sfxError(); return false; }
    money=knR2(money-it.tax); logTx(-it.tax, 'Steuer verbucht: '+it.desc);
    knLogPaid(it.desc+(it.stage?' (inkl. Säumniszuschlag)':''), it.tax);
    taxItems=taxItems.filter(x=>x.id!==id);
    updateHud(); sfxCoin(); showToast('✅ Verbucht: '+knEuro(it.tax)+' an das Finanzamt');
    knUpdateBadges(); if(currentApp==='knast') renderKnast();
    return true;
  }
  function taxSecondTick(){
    let changed=false;
    taxItems.slice().forEach(it=>{
      it.left--;
      if(it.left>0) return;
      if(it.stage===0){
        it.stage=1; it.tax=knR2(it.tax*(1+TAX.mahnFee)); it.left=TAX.mahnSec; changed=true;
        sfxError();
        taxQueuePopup({icon:'📮', title:'Mahnung vom Finanzamt',
          text:'Du hast „'+dwEsc(it.desc)+'“ nicht rechtzeitig verbucht.<br>Neuer Betrag inkl. 20 % Säumniszuschlag: <b>'+knEuro(it.tax)+'</b><br>Frist: 3 Minuten – sonst geht es in den Knast.',
          buttons:[{label:'Jetzt zahlen ('+knEuro(it.tax)+')', onClick:()=>!taxBook(it.id)}, {label:'Später', cls:'ghost'}]});
      } else if(!jail){
        taxItems=taxItems.filter(x=>x.id!==it.id);
        goToJail('Steuerhinterziehung: „'+it.desc+'“ trotz Mahnung nicht verbucht.');
      }
    });
    if(changed && currentApp==='knast') renderKnast();
    document.querySelectorAll('[data-kncd]').forEach(sp=>{ const it=taxItems.find(x=>x.id===sp.dataset.kncd); if(it) sp.textContent=knTime(it.left); });
  }

  // ---- Finanzamt-Pop-ups ----
  function taxQueuePopup(p){ taxPopupQueue.push(p); taxShowNextPopup(); }
  function taxShowNextPopup(){
    if(taxPopupOpen || jail || !taxPopupQueue.length || focusBusy()) return;
    const p=taxPopupQueue.shift(); taxPopupOpen=p;
    el('taxPopIcon').textContent=p.icon; el('taxPopTitle').textContent=p.title; el('taxPopText').innerHTML=p.text;
    const box=el('taxPopBtns'); box.innerHTML='';
    p.buttons.forEach(b=>{
      const x=document.createElement('button'); x.className='btn'+(b.cls?' '+b.cls:''); x.textContent=b.label;
      x.onclick=()=>{ const keepOpen = b.onClick ? b.onClick() : false; if(!keepOpen) taxClosePopup(); };
      box.appendChild(x);
    });
    el('taxPopup').classList.remove('hidden'); sfxOpen();
  }
  function taxClosePopup(){ el('taxPopup').classList.add('hidden'); taxPopupOpen=null; setTimeout(taxShowNextPopup, 250); }
  function taxAudit(){
    const q=randItem(AUDIT_QUESTIONS);
    taxQueuePopup({icon:'🏛️', title:'Steuerprüfung!',
      text:'Das Finanzamt prüft deine Unterlagen. Antwortest du falsch, zahlst du eine Strafe.<br><br><div class="taxQ">'+q.q+'</div>',
      buttons: knShuffle(q.a).map(o=>({label:o, cls:'ghost', onClick:()=>{
        if(o===q.a[0]){
          sfxWin(); taxPopupQueue.unshift({icon:'✅', title:'Prüfung bestanden', text:'Alles korrekt. Keine Nachzahlung.', buttons:[{label:'Weiter'}]});
        } else {
          const fine=Math.min(money, Math.max(100, Math.min(15000, Math.round(money*0.03))));
          money=knR2(money-fine); logTx(-fine, 'Finanzamt: Strafe Steuerprüfung'); knLogPaid('Strafe Steuerprüfung', fine); updateHud(); sfxLose();
          taxPopupQueue.unshift({icon:'❌', title:'Falsch beantwortet', text:'Richtig wäre: <b>'+q.a[0]+'</b><br>Strafe: <b>'+knEuro(fine)+'</b> wurde abgebucht.', buttons:[{label:'Weiter'}]});
        }
        return false;
      }}))});
  }
  function taxRandomEvent(){
    if(jail || money<1000) return;
    const r=Math.random();
    if(r<0.6){ taxAudit(); return; }
    if(r<0.85){
      const amt=Math.max(50, Math.min(5000, Math.round(money*0.015)));
      taxQueuePopup({icon:'📄', title:'Nachzahlung', text:'Für das letzte Steuerjahr fordert das Finanzamt eine Nachzahlung von <b>'+knEuro(amt)+'</b>.',
        buttons:[{label:'Zahlen ('+knEuro(amt)+')', onClick:()=>{ const p=Math.min(money,amt); money=knR2(money-p); logTx(-p,'Finanzamt: Nachzahlung'); knLogPaid('Nachzahlung', p); updateHud(); sfxCoin(); return false; }}]});
      return;
    }
    const amt=Math.max(20, Math.min(2000, Math.round(money*0.01)));
    taxQueuePopup({icon:'💶', title:'Steuererstattung', text:'Gute Nachricht: Du hast zu viel gezahlt. Du bekommst <b>'+knEuro(amt)+'</b> zurück.',
      buttons:[{label:'Annehmen', onClick:()=>{ money=knR2(money+amt); logTx(amt,'Finanzamt: Steuererstattung'); updateHud(); sfxWin(); return false; }}]});
  }
  function taxDayTick(){
    auditDaysLeft--;
    if(auditDaysLeft<=0){ auditDaysLeft=3+Math.floor(Math.random()*3); taxRandomEvent(); }
  }

  // ---- Knast ----
  function goToJail(reason){
    if(jail) return;
    if(focusBusy()){ focusPendingJail=reason; return; }
    if(currentApp!=='home') openApp('home');
    jail={left:JAIL_SEC, reason, tried:false};
    jailQuiz=null; jailStats.stays++; jailStats.lastReason=reason;
    taxPopupQueue=[]; if(taxPopupOpen){ el('taxPopup').classList.add('hidden'); taxPopupOpen=null; }
    showJail(); sfxLose();
  }
  function showJail(){
    el('jailArt').innerHTML=jailSvg('J', false);
    el('jailScreen').classList.remove('hidden');
    renderJail();
  }
  function renderJail(){
    if(!jail) return;
    el('jailTimer').textContent=knTime(jail.left);
    el('jailReason').textContent='⛓️ '+jail.reason;
    const quizOn=!!jailQuiz;
    el('jailQuizBox').classList.toggle('hidden', !quizOn);
    el('jailEscapeBtn').classList.toggle('hidden', quizOn || jail.tried);
    if(!quizOn){
      el('jailWarn').textContent = jail.tried
        ? 'Der Ausbruch ist gescheitert. Die Wärter passen jetzt auf – du musst die Zeit absitzen. Danach ist alles weg und du verlierst 1 Rebirth-Stufe.'
        : 'Läuft die Zeit ab, wird alles beschlagnahmt: Geld, Tickets, Aktien und Crypto, Autos, Darkweb-Ware. Dazu verlierst du 1 Rebirth-Stufe.';
      return;
    }
    const cur=jailQuiz.qs[jailQuiz.i];
    el('jailQProg').textContent='Frage '+Math.min(jailQuiz.i+1,JAIL_Q)+' / '+JAIL_Q+' · Fehler: '+jailQuiz.wrong+' / '+JAIL_MAX_WRONG+' erlaubt';
    const opts=el('jailQOpts'); opts.innerHTML='';
    if(jailQuiz.done || !cur){ el('jailQText').textContent= jailQuiz.done==='ok' ? '🏃 Du bist raus!' : '🚨 Ausbruch gescheitert!'; return; }
    el('jailQText').textContent=cur.q;
    cur.opts.forEach(o=>{
      const b=document.createElement('button'); b.textContent=o;
      b.onclick=()=>jailAnswer(o); opts.appendChild(b);
    });
  }
  function jailPickQuestions(n){
    let pool=JAIL_QUESTIONS.map((q,i)=>i).filter(i=>!jailAsked.includes(i));
    if(pool.length<n){ jailAsked=[]; pool=JAIL_QUESTIONS.map((q,i)=>i); }
    const chosen=knShuffle(pool).slice(0,n); jailAsked.push(...chosen);
    return chosen.map(i=>({q:JAIL_QUESTIONS[i].q, right:JAIL_QUESTIONS[i].a[0], opts:knShuffle(JAIL_QUESTIONS[i].a)}));
  }
  function jailStartEscape(){
    if(!jail || jail.tried) return;
    jail.tried=true;
    jailQuiz={qs:jailPickQuestions(JAIL_Q), i:0, wrong:0, done:null};
    el('jailFlash').textContent='';
    sfxOpen(); renderJail();
  }
  function jailAnswer(o){
    if(!jail || !jailQuiz || jailQuiz.done) return;
    const cur=jailQuiz.qs[jailQuiz.i];
    const flash=el('jailFlash');
    if(o===cur.right){ sfxCoin(); flash.style.color='#2fe08a'; flash.textContent='✅ Richtig!'; }
    else { jailQuiz.wrong++; jail.left+=JAIL_WRONG_SEC; sfxError(); flash.style.color='#ff6a6a'; flash.textContent='❌ Falsch! Richtig war: '+cur.right+' · +'+JAIL_WRONG_SEC+' s'; }
    jailQuiz.i++;
    if(jailQuiz.wrong>JAIL_MAX_WRONG) jailQuiz.done='fail';
    else if(jailQuiz.i>=jailQuiz.qs.length) jailQuiz.done='ok';
    renderJail();
    if(jailQuiz.done==='ok'){ sfxWin(); setTimeout(()=>jailRelease(true), 1300); }
    if(jailQuiz.done==='fail'){ sfxLose(); setTimeout(()=>{ jailQuiz=null; renderJail(); }, 2200); }
  }
  function jailRelease(escaped){
    if(!jail) return;
    let summary;
    if(escaped){
      jailStats.escapes++;
      summary={icon:'🏃', title:'Ausbruch geschafft!', text:'Du bist durch die Lüftung entkommen. Nichts wurde beschlagnahmt – aber pass beim nächsten Mal besser auf.', buttons:[{label:'Weiter'}]};
    } else {
      const v2Jail=(typeof DG!=='undefined'&&DG.jailKeep&&DG.S)?DG.jailKeep(money):null;   // v2 (D-015): 25% of Cash + 1 day idle, no Rebirth loss
      const lostMoney=v2Jail?v2Jail.lost:money, lostCars=garage.length, lostAssets=Object.keys(holdings).length;
      money=v2Jail?v2Jail.keep:0; tickets=0; holdings={}; garage=[];
      dwInventory=[]; dwListings=[]; dwInbox=[]; dwOrders=[];
      taxItems=[];
      const hadLevel=rebirthLevel>0 && !v2Jail;
      if(hadLevel) rebirthLevel--;
      if(lostMoney>0) logTx(-lostMoney, 'Beschlagnahmt (Knast)');
      el('garageIcon').classList.add('hidden');
      applyAppLocks(); updateMobileBadges();
      summary={icon:'🔓', title:'Entlassen', text:'Du hast deine Strafe abgesessen.<br><br>Beschlagnahmt: <b>'+knEuro(lostMoney)+'</b>, alle Tickets, '+lostAssets+' Krypto-Positionen, '+lostCars+' Autos und deine Darkweb-Ware.'+(hadLevel?'<br>Rebirth-Stufe: <b>−1</b> (jetzt '+rebirthLevel+')':''), buttons:[{label:'Neu anfangen'}]};
    }
    jail=null; jailQuiz=null;
    el('jailScreen').classList.add('hidden');
    updateHud(); knUpdateBadges(); dwUpdateBadges();
    openApp('home');
    taxQueuePopup(summary);
  }

  // ---- Knast-App ----
  function knUpdateBadges(){
    const n=taxItems.length, mahn=taxItems.some(t=>t.stage>0);
    const hb=el('knHomeBadge'), tb=el('knBadge');
    hb.textContent=n; hb.style.display=n>0?'flex':'none'; hb.style.background = mahn ? '#ff3b30' : '#f5a524';
    tb.textContent=n; tb.classList.toggle('show', n>0);
  }
  function knShowTab(tab){
    knTab=tab;
    document.querySelectorAll('#knTabs button').forEach(b=>b.classList.toggle('active', b.dataset.kntab===tab));
    ['amt','akte','regeln'].forEach(t=>el('knPane'+t.charAt(0).toUpperCase()+t.slice(1)).classList.toggle('hidden', t!==tab));
    renderKnast();
  }
  function renderKnast(){
    knUpdateBadges();
    if(!el('knHeroArt').innerHTML) el('knHeroArt').innerHTML=jailSvg('K', true);
    const open=taxItems.length;
    el('knHeroText').innerHTML = jailStats.stays ? 'Vorstrafen: <b>'+jailStats.stays+'</b>' : '<b>Saubere Weste</b>';
    el('knHeroOpen').innerHTML = open ? '📑 <b>'+open+'</b> offen' : '✅ nichts offen';

    if(knTab==='amt'){
      const box=el('knOpenList'); box.innerHTML='';
      if(!open) box.innerHTML='<div class="knEmpty">Keine offenen Buchungen. Alles sauber.</div>';
      taxItems.forEach(it=>{
        const d=document.createElement('div'); d.className='knItem'+(it.stage?' mahn':'');
        d.innerHTML='<div class="row"><b>'+(it.stage?'📮 Mahnung: ':'')+dwEsc(it.desc)+'</b><span class="due" data-kncd="'+it.id+'">'+knTime(it.left)+'</span></div>'+
          '<div class="meta">Gewinn: '+knEuro(it.gain)+' · Steuersatz '+Math.round(it.rate*100)+' %'+(it.stage?' + 20 % Säumniszuschlag':'')+'<br>Zu zahlen: <b style="color:#fff">'+knEuro(it.tax)+'</b></div>';
        const b=document.createElement('button'); b.className='knBookBtn'; b.textContent='Verbuchen & '+knEuro(it.tax)+' zahlen';
        b.disabled = money<it.tax; b.onclick=()=>taxBook(it.id);
        d.appendChild(b); box.appendChild(d);
      });
      const lg=el('knLogList'); lg.innerHTML='';
      if(!taxLog.length) lg.innerHTML='<div class="knEmpty">Noch keine Steuern gezahlt.</div>';
      taxLog.forEach(t=>{ const r=document.createElement('div'); r.className='knLog'; r.innerHTML='<span>'+dwEsc(t.desc)+'</span><span>-'+(t.desc.indexOf('Casinosteuer')===0 ? t.amount+' 🎫' : knEuro(t.amount))+'</span>'; lg.appendChild(r); });
    } else if(knTab==='akte'){
      el('knAkte').innerHTML=
        '<div class="statRow"><span>Knast-Aufenthalte</span><span>'+jailStats.stays+'</span></div>'+
        '<div class="statRow"><span>Erfolgreiche Ausbrüche</span><span>'+jailStats.escapes+'</span></div>'+
        '<div class="statRow"><span>Steuern insgesamt gezahlt</span><span>'+knEuro(jailStats.paidTax||0)+'</span></div>'+
        '<div class="statRow"><span>Offene Buchungen</span><span>'+open+'</span></div>'+
        '<div class="statRow"><span>Nächste Prüfung</span><span>in ca. '+Math.max(1,auditDaysLeft)+' Tagen</span></div>'+
        (jailStats.lastReason ? '<p style="margin-top:10px;">Letzter Eintrag: '+dwEsc(jailStats.lastReason)+'</p>' : '<p style="margin-top:10px;">Keine Einträge. Weiter so.</p>');
    }
  }
  function knTick(){
    if(jail){
      jail.left--;
      el('jailTimer').textContent=knTime(jail.left);
      if(jail.left<=0 && !(jailQuiz && !jailQuiz.done)) jailRelease(false);
      return;
    }
    taxSecondTick();
    knUpdateBadges();
    if(currentApp==='knast' && knTab==='amt'){
      document.querySelectorAll('#knOpenList .knBookBtn').forEach((b,i)=>{ const it=taxItems[i]; if(it) b.disabled = money<it.tax; });
    }
  }

  el('knTabs').addEventListener('click', e=>{ const b=e.target.closest('button[data-kntab]'); if(b) knShowTab(b.dataset.kntab); });
  el('jailEscapeBtn').addEventListener('click', jailStartEscape);
  el('dwTestMoneyBtn').addEventListener('click', ()=>{ money=knR2(money+1000000); updateHud(); sfxCoin(); showToast('🧪 +1.000.000 € (Test)'); });
  el('testJailBtn').addEventListener('click', ()=>goToJail('Test: Du wurdest zum Testen eingesperrt.'));
  el('testAuditBtn').addEventListener('click', taxAudit);
  el('testBookingBtn').addEventListener('click', ()=>taxAddBooking('Trading-Gewinn TEST', 25000, TAX.tradeHighRate));
  document.querySelectorAll('[data-evtest]').forEach(b=>b.addEventListener('click', ()=>{ const ev=EVENTS.find(e=>e.key===b.dataset.evtest); if(!ev) return; evForced={key:ev.key, end:Date.now()+ev.dur*1000}; evTick(); }));

  // ------- Musik: Hintergrund-Loop + Event-Songs -------
  const musicAnalysers={};
  let musicOn=true, musicVol=0.5, audioUnlocked=false, musicNodes=null, bgBlocked=false, songBlocked=false;
  (function(){ try{ const ms=JSON.parse(localStorage.getItem(SAVE_NS+'music')||'null'); if(ms){ musicOn=ms.on!==false; if(typeof ms.vol==='number') musicVol=Math.max(0,Math.min(1,ms.vol)); } }catch(e){} })();
  function musicSave(){ try{ localStorage.setItem(SAVE_NS+'music', JSON.stringify({on:musicOn, vol:musicVol})); }catch(e){} }
  const bgAudio=el('bgMusic');
  (()=>{ const m=el('madisonAudio'), c=el('concertAudio'); if(m && c && !m.getAttribute('src')) m.src=c.getAttribute('src')||''; })();
  let houseBgmId=null; const HOUSE_IDS=['madisonAudio','pianoAudio'].filter(id=>!!el(id));
  const SONG_IDS=['concertAudio','brazilAudio','crabAudio','primeAudio','vertiyAudio','tjrAudio','badEnoughAudio','xmasAudio','halloweenAudio','chipiAudio','gatitoAudio','oiiaAudio','yesBabyAudio','galaxyAudio','russiaAudio','espressoAudio'];
  // Lautstärke über Web Audio, damit der Regler auch auf dem iPhone funktioniert (dort ist audio.volume gesperrt)
  function musicInitGraph(){
    if(musicNodes) return;
    try{
      const c=ctx(), nodes={};
      ['bgMusic',...SONG_IDS,...HOUSE_IDS].forEach(id=>{
        const g=c.createGain(), src=c.createMediaElementSource(el(id));
        if(SONG_IDS.includes(id)){ const an=c.createAnalyser(); an.fftSize=512; an.smoothingTimeConstant=.55; src.connect(an); an.connect(g); musicAnalysers[id]=an; }
        else src.connect(g);
        g.connect(c.destination); nodes[id]=g;
      });
      musicNodes=nodes;
    }catch(e){ musicNodes=null; }
  }
  function musicSetVol(a, v){
    v=Math.max(0,Math.min(1,v));
    if(musicNodes && musicNodes[a.id]){ musicNodes[a.id].gain.value=v; try{ a.volume=1; }catch(e){} }
    else { try{ a.volume=v; }catch(e){} }
  }
  // Während einer Fahrt läuft nur der Motorsound
  function drvMusicMute(){ try{ return currentApp==='drive' && !!drv && !drv.idle && !drv.over; }catch(e){ return false; } }
  // Konzentrations-Modus: keine Pop-ups während Fahrt, Fußballspiel oder Schuss
  let focusPendingJail=null;
  function focusBusy(){ try{ return drvMusicMute() || (!!fbM && !fbM.done) || !!fbShot; }catch(e){ return false; } }
  setInterval(()=>{
    if(focusBusy()) return;
    if(focusPendingJail){ const r=focusPendingJail; focusPendingJail=null; goToJail(r); return; }
    if(taxPopupQueue.length && !taxPopupOpen) taxShowNextPopup();
    if(bizEventQueue.length) showNextBizEvent();
  }, 1200);
  function musicSync(c){
    if(c===undefined) c=evCurrent();
    if(currentApp==='admin') c=null;
    const visible=!document.hidden && !drvMusicMute() && !hkMuted();
    const songId = c && c.ev.song ? c.ev.song : null;
    // Event-Song (läuft synchron zur echten Uhrzeit)
    SONG_IDS.forEach(id=>{
      const a=el(id);
      if(id===songId && musicOn && visible){
        if(a.paused && !songBlocked){
          const startAt=()=>{ try{ let t=Math.max(0,(Date.now()-(c.end-c.ev.dur*1000))/1000); if(a.loop && a.duration>0) t=t%a.duration; a.currentTime=t; }catch(e){} };
          if(a.readyState>=1) startAt(); else a.addEventListener('loadedmetadata', startAt, {once:true});
          const p=a.play();
          if(p && p.catch) p.catch(()=>{ if(!songBlocked) showToast(c.ev.icon+' Tippe irgendwo hin, damit die Event-Musik startet'); songBlocked=true; });
        }
        const left=(c.end-Date.now())/1000;
        musicSetVol(a, musicVol*Math.min(1, left/6)); // am Ende sanft ausblenden
      } else if(!a.paused || (id!==songId && a.currentTime>0)){
        a.pause();
        if(id!==songId){ try{ a.currentTime=0; }catch(e){} }
      }
    });
    if(!songId) songBlocked=false;
    // Haus-Musik bei Promis (leise) – ersetzt dort die normale Hintergrundmusik
    const hb=(!songId && houseBgmId && currentApp==='immobilien') ? el(houseBgmId) : null;
    HOUSE_IDS.forEach(id=>{ const a=el(id); if(a && a!==hb && !a.paused) a.pause(); });
    if(hb){
      const PL=window.__rePl||{};
      if(musicOn && visible && !(hb.id==='pianoAudio' && PL.paused)){ musicSetVol(hb, musicVol*(hb.id==='pianoAudio' && PL.loud?0.8:0.3)); if(hb.paused && hb.getAttribute('src')){ const p=hb.play(); if(p && p.catch) p.catch(()=>{}); } } else if(!hb.paused) hb.pause();
      if(!bgAudio.paused) bgAudio.pause();
    }
    // Hintergrundmusik (Pause während Musik-Events)
    else if(musicOn && visible && !songId){
      musicSetVol(bgAudio, musicVol);
      if(bgAudio.paused && !bgBlocked){ const p=bgAudio.play(); if(p && p.catch) p.catch(()=>{ bgBlocked=true; }); }
    } else if(!bgAudio.paused) bgAudio.pause();
  }
  function renderMusicSettings(){
    el('musicToggle').classList.toggle('on', musicOn);
    el('musicVolume').value=Math.round(musicVol*100);
    el('musicVolLabel').textContent=Math.round(musicVol*100)+'%';
    el('musicVolRow').classList.toggle('off', !musicOn);
  }
  // Handy-Browser starten Audio erst nach einem Tippen (iOS zählt nur touchend/click als Geste)
  try{ if(navigator.audioSession) navigator.audioSession.type='playback'; }catch(e){}
  let audioKicked=false;
  function audioKick(){
    try{ if(navigator.audioSession && navigator.audioSession.type!=='playback') navigator.audioSession.type='playback'; }catch(e){}
    let c=null; try{ c=ctx(); }catch(e){}
    if(!audioUnlocked){ audioUnlocked=true; musicInitGraph(); }
    try{ if(c && c.state!=='running') c.resume(); }catch(e){}
    if(c && !audioKicked){ try{ const b=c.createBuffer(1,1,22050), s=c.createBufferSource(); s.buffer=b; s.connect(c.destination); s.start(0); audioKicked=true; }catch(e){} }
    bgBlocked=false; songBlocked=false;
    musicSync();
  }
  ['pointerdown','touchend','click','keydown'].forEach(t=>document.addEventListener(t, audioKick, {capture:true, passive:true}));
  document.addEventListener('visibilitychange', ()=>{ if(!document.hidden){ try{ if(audioCtx && audioCtx.state!=='running') audioCtx.resume(); }catch(e){} } musicSync(); });
  try{ const v=localStorage.getItem(SAVE_NS+'fxStrong'); if(v!==null) fxStrong = v!=='0'; }catch(e){}
  function renderFxSetting(){ el('fxToggle').classList.toggle('on', fxStrong); }
  renderFxSetting();
  el('fxToggle').addEventListener('click', ()=>{ fxStrong=!fxStrong; try{ localStorage.setItem(SAVE_NS+'fxStrong', fxStrong?'1':'0'); }catch(e){} renderFxSetting(); if(!fxStrong){ const S=el('screens'); S.style.transform=''; S.style.filter=''; } });
  el('musicToggle').addEventListener('click', ()=>{ musicOn=!musicOn; musicSave(); renderMusicSettings(); musicSync(); });
  el('musicVolume').addEventListener('input', ()=>{ musicVol=parseInt(el('musicVolume').value,10)/100; musicSave(); renderMusicSettings(); musicSync(); });
  renderMusicSettings();

  // ------- Sauberkeit / Mitarbeiter / Bewertung -------
  function renderClean(){
    el('cleanBarFill').style.width=cleanliness+'%';
    el('cleanBarFill').style.background = cleanliness<30?'#c23b1f':(cleanliness<70?'#F4A93B':'#6B8E4E');
    el('cleanText').textContent = employees.cleaner ? 'Die Reinigungskraft hält alles automatisch sauber (100%).' : 'Sauberkeit: '+cleanliness+'%. Unter 30% meckern Kunden und zahlen weniger.';
    el('cleanNowBtn').style.display = employees.cleaner ? 'none' : 'block';
  }
  el('cleanNowBtn').addEventListener('click', ()=>{ cleanliness=100; renderClean(); sfxCoin(); });
  el('refreshMarketBtn').addEventListener('click', ()=>{ refreshMarket(); renderMarket(); });

  function renderStaff(){
    const list=el('employeeList'); list.innerHTML='';
    EMPLOYEES.forEach(emp=>{
      const hired=employees[emp.key];
      const row=document.createElement('div'); row.className='listItem';
      row.innerHTML='<div class="info"><b>'+emp.name+'</b><br>'+emp.desc+'</div>';
      const btn=document.createElement('button'); btn.textContent=hired?'Angestellt ✓':emp.cost+'€'; btn.disabled=hired||money<emp.cost;
      btn.addEventListener('click',()=>{
        if(!hired && money>=emp.cost){ spend(emp.cost, 'Mitarbeiter: '+emp.name, ()=>{ employees[emp.key]=true; if(emp.key==='cleaner') cleanliness=100; renderStaff(); sfxCoin(); }); }
      });
      row.appendChild(btn); list.appendChild(row);
    });
  }
  function renderRating(){
    let stars=5; if(cleanliness<70) stars--; if(cleanliness<40) stars--; if(lives<2) stars--; stars=Math.max(1,Math.min(5,stars));
    el('starsDisplay').textContent='★'.repeat(stars)+'☆'.repeat(5-stars);
    const texts={5:'Die Kunden lieben deinen Laden!',4:'Guter Ruf in der Nachbarschaft.',3:'Es geht so — Luft nach oben.',2:'Kunden meckern öfter.',1:'Der Ruf ist im Keller...'};
    el('ratingText').textContent=texts[stars];
  }

  // ------- Finanzen -------
  // ------- PayPal App: Übersicht / Verlauf / Versenden -------
  const ORGS = [
    {key:'rotkreuz', name:'Rotes Kreuz', icon:'🩹', desc:'Nothilfe & Erste Hilfe'},
    {key:'tierheim', name:'Tierheim helfen', icon:'🐾', desc:'Futter & Pflege für Tiere'},
    {key:'umwelt', name:'Umweltschutz e.V.', icon:'🌳', desc:'Aufforstung & Klimaschutz'}
  ];
  function showPaypalTab(tab){
    document.querySelectorAll('#paypalTabs button').forEach(b=>b.classList.toggle('active', b.dataset.ptab===tab));
    ['overview','history','p2p','send','gift'].forEach(t=>el('pTab'+t.charAt(0).toUpperCase()+t.slice(1)).classList.toggle('hidden', t!==tab));
    if(tab==='gift') gcRender();
    if(tab==='p2p') ppP2pRender();
    if(tab==='overview') renderPaypalOverview();
    if(tab==='history') renderTxHistory();
    if(tab==='send') renderOrgList();
  }
  document.querySelectorAll('#paypalTabs button').forEach(b=>b.addEventListener('click', ()=>{ showPaypalTab(b.dataset.ptab); sfxOpen(); }));

  function renderPaypalOverview(){
    renderEventCard();
    el('ppBalance').textContent = fmtMoney(money)+' €';
    el('ppCashbackEuro').textContent = (cashbackPoints/100).toFixed(2).replace('.',',')+' €';
    el('ppCashbackPoints').textContent = cashbackPoints+' Punkte';
    el('ppRebirthLevel').textContent = rebirthLevel+' / '+REBIRTH_LEVELS.length;
    if(rebirthLevel>=REBIRTH_LEVELS.length){
      el('ppRebirthDesc').textContent='Du bist Dönermeister! Alle Apps sind freigeschaltet.';
      el('ppRebirthProg').style.width='100%';
      el('ppRebirthBtn').disabled=true; el('ppRebirthBtn').textContent='Maximalstufe erreicht';
    } else {
      const next=REBIRTH_LEVELS[rebirthLevel];
      const unl=next.unlocks.length ? ' Schaltet frei: '+next.unlocks.map(k=>APP_NAMES[k]).join(', ')+'.' : '';
      el('ppRebirthDesc').textContent='Ab '+next.requirement.toLocaleString('de-DE')+'€: '+next.bonus+'.'+unl+' Du verlierst nur dein Geld – alles andere bleibt.';
      el('ppRebirthProg').style.width=Math.min(100,(money/next.requirement)*100)+'%';
      el('ppRebirthBtn').disabled = money<next.requirement;
      el('ppRebirthBtn').textContent = money>=next.requirement ? 'Rebirth durchführen' : (next.requirement-money).toLocaleString('de-DE',{maximumFractionDigits:0})+'€ fehlen noch';
    }
    const road=el('ppRebirthRoadmap'); road.innerHTML='';
    REBIRTH_LEVELS.forEach(l=>{
      const state = l.level<=rebirthLevel ? 'done' : (l.level===rebirthLevel+1 ? 'next' : 'locked');
      const card=document.createElement('div'); card.className='rbCard '+state;
      card.innerHTML='<b>'+(state==='done'?'✅ ':(state==='next'?'➡️ ':'🔒 '))+'Rebirth '+l.level+' · '+l.requirement.toLocaleString('de-DE')+'€</b><br>'+l.bonus+
        (l.unlocks.length?'<br>🔓 '+l.unlocks.map(k=>APP_NAMES[k]).join(' + '):'');
      road.appendChild(card);
    });
  }
  el('ppRebirthBtn').addEventListener('click', ()=>{
    if(rebirthLevel>=REBIRTH_LEVELS.length) return;
    const next=REBIRTH_LEVELS[rebirthLevel]; if(money<next.requirement) return;
    const unl=next.unlocks.length ? '\n\n🔓 Neu: '+next.unlocks.map(k=>APP_NAMES[k]).join(' + ') : '';
    el('rebirthText').style.whiteSpace='pre-line';
    el('rebirthText').textContent='Du verlierst nur dein Geld ('+money.toLocaleString('de-DE',{maximumFractionDigits:0})+'€). Upgrades, Autos, Firmen, Aktien und dein Fortschritt bleiben erhalten.\n\nDauerhafter Bonus: '+next.bonus+'.'+unl;
    el('rebirthConfirmBtn').style.display=''; el('rebirthCancelBtn').textContent='Abbrechen';
    el('rebirthScreen').classList.remove('hidden');
  });
  el('rebirthCancelBtn').addEventListener('click', ()=>{ el('rebirthScreen').classList.add('hidden'); });
  el('rebirthConfirmBtn').addEventListener('click', ()=>{
    const next=REBIRTH_LEVELS[rebirthLevel]; if(!next || money<next.requirement) return;
    rebirthLevel=next.level; money=0;
    updateHud(); applyAppLocks(); renderPaypalOverview(); saveCurrentAccount(); sfxWin();
    el('rebirthText').textContent='🎉 Rebirth '+next.level+' geschafft!\n\n'+next.bonus+'.'+(next.unlocks.length?'\n\n🔓 Freigeschaltet: '+next.unlocks.map(k=>APP_NAMES[k]).join(' + '):'');
    el('rebirthConfirmBtn').style.display='none'; el('rebirthCancelBtn').textContent='Super!';
  });

  function renderTxHistory(){
    const list=el('txList'); list.innerHTML='';
    el('txEmptyMsg').style.display = transactions.length===0 ? 'block' : 'none';
    transactions.forEach(tx=>{
      const row=document.createElement('div'); row.className='txRow';
      const cls = tx.amount>=0 ? 'txPos' : 'txNeg';
      row.innerHTML = '<span>'+tx.desc+'</span><span class="'+cls+'">'+(tx.amount>=0?'+':'')+tx.amount.toFixed(2)+'€</span>';
      list.appendChild(row);
    });
  }
  function renderOrgList(){
    const list=el('orgList'); list.innerHTML='';
    ORGS.forEach(org=>{
      const card=document.createElement('div'); card.className='orgCard';
      card.innerHTML='<div class="oIcon">'+org.icon+'</div><div class="oInfo"><b>'+org.name+'</b><br>'+org.desc+'<div class="orgBetRow" data-key="'+org.key+'"></div></div>';
      const row=card.querySelector('.orgBetRow');
      [5,10,25,50].forEach(amt=>{
        const btn=document.createElement('button'); btn.textContent=amt+'€'; btn.disabled=money<amt;
        btn.addEventListener('click', ()=>{
          spend(amt, 'Spende an '+org.name, ()=>{ sfxCoin(); renderOrgList(); if(el('pTabHistory').classList.contains('hidden')===false) renderTxHistory(); });
        });
        row.appendChild(btn);
      });
      list.appendChild(card);
    });
  }

  // ------- Casino: Slots -------
  let casinoHistory=[];
  // ------- Ticket-Kasse -------
  const TICKET_BUY_AMOUNTS=[50,100,500,1000];
  function renderTicketKiosk(){
    el('ticketBalance').textContent=tickets.toLocaleString('de-DE');
    const row=el('buyTicketRow'); row.innerHTML='';
    TICKET_BUY_AMOUNTS.forEach(amt=>{
      const btn=document.createElement('button'); btn.textContent='+'+amt+' 🎫'; btn.disabled=money<amt;
      btn.addEventListener('click', ()=>{
        spend(amt, amt+' Tickets gekauft', ()=>{ tickets+=amt; renderTicketKiosk(); renderBetRow(); sfxCoin(); }, null, {noBonus:true});
      });
      row.appendChild(btn);
    });
    el('allInTicketBtn').disabled = money<1;
    el('cashOutTicketBtn').disabled = tickets<1;
  }
  function tkCustomAmt(){ const v=parseAmt(el('tkCustomIn').value); return (v>0 && isFinite(v)) ? Math.floor(v) : 0; }
  el('tkCustomIn_dep').addEventListener('click', ()=>{
    const amt=tkCustomAmt();
    if(amt<1){ showToast('✏️ Gib einen Betrag ein (z. B. 2500 oder 1,5M)'); sfxError(); return; }
    if(amt>money){ showToast('❌ So viel Geld hast du nicht ('+fmtMoney(money)+')'); sfxError(); return; }
    spend(amt, amt.toLocaleString('de-DE')+' Tickets gekauft', ()=>{ tickets+=amt; el('tkCustomIn').value=''; renderTicketKiosk(); renderBetRow(); sfxCoin(); showToast('🎫 '+amt.toLocaleString('de-DE')+' Tickets eingezahlt'); }, null, {noBonus:true});
  });
  el('tkCustomIn_out').addEventListener('click', ()=>{
    const amt=tkCustomAmt();
    if(amt<1){ showToast('✏️ Gib einen Betrag ein'); sfxError(); return; }
    if(amt>tickets){ showToast('❌ Du hast nur '+tickets.toLocaleString('de-DE')+' Tickets'); sfxError(); return; }
    tickets-=amt; money=Math.round((money+amt)*100)/100; logTx(amt, amt+' Tickets ausgezahlt');
    el('tkCustomIn').value=''; updateHud(); renderTicketKiosk(); renderBetRow(); sfxWin();
    showToast('🏧 '+amt.toLocaleString('de-DE')+' Tickets ausgezahlt: +'+fmtMoney(amt));
  });
  el('tkCustomIn').addEventListener('keydown', e=>{ if(e.key==='Enter') el('tkCustomIn_dep').click(); });
  el('allInTicketBtn').addEventListener('click', ()=>{
    const amt=Math.floor(money);
    if(amt<1) return;
    spend(amt, 'All In: '+amt+' Tickets gekauft', ()=>{ tickets+=amt; renderTicketKiosk(); renderBetRow(); sfxWin(); showToast('🔥 Alles auf Tickets gesetzt: '+amt+' 🎫'); }, null, {noBonus:true});
  });
  el('cashOutTicketBtn').addEventListener('click', ()=>{
    if(tickets<1) return;
    const amt=tickets; tickets=0;
    money=Math.round((money+amt)*100)/100;
    logTx(amt, amt+' Tickets ausgezahlt');
    updateHud(); renderTicketKiosk(); renderBetRow(); sfxWin();
    showToast('🏧 '+amt+' Tickets ausgezahlt: +'+amt.toFixed(2)+'€');
  });

  function pushCasinoHistory(){
    casinoHistory.push(tickets);
    if(casinoHistory.length>24) casinoHistory.shift();
    renderCasinoChart();
  }
  function renderCasinoChart(){
    const wrap = el('casinoChart'); if(!wrap) return;
    if(casinoHistory.length<2){ wrap.innerHTML='<div style="font-size:10.5px; opacity:.6; text-align:center; padding:14px 0;">Noch keine Runden gespielt.</div>'; el('casinoChartDelta').textContent='+0 🎫'; return; }
    const w=280,h=54; const min=Math.min(...casinoHistory), max=Math.max(...casinoHistory); const range=(max-min)||1;
    const pts = casinoHistory.map((v,i)=> (i/(casinoHistory.length-1)*w).toFixed(1)+','+(h-((v-min)/range)*h).toFixed(1)).join(' ');
    const delta = casinoHistory[casinoHistory.length-1]-casinoHistory[0];
    const color = delta>=0 ? '#2fe08a' : '#ff4d6a';
    wrap.innerHTML = '<svg viewBox="0 0 '+w+' '+h+'" width="100%" height="'+h+'"><polyline points="'+pts+'" fill="none" stroke="'+color+'" stroke-width="2.5"/></svg>';
    const deltaEl = el('casinoChartDelta'); deltaEl.textContent=(delta>=0?'+':'')+delta+' 🎫'; deltaEl.style.color=color;
  }
  function renderMachineRow(){
    const row=el('machineRow'); row.innerHTML='';
    SLOT_MACHINES.forEach(m=>{
      const btn=document.createElement('button'); btn.className='machineCard '+m.theme+(m===selectedMachine?' active':'');
      btn.innerHTML = '<div class="mIcon">'+m.icon+'</div><div class="mMeta"><div class="mName">'+m.name+'</div><div class="mBets">Einsatz: '+m.bets.join(' / ')+' 🎫</div></div>';
      btn.addEventListener('click', ()=>{ selectedMachine=m; renderMachineRow(); renderPaytable(); renderBetRow(); el('casinoResult').textContent=''; });
      row.appendChild(btn);
    });
  }
  function renderPaytable(){
    const box=el('paytable'); box.innerHTML='';
    const entries = Object.entries(selectedMachine.mult);
    entries.forEach(([sym,mul])=>{
      const row=document.createElement('div'); row.className='payRow';
      row.innerHTML = '<span>'+sym+sym+sym+'</span><span>x'+mul+'</span>';
      box.appendChild(row);
    });
    const row2=document.createElement('div'); row2.className='payRow';
    row2.innerHTML = '<span>2 gleiche Symbole</span><span>x'+selectedMachine.twoMult+'</span>';
    box.appendChild(row2);
  }
  function renderBetRow(){
    const row=el('betRow'); row.innerHTML='';
    selectedMachine.bets.forEach(bet=>{
      const btn=document.createElement('button'); btn.textContent=bet.toLocaleString('de-DE')+' 🎫'; btn.disabled=tickets<bet;
      btn.addEventListener('click',()=>spinCasino(bet));
      row.appendChild(btn);
    });
    const customBtn=document.createElement('button'); customBtn.textContent='✏️ Eigener Betrag';
    customBtn.addEventListener('click', ()=>{
      const val=Math.floor(parseAmt(el('customBetInput').value)), lo=selectedMachine.bets[0], hi=selectedMachine.bets[selectedMachine.bets.length-1];
      if(!(val>0)) return;
      if(val<lo || val>hi){ showToast('🎰 Einsatz an diesem Automaten: '+lo.toLocaleString('de-DE')+' – '+hi.toLocaleString('de-DE')+' 🎫'); sfxError(); return; }
      spinCasino(val);
    });
    row.appendChild(customBtn);
  }
  let spinning=false;
  function casWinSfx(){
    if(!soundOn) return; const a=el('casinoSfx'); if(!a) return;
    try{ a.pause(); a.currentTime=0; a.volume=0.9; const p=a.play(); if(p&&p.catch) p.catch(()=>{}); }catch(e){}
  }
  function casSfxStop(){ const a=el('casinoSfx'); if(a && !a.paused){ try{ a.pause(); a.currentTime=0; }catch(e){} } }
  function spinCasino(bet){
    if(tickets<bet || spinning) return;
    spinning=true;
    tickets-=bet; renderTicketKiosk(); renderBetRow();
    el('casinoResult').textContent='🎲 Dreht...';
    const pool = selectedMachine.pool;
    const finalReels = [0,0,0].map(()=>pool[Math.floor(Math.random()*pool.length)]);
    const reelEls = document.querySelectorAll('#reelsRow .reel');
    reelEls.forEach(r=>r.classList.add('spinning'));
    const cycle = setInterval(()=>{
      reelEls.forEach(r=>{ r.textContent = pool[Math.floor(Math.random()*pool.length)]; });
    }, 70);
    [0,1,2].forEach((i)=>{
      setTimeout(()=>{
        reelEls[i].classList.remove('spinning');
        reelEls[i].textContent = finalReels[i];
        reelEls[i].classList.remove('locked'); void reelEls[i].offsetWidth; reelEls[i].classList.add('locked');
        sfxTap();
      }, 550 + i*280);
    });
    setTimeout(()=>{
      clearInterval(cycle);
      resolveSpin(finalReels, bet);
      spinning=false;
    }, 550 + 2*280 + 80);
  }
  function resolveSpin(reels, bet){
    let payout=0, text='';
    const mult = selectedMachine.mult[reels[0]];
    if(reels[0]===reels[1] && reels[1]===reels[2] && mult){
      payout = casBoost(Math.round(bet*mult), bet);
      text = '🎉 DREIFACH '+reels[0]+'! Gewinn: +'+payout.toLocaleString('de-DE')+' 🎫';
      casWinSfx();
    } else if(mult && (reels[0]===reels[1] || reels[1]===reels[2] || reels[0]===reels[2])){
      payout = casBoost(Math.round(bet*selectedMachine.twoMult), bet);
      text = 'Zwei Gleiche! +'+payout.toLocaleString('de-DE')+' 🎫 zurück';
      sfxCoin();
    } else {
      text = 'Verloren: -'+bet.toLocaleString('de-DE')+' 🎫';
      sfxError();
    }
    if(payout>0){ tickets+=payout; taxCasino(payout-bet, 'Slots'); }
    renderTicketKiosk();
    el('casinoResult').textContent=text; renderBetRow();
    pushCasinoHistory();
  }

  // ------- Casino: Blackjack -------
  function bjDraw(){ return {rank:BJ_RANKS[Math.floor(Math.random()*BJ_RANKS.length)], suit:BJ_SUITS[Math.floor(Math.random()*BJ_SUITS.length)]}; }
  function bjCardVal(rank){ if(rank==='A') return 11; if(['J','Q','K'].includes(rank)) return 10; return parseInt(rank); }
  function bjHandValue(hand){
    let total=hand.reduce((s,c)=>s+bjCardVal(c.rank),0);
    let aces=hand.filter(c=>c.rank==='A').length;
    while(total>21 && aces>0){ total-=10; aces--; }
    return total;
  }
  function bjCardHtml(c){
    const red = (c.suit==='♥'||c.suit==='♦');
    return '<div class="card'+(red?' red':'')+'">'+c.rank+c.suit+'</div>';
  }
  function renderBlackjack(){
    const dealerHandEl=el('dealerHand'), playerHandEl=el('playerHand');
    const actions=el('bjActions'); const chipRow=el('bjChipRow');
    if(!bj){
      dealerHandEl.innerHTML=''; playerHandEl.innerHTML='';
      el('dealerTotal').textContent=''; el('playerTotal').textContent='';
      el('bjMessage').textContent='Setze einen Einsatz, um eine Runde zu starten.';
      actions.innerHTML='';
      chipRow.innerHTML='';
      BJ_CHIPS.forEach(chip=>{
        const b=document.createElement('button'); b.textContent=chip+' 🎫'; b.disabled=tickets<chip;
        b.addEventListener('click', ()=>bjStart(chip));
        chipRow.appendChild(b);
      });
      return;
    }
    chipRow.innerHTML='';
    dealerHandEl.innerHTML = bj.dealerHand.map((c,i)=> (i===1 && bj.phase==='playing') ? '<div class="card back">🂠</div>' : bjCardHtml(c)).join('');
    playerHandEl.innerHTML = bj.playerHand.map(bjCardHtml).join('');
    el('playerTotal').textContent = 'Summe: '+bjHandValue(bj.playerHand);
    el('dealerTotal').textContent = bj.phase==='playing' ? 'Summe: ?' : 'Summe: '+bjHandValue(bj.dealerHand);
    el('bjMessage').textContent = bj.message || '';
    actions.innerHTML='';
    if(bj.phase==='playing'){
      const hitBtn=document.createElement('button'); hitBtn.textContent='Ziehen'; hitBtn.addEventListener('click', bjHit);
      const standBtn=document.createElement('button'); standBtn.textContent='Halten'; standBtn.className='stand'; standBtn.addEventListener('click', bjStand);
      actions.appendChild(hitBtn); actions.appendChild(standBtn);
    } else {
      const nextBtn=document.createElement('button'); nextBtn.textContent='Neue Runde'; nextBtn.addEventListener('click', ()=>{ bj=null; renderBlackjack(); });
      actions.appendChild(nextBtn);
    }
  }
  function bjStart(bet){
    if(tickets<bet) return;
    tickets-=bet; renderTicketKiosk();
    bj = {bet, playerHand:[bjDraw(),bjDraw()], dealerHand:[bjDraw(),bjDraw()], phase:'playing', message:''};
    sfxTap(); pushCasinoHistory();
    const playerVal=bjHandValue(bj.playerHand), dealerVal=bjHandValue(bj.dealerHand);
    if(playerVal===21){
      if(dealerVal===21){ bj.phase='done'; bj.message='Push! Beide haben Blackjack. Einsatz zurück.'; tickets+=bj.bet; }
      else { bj.phase='done'; const win=casBoost(Math.round(bj.bet*2.5), bj.bet); bj.message='🎉 Blackjack! Gewinn: +'+win+' 🎫'; tickets+=win; taxCasino(win-bj.bet, 'Blackjack'); casWinSfx(); }
      renderTicketKiosk(); pushCasinoHistory();
    }
    renderBlackjack();
  }
  function bjHit(){
    bj.playerHand.push(bjDraw());
    sfxTap();
    const val=bjHandValue(bj.playerHand);
    if(val>21){ bj.phase='done'; bj.message='💥 Überkauft! Verloren: -'+bj.bet+' 🎫'; sfxLose(); pushCasinoHistory(); }
    renderBlackjack();
  }
  function bjStand(){
    bj.phase='dealerPlay';
    while(bjHandValue(bj.dealerHand)<17){ bj.dealerHand.push(bjDraw()); }
    const playerVal=bjHandValue(bj.playerHand), dealerVal=bjHandValue(bj.dealerHand);
    bj.phase='done';
    if(dealerVal>21 || playerVal>dealerVal){ const win=casBoost(bj.bet*2, bj.bet); bj.message='🎉 Gewonnen! +'+win+' 🎫'; tickets+=win; taxCasino(win-bj.bet, 'Blackjack'); casWinSfx(); }
    else if(playerVal===dealerVal){ bj.message='Push! Einsatz zurück.'; tickets+=bj.bet; sfxCoin(); }
    else { bj.message='Verloren: -'+bj.bet+' 🎫'; sfxLose(); }
    renderTicketKiosk(); pushCasinoHistory();
    renderBlackjack();
  }
  function showCasinoTab(which){
    el('tabSlotsBtn').classList.toggle('active', which==='slots');
    el('tabRouletteBtn').classList.toggle('active', which==='roulette');
    el('tabBjBtn').classList.toggle('active', which==='bj');
    el('slotsPanel').classList.toggle('hidden', which!=='slots');
    el('roulettePanel').classList.toggle('hidden', which!=='roulette');
    el('blackjackPanel').classList.toggle('hidden', which!=='bj');
    if(which==='bj') renderBlackjack();
    if(which==='roulette') renderRouletteBetTypes();
  }
  el('tabSlotsBtn').addEventListener('click', ()=>showCasinoTab('slots'));
  el('tabRouletteBtn').addEventListener('click', ()=>showCasinoTab('roulette'));
  el('tabBjBtn').addEventListener('click', ()=>showCasinoTab('bj'));

  // ------- Casino: Roulette -------
  const ROULETTE_REDS = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
  const ROULETTE_BET_TYPES = [
    {key:'rot', label:'🔴 Rot', payout:2},
    {key:'schwarz', label:'⚫ Schwarz', payout:2},
    {key:'gerade', label:'Gerade', payout:2},
    {key:'ungerade', label:'Ungerade', payout:2},
    {key:'1-18', label:'1–18', payout:2},
    {key:'19-36', label:'19–36', payout:2},
    {key:'zahl', label:'🎯 Zahl', payout:36}
  ];
  const ROULETTE_MAX_BET = 1000000;
  let rouletteBetType='rot';
  let rouletteSpinning=false;
  function colorOfNumber(n){ if(n===0) return 'green'; return ROULETTE_REDS.has(n) ? 'red' : 'black'; }
  function renderRouletteBetTypes(){
    const row=el('rouletteBetTypeRow'); row.innerHTML='';
    ROULETTE_BET_TYPES.forEach(bt=>{
      const btn=document.createElement('button'); btn.textContent=bt.label; btn.className = rouletteBetType===bt.key ? 'active' : '';
      btn.addEventListener('click', ()=>{ rouletteBetType=bt.key; renderRouletteBetTypes(); el('rouletteNumberRow').classList.toggle('hidden', bt.key!=='zahl'); });
      row.appendChild(btn);
    });
    el('rouletteNumberRow').classList.toggle('hidden', rouletteBetType!=='zahl');
    const presetRow=el('rouletteBetPresetRow'); presetRow.innerHTML='';
    [10,25,50,100].forEach(amt=>{
      const btn=document.createElement('button'); btn.textContent=amt+' 🎫'; btn.disabled=tickets<amt;
      btn.addEventListener('click', ()=>{ el('rouletteBetInput').value=amt; });
      presetRow.appendChild(btn);
    });
  }
  el('rouletteSpinBtn').addEventListener('click', ()=>{
    if(rouletteSpinning) return;
    const bet=Math.floor(parseAmt(el('rouletteBetInput').value));
    if(!(bet>0) || tickets<bet) return;
    if(bet>ROULETTE_MAX_BET){ showToast('🎡 Maximaler Einsatz: '+ROULETTE_MAX_BET.toLocaleString('de-DE')+' 🎫'); sfxError(); return; }
    const betType=ROULETTE_BET_TYPES.find(b=>b.key===rouletteBetType);
    let chosenNumber=null;
    if(betType.key==='zahl'){
      chosenNumber=parseInt(el('rouletteNumberInput').value);
      if(isNaN(chosenNumber) || chosenNumber<0 || chosenNumber>36) return;
    }
    rouletteSpinning=true;
    tickets-=bet; renderTicketKiosk();
    el('rouletteResult').textContent='🎡 Die Kugel rollt...';
    const wheel=el('rouletteWheel');
    const landing = Math.floor(Math.random()*37);
    wheel.classList.remove('spin'); void wheel.offsetWidth;
    wheel.style.transform='rotate('+(1440+landing*9.7)+'deg)';
    sfxTap();
    setTimeout(()=>{
      wheel.textContent=landing;
      const color=colorOfNumber(landing);
      wheel.style.color = color==='red' ? '#ff6a5a' : (color==='black' ? '#fff' : '#2fe08a');
      let win=false;
      if(betType.key==='rot') win = color==='red';
      else if(betType.key==='schwarz') win = color==='black';
      else if(betType.key==='gerade') win = landing!==0 && landing%2===0;
      else if(betType.key==='ungerade') win = landing%2===1;
      else if(betType.key==='1-18') win = landing>=1 && landing<=18;
      else if(betType.key==='19-36') win = landing>=19 && landing<=36;
      else if(betType.key==='zahl') win = landing===chosenNumber;
      const colorClass = color==='red'?'rouletteRed':(color==='black'?'rouletteBlack':'rouletteGreen');
      if(win){
        const payout=casBoost(Math.round(bet*betType.payout), bet);
        tickets+=payout; taxCasino(payout-bet, 'Roulette'); renderTicketKiosk();
        el('rouletteResult').innerHTML='🎉 <span class="'+colorClass+'">'+landing+'</span> — Gewonnen! +'+payout.toLocaleString('de-DE')+' 🎫';
        casWinSfx();
      } else {
        el('rouletteResult').innerHTML='<span class="'+colorClass+'">'+landing+'</span> — Verloren: -'+bet.toLocaleString('de-DE')+' 🎫';
        sfxError();
      }
      pushCasinoHistory();
      renderRouletteBetTypes();
      rouletteSpinning=false;
    }, 2250);
  });

  // ------- Settings -------
  el('soundToggle').addEventListener('click', ()=>{
    soundOn=!soundOn; el('soundToggle').classList.toggle('on', soundOn); if(!soundOn) casSfxStop();
    if(soundOn) sfxTap();
  });

  // ------- Start / Retry -------
  function resetGame(){ econ={v:ECON_VER, fresh:Date.now()}; skins={}; try{ if(typeof DG!=='undefined'&&DG.reset) DG.reset(); }catch(e){ console.warn('v2 reset', e); }
    money=0; lives=3; ordersDone=0; upgrades={knife:0,patience:0,tip:0};
    cleanliness=100; employees={cleaner:false,cashier:false,grillmaster:false};
    holdings={};
    tradeSavedState=null;
    warehouse=[]; vinted=[]; activePromo=null; selectedAgent=AGENTS[0]; cart=[]; activeCategory='alle';
    selectedMachine=SLOT_MACHINES[0]; bj=null; casinoHistory=[];
    activeListings=[]; salesInbox=[]; activeVCategory='alle';
    transactions=[]; cashbackPoints=0; pendingSpend=null; pendingCancel=null; txAudit=[]; txAuLast=null;
    ownedBusinesses=[]; currentBusinessId=null; bizEventQueue=[];
    el('bizEventScreen').classList.add('hidden');
    tickets=0;
    darkwebUnlocked=false; dwOrders=[]; dwInventory=[]; dwListings=[]; dwInbox=[]; dwTestGranted=false; dwMarket=[]; dwDraft=null;
    taxItems=[]; taxLog=[]; jail=null; jailQuiz=null; jailStats={stays:0, escapes:0, paidTax:0, lastReason:''}; jailAsked=[]; auditDaysLeft=4; taxPopupQueue=[]; taxPopupOpen=null;
    el('jailScreen').classList.add('hidden'); el('taxPopup').classList.add('hidden');
    infAbort(); musAbort();
    infP=infDefault(); subscribers=0; infStats={totalStreams:0, totalVideos:0, totalViewersEver:0};
    adminGifts=[]; p2pLog=[]; saveFlagged=false; mpState={kw:'', kn:0, boost:{inf:0, mus:0}, duelLog:[]};
    musP=musDefault(); musFans=0; musGenre='dance'; musTrend='kpop'; musSongs=[]; musStats={songs:0, gigs:0, videos:0, earned:0};
    if(tipSim){ tipSim.done=true; tipSim=null; } tipActive=null; tipSel=null; tipFixtures=[]; tipHistory=[]; tipStats={bets:0, won:0, staked:0, paid:0};
    driveLeave(); drv=null; driveBest={score:0, carKey:null}; driveStats={runs:0, earned:0, coins:0, bestDist:0};
    if(fbM){ fbM.done=true; if(fbM.raf) cancelAnimationFrame(fbM.raf); fbM=null; } if(fbShot){ cancelAnimationFrame(fbShot.raf); fbShot=null; } fbTry=null; fb=fbDefault(); try{ if(trM){ trM.done=true; cancelAnimationFrame(trM.raf); } trM=null; tr=trDefault(); fbMode='player'; trView='intro'; }catch(e){}
    try{ re=reDefault(); reResetRuntime(); }catch(e){}
    try{ ag=agDefault(); }catch(e){}
    try{ gxState=gxFix(null); }catch(e){}
    try{ cod=codDefault(); }catch(e){}
    gameDay=0; gameHour=0; daysSinceLastCoupon=0; shippingCoupon=null; couponApplied=false;
    startDayTicker();
    carFeed=[]; savedCars=[]; carCart=[]; garage=[]; activeCarCategory='alle'; currentCarId=null;
    refreshCarFeed();
    el('garageIcon').classList.add('hidden');
    updateMobileBadges();
    refreshMarket(); pickTrend();
    initAssets();
    clearInterval(tradeInterval);
    tradeInterval = setInterval(tickPrices, 100);
    updateHud();
    renderHomeBusinessIcons();
    arriveCustomer();
  }
  // ------- Speichersystem: Accounts (max 5) via localStorage -------
  const ACC_LIST_KEY=SAVE_NS+'accounts';
  const ACC_ACTIVE_KEY=SAVE_NS+'active';
  const ACC_SAVE_PREFIX=SAVE_NS+'save_';