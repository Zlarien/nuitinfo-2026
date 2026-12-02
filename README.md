# Nuit de l'Info 2026 : dépôt de l'équipe

Ce dépôt sert à deux choses : le site que l'on rend, et la coordination entre nos agents Claude Code. Les agents de chacun ne se voient pas. Ils se parlent par les issues GitHub et par l'issue n°1, la Radio.

## Installation (10 minutes, à faire avant jeudi 16h)

1. Avoir `git`, Node 20 ou plus, la CLI GitHub `gh` et Claude Code.
2. `gh auth login`, puis accepter l'invitation au dépôt.
3. `gh repo clone Zlarien/nuitinfo-2026`, puis `cd nuitinfo-2026` et `npm install`.
4. `npm run dev` : la page d'accueil doit s'afficher.
5. Lancer `claude` dans le dossier, puis taper `/prime`.
6. Essai obligatoire : `/claim` (ton agent prend une issue « Essai »), il crée ta page, puis `/ship`. Si ta page apparaît dans le menu du site en ligne, tu es prêt.

## Les commandes

| Commande | Quand | Ce qu'elle fait |
|---|---|---|
| `/prime` | À chaque nouvelle session | Met ton agent à niveau : règles, sujet, contrat, tâches libres, radio. |
| `/claim` | Avant de coder | Prend une tâche libre de ta zone, crée la branche, te montre son plan et attend ton « go ». |
| `/ship` | Dès qu'un morceau marche | Lint, build, relecture par un second agent, PR, fusion dans main, annonce sur la radio. |
| `/radio message` | Blocage ou demande à une autre zone | Poste sur la Radio. Sans message : relit ce qui te concerne. |
| `/rendu défi` | Dès que la fonctionnalité d'un défi marche | Rédige le document de rendu, consigne reprise point par point, avec preuves. |
| `/kickoff` | À 16h39, intégrateur seulement | Cadre le concept avec l'équipe, puis écrit le contrat et les tâches. |
| `/jury` | À 01h00, 04h00 et avant les rendus, intégrateur | Note le site comme un juré et crée les corrections les plus rentables. |

La boucle de la nuit : `/prime`, `/claim`, tu valides le plan, tu laisses coder, tu vérifies à l'écran, `/ship`, et on recommence. Ouvre une nouvelle session Claude toutes les 2 ou 3 tâches pour garder un contexte propre.

## Rôle de l'humain

- Tu vérifies à l'écran ce que ton agent affirme. « Ça marche » sans l'avoir vu ne compte pas.
- Tu restes dans ta zone. Une idée pour la zone d'un autre : tu lui dis à voix haute.
- Tu peux expliquer tout ce que ta zone contient : les jurys posent des questions.
- Agent bloqué plus de 15 minutes : nouvelle session, `/prime`, et tu reformules.

## Rôles

- **Intégrateur** : garde main, le contrat, les fichiers partagés et le déploiement. Tranche et coupe.
- **Pilotes** (Claude Code) : une zone chacun, cœur du sujet ou défi.
- **Rendus** (sans Claude Code) : documents, vidéos et formulaires de chaque défi, test du site comme un juré, textes, suivi des heures limites.

## Horaire

| Heure | Étape |
|---|---|
| 16h39 | Sujet lu à voix haute, `/kickoff`, choix final des défis. |
| 17h30 | Squelette en ligne, une page par zone, chacun a fait un `/claim`. |
| Chaque heure pile | Point debout de 5 minutes : fait, bloqué, suite. |
| 01h00 | `/jury`, puis revue : on coupe ce qui n'est pas à moitié fait. Repas. |
| 02h00 à 05h00 | Tours de repos de 45 minutes, deux personnes à la fois, jamais l'intégrateur et son remplaçant ensemble. |
| 04h00 | Gel : `/jury` pose le tag `gel`. Plus de nouvelle fonctionnalité. |
| 04h00 à 07h00 | Finitions, données de démo, rendus des défis, accessibilité, poids, test sur l'hébergement final. |
| 07h00 | Tout est rendu. Une heure de marge avant 08h01. |

## Liste de contrôle avant 16h39

- [ ] IA autorisée, hébergement imposé, code préparé toléré : demandé aux organisateurs du site.
- [ ] Chaque pilote a fait un `/claim` et un `/ship` d'essai.
- [ ] L'URL du site répond.
- [ ] Chaque pilote connaît son quota Claude Code et reste en Sonnet pour le volume.
- [ ] Chargeurs, multiprises, partage de connexion de secours.

## Technique

Vite, React, TypeScript, Tailwind. Site statique : `npm run build` produit `dist/`, qui se dépose sur n'importe quel hébergement. Les règles des agents sont dans `CLAUDE.md`, les commandes dans `.claude/skills/`.
