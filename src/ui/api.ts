// Client unique de l'API Django. Toutes les zones passent par ici (voir CONTRACT.md).
// En dev : vide, le proxy Vite envoie /api au Django local.
// En ligne : VITE_API_URL = adresse publique du backend (réglée sur Vercel).
const BASE = import.meta.env.VITE_API_URL ?? ''

export type Sport = 'surf' | 'kite' | 'windsurf'

export type Photo = {
  id: number
  kind: 'before' | 'after'
  url: string
  created_at: string
  waste_count: number
  pollution_score: number // 0 = propre, 100 = très pollué
  labels: string[]
}

export type Session = {
  id: number
  pseudo: string
  sport: Sport
  spot: string
  city: string
  lat: number | null
  lon: number | null
  started_at: string
  ended_at: string | null
  duration_minutes: number | null
  swimmers: number | null
  practitioners: number | null
  boats_fishing: number | null
  boats_leisure: number | null
  boats_sail: number | null
  products: string[]
  symptoms: string[]
  notes: string
  photos: Photo[]
  comparison: { waste_delta: number; score_delta: number } | null
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(BASE + path, init)
  const body = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(body.error ?? `Erreur ${r.status}`)
  return body as T
}

const json = (method: string, data: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
})

export const api = {
  health: () => call<{ ok: boolean }>('/api/health/'),
  listSessions: (sport?: Sport) => call<Session[]>('/api/sessions/' + (sport ? `?sport=${sport}` : '')),
  getSession: (id: number) => call<Session>(`/api/sessions/${id}/`),
  startSession: (data: Partial<Session> & { spot: string }) => call<Session>('/api/sessions/', json('POST', data)),
  updateSession: (id: number, data: Partial<Session>) => call<Session>(`/api/sessions/${id}/`, json('PATCH', data)),
  endSession: (id: number, data: Partial<Session> = {}) =>
    call<Session>(`/api/sessions/${id}/`, json('PATCH', { ...data, end: true })),
  uploadPhoto: (id: number, kind: 'before' | 'after', image: Blob) => {
    const form = new FormData()
    form.append('kind', kind)
    form.append('image', image, 'plage.jpg')
    return call<Session>(`/api/sessions/${id}/photos/`, { method: 'POST', body: form })
  },
  exportCsvUrl: () => BASE + '/api/export.csv',
  // Photo.url est relative (/media/...) : toujours l'afficher via mediaUrl.
  mediaUrl: (url: string) => BASE + url,
}
