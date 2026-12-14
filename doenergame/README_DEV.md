# DönerGame v2 — Developer quickstart

1. **Build:** `node tools/build.mjs --check` → `dist/doenergame.html` (single file, offline-capable). `--dev` adds the debug API.
2. **Code:** legacy in `src/js/main/` (fragments, one IIFE); new things only in `src/js/v2/` (order: `_order.json`) and `src/css/v2/`. Map: `docs/CODEMAP.md`.
3. **Test:** `node tools/test/smoke.mjs` (offline smoke) and `node tools/test/flows.mjs` (22 e2e checks). Both need Playwright/Chromium.
4. **Balance:** edit constants in `src/js/v2/pure/p10-data.js` / `p20-econ.js`, then `node tools/test/sim.mjs` → `docs/sim-report.md`.
5. **Debug in the browser:** open `dist/doenergame.html?debug=1` → `DG.debug.skipTo(5)`, `DG.debug.give(1e6)`, `DG.debug.panel()`.
6. **Money inventory:** `node tools/econ-audit.mjs` → `docs/ECONOMY-inventory.md`.
7. **Rules:** never write `money` directly in v2 (use `DG.W.add` / `DG.pay`); do not touch the save system, admin protection, Firebase config or the Ömobile document; `MODDED` stays `false`.
8. **Decisions:** `DECISIONS.md`; open items: `PROGRESS.md`, `BLOCKERS.md`.
9. **Original:** `legacy/doenerladen_3.original.html` (SHA-256 in CODEMAP).
10. **Rollback:** `git tag` → `stable-phase-N`, `v2.0-empire`.
