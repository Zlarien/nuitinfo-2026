import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, type Session, type Sport } from '../../ui/api'
import { SPORT_LABELS } from '../../ui/prefs'
import { SPOTS } from '../../ui/spots'
import { computeStats, type SpotStat } from './stats'

export const meta = { path: '/surfrider', label: 'Surfrider', order: 3 }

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

const scoreColor = (s: number | null) => (s === null ? '#6b7280' : s < 30 ? '#136b3a' : s <= 60 ? '#b4410e' : '#a51d1d')
const scoreWord = (s: number | null) =>
  s === null ? 'sans donnée' : s < 30 ? 'plutôt propre' : s <= 60 ? 'à surveiller' : 'très chargé'
const fmtNum = (n: number | null) => (n === null ? 'n.c.' : n.toLocaleString('fr-FR'))
const fmtDelta = (d: number | null) => (d === null ? 'n.c.' : `${d > 0 ? '+' : ''}${d.toLocaleString('fr-FR')} pts`)

function Evolution({ delta }: { delta: number | null }) {
  if (delta === null) return <span className="text-abysse/70">pas de comparaison</span>
  if (delta > 5) return <span className="badge-danger">Plus chargée après</span>
  if (delta < -5) return <span className="badge-ok">Plus propre après</span>
  return <span className="badge-warn">Peu de changement</span>
}

function Carte({ bySpot }: { bySpot: SpotStat[] }) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label="Carte de la côte atlantique du sud-ouest avec un point par spot, coloré selon le score moyen. Le tableau ci-dessous donne les mêmes chiffres."
      className="mx-auto h-auto max-h-[28rem] w-full max-w-xs rounded-2xl bg-ecume"
    >
      <path d={land} fill="#f6ecd9" />
      <polyline points={coastPts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#075e85" strokeWidth="1.5" />
      <text x="6" y="14" fontSize="7" fill="#075e85">Océan Atlantique</text>
      {SPOTS.map((sp) => {
        const st = bySpot.find((b) => b.spot === sp.name)
        const [x, y] = px(sp.lat, sp.lon)
        const n = st?.sessions ?? 0
        return (
          <g key={sp.id}>
            <circle cx={x} cy={y} r={4 + Math.min(n, 12) * 0.9} fill={scoreColor(st?.avgBefore ?? null)} stroke="#fff" strokeWidth="1.5">
              <title>{`${sp.name}, ${sp.city} : ${n} session${n > 1 ? 's' : ''}, score moyen ${fmtNum(st?.avgBefore ?? null)} (${scoreWord(st?.avgBefore ?? null)})`}</title>
            </circle>
            <text x={x + 9} y={y + 3} fontSize="6.5" fill="#062a3d">{sp.city}</text>
          </g>
        )
      })}
    </svg>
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
        <h1 className="text-3xl font-black leading-tight sm:text-4xl">Ce que Surfrider fait de tes sessions</h1>
        <p className="mt-2 text-lg">
          Chaque session envoie à Surfrider des photos de plage et des observations : l'association y suit la qualité des
          eaux de baignade et des spots toute l'année, là où les relevés officiels sont rares.
        </p>
        <p className="mt-2 text-sm text-abysse/80">
          Le score affiché est un indice de déchets visibles et d'aspect de l'eau sur photo (0 propre, 100 très chargé).
          Ce n'est pas une mesure bactérienne.
        </p>
      </section>

      {error && (
        <div role="alert" className="card space-y-3 ring-alerte">
          <p className="font-semibold text-alerte">Impossible de charger les données : {error}</p>
          <button type="button" className="btn btn-secondary" onClick={load}>Réessayer</button>
        </div>
      )}
      {!error && sessions === null && <p role="status" className="card">Chargement des sessions…</p>}
      {sessions?.length === 0 && (
        <div className="card space-y-3">
          <p className="text-lg font-semibold">Aucune session pour l'instant : va à l'eau !</p>
          <Link to="/session" className="btn btn-primary">Démarrer une session</Link>
        </div>
      )}
      {sessions && sessions.length > 0 && <Contenu sessions={sessions} />}
    </div>
  )
}

function Contenu({ sessions }: { sessions: Session[] }) {
  const st = computeStats(sessions)
  const maxSport = Math.max(1, ...Object.values(st.bySport))
  const tiles: [string, string][] = [
    [String(st.sessions), 'sessions'],
    [`${st.hours.toLocaleString('fr-FR')} h`, "cumulées dans l'eau"],
    [String(st.photos), 'photos analysées'],
    [fmtNum(st.avgScore), "score moyen sur 100 (déchets visibles et aspect de l'eau)"],
  ]
  const recent = [...sessions].sort((a, b) => b.started_at.localeCompare(a.started_at)).slice(0, 10)

  return (
    <>
      <section aria-labelledby="chiffres" className="space-y-3">
        <h2 id="chiffres" className="text-xl font-bold">Chiffres clés</h2>
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {tiles.map(([v, l]) => (
            <li key={l} className="card">
              <p className="text-3xl font-black text-ocean">{v}</p>
              <p className="text-sm">{l}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="carte" className="card space-y-3">
        <h2 id="carte" className="text-xl font-bold">Carte des spots</h2>
        <p className="text-sm">
          Vert : score moyen sous 30. Orange : de 30 à 60. Rouge : au-dessus de 60. Gris : sans donnée. Plus le point est
          gros, plus il y a de sessions.
        </p>
        <Carte bySpot={st.bySpot} />
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <caption className="pb-2 text-left font-semibold">Détail par spot</caption>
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
                  <td className="pr-3">{fmtNum(b.avgBefore)} ({scoreWord(b.avgBefore)})</td>
                  <td>{fmtDelta(b.avgDelta)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="sports" className="card space-y-3">
        <h2 id="sports" className="text-xl font-bold">Sessions par sport</h2>
        <ul className="space-y-2">
          {(Object.keys(SPORT_LABELS) as Sport[]).map((s) => (
            <li key={s} className="grid grid-cols-[6rem_1fr_2rem] items-center gap-2">
              <span>{SPORT_LABELS[s]}</span>
              <span className="h-4 rounded-full bg-ecume" aria-hidden="true">
                <span className="block h-4 rounded-full bg-ocean" style={{ width: `${(st.bySport[s] / maxSport) * 100}%` }} />
              </span>
              <span className="font-semibold">{st.bySport[s]}</span>
            </li>
          ))}
        </ul>
        <h3 className="font-bold">Symptômes déclarés</h3>
        {st.symptoms.length ? (
          <ul className="flex flex-wrap gap-2">
            {st.symptoms.map((x) => (
              <li key={x.label} className="badge-warn">{x.label} : {x.count}</li>
            ))}
          </ul>
        ) : (
          <p>Aucun symptôme déclaré pour l'instant.</p>
        )}
      </section>

      <section aria-labelledby="dernieres" className="space-y-3">
        <h2 id="dernieres" className="text-xl font-bold">Les 10 dernières sessions</h2>
        <ul className="space-y-3">
          {recent.map((s) => (
            <li key={s.id} className="card space-y-2">
              <p className="font-semibold">
                {new Date(s.started_at).toLocaleDateString('fr-FR')} · {s.pseudo} · {SPORT_LABELS[s.sport]} · {s.spot}
              </p>
              <p className="text-sm">Durée : {s.duration_minutes === null ? 'en cours' : `${s.duration_minutes} min`}</p>
              <div className="flex flex-wrap items-center gap-3">
                {(['before', 'after'] as const).map((k) => {
                  const p = s.photos.find((x) => x.kind === k)
                  return p ? (
                    <img
                      key={p.id}
                      src={api.mediaUrl(p.url)}
                      loading="lazy"
                      width={96}
                      height={96}
                      className="size-24 rounded-xl object-cover"
                      alt={`Plage ${k === 'before' ? 'avant' : 'après'} la session de ${s.pseudo} à ${s.spot}, score ${p.pollution_score}`}
                    />
                  ) : null
                })}
                <Evolution delta={s.comparison?.score_delta ?? null} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <a href={api.exportCsvUrl()} download className="btn btn-primary w-full sm:w-auto">
        Exporter en CSV pour Surfrider
      </a>
    </>
  )
}
