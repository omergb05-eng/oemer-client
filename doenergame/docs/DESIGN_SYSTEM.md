# DESIGN SYSTEM — "Warm Neon Street"

Dark charcoal surfaces, cream text, accents from the brand colours (flame, mustard, gold, basil). CSS only, no fonts or images loaded from outside (offline-first). Files: `src/css/v2/00-tokens.css` (tokens), `src/css/v2/20-v2.css` (components). Every v2 class starts with `dg-`.

## Tokens
| Group | Tokens |
|---|---|
| Surfaces | `--dg-bg #0d0d0f`, `--dg-surface #17171b`, `--dg-surface2 #202027`, `--dg-line #2c2c34` |
| Text | `--dg-text #FBF1E1` (cream), `--dg-muted #a8a29a`, `--dg-dim #6f6a64` |
| Accents | `--dg-flame #E85D3D`, `--dg-mustard #F4A93B`, `--dg-gold #FFD24C`, `--dg-basil #6B8E4E`, `--dg-good #5fd38a`, `--dg-bad #ff6a5a`, `--dg-blue`, `--dg-purple` |
| Radii | `--dg-r1 8` · `--dg-r2 12` · `--dg-r3 18` · `--dg-r4 26` px |
| Spacing | `--dg-s1 4` … `--dg-s5 24` px |
| Type | `--dg-fs-xs 11` · `s 12.5` · `m 14` · `l 17` · `xl 24` px; `--dg-font` system rounded |
| Motion | `--dg-ease cubic-bezier(.2,.8,.2,1)`, `--dg-t .18s`; `body.dg-rm` and `prefers-reduced-motion` switch animations off |
| Accessibility | `body.dg-big` = text +10 %; buttons ≥ 40 px tall (bottom bar 48 px) |

## Components (JS: `DG.ui`)
| Component | Classes | API |
|---|---|---|
| Screen (app) | `.dg-screen .dg-head .dg-back .dg-title .dg-body` | `ui.screen(id, {icon, title, cls})` |
| Bottom sheet | `.dg-ov .dg-sheet(.tall) .dg-grab .dg-sh-head .dg-sh-tabs .dg-sh-body` | `ui.sheet({title, tall, render(sh), acts})` |
| Modal | `.dg-modal(.gold) .dg-micon .dg-mbody .dg-mact` | `ui.modal({icon, title, html, actions})`, `ui.confirm(t, html, yes, fn)` |
| Toast | `#dgToasts .dg-toast(.gold/.good/.bad)` | `ui.toast(text, kind)` |
| Button | `.dg-btn(.sec)`, `.dg-mini(.on/.ghost)`, `.dg-buy` (price button) | `ui.btn(label, attrs)` |
| Chip | `.dg-chip(.gold/.good/.bad/.boss)` | `ui.chip` |
| Card | `.dg-card(.gold)` | `ui.card` |
| Progress | `.dg-bar(.thin/.gold) > i` | `ui.bar(frac, cls)` |
| Tabs / segment | `.dg-tab(.on)`, `.dg-seg` | `ui.tabs(host, list, active, onPick)` |
| Switch | `.dg-tog(.on)` | — |
| List row | `.dg-upg / .dg-staff / .dg-loc / .dg-quest / .dg-ach` + `.dg-uicon .dg-uinfo` | — |
| Empty state | `.dg-empty` | `ui.empty(icon, text)` |
| FX | `#dgFx .dg-float(.gold/.crit/.bad) .dg-part .dg-conf`, `.dg-shake .dg-pop` | `DG.fx.float/burst/confetti/shake/pop` |

## Usage rules
1. Never write colours as hex in components; use tokens.
2. Every action uses `data-act` + `data-arg` and is bound through `ui.bind`/`acts` (delegated, bound once).
3. Every text goes through `DG.t(en, de)`. Mechanic terms (Rebirth, Stars, Hands-On, Combo, Staff, Upgrades …) stay in English inside German text; no hybrids.
4. Sheets for anything that belongs to the context (shop panels); screens for apps; modals only for decisions and celebrations.
5. Legacy screens keep their look (no forced re-skin, risk); the v2 chrome (HUD extra, goal banner, widgets, Island, Settings box) uses the system. Re-skinning legacy apps is P1-UI-06 (open).
