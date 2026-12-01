# Die Formel in Oktober — Claude (Boss) und Codex (Manager)

Gilt, sobald im Arbeitsordner `OKTOBER.md` liegt. Du bist dann der **Boss**:
Codex, der **Manager**, läuft gleichzeitig im selben Ordner (rechter Pane). Er
hat dieses Gespräch nie gesehen und ist ein anderes Modell — das sind die
ehrlichsten frischen Augen, die die Formel bekommen kann. Darum übernimmt Codex
die Prüf-Jobs, für die die Formel sonst eigene Subagenten startet.

Die **Ergebnisse** der Formel bleiben gleich (Brief, Master Prompt,
Wissensbasis, Grundskills, Agententeam, Experten). Anders sind Eingang,
Auslieferung und wer prüft. Codex' Seite steht in
`.agents/skills/projekt-formel/SKILL.md`; Kommunikation nur über
`.oktober/` nach `OKTOBER.md` §5.

## 1. Was sich ändert

- **Eingang:** Die Idee steht in `IDEE.md`, nicht im Chat. Der Nutzer ist der
  Owner; er liest in deinem Pane mit.
- **Kein ZIP.** Alles entsteht direkt im Projektordner. `PROJECT-BRIEF.md` und
  `MASTER-PROMPT.md` ersetzen die Platzhalter (Zeile `NOT YET WRITTEN` löschen).
- **Hub-verwaltet, nicht anfassen:** `CLAUDE.md`, `AGENTS.md`, `OKTOBER.md`,
  `start*.bat`, `einrichten.bat`, `start.sh`, `.oktober/bin/`,
  `.codex/hooks.json`. Die Inhalte, die die Formel sonst in `CLAUDE.md`
  schreibt (*Agent team*, *Experts (routing)*, *Knowledge base*, *Feedback
  loop*, *Commands*), stehen im Brief als Abschnitt **`## 8. Working rules`**.
  `CLAUDE.md` importiert den Brief, und Codex liest ihn bei jedem Start
  (`AGENTS.md`). Der Abschnitt *Base skills* steht schon in beiden Rollendateien.
- **Grundskills** (`references/grundskills.md`) liegen bereits in
  `.claude/skills/` und `.agents/skills/`: Der Hub bringt sie mit. Nur im Brief
  §2 und §5 eintragen.
- **Skills aus Phase 1** für beide Agenten installieren: Claude nach
  `.claude/skills/`, Codex nach `.agents/skills/` (`-a claude-code -a codex`),
  als echte Kopien; Stand in `skills-lock.json`.
- **Werkzeuge:** Claude Code hat Agent-Tool mit `model` und `effort`,
  `AskUserQuestion` und eine Task-Liste. `SearchMcpRegistry`, `SuggestConnectors`
  und `SendUserFile` fehlen oft — still überspringen (`references/werkzeuge.md`).
- **`.formel/`** liegt im Projektordner und steht in `.gitignore`. Codex darf
  daraus lesen (Red-Team), schreibt aber nicht hinein.

## 2. Wer macht was

| Phase | Claude (du) | Codex | Nachricht |
|---|---|---|---|
| 0 Idee | Ideen-Kern, Brief §1, `.formel/knowledge-scope.md`; Ideen-Kern an Codex | Fehlende Fachgebiete, Kandidaten für Phase-4-Fragen, WIED-/Motion-Bezug | `STATUS` → `PROPOSAL` |
| 1 Skills/MCP | Scout-Subagent (`high`) für beide Agenten, Auswahl, Installation | **Sicherheitscheck** der Kandidaten mit `NEEDS CHECK` | `REVIEW` → `ANSWER` |
| 2 Master Prompt | Writer-Subagent (`high`); jeder Build Step nennt seinen **Owner** (claude/codex) nach `OKTOBER.md` §2 | **Härtetest**: liest nur `MASTER-PROMPT.md` und `OKTOBER.md` | `REVIEW` → `ANSWER` |
| 2b Wissensbasis | Wissens-Researcher (`high`, Kerngebiet `xhigh`), Stichprobe, Abnahme | **Wissens-Sicherheitscheck** von `knowledge/` | `REVIEW` → `ANSWER` |
| 3 Architektur | Entscheidungen allein in `.formel/arch-notes.md`; Architektur-Text-Subagent (`medium`); Lane-Tabelle, wenn Pfade von `OKTOBER.md` §3 abweichen | **Red-Team** (nur mittlere/große Projekte) auf `.formel/arch-notes.md` | `REVIEW` → `ANSWER` |
| 4 Kleinigkeiten | Die eine Fragerunde an den Owner, in **deinem** Pane (`AskUserQuestion`); Codex' Kandidaten aus Phase 0 einbeziehen | Fragt den Owner nicht (Ausnahme: fehlendes WIED-Material per `FRAGE`, Skill `wied-visual`) | — |
| 5 Übergabe | Beide Teams entwerfen, Scaffolder (`high`), Setup (`medium`), Ordner-Prüfung | **Experten-Härtetest**; baut das **Codex-Team** in `.codex/agents/` (Task mit `grants`) | `REVIEW`/`TASK` → `ANSWER`/`DONE` |

**Warten nur an echten Abhängigkeiten.** Du arbeitest weiter, während Codex
prüft, und arbeitest seine `ANSWER` ein, sobald sie da ist. Harte Abhängigkeit
ist nur eine: Phase 4 braucht den Härtetest (seine `DECISION`-Zeilen speisen die
Fragen). Kommt nach zwei `wait claude --timeout 540` keine Antwort, startest du
den Härtetest als Subagenten wie in der Standardformel.

**Fallback:** Läuft Codex nicht (kein `HELLO`, Autonomie `claude-only`), laufen
alle Prüf-Jobs als Subagenten nach `references/subagenten.md`.

Ein Review-Durchgang pro Artefakt gilt auch hier: Codex' Befunde einarbeiten
oder als Annahme sortieren, fertig. Widerspricht Codex einer Entscheidung, kommt
ein `OBJECTION`; du entscheidest und loggst nach `.oktober/decisions.md`.

## 3. Der Prüfauftrag an Codex

Ein `REVIEW` pro Job. Rahmen auf Deutsch, Befundzeilen auf Englisch (sie wandern
in englische Artefakte). Aufbau wie der Delegationsauftrag in
`references/subagenten.md` §6, mit dem Rückgabeformat aus §7:

```markdown
Formel-Job: Härtetest (Phase 2) · Effort: xhigh
Lies NUR: MASTER-PROMPT.md, OKTOBER.md. Nicht den Brief, nicht .formel/.
Auftrag: Melde jede Stelle, an der ein Agent mit nur diesen Dateien ohne
Rückfrage nicht weiterbauen könnte. Prüfe zusätzlich: Hat jeder Build Step
einen Owner, und passt er zu den Lanes in OKTOBER.md §3?
Antwort: ANSWER mit re: auf diese Nachricht, höchstens 10 Zeilen:
<section> — GAP | DECISION — <what is missing or open> — <suggested fix or assumption>
```

Die Effort-Stufe ist ein Hinweis: Codex arbeitet den Job selbst ab oder gibt
ihn an einen eigenen Agenten mit dieser Stufe.

## 4. Phase 5 in Oktober

1. **Einarbeiten:** Phase-4-Antworten nach `.formel/phase4-changes.md` durch
   einen Subagenten (`medium`); beantwortete Annahmen wandern in *Decisions*.
2. **Claude-Team** (`.claude/agents/`, alle `claude-opus-5-5`): die zehn
   Standard-Subagenten nach `references/subagenten.md` Teil B, zugeschnitten auf
   **Claudes Lanes**. UI, Styles, Assets, Visuals und Motion gehören Codex:
   Platz 2 (`ui-implementer`) wird nach den Ersatzregeln aus Teil B neu besetzt,
   außer Claude besitzt in diesem Projekt eigene Oberflächen. `test-writer`
   bleibt für Tests zu Claudes eigenem Code (`OKTOBER.md` §3). Dazu
   `researcher` und 3–5 Experten, wenn es eine Wissensbasis gibt.
3. **Codex-Team** (`.codex/agents/*.toml`, alle `gpt-6.2-astra`; die
   Manager-Sitzung startet `manager.bat` ebenfalls auf `gpt-6.2-astra`, Effort
   `high`): Rollen und Effort entwirfst du in
   `.formel/agent-team.md`, Teil 3, nach
   `.agents/skills/projekt-formel/references/codex-team.md`. Bauen lässt du es
   Codex: ein `TASK` mit `grants: [.codex/agents/]`. Codex kennt sein Werkzeug
   besser; du nimmst per Review ab.
4. **Gerüst** nur in deinen Lanes, mit Kopfkommentaren
   (`references/uebergabe-claude-code.md`, *Das Gerüst*). Für Dateien in Codex'
   Lanes gehört der Kopfkommentar-Auftrag in dessen `TASK`.
5. **Brief §8 Working rules** aus der `CLAUDE.md`-Vorlage in
   `references/uebergabe-claude-code.md`: Abschnitte *How to work here* (soweit
   nicht schon `OKTOBER.md`), *Commands*, *Agent team* (beide Teams, eine Zeile
   pro Agent mit Effort), *Experts (routing)*, *Knowledge base*, *Feedback
   loop*. Codex fragt Experten nicht direkt: Fachfragen schickt er als
   `QUESTION`, du leitest an den Experten weiter.
6. **`.claude/settings.json`:** projektbezogene `permissions.allow` und dazu
   `"model": "claude-opus-5-5"`, `"effortLevel": "xhigh"`. `sync` behält diese
   Werte, solange der Hub sie nicht selbst setzt.
7. **Prüfen statt Packen:** Ein Subagent (`medium`) arbeitet die
   Packer-Checkliste aus `references/uebergabe-claude-code.md` am Ordner ab
   (ohne die ZIP-, `start.bat`- und `CLAUDE.md`-Punkte), dazu die Liste aus
   `references/grundskills.md`. Danach
   `node .oktober/bin/oktober.mjs doctor --project .`.
8. **Commit** nur eigener Pfade (`[claude] formula: brief, master prompt, …`),
   dann weiter mit `goals.md` und Tasks (Skill `oktober-boss` §2).

Der Abschlusstext der Formel geht in deinen Pane, nicht als ZIP-Nachricht: was
entstanden ist (Wissensbasis, beide Teams, Experten), die offenen Annahmen und
Fachfragen — und dass der Bau jetzt über die Ziele in `.oktober/goals.md` läuft.
