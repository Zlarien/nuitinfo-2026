import { useRef, useState, type KeyboardEvent } from 'react'
import type { Sport } from '../../ui/api'
import { f, useMeteo } from '../../ui/meteo'
import { prefs, SPORT_LABELS } from '../../ui/prefs'
import { FIGURES, NIVEAUX, TRACES, faisable, titre, type Figure, type Verdict } from './figures'

export const meta = { path: '/figures', label: 'Figures', order: 2.5 }

const SPORTS = Object.keys(SPORT_LABELS) as Sport[]
const TOTAL = SPORTS.reduce((n, s) => n + FIGURES[s].length, 0)
const IDS = new Set(SPORTS.flatMap((s) => FIGURES[s].map((g) => g.id)))

const BADGES: Record<Verdict, { classe: string; texte: string }> = {
  ok: { classe: 'badge-ok', texte: 'Faisable aujourd’hui' },
  limite: { classe: 'badge-warn', texte: 'Limite' },
  non: { classe: 'badge-danger', texte: 'Pas aujourd’hui' },
}

function lire(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem('figures-reussies') ?? '[]')
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && IDS.has(x)) : []
  } catch {
    return []
  }
}

function ecrire(ids: string[]) {
  try {
    localStorage.setItem('figures-reussies', JSON.stringify(ids))
  } catch {
    /* navigation privée : on joue sans mémoriser */
  }
}

function Pictogramme({ trace }: { trace: Figure['trace'] }) {
  const d = TRACES[trace]
  return (
    <svg
      viewBox="0 0 48 48"
      width="48"
      height="48"
      aria-hidden="true"
      className="shrink-0 text-ocean"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} opacity="0.45" />
      <path
        d={d}
        pathLength="1"
        className="transition-[stroke-dashoffset] duration-700 [stroke-dasharray:1] [stroke-dashoffset:1] group-focus-within:[stroke-dashoffset:0] group-hover:[stroke-dashoffset:0] motion-reduce:transition-none"
      />
    </svg>
  )
}

export default function Figures() {
  const [sport, setSport] = useState<Sport>(prefs.sport)
  const [reussies, setReussies] = useState<string[]>(lire)
  const [message, setMessage] = useState('')
  const onglets = useRef<Record<string, HTMLButtonElement | null>>({})
  const spot = prefs.spot()
  const { data } = useMeteo(spot.lat, spot.lon)
  const m = data?.maintenant ?? null

  const choisir = (s: Sport, focus = false) => {
    setSport(s)
    prefs.setSport(s)
    if (focus) onglets.current[s]?.focus()
  }

  const clavier = (e: KeyboardEvent) => {
    const i = SPORTS.indexOf(sport)
    const cible =
      e.key === 'ArrowRight' ? SPORTS[(i + 1) % SPORTS.length]
      : e.key === 'ArrowLeft' ? SPORTS[(i + SPORTS.length - 1) % SPORTS.length]
      : e.key === 'Home' ? SPORTS[0]
      : e.key === 'End' ? SPORTS[SPORTS.length - 1]
      : null
    if (cible) {
      e.preventDefault()
      choisir(cible, true)
    }
  }

  const basculer = (fig: Figure) => {
    const fait = reussies.includes(fig.id)
    const suite = fait ? reussies.filter((x) => x !== fig.id) : [...reussies, fig.id]
    setReussies(suite)
    ecrire(suite)
    setMessage(fait ? `${fig.nom} retirée de ta liste. Elle t’attend.` : `${fig.nom} validée, bravo !`)
  }

  const n = reussies.length
  const conditions = m
    ? sport === 'surf'
      ? `Houle ${f(m.houle)} m, ${f(m.periode, 0)} s à ${spot.name}`
      : `Vent ${f(m.vent, 0)} nœuds, rafales ${f(m.rafales, 0)} à ${spot.name}`
    : null

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-3xl font-black leading-tight sm:text-4xl">Tes figures</h1>
        <p className="mt-2 text-lg">Coche celles que tu as réussies, Écume te dit lesquelles ont leur chance aujourd’hui.</p>
      </section>

      <section className="card space-y-2" aria-labelledby="score-titre">
        <p className="text-sm font-semibold text-abysse/70">Ton titre</p>
        <h2 id="score-titre" className="text-2xl font-bold">{titre(n)}</h2>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={TOTAL}
          aria-valuenow={n}
          aria-label="Figures réussies"
          className="h-3 overflow-hidden rounded-full bg-ocean/15"
        >
          <div className="h-full rounded-full bg-ocean transition-[width] motion-reduce:transition-none" style={{ width: `${(n / TOTAL) * 100}%` }} />
        </div>
        <p>{n} {n > 1 ? 'figures' : 'figure'} sur {TOTAL}</p>
        <p role="status" aria-live="polite" className="min-h-6 font-semibold text-algue">
          {message && <span key={message} className="inline-block animate-apparait">{message}</span>}
        </p>
      </section>

      <div role="tablist" aria-label="Sport" className="grid grid-cols-3 gap-2" onKeyDown={clavier}>
        {SPORTS.map((s) => (
          <button
            key={s}
            ref={(el) => { onglets.current[s] = el }}
            id={`onglet-${s}`}
            type="button"
            role="tab"
            aria-selected={sport === s}
            aria-controls={`panneau-${s}`}
            tabIndex={sport === s ? 0 : -1}
            onClick={() => choisir(s)}
            className={`btn px-2 ${sport === s ? 'btn-primary' : 'btn-secondary'}`}
          >
            {SPORT_LABELS[s]}
          </button>
        ))}
      </div>

      {SPORTS.map((s) => (
        <div key={s} role="tabpanel" id={`panneau-${s}`} aria-labelledby={`onglet-${s}`} hidden={sport !== s} className="space-y-4">
          {conditions && sport === s && <p className="font-semibold">{conditions}</p>}
          <ul className="grid gap-4 sm:grid-cols-2">
            {FIGURES[s].map((fig) => {
              const v = m ? faisable(fig, m) : null
              const fait = reussies.includes(fig.id)
              return (
                <li key={fig.id} className="card group space-y-3">
                  <div className="flex items-start gap-3">
                    <Pictogramme trace={fig.trace} />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xl font-bold">{fig.nom}</h3>
                      <p className="text-sm font-semibold text-abysse/70">{NIVEAUX[fig.niveau]}</p>
                    </div>
                  </div>
                  {v && <span className={`${BADGES[v].classe} inline-block`}>{BADGES[v].texte}</span>}
                  <p>{fig.comment}</p>
                  <p className="italic text-abysse/80">{fig.humour}</p>
                  <button type="button" aria-pressed={fait} onClick={() => basculer(fig)} className={`btn w-full ${fait ? 'btn-primary' : 'btn-secondary'}`}>
                    {fait ? 'Réussie, bravo' : 'Je l’ai réussie'}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}
