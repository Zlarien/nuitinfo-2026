# Consignes pour les agents hors Claude Code (VS Code Copilot, Cursor, Codex…)

Ces outils lisent ce fichier tout seuls. Les règles complètes sont dans `CLAUDE.md` : lis-le en entier, il s'applique à toi aussi. Les commandes `/prime`, `/claim`, `/ship` et `/radio` n'existent que dans Claude Code ; voici leur équivalent à la main.

## Ce qu'il faut savoir en 30 secondes

- Appli « Écume » pour surfeurs, kitesurfeurs et windsurfeurs (sujet 3, Surfrider). Front React à la racine (Vite, Tailwind v4), API Django dans `backend/`.
- `CONTRACT.md` fait foi : chemins de l'API, formes JSON, signature du ML (`backend/surf/ml.py` : `analyze(path) -> {waste_count, pollution_score, labels}`). Le front n'appelle l'API que par `src/ui/api.ts`.
- Zones : eytahnlouis = tout `backend/` ; Zlarien = `src/` et fichiers partagés (`CLAUDE.md`, `CONTRACT.md`, `src/ui/`, `package.json`, `vite.config.ts`…). Ne modifie que ta zone.
- Si tu changes une route, un champ JSON ou le modèle de données : ne touche pas `src/ui/api.ts` ni `CONTRACT.md`, écris sur la Radio (issue n°1) ce qui change, Zlarien met le front à jour.
- Aucune nouvelle dépendance sans accord (ajout dans `backend/requirements.txt` : annonce-le sur la Radio).

## Lancer et tester le backend (Windows, depuis `backend/`)

```
.venv/Scripts/python manage.py runserver 0.0.0.0:8000
.venv/Scripts/python manage.py test surf
.venv/Scripts/python manage.py makemigrations surf && .venv/Scripts/python manage.py migrate
```

Le front se lance à la racine avec `npm run dev` (port 5173, il relaie `/api` et `/media` vers le port 8000).

## Au début (équivalent de /prime)

```
git switch main && git pull --rebase origin main
gh issue list --state open --label zone:back
gh issue view 1 --comments        # la Radio : lis les derniers messages
```

## Prendre une tâche (équivalent de /claim)

1. Une seule tâche à la fois. Prends une issue `zone:back` libre, `p0` avant `p1`.
2. `gh issue edit N --add-assignee @me`
3. `git switch -c N-mot-cle`
4. Poste ton plan en 3 lignes : `gh issue comment N --body "PLAN : ..."`

## Livrer (équivalent de /ship), au moins une fois par heure

1. Les tests passent : `cd backend && .venv/Scripts/python manage.py test surf`. Si tu as touché au front : `npm run build`.
2. `git add -A && git commit -m "résumé court (#N)"`
3. `git fetch origin && git rebase origin/main`
4. `git push -u origin HEAD`
5. `gh pr create --fill --body "Closes #N"` puis `gh pr merge --squash --delete-branch`
6. `git switch main && git pull --rebase origin main`
7. Radio : `gh issue comment 1 --body "LIVRÉ #N : ce qui marche, ce que ça change pour le front"`

Jamais de `push --force` sur main, jamais de secret dans le dépôt, jamais de commit direct sur main.
