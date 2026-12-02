import type { ComponentType } from 'react'
import { HashRouter, NavLink, Route, Routes } from 'react-router-dom'

type Feature = { default: ComponentType; meta: { path: string; label: string } }

// Chaque zone ajoute sa page en créant src/features/<zone>/index.tsx :
// elle apparaît ici toute seule, personne ne modifie ce fichier partagé.
// ponytail: chargement groupé de toutes les pages, passer à un glob paresseux si le poids compte pour un défi.
const features = Object.values(
  import.meta.glob<Feature>('./features/*/index.tsx', { eager: true }),
).sort((a, b) => a.meta.path.localeCompare(b.meta.path))

// HashRouter : le site marche sur n'importe quel hébergement statique, même dans un sous-dossier.
export default function App() {
  return (
    <HashRouter>
      <header>
        <nav aria-label="Navigation principale" className="flex flex-wrap gap-4 p-4">
          {features.map((f) => (
            <NavLink key={f.meta.path} to={f.meta.path} className="underline aria-[current=page]:font-bold">
              {f.meta.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="p-4">
        <Routes>
          {features.map((f) => (
            <Route key={f.meta.path} path={f.meta.path} element={<f.default />} />
          ))}
        </Routes>
      </main>
    </HashRouter>
  )
}
