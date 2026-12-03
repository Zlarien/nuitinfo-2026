import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { calculerVerdict, direction, f, useMeteo, type Niveau } from '../../ui/meteo'
import { prefs, SPORT_LABELS } from '../../ui/prefs'
import AlerteSante from './AlerteSante'

export const meta = { path: '/conditions', label: 'Conditions', order: 1 }

const BADGE: Record<Niveau, string> = { ok: 'badge-ok', moyen: 'badge-warn', non: 'badge-danger' }

export default function Conditions() {
  const sport = prefs.sport()
  const spot = prefs.spot()
  const [params] = useSearchParams()
  const forcePluie = params.get('pluie') === '1'
  const [essai, setEssai] = useState(0)
  const { data, erreur } = useMeteo(spot.lat, spot.lon, essai)
  const reessayer = () => setEssai((n) => n + 1)

  const v = data ? calculerVerdict(sport, data.maintenant) : null
  const m = data?.maintenant

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-3xl font-black leading-tight">Conditions à {spot.name}</h1>
        <p className="mt-1 text-lg">
          {spot.city}, pour le {SPORT_LABELS[sport].toLowerCase()}.{' '}
          <Link to="/" className="font-semibold text-ocean underline">
            Changer de spot ou de sport
          </Link>
        </p>
      </section>

      {erreur && (
        <section className="card space-y-3" role="alert">
          <h2 className="text-xl font-bold">L'océan ne répond pas</h2>
          <p>Je n'ai pas réussi à récupérer la météo. Vérifie ta connexion et réessaie.</p>
          <button type="button" className="btn btn-primary" onClick={reessayer}>
            Réessayer
          </button>
        </section>
      )}

      {!data && !erreur && (
        <p className="card text-lg" role="status">
          Je regarde l'océan…
        </p>
      )}

      {data && m && v && (
        <>
          <section className="card space-y-2" aria-labelledby="verdict-titre">
            <h2 id="verdict-titre" className="text-xl font-bold">
              Le verdict
            </h2>
            <div aria-live="polite" className="space-y-2">
              <span className={BADGE[v.niveau]}>{v.badge}</span>
              <p className="text-xl font-semibold">{v.phrase}</p>
            </div>
          </section>

          <AlerteSante mm={data.pluie48} force={forcePluie} />

          <section aria-labelledby="chiffres-titre" className="space-y-3">
            <h2 id="chiffres-titre" className="text-xl font-bold">
              En ce moment
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <Carte titre="Houle" valeur={m.houle === null ? 'n/a' : `${f(m.houle)} m`} />
              <Carte titre="Période" valeur={m.periode === null ? 'n/a' : `${f(m.periode, 0)} s`} />
              <Carte
                titre="Vent"
                valeur={m.vent === null ? 'n/a' : `${f(m.vent, 0)} nœuds ${direction(m.dir)}`}
                detail={m.rafales === null ? undefined : `rafales ${f(m.rafales, 0)} nœuds`}
              />
              <Carte
                titre={data.eau !== null ? "Température de l'eau" : "Température de l'air"}
                valeur={`${f(data.eau !== null ? data.eau : data.air, 0)} °C`}
                detail={data.eau !== null && data.air !== null ? `air ${f(data.air, 0)} °C` : undefined}
              />
            </div>
          </section>

          <section aria-labelledby="heures-titre" className="space-y-3">
            <h2 id="heures-titre" className="text-xl font-bold">
              Les prochaines heures
            </h2>
            <ul className="space-y-2">
              {data.prochains.map((c) => (
                <li key={c.heure} className="card flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
                  <span className="font-bold">{c.heure.slice(11, 13)} h</span>
                  <span>
                    Houle {c.houle === null ? 'n/a' : `${f(c.houle)} m`}, {c.periode === null ? 'n/a' : `${f(c.periode, 0)} s`}
                  </span>
                  <span>Vent {c.vent === null ? 'n/a' : `${f(c.vent, 0)} nœuds ${direction(c.dir)}`}</span>
                </li>
              ))}
            </ul>
          </section>

          <p className="text-sm text-abysse/80">
            Prévisions Open-Meteo. Elles ne disent rien de la qualité de l'eau : fie-toi toujours à ton œil et aux panneaux de
            la plage.
          </p>
        </>
      )}
    </div>
  )
}

function Carte({ titre, valeur, detail }: { titre: string; valeur: string; detail?: string }) {
  return (
    <div className="card">
      <h3 className="text-sm font-semibold text-abysse/80">{titre}</h3>
      <p className="mt-1 text-2xl font-black">{valeur}</p>
      {detail && <p className="text-abysse/80">{detail}</p>}
    </div>
  )
}
