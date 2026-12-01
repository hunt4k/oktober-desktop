# Phase 3 — Architektur

> **Wer:** Die Entscheidungen triffst du als Hauptagent und hältst sie knapp in
> `.formel/arch-notes.md` fest. Ein Subagent (Standard-Effort `medium`)
> formuliert daraus den Abschnitt *Architecture* im Brief aus (inkl.
> Mermaid-Diagramm). Bei mittleren und großen Projekten prüft ein
> Red-Team-Subagent (`xhigh`) die Notizen parallel — ein Durchgang. Alle
> Subagenten laufen auf `claude-opus-5-5`.

Diese Phase läuft **ohne Rückfragen**. Der Nutzer hat die Entscheidung bewusst
delegiert. Eine Rückfrage hier gibt ihm die Arbeit zurück, die er gerade abgegeben
hat — und kostet mehr, als eine korrigierbare Entscheidung je kostet.

Der Preis dieser Freiheit ist Transparenz: Jede nennenswerte Entscheidung wird
begründet aufgeschrieben, damit sie überprüfbar bleibt.

## Leitprinzip

**Wähle die langweiligste Lösung, die das Erfolgskriterium aus Phase 0 erfüllt.**

Bewährte Technik hat schon bewiesen, dass sie funktioniert; neue muss es erst.
Ein neues Framework braucht einen *Grund* (es löst ein konkretes Problem dieses
Projekts besser), nicht einen *Vorwand* (es ist neu, beliebt, interessant).

Zweites Prinzip: **Baue für die Größe, die das Projekt hat — nicht für die, die
es haben könnte.** Ein Skript für 200 Zeilen CSV braucht keine Datenbank.
Verfrühte Skalierbarkeit ist die häufigste Art, ein kleines Projekt zu ruinieren.

## Bewertungsraster

Bewerte für jede offene Architekturfrage die zwei bis drei realistischen
Optionen entlang dieser Achsen, in dieser Reihenfolge:

1. **Erfüllt es das Erfolgskriterium?** Wenn nein, fällt die Option raus, egal
   wie elegant sie ist.
2. **Wie viele bewegliche Teile?** Weniger Komponenten, weniger Abhängigkeiten,
   weniger Dienste. Jedes Teil ist eine künftige Fehlerquelle.
3. **Wie lange bis zum ersten lauffähigen Stand?** Ein Projekt, das früh läuft,
   wird fertig. Eines, das erst am Ende läuft, oft nicht.
4. **Wie leicht ist der Rückweg?** Eine Entscheidung, die sich in einer Stunde
   revidieren lässt, darf mutig sein. Eine, die das Datenmodell festlegt oder das
   Zielsystem bestimmt, muss konservativ sein.
5. **Kann der Nutzer es selbst betreiben?** Ein Setup, das nur du zum Laufen
   bringst, ist kein fertiges Projekt.

Achse 4 ist auch der Filter für Phase 4: Was sich schwer zurücknehmen lässt und
wo du unsicher bist, gehört in die Fragerunde.

## Struktur der Architektur-Doku

Kommt als Abschnitt in `PROJECT-BRIEF.md`, auf Englisch:

```markdown
## Architecture

### Overview
<Two or three sentences: what runs where, and what talks to what.>

### Components
| Component | Responsibility | Technology |
|---|---|---|
| ... | ... | ... |

### Data flow
<Numbered walkthrough of the main path, from user action to result.>

### Project layout
```
<tree of the folders and key files, with a one-line note per entry>
```

### Decisions
| Decision | Alternative considered | Why the alternative lost |
|---|---|---|
| ... | ... | ... |

### Assumptions
1. <assumption> — <cost if wrong: low / medium / high>

### Risks
- <risk> → <mitigation>
```

Die Spalte *„Why the alternative lost"* ist der wertvollste Teil des ganzen
Dokuments. Sie ist das, was in sechs Monaten die Frage „warum haben wir das
eigentlich so gemacht?" beantwortet — und sie zwingt dich beim Schreiben, die
Entscheidung wirklich zu prüfen statt sie nur zu treffen.

Die Spalte *„cost if wrong"* speist direkt Phase 4: Alles mit `high` gehört in die
Fragerunde, `medium` nach Ermessen, `low` nie.

## Ein Diagramm, wenn es hilft

Bei mehr als drei Komponenten oder mehr als einem Prozess lohnt sich ein Bild.
Schreibe ein Mermaid-Diagramm direkt in den Brief. Wenn der Nutzer es ansehen
oder teilen soll, verpacke es zusätzlich als eigenständige HTML-Seite und liefere
sie mit aus — Quelltext eines Diagramms ist kein Diagramm.

## Red-Team: Wann und wie

„Mittel oder groß" heißt: mehr als drei Komponenten, ein externes System, ein
eigenes Datenmodell oder ein Zielsystem, das du nicht sicher kennst. Für ein
Ein-Datei-Skript lohnt sich kein Red-Team.

Der Prüfer bekommt `.formel/arch-notes.md`, Brief §1 und `knowledge/INDEX.md`, sonst nichts. Er sucht,
wo die Architektur am Erfolgskriterium scheitert, und welche Annahme zu niedrig
eingestuft ist. Seine Befunde sind Material für deine Entscheidung: Du übernimmst,
was überzeugt, und verwirfst den Rest ohne zweite Runde.

## Fachwissen kommt aus `knowledge/`

Fachliche Grundlagen für Entscheidungen (Regeln, Grenzwerte, Verhalten externer
Systeme, Versionen, Wartungsstand) stehen in `knowledge/` (Phase 2b,
`references/wissensbasis.md`) — mit Quelle und Konfidenz. Stützt sich eine
Entscheidung auf einen Eintrag mit `assumed` oder `single-source`, trägt die
Annahme in der Architektur-Doku ein *cost if wrong*, das dieser Konfidenz
entspricht. Fehlt ein Fakt, startet ein Wissens-Researcher und trägt ihn in
`knowledge/` ein — nicht in `.formel/`, denn dort geht er beim Zippen verloren.

## Das Subagenten-Team gehört zur Architektur

Die Komponenten bestimmen, wie die zehn Plätze des Teams für Claude Code besetzt
werden — kein UI heißt kein `ui-implementer`, zwei getrennte Stacks heißen zwei
Implementer. Die Fachgebiete aus `knowledge/` bestimmen, welche Projektexperten es gibt
(`references/experten.md`): Ein Fachgebiet, in dem ein Fehler *cost if wrong:
high* trägt, ist ein Expertenkandidat. Und die Architektur entscheidet über die
Wichtigkeit: Was hier
*cost if wrong: high* trägt, macht den Agenten, der daran arbeitet, wichtiger —
und seinen Effort höher. Notiere schon hier in `.formel/arch-notes.md`, welche
Plätze von der Standardbesetzung abweichen; in Phase 5 wird daraus das Team
(`references/subagenten.md`, Teil B).

## Wenn eine Entscheidung wirklich nicht zu treffen ist

Das kommt vor: zwei Optionen, gleich gut, und der Unterschied hängt allein an
etwas, das nur der Nutzer weiß (etwa: läuft das auf einem Firmenrechner ohne
Adminrechte?). Dann triffst du trotzdem eine Wahl, baust so, dass der Wechsel
billig bleibt, und nimmst die Frage in Phase 4 mit. Du hältst das Projekt nicht
an.
