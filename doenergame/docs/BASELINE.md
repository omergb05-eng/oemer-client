# Baseline (unmodified legacy build)

Recorded with `node tools/test/smoke.mjs --file=legacy/doenerladen_3.original.html --baseline --shots`
on headless Chromium (Playwright), viewport 390×844, **all network blocked** (offline, `file://`).

| Check | Result |
|---|---|
| Load time (file://, headless) | ≈ 0.8 s |
| Console errors / page errors | **none** (Firebase/gstatic/version.txt fetch failures are filtered as expected offline noise) |
| New account via start screen | works |
| Home icons visible | doener, paypal, settings, knast, trading🔒2, import🔒3, vinted🔒3, mobile🔒4, weg🔒4, darkweb🔒5 (+ hidden: shards `data-gone`, garage until a car is owned) |
| Apps that open on a fresh account | doener, paypal, settings, knast (others are Rebirth-locked → toast) |
| Legacy shop loop (accept → ingredients → sell) | works, 3 orders → 25,00 € |
| Reload → resume account → money persisted | yes (25,00 € → 25,00 €) |

Pre-existing console errors to tolerate: **none**.
