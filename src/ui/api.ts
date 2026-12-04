// Client unique de l'API Django. Toutes les zones passent par ici (voir CONTRACT.md).
// En dev : vide, le proxy Vite envoie /api au Django local.
// En ligne : VITE_API_URL = adresse publique du backend (réglée sur Vercel).
import { demoApi } from './demo'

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

// Mode démo de secours : si /api/health/ ne répond pas {ok:true} en 8 s (ou ?demo=1), les sessions
// vivent dans le navigateur (src/ui/demo.ts). Détection unique pour toute la visite.
let demo = false
let detection: Promise<boolean> | null = null
export const isDemo = () => demo
export function detectDemo(): Promise<boolean> {
  detection ??= (async () => {
    if (/[?&]demo=1(?![0-9])/.test(location.search + location.hash)) return (demo = true)
    try {
      const r = await fetch(BASE + '/api/health/', { signal: AbortSignal.timeout(8000) })
      demo = !((await r.json()) as { ok?: boolean }).ok
    } catch {
      demo = true
    }
    return demo
  })()
  return detection
}

const route = async <T>(real: () => Promise<T>, fake: () => T | Promise<T>): Promise<T> =>
  (await detectDemo()) ? fake() : real()

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(BASE + path, init).catch(() => {
    throw new Error('Pas de réseau. Vérifie ta connexion puis réessaie.')
  })
  const body = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(body.error ?? `Le serveur a répondu ${r.status}. Réessaie dans un instant.`)
  return body as T
}

const json = (method: string, data: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
})

export const api = {
  health: () => route(() => call<{ ok: boolean }>('/api/health/'), () => ({ ok: true })),
  listSessions: (sport?: Sport) =>
    route(() => call<Session[]>('/api/sessions/' + (sport ? `?sport=${sport}` : '')), () => demoApi.list(sport)),
  getSession: (id: number) => route(() => call<Session>(`/api/sessions/${id}/`), () => demoApi.get(id)),
  startSession: (data: Partial<Session> & { spot: string }) =>
    route(() => call<Session>('/api/sessions/', json('POST', data)), () => demoApi.start(data)),
  updateSession: (id: number, data: Partial<Session>) =>
    route(() => call<Session>(`/api/sessions/${id}/`, json('PATCH', data)), () => demoApi.update(id, data)),
  endSession: (id: number, data: Partial<Session> = {}) =>
    route(
      () => call<Session>(`/api/sessions/${id}/`, json('PATCH', { ...data, end: true })),
      () => demoApi.update(id, data, true),
    ),
  uploadPhoto: (id: number, kind: 'before' | 'after', image: Blob) =>
    route(
      () => {
        const form = new FormData()
        form.append('kind', kind)
        form.append('image', image, 'plage.jpg')
        return call<Session>(`/api/sessions/${id}/photos/`, { method: 'POST', body: form })
      },
      () => demoApi.photo(id, kind, image),
    ),
  exportCsvUrl: () => (demo ? demoApi.csvUrl() : BASE + '/api/export.csv'),
  // Photo.url est relative (/media/...) : toujours l'afficher via mediaUrl. En démo, c'est un data URL.
  mediaUrl: (url: string) => (url.startsWith('data:') ? url : BASE + url),
}
