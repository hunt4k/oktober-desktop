# <Project name> — Project Brief

> Generated with the Projekt-Formel. Language: English by design, so this brief
> can be handed to any agent, tool, or teammate without translation.

## 1. Idea

**What:** <one sentence>
**For whom:** <who uses it>
**Success:** <main measurable criterion — how we know it is done and good; up to two more if needed>
**Not included:** <1–2 things deliberately left out>
**Domains:** <1–4 fields that need domain knowledge, or none>

## 2. Skills, MCPs and knowledge base

| Skill / MCP | Source (checked commit SHA) | What it contributes |
|---|---|---|
| `ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt` (base skill) | `DietrichGebert/ponytail` (`ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10`, MIT) | Smallest complete change; senior-style review and audit; `shortcut:` debt ledger |
| `graphify` (base skill) | `Graphify-Labs/graphify`, PyPI `graphifyy==0.9.115` (Apache-2.0) | Knowledge graph of code and docs in `graphify-out/`; query instead of grep |
| `<name>` | `<owner>/<repo>` | <contribution> |

Setup:

```bash
npx skills add https://github.com/DietrichGebert/ponytail --skill ponytail --skill ponytail-review --skill ponytail-audit --skill ponytail-debt -a claude-code
npx skills add https://github.com/<owner>/<repo> --skill <skill-name>
```

Rejected: `<name>` (<reason>), …

### Knowledge base

Project-bound domain knowledge in `knowledge/` (entry format and confidence levels:
see `knowledge/INDEX.md`). It ships with the project and grows during the build.

| File | Covers | Core field |
|---|---|---|
| | | yes / no |

Open domain questions: `knowledge/open-questions.md`.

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
├── knowledge/            project-bound domain knowledge (ships in the ZIP)
├── .claude/
│   ├── settings.json     main model + effort, permissions
│   ├── agents/           ten standard subagents + researcher + 3–5 experts, all claude-opus-5-5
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

### Agent team (Claude Code build)
Main session and all subagents (ten standard agents, the researcher and the experts) run on `claude-opus-5-5`. The main session
runs at effort xhigh. Each subagent's effort follows the difficulty and
importance of its typical task in this project:

| Difficulty \ Importance | low | medium | high |
|---|---|---|---|
| easy | low | medium | high |
| medium | medium | high | xhigh |
| hard | high | xhigh | xhigh |

| # | Agent | Job | Difficulty | Importance | Effort | Why |
|---|---|---|---|---|---|---|
| 1 | `core-implementer` | core logic, one build step at a time | medium | medium | high | |
| 2 | `ui-implementer` | what the user sees or types | medium | low | medium | |
| 3 | `data-engineer` | data model, storage, imports, migrations | hard | high | xhigh | |
| 4 | `integration-engineer` | APIs, MCP, files, network, OS | hard | high | xhigh | |
| 5 | `test-writer` | tests from end state and Definition of done | medium | medium | high | |
| 6 | `test-runner` | runs checks, reports failures only | easy | medium | medium | a false PASS would go unnoticed |
| 7 | `debugger` | root cause of stubborn failures | hard | medium | xhigh | |
| 8 | `reviewer` | read-only review against Decisions | hard | high | xhigh | |
| 9 | `security-auditor` | read-only security audit | medium | high | xhigh | |
| 10 | `release-engineer` | delivery form, start scripts, end-user README | medium | medium | high | |

Swapped slots: <none | slot — replaced by — reason>

### Experts (domain, project-specific)
Added on top of the ten standard agents. They answer only from `knowledge/`, never
edit files, and are routed in CLAUDE.md. A domain mistake counts as high
importance, so their effort is never below high.

| Expert | Field | Covers | Does NOT cover | Difficulty | Importance | Effort | Why |
|---|---|---|---|---|---|---|---|
| `expert-<field>` | | | | | high | | |

Researcher (maintains `knowledge/`): effort <level>.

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

- A current Claude Code (`claude update`). During the build, `/tasks` shows which
  model each subagent runs on.
- <e.g. Node 20+, Python 3.12>
- Python 3.11+ and `uv` for the graphify CLI (the skill installs it on first
  use if missing).

Commands to run once, in the project folder:

```bash
uv tool install graphifyy==0.9.115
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
| 2b Knowledge base | |
| 3 Architecture | |
| 4 Details | |
| 5 Handover to Claude Code | |

Handed over as `<project-slug>.zip`. Everything below this line is written by
Claude Code — keep this brief up to date as decisions change.
