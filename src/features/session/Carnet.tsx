import { prefs, SPORT_LABELS, type Sortie } from '../../ui/prefs'

const SEMAINE = 6048e5

/** Numéro de semaine (lundi à dimanche, heure locale), pour compter les semaines d'affilée. */
function semaine(d: Date): number {
  // Le 1er janvier 1970 était un jeudi : on décale de 3 jours pour que la semaine commence le lundi.
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4 + 3 * 864e5) / SEMAINE)
}

/** Semaines consécutives avec au moins une session, en comptant celle en cours ou la précédente. */
function serie(sorties: Sortie[], maintenant = new Date()): number {
  const vues = new Set(sorties.map((s) => semaine(new Date(s.fin))))
  let w = semaine(maintenant)
  if (!vues.has(w)) w--
  let n = 0
  while (vues.has(w - n)) n++
  return n
}

function duree(min: number): string {
  if (min < 60) return `${min} min`
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`
}

function etat(delta: number | null): { classe: string; mot: string } | null {
  if (delta === null) return null
  if (delta >= 5) return { classe: 'badge-danger', mot: 'Plus sale' }
  if (delta <= -5) return { classe: 'badge-ok', mot: 'Plus propre' }
  return { classe: 'badge-neutre', mot: 'Pareille' }
}

/** Carnet personnel d'après-session : ce que les applis de course font pour le running, ici pour la glisse. */
export default function Carnet() {
  const sorties = prefs.carnet()

  if (!sorties.length)
    return (
      <section aria-labelledby="carnet-titre" className="card space-y-1">
        <h2 id="carnet-titre" className="sous-titre">Ton carnet de glisse</h2>
        <p className="text-abysse/80">
          Il se remplit tout seul après ta première session : temps dans l'eau, semaines d'affilée, et l'état dans
          lequel tu as laissé la plage.
        </p>
      </section>
    )

  const total = sorties.reduce((t, s) => t + (s.min ?? 0), 0)
  const semaines = serie(sorties)
  const chiffres = [
    [String(sorties.length), sorties.length > 1 ? 'sessions' : 'session'],
    [duree(total), "dans l'eau"],
    [String(semaines), semaines > 1 ? "semaines d'affilée" : "semaine d'affilée"],
  ]

  return (
    <section aria-labelledby="carnet-titre" className="space-y-3">
      <h2 id="carnet-titre" className="sous-titre">Ton carnet de glisse</h2>
      <dl className="grid grid-cols-3 gap-2">
        {chiffres.map(([valeur, nom]) => (
          <div key={nom} className="card flex flex-col-reverse justify-end !p-3 text-center">
            <dt className="text-xs font-semibold text-abysse/75">{nom}</dt>
            <dd className="font-display text-or-1 leading-tight font-black tabular-nums">{valeur}</dd>
          </div>
        ))}
      </dl>
      <ul className="card divide-y divide-abysse/10 !py-1">
        {sorties.slice(0, 5).map((s) => {
          const e = etat(s.delta)
          return (
            <li key={s.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {SPORT_LABELS[s.sport] ?? 'Session'} à {s.spot}
                </p>
                <p className="text-sm text-abysse/75">
                  {new Date(s.fin).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                  {s.min === null ? '' : s.min < 1 ? ", moins d'une minute" : `, ${duree(s.min)}`}
                </p>
              </div>
              {e ? <span className={`${e.classe} shrink-0`}>{e.mot}</span> : null}
            </li>
          )
        })}
      </ul>
      <p className="text-sm text-abysse/75">Ton carnet reste dans ce navigateur, sans compte.</p>
    </section>
  )
}
