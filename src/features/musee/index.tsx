import { Fragment, useEffect, useState, type KeyboardEvent } from 'react'
import { crier } from '../../ui/mascotte/crier'
import { PIECES, ajouterAuMusee, lireMusee, totalMusee } from '../../ui/musee'
import Dessin from './dessins'

export const meta = { path: '/musee', label: 'Musée', order: 3 }

/** Nombre de colonnes de la grille (2, puis 3 à partir de sm), pour glisser le cartel sous la bonne rangée. */
function useColonnes() {
  const requete = '(min-width: 640px)'
  const [large, setLarge] = useState(() => window.matchMedia(requete).matches)
  useEffect(() => {
    const m = window.matchMedia(requete)
    const maj = () => setLarge(m.matches)
    m.addEventListener('change', maj)
    return () => m.removeEventListener('change', maj)
  }, [])
  return large ? 3 : 2
}

export default function Musee() {
  const [collection, setCollection] = useState(lireMusee)
  const [ouvert, setOuvert] = useState<string | null>(null)
  const [nouveau, setNouveau] = useState<string | null>(null)
  const colonnes = useColonnes()

  const total = totalMusee(collection)
  const distinctes = PIECES.filter((p) => collection[p.id]).length
  const indexOuvert = PIECES.findIndex((p) => p.id === ouvert)
  const finDeRangee = indexOuvert < 0 ? -1 : Math.min(PIECES.length - 1, (Math.floor(indexOuvert / colonnes) + 1) * colonnes - 1)

  function ramasser(id: string) {
    setCollection(ajouterAuMusee([id]))
    setNouveau(id)
    navigator.vibrate?.(10)
    crier('succes', 'Un de moins dans l’océan. Bien joué !')
  }

  function echap(e: KeyboardEvent) {
    if (e.key === 'Escape' && ouvert) {
      setOuvert(null)
      document.getElementById(`vitrine-${ouvert}`)?.focus()
    }
  }

  return (
    <div className="space-y-6" onKeyDown={echap}>
      <header className="space-y-3 text-balance">
        <h1 className="titre">Le musée de la laisse de mer</h1>
        <p className="text-lg text-abysse/80">
          Chaque déchet que tu ramasses sur le sable entre ici, au lieu de traîner des années dans l’océan. La laisse de mer, c’est la ligne d’algues et de déchets que la marée dépose sur le sable.
        </p>
      </header>

      <section aria-label="Ta collection" aria-live="polite" className="rounded-[1.75rem] bg-abysse p-5 text-white shadow-flottant">
        <p className="text-or-2 font-display leading-none font-black text-white tabular-nums">{total}</p>
        <p className="mt-2 font-semibold">{total === 1 ? 'déchet sorti de l’océan' : 'déchets sortis de l’océan'}</p>
        <p className="text-white/85">
          {distinctes} {distinctes > 1 ? 'pièces' : 'pièce'} sur {PIECES.length} dans ta collection
        </p>
        {total === 0 && <p className="mt-3 text-white/85">Ouvre une vitrine pour découvrir sa pièce.</p>}
      </section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {PIECES.map((p, i) => {
          const n = collection[p.id] ?? 0
          const estOuvert = ouvert === p.id
          return (
            <Fragment key={p.id}>
              <button
                id={`vitrine-${p.id}`}
                type="button"
                aria-expanded={estOuvert}
                aria-controls={`cartel-${p.id}`}
                onClick={() => setOuvert(estOuvert ? null : p.id)}
                className={`relative flex min-h-11 cursor-pointer flex-col items-center gap-2 rounded-[1.75rem] bg-white p-3 text-center shadow-carte transition-transform duration-100 ease-out active:scale-[0.97] ${estOuvert ? 'ring-2 ring-ocean' : ''}`}
              >
                <span className={`block aspect-square w-full max-w-32 ${n ? '' : 'opacity-40 grayscale'}`}>
                  <Dessin id={p.id} />
                </span>
                <span className="text-sm font-semibold">{p.nom}</span>
                <span className="text-sm text-abysse/80">{n ? 'Dans ta collection' : 'Pas encore dans ta collection'}</span>
                {n > 0 && (
                  <span
                    key={nouveau === p.id ? n : 'fixe'}
                    className={`absolute top-2 right-2 rounded-full bg-ocean px-2.5 py-0.5 text-sm font-bold text-white tabular-nums ${nouveau === p.id ? 'animate-apparait' : ''}`}
                  >
                    <span className="sr-only">Ramassé </span>×{n}
                  </span>
                )}
              </button>
              {i === finDeRangee && ouvert && <Cartel key={ouvert} id={ouvert} onRamasser={ramasser} />}
            </Fragment>
          )
        })}
      </div>

      <footer className="space-y-2 text-sm text-abysse/80">
        <p>Durées : ordres de grandeur couramment cités (NOAA, ADEME). En mer, le plastique ne disparaît pas, il se fragmente.</p>
        <p>Tes ramassages déclarés en fin de session partent à Surfrider avec ta fiche.</p>
      </footer>
    </div>
  )
}

// Référence stable : le cartel prend le focus à l'ouverture, pas à chaque rendu.
const focaliser = (el: HTMLElement | null) => {
  el?.focus()
}

function Cartel({ id, onRamasser }: { id: string; onRamasser: (id: string) => void }) {
  const p = PIECES.find((x) => x.id === id)
  if (!p) return null
  return (
    <section ref={focaliser} tabIndex={-1} id={`cartel-${p.id}`} aria-label={`Cartel : ${p.nom}`} className="card animate-apparait col-span-full space-y-3">
      <h2 className="sous-titre">{p.nom}</h2>
      <p className="text-lg leading-snug italic text-abysse/85">{p.cartel}</p>
      <p className="rounded-2xl bg-sable px-4 py-3">
        Durée d’exposition prévue dans l’océan : <strong className="font-display text-lg">{p.duree}</strong>
      </p>
      <p>{p.fait}</p>
      <button type="button" className="btn btn-primary w-full" onClick={() => onRamasser(p.id)}>
        J’en ai ramassé un
      </button>
    </section>
  )
}
