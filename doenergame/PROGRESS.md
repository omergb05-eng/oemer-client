# PROGRESS — DönerGame v2.0 Empire

Status values: TODO / DOING / DONE-VERIFIED / DONE-UNVERIFIED / PARTIAL / SKIPPED(reason).

| ID | Title | Tier | Status | Verified by | Notes |
|---|---|---|---|---|---|
| P0-ENG-01 | Backup & baseline (legacy copy, SHA-256) | P0 | DONE-VERIFIED | roundtrip.mjs | sha256 59c93107… |
| P0-ENG-02 | Split tool tools/split.mjs | P0 | DONE-VERIFIED | roundtrip.mjs | 51 main fragments, 93 assets |
| P0-ENG-03 | Build tool tools/build.mjs (--dev/--check/--no-v2) | P0 | DONE-VERIFIED | roundtrip byte-identical |  |
| P0-ENG-04 | Strip view tools/strip.mjs | P0 | DONE-VERIFIED | manual run |  |
| P0-ENG-05 | Headless test harness (Playwright smoke) | P0 | DONE-VERIFIED | smoke on original | docs/BASELINE.md |
| P0-ENG-06 | Debug API stub | P0 | TODO |  |  |
| P0-ENG-07 | Economy simulator tools/test/sim.mjs | P0 | DONE-VERIFIED | node tools/test/sim.mjs | docs/sim-report.md |
| P0-FND-01 | DG namespace, register/boot, error isolation | P0 | TODO |  |  |
| P0-FND-02 | DG.store + migration + autosave bridge + backups | P0 | TODO |  |  |
| P0-FND-03 | DG.bus, DG.flags, DG.i18n | P0 | TODO |  |  |
| P0-FND-04 | Pure data modules + validators + selfCheck | P0 | PARTIAL | sim loads them | data done; selfCheck TODO |
| P0-FND-05 | DG.econ core + money bridge | P0 | PARTIAL | sim | pure econ done; bridge TODO |
| P0-FND-06 | DG.sim clock + game time bridge | P0 | TODO |  |  |
| P0-FND-07 | Design tokens + base components + UI Kit | P0 | TODO |  |  |
| P0-FND-08 | DG.fx + DG.audio | P0 | TODO |  |  |
| P0-FND-09 | Perf monitor + quality tiers + Reduce Motion | P0 | TODO |  |  |
| P0-FND-10 | Debug API + dev panel | P0 | TODO |  |  |
| P0-SHOP-01 | Shop scene + customers + queue | P0 | TODO |  |  |
| P0-SHOP-02 | Tickets, Hands-On, Combo/Perfect/Crit | P0 | TODO |  |  |
| P0-SHOP-03 | Stations, Auto, Boost Tap, Staff 2.0 | P0 | PARTIAL | sim | model + actions done; UI TODO |
| P0-SHOP-04 | Menu (36 dishes), Mastery, Daily Special | P0 | PARTIAL | sim | data done; UI TODO |
| P0-SHOP-05 | Upgrades system + UI | P0 | PARTIAL | sim | 54 defs + logic; UI TODO |
| P0-SHOP-06 | Rush/Overdrive, Shop Events, Ledger | P0 | TODO |  |  |
| P0-SHOP-07 | Locations & Franchise, Manager, tiers | P0 | PARTIAL | sim | logic done; UI TODO |
| P0-SHOP-08 | Idle + Offline + Welcome Back | P0 | PARTIAL | sim | offline calc done |
| P0-SHOP-09 | Reputation/Rating/Cleanliness; legacy shop migration | P0 | TODO |  |  |
| P1-SHOP-10 | Boss framework + Health Inspector (+Critic) | P1 | TODO |  |  |
| P1-SHOP-11 | Combo Meals, Campaigns, Trending dish | P1 | TODO |  |  |
| P0-ECO-01 | Chapters 1–10, Goal Banner, unlock gates | P0 | PARTIAL | sim | data + goal logic done |
| P0-ECO-02 | Quests + Daily Reward + claim queue | P0 | TODO |  |  |
| P0-ECO-03 | Rebirth redesign + Prestige + Mastery Tree | P0 | PARTIAL | sim | logic + 60 nodes; UI TODO |
| P0-ECO-04 | Net Worth & Stats app | P0 | TODO |  |  |
| P0-ECO-05 | Economy Bridge audit + caps | P0 | TODO |  |  |
| P1-ECO-06 | Achievements + Trophies + Codex | P1 | PARTIAL |  | data (32×4 tiers) done |
| P2-ECO-07 | Season Track, Loot Crates | P2 | TODO |  |  |
| P0-BAL-00 | First sim pass + coarse tuning | P0 | DONE-VERIFIED | sim seeds 3/7/11/42/99 | 4/5 seeds within ±25% |
| P0-UI-01 | Home redesign + App Library | P0 | TODO |  |  |
| P0-UI-02 | HUD Currency Bar + Goal Banner + Island 2.0 | P0 | TODO |  |  |
| P0-UI-03 | Navigation | P0 | TODO |  |  |
| P0-UI-04 | Settings redesign | P0 | TODO |  |  |
| P0-UI-05 | FTUE + What's New + Veteran summary | P0 | TODO |  |  |
| P1-UI-06 | Icon sprite + legacy re-skin | P1 | TODO |  |  |
| P1-FAM-01 | Family state + Amora | P1 | TODO |  |  |
| P1-FAM-02 | Relationship, perks, gifts | P1 | TODO |  |  |
| P1-FAM-03 | Proposal + Wedding + Honeymoon | P1 | TODO |  |  |
| P1-FAM-04 | Kids | P1 | TODO |  |  |
| P1-FAM-05 | Day Planner + Happiness + events | P1 | TODO |  |  |
| P1-FAM-06 | Home/Comfort integration | P1 | TODO |  |  |
| P1-FAM-07 | Legacy: handover, heir, Gen 2, credits | P1 | TODO |  |  |
| P2-FAM-08 | Photos, Sunday Dinner | P2 | TODO |  |  |
| P1-APP-01 | Delivery app | P1 | TODO |  |  |
| P1-APP-02 | Bank app | P1 | TODO |  |  |
| P1-APP-03 | Lab app | P1 | TODO |  |  |
| P2-APP-04 | Supply app | P2 | TODO |  |  |
| P2-APP-05 | Calendar + Notification Center | P2 | TODO |  |  |
| P1-INT-01 | Integration of existing apps (live core) | P1 | TODO |  |  |
| P1-LOC-01 | Location types (8) | P1 | PARTIAL | sim | data done |
| P1-BOSS-02 | Food Critic | P1 | TODO |  |  |
| P1-BOSS-03 | Burger Baron | P1 | TODO |  |  |
| P1-BOSS-04 | Tax Auditor + Mega-Chain CEO | P1 | TODO |  |  |
| P1-BOSS-05 | Legacy Trial | P1 | TODO |  |  |
| P2-BOSSRUSH-01 | Boss Rush | P2 | TODO |  |  |
| P1-I18N-01 | DE/EN completeness check | P1 | TODO |  |  |
| P1-A11Y-01 | Accessibility pass | P1 | TODO |  |  |
| P2-LOCK-01 | Lock screen | P2 | TODO |  |  |
| P2-WIDGET-01 | Widgets | P2 | TODO |  |  |
| P2-CLASSIC-01 | Classic Shop mode | P2 | TODO |  |  |
| P3-3D-01 | 3D diorama | P3 | TODO |  |  |
| P3-PET-01 | Pets | P3 | TODO |  |  |
| P0-QA-01 | Phase 10: QA, docs, release | P0 | TODO |  |  |
