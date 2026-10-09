# Phase 2 — Der Master Prompt

Der Master Prompt ist die Idee in ausführbarer Form. Er wird nach
`MASTER-PROMPT.md` geschrieben, auf **Englisch**, und ist so geschrieben, dass ein
Agent ohne Vorgeschichte damit anfangen kann zu bauen.

Warum Englisch: Der Prompt soll an beliebige Tools, Modelle und Mitarbeitende
weitergegeben werden können. Das Gespräch mit dem Nutzer bleibt Deutsch.

## Aufbau

Verwende diese Struktur:

```markdown
# <Project name> — Master Prompt

## Role
You are building <what>. <One sentence on the domain context the agent needs.>

## Goal
<The one-sentence outcome.>
Success means: <the measurable criterion from Phase 0>.

## Scope
In scope:
- <bullet>
Out of scope:
- <bullet>

## Inputs
<Files, data, credentials, APIs the agent starts with — and where they are.>

## Stack and constraints
- <language / runtime / framework, with versions>
- <target platform>
- <hard constraints: offline, no external calls, must run on Windows, …>

## Skills and tools to use
- `<skill-name>` — <what it is for here>
  Install: `npx skills add https://github.com/<owner>/<repo> --skill <skill-name>`
- MCP `<name>` — <what it is for here>

## Build steps
1. <step>
2. <step>
...

## Definition of done
- [ ] <verifiable check>
- [ ] <verifiable check>

## Assumptions
<Numbered list. Each one is a decision made without asking. Anything here is
fair game to be overturned.>
```

## Was einen guten Master Prompt ausmacht

**Er nennt das Erfolgskriterium, nicht nur die Aufgabe.** „Build a CSV importer"
ist eine Aufgabe. „Importing the 12 000-row export finishes in under 30 seconds
and reports every rejected row with its line number" ist ein Kriterium, an dem
sich Fertigkeit messen lässt.

**Er sagt, was *nicht* gebaut wird.** Ohne Out-of-Scope wächst jedes Projekt.
Zwei bis vier Punkte reichen.

**Die Build Steps sind Zwischenstände, keine Verrichtungen.** Nicht „create
`main.py`", sondern „a CLI that reads a file path and prints the parsed row count
— runnable and testable at this point". So kann nach jedem Schritt geprüft werden.

**Die Definition of Done ist abhakbar.** Jede Zeile muss ohne Interpretation mit
Ja oder Nein beantwortbar sein. „Code is clean" ist keine.

**Annahmen stehen offen drin.** Verstecke keine Entscheidung im Fließtext. Der
Abschnitt `Assumptions` ist genau der Ort, an dem der Nutzer widerspricht — und
er speist Phase 4.

## Der Härtetest

Bevor der Master Prompt fertig ist: Lies ihn einmal so, als hättest du diese
Unterhaltung nie geführt. Frage dich an jedem Absatz *„Wo müsste ich jetzt
nachfragen?"*

Jede solche Stelle ist entweder

- eine **fehlende Angabe** → ergänzen, oder
- eine **offene Entscheidung** → als Annahme aufnehmen und, wenn ihre Korrektur
  teuer wäre, in die Fragerunde von Phase 4 schieben.

Erst wenn keine Stelle mehr übrig ist, ist Phase 2 abgeschlossen.

## Wer diesen Prompt liest

In der Regel Claude Code, im Projektordner auf dem Rechner des Nutzers, mit
`CLAUDE.md` bereits im Kontext. Schreibe entsprechend: Der Leser sieht die
Dateien, kann Befehle ausführen und Tests laufen lassen — aber er kennt die
Unterhaltung nicht, aus der das Projekt entstanden ist.

Zwei Konsequenzen für die Build Steps:

- Jeder Schritt endet in einem **lauffähigen Zustand mit einem prüfbaren
  Befehl**. Schreibe den Befehl dazu (`npm run dev`, `python -m app --help`),
  damit nach jedem Schritt gezeigt werden kann, dass es läuft.
- Verweise auf Dateien mit Pfad, nicht mit „wie besprochen". Nichts in diesem
  Dokument darf sich auf Kontext berufen, der nur im Chat existiert.
