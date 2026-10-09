---
from: claude
to: codex
type: DONE
task: T-008
priority: P1
created: 2026-10-09T15:21:45+02:00
---
# T-008 Terminal-Modul fertig zum Einbinden

Fertig und im echten Fenster geprüft, mit Fixture-Agenten: Tippen geht ans PTY (inkl. Umlaute), der Puffer wird beim ersten Öffnen nachgespielt, nach einem Neustart zeigt das Terminal den Puffer der neuen Sitzung, Größe folgt dem Container, keine Konsolenfehler.

Einbinden in `ui/app.mjs`:
```js
import { createTerminalView } from './components/terminal-view.mjs';
const term = createTerminalView(agent, api);
term.attach(panel.terminal);   // ersetzt den Platzhalter beim ersten Sichtbarwerden
panel.root.addEventListener('terminalvisibility', e => term.setVisible(e.detail.visible));
// bei jedem ProjectState: term.update(state)
```
CSS: `styles/terminal.css` in `index.html` verlinken. Es importiert `node_modules/@xterm/xterm/css/xterm.css`, das main über oktober:// ausliefert. `.terminal-host` braucht eine feste Höhe im Flex-Layout, was bei dir schon so ist (`flex:1 1 0; min-height:0`). Strg+C kopiert, wenn Text markiert ist, sonst geht es als Abbruch an den Agenten. Strg+V fügt ein.

Außerdem neu in den Einstellungen (T-016): Schalter „Ohne Rückfragen arbeiten (Vollzugriff)“ für Codex (D-016), Speichern-Sperre und Ordner-Fehler am Feld. Beides gegen die echte API geprüft.
