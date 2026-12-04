import type { Session, Sport } from '../../ui/api'

export type SpotStat = { spot: string; sessions: number; avgBefore: number | null; avgDelta: number | null }

export type Stats = {
  sessions: number
  hours: number
  photos: number
  avgScore: number | null
  bySpot: SpotStat[]
  bySport: Record<Sport, number>
  symptoms: Compte[]
  /** Produits utilisés dans la journée, déclarés dans la fiche. */
  products: Compte[]
  /** Observations du milieu, relues dans `notes` (« Aspect de l'eau : … » et « Déchets vus : … »). */
  water: Compte[]
  waste: Compte[]
  /** Fréquentation moyenne par session qui l'a renseignée. */
  crowd: { label: string; avg: number }[]
}

export type Compte = { label: string; count: number }

const FREQUENTATION = [
  ['swimmers', 'Baigneurs'],
  ['practitioners', 'Autres pratiquants'],
  ['boats_fishing', 'Bateaux de pêche'],
  ['boats_leisure', 'Bateaux de loisir'],
  ['boats_sail', 'Bateaux à voile'],
] as const

const trie = (m: Map<string, number>): Compte[] =>
  [...m].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count)

/** Liste qui suit `titre : ` dans les notes, jusqu'au point : « Déchets vus : Mégot, Sac plastique. » */
export function extrait(notes: string, titre: string): string[] {
  const i = notes.indexOf(titre + ' : ')
  if (i < 0) return []
  return notes
    .slice(i + titre.length + 3)
    .split('.')[0]
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)
const round1 = (n: number | null) => (n === null ? null : Math.round(n * 10) / 10)

export function computeStats(sessions: Session[]): Stats {
  const photos = sessions.flatMap((s) => s.photos)
  const bySport: Record<Sport, number> = { surf: 0, kite: 0, windsurf: 0 }
  const symptoms = new Map<string, number>()
  const products = new Map<string, number>()
  const water = new Map<string, number>()
  const waste = new Map<string, number>()
  const plus = (m: Map<string, number>, l: string) => m.set(l, (m.get(l) ?? 0) + 1)
  const spots = new Map<string, Session[]>()
  for (const s of sessions) {
    bySport[s.sport] = (bySport[s.sport] ?? 0) + 1
    s.symptoms.forEach((l) => plus(symptoms, l))
    s.products.forEach((l) => plus(products, l))
    extrait(s.notes ?? '', "Aspect de l'eau").forEach((l) => plus(water, l))
    extrait(s.notes ?? '', 'Déchets vus').forEach((l) => plus(waste, l))
    spots.set(s.spot, [...(spots.get(s.spot) ?? []), s])
  }
  const bySpot = [...spots].map(([spot, list]) => ({
    spot,
    sessions: list.length,
    avgBefore: round1(
      mean(list.flatMap((s) => s.photos.filter((p) => p.kind === 'before').map((p) => p.pollution_score))),
    ),
    avgDelta: round1(mean(list.flatMap((s) => (s.comparison ? [s.comparison.score_delta] : [])))),
  }))
  return {
    sessions: sessions.length,
    hours: Math.round((sessions.reduce((a, s) => a + (s.duration_minutes ?? 0), 0) / 60) * 10) / 10,
    photos: photos.length,
    avgScore: round1(mean(photos.map((p) => p.pollution_score))),
    bySpot: bySpot.sort((a, b) => b.sessions - a.sessions),
    bySport,
    symptoms: trie(symptoms),
    products: trie(products),
    water: trie(water),
    waste: trie(waste),
    crowd: FREQUENTATION.flatMap(([cle, label]) => {
      const avg = mean(
        sessions.flatMap((x) => {
          const v = x[cle]
          return typeof v === 'number' ? [v] : []
        }),
      )
      return avg === null ? [] : [{ label, avg: Math.round(avg * 10) / 10 }]
    }),
  }
}
