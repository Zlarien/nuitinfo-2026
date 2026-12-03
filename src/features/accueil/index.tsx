import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, type Sport } from '../../ui/api'
import { prefs, SPORT_LABELS } from '../../ui/prefs'
import { SPOTS } from '../../ui/spots'

export const meta = { path: '/', label: 'Accueil', order: 0 }

const SPORT_HINTS: Record<Sport, string> = {
  surf: 'La houle compte le plus',
  kite: 'Le vent compte le plus',
  windsurf: 'Le vent compte le plus',
}

const SYMPTOMES = ['Otite', 'Gastro', 'Irritation de la peau', 'Yeux irrités', 'Autre']

function lire<T>(cle: string, defaut: T): T {
  try {
    return JSON.parse(localStorage.getItem(cle) ?? '') ?? defaut
  } catch {
    return defaut
  }
}

/** Session finie il y a plus de 24 h et moins de 7 jours, pas encore demandée (ou forcée par ?symptomes=1). */
function sessionASuivre(force: boolean): { id: number; fin: string } | null {
  const d = lire<{ id?: number; fin?: string } | null>('derniere-session', null)
  if (!d || typeof d.id !== 'number' || !d.fin) return null
  if (force) return { id: d.id, fin: d.fin }
  if (lire<number[]>('symptomes-demandes', []).includes(d.id)) return null
  const age = Date.now() - new Date(d.fin).getTime()
  return age > 864e5 && age < 7 * 864e5 ? { id: d.id, fin: d.fin } : null
}

function CarteSymptomes({ cible, onFini }: { cible: { id: number; fin: string }; onFini: () => void }) {
  const [choix, setChoix] = useState<string[]>([])
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const jour = new Date(cible.fin).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })

  async function envoyer(symptoms: string[]) {
    setEnvoi(true)
    setErreur(null)
    try {
      await api.updateSession(cible.id, { symptoms })
      try {
        localStorage.setItem('symptomes-demandes', JSON.stringify([...lire<number[]>('symptomes-demandes', []), cible.id]))
      } catch {
        /* stockage indisponible */
      }
      onFini()
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "L'envoi a échoué.")
      setEnvoi(false)
    }
  }

  return (
    <section className="card animate-apparait space-y-3" aria-labelledby="symptomes-titre">
      <h2 id="symptomes-titre" className="text-xl font-bold">Ta session du {jour} : tout va bien ?</h2>
      <p>Réponse anonyme : elle aide Surfrider à relier baignade et maladies. Tu peux cocher plusieurs réponses.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" disabled={envoi} onClick={() => envoyer([])}>
          Rien à signaler
        </button>
        {SYMPTOMES.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={choix.includes(s)}
            className={`btn !min-h-12 ${choix.includes(s) ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setChoix(choix.includes(s) ? choix.filter((x) => x !== s) : [...choix, s])}
          >
            {s}
          </button>
        ))}
      </div>
      {erreur ? (
        <p role="alert" className="font-semibold text-alerte">{erreur}</p>
      ) : null}
      {choix.length ? (
        <button type="button" className="btn btn-primary w-full" disabled={envoi} onClick={() => envoyer(choix)}>
          {erreur ? 'Réessayer' : 'Envoyer'}
        </button>
      ) : null}
    </section>
  )
}

export default function Accueil() {
  const [params] = useSearchParams()
  const [cible, setCible] = useState(() => sessionASuivre(params.get('symptomes') === '1'))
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

      {cible ? <CarteSymptomes cible={cible} onFini={() => setCible(null)} /> : null}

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
