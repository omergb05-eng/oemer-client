# Reachability audit (P0-ENG-07) — legacy build "Release 1.00"

Method: static analysis of `openApp()` (`src/js/main/020-app-navigation.js`, `KEEP_APPS` whitelist) +
runtime listing of `#screen-home [data-app]` icons and `.screen` elements in headless Chromium
(`tools/test/out/reachability.json`) + grep of every `openApp('…')` call site.

`openApp(id)` returns immediately unless `id ∈ KEEP_APPS = {home, settings, doener, paypal, knast, darkweb,
vinted, import, weg, business, trading, asset-chart, mobile, garage, car-detail, drive, admin}`.

| Screen | Entry point in Release 1.00 | Status |
|---|---|---|
| home, doener, paypal, settings, knast | home icons | **LIVE** |
| trading (+asset-chart) | home icon, Rebirth ≥ 2 | **LIVE (gated)** |
| import, vinted | home icons, Rebirth ≥ 3 | **LIVE (gated)** |
| mobile (Ömobile iframe doc), weg (+business) | home icons, Rebirth ≥ 4 | **LIVE (gated)** |
| darkweb | home icon, Rebirth ≥ 5 | **LIVE (gated)** |
| garage, car-detail, drive | garage icon appears when a car is owned | **LIVE (gated)** |
| admin | Settings → tap online status 5× + credentials | LIVE (protected) |
| influencer, musiker, fussball, tipico, casino, immobilien, agent, cod, avatar, news, shards, rangliste, chat | markup + JS present; **not in KEEP_APPS**; `openApp('cod')`, `openApp('shards')`, `openApp('karriere')` call sites return early | **DORMANT** |

Decision for v2: dormant apps stay dormant (see DECISIONS.md D-012). Their save keys are carried through
`collectState()` untouched.
