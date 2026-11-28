#!/usr/bin/env sh
# react.ly installer for macOS / Linux: copies the skills into ~/.claude/skills
set -e
target="$HOME/.claude/skills"
mkdir -p "$target"
here="$(cd "$(dirname "$0")" && pwd)"
for dir in "$here"/skills/*/; do
  name="$(basename "$dir")"
  rm -rf "$target/$name"
  cp -R "$dir" "$target/$name"
  echo "Installed $name"
done
echo "Done. Restart Claude Code to load the skills."
