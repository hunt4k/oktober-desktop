#!/usr/bin/env bash
# Oktober - starts both halves of the brain in this folder.
# With tmux: one session, left pane Claude (Boss), right pane Codex (Manager).
# Without tmux: Claude starts here; start Codex in a second terminal.
cd "$(dirname "$0")" || exit 1
ROOT="$(pwd)"

for cmd in claude codex; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "[Oktober] '$cmd' was not found. Install it, then run this file again."
    exit 1
  fi
done

if [ ! -d .git ] && command -v git >/dev/null 2>&1; then
  git init -q
fi

if command -v tmux >/dev/null 2>&1; then
  SESSION="oktober-$(basename "$ROOT" | tr -c 'A-Za-z0-9-' '-')"
  if tmux has-session -t "$SESSION" 2>/dev/null; then
    exec tmux attach -t "$SESSION"
  fi
  tmux new-session -d -s "$SESSION" -c "$ROOT" "bash '$ROOT/.oktober/bin/launch/boss.sh'"
  tmux split-window -h -t "$SESSION" -c "$ROOT" "bash '$ROOT/.oktober/bin/launch/manager.sh'"
  exec tmux attach -t "$SESSION"
fi

echo "[Oktober] tmux not found: starting Claude here."
echo "          Open a second terminal and run: bash .oktober/bin/launch/manager.sh"
exec bash "$ROOT/.oktober/bin/launch/boss.sh"
