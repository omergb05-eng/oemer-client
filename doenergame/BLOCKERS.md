# BLOCKERS & RISKS

| # | Item | Status | Notes |
|---|---|---|---|
| B-001 | Relaxed sim profile runs long on some seeds (after Phase 9: seed 7 5:55, seed 3 7:21 vs 4.4–5.6 h) | open (accepted) | 4/5 seeds within ±25% overall; Fast and Median are inside their windows on seed 7. The relaxed profile idles a lot and its rating sits below boss thresholds; shop extras (campaigns/trending, not simulated) help. |
| B-002 | Round trip `--no-v2` is no longer byte-identical | expected | Legacy hooks (openApp/applyState/collectState/jail/wealth tax/musFinish) were added on purpose; see docs/INTEGRATION.md → "Legacy edits". The original stays in `legacy/`. |
| B-003 | Dein Weg prices not rescaled | accepted | See D-018: income is capped through the bridge instead. |
| B-004 | No real device test | open | Tested only headless (Chromium 390×844 and 360×640). Please check iOS Safari / Android Chrome. |
