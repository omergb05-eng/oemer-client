  // ================= APP NAVIGATION =================
  let currentApp='home';
  const appEl = id=>document.getElementById('screen-'+id);
  const KEEP_APPS=new Set(['home','settings','doener','paypal','knast','darkweb','vinted','import','weg','business','trading','asset-chart','mobile','garage','car-detail','drive','admin']);
  function openApp(id){
    if(typeof DG!=='undefined'&&DG.redirect){ try{ id=DG.redirect(id)||id; }catch(e){} }
    if(!KEEP_APPS.has(id) && !(typeof DG!=='undefined'&&DG.isApp&&DG.isApp(id))) return;
    if(!isAppUnlocked(id)) return;
    if(appOff(id)){ if(!appOffBypass()){ showToast('⛔ '+appOffName(id)+' ist gerade vom Admin deaktiviert'); sfxError(); return; } showToast('👑 '+appOffName(id)+' ist für Spieler deaktiviert'); }
    if(id!=='casino') casSfxStop();
    if(currentApp==='chat' && id!=='chat') chatLeave();
    if(currentApp==='agent' && id!=='agent') agLeave();
    if(currentApp==='cod' && id!=='cod') try{ cdLeave(); }catch(e){}
    if(currentApp==='avatar' && id!=='avatar'){ try{ avLeave(); }catch(e){} try{ skLeave(); }catch(e){} }
    if(currentApp==='immobilien' && id!=='immobilien') try{ rm3Close(); }catch(e){}
    if(currentApp==='drive' && id!=='drive') driveLeave();
    if(currentApp==='fussball' && id!=='fussball') fbLeave();
    if(jail && id!=='home') return;
    el('careerFolder').classList.add('hidden');
    if(id==='karriere'){ if(currentApp!=='home') openApp('home'); el('careerFolder').classList.remove('hidden'); sfxOpen(); return; }
    if(id!=='doener' && currentApp==='doener'){ pauseGameTimer(); }
    if(typeof DG!=='undefined'&&DG.onLeave){ try{ DG.onLeave(currentApp, id); }catch(e){ console.warn('v2 leave', e); } }
    if(typeof DG!=='undefined'&&DG.prep){ try{ DG.prep(id); }catch(e){ console.warn('v2 prep', e); } }
    if(!appEl(id)) return;
    document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
    appEl(id).classList.add('active');
    currentApp=id;
    sfxOpen();
    if(id==='doener') resumeGameTimer();
    if(id==='paypal'){ showPaypalTab('overview'); }
    if(id==='influencer') showInfTab('home');
    if(id==='musiker') musShowTab('home');
    if(id==='tipico') tipOpen();
    if(id==='fussball') fbOpen();
    if(id==='darkweb') dwOpen();
    if(id==='immobilien') reOpen();
    if(id==='shards') ssOpen();
    if(id==='news') nwOpen();
    if(id==='agent') agOpen();
    if(id==='cod') cdOpen();
    if(id==='avatar') avOpen();
    if(id==='knast') knShowTab(knTab||'amt');
    if(id==='vinted'){ renderVCategoryPills(); showVintedTab('feed'); }
    if(id==='trading') renderTrading();
    if(id==='import'){ renderCategoryPills(); renderMarket(); showImportTab('shop'); }
    if(id==='casino'){ renderTicketKiosk(); renderMachineRow(); renderPaytable(); renderBetRow(); renderCasinoChart(); }
    if(id==='weg') renderWeg();
    if(id==='business') renderBusinessDetail();
    if(id==='mobile'){ renderCarCategoryPills(); showMobileTab('feed'); omOpenApp(); }
    if(id==='garage') renderGarage();
    if(id==='drive') requestAnimationFrame(drvRenderStart);
    if(id==='car-detail') renderCarDetail();
    if(id==='settings'){ renderSettingsAccounts(); onStatus(); clRenderSettings(); }
    if(id==='admin'){ adminOpen(); try{ evTick(); }catch(e){} }
    if(id==='rangliste'){ CL.rankAt=0; rkRender(); }
    if(id==='chat') chatOpen();
    if(typeof DG!=='undefined'&&DG.onOpen){ try{ DG.onOpen(id); }catch(e){ console.warn('v2 open', e); } }
  }
  document.querySelectorAll('[data-app]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const id=btn.dataset.app;
      if(!isAppUnlocked(id)){ showToast((typeof DG!=='undefined'&&DG.lockMsg&&DG.lockMsg(id))||('🔒 Ab Rebirth '+APP_UNLOCKS[id]+' (PayPal → Rebirth)')); sfxError(); return; }
      openApp(id);
    });
  });
  document.querySelectorAll('[data-home]').forEach(btn=>{
    btn.addEventListener('click', ()=>openApp('home'));
  });
  document.querySelectorAll('[data-app-back]').forEach(btn=>{
    btn.addEventListener('click', ()=>openApp(btn.dataset.appBack));
  });
  el_clock();
  function el_clock(){
    // Zeigt die In-Game-Zeit (1 Spielstunde = 30 echte Sekunden)
    function upd(){
      let mins=Math.floor((Date.now()-lastHourAt)/GAME_HOUR_MS*60); mins=Math.max(0,Math.min(59,mins));
      const night=(gameHour<6||gameHour>=18), h12=(gameHour%12)||12;
      document.getElementById('clock').innerHTML='<span class="cDay">Tag '+(gameDay+1)+'</span>'+(night?'🌙':'☀️')+' '+h12+':'+String(mins).padStart(2,'0')+'<span class="cAmPm">'+(gameHour<12?'AM':'PM')+'</span>';
      document.body.classList.toggle('isNight', night);
    }
    setTimeout(upd,0); setInterval(upd,500);
  }
