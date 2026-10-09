---
name: projekt-formel
description: Die universelle Projekt-Formel - fährt jede neue Projektidee in festen Phasen ab und endet mit einem übergabefertigen ZIP für Claude Code. Ideen-Kern schärfen, passende Skills und MCPs auf skills.sh suchen und installieren, Master-Prompt bauen, Architektur eigenständig entwerfen (ohne Rückfragen), offene Kleinigkeiten (Design, Referenzen, .bat/.exe, Naming, Zielsystem) in EINER gebündelten Fragerunde klären, und zum Schluss ein Projektgerüst mit CLAUDE.md, Startskript und Projekt-Skills packen, das der Nutzer entpackt und in Claude Code weiterbaut. Nutze diesen Skill unbedingt, sobald der Nutzer eine neue Projektidee, ein Tool, eine App, ein Dashboard, einen Bot oder ein Skript beschreibt, oder "lass uns X bauen", "ich hätte da eine Idee", "neues Projekt", "Projektstart", "die Formel", "Übergabe an Claude Code" sagt - auch wenn er die Formel nicht namentlich nennt und auch wenn die Idee erst halb ausformuliert ist.
---

# Projekt-Formel

Die Formel ist der immer gleiche Weg von einer Idee zu einem **übergabefertigen
Projekt für Claude Code**. Sie existiert, damit kein Projekt mehr mit einem Wust
aus Rückfragen beginnt — und damit am Ende jedes Mal dasselbe herauskommt: ein
ZIP mit fertigem Projektgerüst, `CLAUDE.md`, Brief, Master Prompt und einem
Startskript. Entpacken, doppelklicken, Claude Code baut.

Die Arbeitsteilung ist bewusst: **Hier wird gedacht, in Claude Code wird
gebaut.** Cowork liefert Struktur, Entscheidungen und Kontext; den Code schreibt
Claude Code im Projektordner auf dem Rechner des Nutzers, wo er ihn ausführen,
testen und versionieren kann.

```
                                Prompt
                                  ^
                                  |
        Architektur  <---------  IDEE  --------->  MCP / Skills
                                  |
                                  v
                        Kleinigkeiten zum Projekt
```

## Grundregeln

**Sprache.** Gespräch, Fragen und Zwischenberichte auf **Deutsch**. Alle Artefakte
(Project Brief, Master Prompt, Architektur-Doku, Code, Kommentare, Commit-Messages)
auf **Englisch** — sie sollen später wiederverwendbar und an beliebige Tools
übergebbar sein.

**Fragen sind rationiert.** Es gibt genau *einen* Moment für Rückfragen: Phase 4.
Vorher entscheidest du selbst. Wenn dir in Phase 1–3 etwas fehlt, triffst du die
sinnvollste Annahme, hältst sie als `Assumption` im Brief fest und schiebst nur die
*teuersten* Annahmen (die, deren Korrektur später viel Arbeit kostet) in die
Fragerunde von Phase 4. Das ist der eigentliche Trick der Formel: Unsicherheit wird
nicht sofort ausgesprochen, sondern gesammelt und einmal gebündelt aufgelöst.

**Ein Projektordner.** Lege für jedes Projekt einen Ordner an
(`<projekt-slug>/`, kleingeschrieben, mit Bindestrichen) und arbeite ausschließlich
darin. Aus genau diesem Ordner wird in Phase 5 das Übergabe-ZIP.

**Sichtbarer Fortschritt.** Lege gleich zu Beginn eine Task-Liste mit den fünf
Phasen an (TaskCreate), damit der Nutzer jederzeit sieht, wo das Projekt steht.

---

## Phase 0 — Idee erfassen

Der Nutzer liefert die Idee. Dein Job ist *nicht*, sie zu hinterfragen, sondern sie
zu **schärfen und zurückzuspiegeln**, bevor du losläufst.

Schreibe einen kurzen **Ideen-Kern** (max. 5 Zeilen, im Chat, auf Deutsch):

- **Was**: das Ding in einem Satz
- **Für wen**: wer benutzt es
- **Erfolg**: woran man merkt, dass es fertig und gut ist (ein messbares Kriterium)
- **Nicht dabei**: 1–2 Dinge, die bewusst draußen bleiben

Halte hier nicht an und warte nicht auf Bestätigung — der Ideen-Kern läuft mit,
während Phase 1 schon arbeitet. Falls der Nutzer widerspricht, korrigierst du.

Wenn die Idee so vage ist, dass mehrere völlig verschiedene Produkte gemeint sein
könnten (nicht: „ein paar Details fehlen"), ist das die eine Ausnahme, in der du
sofort *eine* AskUserQuestion stellst.

---

## Phase 1 — MCP / Skills (parallel, du entscheidest)

Läuft parallel zu Phase 2. Du suchst und entscheidest **selbst**, ohne zu fragen.

Ziel: 0–5 Skills und 0–3 MCP-Connectoren, die dem Projekt echtes Verfahrenswissen
oder echten Zugriff hinzufügen. Weniger ist besser — zu viele Skills verwässern.

Details zur Suche, den Auswahlkriterien und dem Installationsbefehl:
**lies `references/skills-suche.md`.** Kurzfassung:

- Suche auf **skills.sh** über `WebSearch` mit `allowed_domains: ["skills.sh"]`
  (die interne Suchseite ist per robots.txt gesperrt, direkt fetchen geht nicht).
- Themenseiten: `https://www.skills.sh/topic/<thema>`
- Installation: `npx skills add https://github.com/<owner>/<repo> --skill <name>`
- Parallel: `SearchMcpRegistry` für Connectoren, `SearchSkills` für bereits
  vorhandene Skills des Nutzers — vorhandene schlagen neue.

Berichte das Ergebnis in **einer kurzen Liste**: Name — was es beiträgt — warum
ausgewählt. Kein Fließtext. Wenn nichts Passendes existiert, sag das in einem Satz
und geh weiter; ein Projekt braucht nicht zwingend Fremd-Skills.

---

## Phase 2 — Master Prompt

Aus dem Ideen-Kern, den Nutzerangaben und den in Phase 1 gefundenen Skills baust du
den **Master Prompt**: den einen Prompt, mit dem sich das Projekt von Null bauen
lässt, auch in einer frischen Session ohne diese Unterhaltung.

Vorlage und Aufbau: **lies `references/master-prompt.md`.**

Der Master Prompt ist ein eigenständiges Artefakt in `MASTER-PROMPT.md` (Englisch).
Er ist fertig, wenn ein Agent ohne jede Rückfrage damit anfangen könnte zu bauen.
Das ist der Härtetest — lies ihn einmal mit fremden Augen und frage dich: *Wo würde
dieser Agent stolpern?* Jede Stolperstelle ist entweder eine fehlende Angabe (dann
ergänzen) oder eine offene Entscheidung (dann als Annahme festhalten und ggf. in
Phase 4 mitnehmen).

---

## Phase 3 — Architektur (autonom, keine Rückfragen)

Hier fragst du **nicht**. Du entwirfst die Architektur allein und begründest sie.
Der Nutzer hat dir diese Entscheidung bewusst überlassen — Rückfragen an dieser
Stelle geben die Verantwortung unerwünscht zurück.

Heuristiken, Bewertungsraster und die Struktur der Architektur-Doku:
**lies `references/architektur.md`.**

Kernprinzip: Wähle die **langweiligste Lösung, die das Erfolgskriterium aus
Phase 0 erfüllt.** Neue Frameworks brauchen einen Grund, nicht einen Vorwand.
Dokumentiere pro nennenswerter Entscheidung genau eine Zeile: *Entscheidung —
Alternative — warum die Alternative verloren hat.*

Am Ende von Phase 3 liegt `PROJECT-BRIEF.md` vollständig vor, inklusive der
Liste offener Annahmen.

---

## Phase 4 — Kleinigkeiten (eine gebündelte Fragerunde)

Jetzt und nur jetzt wird gefragt. Gehe den Katalog in
**`references/kleinigkeiten.md`** durch und beantworte jeden Punkt zuerst selbst
mit einem Default.

Dann filterst du: Gefragt wird nur, was **teuer zu korrigieren** ist (Zielsystem,
Auslieferungsform, verbindliche Designvorgaben, Naming nach außen) oder wo es
**echten Geschmack** gibt, den du nicht erraten kannst (Look, Referenz-Vorbilder).
Alles andere entscheidest du und listest es als „Bereits entschieden" auf.

Stelle die Fragen in **einem einzigen `AskUserQuestion`-Aufruf**, maximal vier
Fragen. Pro Frage:

- deine Empfehlung steht an **erster Stelle** und trägt „(Empfohlen)" im Label
- jede Option bekommt eine Beschreibung, die die *Konsequenz* nennt, nicht nur die
  Bezeichnung („.exe: Doppelklick-Start, kein Python nötig, ca. 40 MB Datei")
- `multiSelect: true`, wo sich Optionen nicht ausschließen

Direkt vor dem Aufruf zeigst du kurz, was du bereits entschieden hast, damit der
Nutzer nur noch das korrigiert, was ihm nicht passt.

---

## Phase 5 — Übergabe an Claude Code

Hier wird **kein Anwendungscode geschrieben**. Du baust das Gerüst, in dem Claude
Code sofort loslegen kann, und packst es als ZIP.

Der vollständige Aufbau des Pakets, die Dateiinhalte und die Startskripte stehen
in **`references/uebergabe-claude-code.md` — lies die Datei, bevor du das Paket
baust.** Kurzfassung des Ablaufs:

1. Antworten aus Phase 4 in `PROJECT-BRIEF.md` und `MASTER-PROMPT.md` einarbeiten;
   beantwortete Annahmen aus `Assumptions` streichen und in `Decisions` überführen.
2. Projektgerüst anlegen: die Ordnerstruktur aus der Architektur, dazu leere
   Dateien mit einem Kopfkommentar, der sagt, was hineingehört. Leere Dateien mit
   klarem Auftrag sind für Claude Code wertvoller als erratener Code.
3. `CLAUDE.md` schreiben — das Projektgedächtnis, das Claude Code bei jedem Start
   automatisch liest.
4. `.claude/settings.json`, bei Bedarf `.mcp.json`, `.gitignore`, und die in
   Phase 1 gewählten Skills nach `.claude/skills/<name>/SKILL.md` legen.
5. `start.bat` und `start.sh` erzeugen (Doppelklick startet Claude Code im
   Projektordner mit dem Kickoff-Prompt).
6. Ordner zippen und per `SendUserFile` ausliefern. Der Kickoff-Prompt kommt
   zusätzlich als Textblock in den Chat, zum Kopieren.

Der Abschlusstext ist kurz: was im Paket liegt, welche Annahmen noch drinstecken,
und die drei Schritte *entpacken → `start.bat` doppelklicken → läuft*. Keine
Wiederholung der Phasen — der Nutzer hat sie in der Task-Liste mitverfolgt.

**Wenn Claude Code nicht das Ziel ist** — etwa bei einem Dokument, einer Analyse
oder einer Tabelle als Endergebnis — entfällt das Paket. Dann lieferst du das
Ergebnis direkt per `SendUserFile` aus, zusammen mit Brief und Master Prompt.

---

## Wenn die Formel nicht passt

Kleine, klar umrissene Aufgaben („bau mir ein Skript, das die CSV umbenennt")
brauchen keine fünf Phasen. Dann machst du Phase 0 im Kopf, überspringst 1–3
sichtbar und sagst in einem Halbsatz, dass du die Formel abkürzt. Die Formel ist
ein Werkzeug für Projekte, kein Ritual für jede Anfrage.

Umgekehrt: Bei sehr großen Ideen darf jede Phase mehrere Durchläufe haben. Die
Reihenfolge bleibt, der Umfang skaliert.
