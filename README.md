# Nuit de l'Info 2026 : appli des surfeurs (sujet 3, Surfrider)

Une appli web pour surfeurs, kitesurfeurs et windsurfeurs. Sur la plage, elle donne les conditions (houle, vent, pluie récente), fait prendre une photo de la plage **avant et après** la session, analyse ces photos et remonte les données de la session à Surfrider, qui les visualise et les exporte.

**Écume**, en ligne : https://nuitinfo-2026.vercel.app (rien à installer, pas de compte).

Le rendu du sujet national, en 6 pages : [rendus/Ecume-Les-Haragas.pdf](rendus/Ecume-Les-Haragas.pdf) (source : `rendus/rendu.html`).

## Les cinq écrans

| Onglet | Ce qu'on y fait |
|---|---|
| **Spot** | Le verdict du jour pour ton sport, la houle, le vent, l'eau, la marée, le fond marin, l'alerte santé après de fortes pluies, les prochaines heures. La mer en haut de page est calculée en direct (WebGL sans bibliothèque) à partir de la vraie houle : longueur d'onde par g·T²/2π, trains de vagues espacés par le nombre d'or. |
| **Figures** | Les figures de surf, kite et windsurf, avec celles qui sont faisables aujourd'hui d'après la météo, et un titre qui évolue quand tu les réussis. |
| **Session** (bouton central) | La plage en photo avant et après, avec la caméra en direct et un viseur en réalité augmentée (houle, vent, horizon), l'analyse, le comparateur avant/après à faire glisser, puis la fiche pour Surfrider en 20 secondes (déchets, aspect de l'eau, fréquentation, produits). Ton carnet de glisse garde tes sessions, ton temps dans l'eau et tes semaines d'affilée. Sans plage sous la main : « Essayer avec une plage d'exemple ». |
| **Musée** | Le musée de la laisse de mer : chaque déchet ramassé devient une pièce de collection avec son cartel et sa durée de vie dans l'océan. |
| **Impact** | Ce que Surfrider reçoit : chiffres clés, carte des spots, fréquentation, produits utilisés, aspect de l'eau, déchets vus, symptômes déclarés, sessions, export CSV. |

Bernard, le bernard-l'ermite logé dans un bouchon, donne des conseils sur chaque page (réglable : bavard, discret, silence, et un « mode 1997 » volontairement pénible, pour rire). Après une session, « Partager ma session » la montre aux copains.

Si l'API n'est pas joignable, le site passe tout seul en **mode démo** : tout fonctionne, les sessions restent dans le navigateur. Paramètres de démonstration : `#/?pluie=1` (alerte santé), `#/?heure=17` (ciel du soir), `#/?symptomes=1`, `?demo=1`.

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

Zones : `front` (tout `src/`), `back` (tout `backend/`), `rendus`. Chacun ne modifie que sa zone ; les fichiers partagés sont listés dans `CLAUDE.md`.

## Mise en ligne

- Front : Vercel, déployé à chaque fusion sur `main` : https://nuitinfo-2026.vercel.app
- API : à héberger (Render, Railway ou un tunnel vers un PC allumé toute la nuit). Une fois en ligne, régler `VITE_API_URL` dans Vercel et `CORS_ORIGINS` côté Django. En attendant, le site en ligne tourne en mode démo.

## Horaire

| Heure | Étape |
|---|---|
| 01h00 | `/jury`, revue : on coupe ce qui n'est pas à moitié fait. Repas. |
| 02h00 à 05h00 | Tours de repos de 45 minutes, deux personnes à la fois. |
| 04h00 | Gel : plus de nouvelle fonctionnalité. |
| 04h00 à 07h00 | Finitions, données de démo, rendus des défis, test sur l'hébergement final. |
| 07h00 | Tout est rendu, une heure de marge avant 08h01. |
