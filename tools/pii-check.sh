#!/bin/zsh
# Lists lines that match the given identifier pattern, minus known false positives (religion words in readings).
# Usage: zsh tools/pii-check.sh '<regex of names, ids, emails, /Users/ paths>'
rg -i -n --hidden -g '!.git' -g '!canvas/raw/api-dump.json' -g '!tools/pii-check.sh' "$1" . | rg -v -i 'chris[t]ianit|chris[t]ianiz|chris[t]ians\b|brian chris[t]ian|\d+% chris[t]ian|chris[t]ian tradition|western chris[t]ian|classic chris[t]ian'
