#!/usr/bin/env bash
# Oktober launcher - right half: Codex as Manager.
cd "$(dirname "$0")/../../.." || exit 1
printf '\033]0;Codex - Manager\007'
codex "Oktober kickoff: you are the Manager half. Follow the Kickoff section in AGENTS.md now."
exec "${SHELL:-bash}"
