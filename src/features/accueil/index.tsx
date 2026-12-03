import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Sport } from '../../ui/api'
import { prefs, SPORT_LABELS } from '../../ui/prefs'
import { SPOTS } from '../../ui/spots'

export const meta = { path: '/', label: 'Accueil', order: 0 }

const SPORT_HINTS: Record<Sport, string> = {
  surf: 'La houle compte le plus',
  kite: 'Le vent compte le plus',
  windsurf: 'Le vent compte le plus',
}

export default function Accueil() {
  const [sport, setSport] = useState<Sport>(prefs.sport)
  const [spot, setSpot] = useState(() => prefs.spot().id)
  const [pseudo, setPseudo] = useState(() => (prefs.pseudo() === 'anonyme' ? '' : prefs.pseudo()))

  const chooseSport = (s: Sport) => {
    setSport(s)
    prefs.setSport(s)
  }

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-3xl font-black leading-tight sm:text-4xl">Tu vas à l'eau ?</h1>
        <p className="mt-2 text-lg">
          Écume te dit si ça vaut le coup, prend une photo de la plage avant et après ta session, et transmet tout à
          Surfrider pour surveiller la qualité de l'eau toute l'année. Deux taps, pas de formulaire.
        </p>
      </section>

      <section className="card space-y-3" aria-labelledby="sport-titre">
        <h2 id="sport-titre" className="text-xl font-bold">1. Ton sport</h2>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-labelledby="sport-titre">
          {(Object.keys(SPORT_LABELS) as Sport[]).map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={sport === s}
              onClick={() => chooseSport(s)}
              className={`btn ${sport === s ? 'btn-primary' : 'btn-secondary'}`}
            >
              {SPORT_LABELS[s]}
            </button>
          ))}
        </div>
        <p className="text-abysse/80">{SPORT_HINTS[sport]}.</p>
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">
          <label htmlFor="spot">2. Ton spot</label>
        </h2>
        <select
          id="spot"
          value={spot}
          onChange={(e) => {
            setSpot(e.target.value)
            prefs.setSpot(e.target.value)
          }}
          className="min-h-12 w-full rounded-2xl border-2 border-ocean bg-white px-4 text-lg"
        >
          {SPOTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}, {s.city}
            </option>
          ))}
        </select>
        <label htmlFor="pseudo" className="block font-semibold">
          Ton pseudo <span className="font-normal text-abysse/70">(facultatif, pas de compte)</span>
        </label>
        <input
          id="pseudo"
          value={pseudo}
          maxLength={40}
          autoComplete="nickname"
          onChange={(e) => {
            setPseudo(e.target.value)
            prefs.setPseudo(e.target.value)
          }}
          placeholder="anonyme"
          className="min-h-12 w-full rounded-2xl border-2 border-ocean/40 bg-white px-4 text-lg"
        />
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <Link to="/conditions" className="btn btn-secondary">
          Voir les conditions
        </Link>
        <Link to="/session" className="btn btn-primary">
          Je me mets à l'eau
        </Link>
      </section>
    </div>
  )
}
