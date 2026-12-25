# Écume

Une appli web pour surfeurs, kitesurfeurs et windsurfeurs : les conditions du spot, puis une photo de la plage avant et après la session.

![Trois écrans d'Écume sur téléphone : l'accueil de nuit à la Grande Plage de Biarritz (houle, vent, eau, marée, fond), l'analyse d'une plage d'exemple dessinée et couverte de déchets (score 47 sur 100), la carte des spots de la page Impact](docs/ecume-ecrans.png)

**[Essayer en ligne (mode démo, sans compte)](https://nuitinfo-2026.vercel.app)** · [Le rendu du sujet, en PDF](rendus/Ecume-Les-Haragas.pdf)

🇬🇧 A web app for surfers, kitesurfers and windsurfers: spot conditions, then a beach photo before and after each session, built by a team of seven during Nuit de l'Info 2026.

## Les cinq écrans

| Onglet | Ce qu'on y fait |
|---|---|
| **Spot** | Le verdict du jour pour son sport, la houle, le vent, l'eau, la marée, le fond marin, une alerte santé après de fortes pluies, les prochaines heures. La mer en haut de page est un shader WebGL calculé à partir de la houle du jour. |
| **Figures** | Les figures de surf, kite et windsurf, celles que la météo du jour permet, et un titre qui évolue à mesure qu'on les réussit. |
| **Session** (bouton central) | Une photo de la plage avant et après, un score de saleté (0 : propre, 100 : très pollué), un comparateur à faire glisser, puis une courte fiche (déchets, aspect de l'eau, fréquentation, produits) et un carnet de ses sessions. Sans plage sous la main : « Essayer avec une plage d'exemple ». |
| **Musée** | Chaque déchet ramassé devient une pièce de collection, avec son cartel et sa durée de vie dans l'océan. |
| **Impact** | Le tableau destiné à Surfrider : chiffres clés, carte des spots, observations, symptômes déclarés, export CSV. |

Bernard, un bernard-l'ermite logé dans un bouchon, donne des conseils sur chaque page (on peut le faire taire).

<img src="docs/ecume.gif" width="300" alt="Parcours de 16 secondes : accueil, analyse de la plage d'exemple, propre avant (24 sur 100) puis salie après (47), comparateur, page Impact">

## Essayer

Il faut git et Node 20.19, 22.12 ou plus récent.

```bash
git clone https://github.com/Zlarien/nuitinfo-2026.git
cd nuitinfo-2026
npm ci
npm run dev
```

Sortie relevée sous Windows :

```text
Cloning into 'nuitinfo-2026'...
added 49 packages, and audited 56 packages in 23s
found 0 vulnerabilities
  ➜  Local:   http://localhost:5173/
```

Ouvrir l'adresse affichée. Sans l'API, le terminal écrit `http proxy error: /api/health/` et l'appli passe seule en mode démo. Pour forcer la démo : `?demo=1` ; pour montrer l'alerte santé : `#/?pluie=1`. Lancer aussi l'API Django : [docs/pendant-la-nuit.md](docs/pendant-la-nuit.md#installation-sur-un-pc-15-minutes).

## Comment ça marche

```mermaid
flowchart LR
  U[Navigateur] --> F[Front React]
  F --> M[Open-Meteo, météo et vagues]
  F --> A[src/ui/api.ts]
  A -->|API joignable| D[API Django]
  A -->|sinon| L[demo.ts et localStorage]
  D --> H[ml.py, score de couleur]
  D --> S[(SQLite)]
  D --> C[Export CSV]
```

À lire en premier :

1. [src/ui/api.ts](src/ui/api.ts) : le seul point de passage vers l'API, et la bascule en mode démo.
2. [backend/surf/views.py](backend/surf/views.py) : sessions, photos, export CSV.
3. [backend/surf/ml.py](backend/surf/ml.py) : le score d'une photo, une vingtaine de lignes.

Technique : React, TypeScript, Vite et Tailwind ; Django 5.2 et SQLite ; Open-Meteo sans clé. Le contrat entre le front et l'API : [CONTRACT.md](CONTRACT.md). Le sujet : [SUJET.md](SUJET.md).

## Tests

Depuis la racine (Python 3.12 ; sous Linux, `.venv/bin/python`) :

```bash
cd backend
python -m venv .venv
.venv/Scripts/python -m pip install -r requirements.txt
.venv/Scripts/python manage.py test surf
```

```text
Found 2 test(s).
Ran 2 tests in 0.854s
OK
```

`npm run build` (vérification des types puis construction) et `npm run lint` passent aussi. Le front n'a pas de tests automatisés.

## Limites

- La version en ligne tourne en mode démo : l'API n'est pas hébergée, les sessions restent dans le navigateur et rien n'est envoyé à Surfrider.
- En démo, la page Impact mélange les sessions du visiteur avec 25 sessions d'exemple générées.
- L'analyse des photos est une heuristique de couleur. Elle ne détecte aucun déchet : en démo, le nombre de déchets et les cadres sont une illustration. Elle ne mesure ni bactéries ni produits chimiques.
- L'API n'a pas d'authentification et valide peu les champs reçus : à revoir avant tout hébergement.

## Contexte

Nuit de l'Info 2026, nuit du 3 au 4 décembre, équipe de 7 personnes, sujet 3 : suivre l'activité des surfeurs et l'exposition à leur milieu (Surfrider).
Ma part : l'interface, le contrat d'API et la mise en ligne.
L'équipe a travaillé avec des agents de code (voir [CLAUDE.md](CLAUDE.md)).
