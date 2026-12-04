import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, type Session, type Sport } from '../../ui/api'
import { SPORT_LABELS } from '../../ui/prefs'
import { SPOTS } from '../../ui/spots'
import { computeStats, type Compte, type SpotStat } from './stats'

export const meta = { path: '/surfrider', label: 'Impact', order: 4 }

// Tracé approximatif de la côte (lat, lon), du pays basque à la pointe de Grave. Pas un relevé.
const COAST: [number, number][] = [
  [43.37, -1.79], [43.48, -1.56], [43.64, -1.44], [43.9, -1.43], [44.21, -1.29],
  [44.6, -1.25], [45.0, -1.2], [45.3, -1.12], [45.57, -1.06],
]
const SCALE = 120
const LAT0 = 45.6
const LON0 = -2.3
const px = (lat: number, lon: number): [number, number] => [
  (lon - LON0) * Math.cos((44.5 * Math.PI) / 180) * SCALE,
  (LAT0 - lat) * SCALE,
]
const coastPts = COAST.map(([a, o]) => px(a, o))
const W = 130
const H = (LAT0 - 43.2) * SCALE
const land = `M${coastPts.map((p) => p.join(',')).join(' L')} L${W},${coastPts[coastPts.length - 1][1]} L${W},${coastPts[0][1]} Z`

const scoreColor = (s: number | null) => (s === null ? '#6b7280' : s < 30 ? '#136b3a' : s < 60 ? '#b4410e' : '#a51d1d')
const scoreWord = (s: number | null) =>
  s === null ? 'sans donnée' : s < 30 ? 'plutôt propre' : s < 60 ? 'à surveiller' : 'très chargé'
const fmtNum = (n: number | null) => (n === null ? 'n.c.' : n.toLocaleString('fr-FR'))
const fmtDelta = (d: number | null) => (d === null ? 'n.c.' : `${d > 0 ? '+' : ''}${d.toLocaleString('fr-FR')} pts`)
// Moins d'une heure : on affiche les minutes, sinon « 0 h ».
const fmtDuree = (min: number) => (min < 60 ? `${min} min` : `${(Math.round(min / 6) / 10).toLocaleString('fr-FR')} h`)

const LEGENDE = [
  { couleur: '#136b3a', texte: 'Sous 30' },
  { couleur: '#b4410e', texte: 'De 30 à 60' },
  { couleur: '#a51d1d', texte: 'Au-dessus de 60' },
  { couleur: '#6b7280', texte: 'Sans donnée' },
]
// Anglet et Biarritz sont voisins : leurs étiquettes partent de part et d'autre.
const GAUCHE = new Set(['Anglet'])

function Evolution({ delta }: { delta: number | null }) {
  if (delta === null) return <span className="text-abysse/70">pas de comparaison</span>
  if (delta >= 5) return <span className="badge-danger">Plus sale</span>
  if (delta <= -5) return <span className="badge-ok">Plus propre</span>
  return <span className="badge-neutre">Stable</span>
}

function Carte({ bySpot }: { bySpot: SpotStat[] }) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Carte de la côte atlantique du sud-ouest avec un point par spot, coloré selon le score moyen. La liste ci-dessous donne les mêmes chiffres."
      className="mx-auto h-auto max-h-[26rem] w-full max-w-xs rounded-3xl"
    >
      <defs>
        <linearGradient id="mer" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#bfe9f3" />
          <stop offset="1" stopColor="#e6f6fa" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#mer)" />
      <path d={land} fill="#f6ecd9" />
      <polyline points={coastPts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#0891d1" strokeWidth="1.5" strokeLinejoin="round" />
      <text x="6" y="14" fontSize="7" fontWeight="600" fill="#075e85">Océan Atlantique</text>
      {SPOTS.map((sp) => {
        const st = bySpot.find((b) => b.spot === sp.name)
        const [x, y] = px(sp.lat, sp.lon)
        const n = st?.sessions ?? 0
        const r = 3 + Math.min(n, 10) * 0.35
        const gauche = GAUCHE.has(sp.city)
        const couleur = scoreColor(st?.avgBefore ?? null)
        return (
          <g key={sp.id}>
            <circle cx={x} cy={y} r={r + 3} fill={couleur} opacity="0.22" />
            <circle cx={x} cy={y} r={r} fill={couleur} stroke="#fff" strokeWidth="1.5">
              <title>{`${sp.name}, ${sp.city} : ${n} session${n > 1 ? 's' : ''}, score moyen ${fmtNum(st?.avgBefore ?? null)} (${scoreWord(st?.avgBefore ?? null)})`}</title>
            </circle>
            <text
              x={gauche ? x - r - 5 : x + r + 5}
              y={y + 2.5}
              textAnchor={gauche ? 'end' : 'start'}
              fontSize="6.5"
              fontWeight="700"
              fill="#04263a"
              stroke="#fff"
              strokeWidth="2"
              paintOrder="stroke"
            >
              {sp.city}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function Score({ s }: { s: number | null }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-abysse/5 px-3 py-1 text-sm font-semibold">
      <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: scoreColor(s) }} />
      {fmtNum(s)}, {scoreWord(s)}
    </span>
  )
}

export default function Surfrider() {
  const [sessions, setSessions] = useState<Session[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [essai, setEssai] = useState(0)
  useEffect(() => {
    let vivant = true
    api.listSessions().then(
      (d) => vivant && (setError(null), setSessions(d)),
      (e: Error) => vivant && setError(e.message),
    )
    return () => {
      vivant = false
    }
  }, [essai])
  const load = () => {
    setError(null)
    setSessions(null)
    setEssai((n) => n + 1)
  }

  return (
    <div className="space-y-6">
      <section>
        <h1 className="titre">Ce que tes sessions changent</h1>
        <p className="mt-2 text-lg">Tes photos et tes observations aident Surfrider à suivre l'état des plages toute l'année.</p>
        <p className="mt-2 text-sm text-abysse/70">
          Le score = déchets visibles et aspect de l'eau sur photo (0 propre, 100 très chargé), pas une mesure bactérienne.
        </p>
      </section>

      {error && (
        <div role="alert" className="card space-y-3">
          <p className="font-semibold text-alerte">Impossible de charger les données : {error}</p>
          <button type="button" className="btn btn-secondary w-full" onClick={load}>Réessayer</button>
        </div>
      )}
      {!error && sessions === null && (
        <p role="status" className="card text-center font-semibold text-abysse/70">Chargement des sessions…</p>
      )}
      {sessions?.length === 0 && (
        <div className="card space-y-3">
          <p className="text-lg font-semibold">Aucune session pour l'instant : va à l'eau !</p>
          <Link to="/session" className="btn btn-primary w-full">Démarrer une session</Link>
        </div>
      )}
      {sessions && sessions.length > 0 && <Contenu sessions={sessions} />}
    </div>
  )
}

/** Étiquettes avec leur nombre de sessions, de la plus citée à la moins citée. */
function Pastilles({ items, vide, alerte = false }: { items: Compte[]; vide: string; alerte?: boolean }) {
  if (!items.length) return <p>{vide}</p>
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((x) => (
        <li
          key={x.label}
          className={`inline-flex items-center gap-2 rounded-full py-1 pr-1 pl-3 text-sm font-semibold ${alerte ? 'bg-corail/10 text-corail' : 'bg-ocean/10 text-ocean'}`}
        >
          {x.label[0].toUpperCase() + x.label.slice(1)}
          <span className={`rounded-full px-2 py-0.5 text-white tabular-nums ${alerte ? 'bg-corail' : 'bg-ocean'}`}>
            {x.count}
          </span>
        </li>
      ))}
    </ul>
  )
}

function Contenu({ sessions }: { sessions: Session[] }) {
  const st = computeStats(sessions)
  const maxSport = Math.max(1, ...Object.values(st.bySport))
  const minutes = sessions.reduce((a, s) => a + (s.duration_minutes ?? 0), 0)
  const tiles: [string, string][] = [
    [String(st.sessions), 'sessions'],
    [fmtDuree(minutes), "cumulées dans l'eau"],
    [String(st.photos), 'photos analysées'],
    [fmtNum(st.avgScore), 'score moyen sur 100'],
  ]
  const recent = [...sessions].sort((a, b) => b.started_at.localeCompare(a.started_at)).slice(0, 10)

  return (
    <>
      <section aria-labelledby="chiffres" className="space-y-3">
        <h2 id="chiffres" className="sous-titre">Chiffres clés</h2>
        <ul className="rangee" tabIndex={0} aria-labelledby="chiffres">
          {tiles.map(([v, l]) => (
            <li key={l} className="card min-w-44 shrink-0 snap-start">
              <p className="text-or-2 font-display font-black tabular-nums leading-none text-ocean">{v}</p>
              <p className="mt-2 text-sm text-abysse/80">{l}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="card space-y-3 text-center">
        <p>Toutes les sessions, prêtes pour le tableur de l'association.</p>
        <a href={api.exportCsvUrl()} download="ecume-sessions.csv" className="btn btn-primary w-full">
          Exporter en CSV pour Surfrider
        </a>
      </section>

      <section aria-labelledby="carte" className="card space-y-4">
        <h2 id="carte" className="sous-titre">Carte des spots</h2>
        <Carte bySpot={st.bySpot} />
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {LEGENDE.map((l) => (
            <li key={l.texte} className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="size-3 rounded-full" style={{ background: l.couleur }} />
              {l.texte}
            </li>
          ))}
        </ul>
        <p className="text-sm text-abysse/70">Plus le point est gros, plus il y a de sessions.</p>

        <details className="group rounded-2xl bg-abysse/5 px-4">
        <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 font-display font-bold">
          <h3>Détail par spot</h3>
          <span aria-hidden="true" className="transition-transform group-open:rotate-180">⌄</span>
        </summary>
        <ul className="divide-y divide-abysse/10 sm:hidden">
          {st.bySpot.map((b) => (
            <li key={b.spot} className="space-y-1.5 py-3">
              <p className="font-semibold">{b.spot}</p>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
                <span>{b.sessions} session{b.sessions > 1 ? 's' : ''}</span>
                <Score s={b.avgBefore} />
              </p>
              <p className="text-sm text-abysse/70">Évolution avant, après : {fmtDelta(b.avgDelta)}</p>
            </li>
          ))}
        </ul>
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full text-left">
            <caption className="sr-only">Détail par spot</caption>
            <thead>
              <tr className="border-b border-abysse/20">
                <th scope="col" className="py-2 pr-3">Spot</th>
                <th scope="col" className="pr-3">Sessions</th>
                <th scope="col" className="pr-3">Score moyen avant</th>
                <th scope="col">Évolution avant, après</th>
              </tr>
            </thead>
            <tbody>
              {st.bySpot.map((b) => (
                <tr key={b.spot} className="border-b border-abysse/10">
                  <th scope="row" className="py-2 pr-3 font-semibold">{b.spot}</th>
                  <td className="pr-3">{b.sessions}</td>
                  <td className="py-2 pr-3"><Score s={b.avgBefore} /></td>
                  <td>{fmtDelta(b.avgDelta)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </details>
      </section>

      <section aria-labelledby="sports" className="card space-y-4">
        <h2 id="sports" className="sous-titre">Sessions par sport</h2>
        <ul className="space-y-3">
          {(Object.keys(SPORT_LABELS) as Sport[]).map((s) => (
            <li key={s} className="grid grid-cols-[5.5rem_1fr_2rem] items-center gap-3">
              <span>{SPORT_LABELS[s]}</span>
              <span className="h-3.5 rounded-full bg-ocean/10" aria-hidden="true">
                <span
                  className="block h-3.5 rounded-full bg-gradient-to-r from-ocean to-lagon"
                  style={{ width: `${(st.bySport[s] / maxSport) * 100}%` }}
                />
              </span>
              <span className="text-right font-semibold tabular-nums">{st.bySport[s]}</span>
            </li>
          ))}
        </ul>
        <h3 className="font-display font-bold">Symptômes déclarés</h3>
        <Pastilles items={st.symptoms} vide="Aucun symptôme déclaré pour l'instant." alerte />
      </section>

      <section aria-labelledby="observations" className="card space-y-4">
        <div>
          <h2 id="observations" className="sous-titre">Ce que les pratiquants observent</h2>
          <p className="mt-1 text-abysse/80">
            La fiche de fin de session, remplie en 20 secondes : de quoi croiser fréquentation, produits et état de
            l'eau.
          </p>
        </div>
        <h3 className="font-display font-bold">Autour d'eux, en moyenne par session</h3>
        {st.crowd.length ? (
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
            {st.crowd.map((x) => (
              <div key={x.label} className="flex flex-col-reverse">
                <dt className="text-sm text-abysse/80">{x.label}</dt>
                <dd className="font-display text-xl font-black tabular-nums">{x.avg.toLocaleString('fr-FR')}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p>Aucune fréquentation déclarée pour l'instant.</p>
        )}
        <h3 className="font-display font-bold">Produits utilisés dans la journée</h3>
        <Pastilles items={st.products} vide="Aucun produit déclaré pour l'instant." />
        <h3 className="font-display font-bold">Aspect de l'eau</h3>
        <Pastilles items={st.water} vide="Aucune observation de l'eau pour l'instant." alerte />
        <h3 className="font-display font-bold">Déchets vus sur le sable</h3>
        <Pastilles items={st.waste} vide="Aucun déchet signalé pour l'instant." alerte />
      </section>

      <section aria-labelledby="dernieres" className="space-y-3">
        <h2 id="dernieres" className="sous-titre">Les 10 dernières sessions</h2>
        <ul className="card divide-y divide-abysse/10 py-2">
          {recent.map((s) => (
            <li key={s.id} className="flex items-center gap-3 py-3">
              <div className="flex shrink-0 gap-1">
                {(['before', 'after'] as const).map((k) => {
                  const p = s.photos.find((x) => x.kind === k)
                  return p ? (
                    <img
                      key={p.id}
                      src={api.mediaUrl(p.url)}
                      loading="lazy"
                      width={48}
                      height={48}
                      className="size-12 rounded-xl object-cover"
                      alt={`Plage ${k === 'before' ? 'avant' : 'après'} la session de ${s.pseudo} à ${s.spot}, score ${p.pollution_score}`}
                    />
                  ) : null
                })}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-snug">{s.spot}, {SPORT_LABELS[s.sport]}</p>
                <p className="text-sm text-abysse/70">
                  {new Date(s.started_at).toLocaleDateString('fr-FR')}, {s.duration_minutes === null ? 'en cours' : fmtDuree(s.duration_minutes)}, {s.pseudo}
                </p>
                <p className="mt-1.5 text-sm"><Evolution delta={s.comparison?.score_delta ?? null} /></p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
