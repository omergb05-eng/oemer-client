# INTEGRATION — legacy apps in v2

Status per live app (Integration Sheet as in master prompt 7.9). "Cap" = Economy Bridge daily cap (docs/ECONOMY.md §6). Unlock = `D.APP_GATES` [Rebirth tier, chapter], whichever comes first (D-007).

| App | (1) Source | (2) Sink | (3) Quests/Achievements | (4) Cap | (5) Re-skin / status |
|---|---|---|---|---|---|
| **Döner (legacy)** | old order game (money per order) | ingredients | — | none (Classic mode) | reachable via Shop → More → "Classic Shop" (D-013) |
| **PayPal** | cashback | payments | — | — | Rebirth button → Prestige (D-012); ledger stays |
| **Trading** (R2 / ch5) | sales (principal) | purchases, 10 % stock tax | quest `d_side` does not count (principal) | **position cap** (D-017) | unchanged; positions count toward Net Worth |
| **ImportHub** (R3 / ch6) | — | purchases | — | — | unchanged; resale via Vinted |
| **Vinted** (R3 / ch6) | sales | — | `d_side` (side-app payouts) | **vinted** | unchanged |
| **Ömobile** (R4 / ch7) | car sales (principal) | car purchases | — | — | Ömobile document untouched (`@@SCRIPT@@`) |
| **Garage / street racing** | race prize money | repairs, tuning | `d_side` | **racing** | cars count toward Net Worth (resale) |
| **Dein Weg** (R4 / ch7) | daily income, sales | purchases, plans | `d_side`; ch8 goal "2 businesses" | **weg** | prices not rescaled (D-018); valuation in Net Worth |
| **Darkweb** (R5 / ch8) | trading in goods | goods, risk | — | — | unchanged |
| **Knast / Finanzamt** | refunds | fines, taxes | — | — | **confiscation rule D-015** |
| **Settings** | — | — | — | — | v2 section `#dgSettings` (language, quality, SFX, toggles, What's New, tutorial) |
| **Real-time events / admin** | money boost (`evMoneyMult`) | — | `w_raid` (disabled while there are no raids) | — | event boosts act in v2 layer C (1–4×) |
| **Careers** (dormant/partial) | streams, gigs, matches | energy | `d_side` | **careers** | not revived (D-006) |
| **Isla / real estate / golf / fishing** (dormant/partial) | rent, prize money, fish | fees, bait | `d_side` | **rent / leisure** | not revived (D-006) |

New v2 apps: Shop 2.0 (`shop`), Quests, Stats, Trophies, Prestige, Bank, Delivery, Lab, Amora, Family. They are plain `.screen` elements in `#screens` and take part in the legacy navigation (`openApp`, `KEEP_APPS` check via `DG.isApp`).

## Legacy edits (all deliberate, minimal)
The round trip with `--no-v2` is therefore no longer byte-identical (B-002). The original is in `legacy/doenerladen_3.original.html`.

| Fragment | Change |
|---|---|
| 020 app navigation | `openApp`: `DG.redirect`, `DG.isApp` in the KEEP check, `DG.onLeave`, `DG.prep` (lazy screens), return if the screen is missing, `DG.onOpen`, `DG.lockMsg` |
| 030 | `isAppUnlocked`: `\|\| DG.gateOpen(id)` |
| 040 | lock label: `DG.lockLabel` |
| 060 careers | `musFinish`: `logTx(r.earn, 'Musik: Session')` (so the bridge sees the income) |
| 330 economy | wealth tax: only on cash above `DG.taxFree()` (D-016) |
| 360 admin/knast | `jailRelease`: `DG.jailKeep` (D-015); reset calls `DG.reset()` |
| 380 | `collectState`: `v2: DG.collect()` |
| 410 | `applyState` → `DG.apply(s)`; `startSystemsAfterLoad` → `DG.afterLoad()` |
| build | v2 block inside `try/catch` before `500-bootstrap.js` |

Wrapped at runtime (not edited): `logTx` (bridge), `buyAsset` (position cap), `renderPaypalOverview` (Prestige).

## Not changed
Save system (encryption/checksum, 5 accounts, backups), admin/developer panel and its protection, Firebase config, `MODDED = false`, Ömobile document, Währungsreform.
