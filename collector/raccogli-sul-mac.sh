#!/bin/zsh
# Raccoglie le offerte sul Mac e carica offers.json su GitHub.
# Gira ogni mattina tramite launchd (vedi collector/com.sottosoglia.raccolta.plist).
# Serve perché il sito del Pim blocca le richieste dai server di GitHub, non da casa.
#
# Uso a mano: collector/raccogli-sul-mac.sh
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"

REPO="${0:A:h:h}"
cd "$REPO"
echo "=== $(date '+%Y-%m-%d %H:%M') raccolta offerte"

# prima aggiorna: così non si scontra con modifiche fatte da GitHub
git pull --rebase --autostash --quiet

(cd collector && { test -d node_modules || npm ci --silent; } && node collect.mjs)

if git diff --quiet -- offers.json; then
  echo "offers.json invariato: niente da caricare"
  exit 0
fi
# solo offers.json: eventuali altre modifiche in corso restano fuori dal commit
git commit --quiet -m "Offerte del $(date +%F)" -- offers.json
git push --quiet
echo "offers.json caricato su GitHub"
