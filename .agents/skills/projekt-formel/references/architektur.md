# Phase 3 — Architektur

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

## Wenn eine Entscheidung wirklich nicht zu treffen ist

Das kommt vor: zwei Optionen, gleich gut, und der Unterschied hängt allein an
etwas, das nur der Nutzer weiß (etwa: läuft das auf einem Firmenrechner ohne
Adminrechte?). Dann triffst du trotzdem eine Wahl, baust so, dass der Wechsel
billig bleibt, und nimmst die Frage in Phase 4 mit. Du hältst das Projekt nicht
an.
