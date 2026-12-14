  // ================= Vollbild-Ebene (Haus, Bauen, Angeln, Golf) =================
  const reDayKey = ()=>{ const d=new Date(gNow()); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); };
  function reFullOpen(cls, html){ const f=el('reFull'); f.className='reFull '+cls; f.innerHTML=html; RE.full=cls; return f; }
  function reFullClose(){ const f=el('reFull'); if(!f) return; if(RE.fullStop){ try{ RE.fullStop(); }catch(e){} RE.fullStop=null; } f.className='reFull hidden'; f.innerHTML=''; RE.full=null; reSheet(); reDrawMarkers(); reRenderChrome(); }
  const reTopBar = (title, sub)=>'<div class="rfTop"><button class="rfBack" id="rfBack">‹</button><div class="rfTitle"><b>'+title+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div><div class="reMoney" id="rfMoney">'+fmtMoney(money)+' €</div></div>';
  const reFitCanvas = (cv, w, h)=>{ const dpr=Math.min(2.5, window.devicePixelRatio||1); cv.width=Math.round(w*dpr); cv.height=Math.round(h*dpr); cv.style.width=w+'px'; cv.style.height=h+'px'; const g=cv.getContext('2d'); g.setTransform(dpr,0,0,dpr,0,0); return g; };
  const reEmojiFont = px=>Math.round(px)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
