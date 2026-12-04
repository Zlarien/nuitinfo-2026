# Contrat entre les zones

Seul l'intégrateur le modifie, et chaque changement est annoncé sur la radio. Un agent qui a besoin d'autre chose le demande, il ne contourne pas.

## Pages et zones

| Chemin | Nom dans le menu | Zone | Dossier |
|---|---|---|---|
| `/` | Spot | accueil | `src/features/accueil/` (les conditions y sont fusionnées ; `src/features/conditions/` ne garde que `AlerteSante.tsx`) |
| `/session` | Ma session | session | `src/features/session/` |
| `/figures` | Figures | figures | `src/features/figures/` |
| `/musee` | Musée | musee | `src/features/musee/` |
| `/surfrider` | Impact | surfrider | `src/features/surfrider/` |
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
| `spot` | identifiant d'un spot de `src/ui/spots.ts` | accueil |
| `pseudo` | texte libre, `anonyme` par défaut | accueil |
| `session-en-cours` | `id` de la session ouverte | session |
| `figures-reussies` | tableau d'identifiants de figures réussies | figures |
| `fiche-precedente` | `{ n: {swimmers, practitioners, boats_fishing, boats_leisure, boats_sail}, produits: string[] }` | session |
| `derniere-session` | `{ id, fin }` (ISO), pour demander les symptômes 24 h après | session |
| `symptomes-demandes` | ids déjà interrogés | accueil |
| `mascotte` | `bavard`, `discret` ou `silence` | mascotte |
| `carnet` | carnet personnel : tableau de `{ id, fin (ISO), min, sport, spot, delta }`, le plus récent d'abord, par `prefs.carnet()` et `prefs.ajouterCarnet()` | session |
| `visite` | étapes de la visite guidée déjà ouvertes : tableau de chemins, par exemple `["/surfrider"]` | accueil |
| `musee` | `{ idDePièce: nombre }`, par `src/ui/musee.ts` | session, musee |
| `demo-sessions` | sessions du mode démo (quand l'API ne répond pas), par `src/ui/demo.ts` | api |

Toujours lire et écrire `localStorage` dans un `try/catch`.

## Spots

Liste commune dans `src/ui/spots.ts` (identifiant, nom, ville, lat, lon, `fond` marin et `relief`). Une zone qui a besoin d'un spot de plus le demande par la radio.

## Météo et vagues

Open-Meteo, gratuit et sans clé, appelé directement depuis le navigateur par `src/ui/meteo.ts` :
- vagues et marée : `https://marine-api.open-meteo.com/v1/marine` (hauteur, période, direction de la houle, température de l'eau, `sea_level_height_msl` pour le sens de la marée et l'heure de la prochaine pleine ou basse mer, estimation) ;
- vent et pluie : `https://api.open-meteo.com/v1/forecast` (vent, rafales, précipitations, `past_days=2` pour l'alerte pluie).

Selon le sport : surf, la houle d'abord ; kite et windsurf, le vent d'abord.

## Jetons de design

Direction : appli de plage pour jeunes, style iOS. Simple, une action principale par écran, lisible en plein soleil. Tout est dans `src/index.css`.

- **Couleurs** (classes Tailwind `bg-…`, `text-…`) : `abysse` (texte, surfaces sombres), `ocean` (seule couleur d'action), `vague` (accent, focus), `lagon` (lueur décorative, jamais de texte), `ecume` (fond de page), `sable`, `algue` (bon), `corail` (attention), `alerte` (danger). Badges : `badge-ok`, `badge-warn`, `badge-danger`, `badge-neutre`.
- **Titres** : un seul `h1` par page avec la classe `titre` ; les `h2` avec `sous-titre`. Pas de libellé tout en majuscules, pas de surtitre au-dessus des titres.
- **Boutons** : `btn` + `btn-primary` (une seule action principale par écran), `btn-secondary` (teinté), `btn-sombre`, `btn-verre` (sur photo ou fond sombre). Ce sont des pilules de 52 px, avec retour à l'appui déjà inclus.
- **Choix** : `puce` avec `aria-pressed`, `aria-checked` ou `aria-selected` (l'état actif est stylé tout seul). Jamais de `<select>` pour moins de 6 choix.
- **Surfaces** : `card` (blanche, rayon 28 px, ombre douce, sans bordure) ; `verre` et `verre-sombre` (translucides, pour ce qui flotte au-dessus d'une photo ou du contenu). Ne mets pas tout dans des cartes : du texte posé sur le fond, c'est très bien.
- **Rangée défilante** : `rangee` (défile à l'horizontale, bord à bord).
- **Mise en page** : la page est une colonne de `max-w-xl`, marges de 20 px (`px-5`) fournies par `App.tsx`. Bord à bord = `-mx-5`. Espacement vertical entre blocs : `space-y-6`. Une barre d'onglets flottante occupe le bas de l'écran (App s'en charge, avec la marge qu'il faut).
- **Nombre d'or** : `text-or-1` (1,618 rem) et `text-or-2` (2,618 rem) pour les grands chiffres, `aspect-or` pour les cadres.
- **Motion** : seulement en réponse à une action. `animate-apparait` (un résultat arrive), `animate-materialise` (une surface en verre arrive), `animate-scan`, `animate-balayage`. Toute boucle infinie porte `motion-reduce:animate-none`.
- **Texte** : français, tutoiement, phrases courtes, pas de jargon, zéro tiret cadratin, pas de « → » dans les boutons, pas de points médians pour séparer des infos.

## Composants communs

`src/ui/` : `api.ts` (API, avec mode démo automatique si elle est injoignable), `spots.ts`, `prefs.ts` (sport, spot, pseudo), `meteo.ts` (`useMeteo`, `calculerVerdict`), `mascotte/` (`crier()` pour faire parler Bernard). Une zone n'écrit pas sa propre version.
