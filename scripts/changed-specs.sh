#!/usr/bin/env bash
# Prints the video specs that are new or modified, one per line.
#   scripts/changed-specs.sh            -> uncommitted changes (used after Claude writes specs)
#   scripts/changed-specs.sh <base-ref> -> changes since base-ref (used on pull requests)
set -euo pipefail
if [ $# -ge 1 ]; then
  git diff --name-only --diff-filter=AM "$1"...HEAD -- 'content/videos/*.json'
else
  git status --porcelain --untracked-files=all -- content/videos | awk '{print $NF}' | grep '\.json$' || true
fi
