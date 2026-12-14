# DECISIONS

Format: context → options → choice → reason → how to reverse.

## D-001 Source split instead of editing the 16 MB monolith
Context: the game is a single 16 MB HTML file. Options: edit in place / split into fragments plus a build step. Choice: split (`tools/split.mjs`) and reassemble with `tools/build.mjs`. Reason: diffs stay reviewable, base64 assets stay out of the way, and the round trip is byte-identical (`tools/roundtrip.mjs`). Reverse: `legacy/doenerladen_3.original.html` is the untouched original.

## D-002 `var DG` instead of `const`
Context: legacy `openApp` checks for v2 apps, and code can run before the v2 block. Choice: declare the namespace with `var` to avoid TDZ errors. Reverse: trivial.

## D-003 Pure logic is separate from DOM code
Context: the economy has to be simulated in Node. Choice: `src/js/v2/pure/*.js` attach to a `DGP` object and contain no DOM access. The browser build and `tools/test/sim.mjs` load the same files. Reverse: none needed.

## D-004 Bilingual strings stored as `[en, de]` pairs
Context: the prompt asks for DE/EN. Options: key tables per language / pairs next to the data. Choice: pairs inline (`n: ['Takeaway Shop', 'Imbiss']`) and `L(pair)` picks by language. Reason: content and translation cannot drift apart, and missing translations are easy to grep. Reverse: a script can extract the pairs into key tables.

## D-005 v2 cash is legacy `money`
Context: the legacy apps all read and write the closure variable `money`. Choice: there is no second wallet; the v2 econ bridge reads and writes `money`. Reason: no exchange exploits and no double accounting. Wealth tax and Währungsreform keep working untouched.

## D-006 Dormant legacy apps stay dormant
Context: 13 apps exist in the code but are not in `KEEP_APPS` (see docs/REACHABILITY.md). Choice: keep them dormant for v2.0; revival is P2. Reason: the risk is high and the value is low compared with the P0 core.

## D-007 App unlocks: Rebirth tier OR chapter
Context: legacy apps were unlocked only by Rebirth tier (`APP_UNLOCKS`). The new campaign moves Rebirth later. Choice: `D.APP_GATES = {app: [rebirthTier, chapter]}`; whichever is reached first unlocks. Veterans keep everything they already had.

## D-008 Net Worth includes the book value of the shop
Context: chapter goals use Net Worth, but upgrades, staff and renovations used to drop net worth to ~0 after every purchase, which punished investing. Choice: every shop purchase adds 60% of its price (`K.ASSET_VALUE`) to `shop.assets`, which resets on Rebirth. Net Worth = cash + savings − loan + assets + 50% of location prices. One shared function, `econ.netWorth`. Reverse: set `ASSET_VALUE` to 0.

## D-009 Always-available basic hire
Context: the random talent pool (3 cards a day) could leave a station without a cook for a long time (sim stalls). Choice: besides the cards, players can always hire a Common worker for any open station (`act.hireBasic`). Cards remain the way to get Skilled, Expert and Legendary staff.

## D-010 Chapter goals remember your best value
Context: Rebirth resets tier, staff and locations. A Rebirth mid-chapter used to set the goals back. Choice: the goals tier/staff/locations/managers count the best value reached this campaign (`stats.maxTier` etc.); Net Worth has to be reached again. Reason: Rebirth should never feel like a punishment.

## D-011 Balance levers (Phase 3, P0-BAL-00)
- Shop tiers get a price multiplier `pm` (1/1.5/2.5/5/10): a restaurant charges more than a street stand. Tier 2 costs 1,500, tier 3 costs 12,000.
- Tip bonus soft-capped at +60% (`K.TIP_CAP`); before that, milestone doublings pushed tips to over +300%.
- Late dish prices smoothed to a geometric curve (48 … 6,000 instead of 28 … 50,000).
- Chapter Net Worth targets: ch4 4e4, ch5 4e5, ch6 1.5e6 (new goal), ch7 2e7, ch8 1.5e8, ch9 1.2e9, ch10 1e10 (superseded by D-020).
- Stars give a passive +10% income each (`K.STAR_BONUS`, multiplicative layer), on top of the Rebirth tier bonus and the Mastery Tree.
- Legacy Trial needs rating 4.2 (was 4.4).
Result: see docs/sim-report.md. Reverse: constants in p10-data.js / p20-econ.js.

## D-012 PayPal Rebirth → Prestige app; legacy `rebirthLevel` is synced, not replaced
Context: legacy Rebirth lives in the PayPal panel, only costs money and unlocks apps by tier. v2 Rebirth gives Stars and resets the run. Options: keep both / delete the old one / redirect. Choice: `renderPaypalOverview` is wrapped (not deleted). The PayPal button now reads "⭐ Prestige öffnen" and opens the Prestige app. After every v2 Rebirth, `rebirthLevel` is raised to `min(5, prestige.rebirths)`; it is never lowered. Reason: one Rebirth path, no exploit through the cheap old Rebirth, and legacy unlocks keep working. Reverse: remove the wrapper in `prog/g10-prestige.js`.

## D-013 "Döner" opens Shop 2.0, Classic stays reachable
Context: the old Döner mini-game is a feature in its own right. Choice: the home icon opens Shop 2.0 (`DG.redirect`). "Mehr → Klassischer Laden" or the "Klassischer Modus" setting opens the old game. Kebux are stored in the existing `cod.kebux` (no new currency). Reverse: switch off the `shop2` flag in Settings → Debug flags.

## D-014 Economy Bridge works through `logTx`, with escrow instead of loss
Context: the prompt wants every legacy income routed through `Econ.earn` with a `dailyCap`. Every legacy faucet already calls `logTx(amount, label)` right after `money += x` (inventory: docs/ECONOMY-inventory.md, 75 writes). Options: rewrite each payout / wrap `logTx`. Choice: wrap `logTx` and classify the label into a source (vinted, weg, racing, careers, rent, leisure). Each source has a daily cap = max(floor × chapter, mult × shop income per game day). Anything above the cap goes into **escrow (Treuhand)** and is paid out on the following game days. Escrow counts toward Net Worth, so nothing is lost. Not capped: principal returns (asset and car sales), refunds, transfers, admin gifts, gambling (dormant). One-line legacy change: Musiker `musFinish` now calls `logTx` (it did not before). Reverse: delete `core/c10-bridge.js` from `_order.json`.

## D-015 Jail confiscation in v2
Context: legacy jail takes ALL cash and one Rebirth tier. In v2, cash is your shop progress, and the v2 Rebirth sync would raise the tier back again (conflict). As the prompt asks, the rule is replaced: when released (not escaped), you lose **25 % of cash + 1 game day of idle income** (capped at your cash) and **no Rebirth tier**. Tickets, crypto positions, cars and Darkweb goods are still confiscated as before. Never touched: Stars, Mastery, Family, Codex, Trophies, Chapters. Code: `DG.jailKeep` (bridge) + 3 lines in legacy `jailRelease`. Reverse: `DG.jailKeep = null`.

## D-016 Wealth tax only on hoarded cash
Context: wealth tax (1e9+ brackets) now hits campaign targets of up to 2e10. Choice: cash up to ~30 minutes of active income is tax-free (`DG.taxFree`), and the legacy brackets apply to the rest. Bank savings are not taxed. Währungsreform unchanged (one-time, above 5e10). Reverse: `DG.taxFree = null`.

## D-017 Trading position cap
Context: the prompt asks for a position cap per Rebirth tier. Choice: max position per asset = max(5,000 €, (25 % + 5 % per Rebirth, at most 50 %) × Net Worth). `buyAsset` is wrapped; a larger order is reduced to the limit with a toast. Stocks and crypto count toward Net Worth at market price.

## D-018 Veteran bonus
Context: legacy saves without v2 state. Choice: backup `pre2:<id>` in IndexedDB before the first migration. Starting chapter from Rebirth, orders and cash. Stars = 3 × rebirthLevel². Title "Founding Member". Gift: Know-How 25+10×rb and Kebux 50+25×rb (claimed in the What's New dialog). Cash, cars, stocks and businesses stay untouched, and the shop book value comes on top, so Net Worth never drops (no compensation payout needed). Dein Weg prices are **not** rescaled (owned businesses would change value); their daily income goes through the bridge cap instead.

## D-019 Shop extras (P1-SHOP-11)
Combo Meal: main + side + drink pays +15 %. Trending dish: one non-main dish per game day, ordered more often, +50 %. Campaigns: Flyer (ch2, +30 %, 5 min, costs 2 min of income), Radio (ch4, +60 %, 10 min, 6 min), Social (ch6, +100 %, 15 min, 15 min), 20 min cooldown. All of these are **not** included in the simulator (it is conservative, up to roughly +10 % upside).

## D-020 Phase 9 rebalance: chapter targets
Chapter Net Worth targets after all systems are in: ch5 3e5 (was 4e5), ch6 1e6 (1.5e6), ch7 2e7, ch8 2.5e8 (1.5e8), ch9 2e9 (1.2e9), ch10 2e10 (1e10). Two variants were tried and rejected (ch7 5e7 or 3e7 with ch10 3e10: median 5:08 / 4:47). Result seed 7: Fast 2:47 ✅, Median 4:09 ✅, Relaxed 5:55 (window 4.4–5.6). ch10 stays below the top wealth-tax bracket (5e10).

## D-021 v2 screens are built lazily
Context: legacy `openApp` expects `#screen-<id>` to exist. Choice: `DG.prep(id)` builds a v2 screen right before it is activated (inside `openApp`), and `openApp` returns if a screen is still missing. Reason: no empty DOM at startup, and robust against flag changes.

## D-022 Family content
Amora profiles: anyone / women / men / non-binary, or the Solo Path (apprentices instead of a partner; same Legacy option). Pronouns she/he/they. Adoption is equal to birth. There is no jealousy, death, guilt or sexual content. Family events are only positive or neutral (with a choice). Kids age per game day; an heir from age 16. The Legacy handover after ch10 is a special Rebirth: perk +10 % (by the heir's talent), generation +1, family starts fresh (photos stay).
