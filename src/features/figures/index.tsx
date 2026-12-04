import { useRef, useState, type KeyboardEvent } from 'react'
import type { Sport } from '../../ui/api'
import { f, useMeteo } from '../../ui/meteo'
import { prefs, SPORT_LABELS } from '../../ui/prefs'
import { FIGURES, NIVEAUX, TRACES, faisable, titre, type Figure, type Verdict } from './figures'

export const meta = { path: '/figures', label: 'Figures', order: 1 }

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
    <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-ecume">
      <svg
        viewBox="0 0 48 48"
        width="36"
        height="36"
        aria-hidden="true"
        className="text-ocean"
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
    </span>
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
    if (!fait) navigator.vibrate?.(10)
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
        <h1 className="titre">Tes figures</h1>
        <p className="mt-2 text-lg text-abysse/80">Coche celles que tu as réussies, Écume te dit lesquelles ont leur chance aujourd’hui.</p>
      </section>

      <section className="space-y-3 rounded-[1.75rem] bg-abysse p-5 text-white shadow-flottant" aria-labelledby="score-titre">
        <p className="text-sm font-semibold uppercase tracking-wide text-white/80">Ton titre</p>
        <h2 id="score-titre" className="text-or-1 font-display font-black leading-tight text-balance">{titre(n)}</h2>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={TOTAL}
          aria-valuenow={n}
          aria-label="Figures réussies"
          className="h-4 overflow-hidden rounded-full bg-white/20"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-vague to-lagon transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${(n / TOTAL) * 100}%` }}
          />
        </div>
        <p className="font-semibold tabular-nums">{n} {n > 1 ? 'figures' : 'figure'} sur {TOTAL}</p>
        <p role="status" aria-live="polite" className="min-h-6 font-semibold text-white">
          {message && <span key={message} className="inline-block animate-apparait">{message}</span>}
        </p>
      </section>

      <div role="tablist" aria-label="Sport" className="grid grid-cols-3 gap-1 rounded-full bg-abysse/5 p-1" onKeyDown={clavier}>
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
            className={`puce px-2 ${sport === s ? '' : 'bg-transparent shadow-none'}`}
          >
            {SPORT_LABELS[s]}
          </button>
        ))}
      </div>

      {SPORTS.map((s) => (
        <div key={s} role="tabpanel" id={`panneau-${s}`} aria-labelledby={`onglet-${s}`} hidden={sport !== s} className="space-y-4">
          {conditions && sport === s && <p className="font-semibold text-abysse/80">{conditions}</p>}
          <ul className="grid gap-4 sm:grid-cols-2">
            {FIGURES[s].map((fig) => {
              const v = m ? faisable(fig, m) : null
              const fait = reussies.includes(fig.id)
              return (
                <li key={fig.id} className={`card group flex flex-col gap-4 p-6 ${fait ? 'ring-2 ring-algue' : ''}`}>
                  <div className="flex items-start gap-4">
                    <Pictogramme trace={fig.trace} />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-xl font-bold leading-tight">{fig.nom}</h3>
                      <p className="text-sm text-abysse/70">{NIVEAUX[fig.niveau]}</p>
                    </div>
                    {v && <span className={`${BADGES[v].classe} shrink-0 whitespace-nowrap`}>{BADGES[v].texte}</span>}
                  </div>
                  <p className="text-abysse/90">{fig.comment}</p>
                  <p className="text-sm italic text-abysse/70">{fig.humour}</p>
                  <button
                    type="button"
                    aria-pressed={fait}
                    onClick={() => basculer(fig)}
                    className={`btn mt-auto w-full ${fait ? 'btn-sombre' : 'btn-secondary'}`}
                  >
                    {fait ? (
                      <>
                        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                        Réussie
                      </>
                    ) : (
                      'Je l’ai réussie'
                    )}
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
