# Morning Report — DönerGame v2.0 „Empire“

Branch: `claude/magical-hopper-up8sua` · fertige Datei: `doenergame/dist/doenergame.html` (15,6 MB, offline lauffähig) · Tag `v2.0-empire` = Commit `f3b1493` (nur lokal gesetzt, siehe Abschnitt 7)

## 1. Kurzfassung in 5 Sätzen
1. Das Empire-Update ist eingebaut: ein neuer **Shop 2.0** mit Hands-On-Minispiel, Staff, 53 Upgrades, 36 Gerichten, Locations und Kampagnen, eine **Kampagne mit 10 Kapiteln** und 6 Bossen sowie **Rebirth mit Stars und Mastery Tree**.
2. Neu sind auch Quests, Trophäen, Stats, Bank, Delivery, Lab und eine komplette **Familien-Ebene** (Amora, Hochzeit, Kinder oder Solo-Weg, Legacy-Übergabe).
3. Die alten Apps, Admin-Tools, das Speichersystem und alle Online-Funktionen sind unverändert da. Neu ist eine **Economy Bridge**: Tageslimits für Neben-Einnahmen mit Treuhand statt Verlust, ein Positions-Limit im Trading, und Aktien, Firmen und Autos zählen zum Net Worth.
4. Alte Spielstände werden automatisch übernommen (vorher Backup) und bekommen einen Veteranen-Bonus; Geld geht dabei nicht verloren.
5. Automatisch getestet ist alles headless in Chromium (Smoke-Test, 25 End-to-End-Checks, Wirtschafts-Simulator); **auf echten Handys ist noch nichts getestet**.

## 2. So probierst du es aus
1. `doenergame/dist/doenergame.html` im Browser öffnen (Handy oder PC), Account anlegen oder bestehenden wählen.
2. Auf **Dönerladen** tippen → Shop 2.0. Ticket antippen = Hands-On. Das Ziel-Banner oben zeigt immer den nächsten Schritt.
3. Zum schnellen Durchtesten: `dist/doenergame.html?debug=1` öffnen und in der Konsole z. B. `DG.debug.skipTo(6)`, `DG.debug.give(1e6)` oder `DG.debug.panel()` aufrufen. Der klassische Laden ist unter **Mehr → Klassischer Laden** erreichbar.

## 3. Was ist neu (nach Pillar)
- **Shop 2.0:** Schlange, Bons, 5 Stationen, Staff mit Seltenheit und Traits, Training, Basis-Einstellung, Hands-On (Perfect, Combo, Crit), Overdrive, Rush Hour, Boost Tap, Sauberkeit, Shop-Events, 5 Laden-Stufen, 8 Locations mit Managern, Kassenbuch, Combo Meals, Trend-Gericht, Marketing-Kampagnen.
- **Kampagne:** 10 Kapitel in 5 Akten mit Story-Karten, Ziel-Banner, Kapitel-Übersicht und 6 Bossen (Health Inspector, Food Critic, Burger Baron, Tax Auditor, Mega-Chain CEO, Legacy Trial).
- **Prestige:** Rebirth gibt Stars (jeder Star dauerhaft +10 %) und Mastery Tree (60 Knoten). Der PayPal-Rebirth-Button führt jetzt in die Prestige-App, und die alte Rebirth-Stufe wird mitgezogen.
- **Meta:** Quests (täglich und wöchentlich, inklusive Neben-App-Quest), Daily-Reward-Kalender, Bounties, 32 Trophäen × 4 Stufen, Codex, Stats mit Net-Worth-Aufschlüsselung und Tageslimits.
- **Apps:** Bank (Sparen, Kredit), Delivery (Fahrer, Aufträge), Lab (29 Forschungen).
- **Familie:** Amora (Profil: alle, Frauen, Männer, nicht-binär, oder Solo-Weg), Chat, Dates, Antrag, Hochzeit mit Flitterwochen, Kinder durch Geburt oder Adoption mit Talenten, Tagesplan, Legacy-Übergabe mit Abspann. Inhalte sind familienfreundlich; es gibt keine Eifersucht, keinen Tod und keine Schuld-Mechanik.
- **Oberfläche:** Design-System „Warm Neon Street“, HUD-Zusatz, Ziel-Banner, Home-Widgets, Dynamic Island mit Live-Text, neue Einstellungen (DE/EN, Qualität, SFX, Reduce Motion, große Schrift, Haptik, Klassik-Modus), Tutorial-Coach, What’s New, Willkommen zurück mit Offline-Einnahmen, Effekte und Synth-Sounds.
- **Wirtschaft:** Bridge mit Treuhand (D-014), neue Knast-Regel (25 % Bargeld + 1 Tag Idle statt alles, keine Rebirth-Stufe weg; D-015), Vermögenssteuer nur auf gehortetes Bargeld (D-016), Trading-Positions-Limit (D-017). Die Währungsreform bleibt unverändert.

## 4. Verifiziert vs. unverifiziert (ehrlich)
| Bereich | Status | Womit geprüft |
|---|---|---|
| Build, Syntax, Dateigröße ≤ 18 MB, `MODDED = false` | ✅ verifiziert | `build --check`, grep |
| Offline-Start, alle Home-Apps öffnen, Shop spielen, Reload behält Geld und v2-Stand | ✅ verifiziert | `tools/test/smoke.mjs` |
| Kapitel, Boss-Sieg, Bank, Delivery, Lab, Rebirth über PayPal → Prestige, Mastery-Knoten, Amora/Hochzeit/Kind/Legacy, Kampagne, Trend-Gericht, Bridge-Limit und Treuhand, Knast-Regel, Alt-Save-Migration mit Backup | ✅ verifiziert | `tools/test/flows.mjs` (25/25) |
| Alle v2-Screens und Shop-Sheets in DE und EN ohne `undefined`/`NaN` (auch im späten Spielstand) | ✅ verifiziert | flows: Rich-State-Sweep |
| 360 × 640 ohne horizontalen Überlauf | ✅ verifiziert | Smoke |
| Spieldauer der Kampagne | ✅ verifiziert (Simulation) | `tools/test/sim.mjs`, 5 Seeds |
| Sound, Haptik, automatische Qualitätsstufe | ⚠️ unverifiziert | Code läuft fehlerfrei; nicht angehört bzw. nicht auf Gerät gemessen |
| Quests abholen, Overdrive, Shop-Events, Welcome-Back-Dialog, Einstellungs-Toggles | ⚠️ unverifiziert | rendern fehlerfrei, wurden aber nicht im Test geklickt |
| Echte Handys (iOS Safari, Android Chrome), Firebase mit Internet | ❌ nicht getestet | Tests laufen mit blockiertem Netz |
| Home mit Ordnern/Seiten/App Library, Re-Skin der alten Apps, Lock Screen, Season Track, Supply, Kalender, Boss Rush, 3D, Pets | ❌ nicht gebaut | siehe PROGRESS.md (TODO/SKIPPED) |

## 5. Bekannte Probleme / Blocker
- **B-001:** Das Profil „Relaxed“ braucht bei manchen Seeds zu lange (Seed 7: 5:55 h, Seed 3: 7:21 h; Ziel 4,4–5,6 h). Fast und Median liegen im Zielfenster.
- **B-002:** Der Round-Trip-Test ist nicht mehr byte-identisch, weil die Legacy-Hooks absichtlich eingebaut sind (Liste in `docs/INTEGRATION.md`). Das Original liegt unverändert in `legacy/`.
- **B-003:** Die Preise in Dein Weg sind nicht umskaliert. Die Tageseinnahmen laufen stattdessen durchs Tageslimit (Rest kommt aus der Treuhand). Spieler mit sehr großen Firmen sehen dadurch langsamere Auszahlungen; der Wert bleibt im Net Worth.
- **B-004:** Kein Test auf echten Geräten.
- Die alten Apps behalten ihren bisherigen Look (kein Re-Skin) und sind weiterhin nur auf Deutsch.
- Behoben in dieser Runde: Kinderkarten und Amora-Profile zeigten „undefined“ (falscher Datenzugriff). Ein neuer Test deckt das jetzt ab.

## 6. Balance-Ergebnisse (Simulator, Seed 7)
| Profil | Kampagnen-Ende | Zielfenster | Rebirths | Max. Pause ohne Kauf |
|---|---|---|---|---|
| Fast Optimiser | **2:47 h** | 2,7–3,3 h ✅ | 2 (ch6) | 173 s |
| Median | **4:09 h** | 3,5–4,5 h ✅ | 1 (ch6) | 144 s |
| Relaxed | **5:55 h** | 4,4–5,6 h ❌ (+6 %) | 2 (ch7) | 161 s |

Alle Seeds (3/7/11/42/99): 4 von 5 liegen insgesamt im ±25-%-Rahmen. Details in `docs/sim-report.md`, Stellschrauben in `docs/ECONOMY.md`.

## 7. So machst du es rückgängig
- **Ganz zurück:** `legacy/doenerladen_3.original.html` ist das unveränderte Original (SHA-256 in `docs/CODEMAP.md`).
- **Git-Stände:** Die Tags konnte ich **nicht pushen**, weil die Session nur auf den Branch schreiben darf (HTTP 403 bei Tags). Hier die Commits, auf die sie zeigen. Du kannst sie selbst setzen, z. B. mit `git tag v2.0-empire f3b1493 && git push origin v2.0-empire`:

  | Tag | Commit | Stand |
  |---|---|---|
  | `stable-phase-0` | `5bf4037` | Werkzeuge, Original-Backup, Split (Round-Trip byte-identisch) |
  | `stable-phase-1` … `-4` | `4cf58ce` | v2-Laufzeit komplett (Shop, Kapitel, Prestige, Apps, Familie, UI) |
  | `stable-phase-5` | `e0d41d7` | + Economy Bridge, Veteranen-Bonus, Shop-Extras |
  | `stable-phase-9` | `38e67bf` | + Rebalancing, Familien-Fix, Doku |
  | `v2.0-empire` | `f3b1493` | finaler Build + dieser Bericht |
- **Einzelne Systeme abschalten** (ohne Code): `?debug=1` → Einstellungen → Debug-Flags (shop2, family, bank, delivery, lab, quests, …).
- **Spielstände:** Vor der ersten v2-Migration wird jeder Account als `pre2:<id>` in IndexedDB gesichert. Das alte Backup-System (Ringe und Tagesstände) läuft unverändert weiter.
- **Nur Legacy bauen:** `node tools/build.mjs --no-v2`.

## 8. Nächste Ideen
1. Auf echten Handys testen (vor allem iOS Safari: Audio, Haptik, Safe Areas).
2. Home mit Ordnern und App Library; Re-Skin der alten Apps im neuen Design.
3. Dein-Weg-Firmen als „Portfolio“ in Bank und Stats, Brokerage-Level im Trading.
4. Mehr Boss-Variationen und Boss Rush; Season Track.
5. Kalender/Notification Center und Sunday Dinner für die Familie.
6. Relaxed-Profil weiter glätten (zum Beispiel leichtere Rating-Anforderungen bei Bossen).

## 9. Entscheidungen, die ich für dich getroffen habe (Top 10 aus `DECISIONS.md`)
1. **D-001** Quelltext aufgeteilt (`src/`) statt die 16-MB-Datei direkt zu bearbeiten; der Build setzt alles wieder zu einer Datei zusammen.
2. **D-005** Es gibt nur eine Geldbörse: v2-Bargeld ist das alte `money`. Dadurch gibt es keine Umtausch-Exploits.
3. **D-007** Apps öffnen sich durch Kapitel **oder** Rebirth-Stufe, je nachdem, was zuerst erreicht ist. Veteranen behalten alles.
4. **D-012** Rebirth läuft nur noch über die Prestige-App; der PayPal-Button leitet dorthin weiter.
5. **D-013** „Dönerladen“ öffnet den neuen Shop; der alte bleibt als Klassik-Modus.
6. **D-014** Neben-Einnahmen haben ein Tageslimit; was darüber liegt, kommt aus der Treuhand, es geht nichts verloren.
7. **D-015** Knast nimmt 25 % Bargeld + 1 Tag Idle statt alles, und keine Rebirth-Stufe mehr. Stars, Familie und Trophäen sind tabu.
8. **D-016** Die Vermögenssteuer greift erst oberhalb von ca. 30 Minuten Einkommen.
9. **D-018** Veteranen-Bonus: Startkapitel, Stars = 3 × Rebirth², Kebux, Know-How und der Titel „Founding Member“; Dein-Weg-Preise bleiben unverändert.
10. **D-020** Kapitelziele nach dem Rebalancing: ch5 3e5 … ch10 2e10 (unterhalb der höchsten Steuerstufe).
