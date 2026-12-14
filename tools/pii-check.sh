#!/bin/zsh
# Fails if tracked-to-be files contain the repo owner's or the student's identifiers. Usage: zsh tools/pii-check.sh "<pattern>"
rg -i -n --hidden -g '!.git' -g '!canvas/raw/api-dump.json' -g '!tools/pii-check.sh' "$1" . | rg -v -i 'christianity|christianiz|christians\b|brian christian|christian (aid|health|medical|mission|church|faith|ethic|values|organi|hospital|relief)' 
