# Sujet et défis

## Sujet choisi : sujet 3, « Suivre l'activité des surfeurs et l'exposition à leur milieu » (Surfrider, 2020)

Énoncé officiel : https://www.nuitdelinfo.com/materiel_communication/2026/sujets/LaNuitDeLInfo2026-Sujet-3-Surfeurs-2020.pdf

Contexte : otites, gastro-entérites, irritations cutanées touchent un tiers des surfeurs après une session. Les eaux subissent des pollutions bactériologiques, chimiques et des déchets. Surfrider veut une surveillance des eaux toute l'année, pas seulement l'été, et a besoin de données sur la pratique : fréquence, temps d'exposition, observations du milieu.

Mission : une application qui accompagne les surfeurs dans leur pratique tout en remontant des données utiles à Surfrider.

Exigences relevées dans l'énoncé :
1. **Motiver** les surfeurs à l'utiliser à chaque session. Ils consultent déjà webcam, météo, houle avant de partir : l'appli doit **agréger** houle, marée, vent, fond, pour ne pas multiplier les outils.
2. **Données exhaustives** pour l'association en **levant les freins** : remplacer la fiche papier fastidieuse (date, durée, lieu, pollution visible).
3. **Visualiser et extraire** ces données pour l'expertise et le plaidoyer européen de Surfrider.
4. Cible : surfeurs **réguliers**, plusieurs fois par mois, toute l'année.
5. Manque actuel : aucun suivi de l'**après-session**, contrairement à la course ou au vélo.
6. Données Surfrider à couvrir (liste non exhaustive) : ville, spot, nom du waterman, date, heures de début et de fin, durée ; fréquentation (baigneurs, pratiquants, bateaux de pêche, de loisir, à voile) ; produits utilisés dans la journée (crème solaire, parfum ou déodorant, crème hydratante, maquillage, essence, cigarette, engrais ou pesticides, peintures, autre).

## Notre concept en une phrase

Sur la plage, l'appli dit au surfeur, au kitesurfeur ou au windsurfeur si les conditions valent le coup et si l'eau présente un risque, lui fait prendre une photo de la plage avant et après la session, et transforme ces deux taps en données pour Surfrider.

## Parcours du juré

Le juré visite le site vendredi matin, seul, sans compte. Tout marche même sans l'API (mode démo automatique).
1. **Spot** : il voit tout de suite le verdict pour son sport, la houle, le vent, l'eau, la marée, le fond marin et l'alerte santé (pluie des 48 dernières heures), sous une mer animée par la vraie houle. Il change de sport ou de spot d'un tap.
2. **Bouton central, « Je me mets à l'eau »** : caméra en direct avec viseur en réalité augmentée, ou « Essayer avec une plage d'exemple ». Analyse en quelques secondes, score affiché.
3. **« Je sors »** : seconde photo, comparateur avant/après à faire glisser, durée calculée, puis la fiche pour Surfrider en 20 secondes (déchets vus, aspect de l'eau, fréquentation, produits). En revenant sur le bouton central, il retrouve son carnet de glisse : sessions, temps dans l'eau, semaines d'affilée.
4. **Musée** : les déchets ramassés deviennent des pièces de collection, avec cartel et durée de vie dans l'océan.
5. **Impact** : carte des spots, chiffres, ce que les pratiquants observent (fréquentation, produits utilisés, aspect de l'eau, déchets vus), symptômes, sessions, export CSV pour Surfrider.

## Le moment fort

La comparaison des photos avant et après : les deux images superposées, la séparation qui balaie la plage comme une vague, le score qui évolue, la session ajoutée en direct dans la page Impact.

## Les 3 fonctionnalités indispensables

1. Conditions du spot selon le sport, avec alerte santé.
2. Session en deux taps avec photos avant et après analysées.
3. Tableau de bord Surfrider avec export CSV.

## Optionnel

Stats personnelles et série, symptômes déclarés à la session suivante, mode hors ligne (défi Getlink), mascotte (défi CESI), serveur MCP (défi Cyberg), réalité augmentée légère (cadres sur la caméra).

## Défis choisis (5 au maximum)

À confirmer par l'équipe et à inscrire sur nuitdelinfo.com. Pistes : Faire revenir une mascotte d'antan, Getlink Eurotunnel (hors ligne sur la plage), IA qu'à demander (serveur MCP), Pitch, Des designs pro sans designer.

| Défi choisi | Porteur | Ce qui est demandé | Format et heure de rendu | Zone | Responsable du rendu |
|---|---|---|---|---|---|
| à remplir | | | | | |

## Rendu du sujet national

- URL publique : https://nuitinfo-2026.vercel.app (mode démo automatique tant que l'API n'est pas hébergée).
- Dépôt des sources : https://github.com/Zlarien/nuitinfo-2026
- Document demandé et dépôt sur nuitdelinfo.com : à faire par l'équipe avant 08h01.
