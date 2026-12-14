  // ===================================================================================
  // DG.fx (floaters, particles, confetti, shake, countTo) + DG.audio (synth SFX) + haptics.
  // Respects Settings → Reduce Motion and the quality tier. No assets, no network.
  // ===================================================================================
  (function (DG) {
    const fx = DG.fx = {};
    const reduce = () => !!(DG.S && DG.S.settings.reduceMotion) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    fx.quality = () => { const q = DG.S && DG.S.settings.quality; if (q && q !== 'auto') return q; return fx._autoQ || 'high'; };
    fx.reduce = reduce;
    function layer() { let l = document.getElementById('dgFx'); if (!l) { l = document.createElement('div'); l.id = 'dgFx'; document.getElementById('phone').appendChild(l); } return l; }
    function pos(target) {
      const ph = document.getElementById('phone').getBoundingClientRect();
      if (target && target.getBoundingClientRect) { const r = target.getBoundingClientRect(); return { x: r.left - ph.left + r.width / 2, y: r.top - ph.top + r.height / 2 }; }
      if (target && target.x != null) return target;
      return { x: ph.width / 2, y: ph.height / 2 };
    }
    fx.float = (target, text, cls) => {
      if (!DG.flag('fx')) return;
      const p = pos(target), d = document.createElement('div');
      d.className = 'dg-float ' + (cls || ''); d.textContent = text;
      d.style.left = p.x + 'px'; d.style.top = p.y + 'px';
      layer().appendChild(d); setTimeout(() => d.remove(), 1100);
    };
    fx.burst = (target, emoji, n) => {
      if (!DG.flag('fx') || reduce() || fx.quality() === 'low') return;
      const p = pos(target), L = layer(); n = n || 8;
      for (let i = 0; i < n; i++) {
        const d = document.createElement('div'); d.className = 'dg-part'; d.textContent = emoji || '✨';
        const a = Math.random() * Math.PI * 2, r = 30 + Math.random() * 50;
        d.style.left = p.x + 'px'; d.style.top = p.y + 'px';
        d.style.setProperty('--dx', Math.cos(a) * r + 'px'); d.style.setProperty('--dy', Math.sin(a) * r - 20 + 'px');
        L.appendChild(d); setTimeout(() => d.remove(), 900);
      }
    };
    fx.confetti = (n) => {
      if (!DG.flag('fx') || reduce()) return;
      const L = layer(), W = L.clientWidth || 360; n = n || (fx.quality() === 'low' ? 20 : 60);
      const cols = ['#FFD24C', '#E85D3D', '#6B8E4E', '#5CA8FF', '#FF7AC6', '#FBF1E1'];
      for (let i = 0; i < n; i++) {
        const d = document.createElement('i'); d.className = 'dg-conf';
        d.style.left = Math.random() * W + 'px'; d.style.background = cols[i % cols.length];
        d.style.animationDelay = (Math.random() * 0.4) + 's'; d.style.setProperty('--rx', (Math.random() * 720 - 360) + 'deg');
        L.appendChild(d); setTimeout(() => d.remove(), 2600);
      }
    };
    fx.shake = (el) => { if (!el || reduce()) return; el.classList.remove('dg-shake'); void el.offsetWidth; el.classList.add('dg-shake'); };
    fx.pop = (el) => { if (!el || reduce()) return; el.classList.remove('dg-pop'); void el.offsetWidth; el.classList.add('dg-pop'); };
    fx.countTo = (el, from, to, ms, fmt) => {
      if (!el) return; fmt = fmt || DG.fmt;
      if (reduce()) { el.textContent = fmt(to); return; }
      const t0 = performance.now(); ms = ms || 700;
      const step = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    // Haptics
    DG.haptic = (ms) => { try { if (DG.S && DG.S.settings.haptics && navigator.vibrate) navigator.vibrate(ms || 12); } catch (e) { } };

    // Perf monitor → auto quality tier
    (function perf() {
      let frames = 0, t0 = performance.now(), slow = 0;
      function loop(t) { frames++; if (t - t0 > 2000) { const fps = frames * 1000 / (t - t0); frames = 0; t0 = t; if (fps < 40) slow++; else slow = Math.max(0, slow - 1); fx._autoQ = slow >= 3 ? 'low' : slow >= 1 ? 'mid' : 'high'; fx.fps = Math.round(fps); } requestAnimationFrame(loop); }
      requestAnimationFrame(loop);
    })();

    // ---------------- Audio: synthesized SFX on a small bus ----------------
    const au = DG.audio = {};
    let ctx = null, bus = null;
    function ac() {
      if (!DG.flag('audio2')) return null;
      try { if (typeof soundOn !== 'undefined' && !soundOn) return null; } catch (e) { }
      if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); bus = ctx.createGain(); bus.connect(ctx.destination); } catch (e) { return null; } }
      if (ctx.state === 'suspended') ctx.resume().catch(() => { });
      bus.gain.value = DG.S ? (DG.S.settings.sfx == null ? 0.8 : DG.S.settings.sfx) * 0.5 : 0.4;
      return ctx;
    }
    function tone(f, d, type, vol, slide, delay) {
      const c = ac(); if (!c) return;
      const t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.3, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + 0.02);
    }
    function noise(d, vol, hp) {
      const c = ac(); if (!c) return;
      const n = c.createBufferSource(), b = c.createBuffer(1, Math.max(1, c.sampleRate * d | 0), c.sampleRate), a = b.getChannelData(0);
      for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length);
      n.buffer = b; const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 1200; const g = c.createGain(); g.gain.value = vol || 0.15;
      n.connect(f); f.connect(g); g.connect(bus); n.start();
    }
    const S = {
      tap: () => tone(660, 0.05, 'triangle', 0.15),
      coin: () => { tone(988, 0.07, 'square', 0.08); tone(1319, 0.12, 'square', 0.07, null, 0.06); },
      cash: () => { tone(1568, 0.06, 'triangle', 0.12); tone(2093, 0.1, 'triangle', 0.1, null, 0.05); noise(0.05, 0.05, 4000); },
      perfect: () => { tone(784, 0.08, 'triangle', 0.15); tone(1175, 0.16, 'triangle', 0.13, null, 0.07); },
      combo: (n) => tone(500 + Math.min(12, n || 1) * 60, 0.09, 'triangle', 0.13),
      chop: () => noise(0.06, 0.2, 2500),
      sizzle: () => noise(0.35, 0.06, 3000),
      pour: () => tone(300, 0.3, 'sine', 0.08, 2.2),
      error: () => tone(180, 0.18, 'sawtooth', 0.1, 0.7),
      upgrade: () => { tone(523, 0.08, 'triangle', 0.13); tone(784, 0.08, 'triangle', 0.13, null, 0.07); tone(1047, 0.16, 'triangle', 0.13, null, 0.14); },
      milestone: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, 'triangle', 0.14, null, i * 0.08)),
      levelup: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'square', 0.07, null, i * 0.07)),
      fanfare: () => [523, 523, 523, 698, 880, 1047].forEach((f, i) => tone(f, i === 5 ? 0.5 : 0.12, 'square', 0.08, null, [0, 0.12, 0.24, 0.4, 0.55, 0.7][i])),
      bell: () => { tone(1760, 0.5, 'sine', 0.12); tone(2637, 0.4, 'sine', 0.05); },
      whoosh: () => noise(0.25, 0.08, 600),
      lose: () => [440, 392, 330].forEach((f, i) => tone(f, 0.2, 'triangle', 0.1, null, i * 0.15)),
      heart: () => { tone(660, 0.1, 'sine', 0.12); tone(880, 0.18, 'sine', 0.12, null, 0.1); },
    };
    au.play = (k, a) => { try { if (S[k]) S[k](a); } catch (e) { } };
  })(DG);
