# Nuit de l'Info 2026 : appli des surfeurs (sujet 3, Surfrider)

Une appli web pour surfeurs, kitesurfeurs et windsurfeurs. Sur la plage, elle donne les conditions (houle, vent, pluie récente), fait prendre une photo de la plage **avant et après** la session, analyse ces photos et remonte les données de la session à Surfrider, qui les visualise et les exporte.

Détail du sujet et du parcours du juré : `SUJET.md`. API, zones et données : `CONTRACT.md`.

| Partie | Techno | Dossier |
|---|---|---|
| Front | React, TypeScript, Vite, Tailwind | racine (`src/`) |
| API | Django 5.2, SQLite | `backend/` |
| Analyse des photos | `backend/surf/ml.py` (heuristique de couleur, à remplacer par un vrai modèle) | `backend/surf/` |
| Météo et vagues | Open-Meteo, sans clé, appelé depuis le navigateur | |

## Installation sur un PC (15 minutes)

Prérequis : `git`, Node 20 ou plus, Python 3.12, la CLI GitHub `gh`, Claude Code.

```bash
gh auth login
gh repo clone Zlarien/nuitinfo-2026
cd nuitinfo-2026
npm install
```

Backend, une seule fois :

```bash
cd backend
python -m venv .venv
.venv/Scripts/python -m pip install -r requirements.txt   # macOS ou Linux : .venv/bin/python
.venv/Scripts/python manage.py migrate
cd ..
```

Sous PowerShell, écris `.venv\Scripts\python` au lieu de `.venv/Scripts/python`.

## Lancer l'appli

Deux terminaux :

```bash
# terminal 1 : l'API
cd backend
.venv/Scripts/python manage.py runserver 0.0.0.0:8000

# terminal 2 : le site
npm run dev
```

Ouvre http://localhost:5173. Vite envoie tout seul `/api` et `/media` vers Django : rien à configurer. Vérification rapide : http://localhost:5173/api/health/ doit répondre `{"ok": true}`.

## Se connecter depuis un autre PC ou un téléphone

1. Les deux appareils sont sur le même Wi-Fi.
2. Sur le PC qui fait tourner l'appli, cherche son adresse IP : `ipconfig` (Windows), ligne « Adresse IPv4 », par exemple `192.168.1.42`.
3. Sur l'autre appareil, ouvre `http://192.168.1.42:5173`.
4. Si Windows demande d'autoriser Node ou Python sur le réseau, accepte pour les réseaux privés.

Pour prendre les photos, utilisez le sélecteur de fichier avec `capture="environment"` : il ouvre l'appareil photo du téléphone, même en `http`. L'accès direct à la caméra en flux (`getUserMedia`) exige du `https` ou `localhost`.

## Commandes utiles

| Commande | Où | Rôle |
|---|---|---|
| `npm run dev` | racine | site en local |
| `npm run build` | racine | vérifie et construit le site |
| `npm run lint` | racine | lint du front |
| `.venv/Scripts/python manage.py test surf` | `backend/` | tests de l'API |
| `.venv/Scripts/python manage.py createsuperuser` | `backend/` | compte pour l'admin Django (`/admin/`) |

## Travailler à plusieurs avec Claude Code

Les agents de chacun ne se voient pas. Ils se coordonnent par les issues GitHub et par l'issue n°1, la Radio. Les règles sont dans `CLAUDE.md`.

| Commande | Quand | Ce qu'elle fait |
|---|---|---|
| `/prime` | À chaque nouvelle session | Met ton agent à niveau : règles, sujet, contrat, tâches libres, radio. |
| `/claim` | Avant de coder | Prend une tâche libre de ta zone, crée la branche, te montre son plan et attend ton « go ». |
| `/ship` | Dès qu'un morceau marche | Lint, build, tests, relecture par un second agent, PR, fusion, annonce sur la radio. |
| `/radio message` | Blocage ou demande à une autre zone | Poste sur la Radio. Sans message : relit ce qui te concerne. |
| `/rendu défi` | Dès que la fonctionnalité d'un défi marche | Rédige le document de rendu, consigne reprise point par point. |
| `/kickoff` | Intégrateur seulement | Écrit le contrat et crée les tâches par zone. |
| `/jury` | 01h00, 04h00, intégrateur | Note le site comme un juré et crée les corrections. |

La boucle : `/prime`, `/claim`, tu valides le plan, l'agent code, tu vérifies à l'écran, `/ship`. Nouvelle session Claude toutes les 2 ou 3 tâches.

Zones : `accueil`, `conditions`, `session`, `surfrider`, `backend`, `ml`, `rendus`. Chacun ne modifie que sa zone ; les fichiers partagés sont listés dans `CLAUDE.md`.

## Mise en ligne

- Front : Vercel, déployé à chaque fusion sur `main` : https://nuitinfo-2026.vercel.app
- API : à héberger (Render, Railway ou un tunnel vers un PC allumé toute la nuit). Une fois en ligne, régler `VITE_API_URL` dans Vercel et `CORS_ORIGINS` côté Django.

## Horaire

| Heure | Étape |
|---|---|
| 01h00 | `/jury`, revue : on coupe ce qui n'est pas à moitié fait. Repas. |
| 02h00 à 05h00 | Tours de repos de 45 minutes, deux personnes à la fois. |
| 04h00 | Gel : plus de nouvelle fonctionnalité. |
| 04h00 à 07h00 | Finitions, données de démo, rendus des défis, test sur l'hébergement final. |
| 07h00 | Tout est rendu, une heure de marge avant 08h01. |
