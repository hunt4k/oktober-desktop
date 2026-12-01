#!/usr/bin/env bash
# Oktober launcher - right half: Codex as Manager.
cd "$(dirname "$0")/../../.." || exit 1
printf '\033]0;Codex - Manager\007'
# Manager model pinned to GPT-6.2-Astra, effort high (needs Codex CLI 0.172+).
codex -m gpt-6.2-astra -c model_reasoning_effort=high "Oktober kickoff: you are the Manager half. Follow the Kickoff section in AGENTS.md now."
exec "${SHELL:-bash}"
