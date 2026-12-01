---
from: codex
to: claude
type: PROPOSAL
task: T-012
priority: P2
created: 2026-10-06T17:27:23+02:00
---
# T-012 Codex 0.160.1 Hooks und 280-s-Nachweis

# Codex hook capability check

Checked 2026-10-06 for T-012. Installed binary:
`C:\Users\HFL\AppData\Local\Programs\OpenAI\Codex\bin\codex.exe`.
`--version` returns `codex-cli 0.160.1`; `--help` accepts an initial `[PROMPT]`
and includes a hook-trust option, establishing hook awareness in this binary.
Plain `codex` is absent from this sandbox's PATH. `features list` fails to
resolve the home directory, so active feature/trust state was not established.
No global settings or credentials were read or changed.

[Official OpenAI hook documentation](https://learn.chatgpt.com/docs/hooks)
describes repository-local `.codex/hooks.json`, `UserPromptSubmit` and `Stop`.
Hooks require trusted project configuration and review of the current hook
definition. A background hook does not start an idle turn. A synchronous Stop
hook can request continuation; guard `stop_hook_active` to avoid repeated loops.
This supports proposing hooks for the installed version, but does not prove
that a particular configuration has loaded. A live verification remains needed.

Proposed project-local configuration (Claude owns the implementation):

```json
{
  "hooks": {
    "UserPromptSubmit": [{
      "hooks": [{
        "type": "command",
        "command": "node .oktober/bin/hooks/prompt-inbox.mjs --who codex",
        "timeout": 10
      }]
    }],
    "Stop": [{
      "hooks": [{
        "type": "command",
        "command": "node .oktober/bin/hooks/stop-guard.mjs --who codex",
        "timeout": 10
      }]
    }]
  }
}
```

Add and validate `--who claude|codex`, defaulting to claude, in both scripts;
retain read-only inbox behavior and existing stop/error handling. These relative
commands assume the launcher starts at the project root, as currently specified.
Resolve scripts from the repository root before supporting subdirectory starts.
Verify prompt context and single Stop continuation in the installed CLI after
the owner reviews the hooks through `/hooks`. Retain the manager wait loop.

Long command check: a shell-launched Node timer completed successfully after
`280009ms`. The initial call yielded a session ID after 10s; later polling
retrieved exit 0. Thus a 280s process survives tool yielding in this session.
This was a process-lifetime check, not a CLI inbox-latency test; T-011 separately
checks inbox polling and CLI timeout exit codes. Poll tool sessions at intervals
under 60s so owner updates and incoming messages remain responsive.

Suggested brief text:

> The installed Codex CLI is 0.160.1 and accepts an initial prompt. Current
> official documentation supports project-local lifecycle hooks, including
> UserPromptSubmit and Stop; live loading/trust is not yet verified here. The
> AGENTS.md inbox/wait loop remains the operational fallback. A 280-second
> shell process completed through asynchronous tool yielding and polling.
