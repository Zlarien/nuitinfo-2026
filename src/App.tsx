import { Component, useEffect, type ComponentType, type ReactNode } from 'react'
import { HashRouter, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import DemoBandeau from './ui/DemoBandeau'
import Mascotte from './ui/mascotte/Mascotte'

type Feature = { default: ComponentType; meta: { path: string; label: string; order?: number; nav?: boolean } }

// Chaque zone ajoute sa page en créant src/features/<zone>/index.tsx :
// elle apparaît ici toute seule, personne ne modifie ce fichier partagé.
// ponytail: chargement groupé de toutes les pages, passer à un glob paresseux si le poids compte pour un défi.
const features = Object.values(
  import.meta.glob<Feature>('./features/*/index.tsx', { eager: true }),
)
  .filter((f) => f.meta)
  .sort((a, b) => (a.meta.order ?? 99) - (b.meta.order ?? 99))

const onglets = features.filter((f) => f.meta.nav !== false)

/** L'onglet central, mis en avant : la photo de la plage est le cœur de l'appli. */
const CENTRE = '/session'

const trait = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const ICONES: Record<string, ReactNode> = {
  '/': (
    <>
      <path d="M2 10c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3" />
      <path d="M2 16.5c2.5 0 2.5-3 5-3s2.5 3 5 3 2.5-3 5-3 2.5 3 5 3" />
    </>
  ),
  '/figures': <path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8z" />,
  '/session': (
    <>
      <path d="M4 8h3l1.5-2.5h7L17 8h3a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
      <circle cx="12" cy="13.5" r="3.5" />
    </>
  ),
  '/musee': (
    <>
      <path d="m3 9 9-5 9 5" />
      <path d="M5.5 9.5v7M10 9.5v7M14 9.5v7M18.5 9.5v7" />
      <path d="M3 20h18" />
    </>
  ),
  '/surfrider': <path d="M5 20v-6M12 20V5M19 20v-10" strokeWidth={2.6} />,
}

function Icone({ path, taille = 24 }: { path: string; taille?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={taille} height={taille} aria-hidden="true" {...trait}>
      {ICONES[path] ?? <circle cx="12" cy="12" r="4" />}
    </svg>
  )
}

/** Barre d'onglets flottante en verre : le contenu défile dessous. */
function Onglets() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <nav
        aria-label="Navigation principale"
        className="verre pointer-events-auto mx-auto grid h-16 max-w-md items-center rounded-full px-2 shadow-flottant"
        style={{ gridTemplateColumns: `repeat(${onglets.length}, minmax(0, 1fr))` }}
      >
        {onglets.map((f) =>
          f.meta.path === CENTRE ? (
            <NavLink
              key={f.meta.path}
              to={f.meta.path}
              viewTransition
              aria-label={`${f.meta.label} : prendre la plage en photo`}
              className="mx-auto -mt-7 grid size-16 place-items-center rounded-full bg-linear-to-b from-vague to-ocean text-white shadow-[0_10px_24px_-6px_rgb(3_105_161/0.7)] ring-4 ring-ecume transition-transform duration-100 ease-out active:scale-95 aria-[current=page]:from-ocean aria-[current=page]:to-abysse"
            >
              <Icone path={f.meta.path} taille={28} />
            </NavLink>
          ) : (
            <NavLink
              key={f.meta.path}
              to={f.meta.path}
              end
              viewTransition
              className="group flex h-full flex-col items-center justify-center gap-0.5 rounded-full text-[0.6875rem] font-semibold text-abysse/70 transition-transform duration-100 ease-out active:scale-95 aria-[current=page]:text-ocean"
            >
              <span className="grid h-7 w-12 place-items-center rounded-full transition-colors group-aria-[current=page]:bg-ocean/12">
                <Icone path={f.meta.path} taille={22} />
              </span>
              {f.meta.label}
            </NavLink>
          ),
        )}
      </nav>
    </div>
  )
}

const TITRE = document.title

/** Le titre de l'onglet suit la page, pour les lecteurs d'écran et l'historique. */
function TitreDePage() {
  const { pathname } = useLocation()
  useEffect(() => {
    const f = features.find((x) => x.meta.path === pathname)
    document.title = f && pathname !== '/' ? `${f.meta.label}, Écume` : TITRE
  }, [pathname])
  return null
}

/** Dernier filet : si une page plante, on propose de repartir au lieu d'un écran blanc. */
class Garde extends Component<{ children: ReactNode }, { casse: boolean }> {
  state = { casse: false }
  static getDerivedStateFromError() {
    return { casse: true }
  }
  render() {
    if (!this.state.casse) return this.props.children
    return (
      <div role="alert" className="card mt-10 space-y-3 text-center">
        <h1 className="sous-titre">Cette page a bu la tasse</h1>
        <p className="text-abysse/80">Tes sessions sont gardées. Recharge, ou reviens à ton spot.</p>
        <button type="button" className="btn btn-primary w-full" onClick={() => location.reload()}>
          Recharger
        </button>
        <button
          type="button"
          className="btn btn-secondary w-full"
          onClick={() => {
            location.hash = '#/'
            location.reload()
          }}
        >
          Revenir à mon spot
        </button>
      </div>
    )
  }
}

// HashRouter : le site marche sur n'importe quel hébergement statique, même dans un sous-dossier.
export default function App() {
  return (
    <HashRouter>
      <a
        href="#contenu"
        // Sous HashRouter, suivre l'ancre changerait de page : on déplace seulement le focus.
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('contenu')?.focus()
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:font-semibold"
      >
        Aller au contenu
      </a>
      <DemoBandeau />
      <TitreDePage />
      <main id="contenu" tabIndex={-1} className="outline-none mx-auto min-h-svh max-w-xl px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-36">
        <Garde>
          <Routes>
            {features.map((f) => (
              <Route key={f.meta.path} path={f.meta.path} element={<f.default />} />
            ))}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Garde>
        <footer className="mt-10 text-center text-sm text-abysse/70">
          Tes sessions aident Surfrider Foundation Europe à surveiller la qualité de l'eau toute l'année.
          <br />
          Nuit de l'Info 2026.
        </footer>
      </main>
      <Onglets />
      <Mascotte />
    </HashRouter>
  )
}
