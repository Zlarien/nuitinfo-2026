import type { Session, Sport } from '../../ui/api'

export type SpotStat = { spot: string; sessions: number; avgBefore: number | null; avgDelta: number | null }

export type Stats = {
  sessions: number
  hours: number
  photos: number
  avgScore: number | null
  bySpot: SpotStat[]
  bySport: Record<Sport, number>
  symptoms: { label: string; count: number }[]
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)
const round1 = (n: number | null) => (n === null ? null : Math.round(n * 10) / 10)

export function computeStats(sessions: Session[]): Stats {
  const photos = sessions.flatMap((s) => s.photos)
  const bySport: Record<Sport, number> = { surf: 0, kite: 0, windsurf: 0 }
  const symptoms = new Map<string, number>()
  const spots = new Map<string, Session[]>()
  for (const s of sessions) {
    bySport[s.sport] = (bySport[s.sport] ?? 0) + 1
    s.symptoms.forEach((l) => symptoms.set(l, (symptoms.get(l) ?? 0) + 1))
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
    symptoms: [...symptoms].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count),
  }
}
