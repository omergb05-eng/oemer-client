  // ================= Block-Bau (wie Minecraft) =================
  const RE_MCW=20, RE_MCH=14;
  const RE_BLK={
    g:{n:'Gras',c:50}, d:{n:'Erde',c:30}, s:{n:'Stein',c:80}, c:{n:'Bruchstein',c:60}, b:{n:'Ziegel',c:150}, p:{n:'Holz',c:100}, l:{n:'Stamm',c:100}, w:{n:'Glas',c:250},
    q:{n:'Quarz',c:400}, m:{n:'Weiß',c:200}, k:{n:'Schwarz',c:200}, r:{n:'Rot',c:200}, u:{n:'Blau',c:200}, h:{n:'Terrakotta',c:150}, v:{n:'Sandstein',c:120}, f:{n:'Laub',c:40},
    a:{n:'Wasser',c:100}, o:{n:'Tür',c:500}, t:{n:'Laterne',c:300}, n:{n:'Neon',c:800}, y:{n:'Gold',c:50000}, e:{n:'Smaragd',c:120000}, i:{n:'Diamant',c:250000}
  };
  const RE_BLK_ORDER='gdscbplwqmkruhvfaotnyei'.split('');
  const RE_TEX={};
  function reBlkTex(code){
    if(RE_TEX[code]) return RE_TEX[code];
    const c=document.createElement('canvas'); c.width=c.height=8; const x=c.getContext('2d'), r=reRng(trHash('blk'+code));
    const px=(i,j,col)=>{ x.fillStyle=col; x.fillRect(i,j,1,1); };
    const shade=(hex,f)=>{ const n=parseInt(hex.slice(1),16); let R=(n>>16)&255, G=(n>>8)&255, B=n&255; R=Math.max(0,Math.min(255,R*f)); G=Math.max(0,Math.min(255,G*f)); B=Math.max(0,Math.min(255,B*f)); return 'rgb('+(R|0)+','+(G|0)+','+(B|0)+')'; };
    const noise=(base,amp)=>{ for(let j=0;j<8;j++) for(let i=0;i<8;i++) px(i,j,shade(base,1-amp/2+r()*amp)); };
    switch(code){
      case 'g': noise('#8b5a2b',.3); for(let i=0;i<8;i++){ const h=2+(r()<.5?1:0); for(let j=0;j<h;j++) px(i,j,shade('#6cbf43',.85+r()*.3)); } break;
      case 'd': noise('#8b5a2b',.35); break;
      case 's': noise('#8a8a8a',.25); break;
      case 'c': noise('#7c7c7c',.3); [[0,2],[3,0],[5,3],[1,5],[4,6],[7,6]].forEach(([i,j])=>{ px(i,j,'#4f4f4f'); px((i+1)%8,j,'#555'); }); break;
      case 'b': noise('#a1452f',.2); x.fillStyle='#d6cbb8'; x.fillRect(0,3,8,1); x.fillRect(0,7,8,1); x.fillRect(3,0,1,3); x.fillRect(7,4,1,3); break;
      case 'p': noise('#b88a4e',.18); x.fillStyle='#8a6232'; x.fillRect(0,3,8,1); x.fillRect(0,7,8,1); px(2,1,'#8a6232'); px(6,5,'#8a6232'); break;
      case 'l': for(let i=0;i<8;i++) for(let j=0;j<8;j++) px(i,j,shade(i%3===0?'#5a3d1e':'#6e4b26',.9+r()*.2)); break;
      case 'w': x.fillStyle='rgba(190,235,255,.55)'; x.fillRect(0,0,8,8); x.fillStyle='#e8f8ff'; x.fillRect(0,0,8,1); x.fillRect(0,7,8,1); x.fillRect(0,0,1,8); x.fillRect(7,0,1,8); px(2,2,'#fff'); px(3,3,'#fff'); px(2,3,'#fff'); break;
      case 'q': noise('#efece6',.06); x.fillStyle='#d9d4ca'; x.fillRect(0,7,8,1); x.fillRect(7,0,1,8); break;
      case 'm': noise('#f2f2f0',.05); break;
      case 'k': noise('#1f2329',.15); break;
      case 'r': noise('#b8312f',.1); break;
      case 'u': noise('#2f5fd0',.1); break;
      case 'h': noise('#c96a3b',.15); break;
      case 'v': noise('#e3cf94',.12); x.fillStyle='#cdb67a'; x.fillRect(0,2,8,1); x.fillRect(0,6,8,1); break;
      case 'f': for(let i=0;i<8;i++) for(let j=0;j<8;j++){ if(r()<.12) continue; px(i,j,shade('#3f8f3a',.75+r()*.45)); } break;
      case 'a': for(let i=0;i<8;i++) for(let j=0;j<8;j++) px(i,j,'rgba(40,120,220,'+(.75+r()*.15)+')'); px(1,2,'#9fd4ff'); px(2,2,'#9fd4ff'); px(5,5,'#9fd4ff'); px(6,5,'#9fd4ff'); break;
      case 'o': noise('#9a6a36',.15); x.fillStyle='#6b4520'; x.fillRect(0,0,8,1); x.fillRect(0,0,1,8); x.fillRect(7,0,1,8); x.fillStyle='rgba(190,235,255,.8)'; x.fillRect(2,1,4,2); px(6,5,'#ffd60a'); break;
      case 't': x.fillStyle='#2b2b2b'; x.fillRect(1,0,6,8); x.fillStyle='#ffcf4a'; x.fillRect(2,2,4,4); x.fillStyle='#fff3b0'; x.fillRect(3,3,2,2); break;
      case 'n': x.fillStyle='#2a0a24'; x.fillRect(0,0,8,8); x.fillStyle='#ff4fd8'; x.fillRect(0,0,8,2); x.fillRect(0,6,8,2); x.fillStyle='#ffb3f0'; x.fillRect(1,1,6,1); x.fillRect(1,6,6,1); break;
      case 'y': noise('#f2c230',.18); px(1,1,'#fff6c2'); px(2,1,'#fff6c2'); px(1,2,'#fff6c2'); px(5,5,'#b88a12'); px(6,6,'#b88a12'); break;
      case 'e': noise('#21b35a',.2); px(2,2,'#b6ffd0'); px(5,4,'#b6ffd0'); px(3,6,'#0c6b33'); break;
      case 'i': noise('#55e3e0',.2); px(2,1,'#ffffff'); px(1,2,'#ffffff'); px(5,5,'#ffffff'); px(6,3,'#1d8f9e'); px(3,6,'#1d8f9e'); break;
      default: noise('#999',.2);
    }
    return RE_TEX[code]=c;
  }
  const RE_TEXURL={};
  const reBlkUrl = code=>RE_TEXURL[code]||(RE_TEXURL[code]=reBlkTex(code).toDataURL());
  function reMcDraw(g, mc, B, opt){
    opt=opt||{}; const W=RE_MCW*B, H=RE_MCH*B;
    const sk=g.createLinearGradient(0,0,0,H); sk.addColorStop(0,opt.night?'#0d1238':'#79c6ff'); sk.addColorStop(1,opt.night?'#3b2a6b':'#cfeeff'); g.fillStyle=sk; g.fillRect(0,0,W,H);
    g.fillStyle=opt.night?'#fff6d6':'#fff2a8'; g.fillRect(W*0.8,B*1,B*1.5,B*1.5);
    g.fillStyle='rgba(255,255,255,.85)'; [[2,2,3],[9,1,4],[14,3,2]].forEach(([cx,cy,w])=>{ g.fillRect(cx*B,cy*B,w*B,B*0.7); g.fillRect((cx+.5)*B,(cy-.5)*B,(w-1)*B,B*0.6); });
    g.imageSmoothingEnabled=false;
    for(let y=0;y<RE_MCH;y++) for(let x=0;x<RE_MCW;x++){ const c=mc[y*RE_MCW+x]; if(!c||c==='.') continue; g.drawImage(reBlkTex(c), x*B, y*B, B, B);
      if(c==='t'||c==='n'){ g.save(); g.globalCompositeOperation='lighter'; g.fillStyle=c==='t'?'rgba(255,200,80,.18)':'rgba(255,80,220,.2)'; g.beginPath(); g.arc((x+.5)*B,(y+.5)*B,B*1.4,0,Math.PI*2); g.fill(); g.restore(); } }
  }
  const RE_MCIMG=new Map();
  function reMcImg(mc){
    if(RE_MCIMG.has(mc)) return RE_MCIMG.get(mc);
    const c=document.createElement('canvas'); c.width=RE_MCW*16; c.height=RE_MCH*16; reMcDraw(c.getContext('2d'), mc, 16);
    const u=c.toDataURL('image/png'); if(RE_MCIMG.size>60) RE_MCIMG.clear(); RE_MCIMG.set(mc,u); return u;
  }
  function reMcTemplate(o){
    const W=RE_MCW, H=RE_MCH, a=Array(W*H).fill('.'), set=(x,y,c)=>{ if(x>=0&&x<W&&y>=0&&y<H) a[y*W+x]=c; }, get=(x,y)=>a[y*W+x];
    for(let x=0;x<W;x++){ set(x,12,'g'); set(x,13,'d'); }
    const fl=Math.max(1,Math.min(o.tower?4:3,o.fl||1)), w=Math.max(5,Math.min(o.tower?10:18,o.w||10)), x0=Math.floor((W-w)/2)-(o.pool&&w<15?2:0), top=12-fl*3, wall=o.wall||'q', acc=o.acc||'k';
    for(let y=top;y<12;y++) for(let x=x0;x<x0+w;x++){ const rowInFloor=(11-y)%3, edge=(x===x0||x===x0+w-1);
      if(edge) set(x,y,acc); else if(rowInFloor===1 && ((x-x0)%3!==0 || o.win==='pano')) set(x,y,'w'); else if(rowInFloor===2 && y!==top) set(x,y,acc==='n'?wall:acc); else set(x,y,wall); }
    const dx=x0+Math.floor(w/2); set(dx,11,'o'); set(dx,10,'o'); if(o.gold){ set(dx-1,9,'y'); set(dx,9,'y'); set(dx+1,9,'y'); }
    if(o.roof==='gable'){ for(let i=0;i<Math.ceil(w/2)+1;i++){ const y=top-1-i; if(y<0) break; for(let x=x0-1+i;x<=x0+w-i;x++) set(x,y,i===0?acc:(o.gold&&i===Math.ceil(w/2)?'y':'p')); } }
    else if(o.roof==='shed'){ for(let x=x0-1;x<=x0+w;x++){ const yy=top-1-Math.floor((x-x0+1)/4); set(x,yy,acc); } }
    else if(o.roof==='terrace'){ for(let x=x0-1;x<=x0+w;x++) set(x,top-1,acc); for(let x=x0;x<x0+w;x+=2) set(x,top-2,'w'); set(x0+1,top-2,'f'); set(x0+w-2,top-2,'f'); }
    else { for(let x=x0-1;x<=x0+w;x++) set(x,top-1,acc); }
    if(o.neon){ for(let x=x0;x<x0+w;x+=2) if(get(x,top)!=='o') set(x,top,o.neon); }
    if(o.pool){ const px0=x0+w+1; for(let x=px0;x<Math.min(W,px0+4);x++) set(x,12,'a'); }
    const tx=x0-3; if(tx>=1){ set(tx,11,'l'); set(tx,10,'l'); for(let x=tx-1;x<=tx+1;x++){ set(x,9,'f'); set(x,8,'f'); } set(tx,7,'f'); }
    if(o.tower && top>1){ set(x0+1,top-2,'t'); set(x0+w-2,top-2,'t'); }
    return a.map(c=>String(c).charAt(0)||'.').join('');
  }
  const RE_MATMAP={'#f4efe6':'q','#ffd9a8':'v','#ffb4a2':'h','#b8e0d2':'m','#a8c8ff':'u','#d6c1ff':'m','#3a3f4b':'k','#1f2937':'k','#c0392b':'b','#2f6f4e':'p','#ffd36b':'y'};
  function reMcForProp(p){
    const dz=(re.builds[p.id]&&re.builds[p.id].design) || (re.owned[p.id]&&re.owned[p.id].design) || reDefDesign(p), K=RE_KINDS[p.k]||RE_KINDS.house, st=dz.st||K.st;
    const wall=st==='wood'||st==='chalet'?'p':(RE_MATMAP[dz.color]||'q');
    return reMcTemplate({w:st==='tower'?8:st==='villa'?15:st==='wood'?7:st==='bung'?12:10, fl:st==='tower'?4:Math.min(3,dz.floors||1), wall, acc:wall==='k'?'q':st==='wood'?'l':'k', roof:dz.roof==='gable'||st==='chalet'||st==='wood'?'gable':dz.roof==='terrace'?'terrace':dz.roof==='shed'?'shed':'flat', win:dz.win==='panorama'?'pano':'w', pool:!!dz.pool, tower:st==='tower', gold:!!dz.op});
  }
  const reFamMc = f=>f._mc||(f._mc=reMcTemplate(Object.assign({}, f.mc, {win:f.mc.win==='w'?'pano':f.mc.win})));
  function reBlocksOpen(p){
    const o=re.owned[p.id]; if(!o){ return; }
    const orig=o.mc||reMcForProp(p), S={cur:orig.split(''), tool:'set', blk:'b', mirror:false, undo:[], drag:false};
    const f=reFullOpen('blocks', reTopBar('⛏️ Bauen', musEsc(p.n))+'<div class="rbStage" id="rbStage"><canvas id="rbCv"></canvas></div>'+
      '<div class="rbTools"><button data-rbt="set" class="on">✏️ Setzen</button><button data-rbt="del">⛏️ Abbauen</button><button id="rbMirror">🪞 Spiegeln</button><button id="rbUndo">↶</button><button id="rbTpl">🏠 Vorlage</button><button id="rbClr">🗑️</button></div>'+
      '<div class="rbPal" id="rbPal">'+RE_BLK_ORDER.map(k=>'<button data-blk="'+k+'" class="'+(k===S.blk?'on':'')+'"><img src="'+reBlkUrl(k)+'" alt=""><small>'+(RE_BLK[k].c>=10000?fmtMoney(RE_BLK[k].c):RE_BLK[k].c+'€')+'</small></button>').join('')+'</div>'+
      '<div class="rbFoot"><div><small>Material</small><b id="rbCost">0 €</b><em id="rbName">'+RE_BLK[S.blk].n+'</em></div><button class="reBtn gold" id="rbSave">💾 Speichern</button></div>');
    const cv=el('rbCv'); let B=16, g=null;
    const size=()=>{ const st=el('rbStage'), w=st.clientWidth-8, h=st.clientHeight-8; B=Math.max(8, Math.floor(Math.min(w/RE_MCW, h/RE_MCH))); g=reFitCanvas(cv, B*RE_MCW, B*RE_MCH); draw(); };
    const cost=()=>{ let c=0; for(let i=0;i<S.cur.length;i++){ const k=S.cur[i]; if(k!=='.' && k!==orig[i]) c+=RE_BLK[k]?RE_BLK[k].c:0; } return c; };
    const draw=()=>{ if(!g) return; reMcDraw(g, S.cur.join(''), B); g.strokeStyle='rgba(255,255,255,.12)'; g.lineWidth=1; for(let x=0;x<=RE_MCW;x++){ g.beginPath(); g.moveTo(x*B+.5,0); g.lineTo(x*B+.5,RE_MCH*B); g.stroke(); } for(let y=0;y<=RE_MCH;y++){ g.beginPath(); g.moveTo(0,y*B+.5); g.lineTo(RE_MCW*B,y*B+.5); g.stroke(); }
      if(S.mirror){ g.strokeStyle='rgba(255,214,10,.7)'; g.setLineDash([4,4]); g.beginPath(); g.moveTo(RE_MCW*B/2,0); g.lineTo(RE_MCW*B/2,RE_MCH*B); g.stroke(); g.setLineDash([]); }
      el('rbCost').textContent=fmtMoney(cost())+' €'; };
    const apply=(ev)=>{ const r=cv.getBoundingClientRect(), x=Math.floor((ev.clientX-r.left)/B), y=Math.floor((ev.clientY-r.top)/B); if(x<0||y<0||x>=RE_MCW||y>=RE_MCH) return;
      const v=S.tool==='del'?'.':S.blk; const put=(xx)=>{ S.cur[y*RE_MCW+xx]=v; }; put(x); if(S.mirror) put(RE_MCW-1-x); draw(); };
    cv.addEventListener('pointerdown', e=>{ e.preventDefault(); cv.setPointerCapture(e.pointerId); S.undo.push(S.cur.slice()); if(S.undo.length>40) S.undo.shift(); S.drag=true; apply(e); });
    cv.addEventListener('pointermove', e=>{ if(S.drag) apply(e); });
    const end=()=>{ S.drag=false; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    f.querySelectorAll('[data-rbt]').forEach(b=>b.onclick=()=>{ S.tool=b.dataset.rbt; f.querySelectorAll('[data-rbt]').forEach(x=>x.classList.toggle('on', x===b)); });
    f.querySelectorAll('[data-blk]').forEach(b=>b.onclick=()=>{ S.blk=b.dataset.blk; S.tool='set'; f.querySelectorAll('[data-blk]').forEach(x=>x.classList.toggle('on', x===b)); f.querySelectorAll('[data-rbt]').forEach(x=>x.classList.toggle('on', x.dataset.rbt==='set')); el('rbName').textContent=RE_BLK[S.blk].n+' · '+fmtMoney(RE_BLK[S.blk].c)+' €'; sfxTap(); });
    el('rbMirror').onclick=()=>{ S.mirror=!S.mirror; el('rbMirror').classList.toggle('on', S.mirror); draw(); };
    el('rbUndo').onclick=()=>{ if(S.undo.length){ S.cur=S.undo.pop(); draw(); } };
    el('rbTpl').onclick=()=>{ S.undo.push(S.cur.slice()); S.cur=reMcForProp(p).split(''); draw(); };
    el('rbClr').onclick=()=>{ S.undo.push(S.cur.slice()); S.cur=S.cur.map((c,i)=>i>=12*RE_MCW?c:'.'); draw(); };
    el('rfBack').onclick=()=>{ if(S.cur.join('')===orig){ reFullClose(); return; } clAsk('Nicht gespeichert', 'Deine Änderungen am Haus gehen verloren.', [{label:'Verwerfen', fn:reFullClose},{label:'Weiterbauen', cls:'ghost'}]); };
    el('rbSave').onclick=()=>{ const c=cost(), mc=S.cur.join(''); if(money<c){ showToast('❌ Du brauchst '+fmtMoney(c)+' € für das Material'); sfxError(); return; }
      if(c>0){ money=Math.round((money-c)*100)/100; updateHud(); logTx(-c, 'Baumaterial: '+p.n); }
      o.mc=mc; reLog('⛏️ '+p.n+' umgebaut'); saveCurrentAccount(); reSyncSoon(); sfxWin(); showToast('🏠 Gespeichert! Alle sehen jetzt dein Haus'); reFullClose(); };
    requestAnimationFrame(size); RE.fullStop=null;
  }