# Équipe Nuit de l'Info 2026

Tu es l'un des agents d'une équipe de 7 personnes. D'autres agents Claude Code travaillent en même temps que toi sur ce dépôt, depuis d'autres PC. Vous ne vous voyez pas : vous vous coordonnez uniquement par les issues GitHub, l'issue Radio (n°1) et les fichiers de ce dépôt.

## Au début de chaque session

Lance `/prime`. Ne code rien avant.

## Équipe et zones

| Login GitHub | Rôle | Zone (seuls dossiers que tu modifies) |
|---|---|---|
| Zlarien | Intégrateur, zone `front` | Fichiers partagés, `src/` (toutes les pages de `src/features/`) |
| eytahnlouis | Pilote, zone `back` | Tout `backend/` (API, modèle de données, migrations, ML, données de démo, mise en ligne) |
| sami-hammouche | Pilote | à attribuer |
| eliannop | Pilote | à attribuer |
| Cams05551 | Pilote | à attribuer |
| billy95-stock | Pilote | à attribuer |
| NCSLENERD | Pilote | à attribuer |

Zones : `front` (le site React), `back` (Django et ML), `rendus` (documents et vidéos des défis, sans code). Labels GitHub : `zone:front`, `zone:back`, `zone:rendus`. Si ta ligne dit « à attribuer », demande ta zone à ton humain.

Fichiers partagés, réservés à l'intégrateur : `CLAUDE.md`, `CONTRACT.md`, `SUJET.md`, `package.json`, `package-lock.json`, `vite.config.ts`, `index.html`, `src/App.tsx`, `src/main.tsx`, `src/index.css`, `src/ui/`, `.claude/`. Le dossier `backend/` appartient à la zone `back` : un changement de l'API ou du modèle de données se met à jour dans `CONTRACT.md` et `src/ui/api.ts` et s'annonce sur la radio, car le front en dépend.

## Projet

Appli pour surfeurs, kitesurfeurs et windsurfeurs (sujet 3, Surfrider) : front React à la racine (Vite), API Django dans `backend/`. Le front n'appelle l'API que par `src/ui/api.ts`.

Commandes backend, depuis `backend/` (sous Windows, Git Bash) :
- lancer l'API : `.venv/Scripts/python manage.py runserver 0.0.0.0:8000`
- tests : `.venv/Scripts/python manage.py test surf` (doivent passer avant `/ship` si tu touches `backend/`)
- après un changement de `models.py` (intégrateur) : `.venv/Scripts/python manage.py makemigrations surf` puis `migrate`.

Sur macOS ou Linux, remplace `.venv/Scripts/python` par `.venv/bin/python`.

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
