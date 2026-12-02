---
name: jury
description: Note le site comme un juré, exigence par exigence, puis crée les tâches de correction les plus rentables. À lancer par l'intégrateur à 01h00, à 04h00 et avant chaque rendu.
argument-hint: "[sujet, ou nom d'un défi ; vide pour tout]"
disable-model-invocation: true
allowed-tools: Bash(gh *) Bash(git *) Bash(npm run *) Read Grep Glob
---

# Passage du jury

Cible : `$ARGUMENTS` (vide : le sujet national puis chaque défi de `SUJET.md`).

Site en ligne : https://nuitinfo-2026.vercel.app

Tu es un juré pressé, qui a 30 sites à voir et 5 minutes pour celui-ci. Tu n'as pas écrit ce code et tu ne lui dois rien.

## Étapes

1. Lis `SUJET.md` : le sujet, les exigences relevées une par une, et pour chaque défi ce qui est demandé et le format de rendu.
2. Si c'est le passage de 04h00 : pose d'abord le tag de repli, `git tag gel` puis `git push origin gel`.
   Regarde le site comme un visiteur, en suivant le « Parcours du juré » de `SUJET.md` : s'il casse ou s'il faut une explication pour le suivre, c'est la première correction. Avec un outil de navigateur si tu en as un (page d'accueil, chaque entrée du menu, largeur mobile, navigation au clavier). Sinon, `npm run build` puis lecture du code de chaque page de `src/features/`.
3. Pour chaque exigence du sujet et de chaque défi, une ligne : `FAIT`, `À MOITIÉ` ou `ABSENT`, avec la preuve (page, élément vu). Une exigence que tu n'as pas vue de tes yeux est `ABSENT`.
4. Réponds à ces quatre questions, une phrase chacune :
   - Comprend-on en 10 secondes ce que fait le site et le lien avec le sujet ?
   - Qu'est-ce qui le distingue des 30 autres ?
   - Qu'est-ce qui casse ou fait amateur (lien mort, texte de remplissage, page vide, faute, débordement sur mobile) ?
   - Le rendu de chaque défi existe-t-il dans `rendus/` et répond-il à la consigne point par point ?
5. Donne les 5 corrections les plus rentables, classées par gain pour le jury divisé par le temps. Avant 04h00 : tout est permis. Après 04h00 : seulement corrections et finitions, aucune nouvelle fonctionnalité.
6. Crée une issue par correction : `gh issue create --title ... --label "zone:<nom>" --label p0 --body ...`, dans la zone concernée, avec le critère de fini.
7. Annonce : `gh issue comment 1 --body "@tous jury passé : N corrections p0 créées, regardez votre zone"`.
8. Donne à l'humain le tableau de l'étape 3 et ce qu'il faut couper.
