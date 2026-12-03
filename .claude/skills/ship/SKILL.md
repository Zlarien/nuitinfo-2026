---
name: ship
description: Livre la tâche en cours. Build, PR liée à l'issue, fusion dans main, message radio. À lancer dès qu'un morceau marche, au moins une fois par heure.
allowed-tools: Bash(gh *) Bash(git *) Bash(npm run *) Read
---

# Livrer

Ma branche : !`git branch --show-current || true`

Fichiers modifiés :

```!
git status --short || true
```

## Étapes

1. Si la branche est `main`, arrête-toi : il faut d'abord `/claim`. Le numéro d'issue N est le préfixe du nom de la branche.
2. Vérifie que chaque fichier modifié est dans ta zone (tableau de `CLAUDE.md`). Un fichier hors zone ne part pas : annule ce changement et demande-le par `/radio`.
3. Preuve : `npm run lint` et `npm run build` doivent passer (et, si tu as touché `backend/`, `cd backend && .venv/Scripts/python manage.py test surf`), et tu dois avoir vu la page tourner (outil de navigateur si tu en as un, sinon ton humain la regarde). Si l'un échoue, corrige, ne livre pas.
   Relecture : lance un sous-agent neuf sur `git diff origin/main` avec cette consigne : « cherche les bugs, les fichiers hors zone, les écarts à CONTRACT.md, le texte de remplissage et les fautes de français ; réponds par une liste courte ». Corrige ce qui est grave, laisse le reste.
4. Commit : `git add -A`, puis `git commit -m "résumé court (#N)"`.
5. Mets-toi à jour : `git fetch origin`, puis `git rebase origin/main`. Conflit dans ta zone : résous-le et relance le build. Conflit dans un fichier partagé : `git rebase --abort`, message `/radio` à l'intégrateur, et arrête-toi.
6. Pousse : `git push -u origin HEAD`.
7. PR et fusion : `gh pr create --fill --body "Closes #N"` si la tâche est finie, `--body "Refs #N"` si c'est une livraison partielle. Puis `gh pr merge --squash --delete-branch`.
   Si la fusion est refusée parce que main a bougé entre-temps : refais l'étape 5, puis `git push --force-with-lease` sur ta branche (jamais sur main) et relance la fusion.
8. Reviens sur main : `git switch main`, `git pull --rebase origin main`. Pour une livraison partielle, recrée une branche `N-suite` et continue.
9. Annonce sur la radio, en une ligne : `gh issue comment 1 --body "LIVRÉ #N : ce qui marche, où le voir, ce que ça change pour les autres zones"`.
10. Résume à ton humain en 2 lignes, puis propose `/claim`.
