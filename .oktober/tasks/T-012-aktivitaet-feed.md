---
id: T-012
title: Aktivität-Feed in beiden Agenten-Panels
goal: G-2
owner: codex
lane: visual
status: todo
priority: P1
grants: []
depends_on: [T-004]
---
## Ziel
Schritt 6 UI: `ActivityItem`s aus `ProjectState.activity` so darstellen wie im Video: `owner` als „DU 10:24“-Kasten (bei `delivery: 'failed'` deutlich als nicht gesendet mit `error`, Text bleibt im Composer), `said` als „CLAUDE 10:24“ + Text, `incoming` als „AUFTRAG VON CLAUDE“-Kasten, `handoff` als graue „→ …“-Zeile mit Uhrzeit rechts, `plan` als Checkliste „Unser nächster Schritt“ (done ✓, current mit „Jetzt“-Badge), `review` als Ergebnis-Karte (Titel, Text, „Vorschau öffnen →“ öffnet die Freigabe bzw. Dateien), `status` als kleine graue Zeile. „Arbeitet“-Indikator (M4) als letzte Zeile, solange `busy`. Neue Einträge nach M7, Autoscroll nur, wenn unten. Agententext nur per `textContent`.

## Akzeptanz
- [ ] Alle 7 Kinds sichtbar unterscheidbar, auch mit langen Texten und Umlauten
- [ ] Teilerfolg „Beide“ zeigt pro Panel den richtigen Zustand
- [ ] Scrollposition springt nicht, wenn der Owner hochgescrollt hat
- [ ] Gegen Mock und echte API (Fake-Agenten) geprüft

## Log
- 2026-10-09 15:45 claude: angelegt
