// Préférences partagées entre les pages (clés localStorage de CONTRACT.md).
import type { Sport } from './api'
import { SPOTS, type Spot } from './spots'

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    /* navigation privée : on continue sans mémoriser */
  }
}

/** Une sortie du carnet personnel (clé localStorage `carnet`), la plus récente en premier. */
export type Sortie = { id: number; fin: string; min: number | null; sport: Sport; spot: string; delta: number | null }

export const SPORT_LABELS: Record<Sport, string> = { surf: 'Surf', kite: 'Kitesurf', windsurf: 'Windsurf' }

export const prefs = {
  sport: (): Sport => {
    const s = read('sport')
    return s === 'kite' || s === 'windsurf' ? s : 'surf'
  },
  setSport: (s: Sport) => write('sport', s),
  spot: (): Spot => SPOTS.find((s) => s.id === read('spot')) ?? SPOTS[0],
  setSpot: (id: string) => write('spot', id),
  pseudo: (): string => read('pseudo') || 'anonyme',
  setPseudo: (p: string) => write('pseudo', p.trim() || null),
  carnet: (): Sortie[] => {
    try {
      const v = JSON.parse(read('carnet') ?? '[]')
      return Array.isArray(v) ? v.filter((x) => x && typeof x.id === 'number' && typeof x.fin === 'string') : []
    } catch {
      return []
    }
  },
  ajouterCarnet: (s: Sortie) =>
    write('carnet', JSON.stringify([s, ...prefs.carnet().filter((x) => x.id !== s.id)].slice(0, 200))),
  currentSession: (): number | null => Number(read('session-en-cours')) || null,
  setCurrentSession: (id: number | null) => write('session-en-cours', id === null ? null : String(id)),
}
