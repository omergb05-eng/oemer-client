  // ================= SOUND =================
  let soundOn = true;
  let audioCtx = null;
  function ctx(){ if(!audioCtx) audioCtx = new (window.AudioContext||window.webkitAudioContext)(); return audioCtx; }
  function beep(freq,dur,type,vol){
    if(!soundOn) return;
    try{
      const c=ctx(); const o=c.createOscillator(); const g=c.createGain();
      o.type=type||'sine'; o.frequency.value=freq; g.gain.value=vol||0.15;
      o.connect(g); g.connect(c.destination);
      o.start(); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime+(dur||0.1));
      o.stop(c.currentTime+(dur||0.1)+0.02);
    }catch(e){}
  }
  const sfxTap=()=>beep(620,0.06,'square',0.08);
  const sfxError=()=>beep(140,0.22,'sawtooth',0.12);
  const sfxSell=()=>{ beep(880,0.1,'sine',0.15); setTimeout(()=>beep(1180,0.14,'sine',0.15),90); };
  const sfxCoin=()=>beep(1300,0.08,'triangle',0.12);
  const sfxWin=()=>{ beep(500,0.1); setTimeout(()=>beep(700,0.1),100); setTimeout(()=>beep(950,0.16),200); };
  const sfxLose=()=>beep(180,0.3,'sawtooth',0.14);
  const sfxOpen=()=>beep(750,0.07,'triangle',0.08);
