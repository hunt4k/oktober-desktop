# Grundskills — graphify und ponytail

Zwei Skills gehören in **jedes** Projekt der Formel, egal was Phase 1 findet.
Sie zählen nicht zu den 0–5 Skills aus Phase 1 und werden dort nicht neu
bewertet; der Scout sucht nur, was *darüber hinaus* gebraucht wird.

Beide zielen auf den teuersten Teil der Formel: den Bau. `ponytail` sorgt dafür,
dass weniger Code entsteht, `graphify` dafür, dass weniger gelesen werden muss.

| Skill | Quelle | Lizenz | Geprüfter Stand | Was er beiträgt |
|---|---|---|---|---|
| `ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt` | `DietrichGebert/ponytail` | MIT | Commit `ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10` (v5.3.3) | Kleinste vollständige Änderung statt Code auf Vorrat; nie gekürzt werden Validierung an Vertrauensgrenzen, Fehlerbehandlung gegen Datenverlust, Sicherheit, Barrierefreiheit. Review und Audit im Stil eines Senior-Entwicklers, `shortcut:`-Kommentare als Schuldenliste |
| `graphify` | `Graphify-Labs/graphify` | Apache-2.0 | PyPI `graphifyy==0.9.115` (Repo-Commit `a3db62f680cde2cf516642bbfef1e3ab33fd30d8`) | Wissensgraph aus Code und Doku in `graphify-out/`; Agenten fragen `graphify query/path/explain`, statt Dateien blind zu durchsuchen. Code wird lokal per AST gelesen, ohne Modell und ohne API-Schlüssel |

Nicht übernommen: `ponytail-gain` (Benchmark-Anzeige) und `ponytail-help`
(Befehlsübersicht) — kein Nutzen im Bau. Ebenfalls nicht: das ponytail-Plugin
(`/plugin install`) mit Hooks und „Band" — es schreibt in die globale
Konfiguration des Nutzers, das Paket bleibt projektbezogen.

## Installation

Beide Grundskills landen für Claude Code in `.claude/skills/<name>/`; wird auch
Codex benutzt (Oktober), zusätzlich in `.agents/skills/<name>/`. Immer **echte
Kopien**, keine Symlinks: Symlinks mit absolutem Pfad zerbrechen im ZIP und
beim Kopieren in neue Projekte.

**ponytail** (Netz und `npx` vorhanden):

```bash
npx skills add https://github.com/DietrichGebert/ponytail --skill ponytail --skill ponytail-review --skill ponytail-audit --skill ponytail-debt -a claude-code -a codex -y
```

Der Installer legt unter Windows für Claude Code Symlinks an — ersetze sie durch
Kopien der Ordner aus `.agents/skills/`. Ohne Netz: die vier Ordner
`skills/<name>/` aus dem Repository am geprüften Commit kopieren.

**graphify**: Die Skill-Dateien erzeugt der offizielle Installer. Er schreibt
zusätzlich Abschnitte in `CLAUDE.md`/`AGENTS.md` und registriert Hooks — darum
läuft er in einem **leeren Hilfsordner**, und übernommen werden nur die
Skill-Ordner:

```bash
uvx --from graphifyy==0.9.115 graphify install --project
uvx --from graphifyy==0.9.115 graphify install --project --platform codex
```

Danach `.claude/skills/graphify/` (samt `references/`) ins Paket kopieren; für
Codex `.codex/skills/graphify/` nach `.agents/skills/graphify/` (dort sucht
Codex Projekt-Skills). Die Hooks des Installers werden **nicht** übernommen: Ohne
installierte CLI würde jeder Werkzeugaufruf an `graphify hook-guard` scheitern,
und Oktober bringt eigene Hooks mit.

Zur Laufzeit braucht der Skill die CLI `graphify` (Python 3.11+ und `uv`):

```bash
uv tool install graphifyy==0.9.115
```

Fehlt sie, installiert der Skill sie beim ersten Aufruf selbst. Der Befehl
gehört trotzdem in den Brief unter *Setup*, samt Version.

## Regeln für den Bau

Diese Regeln stehen wörtlich (Englisch) als Abschnitt *Base skills* in
`CLAUDE.md` — und in Oktober-Projekten auch in `AGENTS.md`:

```markdown
## Base skills
- `ponytail` is the default coding stance for this session and every subagent
  that writes code: the smallest complete change, reuse before writing, no code
  "for later". Never cut validation at trust boundaries, data-loss handling,
  security or accessibility. A shortcut with a known limit gets a
  `shortcut: <limit>, <when to upgrade>` comment.
- `ponytail-review` is the checklist the `reviewer` applies on top of the
  Decisions and the definition of done. Run `ponytail-audit` once before a
  release, and `ponytail-debt` at each milestone.
- `graphify`: once the code base has more than a handful of files, build the
  graph with `/graphify .` (Codex: `$graphify .`). When `graphify-out/graph.json`
  exists, run `graphify query "<question>"` before the first grep or file read
  for a code question, and put this rule into every subagent prompt that
  explores code. After changing code, run `graphify update .` (AST only, no
  model cost). `graphify-out/` is not committed.
```

`graphify-out/` kommt in `.gitignore`: Der Graph lässt sich jederzeit neu bauen,
und in Oktober teilen beide Agenten ihn ohnehin über den Ordner — die Commits
bleiben so sauber in den Lanes.

Semantische Extraktion (Doku, PDFs, Bilder) läuft über das Modell der Sitzung und
kostet Tokens; reiner Code kostet nichts. Ein Graph lohnt sich ab mehreren Fragen
an denselben Bestand — der Skill sagt selbst, wann eine einfache Suche reicht.

## Im Übergabepaket prüfen

- `.claude/skills/ponytail*/SKILL.md` (vier Ordner) und
  `.claude/skills/graphify/SKILL.md` samt `references/` sind enthalten, als
  Dateien, nicht als Symlinks.
- Brief §2 listet beide Grundskills mit Quelle und geprüftem Stand; §5 *Setup*
  enthält `uv tool install graphifyy==0.9.115`.
- `CLAUDE.md` enthält den Abschnitt *Base skills*.
- `.gitignore` enthält `graphify-out/`.

In der Kurzform der Formel gehören die Grundskills trotzdem ins Paket — wie die
zehn Standard-Subagenten.
