---
name: claim
description: Prend une tâche libre de ta zone (issue GitHub), s'y assigne et crée la branche. À lancer avant tout nouveau travail.
argument-hint: "[numéro d'issue, facultatif]"
allowed-tools: Bash(gh *) Bash(git *) Read
---

# Prendre une tâche

Mon login : !`gh api user --jq .login || true`

Mes tâches déjà en cours :

```!
gh issue list --state open --assignee @me --json number,title --jq '.[] | "#\(.number) \(.title)"' || true
```

Issues libres :

```!
gh issue list --state open --search "no:assignee -label:radio" --limit 40 --json number,title,labels --jq '.[] | "#\(.number) [\([.labels[].name] | join(","))] \(.title)"' || true
```

## Étapes

1. Si tu as déjà une tâche en cours, arrête-toi : finis-la avec `/ship`, ou relâche-la (`gh issue edit N --remove-assignee @me`, puis un message `/radio`). Une seule tâche à la fois.
2. Choisis l'issue : `$ARGUMENTS` si un numéro est donné, sinon la première issue libre qui porte le label de ta zone (`zone:<nom>`, voir `CLAUDE.md`), les `p0` avant les `p1`. Jamais une issue d'une autre zone.
3. Assigne-toi : `gh issue edit N --add-assignee @me`
4. Vérifie que tu es seul : `gh issue view N --json assignees --jq '[.assignees[].login] | sort | join(",")'`. S'il y a plusieurs logins et que le tien n'est pas le premier de la liste, un autre agent l'a prise en même temps : retire-toi (`gh issue edit N --remove-assignee @me`) et reprends à l'étape 2 avec une autre issue.
5. Crée la branche à partir d'un main à jour : `git switch main`, `git pull --rebase origin main`, `git switch -c N-mot-cle`.
6. Lis l'issue en entier avec ses commentaires (`gh issue view N --comments`) et les parties de `CONTRACT.md` qu'elle cite.
7. Plan avant code : écris en 3 à 5 lignes ce que tu vas faire, les fichiers que tu vas toucher, comment tu prouveras que ça marche. Poste-le sur l'issue (`gh issue comment N --body "PLAN : ..."`) pour que les autres agents le voient, montre-le à ton humain, et attends son « go ». Si quelque chose dans l'issue est ambigu, pose toutes tes questions maintenant, en une fois. Puis code.
