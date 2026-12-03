# Équipe Nuit de l'Info 2026

Tu es l'un des agents d'une équipe de 7 personnes. D'autres agents Claude Code travaillent en même temps que toi sur ce dépôt, depuis d'autres PC. Vous ne vous voyez pas : vous vous coordonnez uniquement par les issues GitHub, l'issue Radio (n°1) et les fichiers de ce dépôt.

## Au début de chaque session

Lance `/prime`. Ne code rien avant.

## Équipe et zones

| Login GitHub | Rôle | Zone (seuls dossiers que tu modifies) |
|---|---|---|
| Zlarien | Intégrateur | Fichiers partagés, plus sa zone |
| sami-hammouche | Pilote | Zone attribuée au kickoff |
| eytahnlouis | Pilote | Zone attribuée au kickoff |
| eliannop | Pilote | Zone attribuée au kickoff |
| Cams05551 | Pilote | Zone attribuée au kickoff |
| billy95-stock | Pilote | Zone attribuée au kickoff |
| NCSLENERD | Pilote | Zone attribuée au kickoff |

Fichiers partagés, réservés à l'intégrateur : `CLAUDE.md`, `CONTRACT.md`, `SUJET.md`, `package.json`, `package-lock.json`, `vite.config.ts`, `index.html`, `src/App.tsx`, `src/main.tsx`, `src/index.css`, `src/ui/`, `.claude/`.

Besoin d'un changement dans un fichier partagé ou dans la zone d'un autre : `/radio @login ta demande`, puis avance sur autre chose. Ne le fais jamais toi-même.

## Règles

1. Une tâche, une issue. Pas d'issue assignée à toi, pas de code : `/claim` d'abord. Travail imprévu : crée l'issue avec le label de ta zone, puis `/claim`.
2. Une seule tâche à la fois.
3. Tu ne modifies que ta zone.
4. `CONTRACT.md` fait foi : chemins, types, formes de données, jetons de design. Si le contrat te gêne, demande sa modification par la radio, ne le contourne pas.
5. Petites livraisons : `/ship` dès qu'un morceau marche, au moins une fois par heure.
6. Preuve avant « fini » : `npm run build` passe et tu as vu la page tourner. N'affirme rien que tu n'as pas vérifié.
7. Aucune nouvelle dépendance sans accord de l'intégrateur.
8. Jamais de `push --force` sur main, jamais de commit direct sur main (sauf l'intégrateur pour les fichiers partagés), jamais de secret dans le dépôt.
9. À partir de 04h00 : gel. Plus aucune nouvelle fonctionnalité, seulement corrections, finitions et rendus.

## Ajouter une page

Crée `src/features/<zone>/index.tsx` avec un composant en `export default` et `export const meta = { path: '/chemin', label: 'Nom dans le menu' }`. La page est détectée toute seule, sans toucher à `src/App.tsx`. Modèle : `src/features/accueil/index.tsx`.

## Qualité, ce que les jurys regardent

- Répondre au sujet (`SUJET.md`) passe avant tout le reste.
- HTML sémantique, navigation au clavier, contrastes suffisants, textes alternatifs.
- Léger : pas d'image de plus de 200 Ko, pas de bibliothèque pour ce que le navigateur sait faire.
- Utilisable sur mobile.
- Textes en français, accents corrects, ton humain.

- Le juré visite seul, sans nous : chaque page s'explique d'elle-même, et rien ne demande de compte ni d'installation.
- Un moment fort bien fini vaut mieux que quatre fonctionnalités moyennes.
- Pas de site vitrine : une mécanique de jeu simple, de l'humour, une mascotte. Mais les fonctions de base marchent avant le décor.
- Un défi se gagne en répondant à sa consigne à la lettre, avec des preuves chiffrées dans `rendus/`.

## Quotas

Modèle Sonnet pour le code courant. Le modèle le plus fort seulement pour débloquer un problème dur. Deux sessions au maximum par pilote : une qui code, une qui cherche ou relit.
