---
name: radio
description: Poste un message à toute l'équipe sur l'issue Radio, ou relit les derniers messages. Pour signaler un blocage, demander un changement dans une autre zone ou un fichier partagé, annoncer un changement de contrat.
argument-hint: "[message, ou rien pour seulement lire]"
allowed-tools: Bash(gh *)
---

# Radio de l'équipe

Mon login : !`gh api user --jq .login || true`

15 derniers messages (heures UTC) :

```!
gh issue view 1 --json comments --jq '.comments[-15:][] | "\(.author.login) \(.createdAt[11:16]) : \(.body)"' || true
```

## Quoi faire

Message à poster : `$ARGUMENTS`

- Si le message est vide : résume en 5 lignes au maximum ce qui te concerne (messages qui citent ton login, ta zone ou `@tous`, et changements de contrat). Rien d'autre.
- Sinon, poste-le : `gh issue comment 1 --body "..."`. Une seule ligne, dans cet ordre : le destinataire (`@login` ou `@tous`), le fait ou la demande, l'issue concernée (`#N`). Exemple : `@Zlarien besoin d'un type Score { joueur: string; points: number } dans le contrat, pour #12`.
- Après avoir posté une demande, ne reste pas bloqué : avance sur ce qui n'en dépend pas.
