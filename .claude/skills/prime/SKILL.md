---
name: prime
description: Met l'agent à niveau sur l'état de l'équipe (règles, sujet, contrat, tâches, radio, derniers commits). À lancer au début de chaque session, avant tout code.
allowed-tools: Bash(gh *) Bash(git *) Read
---

# Mise à niveau

## État en direct

- Mon login GitHub : !`gh api user --jq .login || true`
- Ma branche : !`git branch --show-current || true`
- Récupération de main : !`git fetch origin --quiet || true`

Derniers commits de main :

```!
git log origin/main --oneline -15 || true
```

Issues ouvertes (numéro, labels, titre, qui l'a prise) :

```!
gh issue list --state open --limit 60 --json number,title,labels,assignees --jq '.[] | "#\(.number) [\([.labels[].name] | join(","))] \(.title) => \(if (.assignees | length) == 0 then "LIBRE" else ([.assignees[].login] | join(",")) end)"' || true
```

Radio, 10 derniers messages (heures UTC) :

```!
gh issue view 1 --json comments --jq '.comments[-10:][] | "\(.author.login) \(.createdAt[11:16]) : \(.body)"' || true
```

## À faire maintenant

1. Lis `SUJET.md` et `CONTRACT.md` en entier (`CLAUDE.md` est déjà chargé).
2. Retrouve ta ligne dans le tableau « Équipe et zones » de `CLAUDE.md` grâce à ton login. Si tu n'y es pas, dis-le à ton humain et arrête-toi là.
3. Réponds en 8 lignes au maximum :
   - ta zone ;
   - ta tâche en cours (issue assignée à ton login), ou « aucune » ;
   - les tâches libres de ta zone, `p0` d'abord ;
   - ce que la radio te demande ou change pour toi ;
   - ce qui a bougé sur main et te concerne.
4. Ne code pas. Propose la suite : reprendre la tâche en cours, ou `/claim`.
