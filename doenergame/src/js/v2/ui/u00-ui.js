  // ===================================================================================
  // DG.ui — small component kit (screens, sheets, modals, tabs, bars, buttons, toasts).
  // String templates + delegated events; every v2 screen is created at runtime.
  // ===================================================================================
  (function (DG) {
    const ui = DG.ui = {};
    const $ = (sel, root) => (root || document).querySelector(sel);
    const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
    DG.$ = $; DG.$$ = $$;

    ui.el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
    ui.screen = (id, opt) => {
      let s = document.getElementById('screen-' + id);
      if (s) return s;
      s = document.createElement('div');
      s.className = 'screen dg-screen ' + (opt.cls || '');
      s.id = 'screen-' + id;
      s.innerHTML = '<div class="dg-head"><button class="dg-back" data-dg-home aria-label="Home">‹</button><div class="dg-title"><span class="dg-ticon">' + (opt.icon || '') + '</span><b></b></div><div class="dg-hx"></div></div><div class="dg-body"></div>';
      s.querySelector('.dg-title b').textContent = typeof opt.title === 'function' ? opt.title() : (opt.title || id);
      s.querySelector('.dg-back').addEventListener('click', () => { sfxTap(); DG.go(opt.back || 'home'); });
      document.getElementById('screens').appendChild(s);
      return s;
    };
    ui.setTitle = (id, txt) => { const b = document.querySelector('#screen-' + id + ' .dg-title b'); if (b) b.textContent = txt; };

    // Bottom sheet (inside the phone frame)
    let sheetStack = [];
    ui.sheet = (opt) => {
      const ov = document.createElement('div');
      ov.className = 'dg-ov';
      ov.innerHTML = '<div class="dg-sheet' + (opt.tall ? ' tall' : '') + '" role="dialog" aria-modal="true"><div class="dg-grab"></div><div class="dg-sh-head"><b></b><button class="dg-x" aria-label="Close">✕</button></div><div class="dg-sh-tabs"></div><div class="dg-sh-body"></div></div>';
      ov.querySelector('.dg-sh-head b').textContent = opt.title || '';
      document.getElementById('phone').appendChild(ov);
      const api = { ov, body: ov.querySelector('.dg-sh-body'), tabs: ov.querySelector('.dg-sh-tabs'), close, render, opt };
      function close() { ov.classList.add('out'); setTimeout(() => ov.remove(), 180); sheetStack = sheetStack.filter(x => x !== api); if (opt.onClose) opt.onClose(); }
      function render() { try { opt.render(api); } catch (e) { console.warn('[DG] sheet', e); api.body.innerHTML = '<p class="dg-muted">⚠️ ' + DG.esc(e.message) + '</p>'; } }
      ov.addEventListener('click', e => { if (e.target === ov) close(); });
      ov.querySelector('.dg-x').addEventListener('click', () => { sfxTap(); close(); });
      if (opt.acts) ui.bind(api.body, opt.acts);
      sheetStack.push(api); render();
      requestAnimationFrame(() => ov.classList.add('in'));
      return api;
    };
    ui.closeSheets = () => sheetStack.slice().forEach(s => s.close());
    ui.refreshSheets = () => sheetStack.forEach(s => { if (s.opt.live !== false) s.render(); });

    // Modal (centered card)
    ui.modal = (opt) => {
      const ov = document.createElement('div');
      ov.className = 'dg-ov dg-mov';
      ov.innerHTML = '<div class="dg-modal ' + (opt.cls || '') + '" role="dialog" aria-modal="true">' + (opt.icon ? '<div class="dg-micon">' + opt.icon + '</div>' : '') + '<h3></h3><div class="dg-mbody"></div><div class="dg-mact"></div></div>';
      ov.querySelector('h3').textContent = opt.title || '';
      ov.querySelector('.dg-mbody').innerHTML = opt.html || '';
      const act = ov.querySelector('.dg-mact');
      const close = () => { ov.classList.add('out'); setTimeout(() => ov.remove(), 180); };
      (opt.actions || [{ t: 'OK', primary: true }]).forEach(a => {
        const b = document.createElement('button');
        b.className = 'dg-btn ' + (a.primary ? 'pri' : 'sec'); b.textContent = a.t;
        b.addEventListener('click', () => { sfxTap(); if (a.fn && a.fn() === false) return; close(); });
        act.appendChild(b);
      });
      if (opt.dismiss !== false) ov.addEventListener('click', e => { if (e.target === ov) close(); });
      document.getElementById('phone').appendChild(ov);
      requestAnimationFrame(() => ov.classList.add('in'));
      return { ov, close };
    };
    ui.confirm = (title, html, yes, fn) => ui.modal({ title, html, actions: [{ t: DG.t('Cancel', 'Abbrechen') }, { t: yes, primary: true, fn }] });

    // Toasts (v2 stack; falls back to legacy toast)
    ui.toast = (text, kind) => {
      const host = document.getElementById('dgToasts'); if (!host) { showToast(text); return; }
      const t = document.createElement('div'); t.className = 'dg-toast ' + (kind || ''); t.textContent = text;
      host.appendChild(t); requestAnimationFrame(() => t.classList.add('in'));
      setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 250); }, 2600);
      while (host.children.length > 3) host.firstChild.remove();
    };

    // Building blocks (HTML strings)
    ui.bar = (p, cls) => '<div class="dg-bar ' + (cls || '') + '"><i style="width:' + Math.max(0, Math.min(100, p * 100)).toFixed(1) + '%"></i></div>';
    ui.btn = (txt, attrs, cls) => '<button class="dg-btn ' + (cls || 'pri') + '" ' + (attrs || '') + '>' + txt + '</button>';
    ui.chip = (txt, cls) => '<span class="dg-chip ' + (cls || '') + '">' + txt + '</span>';
    ui.card = (inner, cls) => '<div class="dg-card ' + (cls || '') + '">' + inner + '</div>';
    ui.empty = (icon, txt) => '<div class="dg-empty"><div>' + icon + '</div><p>' + txt + '</p></div>';
    ui.stars = (n, max) => { let s = ''; for (let i = 0; i < (max || 5); i++) s += i < Math.round(n) ? '★' : '☆'; return s; };
    ui.tabs = (host, list, active, onPick) => {
      host.innerHTML = list.map(t => '<button class="dg-tab' + (t[0] === active ? ' on' : '') + '" data-tab="' + t[0] + '">' + t[1] + '</button>').join('');
      host.onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; sfxTap(); onPick(b.dataset.tab); };
    };
    // Delegated click handler for elements with data-act inside a root
    ui.bind = (root, handlers) => {
      root.addEventListener('click', e => {
        const b = e.target.closest('[data-act]'); if (!b || !root.contains(b) || b.disabled) return;
        const fn = handlers[b.dataset.act]; if (fn) { try { fn(b.dataset.arg, b, e); } catch (err) { console.warn('[DG] act', b.dataset.act, err); } }
      });
    };

    // Debug: UI kit page
    ui.kit = () => ui.sheet({
      title: 'UI Kit', tall: true, render: (sh) => {
        sh.body.innerHTML = ui.card('<b>Card</b><p class="dg-muted">Muted text · ' + ui.chip('Chip') + ui.chip('Gold', 'gold') + ui.chip('Good', 'good') + ui.chip('Bad', 'bad') + '</p>' + ui.bar(0.62) + ui.bar(0.3, 'gold')) +
          '<div class="dg-row">' + ui.btn('Primary') + ui.btn('Secondary', '', 'sec') + ui.btn('Disabled', 'disabled') + '</div>' +
          ui.empty('🫙', 'Empty state') + '<div class="dg-skel"></div><div class="dg-skel short"></div>' +
          '<div class="dg-row">' + ui.btn('Modal', 'data-act="m"', 'sec') + ui.btn('Toast', 'data-act="t"', 'sec') + '</div>';
      },
      acts: { m: () => ui.modal({ title: 'Modal', icon: '🥙', html: '<p>Hello</p>' }), t: () => ui.toast('Toast ✓', 'good') },
    });
  })(DG);
