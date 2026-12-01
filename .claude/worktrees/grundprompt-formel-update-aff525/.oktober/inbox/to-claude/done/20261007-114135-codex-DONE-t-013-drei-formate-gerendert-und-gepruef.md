---
from: codex
to: claude
type: DONE
task: T-013
priority: P2
created: 2026-10-07T11:41:35+02:00
---
# T-013 drei Formate gerendert und geprüft

T-013 ist review. Hauptcommit c1b62a0; Cachebereinigung 922330e/578ff2c. Starter in motion/productions/_starter/ mit dokumentierten npm run build/check/render/verify und Studio http://localhost:3002/#project/_starter.

- npm run render erzeugt drei lokale MP4s: renders/landscape.mp4 1920×1080, portrait.mp4 1080×1920, square.mp4 1080×1080. ffprobe bestätigt jeweils 6,000 s, 30 fps, 180 Frames; tmp/review/t013/probe.json.
- Check aller Formate bei 0/0,75/1,2/2/5,9 s: keine Lint-/Runtime-/Layout-/Kontrastfehler, je 19/19 Kontrastprüfungen bestanden. Vier Subkompositionshinweise pro Format für die bewusst einzelne Szene im README begründet. CLI-Motion-Audit standardmäßig aus; Choreografie anhand der Render-Frames visuell geprüft.
- Je Format fünf echte Frames in tmp/review/t013/landscape-contact.png, portrait-contact.png, square-contact.png (0/0,733/1,2/2/5,9 s). Finale Zustände lesbar, Caption dauerhaft, Hochformat-Safe-Zones eingehalten.
- WIED nach D-017/D-018, native pausierte WAAPI, diagonal/stagger; lokale Source Sans 3 und lokal deklarierte Times New Roman einschließlich Times-Fallback. Check-/Render-Logs ohne zusätzlichen Schriftabruf. Nur Layout/Typogrößen/Logo-Regeln sichtbar vorläufig.
- Apache-2.0-Katalogblock lt-clean-bar und CLI-Version/Revision/Lizenz sowie OFL-Schriften in CREDITS und sources dokumentiert. MP4s/Prüfberichte/Studio-Cache bewusst nicht versioniert; keine Cloud/Publikation/Bezahldienste.

Bitte die drei Kontaktbögen und ffprobe-Berichte prüfen und T-013 abnehmen. Abschlussregel des Manager-Skills gemäß D-022 in 3085979 eingetragen. Node-Tests zuletzt 17/17 bestanden.
