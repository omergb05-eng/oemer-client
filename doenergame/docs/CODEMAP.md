# CODEMAP — DönerGame v2.0

Original: `legacy/doenerladen_3.original.html`, SHA-256 `59c93107f2bb0587cbfee3ae92601174fd9afdf8aa76fe2c4918abc8a5c83406` (16 MB, single file).

## Build
`tools/split.mjs` (one-time: monolith → `src/`), `tools/build.mjs` (`src/` → `dist/doenergame.html`), `tools/roundtrip.mjs`, `tools/strip.mjs` (view without base64), `tools/econ-audit.mjs` (money inventory).

```
src/index.template.html     skeleton with placeholders for CSS/HTML/JS/assets
src/assets/                 93 base64 assets (images, sounds) – never edit by hand
src/css/10-legacy.css       legacy CSS;  src/css/v2/{00-tokens,20-v2}.css + _v2_order.json
src/html/                   legacy HTML fragments (+ _v2_order.json, currently empty)
src/omobile/                Ömobile sub-document (@@SCRIPT@@ escaping, untouched)
src/js/main/NNN-*.js        52 legacy fragments (one big IIFE), name = old section heading
src/js/v2/                  v2, inserted BEFORE main/500-bootstrap.js, inside the IIFE
```

## Legacy (key functions and variables, closure scope)
| Thing | Where |
|---|---|
| `money`, `rebirthLevel`, `gameDay`, `gameHour`, `jail`, `ownedBusinesses`, `garage`, `holdings`, `assets`, `currentAccountId` | 050-state.js |
| `logTx`, `spend` (PayPal confirmation) | 050-state.js ~115 |
| `openApp`, `KEEP_APPS`, `currentApp` | 020-app-navigation.js |
| `isAppUnlocked`, `applyAppLocks`, `APP_UNLOCKS`, `REBIRTH_LEVELS` | 030 / 040 |
| `advanceGameDay` (Dein Weg daily income), `bizValuation` | 050-state.js ~1153/1198 |
| `buyAsset`, `sellAsset`, `tradeSettle` | 050-state.js ~926–946 |
| `resetGame`, `jailRelease`, admin panel | 360-entwickler-bereich… |
| `econTaxTick` (wealth tax), `econReform` (Währungsreform) | 330-economy… |
| save system (`svPut`, `svTx`, `svK`, IndexedDB `dpSaves`) | 370-speichersystem-2-0… |
| `collectState` / `applyState` / `startSystemsAfterLoad` | 380 / 410 |
| `cod.kebux`, `codFix`, `cdSave` (Kebux) | Clash/Cod fragments |
| `GAME_HOUR_MS = 25000` → 1 game day = 600 s | 050-state.js |

## v2 (`src/js/v2/`, order in `_order.json`)
| File | Contents |
|---|---|
| `pure/p00-head.js` | `var DGP = {}` |
| `pure/p10-data.js` | `DGP.K` (constants), `DGP.data`: SHOP_TIERS, STATIONS, ROLES, MENU (36), UPGRADES (53), LOCATIONS (8), CUSTOMERS (9), BOSSES (6), CHAPTERS (10), APP_GATES |
| `pure/p11-meta.js` | QUESTS (31), ACHIEVEMENTS (32×4), TREE (60), LAB (29), family content, story |
| `pure/p20-econ.js` | `DGP.econ`: effects, model, dishPrice, costs, netWorth, starsGain, offline, goals |
| `pure/p30-actions.js` | `DGP.act`: newState, buy*/hire*/train, closeDay, rebirth, buyNode, st/stMax |
| `core/c00-core.js` | `var DG`: register/bootMods, flags, bus, i18n, fmt, wallet `DG.W` (= money), migrate/veteran, apply/collect/afterLoad, gates/redirect/prep, 1 s tick |
| `core/c10-bridge.js` | Economy Bridge (logTx wrap + escrow), position cap, jail/tax hooks, legacy assets → Net Worth |
| `ui/u00-ui.js` | `DG.ui`: screen, sheet, modal, confirm, toast, tabs, bar, btn, bind |
| `ui/u10-fx.js` | `DG.fx` (float, burst, confetti, shake), `DG.audio` (WebAudio synth), haptics, perf/quality |
| `shop/s00-shop.js` | Shop 2.0 live simulation + rendering, Hands-On mini-game, boost, overdrive, events |
| `shop/s10-panels.js` | sheets: Upgrades, Staff, Menu, Business, More/Codex |
| `shop/s20-extras.js` | Combo Meals, Campaigns, Trending dish (`DG.shopX`, `DG.trafficMod`) |
| `prog/g00-prog.js` | goal banner, chapters, bosses, quests, daily reward, achievements, `DG.grant` |
| `prog/g10-prestige.js` | Prestige app (Rebirth, Mastery Tree, ceremony), PayPal wrapper |
| `apps/a00-apps.js` | Quests, Stats, Trophies, Bank, Delivery, Lab |
| `family/f00-family.js` | Amora, Family, wedding, kids, Legacy handover |
| `home/h00-home.js` | home icons, badges, widgets, HUD extra, Island, settings, What's New, Welcome Back, FTUE |
| `z90-debug.js` | `DG.debug` (selfCheck, give, skipTo, smokePlay, persistCheck, migrateTest, bridgeTest, …) |
| `z99-boot.js` | boot |

## Extension points
- New app: `DG.app(id, {flag, open, leave, lock})` + icon in `h00-home.js` + gate in `APP_GATES` if needed.
- New module: `DG.register(name, fn)` (isolated in try/catch; errors appear in `DG.debug.selfCheck()`).
- Events: `DG.on('tick'|'day'|'open'|'served'|'rebirth'|'chapter'|…, fn)`.
- Money: always `DG.W.add(n, tag)` / `DG.pay(n, tag)`; legacy income via `logTx` (bridge).
- Text: always `DG.t(en, de)` or `DG.L([en, de])`.
- State: `DG.S` (saved as `v2` in the legacy save); new fields are filled in by `migrate()` → `deepFill`.
