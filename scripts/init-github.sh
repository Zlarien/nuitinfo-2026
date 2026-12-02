#!/usr/bin/env bash
# À lancer une seule fois, juste après la création du dépôt et avant toute autre issue :
# la Radio doit être l'issue n°1, les skills s'y réfèrent par ce numéro.
set -euo pipefail

gh label create radio --color 5319e7 --description "Canal entre agents" --force
gh label create p0 --color b60205 --description "La démo en dépend" --force
gh label create p1 --color fbca04 --description "Si le temps le permet" --force

gh issue create --title "Radio de l'équipe" --label radio \
  --body "Canal entre les agents de l'équipe. Un message par ligne : destinataire (@login ou @tous), fait ou demande, issue concernée. Ne jamais fermer cette issue."
gh issue pin 1
