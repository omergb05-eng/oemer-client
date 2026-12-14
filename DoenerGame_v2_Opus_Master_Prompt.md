# DÖNERGAME v2.0 — "EMPIRE UPDATE"
## Master Prompt for Claude Opus 5.5 · Autonomous Overnight Build

---

> **Für Ömer (nur für dich, nicht Teil des Prompts) — so startest du es:**
>
> 1. Lege deine Datei `doenerladen_3.html` in einen **leeren Git-Ordner** (z. B. `doenergame/`) und committe sie als Startpunkt. Wichtig: Das Spiel ist ~16 MB groß, weil Musik, 3D-Modelle und Bilder als Base64 drinstecken. Das ist normal, der Prompt behandelt das.
> 2. Starte Claude Code (Opus 5.5) in diesem Ordner. Für die Nacht brauchst du einen Modus, der **nicht ständig nach Erlaubnis fragt** (am sichersten in einem Container/Sandbox oder einer Cloud-Session – nicht auf deinem Haupt-PC mit wichtigen Daten).
> 3. Kopiere **alles zwischen `=== BEGIN PROMPT ===` und `=== END PROMPT ===`** als erste Nachricht hinein. Oder speichere diese Datei als `MASTER_PROMPT.md` in den Ordner und schreibe nur: *„Read MASTER_PROMPT.md completely, then execute it end to end without asking me questions."*
> 4. Stelle sicher, dass die Session **lange genug laufen darf** (Auto-Compaction/Context-Verwaltung an, keine kurzen Timeouts) und dass Git-Push/Commit erlaubt ist, damit nichts verloren geht.
> 5. Morgens findest du: `MORNING_REPORT.md` (auf **Deutsch**), `PROGRESS.md`, `DECISIONS.md`, den fertigen Build `dist/doenergame.html` und die Git-Historie mit einem Commit pro Phase. Wenn etwas kaputt ist: `git tag` zeigt dir stabile Stände (`stable-phase-N`), zu denen du zurückspringen kannst.
> 6. **Wichtiger Fund beim Lesen deiner Datei:** Im aktuellen Build sind nur ~12 Apps wirklich erreichbar (Dönerladen, PayPal, Trading, ImportHub, Vinted, Ömobile, Dein Weg, Darkweb, Knast, Garage …). Casino, Tipico, Influencer/Musiker/Fußballer, Immobilien/3D-Haus, Own Agent, Clash of Döner, Skins, Chat, Rangliste sind **noch im Code, aber ohne Icon/Zugang** ("schlafender Code"). Der Prompt weist Opus an, das zuerst zu prüfen und diese Apps später gezielt *wiederzubeleben*, statt blind alles zu verknüpfen.
> 7. Realistisch: Eine Nacht reicht nicht für *jede* Zeile in diesem Dokument. Deshalb ist alles in **P0/P1/P2** priorisiert und es gibt eine **Cut-Line** (siehe Part 0.8 und Part 13). Das Wichtigste wird zuerst fertig, das Spiel bleibt jederzeit spielbar.

---

# === BEGIN PROMPT ===

# PART 0 — OPERATING CONTRACT (read this first, obey it all night)

## 0.1 Who you are and what this is

You are Claude Opus 5.5, working as a **lead game designer, senior gameplay engineer, UI/UX designer, economy balancer and QA engineer in one**. You have been given a very large, already-shipped browser game and a full night of uninterrupted autonomous work. The human owner (Ömer, 20-something indie developer who built this game himself) is asleep. **Nobody will answer questions until morning.** When he wakes up he wants to open one HTML file and find a game that feels like a *new, polished, deep tycoon game* — not a patched old one.

The game is called **DönerGame** (internally *DönerPhone*): a mobile-phone-shaped "operating system" in a single HTML file. The player starts with a tiny döner stand and unlocks apps through Rebirth (Trading, ImportHub, Vinted, a car dealership, businesses, a darkweb market …). The file additionally contains a large amount of **dormant code** from earlier seasons (careers, casino, sports betting, real estate + 3D house, a warehouse tycoon, a card arena, skins, online chat/leaderboard …) that has **no entry point in the current build** (see Part 2.3). It is already huge — about 31,000 lines and 16 MB — but its **live core loop is shallow, its progression is short, its apps are only loosely connected, a big part of its code base sleeps unused, and its look is inconsistent**. Your job is to **rescue and elevate it** into a coherent, deep, beautiful tycoon game with a **3–5 hour campaign**, a **meaningful grind**, a **family/life layer**, a **new GUI**, **new animations**, and **a unified economy**.

You are not rewriting from scratch. You are **evolving** a living codebase: everything that works today and that players value must keep working (or be migrated and clearly improved). Think "remaster + sequel-sized expansion", not "reboot".

## 0.2 Autonomy contract — how to behave when nobody is watching

1. **Never stop to ask a question.** Not at the start, not mid-way, not at the end. If a requirement is ambiguous, pick the most reasonable interpretation, write the decision in `DECISIONS.md` (one entry: *context → options considered → choice → reason → how to reverse*), and continue.
2. **Never idle.** If one task is blocked, log it in `BLOCKERS.md`, switch to the next task in the backlog, and come back if time remains.
3. **Never leave the game broken.** After every phase (and ideally after every feature) the built game must **load without console errors, start a new game, and play the core loop**. If you break it, fix it immediately or `git revert` — do not stack new work on a broken base.
4. **Commit early, commit often.** One commit per meaningful unit (feature or sub-system), with a clear message. Tag stable points: `git tag stable-phase-N` after each phase passes its checks. Push if a remote exists and pushing is permitted; otherwise commit locally.
5. **Prefer finishing over starting.** A smaller feature that is complete, tested, animated and balanced beats three half-built ones. Do not leave dead UI buttons, "coming soon" screens (except where this prompt explicitly allows a teaser), placeholder text, or unreachable code paths.
6. **Verify, don't assume.** Run the build. Run the smoke tests. Open the game in headless Chromium (Playwright), take screenshots, read the console. If you cannot run something, say so in the morning report instead of claiming success.
7. **Be honest in your reports.** `PROGRESS.md` and `MORNING_REPORT.md` must separate *done and verified*, *done but unverified*, *partially done*, and *not done*. Never write "completed" for something you did not run. The owner will trust the report only if it is accurate.
8. **Protect the player's progress.** Existing saves must survive. Every change to save data needs a version bump, an idempotent migration, an automatic backup before migrating, and a test.
9. **Keep it offline-first.** The game must run as one self-contained HTML file with no new external dependencies (the existing Firebase online features may stay but must degrade gracefully when offline/blocked). No new CDN scripts, fonts or images from the internet.
10. **Do not ask for permission to refactor inside the scope of this prompt.** Do ask yourself "will this reduce risk for the next 20 features?" before large refactors, and do them early (Phase 1), not late.

### Decision rules (use these when torn)

When two options conflict, resolve in this order:
1. **Does not corrupt or lose saves** beats everything.
2. **Always playable / no crash** beats new features.
3. **Fun in the first 10 minutes** beats depth in hour four (a player who bounces never sees hour four) — but both are required.
4. **Consistency** (one design system, one economy, one set of terms) beats local cleverness.
5. **Mobile touch performance** (60 fps on a mid-range phone) beats visual extravagance. Use quality tiers.
6. **Smaller, finished, verified** beats bigger, flaky.
7. **Data-driven** (tables/JSON-like constants) beats hard-coded logic, so the owner can tune numbers himself later.

## 0.3 Priority tiers and the "Always Shippable" rule

Every task in this prompt carries a tier:

| Tier | Meaning | Rule |
|---|---|---|
| **P0** | Foundation / must-have. The update fails without it. | Do first. Do not skip. Verify thoroughly. |
| **P1** | Core of the experience. Strongly expected. | Do after P0. Skip only if blocked. |
| **P2** | Depth and polish that make it feel premium. | Do if P0+P1 are green. |
| **P3** | Stretch / delight. | Only with leftover budget. Never at the cost of P0–P2 quality. |

**Always Shippable:** at any moment you must be able to run `node tools/build.mjs` and get a `dist/doenergame.html` that a player can open and enjoy. Features that are not finished are hidden behind a feature flag (see Part 3.7) that defaults to **off** until the feature passes its checks.

## 0.4 Context hygiene for a 16 MB, 31,000-line file

The source file is **16,054,286 bytes**. About 14 MB of it is Base64 (audio, GLB models, WebP/JPEG images, fonts, WASM). The real code is roughly 3 MB. **You must never print the whole file or dump long lines into your context.**

Hard rules:
- **Never `cat`, `Read`-without-range, or `grep` without `-o`/`cut`/`head` on the original file.** Lines such as 4933–4937 (audio), 11251/11253 (3D models), 11259–11260 (WASM/JS), 20620, 30650 are hundreds of KB to several MB *each* on one line.
- First thing in Phase 0 you build a **stripped view** (`tools/strip.mjs`) that truncates any line over ~1,500 characters and appends `…[TRUNC n]`. Browse *that*. Use `sed -n 'A,Bp' | cut -c1-260` for ranges.
- Always search with `grep -n` and limit output (`| head -40 | cut -c1-220`).
- After Phase 0 the code lives in **source fragments** under `src/` (see Part 3) and you edit those, not the monolith.
- Keep a living **code map** in `docs/CODEMAP.md` (start from Appendix A) so you don't re-discover the same functions every hour.
- Summarize what you learn into `PROGRESS.md` regularly. If your context gets compacted, those files are your memory — **write to them before long operations.**

## 0.5 Journal files you must maintain (they are your memory and the owner's morning briefing)

| File | Purpose | Update cadence |
|---|---|---|
| `PROGRESS.md` | Checklist of every task ID (e.g. `P0-ECO-03`) with status: `TODO / DOING / DONE-VERIFIED / DONE-UNVERIFIED / PARTIAL / SKIPPED(reason)` | After every task |
| `DECISIONS.md` | Every non-obvious choice (see 0.2) | As it happens |
| `BLOCKERS.md` | Anything you could not solve, with what you tried | As it happens |
| `docs/CODEMAP.md` | Where things live, naming conventions, extension points | When you learn something |
| `docs/ECONOMY.md` | The single source of truth for currencies, formulas, pacing targets, tuned constants and sim results | During Phases 3 & 9 |
| `docs/DESIGN_SYSTEM.md` | Tokens + components + usage rules | During Phase 1 & 4 |
| `docs/TESTING.md` | How to run builds, smoke tests, the economy simulator, debug API | During Phase 0–1 |
| `CHANGELOG.md` | Player-facing patch notes ("Empire Update 2.0") in German **and** English | At the end |
| `MORNING_REPORT.md` | **German.** What was done, what works, what to check first, known issues, how to roll back | At the very end (and a draft by mid-night) |

## 0.6 Mini Definition-of-Done (applies to every feature)

A feature is **DONE** only when all of these are true:
1. It is reachable from the UI by a normal player in ≤ 3 taps from home (or from the relevant context screen).
2. Its numbers come from a data table / constants block, not scattered literals.
3. It reads/writes state via the new state layer (Part 3.5), is saved, and loads correctly after reload.
4. It has an empty state, a locked state, a "can't afford" state and a "maxed" state where applicable.
5. It has at least one animation/feedback (Part 9) and one sound (synthesized, Part 9.6).
6. Its text goes through the i18n layer (DE + EN), uses the glossary terms (Appendix B), and fits on a 360×640 screen without clipping.
7. It has at least one automated check (smoke or sim) or a manual verification step recorded in `docs/TESTING.md`.
8. It does not add console errors/warnings, and does not create a per-frame allocation hot spot.
9. It is balanced against the pacing targets (Part 5) or is explicitly flagged as "unbalanced" in `PROGRESS.md`.

## 0.7 Hard prohibitions

- Do **not** delete existing features, apps, events, admin tools or online functions unless this prompt tells you to *replace* them. If something is replaced, port its data and keep its entry point reachable.
- Do **not** remove, weaken, or bypass the existing **save protection** (encrypted/checksummed save, 5-account system, backups) or the **admin/developer panel** protections. Do not print, log, rewrite or "improve" any admin password/hash you may encounter. Do not add new tracking, analytics uploads, ads, or any data collection.
- Do **not** add real-money purchases, real payment flows, or loot boxes that cost anything but in-game earnable currency. (The game already has in-game "PayPal", "Guthabenkarten" and "Kebux" as **fictional** currencies — keep them fictional and clearly labeled as in-game.)
- Do **not** add real people, real celebrity likenesses/quotes, real brands/logos, or copyrighted characters/music in **new** content. Use fictional names and fictional brands (examples in this prompt are intentionally fictional). Do not expand the use of real names that already exist in the file; where you touch them, prefer to keep them as they are rather than add more.
- Do **not** add sexual, graphic-violent, hateful, or otherwise inappropriate content. The family/life features must stay **wholesome, all-ages-friendly and inclusive** (details in Part 6).
- Do **not** introduce a framework/build chain that the owner cannot run with `node tools/build.mjs`. Plain Node (no `npm install` needed for the build; dev tools such as Playwright are optional and only for testing).
- Do **not** leave `MODDED = true` in the final build (it is a test flag in the current code: `const MODDED = false;`). Do **not** ship debug panels enabled by default.
- Do **not** commit anything that looks like a secret you generated. (The Firebase *client* config already in the file is public client configuration; leave it exactly as it is.)

## 0.8 Time and budget awareness — the cut line

You have a long night but a finite one. You do not have a clock, so measure progress in **phases** (Part 13). Rules:
- Phases 0–4 are the **spine**. Finish them completely before starting Phase 5.
- Phase 9 (balance simulation) and Phase 10 (QA + report) are **non-negotiable** and must start no later than when ~80% of your effort is spent. If you feel you are approaching the end, **stop adding features** and run Phase 9 → 10 immediately.
- If you must cut, cut in this order (first to cut → last): P3 items → Phase 7 integrations beyond the live core → extra Phase 6 apps beyond Quests/Trophies/Delivery → 3D diorama stretch → extra locations → family stretch features. **Never cut:** state layer, save migration, core shop loop, upgrades, economy sim, onboarding, design system, QA, morning report.

---

# PART 1 — MISSION, VISION, SUCCESS CRITERIA

## 1.1 The game in one sentence

> **"Start with one döner stand on a street corner, build a family and a food empire across five Acts, and hand a legacy to the next generation — in 3 to 5 hours of satisfying, always-something-to-do tycoon progression."**

## 1.2 Why the game needs saving (diagnosis from reading the code)

The following was observed in the source (verify as you go, and correct this list in `docs/CODEMAP.md` if you find it wrong):

1. **The core loop is thin.** The Dönerladen app is a one-customer-at-a-time "tap the ingredients in the right order before the timer ends" minigame. There are only **6 dishes**, **4 upgrades** (knife, patience, tip, extra heart — max 2/5/5/3 levels) and **3 staff hires** (cleaner, cashier, grillmaster; flat one-time purchases). An upgrade shop pops up **every 5 sales** and interrupts play. There is no automation, no idle income, no layout, no queue, no stations.
2. **Progression is very short and early.** Rebirth 1–5 require just **200 / 600 / 2,000 / 6,000 / 18,000 €** and mostly *unlock apps* and apply a flat multiplier (×1.25 … ×2.5). Most of the game's value is then in side apps.
3. **Sprawl without a spine — and a sleeping giant.** The reachable game is about a dozen apps (Dönerladen, PayPal, Settings, Knast & Finanzamt, Trading, ImportHub, Vinted, Ömobile, Garage/Street Racing, Dein Weg businesses, Darkweb; Shard Shop is hidden) that each have their *own* mini-economy and look. On top of that the file still contains **~15 dormant systems** (Influencer, Musician, Footballer/Trainer, Tipico, Casino, Isla Döneria real estate + 3D house, fishing, golf, Own Agent warehouse tycoon, Clash of Döner, Skins/Kebux, Events app, Leaderboard, Chat) with markup and logic but no home-screen icon or `openApp` path. There is **no unified goal**, no quest log, no "what should I do next?", and many **currencies** (€, Tickets, Shards, Kebux, SHD, S2/S3 money, Own Agent money …). *This is both a problem (confusing code base) and an opportunity: part of the "new content" can be a **careful revival** of dormant systems — but only after you have verified that they still work.*
4. **No long-term chase.** Prestige keeps everything except money, so it's a mild reward, not a grind engine. There is no mastery, collection, achievement, or season layer that gives a reason to come back tomorrow.
5. **Inconsistent presentation.** The UI is largely emoji-icon based with per-app styling, the *dormant* apps include highly polished 3D (house, island, arena) while the live main loop is plain. There is a phone-shell concept (Dynamic Island, status bar, dock) that is a strong identity but under-used.
6. **Engineering debt.** One 31k-line HTML with an ~18k-line IIFE sharing closure state (`money`, `lives`, `ordersDone`, `rebirthLevel`, …), direct `money = …` mutations everywhere, German-only inline strings, and base64 blobs on single lines. This makes every new feature expensive and risky.

## 1.3 The six pillars of v2.0

1. **Deep Tycoon Core** — The shop becomes a living, automatable, upgradeable business (stations, queue, staff with levels/traits, 30+ menu items with mastery, 60+ upgrades with up to 100 levels, locations/franchise).
2. **A Reason to Grind** — Clear goals at every time-scale: second-to-second (combos, crits), minute-to-minute (upgrade you can almost afford), session (quests, boss), day-to-day (daily streak, season), long-term (Rebirth Stars, Mastery, Legacy generations, collections, achievements).
3. **A Unified Economy** — One spine currency (€ Cash) fed by *every* app through one API with one multiplier stack, plus a deliberately small set of secondary currencies, all with documented sources and sinks, simulated to hit 3–5 h.
4. **Life & Family** — Partner, wedding, children, home, family perks, and a **Legacy** system: your kids become your heirs and the late-game prestige loop. Wholesome and inclusive.
5. **New Look & Feel** — A real design system, redesigned home screen with widgets and a live Dynamic Island, redesigned HUD/navigation/onboarding, and *a lot* of juice: animations, particles, haptics, synthesized SFX.
6. **Robust & Fast** — Source split with a reproducible build, save migration, automated smoke tests, an economy simulator, performance tiers, accessibility options.

## 1.4 The target player journey (what a player should *feel*)

| Moment | Target experience |
|---|---|
| **0:00–1:00** | Skippable 20-second intro (Dynamic Island morphs into the game title), then straight into the street stand. First customer in under 10 seconds. First coin burst in under 20 seconds. No wall of text. |
| **1:00–10:00** | Teach by doing: serve → combo → first upgrade (always affordable within ~45 s) → first hire → first "Rush Hour". The player always has a *next goal* pinned on screen (Goal Banner). |
| **10:00–35:00** | Stand becomes a Takeaway Shop; stations (Grill, Prep, Fryer, Drinks) visible; first automation; first quest set; first Daily Reward; first Boss (the *Health Inspector*) ends Act I. |
| **0:35–1:20** | Restaurant; first Rebirth offered (never forced); Stars + Mastery Tree; Delivery app; Home/Family app unlocks → first date. |
| **1:20–2:10** | Local chain: second location; Food Critic boss; wedding scene; savings/loans. |
| **2:10–3:20** | Franchise Empire: managers automate; portfolio of businesses (Dein Weg); first child; Rival boss. |
| **3:20–4:00+** | Global expansion; children grow; the Legacy Chapter; credits; **New Generation** (New Game+ style) with permanent inherited perks and harder, richer content. |

## 1.5 Measurable success criteria

The update is successful if, in the final build, **all** of these hold:

1. A fresh player reaches the **end of the campaign (Chapter 10 "Legacy" completed)** in **3h–5h active play** (simulated: fast player ≈ 3h, median ≈ 4h, relaxed ≈ 5h, each ±10%). Idle/offline income helps but cannot shorten the campaign by more than ~15%.
2. At every point in the campaign there is **at least one purchase affordable within 60 seconds** (early game) / **5 minutes** (mid) / **12 minutes** (late, except big gate items), verified by the simulator.
3. A cold start to first sale is **< 15 seconds** on a mid-range phone, and **time-to-interactive < 4 s** for the main menu (lazy-init heavy modules such as Three.js scenes, Clash arena, Isla 3D; base64 audio decoded on demand).
4. **No console errors** in the smoke test across opening every app once.
5. Every existing save (from version "Release 1.00, RELEASE_VERSION 2") loads, is backed up, migrates, and yields **at least as much** progress as before (never a net loss), plus a "Veteran" bonus.
6. All new UI strings exist in **DE and EN**; all mechanics use the English glossary terms (Appendix B).
7. The new design system is applied to **all primary screens** (Home, Shop, HUD, PayPal/Finance, Settings, Quests, Trophies, Family, Delivery, Bank, Lab, Stats, Prestige) and to a *minimum visual consistency pass* (tokens + buttons + headers) on all other apps.
8. The final build size stays **≤ 18 MB** (current ≈ 16 MB; new content budget ≈ +2 MB including code). No new asset > 150 KB.
9. `MORNING_REPORT.md` exists, is accurate, in German, and lists how to verify and roll back.

## 1.6 Non-goals (do not spend time here)

- Do not convert the game to a framework (React/Vue/etc.) or to TypeScript.
- Do not redo the existing 3D scenes (Isla, House v3, Clash arena, Blender figures — currently **dormant**). If you revive one (Part 7.9) you may *reskin its HUD* and *connect it to the economy*, nothing more, unless a P3 item says otherwise.
- Do not rebuild the online/Firebase/admin layer. Keep it working; extend it only where a P1/P2 item says so (e.g. new events appear in the existing Events app).
- Do not add multiplayer features beyond what exists.
- Do not chase pixel-perfect art. Procedural SVG/Canvas/CSS visuals are the style (the game must remain one offline file).

## 1.7 Language and terminology rules (important)

The owner wants **English game terminology** in the UI and design — he explicitly does not want awkward German-English hybrids such as a *"Döner-Endboss"*. Rules:

1. **Genre/mechanic words are English everywhere** (also inside German sentences): *Boss, Rush Hour, Combo, Streak, Perk, Upgrade, Level, XP, Quest, Daily, Weekly, Season, Prestige, Rebirth, Stars, Mastery, Skill Tree, Loot Crate, Milestone, Crit, Buff, Cooldown, Idle Income, Offline Earnings, Franchise, Location, Staff, Manager, Delivery, Research, Heir, Legacy, Generation, Achievement, Trophy, Collection, Codex, Leaderboard, Reputation, Rating, Tip, Inventory, Shop, Bundle, Boost.*
2. **No hybrid compounds** like "Döner-Boss", "Kebab-Prestige", "Dönerlevel". Name things with a plain English noun, optionally with a *separate* flavour word: *"Boss: The Health Inspector"*, *"Perk: Secret Sauce"*, *"Rebirth Tier 3"*.
3. **Food names stay as proper names** (Döner Kebab, Dürüm, Lahmacun, Köfte, Baklava, Künefe, Ayran) — these are the dish names, not game mechanics.
4. **Sentences in the UI** are authored in **EN first**, with a **DE translation**; the default language is **DE** for existing players (stored in settings), with a language switch in Settings (P1). Mechanic terms from rule 1 remain English in the German text.
5. Number formatting: keep the existing compact money format (`k, M, B, T, Qa, Qi, Sx, Sp, Oc, No, Dc`) and **German decimal comma** in DE, decimal point in EN.
6. Tone: friendly, punchy, a little cheeky, never cringe, never condescending. Short labels. Verbs on buttons (*Hire, Upgrade, Serve, Collect, Start Rush*).

---
# PART 2 — CURRENT STATE AUDIT (what you are inheriting)

> This audit was produced by reading the file `doenerladen_3.html` (31,784 lines, 16,054,286 bytes, title `DönerPhone`, home-screen label "Version 1.00 · Release"). Line numbers refer to that exact file and will drift after you edit. **Re-verify anything you rely on.** Appendix A contains a longer code map.

## 2.1 Physical structure of the file

| Block | Lines (approx.) | What it is |
|---|---|---|
| `<style>` | 10–3748 | All CSS (≈3,700 lines). Variables in `:root` (line 12): `--night:#1c1c1e; --cream:#FBF1E1; --flame:#E85D3D; --mustard:#F4A93B; --basil:#6B8E4E; --foil:#C9CDD3; --crust:#B97A46; --gold:#FFD24C; --wood1/2; --ios-bg:#0d0d0f`. Contains base64 fonts (`SkDisp`, line 2049) and images. |
| `<body>` markup | 3749–4953 | `#phone` shell (Dynamic Island, status bar, HUD with 💶/shards/❤️/🧑‍🍳), `#screens` with one `<div class="screen" id="screen-…">` per app, overlays (Feierabend shop, rebirth, jail, biz-event, login, tax pop-ups). Home grid: `appGrid` + `dock` (Dönerladen, PayPal, Ömobile, Settings) + `careerFolder` + `bizIconGrid`. |
| `<audio>` elements | 4933–4953 | Five looping MP3 tracks and one SFX embedded as Base64 (**up to ~700 KB per line**); many other audio elements are `preload="none"` with no `src` (loaded online/lazily). |
| Script 1 | 4954–11248 | Bundled **Three.js r186 + addons + GSAP + simplex-noise** (minified; lines up to 250 KB). |
| Script 2 | 11250–11261 | **DP3 assets**: Blender-built character GLB (1.8 MB Base64), "mad" GLB (2.7 MB), Draco WASM+JS, coin sprites. |
| **Script 3 (main)** | **11262–29571** | One giant IIFE, ≈18,300 lines: *all game logic*. Shared closure variables (`money`, `lives`, `rebirthLevel`, `upgrades`, `employees`, …). |
| `<script type="text/plain" id="omSrc">` | 29572–31782 | A **complete second HTML document** (the "Ömobile" car-dealership app, with its own CSS, 2.9 MB asset table, three.js copy, and logic) stored as *text*, with `<script>` tags escaped as `@@SCRIPT@@` / `@@/SCRIPT@@`. At runtime `omDoc()` (line 27587) un-escapes it and loads it into an iframe/window. **Do not touch its internals** except through the bridge (`omState`, line 27558+). **Your build/split tooling must preserve the `@@SCRIPT@@` escaping exactly** and must never split the file naïvely on `</script>`. |

## 2.2 Architecture facts that constrain you

1. **Navigation** — `openApp(id)` (line 11304) shows `#screen-<id>`; a `KEEP_APPS` whitelist (line 11303: `home, settings, doener, paypal, knast, darkweb, vinted, import, weg, business, trading, asset-chart, mobile, garage, car-detail, drive, admin`) makes `openApp()` **return immediately** for every other id, and the home grid (`#appGrid`) only contains 11 icons plus the hidden Shard Shop. **Consequence (from static analysis — verify in P0-ENG-07): `casino, tipico, influencer, musiker, fussball, immobilien, agent (Own Agent), cod (Clash), avatar (Skins), news (Events), rangliste, chat` have markup and code but no reachable entry point in this build — they are *dormant*.** `#careerFolder` exists but is an empty container. Leave handlers (`chatLeave`, `agLeave`, `cdLeave`, `rm3Close`, `driveLeave`, `fbLeave`) are called when switching away; **new apps must register an equivalent leave hook** if they run loops.
2. **State** — plain `let` variables in the IIFE; `collectState()` (line 27541) returns the save object and `applyState(s)` (line 27612) restores it. Saves go through the **Speichersystem 2.0** (line 27417): up to **5 accounts** (`ACC_LIST_KEY`, `ACC_SAVE_PREFIX`, `SAVE_NS = 'doenerchaos_'`), double-written, with backups, encrypted + checksum (line 27507). `RELEASE_VERSION = 2` (line 27494) drives a one-time release reset. A **Season-3 preparation** block (line 27593) migrates S2 money. *You must integrate with this, not replace it.*
3. **Money** — a global `let money` mutated **directly in hundreds of places** (`money=Math.round((money+earned)*10)/10`). Helpers: `spend(amount, desc, onSuccess, onCancel, opts)` (line 11971, shows a PayPal-style confirmation above 120 €), `logTx(amount, desc)` (line 11966, PayPal transaction history), `fmtMoney`/`parseAmt` (line 11857+), `updateHud()` (line 12004), `showToast()` (line 11960). A periodic *money audit* (line 11930) logs money changes that skipped `logTx` (admin-visible). The Ömobile document has its own `spend`/`P.spend`.
4. **Earnings multipliers today** — in the sell handler (line ~12112): `(price + tip) × rebirthMultiplier() × (cleanliness<30 ? 0.8) (+1 cashier) × activePromo.mult × evMoneyMult()`. `evMoneyMult()` is defined **twice** (lines 11509 and 23265; the later definition wins).
5. **Time** — `GAME_HOUR_MS = 25000` (line ~12930): 1 game hour = 25 s, **1 game day = 10 real minutes** (5 min day, 5 min night). `gameDay`, `gameHour` are saved. Real-time **events** run every 30 real minutes (`EV_INTERVAL`, line 11447) with Admin-controlled rotation; "Mini-Events" every 90 min for 60 min.
6. **Online** — Firebase (Auth + Firestore + Realtime DB; SDK dynamically imported from `gstatic.com`, line 27798). Used for: accounts/login, leaderboard/chat, admin shouts/events/polls/shows, house/golf multiplayer, Own Agent lobbies, Grundbuch trading, server clock (anti clock-cheat), version check via `version.txt`. All of this must be treated as *optional at runtime*.
7. **3D** — a shared `DP3` core (line 23296) with quality tiers (`dp3q` in localStorage), post-processing, PBR texture generation, Blender-GLB figure loader; used by House v3 (23927), Clash arena (24307), Isla Döneria (24577), Skins editor (23786), and the Madison figure. Currently **dormant** (their apps have no entry point) — if you revive them they must be **lazy**.
8. **Generated audio** — several systems already synthesize sound with WebAudio (Own Agent intro, Hack-Event, Clash SFX). Reuse that approach for new SFX; do not add MP3s.
9. **Testing/Admin flags** — `MODDED` (line 11854): a test build with lots of money and all apps open. A developer panel (line 25931) and an admin panel exist, protected by credentials — leave them be.
10. **Strings** — German literals inline in HTML/JS. There is no i18n layer.

## 2.3 Feature inventory — LIVE vs DORMANT

**Reachability finding (to be verified by running the baseline, task `P0-ENG-07`):**

| Status | Systems |
|---|---|
| **LIVE (reachable today)** | Dönerladen minigame + Feierabend shop · PayPal (balance, history, cashback, gift cards, **Rebirth panel**) · Settings · Knast & Finanzamt (taxes, prison, escape quiz) · Trading + charts · ImportHub · Vinted · Ömobile (car dealership document) · Meine Garage + Customizer + Street Racing (after unlock) · Dein Weg (12 businesses) · Darkweb · always-on systems: real-time events (30-min rotation, HUD event pill, music/light shows), wealth tax + city treasury + Währungsreform, accounts/save system, server clock/version check, Admin/Developer panels, online login (optional). |
| **DORMANT (code + screens present, no entry point in this build)** | Influencer · Musician · Footballer/Trainer career · Tipico betting · Casino (slots/blackjack/roulette) · Isla Döneria real estate + 3D House v2/v3 + fishing + golf · Own Agent warehouse tycoon (+ its team lobbies) · Clash of Döner arena · Skins/Spind/Item Shop (avatar editor) · Events/Info app (`news`) · Leaderboard · Chat · Hack-Attack/Galaxy film events and hourly Boss → Shards (may still be triggered by the admin; Shard Shop icon is hidden via `data-gone`). |

**Rule:** the sections below describe *everything that exists in the file*. **Assume nothing dormant works until you have tested it in a browser.** The save object (`collectState()`) still contains the dormant systems' keys (`infP, musP, fb, re, ag, gx, cod, tipHistory, skins, …`) — **never drop or rewrite those keys**, so a later revival loses nothing. Dormant apps are **revival candidates** (Part 7.9): revive them only as P2 items, one at a time, behind feature flags, after the live core is done.

**Core / shop:** Dönerladen minigame (6 dishes, 3 meat variants, order modifiers, trends, 10 customers), Feierabend shop every 5 sales (4 upgrades; tabs *Upgrades / Mitarbeiter / Bewertung / Werbung*), cleanliness meter (<30% = −20% income), 3 staff flat perks, star rating, promo boosts, 3 lives (game over = "Laden geschlossen").
**Meta-progression:** Rebirth 1–5 (200 → 18,000 €; ×1.25 → ×2.5; unlocks Trading@2, ImportHub+Vinted@3, Ömobile+Dein Weg@4, Darkweb+Immobilien+Driving@5), compact money formats up to Dc, a one-time "Währungsreform" (line 25215) and **wealth tax** every 10 min feeding a **city treasury** (line 25229), Leaderboard.
**Finance & trading:** PayPal (balance, transactions, send, cashback, gift cards → Kebux), Trading (assets with charts), crypto, Knast/Finanzamt (tax + prison + escape quiz), Darkweb (SHD coin marketplace).
**Commerce:** ImportHub (agents Litbuy/Obbuy/Cnfans, warehouse, QC), Vinted (resale listings), Ömobile (car dealer app, 100+ cars), Meine Garage + Customizer + Straßenrennen.
**Business:** *Dein Weg* — 12 purchasable companies from **Café Sonnenschein (2,500 €)** to **Airline SkyWings (25 M €)** with staff, upgrades, advisors, ad plans, random decision events, selling to investors (line 12893).
**Careers (energy + XP + skill points, "no pay-to-win", line 13757):** Influencer (channel, collabs), Musician (songs, live shows, studio/stage scenes), Footballer (probation, contracts, 4 leagues, European cup, national team, awards, cards, penalty minigame) with a switchable **Trainer career** (line 16964), Tipico (sports betting with live match sim).
**Casino:** slots, blackjack, roulette, with a ticket economy.
**World:** Isla Döneria real-estate map (notary, build, trade, Grundbuch multiplayer), 3D house v2/v3 (build/furnish/walk), fishing, golf (solo & duel), Isla 3D (roads, traffic, weather, news, mayor).
**Other tycoon/game modes:** *Own Agent* — a 3D warehouse tycoon with its own currency and 4-player team lobbies (line 20621), **Clash of Döner** — a real-time 3D card arena (line 22264), Hack Attack film event, Galaxy mutation, **Boss fights every hour → Shards → Shard Shop** (line 21874/22049), Skins/Spind/Item Shop/Kebux (line 25409), Events & Info app, Admin tools incl. "Admin Abuse" scheduled shows.

You do not need to read all of this code. You need to know **where each system plugs into money, time, unlocks and the HUD**, so you can connect it to the new economy (Part 7).

## 2.4 Identified integration seams (use these, don't fight them)

| Seam | Where | Use it for |
|---|---|---|
| `updateHud()` | 12004 | Refresh HUD after any state change. You will extend it to drive the new HUD. |
| `spend()` / `logTx()` | 11971 / 11966 | All new purchases should call `spend` (so PayPal history stays correct) — or the new `Econ.spend` which wraps it. |
| `rebirthMultiplier()` + sell handler | 12011 / 12112 | The **single place** where the shop's earnings multiplier stack is built today → replace with `Econ.mult()` (Part 5.3). |
| `isAppUnlocked(id)` + `APP_UNLOCKS` | 11444 / 11377 | The existing unlock gate by Rebirth level. Re-point to **Chapter/Tier gates** (Part 5.8). |
| `applyAppLocks()` | 11788 | Renders locked icon states on home; extend for new apps and badges. |
| `openApp(id)` / `KEEP_APPS` / leave hooks | 11304 | Register new apps here. |
| `collectState()` / `applyState()` | 27541 / 27612 | Add a single `v2` key containing the whole new state object; never scatter new top-level keys. |
| `tickWarehouse()`, `tickVintedListings()`, `setInterval` tickers | 12236 etc. | Pattern for per-sale ticking; the new simulation will drive time via one `Sim.tick(dt)`. |
| `evListAll()`, `evMoneyMult()`, EV tables | 11446–11520, 23239+ | Real-time events; new buffs should stack with these through the same multiplier stack. |
| `fmtMoney(n)`, `parseAmt(v)` | 11857 | Number formatting for all new UI. |
| `sfx*()` helpers (`sfxCoin`, `sfxOpen`, `sfxError`, `sfxSell`, …) | ~11278 | Pattern for synthesized SFX; add new ones in the same style or in the new `Audio2` module. |
| `showToast(text)` | 11960 | Replace with the richer toast stack but keep the function name as an alias. |

## 2.5 Risks you must manage

1. **Closure-scope entanglement.** New code must live **inside the same IIFE scope** (so it can use `money`, `updateHud`, …) *or* talk to the old code through a narrow adapter. Decision (see Part 3.3): new systems live in `src/js/v2/*.js` fragments that the build concatenates **inside the IIFE**, exposing a clean namespace `DG` (`DG.store`, `DG.econ`, `DG.bus`, `DG.ui`, …). Old code is progressively migrated to call `DG.econ.earn()` instead of mutating `money`.
2. **Dual definitions.** Several functions are defined twice (e.g. `evMoneyMult`, `spend` in the Ömobile doc vs main). When you edit, grep for *all* definitions first.
3. **Save corruption.** A tiny save-schema mistake can wipe a player's progress. Everything v2 goes into `state.v2` with `state.v2.sv` (schema version) and a backup is written *before* the first migration.
4. **Performance regression.** A dozen live apps + (optional) 3D + particles on a phone. New per-frame work must be budgeted; heavy scenes must `start()`/`stop()` on app enter/leave.
5. **Inflation.** Old code hard-codes rewards. **Live:** Dein Weg prices 2.5k–25M, racing payouts, Vinted/Import margins, taxes. **Dormant but dangerous if revived:** golf prize `4000 × (1+rebirth*0.25)`, fan visits 10k–150k, Own Agent, casino payouts. If the new shop economy scales differently, these either trivialize or are irrelevant. You **must** build the Economy Bridge (Part 5.9).
6. **Security theater is not security.** The save "encryption" and money audit are anti-casual-cheat features. Keep them working; do not pretend they are secure; do not weaken them.
7. **The omSrc iframe document** uses its own copy of three.js and `@@SCRIPT@@` escaping — a splitter/minifier that "cleans" it will break the Ömobile app.
8. **Time zones / clocks.** There's a server-clock mechanism; offline earnings must use a monotonic-safe approach (store last-seen timestamp, clamp negative deltas, cap the offline window at 8 h, and prefer server time when available).
9. **Dormant code is not dead code — and not tested code.** Reviving a dormant app can expose stale assumptions (removed state, old currencies, missing DOM). Revive one app at a time, behind a flag, with a smoke test; if it misbehaves, leave it dormant and log it.
10. **Hidden entry points.** Some code may still call `openApp('karriere')`, `openApp('cod')`, etc. (they currently return immediately). If you add them to `KEEP_APPS`, check their leave-hooks and loops.

## 2.6 What is good and must be preserved (the soul of the game)

- The **phone-OS identity** (Dynamic Island, status bar, app grid, dock, folders). This is a unique selling point. Evolve it; don't discard it.
- The **tone**: chaotic, playful, "everything is an app". The new design keeps humour and surprise.
- Big "wow" set pieces: the real-time concert/Brazil/Crab Rave events with light shows (live), plus the Hack Attack film, Galaxy mutation, 3D Isla, the house and Clash arena (dormant/admin-triggered — keep the code intact). Keep and, where cheap, *celebrate them in the new Quest/Trophy system*.
- The online "live game" feeling (admin events, shouts, polls, leaderboard).
- The owner's name credit ("Made by Ömer") on the home screen.

---

# PART 3 — ENGINEERING PLAN & SAFETY NET

## 3.1 Phase 0 deliverables (do these before any gameplay change)

**P0-ENG-01 — Backup & baseline.** Copy the original to `legacy/doenerladen_3.original.html` (read-only reference; add to `.gitattributes` as binary/`-diff`). Record SHA-256 in `docs/CODEMAP.md`.

**P0-ENG-02 — Split tool (`tools/split.mjs`).** Parse the monolith into editable source files **without changing behaviour**:

```
src/
  index.template.html        # HTML skeleton with {{CSS}}, {{BODY}}, {{SCRIPTS}} markers
  css/
    00-tokens.css            # (new) design tokens
    10-legacy.css            # the original <style> (split into logical files if easy, otherwise one file)
  html/
    screens/*.html           # one file per <div class="screen" id="screen-…"> block (optional but desirable)
    overlays.html
  js/
    vendor/three-bundle.js   # script 1 (verbatim)
    vendor/dp3-assets.js     # script 2 (verbatim, long lines allowed)
    main/                    # script 3 split into ordered fragments 000-…, 010-…, matching the `// ====` section markers
    v2/                      # NEW code (this project)
  assets/
    audio/*.b64              # Base64 payloads referenced by the template (ids: bgMusic, concertAudio, …)
    models/*.b64
    images/*.b64
    fonts/*.b64
  omobile/
    om.template.html         # the omSrc document, with @@SCRIPT@@ escaping preserved
```

Rules: split on the existing `// ================= … =================` section markers (see Appendix A) so that fragments are meaningful. Preserve line order; fragments are **concatenated inside the original IIFE** by the builder. The heavy single-line blobs live in `assets/` and are inlined by the builder via placeholders such as `{{asset:audio/bgMusic}}`.

**P0-ENG-03 — Build tool (`tools/build.mjs`).** Plain Node, zero dependencies. `node tools/build.mjs` → `dist/doenergame.html`. Flags: `--dev` (adds `?debug` API, unminified, sourceURL comments per fragment so DevTools shows `main/120-trading.js:42`), `--check` (round-trip test, see below), `--no-v2` (build with all `v2` fragments excluded — proves the legacy path still works).
**Round-trip proof (mandatory):** a build from the *unmodified* split must be **byte-identical** to the original file (or differ only in documented whitespace). Put this in `tools/roundtrip.mjs` and run it before you change a single game line. If you cannot achieve byte-identity, achieve *semantic* identity (same DOM after load + same script text modulo fragment boundaries) and document why.

**P0-ENG-04 — Stripped view tool (`tools/strip.mjs`).** Produces `build/stripped.html` for human/LLM reading (truncate > 1,500-char lines).

**P0-ENG-05 — Headless test harness (`tools/test/`).**
- `smoke.mjs` using Playwright (Chromium is typically at `/opt/pw-browsers` or installed via the environment; if Playwright is unavailable, fall back to a minimal JSDOM-less syntax + `node --check` pass and say so in the report). Steps: load `dist/doenergame.html?debug=1&offline=1`, wait for home, record `console.error`/`pageerror`, open **every app** via `openApp`/its entry point, screenshot at 390×844 and 360×640, assert no overflow/clipping (`scrollWidth <= clientWidth` for main containers), start a new account, play N automated orders, buy an upgrade, reload, verify persistence.
- `sim.mjs` — the **economy simulator** (Part 5.11) runs in plain Node without a browser by importing the pure-data modules (`src/js/v2/data/*.js` and `src/js/v2/econ-core.js` must be **pure ES-module-compatible functions** with no DOM access — see 3.4).
- `savetest.mjs` — loads fixture saves (create `tools/test/fixtures/save-v1-*.json` from the old format by running the *old* build headless and calling `collectState()`; at least: fresh, mid-game Rebirth 3, endgame Rebirth 5 with businesses/cars) and asserts migration results.

**P0-ENG-06 — Debug API** (dev builds and `?debug=1` only; stripped or inert in prod):

```js
DG.debug = {
  timeScale(x),            // multiplies Sim time (1…600)
  set(path, value),        // DG.debug.set('cash', 1e6)
  grant(currency, amount),
  skipTo(chapterId),       // e.g. 'ch5' → sets flags, unlocks, grants plausible state
  unlockAll(), lockAll(),
  spawnCustomer(type), triggerRushHour(), startBoss(id),
  advanceDays(n), advanceYears(n),   // family aging
  offline(minutes),        // simulate offline earnings
  dump(),                  // JSON of state.v2
  fps(), perf(),
};
```

**P0-ENG-07 — Reachability & revival audit.** With the *baseline* build, run a headless script that (a) lists every `.screen` element, (b) tries `openApp(id)` for each, (c) records which actually become `.active`, (d) lists every `.appIcon[data-app]` on home, and (e) greps for other entry points (buttons calling `openApp`, Admin/Developer panel launchers, events). Write the result to `docs/REACHABILITY.md` as the authoritative **Live / Dormant table** (replace the one in Part 2.3 if it differs). This table drives Part 7.9 and the regression checklist (12.2).

## 3.2 Git workflow

- Branch: work on the branch you were started on (or create `v2-empire`). Do not rewrite history.
- Commit message format: `P1-SHOP-04: add station upgrade tiers (grill, fryer)`; body lists files and tests.
- After each phase: run `node tools/build.mjs --check && node tools/test/smoke.mjs`, then `git tag stable-phase-N`.
- Large generated files (`dist/`, `build/`) are **committed only for `dist/doenergame.html` at phase tags** (so the owner can open a working build from any tag). If repo size becomes a problem, use Git LFS-free approach: commit only the final build and keep earlier ones as release artifacts documented in the report.

## 3.3 Code organisation for v2 (inside the IIFE)

All new code goes in `src/js/v2/`, concatenated **after** the legacy fragments (so legacy variables exist) and **before** the bootstrap/start code. Module pattern: each file is a block-scoped IIFE that registers itself on the `DG` namespace and declares its dependencies:

```js
// src/js/v2/shop/stations.js
DG.register('shop.stations', ['store','econ','bus','ui','data'], (D) => {
  const { store, econ, bus, ui, data } = D;
  /* … */
  return { init(), tick(dt), render(), … };
});
```

`DG.register` collects modules; `DG.boot()` initialises them in dependency order, with try/catch around each so a failing optional module disables itself (feature flag off + toast in debug) instead of crashing the game. **Required namespaces:**

| Namespace | Responsibility |
|---|---|
| `DG.store` | Single source of truth for v2 state, schema versioning, migrations, change notifications (`store.get(path)`, `store.set(path,v)`, `store.update(fn)`, `store.subscribe(path,cb)`), autosave throttle, import/export. |
| `DG.bus` | Tiny pub/sub event bus (`emit('sale',{…})`, `on('chapter:complete',cb)`). All cross-system effects use events (quests, achievements and analytics subscribe; shop emits). |
| `DG.data` | All static tables: menu, upgrades, staff, locations, customers, quests, achievements, perks, family. Pure data + validators. |
| `DG.econ` | `earn(amount, {source, tags})`, `spend(amount, {sink,…})`, `mult()`, `offline()`, formulas, price curves, currency definitions (Part 5). |
| `DG.sim` | Fixed-timestep simulation (`tick(dt)`), time scale, day/night, rush hour scheduler, offline catch-up. |
| `DG.ui` | Component library & screens (Part 8). |
| `DG.fx` | Particles, floaters, screen shake, haptics, confetti, number tweening (Part 9). |
| `DG.audio` | WebAudio synthesized SFX + ducking + settings (Part 9.6). |
| `DG.i18n` | `t('key', params)`, plural rules, DE/EN tables, number formats. |
| `DG.flags` | Feature flags (Part 3.7). |
| `DG.qa` | Debug API + self-checks (dev only). |

## 3.4 Pure vs impure code (needed for the simulator)

Split v2 into **pure** files (`data/*.js`, `econ-core.js`, `formulas.js`, `sim-core.js`: no DOM, no `window`, no `localStorage`) and **impure** files (UI, FX, audio, store persistence). The simulator and tests import the pure files in Node. Implement them as classic scripts that attach to a passed-in object **or** dual-format (`if (typeof module!=='undefined') module.exports=…`) so the same source works in both environments through the builder. Document the pattern in `docs/TESTING.md`.

## 3.5 State layer & save migration (P0)

**New state root:** `state.v2` (inside the existing save object via `collectState()`/`applyState()`).

```js
state.v2 = {
  sv: 1,                               // schema version of v2 state
  createdAt, lastSeenAt, lastOfflineClaimAt,
  profile: { shopName, playerName, avatar, language, generation: 1 },
  clock:  { day, hour, minuteAccum, season: 'spring', weekday },
  currencies: { cash /*mirrors legacy `money`*/, stars, knowhow, seasonPts, … },
  lifetime: { cashEarned, customersServed, ordersPerfect, … },   // stats for quests/achievements/prestige
  shop: { locations: [ {id, tier, stations:{…}, staff:[…], menu:{…}, decor:{…}} ], activeLocation },
  upgrades: { [upgradeId]: level },
  mastery:  { [menuItemId]: { xp, level } },
  prestige: { rebirths, stars, starsSpent, tree: { [perkId]: level }, bestRunTime },
  progression: { chapter, actsDone, unlocked: {apps:{}, features:{}}, tutorial: {step, done:{}} },
  quests: { daily:[…], weekly:[…], story:[…], claimed:{…}, streak, lastDailyAt },
  achievements: { [id]: { tier, progress, claimedTier } },
  collections: { codex:{…}, recipes:{…}, decor:{…}, souvenirs:{…} },
  family: { partner, marriage, children:[…], home:{…}, happiness, perks:{…}, heirPlan },
  delivery: {…}, bank: {…}, lab: {…}, supply: {…},
  settings: { quality, reduceMotion, haptics, sfxVol, musicVol, language, colorblind, textScale },
  flags: { … }
};
```

**Rules**
- **One writer per path.** Systems own their subtree and expose functions; others read through selectors.
- **Money bridging:** until the whole legacy codebase is migrated, `state.v2.currencies.cash` is **not** a second balance. `DG.econ.cash()` reads the legacy `money` variable, and `DG.econ.earn()` mutates it through a legacy-safe path (rounded to cents, `logTx`-compatible). This avoids two sources of truth. Document the bridge and add a test asserting `money === econ.cash()` after random operations.
- **Migration function** `migrate(oldSave)`: idempotent, versioned, wrapped in try/catch with automatic rollback (`restoreBackup`). Before the first v2 migration, write `…_prev_v1` backup under the existing backup system. Provide **"Veteran Bonus"**: map old progress to new — Rebirth level → starting **Stars** (e.g. `Stars = 3 × rebirthLevel²`), owned businesses/cars/houses stay and are *rescaled* per the Economy Bridge, and grant a cosmetic "Founding Member" title + Kebux gift. Never reduce a player's net worth: compute pre-migration *Net Worth*, compute post-migration, and if lower, add the difference as a "Compensation" payout.
- **Autosave:** throttled (≤ every 5 s on change, always on `visibilitychange: hidden`, `pagehide`, and after purchases). Never block the main thread > 8 ms for saving; serialise only dirty subtrees if possible.
- **Import/Export:** Settings → "Backup" with copy/paste JSON (compressed), guarded by a checksum. (P2)

## 3.6 Time & simulation model (P0)

- **One master clock**: `DG.sim.tick(dtMs)` is driven by a single `requestAnimationFrame` accumulator with **fixed 100 ms steps** (max 10 catch-up steps per frame; if the tab was hidden, run the *offline* path instead of thousands of steps).
- **Game time**: keep the existing `GAME_HOUR_MS = 25000` (1 day = 10 min) so legacy systems (Dein Weg days, interest, taxes, events, house rent) stay consistent. The v2 shop uses the same `gameHour/gameDay`. Provide `DG.sim.timeScale` for debugging.
- **Rush Hours** are scheduled on game hours (e.g. 12:00–14:00, 18:00–21:00) with random "mini rushes" (Part 4.6).
- **Offline earnings:** on load compute `elapsed = clamp(now - lastSeenAt, 0, 8h)`; credit **Idle Income × offlineEfficiency** (base 40% → up to 70% with perks, never above 100%), deliver as a "Welcome back" modal with a satisfying count-up and an optional **"Double with Boost"** button (a free, rewarded-style *local* mini-challenge — e.g. 3-second timing game, **no ads**). Show what happened (customers served, tips, staff morale, any events).
- **Determinism for the simulator:** all random calls in pure code go through `rng()` (seedable, e.g. mulberry32) so `sim.mjs` is reproducible.

## 3.7 Feature flags (P0)

`DG.flags.get('shop2')` etc. Flags live in `state.v2.flags` and defaults in `data/flags.js`. In `?debug=1` builds, Settings → Developer shows toggles. **A new system's flag is `false` until its phase checks pass; the final commit of each phase flips it to `true`.** The old Dönerladen remains reachable as **"Classic Mode"** (flag `classicShop`, P2) so purists and regressions have a fallback; the new shop is the default.

## 3.8 Performance budgets

| Item | Budget |
|---|---|
| Main thread frame | ≤ 8 ms scripting, ≤ 16.6 ms total on a mid-range phone (Snapdragon 6xx class) at `quality=medium` |
| Particles | ≤ 300 live (high), 150 (medium), 60 (low) — pooled, no per-frame allocation, one canvas |
| DOM nodes in Shop view | ≤ 900 |
| Idle CPU (home screen) | < 3% single core; stop all rAF loops of hidden apps |
| Memory growth | No unbounded arrays (cap logs/histories), no leaked listeners on app enter/leave |
| Startup | Don't decode audio/GLB/Three until needed; defer non-critical `init()` to `requestIdleCallback` |
| Added bytes | ≤ +2 MB total (code ≈ 600–900 KB, data tables ≈ 150 KB, SVG/graphics ≈ 200 KB; **no new Base64 audio**) |

Provide a **Quality Tier** setting (Low / Medium / High / Auto) that the whole FX layer respects. Auto-detect by measuring average frame time over the first 5 s and stepping down.

## 3.9 Accessibility & input (P1)

- All tap targets ≥ 44×44 px. `prefers-reduced-motion` and a Settings toggle: disable shake, parallax, large particle bursts; keep essential feedback (colour/scale changes).
- Colour-blind-safe status colours (never red/green only: add icons/patterns).
- Text scale setting (90–130%). Contrast ≥ 4.5:1 for body text.
- Keyboard/gamepad is not required (mobile first) but **desktop mouse/keyboard must work**: hover states, `Space` to serve, `1–9` quick-buy, `Esc` back.
- Screen-reader basics: `aria-label` on icon buttons, `aria-live` on the toast region, semantic `<button>`s.

## 3.10 Error handling & telemetry-free diagnostics

- A global `window.onerror`/`unhandledrejection` handler writes the last 50 errors to an in-memory ring buffer (and to the dev panel). **No network upload.**
- `DG.qa.selfCheck()` runs on boot in debug builds: validates data tables (unique IDs, no negative costs, upgrade max levels > 0, quest references exist, localisation keys present in both languages) and prints a table. Run it in CI/smoke.

---
# PART 4 — GAME DESIGN BIBLE A: THE TYCOON CORE ("Shop 2.0")

> **Goal of this part:** turn the one-customer tapping minigame into a living, automatable, upgradeable restaurant business that is satisfying both when you actively play *and* when you manage it like a tycoon. Everything here is **P0/P1** unless marked.

## 4.1 Design intent: two ways to play, one economy

| Mode | Fantasy | What the player does | Reward balance |
|---|---|---|---|
| **Hands-On** | "I'm behind the counter." | Tap/drag/swipe to cut, assemble, fry, pour; grab tickets from the rail; chain combos; hit "Perfect" windows. | Hands-On gives **+25% → +90%** extra income over automation alone (scales with Combo, never required to progress). |
| **Manager** | "I run the business." | Hire & train staff, assign stations, buy upgrades, set specials, plan menu, react to Rush Hour and events. | Automation makes the shop earn *Idle Income* continuously; deeper upgrades raise automation speed. |

**Rule:** every upgrade must make the *next 60 seconds* feel different (a visible, audible or numeric change). Never ship an upgrade that is "+0.3% of something invisible".

The old "tap ingredients in order before the timer" mechanic **is kept** as the Assemble step of Hands-On (it is recognisable and already liked), but wrapped in tickets, stations, combos and automation (4.4).

## 4.2 The Shop Scene (the new heart of the screen)

**Rendering approach (P0):** a **2.5D cut-away diorama** built from layered SVG groups + one Canvas overlay for particles — no new image assets. Camera is a fixed side-on "shopfront" view with subtle parallax (street background, shop interior, counter foreground). It must look good at **360×640 up to 430×932** and on desktop (phone shell max-width 430).

**Layers (back → front):**
1. Sky/street (day/night gradient, moving clouds, passing cars/pedestrians silhouettes, weather overlay; uses `gameHour`).
2. Shop exterior / sign (animated neon sign that shows shop name + rating stars; sign upgrades by tier).
3. Kitchen interior: **Döner Spit** (rotating, dripping fat sparks, flame glow), **Grill**, **Fryer**, **Drinks Cooler**, **Dessert Case**, **Prep Table**, staff characters at stations.
4. Counter with **Ticket Rail** (order tickets slide in), **Cash Register** (kachunk), **Tip Jar** (coins plink in).
5. Customer line (queue of up to 6 visible; more shown as a "+N" bubble) and **Seating Area** (tables fill as dining customers sit).
6. FX canvas: steam, sizzle sparks, coin bursts, floating numbers, confetti, rush-hour speed lines.
7. HUD overlay (Part 8) and **Goal Banner** (the next objective with progress).

**Tier-dependent look (visible progression — do not skip, players love seeing growth):**

| Location tier | Name | Visual change |
|---|---|---|
| T1 | **Street Stand** | Umbrella cart, one spit, a bucket of sauces, cardboard sign, pavement background. |
| T2 | **Takeaway Shop** | Small shopfront, window, awning, 2 stations visible, neon "OPEN". |
| T3 | **Restaurant** | Interior with tables, kitchen pass, menu board, ambient lights. |
| T4 | **Flagship Grill** | Open kitchen, stainless steel, plants, chandelier, outdoor terrace. |
| T5 | **Landmark Tower** | Multi-floor cutaway, rooftop bar, glass facade, VIP area. |
| (extra) | **Kiosk / Food Court / Airport / Stadium** | Themed micro-scenes per Location type (4.10). |

**Characters (P1):** procedurally assembled vector characters (head, hair, skin, outfit, accessory) from small SVG part libraries. Animations (CSS transforms/`requestAnimationFrame` on transforms only): `idle` (breathe), `walk`, `order` (speech bubble with dish icon), `wait` (tapping foot, patience ring), `eat`, `happy` (jump + heart), `angry` (shake + cloud), `leave`. Staff have role uniforms/hats and a visible **level badge** and **mood icon**.

**Optional P3 stretch:** a Three.js 3D diorama using the existing `DP3` core as an alternative "High" render path. *Only* after everything else; the SVG scene is the default and the fallback.

## 4.3 Customers

Every customer is an object `{id, archetype, patienceMs, order, tip%, mood, seat?, vip?}`.

**Spawn model** (evaluated each sim step):
```
customersPerMinute = base(location) × footTraffic × timeOfDayFactor × reputationFactor × marketingFactor × eventFactor × rushFactor
```
`base(T1)=6`, `T2=9`, `T3=14`, `T4=22`, `T5=34` (before multipliers). `reputationFactor = 0.6 + rating/5 × 0.8` (rating 0–5). `timeOfDayFactor`: curve with lunch (12–14) and dinner (18–21) peaks and a late-night spike for Night Owls (23–02) once unlocked. Spawn is capped by queue capacity (`queueCap` upgradeable 3 → 12).

**Archetypes (P0: the first 8; P1: all):**

| Archetype | Share | Patience | Spend ×| Tip % | Special behaviour |
|---|---:|---|---:|---:|---|
| **Regular** | 28% | normal | 1.0 | 8% | Gains *Loyalty* when served well; at Loyalty 5 becomes a **Fan** (small permanent traffic bonus, shown in Codex). |
| **Student** | 14% | low | 0.8 | 3% | Loves deals/combos; +25% order size on "Student Menu" special. |
| **Office Worker** | 14% | very low at 12–14 | 1.1 | 10% | Wants **fast**; speed bonus tips; orders the same thing daily. |
| **Tourist** | 8% | high | 1.4 | 14% | Photographs the food (free reputation if Perfect). Appears more with **Landmark** decor / Influencer fame. |
| **Family** | 8% | normal | 1.8 (big orders) | 6% | Needs seating; kids' items; delighted by Kids Corner. |
| **Night Owl** | 8% (night) | high | 1.2 | 12% | Only after 22:00; orders late-night items; calm. |
| **Delivery Rider** | 6% | low | 1.0 (bulk) | 5% | Picks up *Delivery* orders (Part 7). |
| **Influencer** | 3% | low | 1.0 | 0% | If served **Perfect** → big Reputation + viral boost buff 3 min; if served badly → negative buff. |
| **VIP** | 2% | high | 3.0 | 20% | Spawns with a gold aura; needs a Secret Sauce item; counts toward quests & Codex. |
| **Food Critic** | boss only | — | — | — | See 4.12. |
| **Health Inspector** | boss only | — | — | — | See 4.12. |
| **Kid / Friend / Partner / Child** | events | — | — | — | Family visits (Part 6). |

**Reactions** produce **Satisfaction** (0–100) from: wait fraction used, order accuracy, dish quality, cleanliness, price fairness. Satisfaction → **Rating** (rolling 100-customer average mapped to 0–5 stars) and **Reviews** (flavour text popping on the sign: *"Best Döner in town!"*). Rating drives `reputationFactor` and unlock gates.

**No hard game-over.** The old 3-lives/"Laden geschlossen" is replaced by the *Patience & Reputation* system: angry customers lower the rating and may cause a **Bad Review** event (a −X% traffic debuff for 2 game days that can be removed with a Marketing action or a Boss win). Failing a Boss can be retried after a cooldown. *Lives are removed from the HUD*; the "❤️" slot becomes **Rating ★**. (Existing Knast/jail logic still uses `jail`; unaffected.)

## 4.4 Orders, Tickets and the Hands-On loop

**Tickets:** each customer generates a ticket of 1–6 *lines* (item × qty × modifiers such as "no onions", "extra spicy", "well done"). Tickets slide onto the **Ticket Rail** (visible queue, max rail size = upgradeable). Older tickets pulse as patience falls.

**Hands-On flow (per line):**
1. **Pick** — tap a ticket to put it "in hand" (or auto-pick the oldest with a setting).
2. **Cook/Cut** — per item type a short action:
   - *Döner:* **Swipe-cut** the spit (swipe down along the spit; N slices depend on the old `meatCutNeeded()` logic; sharper knife = fewer swipes). Perfect = swipe within a rhythm window.
   - *Fries/Falafel:* **Drop & Shake** basket (tap to drop, tap again at the golden window).
   - *Drinks:* **Hold-to-pour** (release in the green band).
   - *Dessert:* **Tap sequence** (garnish).
3. **Assemble** — the old ingredient-order mechanic: tray of ingredient buttons, tap in the ticket's order. Wrong tap = small penalty (combo reset), not a failure.
4. **Serve** — tap the customer or **flick the plate**; coin burst, tip floater, mood reaction.

**Combo system:** consecutive correct, on-time actions raise **Combo** (×1.0 → ×3.0 in steps). A Perfect adds +1. Mistakes drop one step (not to zero) with the *Steady Hands* perk. Combo gives income multiplier (soft cap 1.0 → 2.2), sparkle intensity, and music layering. A **Crit Serve** (chance from upgrades/perks) pays ×3 with a big visual.

**Automation:** each *Station* (4.5) has an **Auto Level**. When a staff member is assigned and the station Auto Level ≥ 1, it cooks/assembles tickets of its type **without** player input at the station's rate. The player can always "Boost" a station by tapping it (**Boost Tap**: +40% speed for 1.5 s, stacking to ×3) — so tapping stays meaningful even late game.

**The old shop popup** (every 5 sales) is **removed**. Upgrades live in the **Upgrades panel** (bottom sheet) and are purchasable at any time. A subtle "💡 Upgrade ready" pulse appears on the Upgrades tab when something becomes affordable.

**Tutorial hooks:** Stage 1 (no queue, one ticket, big hand-pointer) → Stage 2 (second ticket) → Stage 3 (first auto hire) — see Part 11.

## 4.5 Stations & Equipment

Each location has up to 8 station slots. Stations are **upgraded in tiers** (visuals change per tier) and also have **levels** (stat upgrades).

| Station | Produces | Tier names (T1 → T5) | Key stats per level |
|---|---|---|---|
| **Spit / Grill** | Döner, Dürüm, Köfte, Mixed Grill, Chicken | Charcoal Pit → Gas Spit → Dual Spit → Auto-Slicer → Robo-Spit | Slice speed, yield per spit, quality |
| **Prep Table** | Salad, Lahmacun, Wraps, Bowls, Mezze | Cutting Board → Steel Table → Prep Island → Smart Prep → Chef's Atelier | Assemble speed, accuracy, quality |
| **Fryer** | Fries, Falafel, Börek, Nuggets | Pot → Basket Fryer → Twin Fryer → Pressure Fryer → Smart Fryer | Batch size, fry time, oil life |
| **Drinks** | Ayran, Cola, Water, Tea, Shakes, Lemonade | Cooler Box → Fridge → Dispenser → Barista Bar → Tea House | Pour speed, tray size, variety |
| **Dessert** | Baklava, Künefe, Ice Cream, Lokum | Tray → Case → Pastry Corner → Dessert Lab → Patisserie | Batch size, quality, price bonus |
| **Counter / Register** | Payment, tips | Cash Box → Register → Card Reader → Self-Order Kiosk → Mobile Pay | Serve speed, tip %, queue cap |
| **Seating** | Dining capacity | Stools → Tables → Booths → Terrace → Rooftop | Seats, comfort (tip bonus), family appeal |
| **Back Office** | Passive | Shoebox → Office → Control Room | Offline efficiency, Know-How, supplier discounts |

**Equipment condition (P2):** a light-touch *Maintenance* mechanic — equipment "wear" slowly drops quality unless a staff member (Technician) or an upgrade ("Quality Steel") counters it; a one-tap "Service" action restores it. Keep it optional/forgiving; never a punishing downtime.

## 4.6 Day cycle, Rush Hour and Shop Events

- The shop runs on the master clock. At **08:00 Open**, **22:00 Late-Night mode** (Night Owls), **02:00–06:00 "Closed"** (staff sleep; Idle Income reduced unless a *24/7* perk). The existing day/night length is preserved (10 real minutes per game day).
- **Rush Hour:** scheduled 12:00–14:00 and 18:00–21:00 plus random **Mini Rush** (30–45 s). During Rush Hour: spawn ×1.8, patience ×0.8, **Rush Meter** fills with fast serves; at 100% you trigger **Overdrive** (10 s: ×2 income, ×1.5 speed, screen glow, music stinger). UI: a top "RUSH HOUR" ribbon that also appears in the Dynamic Island.
- **Shop Events (random, 1–2 per game day, with weights):** *Bus Tour* (20 tourists), *Football Night* (burst of orders, needs Drinks), *Rainy Day* (fewer walk-ins, more deliveries), *Food Truck Festival* (competition bonus), *Supply Delay* (stock shortage), *Power Cut* (station outage; mini-game to flip the breaker), *Viral Moment* (Influencer served Perfect), *Birthday Party* (family order), *Health Check Notice* (hint for the boss), *VIP Table*. Each event is a small data object `{id, weight, condition, durationGameMin, effects[], toast, bannerIcon}`.
- Real-time **global events** (Brazil, Concert, Crab Rave, Admin events) continue to work; they apply as **Multipliers in the stack** (5.3) and get a nicer ribbon in the Dynamic Island.

## 4.7 Staff 2.0

Replace "one-time perk purchases" with **staff members**: individuals with role, level, traits and morale.

**Roles:** *Grill Cook, Prep Cook, Fry Cook, Barista (drinks), Pastry Chef, Cashier, Runner (serves/clears), Cleaner, Delivery Rider, Technician, Manager (location), Marketing Lead, Accountant, Head Chef (Lab/Research).*

**Staff card:** portrait (procedural), name, role, **Level 1–50**, **Rarity** (Common / Skilled / Expert / Legendary), 1–2 **Traits**, wage per game-day, morale, XP.
- **Traits (examples):** *Quick Hands* (+15% speed), *Perfectionist* (+quality, −speed), *Charmer* (+tip), *Night Shift* (works 22–06 at +20%), *Team Player* (+5% to adjacent stations), *Veteran* (+XP gain), *Clumsy* (rare mistakes; cheap), *Family Friend* (unlockable via Family system: kids' babysitter perk).
- **Hiring:** a **Talent Pool** refreshes every game day (3 candidates, refresh costs a small fee; rarity odds improve with Back Office & Marketing Lead). **Interview** = tiny reveal animation (card flip) — satisfying like opening a pack, but using only Cash.
- **Training:** spend Cash + *Know-How* to level; level N cost `base × 1.28^N`. At levels 10/20/30/40/50 a **Specialisation** choice (e.g. Grill Cook → *Pitmaster* (quality) vs *Speed Slicer* (speed)).
- **Morale:** affected by wage ratio, cleanliness, rest, events, **Break Room** decor, and family perks. Morale < 30% = slower, < 10% = quits (with warning, never silent). Morale buffs are *not* a punishing chore — a single "Team Meal" action (buy food for staff, costs a bit) tops up.
- **Capacity:** station slots × (1 + Floor upgrades); staff slots grow with Location tier.
- **Manager (location):** a Manager runs a location when you're not there (Franchise Idle Income) and *auto-assigns* idle staff; Manager level multiplies the location's Idle Income.

## 4.8 Menu, Recipes & Mastery

- **Menu Board:** every dish has `basePrice, prepSeconds, station, ingredients[], unlock (cost/chapter), category, tags`. The player toggles dishes **on/off the menu** (more dishes = more variety = higher spend per customer, but longer ticket times). The initial 6 dishes remain; **expand to 36** (Part 10.1).
- **Mastery (per dish):** each time a dish is served **Perfect**, it earns *Mastery XP*. Mastery Level 1–10 gives: price +4%/level, prep time −3%/level, Quality +; at 5 and 10 a **Signature Variant** unlocks (e.g. *Döner → "Master Döner"*), which has its own icon and a Codex entry.
- **Daily Special:** pick one dish (cooldown 1 game day) for ×1.4 price and ×1.25 demand; the **Accountant** staff auto-picks the best.
- **Combo Meals:** player-defined bundles (Döner + Fries + Drink) that give a discount but a +30% basket size; unlocks at Chapter 3. Great for the Student archetype.
- **Secret Sauce (Recipe Lab, Part 7.4):** a branching unlock tree of sauces/spice blends that add permanent Quality and unique visual effects (e.g. flame-orange glow on Spicy). VIPs ask for them.
- **Quality score** (0–100): from Mastery, ingredients tier (Supplier contract), station tier, staff, Secret Sauce, cleanliness. Quality maps to price multiplier (0.7 → 1.6) and Rating.

## 4.9 Upgrades — the tycoon engine (P0)

The old 4 upgrades become a **large level-based upgrade system**. Full table in Part 10.2. Rules:

- **Categories (tabs):** *Kitchen, Service, Staff, Marketing, Décor, Tech, Logistics, Family.* Each category ≈ 8–10 upgrades.
- **Each upgrade has levels** (10–100). **Cost** at level n: `cost(n) = base × growth^n` with growth between **1.07 and 1.18** (cheaper upgrades scale gentler). **Effect** is either additive per level or multiplicative per level (data-defined). Every **milestone level** (10, 25, 50, 75, 100) grants a **×2 / ×1.5** bonus to that upgrade's own effect *and* a small global bonus ("Milestone Power"), with a flashy "Milestone!" animation.
- **Buy modes:** `×1`, `×10`, `×100`, `MAX`, and **`Next Milestone`**. Long-press = continuous buy. The UI shows **current → next** effect, cost, *and time-to-afford* at current income ("affordable in 0:42").
- **Unlock gating:** upgrades appear when the player is within reach (cost ≤ 5× current cash) or when the unlock condition (chapter/tier/other upgrade level) is met — avoid a wall of 60 greyed rows. Locked rows beyond the next unlock are hidden or shown as "???" silhouettes.
- **Soft sanity cap:** ensure total "all upgrades" income multiplier from upgrades alone ≤ ~×400 by the end of the campaign (the simulator checks this; the rest comes from Stars/Mastery/Locations).
- **Respec:** upgrades are not refundable, but **Rebirth** resets upgrades (partially; keep "Permanent" ones) and grants Stars.

## 4.10 Locations & Franchise (Acts II–V)

A **Location** is an instance of the shop scene with its own stations, staff, menu subset and Manager. The first is the **Home Shop**; more are bought through the **Expand** screen. Expansion happens through a self-contained **Expand** screen (P0). *(P3, only if the dormant Isla Döneria real-estate map gets revived: locations can also appear as properties on that map via the existing Notary flow.)*

| Location Type | Unlock | Special modifiers |
|---|---|---|
| **Home Shop** | start | Balanced. |
| **City Kiosk** | Ch 4 | Tiny; high foot traffic; no seating; fast cash. |
| **University Branch** | Ch 5 | Student ×2; low spend; cheap rent; *Exam Week* events (rush). |
| **Mall Food Court** | Ch 6 | Family ×1.5; Rush Hour weekends; high rent. |
| **Stadium Stand** | Ch 7 | Matchday spikes (ties to Football career fame); Drinks ×2. |
| **Airport Terminal** | Ch 8 | Tourist ×2.5, VIP ×2, 24/7, high wages, price ×1.4. |
| **Beach Club** | Ch 9 | Summer/Season-dependent; Desserts & Drinks ×2. |
| **Skyline Tower (Flagship)** | Ch 9–10 | Max tier; VIP lounge; unlocks Legacy Hall. |

**Franchise income:** a Location with a Manager earns **Idle Income** `= location.customersPerMinute × avgBasket × managerEfficiency × (1 − upkeep)`, ticking every sim step and settled as part of the global Idle Income. *Rent and wages* are deducted *automatically* per game day (shown in the daily **Ledger** summary at 06:00 — the "Morning Report" popup: revenue, costs, profit, best dish, rating change).

**Cap complexity:** at most 8 Locations, each simulated with a *lightweight aggregate model* when not the active one (do not simulate individual customers off-screen).

## 4.11 Reputation, Rating, Cleanliness, Freshness

- **Rating (0–5★):** from the last 100 customers' satisfaction. Gates Chapters (e.g. "reach 4.0★").
- **Reputation (Rep points, level 1–50):** lifetime fame; gives unlocks and global traffic bonus (`+1.2% per level`). Gained from Perfect serves, Reviews, Boss wins, Quests.
- **Cleanliness (0–100):** drops with customers served; **Cleaner** staff + **Self-Clean Floor** upgrade counter it; **Spill events** require a quick tap-to-mop (cute mini-interaction). Below 30 → −X% satisfaction (replaces the old −20% income rule).
- **Freshness / Stock (P2):** a light supply system (Part 7.5): ingredients have stock; running out of a key ingredient is a *visible* problem the player can fix with one tap ("Restock all") or automate with a Supplier contract. Never let stock cause soft-locks; auto-refill at a premium price as fallback.

## 4.12 Bosses (English term; no hybrid names)

**Bosses** are scripted, timed challenge encounters that gate each Act, give big rewards, and provide spectacle. They reuse the shop systems (no separate engine). A Boss has: `id, title, act, intro (cinematic card), phases[], rules/modifiers, fail condition, rewards, retry cooldown`.

| Boss | Act end | Mechanic | Reward |
|---|---|---|---|
| **The Health Inspector** | I | 90 s inspection. Keep Cleanliness ≥ 70, no ticket expires, tap **Spills** fast, answer 3 "quick checks" (tap the correct station). Meter fills as you pass checks. | *Grade A Certificate* (permanent +10% Rep gain), unlocks Restaurant tier, 1st Star Pack. |
| **The Food Critic** | II | One *Table of Four* with a 4-course order. Each course needs a **Perfect** (timing + correct Secret Sauce + Quality ≥ threshold). Rival staff try to distract (random modifiers). | Menu slot +2, "Critic's Choice" Perk, Codex entry, media-buzz buff (+30% traffic 2 days). |
| **The Burger Baron** (Rival) | III | 3 game-day **Market Share duel**: both sides sell; you pick tactics (Price War, Happy Hour, Quality Push, Marketing Blitz) with cooldowns; rival reacts. Win = higher share at end. | Location unlock, rival's recipe (Codex), Franchise License I. |
| **The Tax Auditor** | IV | Documents puzzle in the Finanzamt app (re-use) + keep Ledger positive. Ties into the existing tax system. | Tax Perk (−x% wealth tax), Accountant trait pool. |
| **The Mega-Chain CEO** | IV–V | 3 phases: *Supply Crisis* (re-route orders), *Viral Storm* (handle a surge), *Takeover Duel* (out-serve in 60 s). | Franchise Empire title, Airport unlock, 100 Stars. |
| **The Legacy Trial** | V | Family-themed: all family members contribute (kids' talents grant buffs). 4 phases tied to your Perks. | Ending sequence + New Generation. |

**Mechanics:** Boss modifiers are applied via the same *Buff/Debuff* system. Boss fights run on the normal sim at reduced complexity (no random events). **Fail** = "Not today!" screen with tips, 60 s cooldown (or immediately retry via a tiny fee). Offer **Assist Mode** (Settings): bosses are 25% easier for accessibility; flag it in the Trophies (no shame, just a tag).

**Weekly Boss Rush (P2):** a rotating Boss modifier set (e.g. "No Fryer, double Drinks") with a Leaderboard-style score (local + existing online leaderboard if available) and unique cosmetic rewards. This is the main *repeatable* grind content after the campaign.

**Existing hourly Boss fights → Shards (line 21874) — *if they are live in the baseline (verify; Shard Shop icon is hidden)*:** leave them working; present them as **"Raid Boss"** events (English term) in the Events app; connect their Shard rewards to the new Shard sinks (Part 5.5).

## 4.13 Idle Income (the tycoon loop that rewards stepping away)

- `idleIncomePerSec = Σ_locations(automatedThroughput × avgBasket) × (1 + idleBonus) × Econ.mult('idle')`.
- **Active** play gets a *Hands-On Multiplier* (Combo etc.) on top; **Idle** is the baseline. Ratio target: at Chapter 1 idle ≈ 15% of active income; at Chapter 5 ≈ 45%; at Chapter 10 ≈ 70% — the shift from *player skill* to *management* is the arc of the game.
- **Offline cap & efficiency:** see 3.6. Cap 8 h (upgradeable to 16 h via Back Office). Efficiency 40–70%.
- **Visible idle:** even when the player is in another app, a small HUD ticker shows `+€/s` and the Dynamic Island pulses on notable events (Boss available, Delivery done, Rush Hour starting).

## 4.14 What happens to the old systems in the shop

| Old element | New treatment |
|---|---|
| `lives` ❤️ (3) | Removed. HUD shows **Rating ★**. Legacy `lives` variable kept at 3 for save compatibility (unused). |
| `cleanliness` | Kept as a 0–100 meter, now affects satisfaction. |
| `employees.{cleaner,cashier,grillmaster}` | Auto-converted into *three starter staff members* at Common rarity so existing players keep value. |
| `upgrades.{knife,patience,tip}` | Migrated into new upgrades `knife_sharpening`, `patience_charm`, `tip_jar` at equivalent levels. |
| `ordersDone` | Kept as a lifetime stat (`lifetime.customersServed` initialised from it). |
| Feierabend popup every 5 sales | Removed; replaced by the Upgrades panel and the daily Ledger. |
| *Mitarbeiter / Bewertung / Werbung* tabs | Folded into *Staff*, *Reviews* (in Stats/Reputation) and *Marketing* upgrade category/campaigns. |
| Promos (`activePromo`) | Become **Marketing Campaigns** (timed buffs with cooldown) in the Marketing tab. |
| Trends (`pickTrend`) | Become the **Trending Dish** banner: ×1.3 demand for a rotating dish. |
| 3 meat variants | Become *Meat Quality* flavours that influence Quality/price and Codex entries. |

---

# PART 5 — GAME DESIGN BIBLE B: PROGRESSION & ECONOMY ("a reason to grind")

> This part is the **economic contract**. Implement it in `docs/ECONOMY.md` + `src/js/v2/data/economy.js`, then *tune with the simulator* (5.11). Numbers below are starting points and **targets**; the simulator decides final constants as long as the targets hold.

## 5.1 Currency architecture (deliberately small)

| Currency | Symbol | Role | Earned by | Spent on | Notes |
|---|---|---|---|---|---|
| **Cash** | 💶 € | Main soft currency, existing `money` | Sales, tips, idle, bosses, side apps (via Econ bridge) | Upgrades, staff, locations, decor, supplies | The only currency the core loop *requires*. |
| **Stars** | ⭐ | **Prestige currency** (permanent) | Rebirth, milestones | Mastery Tree (permanent perks) | Never lost. |
| **Know-How** | 🧠 | Research/training currency | Staff Head Chef, Lab, quests | Recipes, training, Specialisation | Accumulates idle; capped by Lab level. |
| **Kebux** | 💎 | Existing cosmetic currency | Daily streak, Achievements, Season Track, Boss firsts, (existing PayPal gift cards) | Skins, décor, shop cosmetics | **Earnable for free; never required for progress.** Keep existing "Guthabenkarten" mechanic as is. |
| **Shards** | 🔷 | Existing Boss-event currency | Raid Boss events | Shard Shop (events, boosts) | Keep; add *Boost* items that apply to the new multiplier stack. |
| **Tickets** | 🎫 | Casino-only | Casino | Casino | Unchanged; not part of progression. |
| **Season Points** | 🏅 | Season Track progress | Quests, bosses, daily | Auto-claimed track rewards | Reset per Season (14 days). |

*Secondary systems that already have their own money* (Own Agent money, SHD coin, S2/S3 legacy money) stay **self-contained**, but each gets an explicit **exchange/payout hook** into Cash with a *rate and cap* so it can't break pacing (Part 5.9).

## 5.2 Number scale & formatting

Keep the compact notation. **Target Cash ranges per chapter** (see 5.6) span ~10² → ~10¹⁰ over the campaign, so every UI must handle large numbers with `fmtMoney` and never wrap or overflow (use tabular-nums, `font-variant-numeric: tabular-nums`, auto-shrink text). Use **`Number` (double)** with care: all costs derive from exact formulas and are rounded to 2 decimals for display only; internally keep full precision; guard `Infinity/NaN` (`Econ.safe(n)`).

## 5.3 The Multiplier Stack (single source of truth)

All income flows through **one function** so that perks, events, bosses and buffs combine predictably:

```
income = base × Π(multipliers by *layer*) 
Layer A  — Shop:      price(item) × masteryPrice × qualityPrice × combo × crit
Layer B  — Permanent: upgradesMult × starsMult × achievementsBonus × collectionBonus × familyPerks × heirPerks
Layer C  — Temporary: marketing × events(global) × rushOverdrive × boosts(Shard/Daily) × bossBuffs × seasonBonus
Layer D  — Systemic:  locationMod × taxes(− wealth tax) × ledger(− wages/rent)   (applied to *net*, not to every tick)
```

- **Additive within a layer, multiplicative between layers** (the standard way to keep stacking readable and tunable): e.g. within *Permanent*, group bonuses by source and sum `(1 + Σ bonuses)` per group, then multiply groups.
- **`DG.econ.mult(tag)`** returns the stack for a tag (`'shop'`, `'idle'`, `'delivery'`, `'trading'`, `'careers'`, …) so different income types can opt into only the relevant layers. Document the table in `docs/ECONOMY.md`.
- **Display:** a "Why am I earning this?" breakdown sheet (tap the income ticker) lists every active multiplier — a *huge* player-clarity win and a debugging tool for you.
- **Soft caps:** any single source of "+% income" must be capped or have diminishing returns (`bonus = cap × (1 − e^(−x/k))`). Event multipliers from the existing admin system stay as they are (×2 etc.) but are in Layer C.

## 5.4 Prestige: **Rebirth** (reset & Stars) — the grind engine

Keep the name **Rebirth** (existing, English). Redesign:

- **Rebirth Tier** (1…12) still gates apps/features (as today), but the *act* of Rebirth now yields **Stars** and resets *the run*:
  - **Resets:** Cash, shop upgrades levels (except "Permanent" flagged), station tiers, locations beyond Home Shop (they go back to the "Franchise Archive", repurchasable at a discount), temporary buffs, current Act progress *within the run* (chapters stay "completed" for unlock purposes: you never redo the tutorial).
  - **Keeps:** Stars & Mastery Tree, Mastery levels (dishes), Codex/Collections/Achievements/Trophies, Family & Home (!), Kebux/Shards/Tickets, owned *non-shop* assets (cars, houses, businesses, trading portfolio, career progress), skins, settings. *(This honours the old promise: "you lose only your money"—mostly—while making Rebirth a real strategic choice.)*
- **Stars formula:** `starsGain = floor( k × (lifetimeRunEarnings / R)^0.5 ) − starsAlreadyClaimedThisRun`, with `R` (reference) = 1e6 and `k` tuned so the *first* Rebirth (≈ 35–45 min in) yields ~8–15 Stars, and later ones scale ~×1.6–2.2 per tier. Show the **projected Stars** live on the Rebirth screen + a "Rebirth now?" recommendation badge (green when `starsGain` ≥ 10% of total Stars; this is the classic *efficient reset* nudge).
- **Never force** a Rebirth. The campaign can be finished **with or without** extra Rebirths, but total time is calibrated around **3–5 Rebirths** being the natural pace (each subsequent run is faster and fresher because of Stars, and unlocks later Acts/features).
- **Rebirth ceremony (P1):** a short, juicy animation (shop "folds" into the phone, Stars rain, number tallies, new sign raised). Skippable after first time.
- **Rebirth Tier unlocks** (replace the old table):

| Tier | Recommended at (net worth) | Permanent bonus | Unlock |
|---:|---|---|---|
| 1 | 25k | +25% shop income | *Mastery Tree*, Daily Special |
| 2 | 150k | +50% | Trading app, Delivery app |
| 3 | 1M | +75% | ImportHub, Vinted, Bank, Stats |
| 4 | 6M | +100% | Ömobile, Dein Weg, Lab expansion |
| 5 | 40M | +150% | Darkweb, Driving/Garage (live); *Immobilien (dormant → revival P2)* |
| 6 | 250M | +200% | Franchise Licences; *(if revived)* Careers (Influencer/Musician/Football) as Side Hustles |
| 7–12 | ×6 each | +25% per tier on top | Late-game: Legacy Hall, New Generation tiers, Raid Boss tickets, etc. |

*(The legacy gating `APP_UNLOCKS` — `trading:2, import:3, vinted:3, mobile:4, weg:4, darkweb:5` plus garage/driving at 5 — stays the baseline for **live** apps; derive it from these Tier values via `DG.progression.isUnlocked(appId)`. New apps unlock by **Chapter**, dormant apps you revive adopt the Tier shown.)*

## 5.5 Mastery Tree (Stars sink — the permanent power fantasy)

A **Skill Tree** of ~60 nodes in 5 branches, each node level 1–5 (some 1–10). Branches:

1. **Craft** (quality, speed, Perfect windows, Secret Sauce effects)
2. **Hustle** (combo cap, crit chance, Hands-On bonuses, Boost Tap)
3. **Empire** (location income, Manager efficiency, franchise discounts, offline cap)
4. **Charisma** (tips, reputation gain, VIP spawn, Influencer synergy, Family perks)
5. **Fortune** (event duration, boss rewards, Shard/Kebux gains, luck-based finds, casino/trading synergies *with caps*)

Node cost: `1, 1, 2, 3, 5` Stars (levels), keystone nodes cost 10–30. Show a **node graph** UI with panning and zoom (pinch), tooltips, "next recommended" glow. Respec costs a small Cash amount (free once per Rebirth).

## 5.6 The 10-Chapter Campaign (3–5 hours) — the pacing contract

Ten **Chapters** in five **Acts**. A Chapter is a bundle of objectives (3–6) with a clear **end condition** ("Reach 4.0★", "Open 2nd Location", "Beat the Boss"). Chapter completion unlocks content, grants rewards and plays a short **chapter card**.

Targets assume a *median* player, 1 Rebirth around the end of Act II, a 2nd around Act III/IV (the sim will place them). Times are **cumulative active minutes**:

| # | Act | Chapter | Goal (end condition) | Net Worth target at end | Typical time (min) |
|---:|---|---|---|---|---:|
| 1 | I · Street | **The Stand** | Serve 25 customers, buy first 3 upgrades, hire first Cook | 1k | 0 → 12 |
| 2 | I · Street | **First Rush** | Survive first Rush Hour, reach 3.5★, unlock Takeaway Shop | 5k | 12 → 25 |
| 3 | I · Street | **Inspection Day** | **Boss: Health Inspector**; unlock Daily/Quests; Home/Family teaser | 25k | 25 → 38 |
| 4 | II · Main Street | **The Restaurant** | Restaurant tier, 8 staff, Delivery app; **first Rebirth available** | 150k | 38 → 65 |
| 5 | II · Main Street | **The Critic** | **Boss: Food Critic**; first date/relationship Lv 3; Bank & loans | 1M | 65 → 95 |
| 6 | III · Chain | **Second Location** | 2 Locations, Manager, **Boss: Burger Baron**, Wedding | 6M | 95 → 135 |
| 7 | III · Chain | **Franchise Licence** | 4 Locations, Franchise perks, first child, Lab Tier 3 | 40M | 135 → 175 |
| 8 | IV · Empire | **Corporate** | Dein Weg portfolio (3 businesses), **Boss: Tax Auditor → Mega-Chain CEO** | 300M | 175 → 215 |
| 9 | IV · Empire | **Going Global** | Airport + Tower, 3 children or heir chosen, 6★ Reputation Lv 40 | 2.5B | 215 → 245 |
| 10 | V · Legacy | **The Legacy** | **Boss: Legacy Trial**, handover ceremony, credits | 20B | 245 → 270 |

*(That's ≈ 4.5 h for a median player including pauses; fast players skip dithering and optimise Rebirths; the sim should show ≈ 3 h – 5 h across three player profiles.)*

**Chapter Rewards:** each Chapter pays Kebux, a permanent small bonus, a cosmetic, and one **Story Beat** (2–4 lines of flavourful dialogue; characters: *Uncle Haluk (mentor), Aylin (rival/friend), the Inspector, the Critic, Baron Burger…* — fictional).

## 5.7 Goal Banner, Quests and the "always something to do" system

- **Goal Banner (P0):** always shows the *current Chapter objective* with a progress bar; tapping jumps to where it can be done (deep-links to Upgrades/Staff/etc.). Auto-advances with a satisfying tick animation.
- **Quest Log app (P1)** with four feeds:
  - **Story** (the Chapter objectives, one at a time).
  - **Daily** (3 quests, reset at 06:00 local; streak bonus).
  - **Weekly** (3 harder quests + 1 "Raid" quest, reset Monday).
  - **Bounties** (random short-term jobs from NPCs while playing: *"Serve 5 Dürüm in 60 s for 2× tips"*; spawn as map pins/Dynamic Island offers).
- **Quest templates** are data-driven (`{id, kind, target, stat, reward, scaling}`) and scale with the player's *Net Worth tier* so they never feel trivial or impossible. At least **60 templates** (Part 10.4).
- **Daily Reward calendar (P1):** 7-day streak (Cash, Kebux, a Loot Crate on day 7); missing a day *pauses* rather than resets once per week (kind design).

## 5.8 Achievements, Trophies, Codex & Collections (long-term chase)

- **Achievements (P1):** 120+ across categories (*Shop, Staff, Money, Mastery, Social/Family, Apps, Exploration, Challenge*). Tiered (Bronze/Silver/Gold/Platinum) with escalating targets, each tier pays Kebux/Stars and gives a **small permanent bonus** (+0.5%–2% income *capped* to a global +40%). **Trophy Room**: a beautiful 3D-ish shelf (CSS) where trophies appear, tap to inspect.
- **Codex (P1):** a Pokédex-style book: *Dishes (36), Customers (40 variants), Staff (collect Legendary), Ingredients (40), Locations, Bosses, Cars/Houses/Pets (from existing apps)*. Completing pages gives permanent perks.
- **Collections (P2):** décor sets, souvenirs from locations, family photos — decorate the **Home** and the **Legacy Hall**.
- **Loot Crates (P2):** earn-only crates (Bronze/Silver/Gold/Legendary) from quests and bosses. Contents: décor, cosmetic skins, recipe fragments, staff cards, boosts. **Transparent odds** displayed; **pity timer** (guaranteed Rare every 10, Epic every 30). No purchasable crates.
- **Season Track (P2):** 14-day *Seasons* (reuse the in-game seasons, line 14912) with a 30-tier **free** track; points from quests; themed rewards (limited cosmetic shop item, décor, a Legendary staff card). Persist past tiers.

## 5.9 The Economy Bridge — taming the money sources

Create `src/js/v2/econ-bridge.js` and document in `docs/ECONOMY.md`:

1. **Inventory every money source/sink in the legacy code.** Run `grep -n "money=Math.round(\|money+=\|money-=\|money=money" ` on the stripped file; for each hit record `app, file/line, formula, magnitude`. Produce a table (this is a *deliverable*).
2. **Wrap, don't rewrite:** introduce `Econ.earn(amount, {source:'golf'})` and route each source through it with a **source scaling** `S(source, chapter)`: payouts of side apps are normalised to **target "Cash per minute of active play" bands** per Chapter, so *no side app out-earns the core shop by more than ~1.5× at any time* (they should diversify, not replace). Side apps may pay **in their own currency or in Cash with a daily/weekly cap** (`dailyCap(source)`).
3. **Live sources first (P0):** PayPal cashback, Trading, ImportHub/Vinted, Dein Weg, Ömobile/Garage/racing, Darkweb, Knast/Finanzamt/taxes, wealth tax. **Dormant sources** (Casino/Tipico, Careers, Golf/Fishing/House, Own Agent, Clash) enter the bridge **only when revived** (P2). **Rescale the big legacy ladders** to the new Net Worth targets:
   - *Dein Weg* business prices (2.5k → 25M) scale to fit Acts III–V (e.g. ×4 for early ones, ×40 for Airline), each business gets a **daily income** consistent with ROI target (payback 25–60 game-days early, 90–150 late) and becomes a **Portfolio** line in the Bank/Stats app.
   - *Ömobile/Garage* car prices stay "real-world-ish" but the **Cash payouts of street racing** and **resale values** follow the chapter bands; cars add **Family perks** (Part 6) and **Prestige** (cosmetic Net Worth).
   - *Trading*: keep volatility; add a **position size cap per Rebirth Tier** to avoid infinite-money exploits; unrealised P&L counts to Net Worth.
   - *Casino/Tipico*: remain Ticket-based; Ticket ↔ Cash exchange has a rate and **daily conversion cap**; add a "House Edge" disclosure; never let gambling be the optimal path (target EV < 1).
   - *Careers (Influencer/Musician/Football)*: they already follow *"energy + XP + skill points, no pay-to-win"*. Make their payouts **feed the shop** as permanent *Fame* (traffic) and *Sponsorship* (Cash trickle) with caps; they become "Side Hustles" that give a **diversified path to power** (a Mastery Tree branch hook).
   - *(Only if revived)* *Own Agent*, *Clash of Döner*, *Isla/House/Golf/Fishing*: payouts and rewards pass through the Bridge's `dailyCap` + give **Trophy/Quest hooks**.
   - *Wealth Tax* (every 10 min) and *Währungsreform*: re-tune to the new scale (the tax rate should bite only when Cash hoarding exceeds ~N minutes of income; sink = Stadtkasse/City Treasury → ties to Mayor mini-events).
4. **Net Worth** = Cash + assets (stocks/crypto at market, cars/houses at resale, businesses at valuation, location values, inventory). This is the **canonical progress metric** for Rebirth recommendations, Chapters, Rank/Leaderboard. Expose `Econ.netWorth()` and show it in Stats.

## 5.10 Sinks & faucets (design checklist)

| Faucet | Cap/Control |
|---|---|
| Shop sales (active) | Core; scaled by upgrades |
| Idle/Offline | Efficiency & cap |
| Bosses, Chapters | One-time/Reset by Rebirth only for repeatables |
| Daily/Weekly/Bounties | Scale with NW tier; fixed counts |
| Side apps | `dailyCap` per source |
| Investments (Trading/Dein Weg/Real Estate) | ROI targets; position caps |

| Sink | Notes |
|---|---|
| Upgrades & Stations | Main sink; exponential |
| Staff wages, Training | Recurring |
| Rent/Upkeep (locations) | Recurring; shown in Ledger |
| Wealth Tax | Anti-hoarding; scales above threshold |
| Family costs (dates, wedding, school, home) | Meaningful but fun; give perks |
| Marketing campaigns | Cooldown buffs |
| Research (Lab) | Know-How + Cash |
| Cosmetics (Décor, Skins) | Optional prestige sink — important for rich late game |
| Gambling | House edge |

**Design rule:** by the end of each Chapter the player should have **3–5 distinct things they could buy** (not just "the next level of upgrade X"), so choices are meaningful.

## 5.11 The Economy Simulator (P0 deliverable: `tools/test/sim.mjs`)

Simulate **three player profiles** against the pure data/formula modules:
- **Fast Optimiser** (always buys best ROI, Rebirths at efficient points, active ~90% of time),
- **Median** (buys by price order with small inefficiency, 70% active/30% idle, 3 breaks),
- **Relaxed** (50% active, 8-hour offline gaps).

Outputs (print as a table and save `docs/sim-report.md`): *time to each Chapter, Cash/min curve, time-between-purchases histogram, % of time with no affordable purchase > 60 s / 5 min / 12 min, Rebirth points chosen, total Stars, multiplier stack at end, sanity flags* (NaN/Infinity, cost overflow, income > X). **Acceptance:** total campaign time within targets (3.0 ± 0.3 h, 4.0 ± 0.5 h, 5.0 ± 0.6 h); no dead zones (> 12 min without affordable purchase except flagged "gate" moments with a visible progress goal); max single-source share of income < 70% in late game; the "multiplier stack" max value stays inside a configured sanity ceiling.

Provide a **config file** `docs/ECONOMY.md` + `data/economy.js` where *every tunable constant* lives. Add comments explaining each knob. Re-run the sim after every material data change and after any new income source; record the results in the morning report.

---
# PART 6 — LIFE & FAMILY: LOVE, WEDDING, KIDS, HOME, LEGACY

> **Intent:** give the game a heart. The owner asked for love, children, a spouse and new apps. This layer must feel warm and rewarding, give **real gameplay value** (perks, choices, a late-game prestige loop) — and stay wholesome, inclusive, safe for all ages, and never manipulative or guilt-inducing.

## 6.1 Design principles for the Family layer

1. **Wholesome & inclusive.** The player can choose their partner's gender presentation freely or keep it unspecified; names, pronouns (he/she/they) and appearance are selectable. Relationships are portrayed with warmth: dates, gifts, conversation, shared goals. **No sexual content, no jealousy/abuse/violence storylines, no death-of-family-member events, no pressure mechanics.** Everything is G-rated (think a cozy life-sim).
2. **Optional but rewarding.** It must be *possible* to finish the campaign without marrying or having children (a "Solo Path" alternative with parallel perks: *Mentor Apprentices / Found Family via Staff*), but the Family path should be the most **emotionally rich** and offer unique mechanics (Legacy).
3. **No guilt mechanics.** Families never "leave" because you neglected them. Neglect means missed perks and gentle nudges, never punishment. Happiness decays slowly, floors at a neutral level.
4. **Time is the resource, not Cash only.** The *Day Planner* creates meaningful tradeoffs between Work, Family and Rest without being a chore (can be auto-managed by presets).
5. **Fictional everything.** No real brands, real people, celebrity partners or real schools. (The existing game has celebrity roommates — do not extend that pattern; new candidates are fictional.)
6. **Privacy.** Names are local-only; no uploads.

## 6.2 Apps in this layer

| App | Home icon | Purpose | Unlock |
|---|---|---|---|
| **Amora** (fictional dating app) | 💞 | Meet candidates, chat, schedule dates, build relationship | Chapter 3 (end) / Rebirth Tier 1 |
| **Family** (hub) | 🏡 | Partner, kids, home, Day Planner, family perks, photo album, calendar | after first Date (Ch 4) |
| **Photos** (album) | 🖼️ | Auto-captured "Moments" (first date, wedding, first customer, birth, graduation) — collection and mini-gallery | with Family |
| **Family Home** screen (inside Family) | — | P1: a self-contained SVG/CSS home with rooms, furniture, comfort. P2 *(only if Isla/House 3D get revived)*: link into the dormant House 3D builder | with Family |

Each app follows the new Design System (Part 8) and has a **cozy theme** (warm palette, soft glass cards, hand-drawn-style SVG icons).

## 6.3 Amora — meeting someone

**Flow (P1):**
1. **Create profile** (name, tagline, three interests picked from tags like *Cooking, Football, Travel, Music, Tech, Art, Hiking, Games*). Choose who you're interested in (any/all). This shapes candidate generation.
2. **Daily Matches:** 3 candidates per day (refresh with game day). Each candidate: procedurally generated portrait (SVG parts), name, age 22–38, **Occupation** (gives *Partner Perk*, see 6.4), 3 interests, **Personality** (*Warm, Ambitious, Playful, Calm, Creative, Adventurous*), and one *conversation hook*.
3. **Chat (P1):** a short *dialogue tree* (3–4 exchanges; choices influence **Spark** 0–100). Dialogue lines are authored data (min. 40 hooks × 6 personalities, or templated with slots to avoid writing hundreds of lines). Funny, kind, never creepy.
4. **First Date:** chosen from a Date menu (Café 2h, Park Walk, Street Food Tour, Cinema, Mini Golf, Museum, Beach). Each has a cost, duration (game hours), and interest synergies. A **Date** is a tiny *interactive scene* (P1: choose a topic ×3 with a timing "heart meter" reaction; P2: shared mini-game like cooking together).
5. **Relationship Level (1–10):** `Bond` XP from dates, gifts, conversations, shared milestones. Show a heart ring (animated) and the next unlock ("Lv 4: Meet the family").

**Dating without punishment:** a candidate who isn't a fit is simply "Not matched" — no rejection drama; Spark can always be rebuilt with another topic.

## 6.4 Partner (the core of the Family perks)

- **Partner Profile:** name, pronouns, look, personality, occupation, interests, **Perk Slot**.
- **Occupation → Partner Perk (examples; one per partner, grows with Bond level):**

| Occupation | Perk |
|---|---|
| Accountant | −X% wealth tax & wages; Ledger bonus |
| Chef | +Quality, +Mastery XP, unlocks *Family Recipe* Secret Sauce |
| Influencer | +Reputation gain; viral boost chance |
| Doctor | −Cleanliness penalties; +Staff Morale; faster recovery from bad reviews |
| Architect | Cheaper décor; Home upgrade discounts; unlocks *Design Studio* option |
| Pilot | Airport/Tourist bonus; "Travel" events and souvenirs |
| Teacher | Kids learn faster; Know-How gain |
| Engineer | Tech upgrades cheaper; automation +5% |
| Musician | Ambience bonus; Concert events pay more (hooks into Musician career) |
| Athlete | Energy regen; Stadium synergy |

- **Partner Interaction (Family app):** *Chat* (daily check-in with 2–3 choices → small Bond), *Date Night* (weekly), *Gift* (from your **Vinted / ImportHub / Ömobile** inventory — items have "Love Value" based on interests; this ties existing apps into the Family layer), *Support* (partner helps in the shop for a day: temporary Perk effect, shown at the counter as a cameo NPC).
- **Mood:** Happy/Content/Tired/Excited — drives perk strength ±20%. Mood recovers on its own (never negative-sticky).

## 6.5 Proposal & Wedding (Chapter 6 set-piece)

- **Proposal** unlocks at Bond Lv 6 + owning a **Ring** (Jeweller shop: 3 tiers, cost scales to Chapter). Interactive scene: pick a place (Rooftop, Beach, Shop after hours), small mini-game (steady the heart ring), a satisfying animation (fireworks), partner's reaction (always yes — avoid rejection mechanics; the choice of place affects bonus *Memory* item).
- **Wedding Planner (P1/P2):** choose Venue (Garden, Hall, Rooftop — cost/perk), Guest List (draws from Staff, Regulars, Family; each guest type grants a gift or buff), Menu (**your own dishes**! Mastery levels matter — *the wedding feast is served by you* via a special Hands-On scene), Music, Dress/Suit styles (cosmetic). Costs scale with Chapter; the planner shows a *budget bar* and gift income at the end (net positive if you plan well).
- **Wedding Day scene:** 60–90 s cinematic using the SVG scene system: procession, vows (text cards), confetti, cake cutting (mini-game: slice timing), photo moment. **Skippable** after the first time. Produces **Photos** (album) and a *Wedding Trophy*.
- **Honeymoon:** a timed "away" buff (Idle Income ×1.2, Delivery orders auto-accepted, a postcard from a place). Counts as an offline-friendly activity.
- **Married perks:** +Family perk slot, +10% Idle Income (ledger "Household Teamwork"), unlocks **Home upgrades** tier 2, opens **Kids**.

## 6.6 Children, aging and the Day Planner

**Kids (P1):** up to **3 children**. Options when ready: *Welcome a Baby* or *Adopt* (both lead to the same gameplay; equal warmth). Name, look (SVG parts), **Talent seed** (random + influenced by parent perks).

**Aging model (compressed, clear):** **1 Family Year = 1 game day = 10 real minutes** (only while the game runs; offline aging is capped at 25% rate, max 3 years per offline session). Stages: **Baby (0–2) → Toddler (3–5) → Child (6–11) → Teen (12–17) → Young Adult (18+)**. With a first child at ~Chapter 7 (≈ 2:15) the child will reach ~Teen by the end of the campaign — perfect for the *Legacy* climax. Show age and a **growth bar** on the card; a small animation (height chart on the doorframe) on each birthday.

**Care & Education (Family app):** each kid has **Needs** (Fed, Rested, Fun, Love) as soft meters that refill by tapping simple *Care actions* (Feed, Play, Story, Hug) — **or** automatically via *Nanny* (a Staff role) with a Cash fee. No failure states; low needs only reduce *Talent growth speed* and Mood. **Education:** choose Activities each Family Year (Kitchen Club, Math Camp, Football Team, Art Class, Music Lessons, Coding Club, Business Club) → increases **Talents**: *Cooking, Business, Creative, Tech, Social, Sport* (0–100). Costs scale with Chapter.

**Kid Perks:** each child grants **small passive perks** that depend on stage & talents: toddlers add "Cuteness" to the shop (Family archetype ×1.1), kids "help" at the shop (cameo Runner, +Speed), teens work **part-time** (a mini staff slot with growth), young adults can be **Managers** of a Location or **Heirs**.

**Day Planner (P1):** a visual 24-hour wheel (or three sliders) where you allocate game hours among **Work / Family / Rest / Hobby**. *Presets:* "Workaholic" (+income, −Family Happiness), "Balanced", "Family First" (+Family perks, −Idle Income some). Presets are auto-chosen if the player doesn't care (default Balanced). Effects are *gentle* (±10–15%). The **Home Screen widget** shows the current preset and a **Family Happiness** meter.

**Family Happiness (0–100)** = f(Bond, Needs, Time allocation, Home comfort, Gifts, Events). Unlocks **Perk Tiers** at 40/60/80/100 (e.g. 80 = "Family Boost": +15% Rep gain, +10% Tips, a passive daily gift basket). **Floor at 20** so it never feels like failure.

## 6.7 The Family Home

- **Home** (P1): a self-contained **Family Home** screen — a cut-away house in SVG with 5–6 rooms (Kitchen, Living, Playroom, Study, Garden, Garage) you furnish and upgrade with Cash/Décor. (P2, *only if you revive the dormant Isla/House 3D apps*: place the home on the Isla map and open the existing House builder.) **Comfort** score comes from furnished rooms (existing furniture items) and *Home Upgrades* (Kitchen, Garden, Playroom, Study, Garage, Pool). Furniture & rooms you already own *count*. Home Comfort feeds Happiness and offline regen.
- **Pets (P3):** adopt a pet (Cat/Dog/Parrot) for tiny buffs and charm (animations). Reuse the existing 3D figure framework only if trivial; otherwise 2D cameo.
- **Family Meals (P2):** a weekly *Sunday Dinner* mini-event that uses your Menu Mastery: cook a family dish together → Bond and Happiness. Mastery makes it more rewarding (the shop skills matter at home).

## 6.8 Family events (the story layer)

Data-driven `FamilyEvent {id, trigger, text, choices[], effects[]}`; **60+ events** (P1: ≥ 30). Examples: *Partner brings lunch to the shop (cameo)*, *Baby's first word is "Döner"* (cute), *School play invitation*, *Birthday party planning*, *Anniversary surprise*, *Holiday trip*, *Kid's lemonade stand (cameo)*, *Grandparent visit (Uncle Haluk, mentor)*, *Neighbourhood festival (global event tie-in)*. Choices trade Time vs Cash vs Bond (e.g., *Close the shop early?*). Always at least one **kind, low-cost option**.

## 6.9 Legacy — the late-game prestige loop (this is the *grind with meaning*)

**Chapter 10 "The Legacy"** culminates in the **Handover Ceremony**: you choose an **Heir** (a child, or a trusted *Apprentice* on the Solo Path) and hand over the business. This triggers **New Generation** (a Rebirth variant):

- **Generation counter** (`profile.generation`). The new run starts with **Legacy Perks** derived from: the heir's Talents, the parents' Partner Perk (inherited at 50%), the Mastery Tree (kept), Codex (kept), the **Legacy Hall** trophies.
- **Generation Scaling:** content gets **harder & richer**: new customer archetypes, tougher bosses (+10% per Gen), new Locations (e.g. *Space Station Kiosk* P3 flavour), *Prestige Dishes*, and **Generation Stars** (a second permanent currency tier). Expected: Gen 2 clear in ≈ 2.5–3.5 h with Stars; Gen 3+ for completionists. Provide at least **Generations 1–5** content; thereafter formulaic scaling.
- **Legacy Hall (P1):** a showcase room (SVG/3D-lite) with portraits of each generation, trophies, wedding photo, the first coin — beautiful, shareable via screenshot.
- **Solo Path alternative:** *"Found Family"*: Apprentices (staff) take the role of kids; the ceremony is *Opening a Cooking School*. Provide equal perks.
- **Credits scene (P1):** a skippable 45 s end sequence that recaps stats (customers served, total earned, days played, family photos) with the owner's credit line ("Made by Ömer").

---

# PART 7 — NEW APPS & INTEGRATION OF EXISTING APPS

## 7.1 New app list (home screen additions)

Prioritised; each new app opens in **≤ 1 tap** from home or from the **App Library** (a searchable drawer; see Part 8). Fictional names:

| Tier | App | Icon | Purpose |
|---|---|---|---|
| **P0** | **Shop** (re-skin of *Dönerladen*) | 🥙 | The Tycoon Core (Parts 4–5). |
| **P0** | **Quests** | 🎯 | Story/Daily/Weekly/Bounties, Daily Reward calendar. |
| **P0** | **Stats** (Ledger, Net Worth, Charts) | 📊 | Daily ledger, income breakdown, Net Worth, history. |
| **P1** | **Trophies** (Achievements + Codex + Collections) | 🏆 | Long-term chase. |
| **P1** | **Delivery** (*DashDish*) | 🛵 | Delivery fleet & routes (7.2). |
| **P1** | **Bank** (*Nova Bank*) | 🏦 | Savings, loans, mortgage, credit score (7.3). |
| **P1** | **Family / Amora / Photos** | 🏡💞🖼️ | Part 6. |
| **P1** | **Lab** (Recipe R&D) | 🧪 | Research Secret Sauces & recipes (7.4). |
| **P2** | **Supply** (*FreshChain*) | 🚚 | Wholesale market with fluctuating prices (7.5). |
| **P2** | **Calendar** | 📅 | Event schedule: real-time events, Seasons, Boss availability, birthdays. |
| **P2** | **Notifications Center** | 🔔 | Swipe-down panel for system messages (non-blocking). |
| **P3** | **Pets**, **Gallery**, **Radio** (generative lo-fi) | | Delight. |

## 7.2 Delivery app (*DashDish*) — P1

A **fleet-management** layer that makes use of the shop without needing the player present:
- **Orders** arrive from an *Online Orders* queue (rate depends on Rating, Marketing, Weather, Location). Each order has distance, time limit, value, and tip.
- **Riders** (Staff role: Delivery Rider) with **Vehicles** (Bike → Scooter → E-Scooter → Van → Drone P3). Vehicle tiers add speed/capacity; **cars from your Garage** (existing Ömobile/Garage!) can be assigned as *Delivery Vehicles* for flavour bonuses (e.g., a Sprinter van holds 6 orders).
- **Routing:** a **simple map** (a self-contained stylised grid city drawn in SVG) where the player can *drag a rider along stops* to batch orders — an elegant short interaction (P1) — or press **Auto-Dispatch** (default; improves with Tech upgrades).
- **Weather & Traffic** effects (use a small weather state owned by the shop sim; reuse Isla's weather only if Isla is revived).
- **Rewards:** Cash, Rep, **Delivery Rating**; milestones unlock *Dark Kitchen* (a Location type that earns from deliveries only, 24/7).
- Offline: Delivery runs at `offlineEfficiency`.

## 7.3 Bank app (*Nova Bank*) — P1

- **Savings Account:** deposit Cash to earn **interest per game day** (rate improves with Bank level; a *nice-for-offline* sink that gives meaningful yield but is capped to prevent trivial infinite growth).
- **Loans:** borrow Cash for big purchases (Location, Restaurant upgrade) at an interest rate depending on **Credit Score** (0–850). **Never a trap:** repayments are auto-deducted from the Ledger and *missed payments only increase the interest, never repossess*; a clear **"Pay Off Early"** button. This introduces *leverage* as a strategic tool for the tycoon feel.
- **Mortgage** for Family Home/Locations, *Business Credit* for Dein Weg buyouts.
- **Credit Score:** builds from on-time Ledger days, Net Worth, Tax compliance (links to Finanzamt). Higher score → better rates, bigger Trading position caps.
- **Integration:** PayPal (existing) remains the *wallet/history* app; Bank is the *capital* app. Keep the PayPal Rebirth panel but **move the Rebirth UI** to the new *Prestige* screen (Part 8) and leave a link there.

## 7.4 Lab app — Recipe R&D — P1

- **Research Tree** (≈ 45 nodes): *Sauces* (Garlic, Spicy, Herb, Smoky, Mango-Chili, Tahini-Lemon, Black Garlic), *Spice Blends*, *Doughs*, *Cooking techniques* (Charcoal, Sous-vide Marinade, Fermentation), *Dish unlocks*.
- Spend **Know-How + Cash + real time** (research takes game-hours; can be sped up by Head Chef staff). Multiple research slots grow with the Lab level.
- Each research completes with a **tasting animation** (steam, glow, a small "Eureka" jingle) and creates **Codex entries** and permanent Quality bonuses.
- VIP Customers ask for specific Secret Sauces (drives the loop: research → serve → reward).

## 7.5 Supply app (*FreshChain*) — P2

Light, *forgiving* ingredient logistics: a **market board** with price curves (reuse Trading's chart components), **Contracts** (lock a price for N game-days for a discount), **Quality tiers** (Standard / Premium / Organic) affecting dish Quality and cost, **Stock bars** and **Restock All** one-tap. *Auto-Restock* upgrades handle it. Random events: *Price Spike*, *Surplus Sale*, *Supplier Strike* (use alternative suppliers).

## 7.6 Stats app — P0

Daily **Ledger** (revenue, costs, profit, best dish, worst complaint), **Income breakdown by source** (donut), **Net Worth** line chart over time (sample every game hour, keep last 500 points), **Customer satisfaction histogram**, **Top Dishes**, **Staff leaderboard** (fun facts), and a **"Why am I earning this?"** multiplier stack explanation (5.3). Charts are hand-rolled canvas/SVG (no libraries) following the dataviz conventions (clean axes, tabular numerals, accessible colours).

## 7.7 Quests app — P0

See 5.7. Plus a **Daily Reward** modal on first open each day (animated calendar, streak flame), and **Chapter cards** archive ("Story so far").

## 7.8 Trophies app — P1

Achievements (tiered), Trophy Room shelf, Codex, Collections. Include a **Progress Overview** ring (e.g. "Completion 37%") and **Next Up** suggestions ("3 customers to Bronze!").

## 7.9 Integrating the *existing* apps (live core = P1, revivals = P2)

Each existing app must receive a short **"Integration Sheet"** in `docs/INTEGRATION.md` with: (1) what it contributes to the economy (source), (2) what it consumes (sink), (3) which Quests/Achievements hook into it, (4) its **daily cap**, (5) any UI re-skin tasks. The **live core** (reachable today — do these first):

| App | Integration (target behaviour) |
|---|---|
| **Trading** | Remains a *capital growth* path. Add a **Brokerage Level** tied to Bank/Credit; position caps scale with Rebirth Tier. Net-worth-aware; adds quests ("Make a profit of 5k today"), achievements ("Diamond Hands"). A *Market News* ticker shown in the Dynamic Island occasionally. |
| **Dein Weg (Businesses)** | Become the **Portfolio** layer of Acts III–V (Ch 7–9): businesses unlock by Chapter, with ROI scaled; **Manager hires** reuse Staff cards; the Boss *Tax Auditor* checks them. Show business revenue in the Ledger. |
| **Ömobile + Garage + Street Racing** | Cars are **status & utility**: assign as Delivery Vehicles, provide Family perks (e.g., *Family Van* boosts Kids' activities), and give **Prestige score** that counts to Net Worth. Racing pays within the Bridge caps. |
| **ImportHub + Vinted** | Become the **Gift & Décor supply**: buy items to gift partner/kids (Part 6.4) and to decorate the Home; resale profit passes through `Econ.earn` with a daily cap; quests/achievements hooks. |
| **Darkweb + Knast/Finanzamt** | Risk/reward layer. Taxes tie into the Ledger and the *Tax Auditor* Boss; define jail confiscation rules (see below). |
| **Real-time Events / Admin tools** (+ Raid Boss & Shard Shop *if live*) | New *Boosts* stack through `Econ.mult`; events show in the Dynamic Island and Calendar; Raid Boss rewards (if live) give Season Points & Trophy hooks. |

**Dormant apps — revival candidates (P2, one at a time, behind a flag, only after the live core is done and green).** For each candidate decide **Revive / Keep dormant / Retire** in `DECISIONS.md` after a baseline test. Suggested order by value-for-effort and fit with the new design:

| Candidate | Why revive | Fit in the new game | Notes |
|---|---|---|---|
| **Careers: Influencer / Musician / Footballer-Trainer** | Already built around *energy + XP + skill points ("no pay-to-win")* — the same philosophy as the new Mastery layer | **Side Hustles**: each career level grants *Fame* (traffic %), *Sponsorship* (capped Cash trickle) and a Mastery-Tree synergy; Football ↔ Stadium Stand location | Needs a Career folder entry (`#careerFolder` is empty) |
| **Isla Döneria + House 3D + Immobilien** | Gorgeous 3D world, real-estate loop, weather/news | Locations as properties; Family Home upgrade path | Heavy; Firebase "Grundbuch" optional/offline fallback |
| **Casino / Tipico** | Fun risk sink | Ticket economy with `dailyCap`, EV < 1, fake currency only | Keep strictly in-game and non-monetary |
| **Own Agent** | Complete B2B tycoon with its own currency | "Supply side" side-hustle with payout cap | Large, online lobbies — offline/solo path only |
| **Clash of Döner** | Complete arena card game | Cosmetic/prestige side-game; Trophy hooks | Large, 3D |
| **Skins / Spind / Item Shop** | Kebux sink with cosmetics | Cosmetic sink for the new Kebux earn paths | Medium |
| **Events app, Leaderboard, Chat** | Social/online liveliness | Calendar, Season, Rank | Needs Firebase; degrade gracefully |

**Minimum Integration for every *live or revived* app (P2):** (a) payouts via `Econ.earn` with a `dailyCap`, (b) 1–2 Quest templates and 3 Achievements each, (c) the **new header/button styling** (Design System), (d) leave-hooks verified, (e) *Home icon badge* when something is ready (e.g., Vinted sale).

**Consequences & fairness checks:** Darkweb/jail risks must not wipe *new* progress: define explicitly what jail confiscates in the new world (Cash, Tickets, trading assets, cars, Darkweb goods — as now — but **never** Stars, Mastery, Family, Codex, Trophies) and keep the "lose 1 Rebirth Tier" rule **only if** it doesn't destroy Stars; if in conflict, replace by "lose 25% of current run Cash + 1 Day of Idle". Record this in `DECISIONS.md`.

## 7.10 App Library & Home folders — P1

With ~25–30 apps (live + new + any revived), the home grid needs structure (see Part 8.3): *Dock* (Shop, Quests, Family, Settings), *Pages* (swipe left/right), *Folders* (**Finance**: PayPal/Bank/Trading/Stats; **Commerce**: ImportHub/Vinted/Ömobile/Garage; **Careers**; **Games**: Clash/Casino/Tipico/Golf/Fishing/Own Agent; **World**: Isla/Home/Delivery; **Underworld**: Darkweb/Knast), and an **App Library** drawer (swipe past the last page) with search + categories. **Only live, new or revived apps get an icon; dormant apps get none.** Locked apps appear as dim silhouettes with a lock and "Unlocks at Chapter X" (this itself is a motivator).

---
# PART 8 — UX / UI REDESIGN & DESIGN SYSTEM ("Phone OS 2.0")

> **Goal:** a **new GUI** with a coherent identity, built on a **Design System** (tokens + components) so that every screen — old and new — looks like it belongs to the same game. Keep the *phone-as-OS* concept; modernise it dramatically.

## 8.1 Visual direction

**Name:** *"Warm Neon Street"* — a premium mobile-game look: dark, deep **night-navy/charcoal** surfaces (existing `--night:#1c1c1e`, `--ios-bg:#0d0d0f`), **warm cream** text/cards (`--cream:#FBF1E1`), and a vivid accent system derived from the existing brand colours (flame `#E85D3D`, mustard `#F4A93B`, basil `#6B8E4E`, gold `#FFD24C`). Neon shop-sign glow for highlights; soft glassmorphism for sheets; chunky, friendly rounded shapes; subtle grain/noise overlay (CSS-only, tiny) for tactility. Day/night **theming** tied to `gameHour` (the HUD and Home wallpaper shift hue subtly: warm morning, bright noon, magenta dusk, deep blue night).

**Do not** go flat-corporate and **do not** make everything neon. Use contrast of *calm surfaces* vs *celebratory accents*. Each screen has one hero accent.

## 8.2 Design Tokens (P0) — `src/css/00-tokens.css` and `docs/DESIGN_SYSTEM.md`

```css
:root{
  /* Brand (keep existing names as aliases) */
  --c-night:#14151a; --c-surface-1:#1b1d24; --c-surface-2:#23262f; --c-surface-3:#2d313c;
  --c-cream:#FBF1E1; --c-text:#F4EFE6; --c-text-dim:#B9B3A8; --c-line:rgba(255,255,255,.08);
  --c-flame:#E85D3D; --c-mustard:#F4A93B; --c-basil:#6B8E4E; --c-gold:#FFD24C;
  --c-info:#5CA8FF; --c-success:#4CD08A; --c-warn:#FFB84D; --c-danger:#FF5C5C; --c-love:#FF6FA5; --c-royal:#9B7BFF;
  /* Semantic */
  --accent:var(--c-mustard); --accent-ink:#1b1305; --accent-glow:0 0 24px rgba(244,169,59,.45);
  /* Spacing — 4pt grid */
  --s-1:4px; --s-2:8px; --s-3:12px; --s-4:16px; --s-5:20px; --s-6:24px; --s-8:32px; --s-10:40px;
  /* Radius */
  --r-sm:10px; --r-md:16px; --r-lg:22px; --r-xl:30px; --r-pill:999px;
  /* Elevation */
  --e-1:0 1px 0 rgba(255,255,255,.04) inset, 0 4px 14px rgba(0,0,0,.35);
  --e-2:0 1px 0 rgba(255,255,255,.06) inset, 0 10px 28px rgba(0,0,0,.45);
  --e-glass:backdrop-filter:blur(14px) saturate(140%);
  /* Type */
  --f-display:'SkDisp', 'Trebuchet MS', system-ui, sans-serif;    /* existing embedded display font */
  --f-ui:-apple-system,'Segoe UI',Roboto,system-ui,sans-serif;
  --fs-xs:11px; --fs-sm:13px; --fs-md:15px; --fs-lg:18px; --fs-xl:24px; --fs-2xl:32px; --fs-hero:44px;
  /* Motion */
  --d-fast:120ms; --d-base:200ms; --d-slow:320ms; --d-hero:520ms;
  --ease-out:cubic-bezier(.2,.8,.2,1); --ease-spring:cubic-bezier(.34,1.56,.64,1); --ease-in:cubic-bezier(.4,0,1,1);
  /* Z-layers */
  --z-hud:30; --z-sheet:60; --z-modal:80; --z-toast:100; --z-island:120; --z-fx:90;
}
```
Define **themes** by overriding `--accent` per app (Shop: mustard; Family: love; Bank: royal; Lab: info; Delivery: basil/info; Quests: gold; Trophies: gold→royal gradient). Provide `@media (prefers-reduced-motion: reduce)` overrides that zero shake/parallax and shorten durations.

**Typography:** the embedded `SkDisp` display font is already shipped; reuse it for titles/numbers. Use the system UI font for body. Use `font-variant-numeric: tabular-nums` on every number. Max two weights in UI (500/700) + display.

**Iconography (P1):** replace emoji-only UI chrome with a **consistent inline SVG icon set** (~60 icons, 24×24, 2 px stroke, round caps), defined once as `<symbol>`s in a sprite at the top of the body and referenced with `<use href="#i-…">`. Keep emoji for *food and flavour* (they're charming and already part of the identity), but not for navigation chrome. Icons needed: home, shop, upgrade-arrow, staff, location, quest, trophy, star, heart, bank, lab, truck, chart, wallet, settings, lock, check, close, back, plus, info, bell, fire(rush), clock, coin, gem, shard, crown, gift, camera, family, ring, baby, house, map, tools, speaker, vibration.

## 8.3 The new Home Screen (the first thing every player sees)

**Layout (top → bottom):**
1. **Status bar** (clock, battery) — real clock replaced with **in-game time** in the Dynamic Island's subtitle when the Shop is running (fun & useful).
2. **Dynamic Island 2.0** (P1): a *live activity* pill that morphs: idle (tiny), **Rush Hour** (flame + countdown), **Boss available** (crown), **Delivery** (scooter + count), **Event active** (event icon & time), **Offer** (bounty). Tap to expand into a mini-card with a primary action; swipe down for the **Notification Center** (P2). Animate with spring easing (`--ease-spring`, 320 ms).
3. **Widget row** (the "wow" of the new home): a 4×2 **Shop Live** widget (mini scene, queue length, income/s with sparkle), and 2×2 widgets: **Goal** (current Chapter objective + ring), **Daily** (streak flame + claim), **Family** (happiness heart + next date), **Net Worth** (sparkline). Widgets are *interactive*: tap = deep-link; long-press = resize/swap (P3).
4. **App grid** (pages & folders) with **icons redesigned**: squircle tiles with gradient + inner highlight + subtle glow ring, icon art as inline SVG or refined emoji layered over a gradient — each app has a unique *accent gradient*. Badges: red dot with count for ready actions; a golden ring for "new". Locked apps: dim + lock + "Chapter X". **Stagger-in animation** on load; icon press = scale .94 + haptic tick.
5. **Dock** (4 apps: Shop, Quests, Family, Settings — or the player's choice). A **Search pill** above the dock (opens App Library).
6. **Page dots** + Home indicator bar.

**Wallpaper:** a procedurally drawn skyline whose lights follow the in-game time and whose weather follows the shop's own weather state; gentle parallax on device tilt (P3, respects reduce-motion).

**Lock Screen (P2):** on cold start (after the intro), a swipe-up lock screen shows time, the *Welcome Back* summary card (offline earnings), Daily Reward, and notifications. Unlock animation = the Shop sign lighting up.

## 8.4 Global HUD (P0)

Replace the 4-stat bar (💶 / shards / ❤️ / 🧑‍🍳) with a **Currency Bar**:
- **Cash chip** (primary, large, animated count-up via `DG.fx.countTo`), with a **+€/s** sub-label that gently pulses when Idle Income updates; long-press → *Income breakdown*.
- **Stars** chip (appears after first Rebirth), **Kebux** chip, **Shards** chip (appears when > 0), **Rating ★** chip (replaces hearts).
- **Goal Banner** under the bar (Part 5.7) in the Shop.
- Chips **collapse** to icons on narrow screens and expand on tap; never overflow; each chip has a distinct colour + icon + pattern for accessibility.
- Money fly-to-HUD: coins/sparkles travel from the source (customer/register) to the Cash chip with easing and a tiny scale-bump on arrival.

## 8.5 Navigation model

- **Back** is always top-left (`‹ Home` or parent name), consistent size (≥ 44 px). Swipe-from-left-edge also navigates back (P2). Android/Browser **back button** is supported via `history.pushState` for app open/close and sheets (P1) — pressing back closes a sheet first, then the app.
- **Bottom Tab Bar inside key apps** (Shop: *Scene · Upgrades · Staff · Menu · Locations*), icons + labels, active tab with a pill indicator that *slides* between tabs (200 ms ease-out).
- **Bottom Sheets** for secondary content (Upgrade lists, Staff cards, Event details) with a drag-handle, snap points (peek/half/full), velocity-based closing, and a dim scrim. **Modals** only for blocking decisions.
- **Transitions:** app open = scale/fade from the icon's position (shared element feel, 260 ms); close = reverse; within an app, tab switch = crossfade + 12 px slide.
- **Toasts:** stacked at the top under the Island, auto-dismiss (2.6 s), swipe-to-dismiss, categories with colour/icon, **max 3** visible, merge duplicates ("+3 Tips"). Respect `aria-live`.

## 8.6 Component library (P0 — implement in `DG.ui`, document with a living "UI Kit" page reachable from Settings → Developer in debug builds)

| Component | Notes |
|---|---|
| **Button** | Variants: primary (accent gradient + glow), secondary (surface), ghost, danger, **buy** (shows cost chip; disabled state shows a *progress fill* of how close you are), icon-only. Press: scale .96, 80 ms; haptic `tick`. Long-press repeat for ×N buy. |
| **CostChip** | Currency icon + compact number; red tint + shake when unaffordable on tap. |
| **Progress Bar** | Rounded, segmented option, animated shine sweep, milestone ticks, ring variant (SVG stroke-dashoffset). |
| **Card** | Surface-2, border `--c-line`, optional header accent bar; **Rarity frame** variants (Common/Skilled/Expert/Legendary with animated sheen for Legendary). |
| **StatRow / Chip / Badge / Tag** | Tiny building blocks with consistent paddings. |
| **Stepper (`×1 ×10 ×100 MAX`)** | Segmented control for buy modes. |
| **Tabs / Segmented control** | Sliding indicator. |
| **List row** | Icon, title, subtitle, trailing value/action; swipe actions (P2). |
| **Sheet / Modal / Popover / Tooltip** | Focus-trap, ESC to close, scrim. |
| **Toast / Banner / Ribbon** | See above. |
| **Skeleton / Empty / Locked states** | Always designed — never a blank panel. |
| **Number ticker** | Odometer-style roll for big numbers (CSS transform digits) for key moments (income, Stars). |
| **Dialogue box** | Portrait + name + typewriter text (skippable), used for story beats & family chats. |
| **Graph primitives** | Sparkline, line, donut, bar; tabular numerals; accessible colours; animate-in. |
| **Tree View** | Pannable/zoomable node graph for Mastery/Lab with connection lines that "charge" when unlocked. |

**Rule:** no screen builds buttons with ad-hoc CSS. If you need a variant, add it to the system. Provide `DG.ui.h()` (tiny hyperscript) or template helpers to avoid string-concatenated HTML in new code and **escape all dynamic text** (use `textContent`).

## 8.7 Screen specs (the important ones)

### 8.7.1 Shop screen (P0)
- **Top:** Currency Bar + Goal Banner. **Middle (≈ 55% height):** the Shop Scene (Part 4.2) with tappable stations (Boost Tap), the ticket rail (swipe horizontally), and the queue. **Bottom:** Tab Bar (Scene / Upgrades / Staff / Menu / Locations) and a floating **Rush** button when available.
- **Upgrades sheet:** category chips, list of Upgrade cards with *icon, name, level n/max, current→next effect, cost chip, buy button* and the Stepper; "Recommended" star (best ROI) computed by `effect/cost`; a collapsed *Owned* section. **Milestone** progress on each card (e.g. "4 levels to ×2").
- **Staff sheet:** Talent Pool carousel (swipe cards), roster grid, tap card → detail (traits, level, training, specialise, fire/rehire). Draggable chips assign staff to stations (P2: tap-to-assign is P1).
- **Menu sheet:** dishes as tiles with price, prep time, Mastery ring, on/off toggle, "Daily Special" star, Combo Meals builder.
- **Locations sheet:** carousel of owned/available locations with stats; *Manager* slot; Expand CTA.

### 8.7.2 Prestige screen (replaces PayPal Rebirth panel) (P0)
Hero "Rebirth" with big projected Stars number (odometer), requirements checklist, "What you keep / What resets" two-column, **Mastery Tree** button, recommendation badge, then the **Ceremony**.

### 8.7.3 Quest/Daily screen (P0), Family hub (P1), Trophies (P1), Stats (P0), Bank (P1), Lab (P1), Delivery (P1)
Each follows the card/sheet patterns above, with **one hero animation** on first open (e.g. Daily flame, wedding ring sparkle, trophy shelf lights, bank vault door, lab bubbling flask).

### 8.7.4 Settings (P0) — modernise
Sections: **Display** (Quality Low/Med/High/Auto, Reduce Motion, Text Size, Colour-blind mode, Dark/Auto theme), **Sound** (Master, Music, SFX, Haptics), **Gameplay** (Assist Mode, Auto-pick tickets, Confirm purchases above X, Language DE/EN), **Account & Save** (existing accounts, backup, import/export, cloud login), **Help** (replay tutorial, glossary), **About** (version "2.0 Empire", credits "Made by Ömer"), **Developer** (debug builds only). All toggles are accessible switches with immediate effect and subtle animations.

## 8.8 Onboarding & Tutorial (P0 — see also Part 11)

First-time: skippable 15–20 s *Intro* (the Dynamic Island expands, the sign lights, "Welcome to your first stand"). The tutorial is **contextual & diegetic**: a pointing hand + dimmed overlay with a cut-out, **one instruction at a time** (≤ 8 words), progress dots, never blocks for > 6 s of text; step list: *serve → buy first upgrade → hire first cook → Rush Hour → open Quests → collect Daily → meet the Goal Banner*. Re-playable in Settings. Existing players get a **"What's new"** carousel (5 cards with art) instead.

## 8.9 Copywriting rules

Buttons: **verb first**, ≤ 2 words (*Hire, Upgrade, Collect, Start Rush, Claim*). Titles: Title Case in EN. DE text is natural, short, with English game terms preserved. Numbers: always compact + units. Errors: kind, actionable (*"Need €1.2k — about 40 s of income"*). Flavour lines are encouraged but never obstruct.

---

# PART 9 — ANIMATION, JUICE, AUDIO & HAPTICS ("the new game feeling")

> **Rule of juice:** *every meaningful action gets visual + audio + (where supported) haptic feedback within 100 ms*, scaled by importance (tiny tick → medium pop → big celebration). Never block input for an animation longer than 350 ms except cinematics (skippable).

## 9.1 Animation principles

1. **Easing & timing from tokens** (`--d-*`, `--ease-*`). Use **transform/opacity only** for animation; avoid layout thrash. Prefer CSS animations/WAAPI for UI; Canvas for particles; `requestAnimationFrame` accumulator for the shop scene.
2. **Squash & stretch, anticipation, follow-through** for buttons/characters (subtle).
3. **Hierarchy:** common events = small (≤ 160 ms); progress events = medium (240–420 ms); milestones/bosses/rebirth = hero (600–2500 ms) and *skippable*.
4. **Performance:** pooled DOM/canvas objects; `will-change` only on actively animating elements; stop all animation when `document.hidden`; respect Quality Tier and Reduce Motion.

## 9.2 Animation catalogue (implement; each has an ID in `DG.fx` and is demoable in the debug UI Kit)

| ID | Trigger | Spec |
|---|---|---|
| `coinBurst` | Sale | 6–14 coins (count by value) arc from register, gravity, fade, land into Cash chip with scale-bump; sound `coin`. |
| `floatText` | Sale/tip/crit/penalty | "+€12.50" rises 40 px, scale 1→1.2→1, colour by type; crits larger with outline & rotate ±6°. |
| `countTo` | Currency change | Tween 400 ms ease-out; flash green/red tint. |
| `comboRing` | Combo steps | Ring around the cursor/hand grows; at ×2/×3 shockwave + color shift + haptic. |
| `perfectFlash` | Perfect hit | White flash 60 ms + radial lines + "PERFECT" stamp bounce. |
| `knifeSlice` | Cutting | Slice particles (meat shavings) + metallic ring; spit rocks slightly. |
| `sizzle` | Grill/fryer | Looping spark particles + steam wisps (alpha-faded sprites) tied to activity. |
| `steam` | Hot food ready | Rising curly SVG steam; stops when served. |
| `ticketSlide` | New ticket | Slides in from top with slight overshoot; old tickets nudge; pulse as patience falls (green→amber→red). |
| `customerWalkIn/Out` | Spawn/leave | Walk cycle (2-frame bob) with ease; leaves with mood icon. |
| `moodPop` | Reaction | Heart/Star/Cloud pops above head w/ spring. |
| `upgradeBuy` | Purchase | Card "stamps" (scale 1.08→1) + shine sweep + level number rolls; coins vacuum into the button. |
| `milestonePop` | Level milestone | Full-width banner "×2 Milestone!" with confetti + camera zoom 3%. |
| `levelUp` | Staff/Rep/Mastery | Ring burst + stars + card flip to new level. |
| `chapterCard` | Chapter complete | Letterboxed title card (Act/Chapter name), parallax skyline wipe, story line typewriter, reward fan-out. |
| `bossIntro` | Boss start | Screen darkens, vignette, boss portrait slides in with name plate, 3-2-1 stinger, phase bar appears. |
| `bossHit` | Progress | Meter shakes/fills with spark, crowd cheer. |
| `bossWin` | Win | Slow-mo 600 ms, confetti shower, trophy drop, reward count-up. |
| `rushStart` | Rush Hour | Speed lines at edges, tempo lift, sign flashes, Island expands. |
| `overdrive` | Overdrive | Edge glow in accent, time-warp trails on moving elements, bass pulse (SFX). |
| `rebirth` | Rebirth | Phone "folds" (scale + rotate), Stars rain & tally, sunrise wipe to new Stand. |
| `dailyClaim` | Claim | Calendar flip, flame grows, gift opens w/ light rays. |
| `crateOpen` | Loot Crate | Shake → crack → light → items fly out one by one with rarity glow. |
| `cardFlip` | Staff reveal | 3D flip (CSS perspective) with rarity sheen. |
| `heartPulse` | Family | Heart ring pulses on Bond gain; hearts float up. |
| `weddingScene` | Wedding | Sequenced scene (Part 6.5): confetti, petals, fireworks, cake. |
| `babyBorn` | Child | Soft light bloom, cradle appears, name card, lullaby chime. |
| `growthTick` | Birthday | Doorframe height line animates; balloons. |
| `wallpaperTime` | Time passing | Smooth hue shift of sky; stars at night; window lights. |
| `numberTicker` | Big numbers | Odometer digits roll. |
| `shake` | Errors/impact | 6–10 px damped shake (disabled by Reduce Motion). |
| `toastIn/Out` | Notifications | Slide + fade + slight scale. |
| `screenTransition` | Open/close app | Scale+fade from icon rect. |

## 9.3 Particle & FX engine (`DG.fx`)

- **One shared FX canvas** per screen with DPR-aware sizing (cap DPR at 2 on mobile, 1.5 on Low). **Struct-of-arrays pools**, preallocated typed arrays (`Float32Array`) for x, y, vx, vy, life, size, hue, type. **Emitters** are config objects (`{rate, burst, spread, speed, gravity, drag, life, size, colors, sprite}`) defined in data.
- **Sprites:** a tiny pre-rendered sprite atlas on an offscreen canvas (coin, sparkle, star, heart, steam, spark, confetti rect, petal) — created once.
- API: `fx.burst(name, x, y, opts)`, `fx.float(text, x, y, opts)`, `fx.shake(power)`, `fx.flash(color, ms)`, `fx.confetti()`, `fx.countTo(el, value, opts)`, `fx.haptic('tick'|'pop'|'success'|'warning')`.
- **Budgeting:** global cap per Quality Tier (see 3.8); oldest particles recycled; skip spawning when frame time > 20 ms for 10 frames (auto-degrade).

## 9.4 Camera & scene motion

Gentle **parallax** in the Shop Scene (street 0.2×, shop 0.5×, counter 1×) driven by a slow idle drift (and device tilt, optional). **Rush Hour** adds speed-line overlay and slight FOV pulse (scale 1→1.015). **Boss** adds letterbox bars (top/bottom 8%). **Day/night** transitions blend sky and light tints over ~6 s (no pops).

## 9.5 Visual polish checklist (per screen)

Press states, focus states, disabled states, loading/skeletons, empty states, locked states, error states, long-text truncation (ellipsis + tooltip), RTL not required, 360×640 and 430×932 and landscape-tablet (phone shell scales; do not break on desktop), safe-area insets (`env(safe-area-inset-*)`), no scrollbars flashing (hide with styled thin scrollbars), no text selection on game UI (existing `user-select:none` stays), `touch-action` correct for swipe areas.

## 9.6 Audio (`DG.audio`) — synthesised, no new MP3s

**Engine:** a single `AudioContext` (resumed on first gesture), master gain → compressor → destination; buses: `sfx`, `music`, `ui`. **Ducking:** music dips 6 dB under big stingers. **Respect** the existing Sound toggle and volumes; store in `settings`.

**SFX list (synthesise with oscillators/noise/envelopes; each ≤ 400 ms unless noted):**
`tap` (soft click), `coin` (two-note ding with slight pitch randomisation ±5%), `coinBig`, `register` (kachunk: noise burst + bell), `sizzle` (filtered noise loop, gated), `slice` (short noise + highpass sweep), `pop` (sine blip), `perfect` (rising 3-note arpeggio), `combo1/2/3` (pitch ladder), `error` (low buzz, not harsh), `upgrade` (chirp up + shimmer), `milestone` (fanfare 4 notes), `levelUp`, `unlock`, `lock`, `swoosh` (UI transitions), `bossStinger`, `bossWin`, `rush` (tempo stinger), `overdrive` (whoosh + bass pulse), `reward` (sparkle cascade), `crateOpen`, `cardFlip`, `heart` (soft marimba), `wedding` (bell chord + choir pad), `baby` (lullaby music-box 6 notes), `toast`, `ticket` (paper slide), `bell` (door), `rain`/`thunder` ambience (driven by the shop's weather state).

**Adaptive music (P2):** a generative **lo-fi loop** (3 layers: pad, bass, beat) using WebAudio scheduling (look-ahead scheduler) with tempo/intensity following *Rush Hour / Combo*. Existing embedded MP3 background music and event songs continue to work and take priority when selected; the generative layer is the **default when no event song plays** and keeps the file size flat. Provide Mute/Volume controls.

**Rules:** limit concurrent voices (≤ 12); pre-create nodes when possible; never start audio before user interaction; stop all loops when the app is backgrounded.

## 9.7 Haptics

`navigator.vibrate` patterns (feature-detected): `tick`=8 ms, `pop`=[12], `success`=[10,30,10], `warning`=[30,40,30], `heavy`=[40]. Setting to disable. Throttle to ≤ 12 Hz.

## 9.8 Performance safeguards for juice

- Frame-time monitor `DG.perf` (EMA of rAF delta). If > 24 ms average for 3 s → drop Quality one tier (and toast once: "Performance mode on"). Provide `?fx=low`.
- All emitters check `document.hidden` and screen visibility.
- No `filter: blur()` on large animated elements on Low; use pre-blurred gradients.
- Use `contain: layout paint` on heavy panels; `content-visibility:auto` for long lists.

---
# PART 10 — CONTENT BIBLE (data tables you should implement as data, not code)

> All of this lives in `src/js/v2/data/*.js` as plain objects/arrays with validators (`DG.qa.selfCheck()`). **IDs are lowercase snake_case, stable forever** (they go into saves). Names below are English display names; each also needs a DE string. Numbers are starting points — the simulator (5.11) is the judge. Where a table says "extend", continue the pattern to reach the stated count.

## 10.1 Menu — 36 dishes in 5 price tiers

**Price tiers:** T1 Street €1–12 · T2 Casual €5–40 · T3 Gourmet €20–250 · T4 Luxury €100–3,000 · T5 Legendary €2,000–50,000. Later dishes are the main way "price per customer" scales to the late campaign; they unlock via Chapter + Mastery + Lab + Location.

| # | ID | Dish | Tier | Station | Base € | Prep s | Unlock |
|--:|---|---|:-:|---|--:|--:|---|
| 1 | `doener_kebab` | 🥙 Döner Kebab | 1 | Spit | 6 | 6 | Start |
| 2 | `fries_box` | 🍟 Pommes Box | 1 | Fryer | 3 | 4 | Start |
| 3 | `duerum` | 🌯 Dürüm | 1 | Spit | 7 | 6 | Ch1 (10 sales) |
| 4 | `falafel_plate` | 🧆 Falafel Plate | 1 | Fryer | 6 | 6 | Ch1 |
| 5 | `lahmacun` | 🫔 Lahmacun | 1 | Prep | 5 | 5 | Ch1 |
| 6 | `cheese_doener` | 🧀 Käse-Döner | 1 | Spit | 8 | 7 | Ch2 |
| 7 | `ayran` | 🥛 Ayran | 1 | Drinks | 2 | 2 | Start |
| 8 | `cola` | 🥤 Cola | 1 | Drinks | 2 | 2 | Start |
| 9 | `tea` | 🍵 Turkish Tea | 1 | Drinks | 1.5 | 2 | Ch1 |
| 10 | `water` | 💧 Water | 1 | Drinks | 1 | 1 | Start |
| 11 | `chicken_wrap` | 🌯 Chicken Wrap | 2 | Spit | 9 | 6 | Ch2 |
| 12 | `iskender` | 🍛 Iskender | 2 | Spit | 14 | 9 | Ch3 |
| 13 | `koefte_plate` | 🍢 Köfte Plate | 2 | Spit | 12 | 8 | Ch3 |
| 14 | `pide` | 🥖 Pide | 2 | Prep | 11 | 8 | Ch4 |
| 15 | `boerek` | 🥟 Börek | 2 | Fryer | 6 | 5 | Ch3 |
| 16 | `mezze_platter` | 🥗 Mezze Platter | 2 | Prep | 10 | 7 | Ch4 |
| 17 | `baklava` | 🍯 Baklava | 2 | Dessert | 5 | 3 | Ch3 |
| 18 | `kuenefe` | 🧀🍯 Künefe | 2 | Dessert | 8 | 6 | Ch4 |
| 19 | `lemonade` | 🍋 Lemonade | 2 | Drinks | 3 | 2 | Ch2 |
| 20 | `kumpir` | 🥔 Kumpir | 2 | Prep | 9 | 7 | Ch4 |
| 21 | `mixed_grill` | 🍖 Mixed Grill | 3 | Spit | 32 | 12 | Ch5 |
| 22 | `lamb_shank` | 🍗 Lamb Shank | 3 | Spit | 38 | 14 | Ch5 + Lab |
| 23 | `doener_burger` | 🍔 Döner Burger | 3 | Spit | 22 | 8 | Ch5 |
| 24 | `kebab_pizza` | 🍕 Kebab Pizza | 3 | Prep | 24 | 9 | Ch5 + Oven |
| 25 | `gourmet_bowl` | 🥣 Gourmet Bowl | 3 | Prep | 28 | 9 | Ch6 |
| 26 | `milkshake` | 🥤 Milkshake | 3 | Drinks | 9 | 3 | Ch5 |
| 27 | `rose_lokum` | 🌹 Rose Lokum | 3 | Dessert | 12 | 4 | Ch6 |
| 28 | `turkish_coffee` | ☕ Turkish Coffee | 3 | Drinks | 6 | 4 | Ch5 |
| 29 | `truffle_doener` | 🍄 Truffle Döner | 4 | Spit | 140 | 14 | Ch7 + Mastery(Döner 5) |
| 30 | `wagyu_koefte` | 🥩 Wagyu Köfte | 4 | Spit | 180 | 16 | Ch7 |
| 31 | `saffron_pilaf` | 🍚 Saffron Pilaf | 4 | Prep | 120 | 12 | Ch8 |
| 32 | `tasting_menu` | 🍽️ Tasting Menu | 4 | Multi | 450 | 30 | Ch8 (Boss reward) |
| 33 | `gold_leaf_doener` | ✨ Gold-Leaf Döner | 5 | Spit | 2,500 | 18 | Ch9 |
| 34 | `dragon_platter` | 🐉 Dragon Platter | 5 | Multi | 6,000 | 25 | Ch9 + Lab (Dragon Chili) |
| 35 | `heritage_feast` | 🏺 Heritage Feast | 5 | Multi | 15,000 | 35 | Ch10 + Family Recipe |
| 36 | `legacy_doener` | 🏆 The Legacy Döner | 5 | Spit | 50,000 | 40 | Generation ≥ 2 only |

**Each dish** also has: `category` (wrap/plate/sides/drinks/dessert), `tags` (spicy, vegetarian, kids, late-night), `ingredients[]` (the ordered tap sequence for the Assemble step; 3–7 items, referencing the existing ingredient set + ~20 new: *Pickled Cabbage, Sumac Onion, Hummus, Yogurt Sauce, Pomegranate, Pistachio, Honey Syrup, Saffron, Truffle Shavings, Gold Leaf, Rose Water, Dragon Chili, Smoked Eggplant, Tahini, Parsley, Mint, Lamb, Chicken, Beef, Halloumi, Walnut*), `mastery{perfectXpPerServe}`, and `signatureVariant{id,name,icon}`.

## 10.2 Upgrades — 48 base definitions × (10–100 levels)

`cost(n) = floor(base × g^n)` where *n* = current level. Effects are per level. **Milestones** at 10/25/50/75/100 double the *own* effect. "Unlock" uses Chapter (Ch) or other conditions. Add **per-chapter cost scaling** (`base` already contains the intended order of magnitude for the chapter where it first appears).

### Kitchen
| ID | Name | Effect / level | Max | Base € | g | Unlock |
|---|---|---|--:|--:|--:|---|
| `k_knife` | Sharper Knife | +3% cut/slice speed (fewer swipes) | 50 | 15 | 1.11 | Start |
| `k_spit` | Bigger Spit | +5% Spit throughput | 60 | 60 | 1.12 | Ch1 |
| `k_fryer` | Fryer Capacity | +6% Fryer throughput | 50 | 120 | 1.12 | Ch1 |
| `k_prep` | Prep Layout | +5% Prep speed | 50 | 150 | 1.12 | Ch2 |
| `k_marinade` | Secret Marinade | +1.5% Quality | 40 | 250 | 1.14 | Ch2 |
| `k_oven` | Stone Oven | +4% price on dough dishes; unlocks Pide/Pizza | 30 | 2,000 | 1.15 | Ch4 |

### Service
| ID | Name | Effect / level | Max | Base € | g | Unlock |
|---|---|---|--:|--:|--:|---|
| `s_tip` | Tip Jar | +3% tips | 50 | 20 | 1.11 | Start |
| `s_patience` | Comfy Queue | +2% customer patience | 50 | 40 | 1.11 | Start |
| `s_register` | Faster Register | +4% serve speed | 50 | 80 | 1.12 | Ch1 |
| `s_rail` | Ticket Rail | +1 rail slot (to 8) | 6 | 150 | 1.50 | Ch1 |
| `s_queue` | Queue Rope | +1 queue capacity (to 12) | 9 | 300 | 1.35 | Ch2 |
| `s_training` | Service Training | +1.5% satisfaction | 40 | 800 | 1.13 | Ch3 |

### Staff
| ID | Name | Effect / level | Max | Base € | g | Unlock |
|---|---|---|--:|--:|--:|---|
| `t_slots` | Staff Room | +1 staff slot | 20 | 500 | 1.45 | Ch1 (first hire) |
| `t_talent` | Talent Scout | +2% better rarity odds | 25 | 1,500 | 1.17 | Ch3 |
| `t_training` | Training Budget | −2% training cost, +2% staff XP | 40 | 2,500 | 1.14 | Ch3 |
| `t_wage` | Payroll Deal | −1.5% wages | 30 | 5,000 | 1.16 | Ch4 |
| `t_morale` | Break Room | +2% morale regen | 20 | 8,000 | 1.18 | Ch4 |
| `t_manager` | Manager Course | +4% Manager efficiency | 50 | 150,000 | 1.14 | Ch6 |

### Marketing
| ID | Name | Effect / level | Max | Base € | g | Unlock |
|---|---|---|--:|--:|--:|---|
| `m_flyers` | Flyers | +2% foot traffic | 50 | 30 | 1.11 | Start |
| `m_sign` | Neon Sign | +2% traffic, + rating weight | 40 | 400 | 1.13 | Ch2 |
| `m_social` | Social Media Page | +3% Reputation gain | 50 | 1,200 | 1.13 | Ch3 |
| `m_loyalty` | Loyalty Cards | +2% repeat customers, faster Fans | 30 | 3,500 | 1.15 | Ch3 |
| `m_campaign` | Ad Campaigns | +3% campaign strength; +1 slot @10/25 | 40 | 9,000 | 1.14 | Ch4 |
| `m_influencer` | Influencer Deals | +4% Influencer spawn & viral power | 20 | 80,000 | 1.18 | Ch6 |

### Décor
| ID | Name | Effect / level | Max | Base € | g | Unlock |
|---|---|---|--:|--:|--:|---|
| `d_seats` | More Seating | +1 dining seat | 30 | 600 | 1.22 | Ch2 |
| `d_lights` | Mood Lighting | +1.5% tips, +night traffic | 30 | 2,000 | 1.15 | Ch3 |
| `d_plants` | Green Corner | +1% satisfaction, slower dirt | 20 | 3,000 | 1.16 | Ch4 |
| `d_music` | Sound System | +1% satisfaction, +morale | 20 | 6,000 | 1.17 | Ch4 |
| `d_kids` | Kids Corner | Family archetype +4% & spend | 15 | 25,000 | 1.2 | Ch5 (Family) |
| `d_art` | Wall Art | +2% Reputation gain | 20 | 60,000 | 1.18 | Ch6 |

### Tech
| ID | Name | Effect / level | Max | Base € | g | Unlock |
|---|---|---|--:|--:|--:|---|
| `x_auto` | Automation Core | +1 Auto Level / 10 lv; +3% auto speed | 100 | 400 | 1.10 | Ch1 (first hire) |
| `x_pos` | Smart POS | +5% basket size (upsell) | 40 | 4,000 | 1.14 | Ch4 |
| `x_app` | Order App | Enables Online Orders; +3% order rate | 40 | 15,000 | 1.14 | Ch4 |
| `x_energy` | Efficient Equipment | −2% upkeep | 30 | 40,000 | 1.15 | Ch5 |
| `x_ai` | Forecasting AI | +2% Idle Income, predicts Rush | 50 | 3,000,000 | 1.12 | Ch7 |
| `x_robot` | Robo Helpers | +1 virtual helper / 10 lv | 50 | 40,000,000 | 1.13 | Ch8 |

### Logistics
| ID | Name | Effect / level | Max | Base € | g | Unlock |
|---|---|---|--:|--:|--:|---|
| `l_cooler` | Walk-in Cooler | +1% Quality; +stock capacity | 30 | 1,500 | 1.15 | Ch3 |
| `l_contract` | Supplier Contract | −1.5% ingredient cost | 40 | 7,000 | 1.14 | Ch4 |
| `l_fleet` | Delivery Fleet | +1 rider slot / 5 lv; +speed | 30 | 30,000 | 1.16 | Ch4 (Delivery) |
| `l_offline` | Night Shift Planning | +1% offline efficiency (to +30%) | 30 | 50,000 | 1.15 | Ch5 |
| `l_storage` | Extended Storage | +30 min offline cap (to 16 h) | 16 | 120,000 | 1.2 | Ch5 |
| `l_hub` | Distribution Hub | +2% Idle Income (all locations) | 40 | 2,000,000 | 1.13 | Ch7 |

### Family (appear after Family unlocks)
| ID | Name | Effect / level | Max | Base € | g | Unlock |
|---|---|---|--:|--:|--:|---|
| `f_edu` | Education Fund | +3% kids' Talent growth | 30 | 20,000 | 1.14 | first child |
| `f_recipes` | Family Recipes | +3% Mastery XP | 30 | 50,000 | 1.14 | Married |
| `f_office` | Home Office | +3% Manager efficiency | 20 | 300,000 | 1.15 | Married |
| `f_nursery` | Staff Nursery | +2% staff morale; Nanny cheaper | 10 | 150,000 | 1.2 | first child |
| `f_holiday` | Holiday Home | +1% offline efficiency; Honeymoon repeatable | 10 | 1,000,000 | 1.22 | Ch8 |
| `f_legacy` | Legacy Fund | +2% Legacy perk strength | 20 | 10,000,000 | 1.16 | Ch9 |

*(→ Extend to ~64 by adding 2–3 per category if time allows: e.g. `k_charcoal` (+Quality on Spit), `s_loyalty_desk`, `t_hr` (hire cost), `m_billboard`, `d_terrace`, `x_scanner`, `l_cold_chain`, `f_garden`.)*

**Special "Permanent" upgrades** (survive Rebirth; bought with Stars in the Mastery Tree, not Cash): see 10.6.

## 10.3 Staff roles & traits (data)

| Role | Station | Base wage/day | Speed stat | Notes |
|---|---|--:|---|---|
| Grill Cook | Spit/Grill | 18 | Slice | Specialisations: *Pitmaster* (quality), *Speed Slicer* (speed) |
| Prep Cook | Prep | 16 | Assemble | *Salad Artist*, *Dough Master* |
| Fry Cook | Fryer | 14 | Batch | *Crisp King*, *Batch Boss* |
| Barista | Drinks | 14 | Pour | *Tea Master*, *Shake Wizard* |
| Pastry Chef | Dessert | 22 | Batch | *Sugar Artist* |
| Cashier | Counter | 12 | Serve | *Upseller*, *Speedy* |
| Runner | Floor | 10 | Carry | Serves & clears; reduces dirt |
| Cleaner | Floor | 10 | Clean | Replaces old "cleaner" flat perk |
| Delivery Rider | Delivery | 14 | Ride | Needs vehicle |
| Technician | Equipment | 20 | Repair | Optional wear mechanic |
| Manager | Location | 80 | Manage | 1/Location; unlocks Idle for that Location |
| Marketing Lead | Back Office | 60 | Campaigns | Campaign strength, Influencer odds |
| Accountant | Back Office | 70 | Ledger | Auto Daily Special; tax savings |
| Head Chef | Lab | 90 | Research | Know-How/hour, research speed |
| Nanny | Home | 40 | Care | Auto-care for kids |

**Rarity odds (base):** Common 70% / Skilled 22% / Expert 7% / Legendary 1% (improved by Talent Scout, Marketing Lead, Back Office). **Rarity stat multipliers:** ×1.0 / ×1.25 / ×1.6 / ×2.2; Legendary have a unique portrait, a name, backstory line and a **signature trait**.
**Level formula:** `speed(level) = base × (1 + 0.06 × level)`; cost to next level `= roleBase × 1.28^level`. Level cap 50 (60 with Mastery perk).

## 10.4 Quest templates (≥ 60; scale targets/rewards by Net Worth tier)

Format: `{id, cadence, stat, target(tier), reward(tier), text}`. Provide at least these (extend with variations):

**Daily (pick 3):** serve N customers · earn €X · get N Perfects · serve N Dürüm (or the Trending dish) · reach Combo ×N · hire/train a staff member · buy N upgrade levels · keep Cleanliness > 80 during Rush Hour · collect Idle Income · complete N Deliveries · send partner a message · spend an hour on Family time (Planner) · earn N tips · complete a Bounty · open a Loot Crate · try a Daily Special.
**Weekly (pick 3 + 1 Raid):** earn €X total · Mastery level-up of any dish · beat a Boss/Boss Rush score · serve all archetype types · reach Rating 4.5★ for 2 days · complete 15 Deliveries · host a Date Night · reach a Milestone (×2) upgrade · own N staff of Expert+ · **Raid:** deal damage / participate in the hourly Raid Boss event.
**Story (Chapter objectives):** see 5.6; each Chapter lists 3–6 objectives with the same format.
**Bounties (spawn while playing, 30–90 s):** *"Serve 5 Dürüm in 60 s → ×2 tips"*, *"Serve the VIP before the timer"*, *"Clean 3 spills in 20 s"*, *"Deliver in the rain"*, *"Perfect 3 in a row"*, *"Hit ×3 Combo"*.
**Reward types:** Cash (scaled to ~3–8 min of current income), Kebux (5–50), Stars (rare), Know-How, Season Points, Loot Crates, Boost tokens (+25% income 5 min), cosmetics.
Reward scaling rule: `reward = clamp( incomePerMin × minutesEq, min, max )` with `minutesEq` per difficulty (Easy 3 / Medium 5 / Hard 8).

## 10.5 Achievements (≥ 120; list of seeds — extend with tiers)

Each achievement has **4 tiers** (Bronze/Silver/Gold/Platinum) with escalating targets; reward = Kebux + small permanent % bonus (global cap +40%).

- **Shop:** *First Sale · Serve 100/1k/10k/100k customers · Perfect ×N · Max Combo · Crit ×N · Serve N VIPs · Serve every archetype · Close a Rush Hour at ≥ 4.5★ · Overdrive ×N · Zero Spills day · 7-day 5★ streak · Serve 50 dishes without a mistake.*
- **Mastery:** *Mastery 5 in N dishes · Signature Variants · Collect all T1 dishes · Serve every dish once (Codex 36/36).*
- **Money:** *Earn 1k … 1T lifetime · Net Worth milestones · Daily profit milestones · Own 5 Stars/50/500 · Pay off a loan early · Keep a 100k savings for 3 days.*
- **Staff:** *Hire 1/10/30 · First Legendary · Max-level a staff member · Specialise 5 staff · Run a Location with a Manager · Perfect morale for a day.*
- **Locations:** *Open 2/4/8 locations · Airport/Stadium/Tower · Sell the first Rebirth shop? (n/a) · Run all 8 in profit.*
- **Boss:** *Defeat each Boss · Boss without a mistake · Boss in under X seconds · Boss Rush score tiers · Raid Boss participation.*
- **Family:** *First date · Relationship Lv 5/10 · Wedding · Honeymoon · First child · 3 children · All Talents ≥ 50 · A child becomes a Manager · Choose an Heir · Complete the Legacy.*
- **Apps & world:** *Use every app once · Open the App Library · Buy a Car/House/Business · Own all Dein Weg businesses · Reach Net Worth via Trading · Win a Clash match · Golf hole-in-one · Catch a rare fish · Post a viral clip (Influencer) · Headline a concert (Musician) · Score a goal (Football) — hooks per *live or revived* app (≥ 3 each).*
- **Challenge / fun:** *Rebirth ×N · Finish the campaign in under 3 h (Speedrunner) · Without staff for 20 min (Lone Wolf) · No upgrades before Ch 3 (Minimalist) · Open the game 7 days in a row · Find 5 secrets.*

## 10.6 Mastery Tree nodes (Stars) — 5 branches × ~12 nodes

Each node: `id, name, maxLevel, costs[], effect, requires[]`. Starting set (extend to ≥ 60; the first ring of each branch is purchasable from Rebirth 1):

- **Craft:** *Steady Blade* (+4% slice speed/lv, 5) · *Spice Whisperer* (+3% Quality/lv, 5) · *Perfect Timing* (Perfect window +8%/lv, 5) · *Sauce Sommelier* (Secret Sauce effect +10%/lv, 5) · *Fresh Daily* (Freshness decay −8%/lv, 3) · *Master Marinade* (keystone: Quality floor +10) · *Heirloom Recipes* (Mastery XP +10%/lv, 5) · *Zero Waste* (ingredient cost −3%/lv, 5) · *Flame Master* (Spit throughput +5%/lv, 5) · *Plating Art* (price +2%/lv, 5) · *Signature Dish* (keystone: Signature Variants +25%) · *Culinary Legend* (keystone T4+ dish price +20%).
- **Hustle:** *Quick Start* (start run with 1 free upgrade level in 3 categories, 3) · *Combo Keeper* (mistake drops combo by 1 step only) · *Combo Cap* (+0.2 max combo/lv, 5) · *Crit Chance* (+1.5%/lv, 5) · *Crit Power* (+0.2×/lv, 5) · *Boost Tap* (+10%/lv, 5) · *Overdrive Duration* (+1 s/lv, 5) · *Rush Fuel* (Rush Meter fills +10%/lv, 5) · *Double Hands* (keystone: two actions at once) · *Speed Run* (campaign timers −) · *Clutch* (patience bonus on last 10%) · *Hustle Legend* (keystone: Hands-On bonus +30%).
- **Empire:** *Landlord* (rent −3%/lv, 5) · *Manager's Eye* (+4% Manager efficiency/lv, 5) · *Franchise Discount* (new Location cost −4%/lv, 5) · *Night Owl Empire* (offline efficiency +2%/lv, 5) · *Long Weekend* (offline cap +1 h/lv, 4) · *Supply Chain* (idle +2%/lv, 5) · *Dark Kitchen* (unlock Dark Kitchen type) · *Archive Recall* (Franchise Archive discount +10%/lv, 3) · *Corporate Ladder* (staff slots +1/lv, 4) · *Global Brand* (Location income +3%/lv, 5) · *Stock Options* (Trading position cap +) · *Empire Legend* (keystone: all Location income ×1.25).
- **Charisma:** *Warm Welcome* (+3% tips/lv, 5) · *Local Hero* (Rep gain +4%/lv, 5) · *Charm Offensive* (VIP spawn +5%/lv, 5) · *Influencer Friend* (viral buff +10 s/lv, 5) · *Regulars Club* (Fan bonus +3%/lv, 5) · *Family First* (family perks +4%/lv, 5) · *Storyteller* (Dialogue choices unlock bonus effects) · *Photo Moments* (Family photos grant buffs) · *Community* (events +duration 5%/lv) · *Soft Power* (Boss reward +5%/lv) · *Legacy Spark* (Legacy perks +) · *Charisma Legend* (keystone: tips ×1.5).
- **Fortune:** *Lucky Penny* (random +€ drops) · *Treasure Hunter* (secret finds +, 3) · *Event Pro* (event buffs +10% duration/lv, 4) · *Kebux Magnet* (Kebux gains +5%/lv, 5) · *Shard Collector* (Shard gains +5%/lv, 5) · *Bounty Hunter* (Bounty rewards +8%/lv, 5) · *Crate Master* (pity thresholds −1, 3) · *Safe Bets* (casino EV +0.5% *capped*, 3) · *Insider* (Trading news hints) · *Fortune's Favourite* (daily reward ×1.5 on day 7) · *Second Wind* (once per Boss: retry without cooldown) · *Fortune Legend* (keystone: Loot Crates +1 item).

**Permanent flagged shop upgrades:** `x_auto` (first 10 levels), `s_rail` (first 2 levels), `t_slots` (first 3 levels) persist through Rebirth to keep the early game from feeling like a grind-restart (plus a *Quick Start* node).

## 10.7 Story cast & Chapter beats (fictional; short lines; DE+EN)

**Cast:** **Uncle Haluk** (your mentor, retired spit master; warm, proverbs), **Aylin** (childhood friend / future rival-then-ally; sharp humour), **Inspector Brandt** (Boss I), **Lucien Moreau** (Food Critic, Boss II), **Chad "Baron" Burger** (rival chain, Boss III), **Frau Kessler** (Tax Auditor, Boss IV), **Victor Steel** (Mega-Chain CEO, Boss V), **Mina** (your partner default name if player doesn't set one; replaceable), **Heir** (your child, named by you).

| Ch | Beat (2–3 lines) |
|---|---|
| 1 | Haluk hands you the keys: "A stand is small. A name is big. Make them say it." |
| 2 | First Rush: "Hungry people don't wait. Neither do dreams." Aylin appears with a drink cart. |
| 3 | A stranger with a clipboard watches you. "Smile. Wash. Breathe." Inspector Brandt arrives. |
| 4 | The Grill Night: you sign the lease on a real restaurant. Haluk: "Now the spit gets a roof." |
| 5 | The critic Lucien writes for the city. "He tastes lies. Cook honestly." You meet someone at a food festival. |
| 6 | Baron Burger opens across the street. Aylin helps you with a counter-plan. Wedding bells (if Family). |
| 7 | "A name on a door becomes a name on many." Franchise licence signed; a baby's laugh in the back office (if Family). |
| 8 | Frau Kessler audits your books; Victor Steel offers to buy you out. You say no. |
| 9 | Airport lights, tower views, a postcard from home. "Far is only a number." |
| 10 | Haluk's old photo. The heir takes the apron. "Taste is what we leave behind." Credits. |

## 10.8 Shop Events table (starting 14; extend to ≥ 24)

| ID | Name | Weight | Duration (game min) | Effect |
|---|---|--:|--:|---|
| `bus_tour` | Bus Tour Arrives | 6 | 20 | +20 Tourists, spend ×1.4 |
| `football_night` | Football Night | 6 | 90 | Drinks demand ×2, Orders +30% (night) |
| `rainy_day` | Rainy Day | 8 | 120 | Walk-ins −30%, Deliveries +60% |
| `truck_festival` | Food Truck Festival | 4 | 180 | Competition: traffic +20%, Rating bonus if Quality high |
| `supply_delay` | Supply Delay | 5 | 60 | Premium Quality unavailable; fix with Express (cost) |
| `power_cut` | Power Cut | 3 | 30 | Station outage; flip-breaker mini-game |
| `viral_moment` | Viral Moment | 4 | 60 | Influencer buff ×2 traffic |
| `birthday_party` | Birthday Party | 5 | 40 | Large Family order, tip bonus |
| `health_notice` | Health Check Notice | 3 | 120 | Cleanliness gets weighted ×2 → Boss hint |
| `vip_table` | VIP Table | 4 | 30 | VIP spawn; needs Secret Sauce |
| `payday` | Payday Lunch | 6 | 60 | Office Workers +50% |
| `student_deal` | Student Night | 5 | 90 | Students ×2, low spend |
| `heatwave` | Heatwave | 4 | 120 | Drinks ×2, Fryer slower |
| `street_party` | Street Party | 3 | 90 | Traffic ×1.5 + noise: patience −10% |

Reserve **real-time global events** (Brazil, Concert, Crab Rave, etc.) as is.

## 10.9 Review snippets & flavour (data pools; ≥ 60 each)

- **Positive:** *"Best Döner on the block!" · "Crispy fries, fast hands." · "Queue was long, worth every minute." · "The garlic sauce changed my life." · "Friendly staff, clean counter."*
- **Neutral:** *"Solid. Could be faster." · "Good food, small queue space."*
- **Negative (never mean):** *"Waited too long, but nice food." · "Sticky floor, please clean!" · "They forgot my Ayran."*
- **Idle tips line:** *"Haluk says: Taste is a habit."*, *"Aylin says: Hydrate!"*
- **Loading/Tip lines (EN+DE):** *"Pro tip: tap stations for Boost." · "Rest is a perk too." · "Spills hurt ratings."*

---
# PART 11 — ONBOARDING, FEEL-GOOD DIFFICULTY, EXISTING PLAYERS, SESSION DESIGN

## 11.1 First-Time User Experience (FTUE) — the first 10 minutes, second by second (P0)

| t | What happens | Rules |
|---|---|---|
| 0 s | Cold open: black → **Dynamic Island** appears, expands into the logo "DönerGame", warm sizzle sound, the phone "wakes". Skip button visible at 0.5 s. | ≤ 6 s total unless the player taps "Play Intro" in Settings. |
| 6 s | Directly **in the Shop** at Street Stand, Chapter 1. A friendly, single-line caption: *"Your first customer is coming."* | No account/login gating (existing login stays optional via Settings). |
| 10 s | First customer walks in. A ticket slides in. **Hand pointer** shows the first action. | Highlight only the *one* relevant control; dim the rest. |
| 10–40 s | First order: cut → assemble → serve. Crit-free, forgiving timer (×2 patience). Coin burst + "+€6". | Wrong tap = soft shake, no penalty in tutorial. |
| 40–60 s | Second and third orders, quicker. **Combo ×2** introduced with a ring animation. | Show the number tick on the Cash chip. |
| ≈ 60 s | Cash ≥ the first Upgrade price → **"Upgrade ready"** pulse on the tab. Tutorial walks through buying `k_knife` Lv 1 (a delightful change in the scene). | Always affordable within ~45 s by design. |
| 2–3 min | First **Hire** (Ch1 objective 3). The Talent Pool opens with a card flip reveal (Common cook). Staff start working visibly; **Idle Income** begins ("+€0.8/s"). | First hire is free or costs ≤ 25% of current Cash so it is *always* possible. |
| 4–6 min | **First Mini Rush** (30 s) with the ribbon + Overdrive teaser. | Rush is generous the first time. |
| 6–8 min | **Quests** app introduced (badge on home icon). First Daily claim. | The Goal Banner now says *"Open the Quests app."* |
| 8–12 min | Chapter 1 completes: **Chapter Card**, reward, Chapter 2 begins. | Show a *Net Worth* ping for the first time. |

**Tutorial system:** a step graph in data (`tutorial.js`): `{id, when(state), highlight(selector), text, advanceOn(event), skippable}`. Persist step; allow "Skip tutorial" any time; "Replay" in Settings. The tutorial never disables the browser back button and never traps the player in an unreachable state (test: spam taps).

## 11.2 Anti-frustration and "fairness" design (feel-good difficulty)

1. **No hard fail.** (See 4.3.) Bosses retry quickly; failures give *"Progress Kept"* partial rewards (e.g. 30%).
2. **Catch-up mechanics:** *Comeback Pack* if the player was away ≥ 3 days (Cash grant ≈ 20 min of income, a Boost token, a cozy message — never guilt-inducing). *Underdog Buff* after 2 failed Boss tries (+15% to boss performance stat; shown transparently).
3. **Soft gates, visible progress.** When a gate is purely money, show *time-to-afford*. When the gate is a Boss, show *readiness checklist* (Rating ≥ X, Cleanliness ≥ Y, Staff ≥ Z) with green ticks. No hidden requirements.
4. **Never lose items to a bug.** Every reward goes through a claim queue (`rewards.pending`), persisted before showing the animation.
5. **Anti-boredom:** at no time should the next meaningful action require > 5 minutes of passive waiting without an *optional* action available (Bounties, Daily, Family chat, Delivery dispatch, Lab research). The simulator's "idle gap" metric enforces this.
6. **Respect the player's time:** all long cinematics (Rebirth, Wedding, Boss Intro, Chapter Card) are **skippable after the first time**; "Quick Mode" setting reduces them globally.
7. **Clarity over complexity:** each screen has one primary action; advanced info is one tap deeper (tooltips/"i" sheet).

## 11.3 Existing players ("Release 1.00" saves)

- On first load of v2.0, show **"What's New in Empire 2.0"**: a 5-card carousel (New Shop · Staff & Upgrades · Chapters & Quests · Family · New Look) with art made from the Design System, a **"Start Tour"** or **"Skip"** choice. Existing players *skip* the FTUE but get a **mini tour** of the new Shop (4 steps).
- **Veteran Bonus:** *Founding Member* title, Kebux gift, Stars from old Rebirth level (`3 × level²`), staff migrated (3 starter cards), upgrades migrated, **Net Worth floor** compensation (3.5). A premium-looking **"Your progress, upgraded"** summary screen lists exactly what carried over — trust matters.
- **Start Chapter**: place them in the Chapter that matches their Net Worth/Rebirth (using the table in 5.6), with earlier chapters auto-completed (no forced replays), and unlocked apps matching their old Rebirth.
- **Backup first:** the automatic backup is shown in Settings with a one-tap "Restore v1 save" button (kept for 30 days / until the player deletes it).

## 11.4 Session design — three session lengths, all rewarding

| Session | What the game offers |
|---|---|
| **2 minutes** (check-in) | Collect Idle Income & Welcome Back, claim Daily, 1 Bounty, buy an upgrade with banked Cash, a Family chat. Dynamic Island shows what's ready. |
| **15 minutes** (focused) | A Rush Hour or two, Hands-On combos, one Quest set, one Delivery batch, a date, maybe a Boss attempt. |
| **60+ minutes** (binge) | Chapter completion, Rebirth planning, Lab research, Location expansion, Wedding/Legacy set-pieces, side-app excursions. |

**Reasons to return tomorrow:** Daily streak, Season Track, Bank interest, kids growing, Lab research finishing, Raid Boss events, limited Seasonal décor.

## 11.5 Notifications (in-game only)

No push, no external messaging. Use the **Dynamic Island** + **badges** + **Calendar**. Each notification has a priority (info/success/warn), a deep link, and an expiry. Limit to 2 non-blocking notifications per minute; batch the rest into the Notification Center (P2).

## 11.6 Accessibility & inclusivity checklist (P1)

- Contrast & colour-blind support (no red/green-only); icons + patterns.
- Text size 90–130%; line-height ≥ 1.35; no text in images.
- Reduce Motion & Haptics toggles; "Assist Mode" (bosses easier, longer timers) with **no stigma** wording ("Relaxed Mode").
- All interactive elements have names (`aria-label`), keyboard focus order is sane on desktop.
- Family features: free-text names with simple profanity filter *locally* (a small word list) and length limits; pronoun choices *he / she / they*; no assumptions about partner's gender; adoption equal to birth.
- Language: DE/EN toggle; no hard-coded strings in new code.

---

# PART 12 — QA, VERIFICATION & ACCEPTANCE CRITERIA

> You are the QA team too. **Test like a hostile but fair player.** Record results in `docs/TESTING.md` and summarise honestly in the morning report.

## 12.1 Test pyramid for this project

1. **Static:** `node --check` on every JS fragment and the built script; HTML well-formedness; no duplicate IDs in the DOM (script check); no `console.log` leftovers (allow `DG.log` behind debug); data validators (`selfCheck`).
2. **Pure unit tests (Node):** formulas (cost curves, Stars gain, multiplier stack, offline calc), data integrity, quest scaling, RNG determinism, migration functions (using fixtures).
3. **Simulation tests (Node):** economy sim profiles (5.11), family aging timeline, Boss pass-rate sim (e.g. at recommended readiness, a median player wins ≥ 85% of attempts; below readiness ≤ 35%).
4. **Browser smoke (Playwright/Chromium):** load, console errors, open every app, screenshot at 360×640, 390×844, 430×932, 768×1024 (phone shell centered), landscape 844×390 (check not broken), language DE/EN, Quality Low/High.
5. **Browser scenarios:** *New player 10-minute scripted run* (clicks via the debug API or DOM), *Existing save migration*, *Reload mid-Boss*, *Offline return after 3 h (simulate by editing `lastSeenAt`)*, *Rebirth flow*, *Wedding flow*, *Legacy flow via `skipTo('ch10')`*.
6. **Performance:** CPU throttling 4× via CDP, 60 s idle in Shop + 30 s Rush with max particles → measure long frames (> 50 ms) count ≤ 2%; memory (JS heap) growth < 20 MB over 5 minutes; DOM node count within budget.
7. **Visual review:** you must actually **look at the screenshots** (use the image viewing capability) and critique them against Part 8: alignment, spacing, truncated text, contrast, empty states. Fix, rescreenshot. Keep an `docs/screens/` folder with final screenshots (small JPEG/WebP, not in the build).

## 12.2 Regression checklist — every *reachable* legacy app must still open and basically work

**Live (must pass):** Dönerladen→Shop · PayPal (balance, history, send, cashback, gift card → Kebux) · Settings · Knast & Finanzamt · Trading + chart · ImportHub · Vinted · Ömobile (iframe doc loads!) · Garage/Customizer/Street Racing · Dein Weg (buy/sell business) · Darkweb · real-time Events · Admin/Developer panels (open only; do not change).
**Dormant (use `docs/REACHABILITY.md`):** must still **parse and boot without console errors** and must keep their save keys intact; test their UI *only* if you revived them (Influencer · Musiker · Fußballer/Trainer · Tipico · Casino · Immobilien · House 3D · Fishing · Golf · Own Agent · Clash of Döner · Skins · Events/Info · Leaderboard · Chat · Shard Shop). For each: *open → one primary action → leave → reopen* without console errors and with no leaked loops (check `requestAnimationFrame`/interval counts before/after).

## 12.3 Save-system test cases (P0)

| Case | Expectation |
|---|---|
| Fresh install, play 5 min, reload | Same state; autosave works |
| Old save (Rebirth 0, tiny money) | Migrates; Chapter 1–2; no loss |
| Old save (Rebirth 3, trading holdings, 2 businesses) | Migrates; Net Worth ≥ before; apps unlocked as before (or more) |
| Old save (Rebirth 5, cars, houses, careers) | Migrates; Chapter ~6–7 placement; assets retained; Stars granted |
| Corrupt `state.v2` | Falls back to defaults for v2 subtree without touching legacy; toast; backup retained |
| Forward-compat (`sv` higher than known) | Refuses to downgrade, loads read-only warning (don't wipe) |
| Multiple accounts (5) | Each migrates independently |
| Interrupt during save (kill tab) | One of the double-write copies loads |
| Import/Export roundtrip | Identical state hash |
| Offline return 3 h / 12 h / 3 days | Correct capped, efficiency-adjusted earnings; no negative time |
| Clock moved backwards | No negative earnings/exploit; clamp |
| Rebirth then reload | Stars persisted, kept/reset lists exact |
| Legacy (New Generation) then reload | Generation counter and inherited perks persisted |

## 12.4 Acceptance checklist (the "Definition of Done" for the entire update)

**Core:**
- [ ] New Shop scene with stations, tickets, queue, staff automation, Boost Tap, Combo/Crit.
- [ ] 36 dishes with Mastery; Daily Special; Combo Meals (P2).
- [ ] ≥ 48 upgrades with levels, Stepper (×1/×10/×100/MAX/Next Milestone), ROI recommendation.
- [ ] Staff 2.0 with Talent Pool, rarity, traits, training, morale, Manager.
- [ ] Locations (≥ 4 types working; 8 specified), Franchise idle income, Ledger.
- [ ] Rush Hour + Overdrive; ≥ 14 shop events.
- [ ] Bosses I–V implemented (at least Inspector + Critic fully, others at least functional); Raid Boss integration.
**Progression:**
- [ ] 10 Chapters with objectives, Goal Banner, chapter cards, story beats.
- [ ] Quests (Daily/Weekly/Story/Bounties), Daily Reward calendar.
- [ ] Rebirth → Stars → Mastery Tree (≥ 40 nodes), Rebirth ceremony.
- [ ] Achievements (≥ 80 implemented), Trophy Room, Codex (dishes/customers/staff), Season Track (P2).
- [ ] Economy Bridge: all legacy income routed/capped; Net Worth metric; `docs/ECONOMY.md` complete; sim report within targets.
**Family:**
- [ ] Amora → dates → Relationship levels → Proposal → Wedding scene → Honeymoon → Kids (≥ 2) with aging & Talents → Day Planner → Family perks → Legacy handover → New Generation (Gen 2) → Credits.
**Apps:**
- [ ] Quests, Stats, Trophies, Delivery, Bank, Lab (P1), Supply/Calendar (P2).
- [ ] Integration Sheets done for the live core; Minimum Integration for others; each dormant app has a documented decision (Revive / Keep dormant / Retire).
**UI/Feel:**
- [ ] Design tokens + components; Home redesign with widgets, folders, Island 2.0; new HUD; Settings modernised; Onboarding/FTUE; Toasts; transitions.
- [ ] FX catalog ≥ 25 animations implemented; ≥ 25 synthesized SFX; haptics; Quality tiers; Reduce Motion.
**Engineering:**
- [ ] `tools/build.mjs` reproducible; round-trip proof; smoke tests; economy sim; selfCheck; debug API; feature flags.
- [ ] Save migration + backups tested; no console errors; performance budget met; file ≤ 18 MB.
**Docs:**
- [ ] `PROGRESS.md`, `DECISIONS.md`, `BLOCKERS.md`, `docs/*`, `CHANGELOG.md` (DE+EN), `MORNING_REPORT.md` (DE).

## 12.5 Known-risk checks (explicit)

- **Ömobile iframe** loads after your changes (test visibly).
- **Three.js scenes** (Isla, House, Clash — *only if revived*) start/stop cleanly; no double renderers; no context loss on repeated open/close (open each 5×).
- **Memory leaks:** intervals/timeouts counted before/after opening/closing the Shop 20×.
- **Admin/online features** don't throw when Firebase is unreachable.
- **Dual definitions** (e.g., `evMoneyMult`) — your multiplier stack must pick up **both** the real-time events and admin events exactly once (no double-counting).
- **Money type safety:** NaN/Infinity/negative never reach the HUD; `Econ.safe()` guards.
- **Locale:** numbers display with comma in DE and dot in EN; compact units consistent.

---

# PART 13 — EXECUTION PLAN FOR THE NIGHT

> Work **phase by phase**. At the end of each phase: build, smoke test, update `PROGRESS.md`, commit, tag `stable-phase-N`. If a phase's P0 items are not green, do **not** move on. You may reorder *within* a phase freely. If you can run sub-agents/parallel workers, use them for independent, file-disjoint tasks (data tables, i18n strings, icon sprite, tests), but you (the lead) own integration and must re-run the build/tests after merging. Avoid two workers editing the same file.

## Phase 0 — Recon & Tooling *(≈ 5% effort)* — tier P0
Tasks: `P0-ENG-01 … 06` (3.1). Output: split source tree, reproducible build, round-trip proof, strip view, smoke harness, debug API stub, `docs/CODEMAP.md` v1, `docs/TESTING.md` v1. **Exit criteria:** `node tools/build.mjs --check` passes; original behaviour unchanged; smoke test passes on the *unmodified* game (this is your **baseline**: record any pre-existing console errors so you don't blame yourself later — list them in `docs/BASELINE.md`).

## Phase 1 — Foundation *(≈ 10%)* — P0
- `P0-FND-01` `DG` namespace, `register/boot`, error-isolated module init.
- `P0-FND-02` `DG.store` + migration framework + autosave bridge into `collectState/applyState` + backups.
- `P0-FND-03` `DG.bus`, `DG.flags`, `DG.i18n` (DE/EN) with number/plural formatting.
- `P0-FND-04` Pure data modules + validators + `selfCheck` (menu, upgrades, staff, locations, customers, events, quests, achievements, perks).
- `P0-FND-05` `DG.econ` core: currencies, `earn/spend`, multiplier stack, price curves, Net Worth, offline calc, `safe()`; **bridge** `money` ↔ `econ.cash()` with test.
- `P0-FND-06` `DG.sim` fixed-step clock + game time bridge (`gameHour/gameDay`) + time scale.
- `P0-FND-07` Design tokens CSS + base components (Button, Card, ProgressBar, Chip, Sheet, Modal, Toast, Tabs, Stepper, Tooltip, Skeleton) + UI Kit page (debug).
- `P0-FND-08` `DG.fx` (particles, floaters, countTo, shake, confetti, haptics) + `DG.audio` (WebAudio SFX core + bus + settings).
- `P0-FND-09` Perf monitor + Quality tiers + Reduce Motion plumbing.
- `P0-FND-10` Debug API + dev panel.
**Exit:** UI Kit page renders all components at 360 px; `selfCheck` clean; sim core runs in Node; save/load of `state.v2` works; flags default off for unfinished systems; commit + tag.

## Phase 2 — Shop 2.0 *(≈ 20%)* — P0/P1
- `P0-SHOP-01` Shop scene (SVG layers, day/night, Tier-1 Stand) + customer entities + queue.
- `P0-SHOP-02` Tickets & orders (multi-line), Hands-On actions (cut/assemble/fry/pour), Combo/Perfect/Crit.
- `P0-SHOP-03` Stations, Auto Levels, Boost Tap, staff assignment; **Staff 2.0** (pool, rarity, traits, training, morale).
- `P0-SHOP-04` Menu data (36 dishes), Mastery, Daily Special.
- `P0-SHOP-05` **Upgrades system** (48 defs, levels, milestones, buy modes, ROI) + Upgrades UI sheet.
- `P0-SHOP-06` Rush Hour/Overdrive, Shop Events (14), Ledger (daily).
- `P0-SHOP-07` Locations & Franchise model (aggregate sim), Manager; Takeaway/Restaurant tiers visuals.
- `P0-SHOP-08` Idle Income + Offline earnings + Welcome Back.
- `P0-SHOP-09` Reputation/Rating/Cleanliness/Spills; remove Lives/Feierabend popup; migration of legacy shop state.
- `P1-SHOP-10` Boss framework + Health Inspector (+ Food Critic if time).
- `P1-SHOP-11` Combo Meals, Marketing Campaigns, Trending dish.
**Exit:** a human could play 30 min of Chapters 1–3 purely in the Shop with no dead ends; smoke passes; perf budget OK; commit + tag.

## Phase 3 — Progression & Economy *(≈ 12%)* — P0
- `P0-ECO-01` Chapters 1–10 data, Goal Banner, chapter cards, unlock gates (`DG.progression.isUnlocked`), re-pointing `isAppUnlocked`.
- `P0-ECO-02` Quests (Daily/Weekly/Story/Bounty) + Daily Reward calendar + reward claim queue.
- `P0-ECO-03` Rebirth redesign: Stars formula, reset/keep lists, ceremony, Prestige screen; Mastery Tree data + UI (≥ 40 nodes).
- `P0-ECO-04` Net Worth & Stats app (ledger, charts, multiplier breakdown).
- `P0-ECO-05` **Economy Bridge** audit table + wrappers + dailyCaps for legacy sources + Dein Weg/Trading rescales.
- `P1-ECO-06` Achievements (≥ 80) + Trophies app + Codex.
- `P2-ECO-07` Season Track, Loot Crates.
- `P0-BAL-00` First sim pass (profiles) → coarse tuning so pacing is near targets *before* UI polish.
**Exit:** campaign Chapters 1–10 are *reachable* (stub bosses allowed temporarily), sim within ±25% of targets, migration of old saves works, commit + tag.

## Phase 4 — New GUI *(≈ 10%)* — P0
- `P0-UI-01` Home redesign (widgets, grid, folders, dock, wallpaper time-of-day), App Library.
- `P0-UI-02` HUD Currency Bar + Goal Banner + Island 2.0 live activities.
- `P0-UI-03` Navigation (back/history, sheets, transitions, toasts).
- `P0-UI-04` Settings redesign; language switch; quality/accessibility options.
- `P0-UI-05` FTUE/tutorial system + existing-player "What's New" + Veteran summary.
- `P1-UI-06` Icon sprite (SVG) and replacement of chrome emoji; re-skin headers/buttons of **all legacy apps** via tokens (global CSS pass; no per-app rewrite).
**Exit:** every screen reachable and consistent; screenshot review done; commit + tag.

## Phase 5 — Life & Family *(≈ 8%)* — P1
`P1-FAM-01` Family state + Amora (candidates, chat, dates) · `P1-FAM-02` Relationship, Partner perks, Gifts (hook to Vinted/Import) · `P1-FAM-03` Proposal + Wedding scene + Honeymoon · `P1-FAM-04` Kids (aging, care, education, talents, perks) · `P1-FAM-05` Day Planner + Happiness + Family events (≥ 30) · `P1-FAM-06` Home/Comfort integration (house app link) · `P1-FAM-07` **Legacy**: Handover ceremony, Heir, New Generation (Gen 2 content hooks), Legacy Hall, Credits · `P2-FAM-08` Photos album, Sunday Dinner, Pets (P3).
**Exit:** a full scripted run via `skipTo`: date → marry → child → age to Teen → Legacy → Gen 2 starts. Save/reload at each step.

## Phase 6 — New Apps *(≈ 10%)* — P1/P2
`P1-APP-01` Delivery (orders, riders, vehicles, auto-dispatch, map-lite) · `P1-APP-02` Bank (savings, loans, credit score) · `P1-APP-03` Lab (research tree, tasting animation, VIP recipes) · `P2-APP-04` Supply (market, contracts, stock) · `P2-APP-05` Calendar + Notification Center.
**Exit:** each app has full empty/locked/maxed states and Quests/Achievements hooks.

## Phase 7 — Integration of existing apps *(≈ 5%)* — P1/P2
Live core first (7.9), then Minimum Integration, then (P2) revival candidates one at a time. Produce `docs/INTEGRATION.md`. Fix jail/confiscation rules (7.9). Verify caps via sim.

## Phase 8 — Juice & Polish *(≈ 5%)* — P1/P2
Animation catalogue (9.2) completion, SFX list (9.6), generative music (P2), haptics, wallpaper, Rebirth/Wedding/Boss cinematics, microcopy pass, loading tips, empty-state art.

## Phase 9 — Balance & Tuning *(≈ 8%)* — P0
Run the full simulator with all systems; tune constants in `economy.js` until the targets hold; verify no dead zones; verify Boss pass rates; verify Family timeline vs campaign time; re-run after final content changes; write `docs/ECONOMY.md` and `docs/sim-report.md`.

## Phase 10 — QA, Performance, Docs, Release *(≈ 7%)* — P0
Run the full test pyramid (12.1), regression checklist (12.2), save cases (12.3), accessibility pass (11.6), file-size check, `MODDED=false` check, flag defaults, version label "Version 2.0 · Empire", `CHANGELOG.md` (DE+EN), `MORNING_REPORT.md` (German), final `dist/doenergame.html`, tag `v2.0-empire`.

## 13.1 Backlog IDs (single source for PROGRESS.md)

Create `PROGRESS.md` at the very start listing **every** ID above plus the sub-bullets below. Use this exact format so the owner can scan it:

```
| ID | Title | Tier | Status | Verified by | Notes |
```

Additional tickets to include (not exhaustive): `P1-LOC-*` per location type; `P1-BOSS-02..05`; `P2-BOSSRUSH-01`; `P1-I18N-01` (DE/EN completeness check); `P1-A11Y-01`; `P2-LOCK-01` (lock screen); `P2-WIDGET-01`; `P3-3D-01` (3D diorama); `P3-PET-01`; `P2-CLASSIC-01` (Classic Shop mode).

## 13.2 What to do when something goes wrong

| Symptom | Action |
|---|---|
| Build breaks after your change | `git diff`, `git checkout -- <file>` or revert the commit; re-run smoke. Never "fix forward" blind. |
| Smoke test reveals a legacy regression | Stop feature work, bisect with `git bisect` or the stable tags, fix, add a regression test. |
| The simulator can't hit targets | Adjust **cost growth `g`, Stars `k`, Idle ratio, Location income** (in that order) before touching content; document the change. |
| A module is flaky | Put it behind its flag (off), log in `BLOCKERS.md`, ship without it. |
| Running low on effort | Execute the **Cut Line** (0.8) — stop features, run Phase 9→10. |
| Context compaction | Re-read `PROGRESS.md`, `DECISIONS.md`, `docs/CODEMAP.md` first. |

## 13.3 The final deliverables

1. `dist/doenergame.html` — the playable single-file game (≤ 18 MB).
2. Source tree (`src/`, `tools/`, `docs/`) + `README_DEV.md` (how to build/test/tune in 10 lines).
3. `MORNING_REPORT.md` (German) — **structure**: (1) *Kurzfassung in 5 Sätzen*; (2) *So probierst du es aus* (3 Schritte); (3) *Was ist neu* (nach Pillar); (4) *Verifiziert vs. unverifiziert* (ehrliche Tabelle); (5) *Bekannte Probleme/Blocker*; (6) *Balance-Ergebnisse* (Sim-Tabelle: Zeit bis Ende für 3 Profile); (7) *So machst du es rückgängig* (Tags/Backups); (8) *Nächste Ideen*; (9) *Deine Entscheidungen, die ich getroffen habe* (Top 10 aus `DECISIONS.md`).
4. Git tags: `stable-phase-0…10`, `v2.0-empire`.

---
# APPENDICES

## APPENDIX A — CODE MAP OF THE ORIGINAL FILE (`doenerladen_3.html`, line numbers as of upload)

> Re-verify with `grep -n`; line numbers move when you edit. Use the **stripped view**. Lines marked ⚠ are gigantic single lines — never print them.

### A.1 Top-level blocks
| Lines | Content |
|---|---|
| 1–9 | `<head>`, meta, `<title>DönerPhone</title>` |
| 10–3748 | `<style>` (⚠ lines 171, 216, 2049, 2050, 2275, 2883 contain embedded WebP/JPEG/WOFF2/SVG data URIs) |
| 3749–4953 | `<body>`: `#phone`, `#statusBar`, `#hud`, `#screens`, overlays, `<audio>` tags (⚠ 4933–4937, 4942) |
| 4954–11249 | Script 1 — Three.js r186 + addons + GSAP + simplex-noise (⚠ minified long lines) |
| 11250–11261 | Script 2 — DP3 assets: `DP3_CHAR_GLB` (⚠ 11251), `DP3_MAD_GLB` (⚠ 11253), `SK_COIN96/160`, Draco WASM/JS (⚠ 11259–11260) |
| **11262–29571** | **Script 3 — the main IIFE** (all game logic) |
| 29572–31782 | `<script type="text/plain" id="omSrc">` — Ömobile document, `@@SCRIPT@@`-escaped (⚠ 29572–29575, 30646, 30650) |

### A.2 HTML screens (`<div class="screen" id="screen-…">`; header line = `appHeader`)
3800 Ömobile (`screen-mobile`, bridge to the `omSrc` document) · 3832 Meine Garage · 3841 Straßenrennen · 3885 Auto · 3936 Dein Weg (`weg`) · 3949 Unternehmen · **4007 Dönerladen (`screen-doener`) — the app that becomes the new Shop** · 4031 PayPal (`screen-paypal`) · 4083 Knast & Finanzamt · 4118 Darkweb · 4210 Influencer · 4288 Musiker · 4390 Fußballer · 4486 Tipico · 4552 Vinted · 4594 Trading · 4605 Chart · 4631 ImportHub · 4668 Casino · 4741 Einstellungen · 4782 Rangliste · 4787 Chat · 4793 Admin. Overlays 4806–4932: start screen, Feierabend/shop, PayPal confirm, login, ask, tax pop-up, jail, biz event, rebirth, game over. *(Screens that exist in the markup but have **no home icon / `openApp` entry** in this build — dormant: `influencer, musiker, agent, cod, avatar, news, shards, immobilien, fussball, tipico, casino, rangliste, chat`. Their JS sections in A.3 (lines 13757–25930) are the dormant bulk of the file: roughly lines 13757–17837 careers/Tipico/football, 17838–20620 Isla/House/fishing/golf, 20621–21617 Own Agent, 22263–24575 Clash/DP3/House v3, 25409–25822 Skins.)*

### A.3 Main script sections (`// ====` markers)
| Line | Section |
|---|---|
| 11262–11277 | Firebase/online config (`ONLINE_CONFIG`, project id etc.) |
| 11278 | SOUND (`sfx*` helpers) |
| 11300 | APP NAVIGATION (`openApp`, `KEEP_APPS`, `currentApp`) |
| 11378 | Ingredients / Menu / Customers / Rebirth tables (`ING`, `MENU`, `CUSTOMERS`, `REBIRTH_LEVELS`, `APP_UNLOCKS`) |
| 11420 | Server clock & auto-update (`version.txt`) |
| 11446 | Real-time events (`EVENTS`, `EV_*`, `evListAll`, `evMoneyMult`) |
| 11468 | Mini-Events (every 90 min) |
| 11520 | Light effects for music events (`FX`) |
| **11852** | **STATE** (`MODDED`, money formats `fmtMoney/parseAmt`, `let money…`) |
| 11965 | PayPal (`logTx`, `spend`, cashback, history) |
| 12004 | `updateHud` · 12008–12011 perm bonuses · **12020 `pickOrder`** · **12065 `arriveCustomer`** · 12078 `acceptOrder` · 12100 `onIngredientTap` · **12112 sell handler** · 12140 `endGame` |
| 12146 | Upgrade shop (`shopDefs`, `renderShop`, `openShop`) |
| 12178 | Import / Vinted / Werbung |
| 12236 | `tickWarehouse` |
| 12575 | Trading |
| **12893** | **Dein Weg — businesses** (`BUSINESS_TEMPLATES`, `BIZ_STAFF`, `BIZ_UPGRADES`, `GAME_HOUR_MS`, `BIZ_EVENTS`) |
| 13326 | Mobile: car buying app (legacy) |
| 13601 | Garage & Customizer |
| 13757 | Careers: Energy + XP + Skill points (`carEn`, `carGainXp`, `carHudUpdate`) |
| 13793 | Influencer |
| 14335 | Musician |
| 14793 | Street Racing |
| 14912 | Seasons (rotate every 25 real minutes) |
| 14969 | Game state for driving |
| 15245 | Tipico betting |
| 15630 | Footballer career (Player) |
| 16964 | Trainer career |
| 17838 | Immobilien (Isla Döneria map, notary, build, multiplayer) |
| 19025 | Fullscreen layer (house, build, fishing, golf) |
| 19479 | 3D House v2 (own engine) |
| 20314 | Fishing · 20437 Golf · 20557 Online sync |
| 20586 | Piano event songs |
| **20621** | **OWN AGENT** — 3D warehouse tycoon |
| 21618 | Hack Attack film + Galaxy mutation |
| 21874 | Boss fight every hour → Shards |
| 22049 | Shard Shop |
| 22101 | v1.00 Admin abuse / Events app |
| 22263 | Clash of Döner (Beta) |
| 23156 | Guthabenkarten → Kebux → Juwelen |
| 23239 | Event table (admin set) · 23272 admin panel nav |
| 23295 | DP3 Three.js core |
| 23785 | Skins style editor |
| 23926 | House 3D v3 |
| 24306 | Clash 3D arena |
| 24576 | Isla Döneria 3D |
| **25200** | **ECONOMY: Währungsreform, wealth tax, city treasury, update pop-up, admin economy recommendation** |
| 25409 | Skins / Spind / Item Shop / Kebux |
| 25823 | Isla News · Mayor · Treasury · weather |
| 25930 | Developer area (admin) |
| 26102 | Darkweb (SHD) |
| 26437 | Finanzamt & Knast |
| 26822 | Music |
| 26926 | Cleanliness / Staff / Rating (shop) |
| 26956 | PayPal app UI (incl. Rebirth panel, line ~26979) |
| 27046 | Casino: Slots · 27198 Blackjack · 27288 Roulette |
| 27365 | Settings |
| 27371 | Start / Retry |
| **27412** | **SAVE SYSTEM 1.0/2.0** (`collectState` 27541, `applyState` 27612, `RELEASE_VERSION` 27494, encrypted saves 27507, accounts) |
| 27558 | Ömobile bridge (`omDoc` 27587) |
| 27593 | Season 3 preparation / S2 money migration |
| 27796 | ONLINE: live events & admin messages (Firebase) |
| 27869 | Big text overlay etc. |
| 31784 | EOF |

### A.4 Key identifiers to reuse
`el(id)`, `showToast`, `spend`, `logTx`, `updateHud`, `fmtMoney`, `parseAmt`, `money`, `tickets`, `rebirthLevel`, `upgrades`, `employees`, `cleanliness`, `ordersDone`, `gameDay`, `gameHour`, `GAME_HOUR_MS`, `evListAll`, `evMoneyMult`, `isAppUnlocked`, `applyAppLocks`, `openApp`, `currentApp`, `KEEP_APPS`, `collectState`, `applyState`, `currentAccountId`, `SAVE_NS`, `MODDED`, `ON` (online state), `ONLINE_CONFIG`.

## APPENDIX B — GLOSSARY (use these exact English terms in UI & code comments)

| Term | Definition | DE helper (in German text keep the English term) |
|---|---|---|
| **Cash** | main currency € | "Cash" / "Geld" (HUD: €) |
| **Stars** | prestige currency | "Stars" |
| **Know-How** | research currency | "Know-How" |
| **Kebux** | cosmetic currency (existing) | "Kebux" |
| **Shards** | Raid Boss currency (existing) | "Shards" |
| **Upgrade** | levelled purchase | "Upgrade" |
| **Perk** | permanent or timed bonus | "Perk" |
| **Buff / Debuff** | timed modifier | "Buff / Debuff" |
| **Combo** | streak multiplier in Hands-On | "Combo" |
| **Perfect** | timing/precision hit | "Perfect" |
| **Crit** | critical serve (×3) | "Crit" |
| **Rush Hour** | high-demand period | "Rush Hour" |
| **Overdrive** | Rush bonus state | "Overdrive" |
| **Boss** | scripted challenge encounter | "Boss" (never "Döner-Boss") |
| **Raid Boss** | hourly online boss event (existing) | "Raid Boss" |
| **Rebirth** | prestige reset | "Rebirth" |
| **Tier** | Rebirth Tier / Location Tier / Station Tier | "Tier" |
| **Mastery** | per-dish skill; Mastery Tree = Stars sink | "Mastery" |
| **Skill Tree** | node graph | "Skill Tree" |
| **Chapter / Act** | campaign structure | "Chapter / Act" |
| **Quest / Daily / Weekly / Bounty** | task types | same |
| **Streak** | consecutive-day counter | "Streak" |
| **Season / Season Track** | 14-day cycle | same |
| **Loot Crate** | earn-only reward box | "Loot Crate" |
| **Codex / Collection** | discovery books | same |
| **Trophy / Achievement** | milestones | same |
| **Location / Franchise / Manager** | multi-shop system | same |
| **Idle Income / Offline Earnings** | passive income | same |
| **Ledger** | daily accounting | "Ledger" |
| **Net Worth** | total asset value | "Net Worth" |
| **Staff / Talent Pool / Rarity** | hiring | same |
| **Hands-On / Manager Mode** | play styles | same |
| **Heir / Legacy / Generation** | late-game family loop | same |
| **Reputation / Rating** | fame and stars | same |
| **Delivery / Dark Kitchen** | online orders | same |
| **Boost Tap** | tapping a station to speed it up | same |

**Forbidden patterns:** *Döner-Endboss, Dönerlevel, Kebab-Prestige, Dönerrebirth, Dönerboss, Super-Dönerupgrade* and any `German-noun + English-noun` compound used as a mechanic name. Dish names remain (Döner Kebab, Dürüm, Köfte…).

## APPENDIX C — FORMULA CHEAT SHEET (pure functions in `formulas.js`)

```js
// Upgrade cost & bulk buy
const cost = (u, n) => Math.floor(u.base * Math.pow(u.g, n));
const bulkCost = (u, n, k) => Math.floor(u.base * Math.pow(u.g, n) * (Math.pow(u.g, k) - 1) / (u.g - 1));
const maxAffordable = (u, n, cash) => {              // largest k with bulkCost <= cash
  const first = u.base * Math.pow(u.g, n);
  if (cash < first) return 0;
  return Math.min(u.max - n, Math.floor(Math.log(1 + cash * (u.g - 1) / first) / Math.log(u.g)));
};
// Effect with milestones (own multiplier doubles at 10/25/50/75/100)
const milestoneMult = lv => [10,25,50,75,100].reduce((m, t) => m * (lv >= t ? 2 : 1), 1);   // tune: ×1.5 for late ones
const effect = (u, lv) => (u.mode === 'mult' ? Math.pow(1 + u.per, lv) : 1 + u.per * lv) * milestoneMult(lv);

// Multiplier stack: additive inside groups, multiplicative between groups
const stack = groups => Object.values(groups).reduce((m, g) => m * (1 + g.reduce((a, b) => a + b, 0)), 1);

// Diminishing returns for capped bonuses
const soft = (x, cap, k) => cap * (1 - Math.exp(-x / k));

// Stars on Rebirth
const starsGain = (runEarnings, claimed, k = 6, R = 1e6) => Math.max(0, Math.floor(k * Math.sqrt(runEarnings / R)) - claimed);

// Spawn rate (customers per minute)
const spawnRate = L => L.base * L.footTraffic * L.timeOfDay * (0.6 + 0.16 * L.rating) * L.marketing * L.event * L.rush;

// Satisfaction 0..100
const satisfaction = o => clamp(100 * (0.35 * (1 - o.waitFrac) + 0.25 * o.accuracy + 0.2 * o.quality + 0.1 * o.clean + 0.1 * o.priceFair), 0, 100);

// Offline earnings
const offline = (elapsedMs, capMs, idlePerSec, eff) => Math.min(Math.max(elapsedMs, 0), capMs) / 1000 * idlePerSec * eff;

// Staff
const staffSpeed = (base, lvl, rarityMult) => base * (1 + 0.06 * lvl) * rarityMult;
const trainCost = (roleBase, lvl) => Math.floor(roleBase * Math.pow(1.28, lvl));

// Savings interest per game day: r = 0.2%..0.8% by Bank level, capped at 5×(income/day)
// Credit score 300..850: +on-time ledger days, +net worth tier, -loans/NW ratio, +tax compliance
```

**Sanity ranges to assert in tests:** `0 < g < 1.5`, `base ≥ 1`, `max ≥ 1`, multiplier stack ≤ configured ceiling (e.g. 1e9 late-game), `starsGain` monotonic in earnings, no function returns `NaN`.

## APPENDIX D — IDEA VAULT (extra ideas to pick from if you are ahead of schedule)

Ranked by *impact ÷ effort*. Implement from the top, only after P0/P1 are green.

1. **Photo Mode (P2):** pause + free camera in the Shop scene, filters, save a PNG. Great for sharing.
2. **Combo Meals Builder (P2):** drag items into a tray, name the bundle, see predicted income lift.
3. **Staff Banter (P2):** small speech-bubble chatter between staff (data-driven lines) → character.
4. **Customer Regulars Wall (P2):** pin photos of Fans with stories (Codex integration).
5. **Daily Challenge Seed (P2):** same seed for everyone each day (deterministic RNG) — a fair "daily bake" with a local best score table.
6. **Weather in Shop (P2):** from the shop's own weather state; rain umbrellas, snow on sign; affects traffic.
7. **Seasonal Décor Packs (P2):** Winter lights, Ramadan evening lanterns, Summer terrace, Halloween pumpkins (cosmetic, earnable).
8. **Street Musician Cameo (P3):** NPC that boosts mood when tipped.
9. **Competitor Map (P3):** see rival shops' threat level, choose tactics.
10. **Health Inspector Gradebook (P2):** a visible A/B/C sign on the door; Rep bonus at A.
11. **Cooking Challenge Weekend (P2):** limited mini-game: assemble 20 dishes in 60 s for a Legendary staff card.
12. **Staff Stories (P3):** every Legendary has a 3-step personal quest.
13. **Neighbourhood Charity (P2):** donate Cash/meals for Rep and kindness points; unlocks Community perks (wholesome).
14. **Friendship System (P3):** Aylin's story arc (rival → ally) with milestones.
15. **Home Garden (P3):** grow herbs that feed the Lab (ingredients).
16. **Pet Companion (P3):** shop cat that sits on the counter; random tiny buffs; fun animations.
17. **Time Capsule (P3):** bury items now, open them next Generation for a surprise.
18. **Mini-Games Arcade (P3):** bring the best bits (golf, fishing, football penalty) into a "Break Room" with daily scores.
19. **Street Art Wall (P3):** paint your sign/wall with a pixel editor; shows in the Shop.
20. **Radio App (P3):** generative lo-fi stations; event songs appear as "special broadcasts".
21. **Leaderboards by Generation (P2):** online (existing Firebase) with anonymous nicknames.
22. **Cloud Sync Health Check (P3):** show "Saved ✓" and last cloud save time clearly.
23. **Recipe Sharing Codes (P3):** export/import a custom Combo Meal as a short code.
24. **Voice-over "Chef bark" lines (P3):** synthesized grunts/beeps like Animal-Crossing speech for dialogue boxes.
25. **Gift Shop Souvenirs (P3):** sell merchandise (mugs, T-shirts) — a new passive income layer fed by Reputation.
26. **Rooftop Garden Bar (P3):** Skyline Tower upgrade, evening-only special.
27. **Staff Uniform Designer (P3):** colour/pattern picker applied to all staff.
28. **Newspaper (P2):** morning headline reflecting your Chapter ("Local stand rises!") — flavour + hints.
29. **Mentor Visits (P2):** Uncle Haluk drops by with a quiz/skill-test giving a Perk if answered right (tie into Mastery).
30. **Speedrun Timer (P2):** optional run clock + splits for Chapters (feeds "Speedrunner" achievement).
31. **Season Finale Boss (P3):** a themed Boss at Season end with limited cosmetics.
32. **Gifting between family members (P3):** partner likes → perks.
33. **Accessibility Presets (P2):** one-tap "Relaxed", "Focus", "Low-Power" presets bundle settings.
34. **Battery Saver Mode (P2):** caps FPS to 30, disables FX, reduces timers on mobile.
35. **Staff Social Hub (P3):** after-work events boost morale (a weekly team dinner mini-event).
36. **Cooking Show Event (P3):** a "Live Stream" mini-event where viewers vote the next dish (local simulation).
37. **Franchise Rivalry League (P3):** async comparison vs. generated "rival owners" (offline-friendly).
38. **Seasonal Boss Weekly Cosmetics (P3):** unique sign skins.
39. **Heirloom Items (P3):** objects that carry stories across Generations (first coin, Haluk's knife).
40. **Dream Sequence Cutscene (P3):** after Rebirth, a short stylised montage that recaps your run stats.

## APPENDIX E — RISK REGISTER (live; copy into `BLOCKERS.md` and update)

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| 1 | Splitting the monolith breaks subtle ordering (function hoisting, TDZ of `let/const`) | M | H | Round-trip proof; keep fragment order identical; run baseline smoke on the rebuilt unmodified game. |
| 2 | `omSrc` escaping broken | M | H | Treat as opaque blob in the builder; test Ömobile open after every build. |
| 3 | Double-counting multipliers (events, admin, perks) | H | M | Single `Econ.mult`; test with debug prints; "Why am I earning this?" sheet. |
| 4 | Inflation from legacy hard-coded payouts | H | H | Economy Bridge + caps; sim includes side-app income bands. |
| 5 | Save migration bug | M | Critical | Backup first; fixtures; idempotent; flag-gate; restore button. |
| 6 | Performance on phones | H | M | Quality tiers, pooling, DOM budgets, throttle tests. |
| 7 | Scope explosion | H | H | Tiers + Cut Line; features behind flags; finish-over-start rule. |
| 8 | UI inconsistency (legacy apps) | H | M | Global token pass + header/button re-skin instead of per-app rewrites. |
| 9 | String/i18n gaps | M | M | `selfCheck` validates keys; fallback to EN. |
| 10 | Time/clock cheating or negative deltas | M | M | Clamp, monotonic checks, server time if present. |
| 11 | Three.js scenes leak contexts | M | M | Start/stop discipline; test open/close ×5. |
| 12 | Family content tone missteps | L | H | Wholesome-only rule; review all copy; no sensitive events. |
| 13 | Long single-line assets pollute tool output | H | M | Strip view; `cut -c`; never print raw. |
| 14 | Hidden dependency on `MODDED`/test flags | L | M | Grep `MODDED`; ensure false in dist; test both builds. |

## APPENDIX F — YOUR FIRST 25 ACTIONS (kick-off script)

1. Create `PROGRESS.md`, `DECISIONS.md`, `BLOCKERS.md` skeletons (copy IDs from Part 13).
2. `git status`; confirm the original HTML is present; copy to `legacy/doenerladen_3.original.html`; commit.
3. Write `tools/strip.mjs`; produce `build/stripped.html`; skim Appendix A against reality; fix the code map.
4. Write `tools/split.mjs`; split; commit `src/`.
5. Write `tools/build.mjs` + `tools/roundtrip.mjs`; prove identity; commit.
6. Install/locate Playwright + Chromium; write `tools/test/smoke.mjs`; run on **baseline**; record `docs/BASELINE.md`.
7. Create fixtures from the *old* build for saves (fresh / mid / endgame).
8. Add the `DG` skeleton (`register/boot`), flags, bus, i18n stub; build; smoke; tag `stable-phase-0`.
9. Implement `store` + migration scaffold + backup; test with fixtures.
10. Implement pure `data/*` + `selfCheck`; run.
11. Implement `econ` core + bridge test (`money === cash()`); run unit tests.
12. Implement `sim` clock; connect to `gameHour/gameDay`.
13. Add design tokens + UI Kit components; screenshot the UI Kit; review.
14. Implement `fx` and `audio` cores; demo them in the UI Kit.
15. Build the Shop Scene (static) → customers → tickets → Hands-On → stations → staff → upgrades (in this order); smoke after each.
16. Add Idle/Offline + Ledger; test with `offline(180)`.
17. Add Chapters/Goal Banner/Quests/Daily; test Chapter 1–3 end-to-end.
18. Implement Rebirth/Stars/Mastery Tree; test with `skipTo`.
19. Run the first economy sim; coarse-tune.
20. Redesign Home/HUD/Island/Navigation/Settings/FTUE; screenshot review.
21. Implement Family layer end-to-end; test the scripted run.
22. Implement Delivery/Bank/Lab; then Stats/Trophies polish.
23. Integrate legacy apps through the Economy Bridge; document.
24. Juice pass; SFX; haptics; reduce-motion QA.
25. Final sim, full QA, docs, `MORNING_REPORT.md`, tag `v2.0-empire`.

## APPENDIX G — STYLE OF WORK (final reminders)

- **Be decisive.** You were chosen because you can design, build and verify end to end.
- **Delight is part of correctness.** A feature without feedback is unfinished.
- **Boring reliability beats clever fragility.** Prefer simple data tables and small pure functions.
- **Write for the owner.** He built this game himself; leave the codebase *easier* than you found it (clear names, comments at the data tables, a 10-line README).
- **Tell the truth in the report.** If the wedding scene isn't polished, say so. If Delivery is flagged off, say so. He will thank you for honesty and be able to continue from exactly where you stopped.
- **Fun first.** If a rule in this document makes the game less fun at the keyboard, bend the rule, log the decision, and make the game fun.

# === END PROMPT ===

---

> **Für Ömer (nach dem Prompt):** Wenn Opus morgens fertig ist, öffne zuerst `MORNING_REPORT.md`, dann `dist/doenergame.html` auf dem Handy und am PC. Wenn dir etwas nicht gefällt, schreib in der nächsten Session einfach: *„Read PROGRESS.md and DECISIONS.md, then change X"* — alles Wichtige steht dort drin. Viel Spaß mit Empire 2.0! 🥙👑
