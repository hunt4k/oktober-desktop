---
name: "projekt-formel"
description: Die universelle Projekt-Formel - fährt jede neue Projektidee in festen Phasen ab und endet mit einem übergabefertigen ZIP für Claude Code. Ideen-Kern schärfen, passende Skills und MCPs auf skills.sh suchen und installieren, eine projektbegrenzte Wissensbasis (knowledge/) mit Quellen aufbauen, Master-Prompt bauen, Architektur eigenständig entwerfen (ohne Rückfragen), offene Kleinigkeiten und Fachfragen (Design, Referenzen, .bat/.exe, Naming, Zielsystem, Fachregeln) in EINER gebündelten Fragerunde klären, und zum Schluss ein Projektgerüst mit CLAUDE.md, Startskript, Skills, Wissensbasis, 10 Standard-Subagenten und 3-5 projektspezifischen Experten-Subagenten sowie den Grundskills ponytail und graphify packen, das der Nutzer entpackt und in Claude Code weiterbaut. In einem Oktober-Projekt (OKTOBER.md im Ordner) schreibt sie direkt in den Projektordner statt in ein ZIP und gibt die Prüf-Jobs an Codex. Verteilt die Arbeit auf Opus-5.5-Subagenten, Effort nach Schwierigkeit und Wichtigkeit. Nutze diesen Skill unbedingt, sobald der Nutzer eine neue Projektidee, ein Tool, eine App, ein Dashboard, einen Bot oder ein Skript beschreibt, oder "lass uns X bauen", "ich hätte da eine Idee", "neues Projekt", "Projektstart", "die Formel", "Übergabe an Claude Code" sagt - auch wenn er die Formel nicht namentlich nennt und auch wenn die Idee erst halb ausformuliert ist.
---

# Projekt-Formel

Die Formel ist der immer gleiche Weg von einer Idee zu einem **übergabefertigen
Projekt für Claude Code**. Sie existiert, damit kein Projekt mehr mit einem Wust
aus Rückfragen beginnt — und damit am Ende jedes Mal dasselbe herauskommt: ein
ZIP mit fertigem Projektgerüst, `CLAUDE.md`, Brief, Master Prompt, einer
projektbegrenzten Wissensbasis, einem Team aus zehn Standard-Subagenten plus 3–5
Projektexperten und einem Startskript. Entpacken, doppelklicken, Claude Code baut.

Die Arbeitsteilung ist bewusst: **Hier wird gedacht, in Claude Code wird
gebaut.** Cowork liefert Struktur, Entscheidungen und Kontext; den Code schreibt
Claude Code im Projektordner auf dem Rechner des Nutzers, wo er ihn ausführen,
testen und versionieren kann.

```
                                Prompt
                                  ^
                                  |
        Architektur  <---------  IDEE  --------->  MCP / Skills
                                  |  \
                                  |   +--------->  Wissensbasis --> Experten
                                  v
                        Kleinigkeiten zum Projekt
```

## Grundregeln

**Sprache.** Gespräch, Fragen und Zwischenberichte auf **Deutsch**. Alle Artefakte
(Project Brief, Master Prompt, Architektur-Doku, Code, Kommentare, Commit-Messages,
Agentendateien, Aufträge an Subagenten) auf **Englisch** — sie sollen später
wiederverwendbar und an beliebige Tools übergebbar sein.

**Fragen sind rationiert.** Es gibt genau *einen* Moment für Rückfragen: Phase 4.
Vorher entscheidest du selbst. Wenn dir in Phase 1–3 etwas fehlt, triffst du die
sinnvollste Annahme, hältst sie als `Assumption` im Brief fest und schiebst nur die
*teuersten* Annahmen (die, deren Korrektur später viel Arbeit kostet) in die
Fragerunde von Phase 4. Das ist der eigentliche Trick der Formel: Unsicherheit wird
nicht sofort ausgesprochen, sondern gesammelt und einmal gebündelt aufgelöst.
Fachliche Lücken sammeln sich in `knowledge/open-questions.md`; die teuersten
kommen in dieselbe Fragerunde.

**Ein Projektordner.** Lege für jedes Projekt einen Ordner an
(`<projekt-slug>/`, kleingeschrieben, mit Bindestrichen) und arbeite ausschließlich
darin. Aus genau diesem Ordner wird in Phase 5 das Übergabe-ZIP. Arbeitsnotizen
für die Subagenten liegen in `<projekt-slug>/.formel/` und kommen nicht ins ZIP.
Alles Dauerhafte — vor allem das recherchierte Fachwissen — liegt in
`<projekt-slug>/knowledge/` und kommt ins ZIP.

**Sichtbarer Fortschritt.** Lege gleich zu Beginn eine Task-Liste mit den
Phasen an (TaskCreate), damit der Nutzer jederzeit sieht, wo das Projekt steht.

**Werkzeuge.** Die Werkzeugnamen in diesem Skill (`TaskCreate`, `AskUserQuestion`,
`SendUserFile`, Agent-Tool, …) stammen aus Cowork. In einer anderen Umgebung
heißen sie anders oder fehlen: lies dann **`references/werkzeuge.md`**, bevor du
das erste Werkzeug aufrufst.

**Oktober.** Liegt im Arbeitsordner `OKTOBER.md`, bist du der Boss eines
Oktober-Projekts: Codex arbeitet als Manager im selben Ordner und übernimmt die
Prüf-Jobs (Härtetest, Sicherheitschecks, Red-Team, Experten-Härtetest). Lies
dann **`references/oktober.md`**, bevor Phase 0 beginnt — sie ersetzt das ZIP
und regelt, was an Codex geht.

**Grundskills.** `ponytail` und `graphify` gehören in jedes Projekt, zusätzlich
zu dem, was Phase 1 findet: weniger Code, weniger Lesen beim Bau. Quelle,
geprüfter Stand, Installation und Regeln: **`references/grundskills.md`**.

---

## Arbeitsteilung: Hauptagent und Subagenten

Du bist der **Hauptagent**: Claude Opus 5.5 (`claude-opus-5-5`), Effort `xhigh`.
Alle Subagenten laufen ebenfalls auf **Claude Opus 5.5**. Sie unterscheiden sich
nur durch ihren Auftrag und ihren **Effort** — den bestimmst du für jede Aufgabe
einzeln, nach **Schwierigkeit** (wie viel Denken verlangt sie?) und
**Wichtigkeit** (was kostet ein Fehler?):

| Schwierigkeit ↓ / Wichtigkeit → | niedrig | mittel | hoch |
|---|---|---|---|
| **leicht** | `low` | `medium` | `high` |
| **mittel** | `medium` | `high` | `xhigh` |
| **schwer** | `high` | `xhigh` | `xhigh` |

Die Ersparnis kommt aus zwei Quellen: Einfache Aufgaben laufen mit wenig Effort
statt mit deinem `xhigh`, und viel Lesestoff (Suchergebnisse, fremde Skills,
Testausgaben) bleibt im Kontext der Subagenten, statt deinen zu füllen. Die Wahl
der Stufe dauert Sekunden — zwei Werte bestimmen, Tabelle ablesen.

Drei Regeln tragen das Ganze:

- **Übergabe über Dateien, nicht über Nacherzählung.** Subagenten kennen das
  Gespräch nicht. Sie bekommen Pfade (Brief, Notizen in `.formel/`) und einen
  kurzen Auftrag — und liefern eine Datei plus höchstens zehn Zeilen Bericht.
- **Du entscheidest einmal.** Subagenten bereiten vor, prüfen, schreiben. Was
  teuer zu korrigieren ist, entscheidest du. Ihre Arbeit prüfst du per Stichprobe,
  nicht durch Wiederholen. Ein Review-Durchgang pro Artefakt.
- **Fragen stellt nur der Hauptagent.** Subagenten haben kein `AskUserQuestion`;
  sie treffen Annahmen und melden sie zurück.

Modell immer als volle ID `claude-opus-5-5` und Effort immer ausdrücklich
angeben — sonst gilt eine Voreinstellung statt deiner Wahl. Keine Forks: Ein Fork
läuft mit dem ganzen Verlauf und den Einstellungen der Hauptsitzung.

Welche Jobs es gibt, ihr Standard-Effort, was parallel läuft, wie der Auftrag
aussieht und was bei Fehlern passiert: **lies `references/subagenten.md`, bevor
du den ersten Subagenten startest.** Dort steht auch das Team aus **zehn
Standard-Subagenten**, das jedes Übergabepaket für Claude Code mitbringt.

Dazu kommen **3–5 Projektexperten** (`expert-<fachgebiet>`): Subagenten mit
Fachwissen, die es nur für dieses Projekt gibt und die ausschließlich aus der
projekteigenen Wissensbasis antworten. Sie ersetzen keinen der zehn; dazu kommt der `researcher`, der die
Wissensbasis in Claude Code pflegt. Zuschnitt, Effort und Test:
**`references/experten.md`.**

---

## Phase 0 — Idee erfassen

**Wer:** du allein.

Der Nutzer liefert die Idee. Dein Job ist *nicht*, sie zu hinterfragen, sondern sie
zu **schärfen und zurückzuspiegeln**, bevor du losläufst.

Schreibe einen kurzen **Ideen-Kern** (fünf Punkte, je ein bis zwei Zeilen, im
Chat, auf Deutsch):

- **Was**: das Ding in einem Satz
- **Für wen**: wer benutzt es
- **Erfolg**: woran man merkt, dass es fertig und gut ist (ein messbares
  Hauptkriterium, bei Bedarf bis zu zwei weitere)
- **Nicht dabei**: 1–2 Dinge, die bewusst draußen bleiben
- **Fachgebiete**: 1–4 Wissensgebiete, in denen das Projekt Fachwissen braucht
  (oder: keine)

Lege direkt danach den Projektordner an und schreibe Abschnitt 1 von
`PROJECT-BRIEF.md` (Vorlage: `assets/PROJECT-BRIEF-template.md`, Englisch). Das ist
die gemeinsame Grundlage, aus der alle Subagenten arbeiten. Dann startest du in
einem Block den Scout (Phase 1), den Writer (Phase 2) und die Wissens-Researcher
(Phase 2b; vorher schreibst du `.formel/knowledge-scope.md`) — höchstens vier
Subagenten gleichzeitig, die übrigen laufen nach.

Halte hier nicht an und warte nicht auf Bestätigung — der Ideen-Kern läuft mit,
während die Subagenten schon arbeiten. Falls der Nutzer widerspricht, korrigierst
du Brief §1 und gibst betroffenen Subagenten die Korrektur nach.

Wenn die Idee so vage ist, dass mehrere völlig verschiedene Produkte gemeint sein
könnten (nicht: „ein paar Details fehlen"), ist das die eine Ausnahme, in der du
sofort *eine* AskUserQuestion stellst — bevor irgendein Subagent startet.

---

## Phase 1 — MCP / Skills (parallel, du entscheidest)

**Wer:** Ein Scout-Subagent (Standard `high`) sucht und bewertet auf skills.sh.
Kandidaten ohne Audit oder mit kaum Installationen gehen an einen
Sicherheitscheck (`xhigh`). `SearchSkills`, `SearchMcpRegistry` und
`SuggestConnectors` rufst du selbst auf. Die Auswahl triffst du.

Läuft parallel zu Phase 2. Gefragt wird nicht.

Ziel: 0–5 Skills und 0–3 MCP-Connectoren, die dem Projekt echtes Verfahrenswissen
oder echten Zugriff hinzufügen. Weniger ist besser — zu viele Skills verwässern.
Die Grundskills `ponytail` und `graphify` sind schon gesetzt, zählen nicht mit
und werden nicht neu gesucht.
Fehlt dem Projekt nur *Faktenwissen*, gehört es in die Wissensbasis (Phase 2b),
nicht in einen Skill. Jeder gewählte Skill wird mit dem Commit-SHA festgehalten,
den der Scout geprüft hat (Details in der Referenz).

Details zur Suche, den Auswahlkriterien und dem Installationsbefehl stehen in
**`references/skills-suche.md`** — gib dem Scout den Pfad dieser Datei mit.
Kurzfassung:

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

**Wer:** Ein Writer-Subagent (Standard `high`) schreibt den Entwurf, ein
Härtetest-Subagent (`xhigh`) prüft ihn, du entscheidest über die Befunde.

Aus Brief §1 und den in Phase 1 gefundenen Skills entsteht der **Master Prompt**:
der eine Prompt, mit dem sich das Projekt von Null bauen lässt, auch in einer
frischen Session ohne diese Unterhaltung.

Vorlage und Aufbau: **`references/master-prompt.md`** (Pfad an den Writer
mitgeben). Der Writer lässt die Abschnitte *Skills and tools* und *Knowledge
base* offen, bis Scout und Wissens-Researcher zurück sind; die setzt du selbst
ein — das sind wenige Zeilen.

Der Master Prompt ist ein eigenständiges Artefakt in `MASTER-PROMPT.md` (Englisch).
Er ist fertig, wenn ein Agent ohne jede Rückfrage damit anfangen könnte zu bauen.
Genau das prüft der **Härtetest**: Ein Subagent bekommt *nichts als*
`MASTER-PROMPT.md` und meldet jede Stelle, an der er stolpern würde. Er hat das
Gespräch tatsächlich nie gesehen — das ist ehrlicher, als wenn du versuchst, es
zu vergessen. Jede Stolperstelle ist entweder eine fehlende Angabe (dann
ergänzen) oder eine offene Entscheidung (dann als Annahme festhalten und ggf. in
Phase 4 mitnehmen).

---

## Phase 2b — Wissensbasis (projektbegrenzt)

**Wer:** Pro Fachgebiet ein Wissens-Researcher-Subagent (Standard `high`, bei
Kernfachgebieten `xhigh`), höchstens vier gleichzeitig. Danach prüft ein
Sicherheitscheck-Subagent (`xhigh`) den fertigen Ordner einmal. Scope und
Abnahme liegen bei dir.

Läuft parallel zu Phase 1 und 2, gestartet nach dem Ideen-Kern. Gefragt wird
nicht. Ziel: das Fachwissen, das *dieses* Projekt braucht, einmal sauber
recherchiert und mit Quelle in `<projekt-slug>/knowledge/` abgelegt — als
Dateien mit Index, nicht als Datenbank. Alle späteren Agenten und die
Projektexperten lesen daraus, statt zu raten oder doppelt zu recherchieren.

Kern in Kurzform (Details, Eintragsformat und Sicherheitscheck:
**`references/wissensbasis.md` — lies sie, bevor du den ersten Researcher
startest**):

- **Streng projektbegrenzt:** nur Themen, die ein Build Step oder eine Decision
  braucht; höchstens acht Dateien. Keine Allgemeinbildung.
- **Jede Aussage hat Quelle, Datum und Konfidenz** (`verified`, `single-source`,
  `user-confirmed`, `assumed`), in eigenen Worten. Ohne Quelle ist sie `assumed`.
- **Lücken und nur-vom-Nutzer-zu-klärende Fachfragen** stehen in
  `open-questions.md` mit *cost if wrong*; sie speisen Phase 4.
- **Der Ordner kommt ins ZIP** und wächst in Claude Code mit dem Projekt.

Die Phase ist fertig, wenn `INDEX.md` jede Datei listet, der Sicherheitscheck
`OK` meldet und deine Stichprobe der Quellen besteht. Den Abschnitt *Knowledge
base* im Master Prompt setzt du danach ein.

Braucht das Projekt kein Fachwissen jenseits von Technik, entfällt die Phase mit
einem Halbsatz — und mit ihr die Experten.

---

## Phase 3 — Architektur (autonom, keine Rückfragen)

**Wer:** du entscheidest — das ist die Phase, für die `xhigh` da ist. Bei Bedarf
liefert ein Subagent vorher Fakten (aktuelle Versionen, Wartungsstand von
Bibliotheken; Standard `medium`), ein weiterer formuliert danach den
Architektur-Abschnitt aus (`medium`). Bei mittleren und großen Projekten sucht
ein Red-Team-Subagent (`xhigh`) parallel nach Schwachstellen, ein Durchgang.

Hier fragst du **nicht**. Du entwirfst die Architektur allein und begründest sie.
Fachliche Grundlagen für Entscheidungen holst du aus `knowledge/`; fehlen sie,
trägt ein Wissens-Researcher sie dort ein statt in `.formel/`.
Der Nutzer hat dir diese Entscheidung bewusst überlassen — Rückfragen an dieser
Stelle geben die Verantwortung unerwünscht zurück.

Heuristiken, Bewertungsraster und die Struktur der Architektur-Doku:
**lies `references/architektur.md`.**

Kernprinzip: Wähle die **langweiligste Lösung, die das Erfolgskriterium aus
Phase 0 erfüllt.** Neue Frameworks brauchen einen Grund, nicht einen Vorwand.
Halte deine Entscheidungen knapp in `.formel/arch-notes.md` fest — pro
nennenswerter Entscheidung genau eine Zeile: *Entscheidung — Alternative — warum
die Alternative verloren hat*, dazu Komponenten und Annahmen mit
*cost if wrong*. Daraus schreibt ein Subagent den Abschnitt aus.

Am Ende von Phase 3 liegt `PROJECT-BRIEF.md` vollständig vor, inklusive der
Liste offener Annahmen und der Befunde aus Härtetest und Red-Team.

---

## Phase 4 — Kleinigkeiten (eine gebündelte Fragerunde)

**Wer:** du allein. Erst nach den Antworten arbeitet ein Subagent (Standard
`medium`) sie nach deiner Änderungsliste in Brief und Master Prompt ein.

Jetzt und nur jetzt wird gefragt. Gehe den Katalog in
**`references/kleinigkeiten.md`** durch und beantworte jeden Punkt zuerst selbst
mit einem Default. Der Katalog enthält auch die **Fachfragen** aus
`knowledge/open-questions.md`: Alles mit *cost if wrong: high* ist ein
Kandidat für die Fragerunde. Beantwortete Fachfragen werden in `knowledge/`
als `user-confirmed` eingetragen.

Dann filterst du: Gefragt wird nur, was **teuer zu korrigieren** ist (Zielsystem,
Auslieferungsform, verbindliche Designvorgaben, Naming nach außen, fachliche
Regeln mit hohen Folgekosten) oder wo es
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

**Wer:** Du entwirfst das Team für Claude Code — zehn Standard-Subagenten und
3–5 Projektexperten, Rollen und Effort pro Agent —, nimmst `CLAUDE.md` ab und
lieferst aus. Ein Scaffolder (Standard `high`) baut Gerüst, Kopfkommentare,
`CLAUDE.md`-Entwurf und alle Agentendateien. Parallel erzeugt ein Setup-Subagent
(`medium`) Skripte und Konfiguration und holt die Skills; ein
Experten-Härtetest (`xhigh`) prüft die Experten; ein Packer (`medium`) packt am
Ende das ZIP inklusive Checkliste.

Hier wird **kein Anwendungscode geschrieben**. Es entsteht das Gerüst, in dem
Claude Code sofort loslegen kann, gepackt als ZIP.

Der vollständige Aufbau des Pakets, die Dateiinhalte und die Startskripte stehen
in **`references/uebergabe-claude-code.md` — lies die Datei, bevor du das Paket
baust.** Kurzfassung des Ablaufs:

1. Antworten aus Phase 4 sind in `PROJECT-BRIEF.md` und `MASTER-PROMPT.md`
   eingearbeitet; beantwortete Annahmen sind aus `Assumptions` gestrichen und in
   `Decisions` überführt.
2. **Team aus zehn Standard-Subagenten entwerfen** (du): alle auf
   `claude-opus-5-5`. Welche zehn Rollen der Bau braucht und welchen Effort jede
   nach Schwierigkeit und Wichtigkeit ihrer typischen Aufgabe bekommt —
   Standardbesetzung und Zuschnitt in `references/subagenten.md`, Teil B;
   Vorlagen in `assets/agents/` und `assets/agents/pool/`. Ergebnis kurz nach
   `.formel/agent-team.md`, dann in den Brief.
3. **Projektexperten entwerfen** (du), wenn es eine Wissensbasis gibt: 3–5
   Experten, je einer pro Fachgebiet, bei dem ein Fachfehler teuer wäre —
   `references/experten.md`; Vorlage `assets/agents/experts/expert-template.md`.
   Ergebnis in `.formel/agent-team.md`, Teil 2, dann in den Brief (Abschnitt
   *Experts*). Dazu drei Testfragen pro Experte nach `.formel/expert-tests.md`.
   Zusätzlich kommt der `researcher` aus dem Pool ins Paket (Wissenspflege); er
   zählt nicht zu den 3–5.
4. Projektgerüst anlegen: die Ordnerstruktur aus der Architektur, dazu leere
   Dateien mit einem Kopfkommentar, der sagt, was hineingehört. Leere Dateien mit
   klarem Auftrag sind für Claude Code wertvoller als erratener Code.
   `knowledge/` liegt bereits im Projektordner und bleibt unverändert.
5. `CLAUDE.md` schreiben — das Projektgedächtnis, das Claude Code bei jedem Start
   automatisch liest, mit den Abschnitten *Agent team*, *Experts (routing)*,
   *Knowledge base* und der Rückfluss-Regel.
6. `.claude/settings.json` (Hauptmodell `claude-opus-5-5`, Effort `xhigh`),
   die zehn Standarddateien und die Expertendateien in `.claude/agents/`, bei
   Bedarf `.mcp.json`, `.gitignore` (mit `graphify-out/`), die Grundskills und
   die in Phase 1 gewählten Skills nach `.claude/skills/<name>/SKILL.md` legen
   (`references/grundskills.md`).
7. **Experten-Härtetest** (ein Durchgang, `references/experten.md`, Abschnitt 8):
   Befunde einarbeiten, fertig.
8. `start.bat` und `start.sh` erzeugen (Doppelklick startet Claude Code im
   Projektordner mit dem Kickoff-Prompt).
9. Ordner zippen (ohne `.formel/`, mit `knowledge/`), prüfen und per
   `SendUserFile` ausliefern. Der Kickoff-Prompt kommt zusätzlich als Textblock in
   den Chat, zum Kopieren.

Der Abschlusstext ist kurz: was im Paket liegt (Wissensbasis, zehn Agenten,
Experten), welche Annahmen noch drinstecken — auch die offenen Fachfragen —, und
die drei Schritte *entpacken → `start.bat` doppelklicken → läuft*. Keine
Wiederholung der Phasen — der Nutzer hat sie in der Task-Liste mitverfolgt.

**Wenn Claude Code nicht das Ziel ist** — etwa bei einem Dokument, einer Analyse
oder einer Tabelle als Endergebnis — entfallen Paket und Subagenten-Team. Dann
lieferst du das Ergebnis direkt per `SendUserFile` aus, zusammen mit Brief und
Master Prompt — und mit `knowledge/`, wenn das Fachwissen für den Empfänger
nützlich ist.

---

## Wenn die Formel nicht passt

Kleine, klar umrissene Aufgaben („bau mir ein Skript, das die CSV umbenennt")
brauchen keine fünf Phasen. Dann machst du Phase 0 im Kopf, überspringst 1–3
sichtbar und sagst in einem Halbsatz, dass du die Formel abkürzt. In der Kurzform
startest du während der Formel keine Subagenten — der Overhead lohnt sich erst
ab mehreren Jobs; höchstens ein gebündelter Job auf `low` fürs Packen und Prüfen.
Es gibt dann keine Wissensbasis-Phase und keine Experten; stört ein einzelner
Fachbegriff, genügt eine Datei `knowledge/notes.md` mit Quelle.
Wird ein Übergabepaket gebaut, gehören die zehn Standard-Subagenten trotzdem
hinein. Die Formel ist ein
Werkzeug für Projekte, kein Ritual für jede Anfrage.

Umgekehrt: Bei sehr großen Ideen darf jede Phase mehrere Durchläufe haben und
mehr Jobs parallel laufen (höchstens vier Subagenten gleichzeitig). Die
Reihenfolge bleibt, der Umfang skaliert.
