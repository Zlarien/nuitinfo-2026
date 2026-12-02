---
name: rendu
description: Rédige le document de rendu d'un défi ou du sujet national, exigence par exigence, à partir de ce qui est réellement en ligne. À lancer pour chaque défi dès que sa fonctionnalité marche, puis une dernière fois après le gel.
argument-hint: "[nom du défi, ou sujet]"
disable-model-invocation: true
allowed-tools: Bash(gh *) Bash(git *) Read Grep Glob Write Edit
---

# Rendu

Défi : `$ARGUMENTS`

Site en ligne : https://nuitinfo-2026.vercel.app

Un juré de défi lit ce document avant d'ouvrir le site, parfois à la place. Il doit trouver chaque point de sa consigne, dans l'ordre de sa consigne, avec l'endroit exact où le voir.

## Étapes

1. Relis la consigne du défi dans `SUJET.md`. Si le texte complet de la fiche n'y est pas, demande-le à ton humain : on ne rédige pas un rendu de mémoire.
2. Écris `rendus/<defi>.md` avec ce plan :
   - **En une phrase** : ce que nous avons fait pour ce défi.
   - **Où le voir** : l'adresse exacte de la page, et le chemin en 3 clics au maximum.
   - **Réponse point par point** : un tableau, une ligne par exigence de la consigne, reprise mot pour mot, avec ce que nous avons fait et où le vérifier. Une exigence non traitée est écrite « non traitée », jamais maquillée.
   - **Preuves** : ce que le jury de ce défi peut mesurer, chiffres à l'appui. Accessibilité : scores Lighthouse ou Wave et niveau visé. Écoconception : poids des pages et nombre de requêtes. Performance ou mémoire : la mesure et l'outil. Donne la commande ou l'outil pour refaire la mesure.
   - **Choix et parti pris** : 3 lignes sur ce qui nous distingue.
   - **Limites connues** : ce qui manque, dit simplement.
   - **Équipe** : nom de l'équipe et membres.
3. Vérifie chaque ligne du tableau sur le site en ligne ou dans le code. Ne décris rien que tu n'as pas vérifié.
4. Liste pour ton humain ce qu'il reste à produire à la main : captures d'écran, vidéo, formulaire à remplir sur le site de la Nuit de l'Info, heure limite.
5. Livre avec `/ship` (le dossier `rendus/` appartient à la zone rendus, c'est une exception : tout pilote peut y écrire le fichier de son défi).
