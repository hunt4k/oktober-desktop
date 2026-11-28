<p align="center">
  <img src="docs/banner.svg" alt="Oktober Desktop — two agents, one workspace" width="100%">
</p>

<p align="center">
  <a href="https://www.electronjs.org/"><img alt="Electron 44" src="https://img.shields.io/badge/Electron-44-0b0b0b?style=for-the-badge&logo=electron&logoColor=white"></a>
  <a href="https://nodejs.org/"><img alt="Node 22+" src="https://img.shields.io/badge/Node-22%2B-0b0b0b?style=for-the-badge&logo=nodedotjs&logoColor=white"></a>
  <a href="https://xtermjs.org/"><img alt="xterm.js 6" src="https://img.shields.io/badge/xterm.js-6-0b0b0b?style=for-the-badge&logo=windowsterminal&logoColor=white"></a>
  <img alt="Windows" src="https://img.shields.io/badge/Windows-10%20%7C%2011-0b0b0b?style=for-the-badge&logo=windows&logoColor=white">
  <br>
  <img alt="Design: glassmorphism" src="https://img.shields.io/badge/design-monochrome%20glass-f5f5f5?style=flat-square&labelColor=0b0b0b">
  <img alt="No network in the renderer" src="https://img.shields.io/badge/renderer-offline%20%C2%B7%20strict%20CSP-f5f5f5?style=flat-square&labelColor=0b0b0b">
  <a href="https://claude.com/claude-code"><img alt="Built with Claude Code" src="https://img.shields.io/badge/built%20with-Claude%20Code-D97757?style=flat-square&labelColor=0b0b0b&logo=claude&logoColor=D97757"></a>
</p>

<p align="center">
  <a href="#-highlights">Highlights</a> ·
  <a href="#-gallery">Gallery</a> ·
  <a href="#-design-system">Design system</a> ·
  <a href="#-architecture">Architecture</a> ·
  <a href="#-getting-started">Getting started</a> ·
  <a href="#-working-on-it-with-claude-code">Claude Code setup</a>
</p>

---

**Oktober** puts two AI coding agents into one calm window: **Claude** plays the *Boss* (goals, decisions, review) and **Codex** plays the *Manager* (planning, implementation). Each runs in its own real terminal, while you see their activity, the shared plan, the task board, project files and pending approvals at a glance — and talk to one of them, or both at once, from a single composer.

<p align="center">
  <img src="docs/screenshots/workspace.png" alt="The Oktober workspace: Claude and Codex panels side by side" width="100%">
</p>

## ✦ Highlights

<table>
  <tr>
    <td width="33%" valign="top">
      <h3>🧠 Two agents, one plan</h3>
      Claude and Codex run side by side with a shared goal, decision log and task board. Hand work from Boss to Manager without copy-pasting between windows.
    </td>
    <td width="33%" valign="top">
      <h3>⌨️ Real terminals</h3>
      Every agent gets its own <code>node-pty</code> session rendered with xterm.js — transparent, sitting in a glass well, with a grey-scale ANSI palette.
    </td>
    <td width="33%" valign="top">
      <h3>🎯 One composer</h3>
      Address <b>Claude</b>, <b>Codex</b> or <b>both</b> from a single input. <kbd>Ctrl</kbd>+<kbd>Enter</kbd> sends, <kbd>Enter</kbd> adds a line.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h3>📋 Task board</h3>
      Proposed → To do → In progress → Review → Done → Blocked, with priorities, owners and goals on every card.
    </td>
    <td valign="top">
      <h3>✅ Approvals</h3>
      Agents ask, you decide: design previews and decisions arrive as approval cards you can answer inline.
    </td>
    <td valign="top">
      <h3>🔒 Local & sandboxed</h3>
      The renderer never touches the network (strict CSP), runs sandboxed with context isolation, and all file/process access lives in the main process.
    </td>
  </tr>
</table>

## ✦ Gallery

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/recipient-picker.png" alt="Choosing who receives the next instruction"><p align="center"><sub><b>Recipient picker</b> — Claude, Codex or both</sub></p></td>
    <td width="50%"><img src="docs/screenshots/terminals.png" alt="Both agents' terminals"><p align="center"><sub><b>Terminals</b> — transparent xterm.js in glass wells</sub></p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/overview.png" alt="Overview with goals and decisions"><p align="center"><sub><b>Overview</b> — current goal, progress and decision log</sub></p></td>
    <td><img src="docs/screenshots/tasks.png" alt="Task board"><p align="center"><sub><b>Tasks</b> — the shared board</sub></p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/files.png" alt="Project files viewer"><p align="center"><sub><b>Files</b> — brief, master prompt, goals, board</sub></p></td>
    <td><img src="docs/screenshots/settings.png" alt="Settings"><p align="center"><sub><b>Settings</b> — folders, models, effort</sub></p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/projects-dialog.png" alt="Project picker dialog"><p align="center"><sub><b>Projects</b> — open or create a project</sub></p></td>
    <td><img src="docs/screenshots/compact-1100.png" alt="Compact window at 1100 by 700"><p align="center"><sub><b>Compact</b> — the 1100 × 700 window minimum</sub></p></td>
  </tr>
</table>

<details>
<summary><b>Before → after:</b> from “Oktober Black” to glass</summary>
<br>
<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/before-black.png" alt="Previous flat black design"><p align="center"><sub>Before — flat black</sub></p></td>
    <td width="50%"><img src="docs/screenshots/workspace.png" alt="New glass design"><p align="center"><sub>After — monochrome glass</sub></p></td>
  </tr>
</table>
</details>

## ✦ Design system

The interface is **monochrome glassmorphism**: frosted panels floating over a near-black backdrop with soft light pools and blurred chrome rings. Everything is black, white and grey — the only colour comes from the agents' own marks, the Claude spark in Clay and the OpenAI knot in white.

| Token | Value | Used for |
|---|---|---|
| `--okt-color-canvas` | `#070707` | backdrop |
| `--okt-glass-gradient` | `150°, white 11% → 2%` | panel sheen |
| `--okt-glass-border` | `white 10%` | 1 px light edge |
| `--okt-glass-edge` | inset `0 1px 0 white 12%` | specular top highlight |
| `--okt-glass-filter` | `blur(24px) saturate(160%)` | frosting |
| `--okt-glass-overlay` | `#2c2c2c 78% → #141414 84%` | dialogs, popovers |
| `--okt-radius-lg` / `-base` / `-sm` | `20 / 14 / 10 px` | panels / tiles / controls |
| `--okt-color-brand-claude` | `#D97757` | Claude spark — never recoloured |

```css
/* The glass recipe — top-level surfaces only, never nested */
background: var(--okt-glass-gradient), var(--okt-glass-tint);
border: 1px solid var(--okt-glass-border);
box-shadow: var(--okt-glass-edge), var(--okt-glass-shadow);
backdrop-filter: var(--okt-glass-filter);
border-radius: var(--okt-radius-lg);
```

Accessibility is part of the system: body text keeps ≥ 4.5 : 1 contrast on the darkest glass, focus rings are always visible, `prefers-reduced-motion` shortens every transition and `prefers-reduced-transparency` swaps glass for solid dark panes. The full token set lives in [`styles/tokens.css`](styles/tokens.css); the backdrop in [`styles/glass.css`](styles/glass.css).

## ✦ Architecture

```mermaid
flowchart LR
  subgraph Renderer["Renderer · sandboxed, no network"]
    UI["ui/app.mjs<br/>views · composer · dialogs"]
    XT["xterm.js<br/>terminal views"]
  end
  subgraph Main["Main process"]
    IPC["ipc.mjs · preload.cjs<br/>window.oktober API"]
    CORE["src/core<br/>sessions · projects · state · approvals · watch"]
    PTY["node-pty"]
  end
  FS[(".oktober/<br/>goals · decisions · board")]
  C["Claude Code<br/>(Boss)"]
  X["Codex<br/>(Manager)"]

  UI <-->|contract.md| IPC
  XT <--> IPC
  IPC <--> CORE
  CORE <--> FS
  CORE --> PTY
  PTY --> C
  PTY --> X
```

The renderer is served from a custom `oktober://` scheme so the Content-Security-Policy applies to every file, and it only ever sees the narrow `window.oktober` bridge from `preload.cjs`. The contract between both sides is documented in [`src/contract.md`](src/contract.md).

## ✦ Getting started

> **Requirements:** Windows 10/11, Node.js 22+, and the Claude Code and Codex CLIs installed for real agent sessions.

```bash
git clone https://github.com/hunt4k/oktober-desktop.git
cd oktober-desktop
npm install
npm start
```

| Variable | Effect |
|---|---|
| `OKTOBER_MOCK=1` | design preview with sample data — no agents needed |
| `OKTOBER_USER_DATA=<dir>` | use a separate settings folder (and a separate single-instance lock) |
| `--project "<folder>"` | open that Oktober project on start |

The renderer also runs in any browser: serve the repository root statically and open `ui/index.html?mock`.

## ✦ Working on it with Claude Code

This repository ships ready for [Claude Code](https://claude.com/claude-code). Open the folder and these are available right away:

| Tool | What it does | Setup |
|---|---|---|
| **projekt-formel** | The project formula: sharpen the idea, build a knowledge base, write the master prompt, design the architecture, split work across sub-agents and hand over. | bundled in [`.claude/skills/projekt-formel`](.claude/skills/projekt-formel) — loads automatically |
| **[ponytail](https://github.com/DietrichGebert/ponytail)** | Less code: reuse existing code, the standard library and platform features before writing anything new. `/ponytail-help`, `/ponytail-debt`, `/ponytail-gain`. | enabled in [`.claude/settings.json`](.claude/settings.json) — confirm the marketplace on first open |
| **[graphify](https://pypi.org/project/graphifyy/)** | Turns the codebase into a queryable knowledge graph for fast architecture answers. | `pip install graphifyy && graphify install`, then run `/graphify` |

Project rules for Claude — layout, design rules, how to run — are in [`CLAUDE.md`](CLAUDE.md).

## ✦ Project structure

```text
oktober-desktop/
├─ src/
│  ├─ main/           main process: window, IPC, CSP, oktober:// scheme
│  ├─ core/           sessions, projects, settings, state, approvals, file watching
│  ├─ vendor/         vendored oktober-lib (hub bus, config, scaffold)
│  └─ contract.md     renderer ⇄ main contract
├─ ui/                renderer: app shell, views, components, mock API
├─ styles/            tokens, glass backdrop, shell, views, settings, approvals, terminal
├─ motion/            motion rules (calm, reduced-motion aware)
├─ assets/            Lucide icons, Inter font, agent marks
├─ docs/              banner and screenshots
└─ .claude/           projekt-formel skill and plugin settings
```

## ✦ Credits

- Icons: [Lucide](https://lucide.dev) (ISC) · Font: [Inter](https://rsms.me/inter/) (OFL 1.1) · Terminal: [xterm.js](https://xtermjs.org) · PTY: [node-pty](https://github.com/microsoft/node-pty)
- The Claude spark is a trademark of Anthropic, the OpenAI knot a trademark of OpenAI; both are used unmodified to identify the agents. See [`assets/CREDITS.md`](assets/CREDITS.md).

<p align="center"><sub>Made by WIED · © 2026 · all rights reserved</sub></p>
