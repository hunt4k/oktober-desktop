# Phase 4 — Kleinigkeiten, gebündelt

Das sind die Details, die kein Architekturdiagramm zeigt und die trotzdem
entscheiden, ob sich das Ergebnis richtig anfühlt: wie es aussieht, wie man es
startet, wie es heißt.

Der Ablauf ist immer derselbe: **erst selbst beantworten, dann filtern, dann
einmal fragen.**

## Schritt 1 — Katalog durchgehen und selbst beantworten

Gehe die Liste durch und schreibe dir zu jedem Punkt einen Default auf. Nicht
alles ist bei jedem Projekt relevant; überspringe, was nicht passt.

### Auslieferung und Start
- Wie wird es gestartet? (`.bat`, `.exe`, `.sh`, Doppelklick, CLI-Befehl,
  Web-URL, Docker, npm-Paket, ZIP zum Entpacken)
- Muss beim Nutzer etwas installiert sein — oder soll es ohne Vorbedingungen
  laufen? (Das ist meist die eigentliche Frage hinter „.bat oder .exe".)
- Ein Klick oder mehrere Schritte? Braucht es einen Installer?
- Autostart, Zeitplan, oder immer manuell?

### Zielsystem
- Windows, macOS, Linux — oder mehrere?
- Offline lauffähig, oder darf es ins Netz?
- Adminrechte verfügbar? (Entscheidet oft über die Auslieferungsform.)
- Auf wessen Rechner läuft es am Ende?

### Design und Look
- Gibt es verbindliche Vorgaben (Firmenfarben, Logo, Schrift, Vorlage)?
- Referenz-Vorbilder: Gibt es eine Seite, App oder Datei, die „so ungefähr"
  aussehen soll? Ein einziges gutes Vorbild spart zehn Beschreibungsversuche.
- Hell, dunkel oder beides?
- Nüchtern-funktional oder vorzeigbar-repräsentativ? (Ein internes Werkzeug und
  ein Kundendokument haben verschiedene Ansprüche.)

### Sprache und Inhalt
- Sprache der Oberfläche und der Texte?
- Duzen oder siezen?
- Wer liest die Ausgaben — Fachpublikum oder nicht?

### Naming
- Wie heißt das Projekt nach außen?
- Ordner- und Dateinamen: Schema?
- Wenn es Teil von etwas Größerem ist: Wie fügt es sich ins Bestehende ein?

### Daten
- Wo liegen die Daten, und wo dürfen sie liegen?
- Enthält das Projekt etwas, das nicht nach außen darf?
- Braucht es Persistenz zwischen Läufen?

### Fachliche Fragen
- Was steht in `knowledge/open-questions.md` mit *cost if wrong: high*? Das sind
  die Kandidaten.
- Gibt es interne Regeln, Schwellenwerte, Fristen oder Fachvorgaben, die nur der
  Nutzer kennt und die sich nirgends recherchieren lassen?
- Wo widersprechen sich Quellen so, dass die Wahl das Ergebnis ändert?

### Umfang
- Erst ein funktionierender Kern, dann ausbauen — oder gleich vollständig?
- Gibt es einen Termin?

## Schritt 2 — Filtern

Gefragt wird nur, was mindestens eines davon erfüllt:

- **Teuer zu korrigieren.** Zielsystem, Auslieferungsform, Datenmodell,
  Name nach außen. Alles, was in der Architektur-Doku unter *cost if wrong: high*
  steht.
- **Echter Geschmack.** Look, Referenz-Vorbilder, Tonfall. Das kannst du nicht
  erraten, und Raten ist hier teurer als Fragen.
- **Nur der Nutzer weiß es.** Adminrechte, Firmenvorgaben, Fristen, wer es
  am Ende benutzt, fachliche Regeln und Schwellenwerte.

Alles andere entscheidest du. Ein Default, der sich in zehn Minuten ändern lässt,
ist keine Frage wert.

Gibt es mehr als vier Kandidaten, gilt die Reihenfolge: zuerst Fachfragen und
Zielsystem/Auslieferung mit hohen Folgekosten, dann Geschmack. Was nicht gefragt
wird, entscheidest du und führst es als „Bereits entschieden"; fachliche Defaults
bleiben `assumed, not confirmed` in `knowledge/open-questions.md`.

## Schritt 3 — Fragen

Erst ein kurzer Block „Bereits entschieden" im Chat — fünf bis acht Zeilen, je
eine Entscheidung. Das gibt dem Nutzer die Möglichkeit, nebenbei zu widersprechen,
ohne dass daraus eine Frage werden musste.

Dann **ein einziger `AskUserQuestion`-Aufruf** mit maximal vier Fragen.

Regeln für die Optionen:

- Deine Empfehlung steht **an erster Stelle** und trägt „(Empfohlen)" im Label.
- Jede Beschreibung nennt die **Konsequenz**, nicht die Bezeichnung.
  Schlecht: „.exe-Datei". Gut: „Doppelklick-Start, kein Python nötig, dafür ca.
  40 MB und Windows-only."
- Zwei bis vier Optionen. Wenn dir nur eine einfällt, ist es keine Frage — dann
  entscheide sie.
- `multiSelect: true`, wenn sich Optionen nicht ausschließen (etwa bei
  Zielplattformen oder Ausgabeformaten).
- Die Frage muss auch dann beantwortbar sein, wenn der Nutzer die Architektur nie
  gelesen hat. Kein Fachjargon, keine Verweise auf „den Brief".

## Schritt 4 — Einarbeiten

Antworten fließen zurück in `PROJECT-BRIEF.md` (Abschnitt `Decisions`, und die
betroffenen Annahmen werden aus `Assumptions` gestrichen) und in
`MASTER-PROMPT.md`. Beantwortete Fachfragen kommen zusätzlich in `knowledge/`: der
Eintrag bekommt die Konfidenz `user-confirmed`, die Frage wird aus
`open-questions.md` gestrichen.

Du schreibst dafür eine knappe Änderungsliste nach `.formel/phase4-changes.md`,
eine Zeile pro Antwort: *Annahme # → Decision: <was> — <warum>*, dazu die
betroffenen Stellen im Master Prompt. Das Einarbeiten übernimmt ein Subagent
(`claude-opus-5-5`, Effort `medium`) und meldet `PASS`/`FAIL` pro Zeile. Die
Entscheidung steckt in der Liste, nicht im Einarbeiten — die Aufgabe ist leicht,
ein Fehler fällt beim Abnehmen auf, darum reicht `medium`.

Danach wird gebaut. Ab hier gilt wieder: nicht fragen, sondern liefern und
Annahmen offenlegen.

## Wenn keine Antwort kommt

Läuft die Session unbeaufsichtigt (Zeitplan, Nutzer offline), wird nicht gefragt.
Dann nimmst du für jede Frage deine eigene Empfehlung, kennzeichnest sie im Brief
als `assumed, not confirmed` und schreibst die Liste dieser Punkte an den Anfang
deines Abschlussberichts. Fachfragen bleiben ebenso `assumed, not confirmed` in
`knowledge/open-questions.md`. Das Projekt bleibt nicht wegen einer Frage stehen, die
niemand liest.
