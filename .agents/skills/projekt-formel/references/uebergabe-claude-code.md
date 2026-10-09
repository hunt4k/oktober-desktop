# Phase 5 — Übergabe an Claude Code

Ziel: ein ZIP, das der Nutzer entpackt, in dem er `start.bat` doppelklickt, und in
dem Claude Code dann mit vollem Kontext zu bauen beginnt — ohne dass er irgendetwas
erklären muss.

**Du schreibst hier keinen Anwendungscode.** Das ist keine Faulheit, sondern
Arbeitsteilung: Code, der auf dem Zielrechner ausgeführt, getestet und versioniert
wird, gehört dorthin, wo genau das möglich ist. Was du lieferst, ist alles, was
Claude Code *nicht* selbst herausfinden kann — Entscheidungen, Kontext, Struktur.

## Aufbau des Pakets

```
<projekt-slug>/
├── CLAUDE.md                 Projektgedächtnis, wird automatisch geladen
├── PROJECT-BRIEF.md          Idee, Architektur, Entscheidungen, Annahmen
├── MASTER-PROMPT.md          der Bauauftrag
├── start.bat                 Windows: Doppelklick startet Claude Code
├── start.sh                  macOS / Linux
├── .gitignore
├── .mcp.json                 nur wenn in Phase 1 MCPs gewählt wurden
├── .claude/
│   ├── settings.json
│   └── skills/
│       └── <skill-name>/SKILL.md
└── <Struktur aus der Architektur>
    └── <leere Dateien mit Kopfkommentar>
```

Alles Englisch außer dem, was der Nutzer selbst liest.

## CLAUDE.md

Claude Code lädt `CLAUDE.md` aus dem Projektwurzelverzeichnis bei jedem Start
automatisch. Mit `@dateiname` lassen sich weitere Dateien einbinden (relativ zur
importierenden Datei, maximal 4 Ebenen tief). Genau das nutzt du, damit Brief und
Master Prompt immer im Kontext sind, ohne sie zu duplizieren.

Halte die Datei kurz — sie ist in *jeder* Session im Kontext. Alles Ausführliche
gehört in den Brief, der von hier importiert wird.

```markdown
# <Project name>

@PROJECT-BRIEF.md
@MASTER-PROMPT.md

## What this is
<One paragraph. The reader is an agent that has never seen this project.>

## How to work here
- Follow the build steps in MASTER-PROMPT.md in order. After each step the
  project must be runnable.
- The `Decisions` table in PROJECT-BRIEF.md is settled. If you want to deviate,
  say so and ask first — do not silently pick something else.
- The `Assumptions` table is not settled. Anything there may be challenged.
- Update PROJECT-BRIEF.md when a decision changes. The brief is the source of
  truth, not the chat history.

## Commands
- Run: `<command>`
- Test: `<command>`
- Build: `<command>`

## Conventions
- Language: English for code, comments and commits.
- <project-specific conventions from the architecture>
```

Der Abschnitt *„How to work here"* ist der wichtigste. Er verhindert das
häufigste Problem bei Übergaben: dass der nächste Agent gut gemeinte, aber
stillschweigende Alternativentscheidungen trifft und der Brief unwahr wird.

## Das Gerüst

Lege die Ordnerstruktur aus der Architektur an und in jeder vorgesehenen Datei
einen Kopfkommentar, der den Auftrag beschreibt:

```python
"""
<module purpose in one sentence>

Responsibilities:
- <what belongs here>
- <what belongs here>

Does NOT handle: <what belongs elsewhere, and where>
"""
```

Eine leere Datei mit klarem Auftrag ist für Claude Code wertvoller als erratener
Code: Sie legt die Struktur fest, ohne eine Implementierung vorzugeben, die
gleich wieder umgeschrieben wird. Die Zeile *„Does NOT handle"* ist dabei die
nützlichste — sie hält die Zuständigkeiten sauber.

Keine Platzhalter-Funktionen mit `pass` oder `TODO` ohne Kontext. Entweder der
Kommentar sagt etwas Konkretes, oder die Datei kommt weg.

## .claude/settings.json

Projektweite Einstellungen, die mit dem Ordner mitwandern. Nützlich sind
`permissions.allow` und `model`.

```json
{
  "permissions": {
    "allow": [
      "Bash(npm run *)",
      "Bash(python -m pytest*)",
      "Bash(git status)",
      "Bash(git diff*)"
    ]
  }
}
```

Nimm in `allow` nur die Befehle auf, die das Projekt tatsächlich braucht — die
Bau-, Test- und Lesebefehle aus dem Master Prompt. Das erspart dem Nutzer die
immer gleichen Rückfragen, ohne die Kontrolle über alles Übrige aufzugeben.

Schalte die Berechtigungsprüfung **nicht** pauschal ab und schreibe keinen
entsprechenden Schalter in Startskript oder Settings. Ein Projektgerüst, das
zusammen mit einem Freibrief ankommt, ist kein Geschenk. Wenn der Nutzer das
möchte, ist das seine Entscheidung, nicht deine Voreinstellung.

`.claude/settings.local.json` legst du nicht an — das ist der persönliche,
nicht versionierte Bereich des Nutzers.

## .mcp.json

Nur wenn Phase 1 MCPs ergeben hat. Liegt im **Projektwurzelverzeichnis**, nicht
in `.claude/`, und wird beim Start automatisch geladen (der Nutzer bestätigt
einmalig).

```json
{
  "mcpServers": {
    "<name>": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "<package>"]
    }
  }
}
```

Schreibe **keine Zugangsdaten** hinein. Wenn ein Server einen Schlüssel braucht,
verweise über eine Umgebungsvariable darauf und notiere im Brief unter *Setup*,
welche der Nutzer setzen muss.

## Skills

Projekt-Skills liegen in `.claude/skills/<skill-name>/SKILL.md` und werden beim
Start automatisch gefunden — keine Registrierung nötig. Der Ordnername wird
zugleich der Slash-Befehl `/<skill-name>`.

Zwei Wege, die in Phase 1 gewählten Skills hineinzubekommen:

1. Im Projektordner ausführen, wenn Netz und `npx` verfügbar sind:
   `npx skills add https://github.com/<owner>/<repo> --skill <name>`
2. Sonst: `SKILL.md` von der Skillseite holen und selbst unter
   `.claude/skills/<name>/SKILL.md` ablegen.

In beiden Fällen gehört der Installationsbefehl zusätzlich in den Brief unter
*Setup*, damit der Nutzer ihn nachvollziehen und wiederholen kann.

## Die Startskripte

Der Kickoff-Prompt bleibt **kurz und verweist auf die Dateien**, statt den
Bauauftrag zu wiederholen. Das hat einen praktischen Grund: Lange Prompts in
`.bat`-Dateien scheitern an Anführungszeichen, Zeilenumbrüchen und `%`. Ein
Einzeiler, der auf `MASTER-PROMPT.md` zeigt, ist robust — und der Inhalt steht
ohnehin schon über `CLAUDE.md` im Kontext.

**`start.bat`** (Windows, CRLF-Zeilenenden):

```bat
@echo off
cd /d "%~dp0"
where claude >nul 2>nul
if errorlevel 1 (
  echo Claude Code was not found on this system.
  echo See https://code.claude.com/docs to install it, then run this file again.
  pause
  exit /b 1
)
claude "Read MASTER-PROMPT.md, then start with build step 1. Stop after each step and show me what runs."
```

**`start.sh`** (macOS / Linux, LF-Zeilenenden, ausführbar):

```bash
#!/usr/bin/env bash
cd "$(dirname "$0")" || exit 1
if ! command -v claude >/dev/null 2>&1; then
  echo "Claude Code was not found on this system."
  echo "See https://code.claude.com/docs to install it, then run this file again."
  exit 1
fi
claude "Read MASTER-PROMPT.md, then start with build step 1. Stop after each step and show me what runs."
```

`chmod +x start.sh` vor dem Zippen nicht vergessen.

Der Zusatz *„Stop after each step and show me what runs"* ist Absicht: Er hält
Claude Code davon ab, das ganze Projekt in einem Zug durchzubauen, und gibt dem
Nutzer Kontrollpunkte.

## Zippen und ausliefern

```bash
cd <verzeichnis-über-dem-projekt>
zip -r <projekt-slug>.zip <projekt-slug>/
```

Prüfe vor dem Ausliefern mit `unzip -l`, dass der Ordner *als Ordner* im Archiv
liegt (jeder Eintrag beginnt mit `<projekt-slug>/`) und dass `.claude/`,
`.mcp.json` und `.gitignore` enthalten sind — Punktdateien fallen bei manchen
Zip-Aufrufen still heraus.

Dann `SendUserFile` mit `display: "attach"`.

## Der Abschluss im Chat

Kurz, in dieser Reihenfolge:

1. Ein Satz, was im Paket liegt.
2. Die drei Schritte: entpacken → `start.bat` doppelklicken → Claude Code baut.
3. Der Kickoff-Prompt als Codeblock zum Kopieren, für alle, die Claude Code
   lieber selbst starten.
4. Die verbliebenen Annahmen als kurze Liste — das ist die einzige Stelle, an der
   der Nutzer noch eingreifen sollte, bevor gebaut wird.
