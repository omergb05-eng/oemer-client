# TESTING

Requirements: Node ≥ 18. For browser tests, Playwright + Chromium (pre-installed in the dev container; nothing to install for the build itself).

| Command | What it checks | Status (last run) |
|---|---|---|
| `node tools/build.mjs --check` | assembles `dist/doenergame.html`; syntax check of all script blocks | ✅ 3 blocks parse, 15.6 MB |
| `node tools/build.mjs --dev` | dev build with debug API always on (`dist/doenergame.dev.html`, gitignored) | ✅ |
| `node tools/roundtrip.mjs` | split/build round trip against the original | ⚠️ intentionally different since the legacy hooks (B-002); proven byte-identical at commit 5bf4037 |
| `node tools/test/smoke.mjs [--shots]` | offline load, new account, opens every home app, plays the shop (`DG.debug.smokePlay`), reload + persistence, 360 px overflow | ✅ PASSED |
| `node tools/test/flows.mjs [--shots]` | 22 end-to-end checks: chapters, boss, bridge cap/escrow, jail rule, campaign, Bank, Delivery, Lab, Rebirth via PayPal→Prestige, Mastery node, Amora/wedding/kid/Legacy, all v2 screens in DE and EN (no `undefined`/`NaN`), reload persistence, pre-v2 save migration (Veteran + backup) | ✅ 22/22 |
| `node tools/test/sim.mjs [--seed=N]` | economy simulator, 3 profiles → `docs/sim-report.md` | ✅ seed 7 within ±25 %; seed 3 relaxed outside (B-001) |
| `node tools/econ-audit.mjs` | regenerates the money inventory | ✅ 75 writes |

Screenshots: `tools/test/out/*.png` (gitignored).

## Debug API
Only with `?debug=1` (or a dev build): `window.DG.debug` → `selfCheck()`, `state()`, `give(n)`, `skipTo(ch)`, `ageKids(y)`, `familyRun()`, `smokePlay()`, `persistCheck()`, `migrateTest(cash, rb)`, `bridgeTest()`, `panel()`. Without the parameter, `window.DG` is not exposed and the debug flags in Settings are hidden.

## Pure modules in Node
`pure/*.js` are classic scripts that attach to `DGP`. The sim loads them with `new Function('DGP', code)(DGP)`. The browser build includes the same files. No DOM, no `window`, no `localStorage` in `pure/`.

## Manual checks (not automated)
- Real mobile devices (iOS Safari, Android Chrome): **not tested** (B-004).
- Firebase online features with a network: not tested (tests run with the network blocked). Offline start without errors is verified.
- Sound/haptics: only that the code path runs; nothing listened to.

## Regression checklist (12.2) — status
| Item | Status |
|---|---|
| All home apps open (smoke) | ✅ |
| Save/reload keeps money and v2 state | ✅ |
| Old save → migration with backup, no money loss | ✅ (flows, `migrateTest`) |
| `MODDED = false` | ✅ (grep in dist) |
| Debug panel off by default | ✅ (`debugPanel:false`, `window.DG` only with `?debug=1`) |
| Firebase config unchanged | ✅ (legacy fragments not touched) |
| 360×640 without horizontal overflow | ✅ |
| File size ≤ 18 MB | ✅ 15.6 MB |
