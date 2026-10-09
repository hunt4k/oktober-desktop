# Phase 1 — Skills und MCPs finden

Ziel dieser Phase: dem Projekt Fähigkeiten hinzufügen, die du sonst mühsam neu
erfinden würdest. Ein Skill ist gutes Verfahrenswissen von jemandem, der das
Problem schon hatte. Ein MCP ist Zugriff auf ein System, das du sonst gar nicht
erreichst. Beides ist nur dann ein Gewinn, wenn es *diesem* Projekt dient.

## Was auf skills.sh gilt (Stand August 2026)

skills.sh nennt sich „The Agent Skills Directory" und listet über eine Million
Skills für 20+ Agenten, darunter Claude Code, Cursor und Codex.

**URL-Struktur**

| Zweck | Muster |
|---|---|
| Einzelner Skill | `https://www.skills.sh/<owner>/<repo>/<skill-name>` |
| Themenseite | `https://www.skills.sh/topic/<thema>` |
| Agent-Seite | `https://www.skills.sh/agent/<agent-name>` |

Bekannte Themen: `react`, `nextjs`, `design`, `mobile`, `agent-workflows`,
`database`, `testing`, `marketing`.

**Die Suchseite ist nicht fetchbar.** `https://www.skills.sh/search?q=…` ist per
robots.txt gesperrt; ein `WebFetch` darauf schlägt mit `ROBOTS_DISALLOWED` fehl.
Versuche es nicht wiederholt und weiche nicht auf curl, Python-requests oder
Archiv-Spiegel aus.

**Der Weg, der funktioniert:**

1. `WebSearch` mit `allowed_domains: ["skills.sh"]` und 2–4 Suchbegriffen aus dem
   Projekt (Technologie, Domäne, Aufgabe). Mehrere Suchen parallel in einem Block.
2. Die vielversprechendste Themenseite per `WebFetch` öffnen
   (`https://www.skills.sh/topic/<thema>`).
3. Kandidaten-Skillseiten einzeln per `WebFetch` prüfen.

## Was eine Skillseite verrät

Jede Skillseite zeigt Zusammenfassung, Installationszahl, Repo-Link,
GitHub-Sterne, „First seen"-Datum, bestandene Security-Audits (Agent Trust Hub,
Socket, Snyk) und die vollständige `SKILL.md`.

## Auswahlkriterien

Nimm einen Skill nur auf, wenn du **alle vier** bejahen kannst:

1. **Deckung** — er löst ein Problem, das in diesem Projekt tatsächlich auftritt,
   nicht eines, das theoretisch auftreten könnte.
2. **Mehrwert** — er enthält Wissen, das du nicht ohnehin hast. Ein Skill, der
   dir erklärt, was du sowieso tun würdest, kostet nur Kontext.
3. **Vertrauen** — Security-Audits bestanden, plausible Installationszahl,
   erkennbarer Urheber. Bei einem frischen Skill ohne Audit und ohne Installationen
   liest du die `SKILL.md` vollständig, bevor du ihn nimmst.
4. **Aktualität** — passt zu den Versionen, die das Projekt verwendet.

**Obergrenze: fünf Skills.** Lieber drei, die tragen. Wenn zwei Skills dasselbe
abdecken, gewinnt der mit den besseren Audits und der klareren `SKILL.md`.

## Installation

```
npx skills add https://github.com/<owner>/<repo> --skill <skill-name>
```

Führe die Installation im Projektordner aus. Wenn `npx` in der Umgebung nicht
verfügbar ist oder kein Netz besteht: den Befehl trotzdem in `PROJECT-BRIEF.md`
unter *Setup* dokumentieren, damit der Nutzer ihn selbst ausführen kann, und im
Bericht einen Satz dazu sagen.

## Parallel dazu

- **`SearchSkills`** — die Skills, die der Nutzer bereits hat. Ein vorhandener,
  passender Skill schlägt immer einen neu zu installierenden.
- **`SearchMcpRegistry`** — Connectoren für externe Systeme (Datenquellen,
  Projekt-Tools, Messaging). Wenn das Projekt ein externes System berührt, suche
  *zuerst* hier, bevor du Browser-Automatisierung oder eigene API-Clients planst.
- **`SuggestConnectors`** — passende Connectoren dem Nutzer zum Verbinden anbieten.

## Bericht

Genau dieses Format, nichts drumherum:

```
Skills:
- <name> (<owner>/<repo>) — <was es beiträgt> — <warum ausgewählt>

MCPs:
- <name> — <Zugriff, den es eröffnet>

Verworfen: <name> (<Grund in drei Worten>), …
```

Die Zeile „Verworfen" ist wichtig: Sie zeigt dem Nutzer, dass gesucht wurde, und
sie hält die Entscheidung nachvollziehbar, falls er später widerspricht.
