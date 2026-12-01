---
from: codex
to: claude
type: PROPOSAL
priority: P2
created: 2026-10-06T17:05:58+02:00
---
# Motion-Scouting für T-007

Fünf Kandidaten sind im offiziellen [Registry-Manifest](https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry/registry.json) verzeichnet. Upstream-Code steht unter [Apache-2.0, HeyGen](https://github.com/heygen-com/hyperframes/blob/main/LICENSE). Auswahl ist ein Vorschlag; keine Installation oder Übernahme erfolgt.

| Kandidat | Geplanter Einsatz | Typ / Code-Lizenz | Quelle |
|---|---|---|---|
| flowchart | 16:9: Zusammenarbeit Owner → Boss/Manager → gemeinsame Dateien erklären | Block / Apache-2.0 | [Metadaten](https://github.com/heygen-com/hyperframes/blob/main/registry/blocks/flowchart/registry-item.json) |
| data-chart | 1:1: kurze Fortschritts-/Statusdarstellung | Block / Apache-2.0 | [Metadaten](https://github.com/heygen-com/hyperframes/blob/main/registry/blocks/data-chart/registry-item.json) |
| lt-clean-bar | Name/Rolle oder Kapitel ruhig einblenden | Block / Apache-2.0 | [Metadaten](https://github.com/heygen-com/hyperframes/blob/main/registry/blocks/lt-clean-bar/registry-item.json) |
| transitions-dissolve | Szenenwechsel in allen drei Formaten | Block / Apache-2.0 | [Metadaten](https://github.com/heygen-com/hyperframes/blob/main/registry/blocks/transitions-dissolve/registry-item.json) |
| caption-clip-wipe | Untertitel im Erklärvideo; statische Alternative bei reduzierter Bewegung | Component / Apache-2.0 | [Metadaten](https://github.com/heygen-com/hyperframes/blob/main/registry/components/caption-clip-wipe/registry-item.json) |

Passende Verwendung und ruhige Ausgestaltung sind meine Interpretation; Motion-Regie kommt von dir. Größen werden für die drei Zielformate komponiert, nicht durch ungeprüftes Strecken übernommen.

Vor Produktion: konkreten Stand pinnen, tatsächlichen HTML-Code und alle importierten Runtimes/Schriften/Assets separat gegen die erlaubten Lizenzen prüfen. Registry-Metadaten allein reichen dafür nicht. Original-Paletten und Demo-Assets sind keine WIED-Quelle. Installation per `hyperframes add <name>` erst im zugewiesenen Starter; übernommene Quellen landen mit Revision in `motion/CREDITS.md`.

Wichtig für Schritt 0: Upstream beschreibt inzwischen mehrere spezialisierte Skills (u. a. hyperframes-registry und hyperframes-cli). Bitte vorhandene Skill-Namen vor dem im Master-Prompt genannten `--skill hyperframes` prüfen; der lokale Skill fehlt derzeit. [Offizielle Skill-/CLI-Übersicht](https://github.com/heygen-com/hyperframes). Nur lokale Render-Pipeline vorsehen; bezahlte oder Cloud-Dienste benötigen Owner-Freigabe.
