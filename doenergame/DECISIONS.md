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
- Chapter Net Worth targets: ch4 4e4, ch5 4e5, ch6 1.5e6 (new goal), ch7 2e7, ch8 1.5e8, ch9 1.2e9, ch10 1e10.
- Stars give a passive +10% income each (`K.STAR_BONUS`, multiplicative layer), on top of the Rebirth tier bonus and the Mastery Tree.
- Legacy Trial needs rating 4.2 (was 4.4).
Result: see docs/sim-report.md. Reverse: constants in p10-data.js / p20-econ.js.
