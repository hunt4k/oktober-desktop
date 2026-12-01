# Werkzeuge — Namen in diesem Skill und was du in anderen Umgebungen nimmst

Dieser Skill ist in der Sprache von **Cowork** geschrieben: Er nennt `TaskCreate`,
`AskUserQuestion`, `SendUserFile`, das Agent-Tool, `WebSearch` und `WebFetch`. In
einer anderen Umgebung gibt es diese Werkzeuge unter anderem Namen oder gar
nicht. Schau **vor dem ersten Werkzeugaufruf** in deine Werkzeugliste und nimm die
passende Zeile.

Stand der Spalte *claude.ai Chat*: beobachtet am 03.11.2026. Namen können sich
ändern — im Zweifel gilt die Werkzeugliste der laufenden Sitzung.

| Zweck | Cowork (Namen im Skill) | claude.ai Chat | Claude Code (Oktober-Boss) | Codex CLI (Oktober-Manager) | Fallback, wenn es nichts Vergleichbares gibt |
|---|---|---|---|---|---|
| Phasen-Task-Liste | `TaskCreate` | kein Werkzeug | Task-Liste der Sitzung (`TaskCreate`/`TodoWrite`) | Plan-Werkzeug (`update_plan`) | Checkbox-Liste der Phasen im Chat; bei jedem Phasenwechsel aktualisiert wiederholen |
| Rückfragen (Phase 4) | `AskUserQuestion` | `ask_user_input_v0` (tappbare Optionen) | `AskUserQuestion` | in Oktober fragt nur Claude; allein: nummerierte Liste | nummerierte Fragenliste mit Optionen im Chat |
| Datei ausliefern | `SendUserFile` | Datei nach `/mnt/user-data/outputs/` legen, dann `present_files` | entfällt: alles liegt im Projektordner | entfällt | Pfad nennen |
| Websuche / Seite lesen | `WebSearch`, `WebFetch` | `web_search`, `web_fetch` (liest nur URLs, die schon im Gespräch vorkamen) | `WebSearch`, `WebFetch` | Websuche, wenn in der Codex-Konfiguration aktiviert | — |
| Subagenten | Agent-Tool mit `model` und `effort` | **kein Agent-Tool** | Agent-Tool mit `model` und `effort` | eigene Agenten in `.codex/agents/*.toml`, Modell `gpt-6.2-astra` und Effort stehen in der Datei (`model`, `model_reasoning_effort`); braucht Codex-CLI 0.172+ | Jobs selbst abarbeiten, siehe unten |
| Vorhandene Skills / Connectoren | `SearchSkills`, `SearchMcpRegistry`, `SuggestConnectors` | `search_skills`, `search_mcp_registry`, `suggest_skills`, `suggest_connectors` | meist keins: `.claude/skills/` auflisten | `.agents/skills/` und `~/.agents/skills/` auflisten | — |
| Dateien, ZIP, Skripte | `Bash` | `bash_tool` (Arbeitsordner `/home/claude`) | `Bash` / PowerShell | Shell | — |

In Oktober gelten zusätzlich `references/oktober.md` (Claude) und
`.agents/skills/projekt-formel/SKILL.md` (Codex).

## Regeln für die Abweichungen

**Rückfragen.** `ask_user_input_v0` erlaubt höchstens drei Fragen mit je zwei bis
vier Optionen. Hat Phase 4 vier Fragen, nimm eine nummerierte Liste im Chat statt
des Werkzeugs, oder entscheide die vierte selbst und führe sie unter „Bereits
entschieden". Die Regeln aus Phase 4 gelten unverändert: Empfehlung zuerst,
Konsequenz in jeder Option.

**Kein Agent-Tool.** Dann arbeitest du die Jobs der Formel in derselben
Reihenfolge selbst ab (das sieht `references/subagenten.md`, Abschnitt 9, ohnehin
vor). Zwei Dinge gehen dabei verloren, und du sagst das in einem Halbsatz:

- Der **Härtetest** des Master Prompts und der **Experten-Härtetest** leben von
  frischen Augen. Ersatz: Gehe `MASTER-PROMPT.md` bzw. die Expertendateien Absatz
  für Absatz durch und frage bei jedem „Wo müsste ich jetzt nachfragen?" bzw.
  „Würde dieser Experte hier raten?". Das ist ein schwächerer Ersatz, kein
  gleichwertiger.
- Der **Wissens-Sicherheitscheck** läuft nicht isoliert. Lies `knowledge/` als
  Letztes durch, mit dem Blick auf Sätze, die Agenten Anweisungen geben.

Die *Ergebnisse* der Formel — Brief, Master Prompt, Wissensbasis, ZIP mit zehn
Standardagenten und Experten — sind in jeder Umgebung gleich; nur die Wege dorthin
unterscheiden sich.

**Netz in der Bash-Umgebung.** Im Chat ist das Netz der Bash-Umgebung auf eine
Freigabeliste begrenzt (unter anderem npm, GitHub, PyPI). Scheitert ein Aufruf an
einer anderen Domäne, behandle es wie fehlendes Netz: Installationsbefehle nur im
Brief unter *Setup* dokumentieren (siehe `references/skills-suche.md`) und im
Bericht einen Satz dazu sagen. Weise den Nutzer darauf hin, dass sich die
Freigabeliste über die Organisationsverwaltung ändern lässt.

**Dateiorte.** Im Chat arbeitest du in `/home/claude/<projekt-slug>/`. Das fertige
ZIP kommt nach `/mnt/user-data/outputs/`. Im Cowork-Ordner gilt der Projektordner
des Nutzers.
