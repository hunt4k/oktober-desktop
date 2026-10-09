# <Project name> — Project Brief

> Generated with the Projekt-Formel. Language: English by design, so this brief
> can be handed to any agent, tool, or teammate without translation.

## 1. Idea

**What:** <one sentence>
**For whom:** <who uses it>
**Success:** <the one measurable criterion — how we know it is done and good>
**Not included:** <1–2 things deliberately left out>

## 2. Skills and MCPs

| Skill / MCP | Source | What it contributes |
|---|---|---|
| `<name>` | `<owner>/<repo>` | <contribution> |

Setup:

```bash
npx skills add https://github.com/<owner>/<repo> --skill <skill-name>
```

Rejected: `<name>` (<reason>), …

## 3. Architecture

### Overview
<Two or three sentences: what runs where, what talks to what.>

### Components
| Component | Responsibility | Technology |
|---|---|---|
| | | |

### Data flow
1. <from user action …>
2. <… to result>

### Project layout
```
<project-slug>/
├── CLAUDE.md             project memory, auto-loaded by Claude Code
├── PROJECT-BRIEF.md      this file
├── MASTER-PROMPT.md      the build prompt
├── start.bat / start.sh  launches Claude Code here
├── .claude/
│   ├── settings.json
│   └── skills/           project-scoped skills
└── ...
```

### Decisions
| Decision | Alternative considered | Why the alternative lost |
|---|---|---|
| | | |

### Assumptions
| # | Assumption | Cost if wrong |
|---|---|---|
| 1 | | low / medium / high |

### Risks
- <risk> → <mitigation>

## 4. Details (Phase 4)

### Confirmed with the user
- <question> → <answer>

### Decided without asking
- <decision> — <default reasoning>

Delivery: <.exe / .bat / web / docker / …>
Target platform: <…>
Design reference: <…>
Naming: <…>

## 5. Setup

Prerequisites the user has to have or install:

- <e.g. Node 20+, Python 3.12>

Commands to run once, in the project folder:

```bash
npx skills add https://github.com/<owner>/<repo> --skill <skill-name>
<other setup commands>
```

Environment variables to set (never store secrets in this repo):

- `<VAR>` — <what it is for>

## 6. Definition of done

- [ ] <verifiable check>
- [ ] <verifiable check>

## 7. Status

| Phase | State |
|---|---|
| 0 Idea | |
| 1 Skills / MCP | |
| 2 Master Prompt | |
| 3 Architecture | |
| 4 Details | |
| 5 Handover to Claude Code | |

Handed over as `<project-slug>.zip`. Everything below this line is written by
Claude Code — keep this brief up to date as decisions change.
