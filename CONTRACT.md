# Contrat entre les zones

Écrit par `/kickoff` avant tout code. Seul l'intégrateur le modifie, et chaque changement est annoncé sur la radio. Un agent qui a besoin d'autre chose le demande, il ne contourne pas.

## Pages et zones

| Chemin | Nom dans le menu | Zone | Dossier |
|---|---|---|---|
| `/` | Accueil | accueil | `src/features/accueil/` |

## Types partagés

À remplir : les types TypeScript que plusieurs zones utilisent, placés dans `src/ui/types.ts`.

## Données partagées

À remplir : ce qui est stocké (par défaut `localStorage`), sous quelles clés, avec quelle forme.

## Jetons de design

À remplir : couleurs, polices, espacements, ton des textes. Déclarés dans `src/index.css`, utilisés par toutes les zones.

## Composants communs

À remplir : ce que `src/ui/` fournit (bouton, carte, etc.). Une zone n'écrit pas sa propre version.
