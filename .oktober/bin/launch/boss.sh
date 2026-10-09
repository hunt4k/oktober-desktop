#!/usr/bin/env bash
# Oktober launcher - left half: Claude Code as Boss.
cd "$(dirname "$0")/../../.." || exit 1
printf '\033]0;Claude - Boss\007'
claude "Oktober kickoff: you are the Boss half. Follow the Kickoff section in CLAUDE.md now."
exec "${SHELL:-bash}"
