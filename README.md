# Oktober Desktop

Claude (Boss) und Codex (Manager) nebeneinander in einem Fenster — jeweils mit eigenem Terminal, gemeinsamem Plan, Aufgaben, Dateien und Freigaben. Electron-App mit monochromem Glassmorphism-Design.

## Starten

```bash
npm install
npx electron .
```

Designvorschau mit Beispieldaten: `OKTOBER_MOCK=1 npx electron .`

## Claude Code Setup

Dieses Projekt ist für die Arbeit mit Claude Code vorbereitet:

| Werkzeug | Zweck | Einrichtung |
|---|---|---|
| **projekt-formel** | Projekt-Formel: Idee → Phasen → Wissensbasis → Master-Prompt → Architektur → Subagenten → Übergabe | liegt im Repo unter `.claude/skills/projekt-formel/`, wird automatisch geladen |
| **[ponytail](https://github.com/DietrichGebert/ponytail)** | weniger Code: vorhandenen Code, Stdlib und Plattform-Features zuerst nutzen | in `.claude/settings.json` aktiviert; beim ersten Öffnen den Marketplace bestätigen |
| **graphify** | Wissensgraph der Codebasis für schnelle Architekturfragen | `pip install graphifyy && graphify install`, danach `/graphify` im Projekt |

Projektregeln für Claude stehen in [`CLAUDE.md`](CLAUDE.md).

## Struktur

- `src/main` – Main-Prozess, `src/core` – Sitzungen, Projekte, Einstellungen
- `ui` – Renderer (ES-Module), `styles` – Design-Tokens und Glass-Styles
- `assets` – Icons (Lucide), Inter-Font, Agenten-Marken (Anthropic / OpenAI, Rechte bei den Herstellern)
