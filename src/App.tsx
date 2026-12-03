import type { ComponentType } from 'react'
import { HashRouter, NavLink, Route, Routes } from 'react-router-dom'
import Mascotte from './ui/mascotte/Mascotte'

type Feature = { default: ComponentType; meta: { path: string; label: string; order?: number } }

// Chaque zone ajoute sa page en créant src/features/<zone>/index.tsx :
// elle apparaît ici toute seule, personne ne modifie ce fichier partagé.
// ponytail: chargement groupé de toutes les pages, passer à un glob paresseux si le poids compte pour un défi.
const features = Object.values(
  import.meta.glob<Feature>('./features/*/index.tsx', { eager: true }),
)
  .filter((f) => f.meta)
  .sort((a, b) => (a.meta.order ?? 99) - (b.meta.order ?? 99))

// HashRouter : le site marche sur n'importe quel hébergement statique, même dans un sous-dossier.
export default function App() {
  return (
    <HashRouter>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:m-2 focus:rounded focus:bg-white focus:p-2">
        Aller au contenu
      </a>
      <header className="bg-abysse text-white">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <span className="text-2xl font-black tracking-tight">
            Écume<span className="ml-2 hidden text-sm font-medium text-white/80 sm:inline">sessions propres, océan suivi</span>
          </span>
          <nav aria-label="Navigation principale" className="-mx-1 flex max-w-full gap-1 overflow-x-auto">
            {features.map((f) => (
              <NavLink
                key={f.meta.path}
                to={f.meta.path}
                end
                className="shrink-0 rounded-xl px-2.5 py-2 font-semibold whitespace-nowrap hover:bg-white/10 aria-[current=page]:bg-white aria-[current=page]:text-abysse"
              >
                {f.meta.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main id="contenu" className="mx-auto max-w-3xl px-4 py-6">
        <Routes>
          {features.map((f) => (
            <Route key={f.meta.path} path={f.meta.path} element={<f.default />} />
          ))}
        </Routes>
      </main>
      <footer className="mx-auto max-w-3xl px-4 pb-28 text-sm text-abysse/70">
        Données remontées à Surfrider Foundation Europe pour le suivi de la qualité des eaux toute l'année. Nuit de l'Info 2026.
      </footer>
      <Mascotte />
    </HashRouter>
  )
}
