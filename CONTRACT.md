# Contrat entre les zones

Seul l'intégrateur le modifie, et chaque changement est annoncé sur la radio. Un agent qui a besoin d'autre chose le demande, il ne contourne pas.

## Pages et zones

| Chemin | Nom dans le menu | Zone | Dossier |
|---|---|---|---|
| `/` | Accueil | accueil | `src/features/accueil/` |
| `/conditions` | Conditions | conditions | `src/features/conditions/` |
| `/session` | Ma session | session | `src/features/session/` |
| `/figures` | Figures | figures | `src/features/figures/` |
| `/surfrider` | Surfrider | surfrider | `src/features/surfrider/` |
| (backend) | | backend | `backend/surf/` sauf `ml.py` |
| (backend) | | ml | `backend/surf/ml.py`, `backend/surf/ml_model/` |

## API Django (préfixe `/api/`)

Le front appelle l'API **uniquement** par `src/ui/api.ts`. Formats exacts : types `Session` et `Photo` de ce fichier.

| Méthode | Chemin | Corps | Réponse |
|---|---|---|---|
| GET | `/api/health/` | | `{ ok: true }` |
| GET | `/api/sessions/?sport=surf` | | `Session[]`, les 500 plus récentes |
| POST | `/api/sessions/` | JSON, `spot` obligatoire, `sport` = `surf`, `kite` ou `windsurf` | `Session` (201) |
| GET | `/api/sessions/<id>/` | | `Session` |
| PATCH | `/api/sessions/<id>/` | JSON partiel ; `end: true` fixe `ended_at` | `Session` |
| POST | `/api/sessions/<id>/photos/` | multipart : `kind` (`before` ou `after`), `image` (10 Mo max) | `Session` (201), avec `comparison` quand les deux photos existent |
| GET | `/api/export.csv` | | CSV séparé par `;`, encodé en UTF-8 avec BOM |

Erreurs : statut 400 avec `{ error: "message en français" }`.

`Photo.url` est un chemin relatif (`/media/...`) : l'afficher avec `api.mediaUrl(photo.url)`.

## Analyse des photos (zone ml)

Un seul point d'entrée : `surf.ml.analyze(path)`, qui retourne `{ waste_count: int, pollution_score: float de 0 à 100, labels: [str] }`. La zone ml change l'intérieur (modèle ONNX, YOLO…), jamais cette signature. Aujourd'hui c'est une heuristique de couleur, honnêtement présentée comme telle.

Présentation au public : « déchets visibles et aspect de l'eau ». Une photo ne mesure pas la pollution bactérienne ou chimique, l'appli le dit.

## Données partagées côté navigateur

| Clé `localStorage` | Contenu | Écrit par |
|---|---|---|
| `sport` | `surf`, `kite` ou `windsurf` | accueil |
| `spot` | identifiant d'un spot de `src/ui/spots.ts` | accueil, conditions |
| `pseudo` | texte libre, `anonyme` par défaut | accueil |
| `session-en-cours` | `id` de la session ouverte | session |
| `figures-reussies` | tableau d'identifiants de figures réussies | figures |
| `fiche-precedente` | `{ n: {swimmers, practitioners, boats_fishing, boats_leisure, boats_sail}, produits: string[] }` | session |
| `derniere-session` | `{ id, fin }` (ISO), pour demander les symptômes 24 h après | session |
| `symptomes-demandes` | ids déjà interrogés | accueil |
| `mascotte` | `bavard`, `discret` ou `silence` | mascotte |

Toujours lire et écrire `localStorage` dans un `try/catch`.

## Spots

Liste commune dans `src/ui/spots.ts` (identifiant, nom, ville, lat, lon). Une zone qui a besoin d'un spot de plus le demande par la radio.

## Météo et vagues

Open-Meteo, gratuit et sans clé, appelé directement depuis le navigateur par la zone conditions :
- vagues : `https://marine-api.open-meteo.com/v1/marine` (hauteur, période, direction de la houle) ;
- vent et pluie : `https://api.open-meteo.com/v1/forecast` (vent, rafales, précipitations, `past_days=2` pour l'alerte pluie).

Selon le sport : surf, la houle d'abord ; kite et windsurf, le vent d'abord.

## Jetons de design

À fixer par l'intégrateur dans `src/index.css`. Ambiance océan, lisible en plein soleil : fort contraste, gros boutons (48 px minimum), utilisable d'une main.

## Composants communs

`src/ui/` : `api.ts`, `spots.ts`. Une zone n'écrit pas sa propre version.
