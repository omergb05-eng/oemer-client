# PROGRESS — DönerGame v2.0 Empire

Status values: TODO / DONE-VERIFIED / DONE-UNVERIFIED / PARTIAL / SKIPPED(reason).
"Verified" = an automated check ran (smoke = `tools/test/smoke.mjs`, flows = `tools/test/flows.mjs`, sim = `tools/test/sim.mjs`). DONE-UNVERIFIED = code is there and loads without errors, but this specific behaviour was not checked automatically or by hand.

| ID | Title | Tier | Status | Verified by | Notes |
|---|---|---|---|---|---|
| P0-ENG-01 | Backup & baseline | P0 | DONE-VERIFIED | roundtrip.mjs (commit 5bf4037) | legacy/ + SHA-256 in CODEMAP |
| P0-ENG-02 | Split tool | P0 | DONE-VERIFIED | roundtrip | |
| P0-ENG-03 | Build tool (--dev/--check/--no-v2) | P0 | DONE-VERIFIED | build --check | round trip no longer identical because of legacy hooks (B-002) |
| P0-ENG-04 | Strip view | P0 | DONE-VERIFIED | manual run | |
| P0-ENG-05 | Playwright smoke | P0 | DONE-VERIFIED | smoke PASSED | |
| P0-ENG-06 | Debug API stub | P0 | DONE-VERIFIED | smoke/flows use it | only with `?debug=1` |
| P0-ENG-07 | Economy simulator | P0 | DONE-VERIFIED | sim | |
| P0-FND-01 | DG namespace, register/boot, error isolation | P0 | DONE-VERIFIED | selfCheck in flows | build wraps the v2 block in try/catch |
| P0-FND-02 | Store + migration + autosave + backups | P0 | DONE-VERIFIED | flows: persistence, migrateTest | backup `pre2:<id>` in IndexedDB |
| P0-FND-03 | bus, flags, i18n | P0 | DONE-VERIFIED | flows: DE/EN screens | |
| P0-FND-04 | Pure data + selfCheck | P0 | DONE-VERIFIED | sim + selfCheck | |
| P0-FND-05 | Econ core + money bridge | P0 | DONE-VERIFIED | sim, smoke (cashDelta) | `DG.W` = legacy `money` |
| P0-FND-06 | Clock + game-time bridge | P0 | DONE-VERIFIED | flows (bridge day roll), smoke | 1 game day = 600 s |
| P0-FND-07 | Design tokens + components | P0 | DONE-VERIFIED | screenshots 390/360 px | no separate UI-kit screen (only `ui.kit` in debug) |
| P0-FND-08 | DG.fx + DG.audio | P0 | DONE-UNVERIFIED | runs without errors | sound not listened to |
| P0-FND-09 | Perf monitor + quality + Reduce Motion | P0 | DONE-UNVERIFIED | | auto quality not measured on a real device |
| P0-FND-10 | Debug API + dev panel | P0 | DONE-VERIFIED | flows | |
| P0-SHOP-01 | Scene, customers, queue | P0 | DONE-VERIFIED | smoke + screenshots | |
| P0-SHOP-02 | Tickets, Hands-On, Combo/Perfect/Crit | P0 | DONE-VERIFIED | smokePlay (handsOn=1) | |
| P0-SHOP-03 | Stations, Auto, Boost, Staff 2.0 | P0 | DONE-VERIFIED | smokePlay + flows (hire) | |
| P0-SHOP-04 | Menu (36), Mastery, Daily Special | P0 | DONE-VERIFIED | flows (screen renders), sim | |
| P0-SHOP-05 | Upgrades (53) + UI | P0 | DONE-VERIFIED | smokePlay + flows | |
| P0-SHOP-06 | Rush/Overdrive, events, ledger | P0 | DONE-UNVERIFIED | sim (rush) | overdrive/events not triggered in a test |
| P0-SHOP-07 | Locations, managers, tiers | P0 | DONE-VERIFIED | sim; UI renders | buying in the UI not tested automatically |
| P0-SHOP-08 | Idle + offline + Welcome Back | P0 | DONE-UNVERIFIED | sim (offline calculation) | Welcome Back dialog not seen in a test |
| P0-SHOP-09 | Rating/cleanliness; legacy shop migration | P0 | PARTIAL | flows (migration) | no spills as objects (cleanliness value only); legacy lives/end-of-day popup only in Classic mode |
| P1-SHOP-10 | Boss framework + Inspector | P1 | DONE-VERIFIED | flows (start → win) | |
| P1-SHOP-11 | Combo Meals, Campaigns, Trending | P1 | DONE-VERIFIED | flows (campaign/trending) | not in the sim |
| P0-ECO-01 | Chapters, goal banner, gates | P0 | DONE-VERIFIED | flows, sim | |
| P0-ECO-02 | Quests + Daily Reward | P0 | DONE-UNVERIFIED | Quests screen renders | claiming not tested automatically |
| P0-ECO-03 | Rebirth + Prestige + Mastery Tree | P0 | DONE-VERIFIED | flows (PayPal→Prestige, Stars, node) | |
| P0-ECO-04 | Net Worth & Stats | P0 | DONE-VERIFIED | flows (screen), bridge | |
| P0-ECO-05 | Economy Bridge | P0 | DONE-VERIFIED | flows (cap/escrow), econ-audit | Dein Weg prices not rescaled (D-018) |
| P1-ECO-06 | Achievements + Trophies + Codex | P1 | DONE-UNVERIFIED | screen renders | |
| P2-ECO-07 | Season Track, Loot Crates | P2 | TODO | | |
| P0-BAL-00 | First sim pass | P0 | DONE-VERIFIED | sim | |
| P0-BAL-09 | Phase 9 rebalance | P0 | DONE-VERIFIED | sim seeds 3/7/11/42/99 | D-020; B-001 |
| P0-UI-01 | Home redesign + App Library | P0 | PARTIAL | screenshots | v2 icons, badges, widgets; **no folders/pages/App Library** |
| P0-UI-02 | HUD bar + goal banner + Island 2.0 | P0 | DONE-VERIFIED | screenshots | |
| P0-UI-03 | Navigation | P0 | DONE-VERIFIED | smoke/flows | via legacy `openApp` |
| P0-UI-04 | Settings | P0 | DONE-UNVERIFIED | renders | toggles not clicked through |
| P0-UI-05 | FTUE + What's New + Veteran | P0 | DONE-VERIFIED | screenshots (coach), flows (veteran) | |
| P1-UI-06 | Icon sprite + legacy re-skin | P1 | TODO | | legacy screens keep their look |
| P1-FAM-01 | Family state + Amora | P1 | DONE-VERIFIED | flows | |
| P1-FAM-02 | Relationship, perks, gifts | P1 | DONE-UNVERIFIED | | gifts from ImportHub not linked |
| P1-FAM-03 | Proposal + wedding + honeymoon | P1 | DONE-VERIFIED | flows (familyRun → wedding) | proposal UI not clicked |
| P1-FAM-04 | Kids | P1 | DONE-VERIFIED | flows | |
| P1-FAM-05 | Day planner + happiness + events | P1 | DONE-UNVERIFIED | | |
| P1-FAM-06 | Home/Comfort integration | P1 | TODO | | |
| P1-FAM-07 | Legacy handover | P1 | DONE-VERIFIED | flows | |
| P2-FAM-08 | Photos, Sunday Dinner | P2 | PARTIAL | | photos are kept on handover; no Sunday Dinner |
| P1-APP-01 | Delivery | P1 | DONE-VERIFIED | flows (renders) | dispatch not clicked |
| P1-APP-02 | Bank | P1 | DONE-VERIFIED | flows (deposit) | |
| P1-APP-03 | Lab | P1 | DONE-VERIFIED | flows (research starts) | |
| P2-APP-04 | Supply | P2 | TODO | | |
| P2-APP-05 | Calendar + notification center | P2 | TODO | | |
| P1-INT-01 | Integration of live apps | P1 | PARTIAL | docs/INTEGRATION.md | caps, Net Worth, jail, tax, quest hook `d_side`; no re-skin, no Brokerage Level |
| P1-LOC-01 | Location types (8) | P1 | DONE-UNVERIFIED | sim | |
| P1-BOSS-02 | Food Critic | P1 | DONE-UNVERIFIED | sim | same framework as Inspector |
| P1-BOSS-03 | Burger Baron | P1 | DONE-UNVERIFIED | sim | |
| P1-BOSS-04 | Tax Auditor + CEO | P1 | DONE-UNVERIFIED | sim | |
| P1-BOSS-05 | Legacy Trial | P1 | DONE-UNVERIFIED | sim | |
| P2-BOSSRUSH-01 | Boss Rush | P2 | TODO | | |
| P1-I18N-01 | DE/EN check | P1 | PARTIAL | flows (all v2 screens DE+EN without undefined/NaN) | no string-by-string check; legacy apps stay German only |
| P1-A11Y-01 | Accessibility | P1 | PARTIAL | | big text, Reduce Motion, aria labels on back/close; contrast not measured |
| P2-LOCK-01 | Lock screen | P2 | TODO | | |
| P2-WIDGET-01 | Widgets | P2 | DONE-VERIFIED | screenshots | home widgets |
| P2-CLASSIC-01 | Classic Shop mode | P2 | DONE-UNVERIFIED | | via More → Classic / setting |
| P3-3D-01 | 3D diorama | P3 | SKIPPED(time, P3) | | |
| P3-PET-01 | Pets | P3 | SKIPPED(time, P3) | | |
| P0-QA-01 | Phase 10: QA, docs, release | P0 | DONE-VERIFIED | smoke + flows + sim, docs | no real device test (B-004) |
