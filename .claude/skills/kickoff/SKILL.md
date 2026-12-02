---
name: kickoff
description: Démarrage de la nuit, réservé à l'intégrateur. Transforme le sujet national et les défis choisis en SUJET.md, CONTRACT.md et issues GitHub réparties par zone.
argument-hint: "[texte ou chemin du sujet, puis les défis choisis]"
disable-model-invocation: true
allowed-tools: Bash(gh *) Bash(git *) Read Write Edit
---

# Kickoff

Entrée : `$ARGUMENTS`

Équipe actuelle : voir le tableau de `CLAUDE.md`.

## Étapes

1. Lis le sujet en entier, puis les consignes de chaque défi choisi. S'il manque le sujet, les défis, ou la liste des pilotes avec leur login GitHub, demande-les tout de suite, en une seule fois.
2. Avant d'écrire quoi que ce soit, pose à l'humain toutes les questions non évidentes, en une fois (public visé, ton, ce que l'équipe sait faire, ce qu'elle refuse de faire). Puis propose :
   - 3 concepts, une phrase chacun (« X aide Y à faire Z »), celui que tu recommandes et pourquoi. Pas de site vitrine : les gagnants des années passées (Ratigreen 2023, Ratiblue 2024, Ratisexe 2022) transforment le sujet en une mécanique de jeu simple qui sert de métaphore (un quiz qui fait monter la température de la Terre, un corps dont on soigne les organes), avec une mascotte et de l'humour ;
   - pour le concept recommandé, le parcours du juré : ce qu'il voit et fait pendant ses 2 premières minutes, seul devant le site, sans personne pour lui expliquer. C'est ce parcours qui décide, on conçoit le site à partir de lui ;
   - le moment fort unique du site, celui qu'on polit avant tout le reste ;
   - les 3 fonctionnalités indispensables, et la liste de ce qui est optionnel ;
   - comment chaque défi s'intègre au même site, et lequel abandonner s'il ne s'intègre pas.
   Attends son choix. C'est le seul arrêt, prends le temps qu'il faut : une heure de cadrage vaut mieux que trois heures de code à refaire.
3. Nettoie l'essai de la veille : supprime les dossiers `src/features/essai*` et ferme les issues `zone:essai` encore ouvertes. Puis remplis `SUJET.md`.
4. Remplis `CONTRACT.md` : une page et un dossier `src/features/<zone>/` par zone, types partagés, données, jetons de design, composants communs. Une zone par pilote, découpée pour que deux zones ne touchent jamais le même fichier.
5. Mets à jour le tableau « Équipe et zones » de `CLAUDE.md` : login, rôle, zone.
6. Crée un label par zone : `gh label create "zone:<nom>" --color 0e8a16 --force`. Ajoute `zone:rendus` pour les personnes sans Claude Code.
7. Crée 15 à 25 issues avec `gh issue create --title ... --label "zone:<nom>" --label p0 --body ...`. Pour chacune :
   - titre à l'impératif ;
   - corps : objectif, critère de fini vérifiable à l'écran, fichiers concernés, section du contrat à respecter ;
   - 45 minutes de travail d'agent au maximum, sinon découpe ;
   - `p0` si la démo en dépend, `p1` sinon.
   La première issue `p0` de chaque zone est « page de la zone en ligne, même vide ». Prévois aussi en `p1` : la mascotte, un easter egg, et pour chaque défi l'issue « rendu avec preuves » (`/rendu`). Dans `zone:rendus` : une issue par document, vidéo ou formulaire à rendre, avec son heure limite.
8. `git add -A`, `git commit -m "kickoff"`, `git push origin main`.
9. Annonce : `gh issue comment 1 --body "@tous kickoff fait : lancez /prime puis /claim"`.
10. Donne à l'humain le tableau zone, pilote, nombre d'issues, et la liste de ce qui reste à décider.
