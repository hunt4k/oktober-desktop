---
id: T-012
title: Aktivität-Feed in beiden Agenten-Panels
goal: G-2
owner: codex
lane: visual
status: done
priority: P1
grants: []
depends_on: [T-004]
---
## Ziel
Schritt 6 UI: `ActivityItem`s aus `ProjectState.activity` so darstellen wie im Video: `owner` als „DU 10:24“-Kasten (bei `delivery: 'failed'` deutlich als nicht gesendet mit `error`, Text bleibt im Composer), `said` als „CLAUDE 10:24“ + Text, `incoming` als „AUFTRAG VON CLAUDE“-Kasten, `handoff` als graue „→ …“-Zeile mit Uhrzeit rechts, `plan` als Checkliste „Unser nächster Schritt“ (done ✓, current mit „Jetzt“-Badge), `review` als Ergebnis-Karte (Titel, Text, „Vorschau öffnen →“ öffnet die Freigabe bzw. Dateien), `status` als kleine graue Zeile. „Arbeitet“-Indikator (M4) als letzte Zeile, solange `busy`. Neue Einträge nach M7, Autoscroll nur, wenn unten. Agententext nur per `textContent`.

## Akzeptanz
- [x] Alle 7 Kinds sichtbar unterscheidbar, auch mit langen Texten und Umlauten
- [x] Teilerfolg „Beide“ zeigt pro Panel den richtigen Zustand
- [x] Scrollposition springt nicht, wenn der Owner hochgescrollt hat
- [x] Gegen Mock und echte API (Fake-Agenten) geprüft

## Log
- 2026-10-09 15:45 claude: angelegt
- 2026-10-09 15:27 codex: doing; alle sieben Aktivitätsarten, tatsächlicher Gegenagent bei incoming, Delivery-Status, Checkliste/Jetzt, Zeitstempel und Busy-Zeile integriert.

- 2026-10-09 17:32 codex: review → done im vom Owner übertragenen Boss-Abschluss (D-020). Implementierung, Screenshots, Reduced Motion, echte ConPTY-Integration und installierte UI-Abnahme geprüft. T-016: Modell/Aufwand nach App-Neustart erhalten; Neustart verwendet die gespeicherten Werte.
