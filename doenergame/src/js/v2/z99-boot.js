  // ===================================================================================
  // BOOT — run all registered v2 modules (each isolated in try/catch) and add the
  // v2 overlay hosts. The legacy bootstrap runs right after this block.
  // ===================================================================================
  (function () {
    try {
      const ph = document.getElementById('phone');
      if (ph && !document.getElementById('dgToasts')) { const t = document.createElement('div'); t.id = 'dgToasts'; ph.appendChild(t); }
      DG.bootMods();
      document.body.classList.add('dg-v2');
    } catch (e) { console.error('[DG] boot failed', e); }
  })();
