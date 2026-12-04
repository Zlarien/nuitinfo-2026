// API de secours : même forme que le back Django (backend/surf/views.py), stockée dans le navigateur.
import type { Photo, Session, Sport } from './api'
import { SPOTS } from './spots'

const KEY = 'demo-sessions'
const EDITABLE = ['pseudo', 'sport', 'spot', 'city', 'lat', 'lon', 'swimmers', 'practitioners', 'boats_fishing',
  'boats_leisure', 'boats_sail', 'products', 'symptoms', 'notes'] as const
const SPORTS: Sport[] = ['surf', 'kite', 'windsurf']

// --- Stockage du visiteur (localStorage, sinon mémoire) ---
let mine: Session[] = []
try {
  const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
  // Donnée abîmée ou d'un ancien format : on repart d'une liste saine plutôt que de planter.
  mine = Array.isArray(v)
    ? v.filter((x) => x && typeof x.id === 'number' && Array.isArray(x.photos) && Array.isArray(x.symptoms))
    : []
} catch {
  /* stockage indisponible : mémoire seule */
}
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(mine))
  } catch {
    // Quota plein (les photos sont des data URL) : on ne garde sur disque que les 4 dernières sessions.
    try {
      localStorage.setItem(KEY, JSON.stringify(mine.slice(-4)))
    } catch {
      /* mémoire seule */
    }
  }
}

// --- Analyse : réplique de backend/surf/ml.py (couleur moyenne, brun + terne) ---
function scoreFromRgb(r: number, g: number, b: number) {
  const brownness = Math.max(0, (r - b) / 255)
  const dullness = 1 - (Math.max(r, g, b) - Math.min(r, g, b)) / 255
  return Math.round(Math.min(100, 100 * (0.6 * brownness + 0.4 * dullness)) * 10) / 10
}
// ponytail: la démo ne détecte aucun déchet, le nombre est déduit du score. Le vrai modèle est côté back.
const verdict = (score: number) => ({
  waste_count: Math.round(score / 12),
  labels: score < 30 ? ['sable propre'] : score < 60 ? ['eau trouble', 'sable terne'] : ['déchets visibles', 'eau trouble'],
})

async function analyse(blob: Blob): Promise<{ url: string; score: number }> {
  const bmp = await createImageBitmap(blob)
  const draw = (max: number) => {
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height))
    const c = document.createElement('canvas')
    c.width = Math.max(1, Math.round(bmp.width * k))
    c.height = Math.max(1, Math.round(bmp.height * k))
    const ctx = c.getContext('2d', { willReadFrequently: true })!
    ctx.drawImage(bmp, 0, 0, c.width, c.height)
    return { c, ctx }
  }
  const { c } = draw(900)
  const small = draw(160)
  const d = small.ctx.getImageData(0, 0, small.c.width, small.c.height).data
  let r = 0, g = 0, b = 0
  const n = d.length / 4
  for (let i = 0; i < d.length; i += 4) {
    r += d[i]; g += d[i + 1]; b += d[i + 2]
  }
  bmp.close()
  return { url: c.toDataURL('image/jpeg', 0.7), score: scoreFromRgb(r / n, g / n, b / n) }
}

// --- Exemples : générés de façon déterministe (graine fixe) ---
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Petite plage dessinée : le sable brunit et se couvre de points quand le score monte.
function plageSvg(score: number, rand: () => number) {
  const sand = `hsl(${42 - score * 0.2} ${60 - score * 0.4}% ${75 - score * 0.35}%)`
  const sea = `hsl(${195 - score * 0.3} ${70 - score * 0.45}% ${55 - score * 0.2}%)`
  const dots = Array.from({ length: Math.round(score / 6) }, () =>
    `<circle cx="${Math.round(rand() * 192)}" cy="${Math.round(100 + rand() * 90)}" r="${2 + Math.round(rand() * 3)}" fill="#5b4636"/>`,
  ).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect width="192" height="192" fill="#cfe8f5"/>` +
    `<rect y="60" width="192" height="50" fill="${sea}"/><rect y="100" width="192" height="92" fill="${sand}"/>${dots}</svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}

const PSEUDOS = ['Maïa', 'Tom64', 'Lou', 'kitefan', 'Nathan', 'Zoé', 'vagues_40', 'Inès', 'Paul', 'Chloé']
const PRODUITS = ['crème solaire', 'parfum / déodorant', 'crème hydratante', 'maquillage', 'essence (moteur)', 'cigarette', 'engrais / pesticides', 'peintures']
const SYMPTOMES = ['Otite', 'Gastro', 'Irritation de la peau', 'Yeux irrités']
const NOTES = [
  '',
  '',
  'Déchets vus : Mégot, Bouchon en plastique',
  "Aspect de l'eau : Mousse",
  "Déchets vus : Bouteille en plastique. Aspect de l'eau : Eau trouble",
]

function exemples(): Session[] {
  const rand = rng(2026)
  const pick = <T,>(xs: T[]) => xs[Math.floor(rand() * xs.length)]
  const now = Date.now()
  let pid = 0
  return Array.from({ length: 25 }, (_, i) => {
    const spot = SPOTS[i % SPOTS.length]
    // chaque spot a son niveau habituel de pollution
    const base = [38, 55, 24, 42][i % SPOTS.length]
    const before = Math.round(Math.min(95, Math.max(5, base + (rand() - 0.5) * 36)) * 10) / 10
    const after = Math.round(Math.min(95, Math.max(3, before + (rand() - 0.62) * 22)) * 10) / 10
    const start = now - (i * 4.6 + rand() * 3) * 86400000 - 3600000 * (8 + rand() * 8)
    const minutes = 45 + Math.round(rand() * 90)
    const photo = (kind: 'before' | 'after', score: number, at: number): Photo => ({
      id: 900 + ++pid, kind, url: plageSvg(score, rand), created_at: new Date(at).toISOString(),
      pollution_score: score, ...verdict(score),
    })
    const b = photo('before', before, start + 60000)
    const a = photo('after', after, start + minutes * 60000 - 60000)
    const symptoms = rand() < 0.2 ? [pick(SYMPTOMES)] : []
    return {
      id: i + 1, pseudo: pick(PSEUDOS), sport: SPORTS[Math.floor(rand() * 3)], spot: spot.name, city: spot.city,
      lat: spot.lat, lon: spot.lon, started_at: new Date(start).toISOString(),
      ended_at: new Date(start + minutes * 60000).toISOString(), duration_minutes: minutes,
      swimmers: Math.round(rand() * 40), practitioners: Math.round(rand() * 25), boats_fishing: Math.round(rand() * 3),
      boats_leisure: Math.round(rand() * 5), boats_sail: Math.round(rand() * 4),
      products: rand() < 0.6 ? [pick(PRODUITS)] : [], symptoms, notes: pick(NOTES), photos: [b, a],
      comparison: { waste_delta: a.waste_count - b.waste_count, score_delta: Math.round((after - before) * 10) / 10 },
    }
  })
}
const EXEMPLES = exemples()

// --- Même logique que session_json / apply_fields du back ---
function finish(s: Session): Session {
  const b = s.photos.find((p) => p.kind === 'before')
  const a = s.photos.find((p) => p.kind === 'after')
  s.comparison = b && a
    ? { waste_delta: a.waste_count - b.waste_count, score_delta: Math.round((a.pollution_score - b.pollution_score) * 10) / 10 }
    : null
  s.duration_minutes = s.ended_at ? Math.round((Date.parse(s.ended_at) - Date.parse(s.started_at)) / 60000) : null
  return s
}

function apply(s: Session, body: Partial<Session>) {
  for (const f of EDITABLE) if (f in body) (s as Record<string, unknown>)[f] = body[f]
  if (!SPORTS.includes(s.sport)) throw new Error('sport doit valoir surf, kite ou windsurf')
  if (!s.spot) throw new Error('spot obligatoire')
}

function find(id: number) {
  const s = mine.find((x) => x.id === id) ?? EXEMPLES.find((x) => x.id === id)
  if (!s) throw new Error('Session introuvable dans ce navigateur.')
  return s
}

const csvCell = (v: unknown) => {
  const t = v === null || v === undefined ? '' : String(v)
  return /[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t
}
let csvCache: { text: string; url: string } | null = null

export const demoApi = {
  list: (sport?: Sport) =>
    [...mine, ...EXEMPLES]
      .filter((s) => !sport || s.sport === sport)
      .sort((x, y) => y.started_at.localeCompare(x.started_at)),
  get: (id: number) => find(id),
  start(data: Partial<Session>) {
    const s: Session = {
      id: Math.max(1000, ...mine.map((x) => x.id)) + 1, pseudo: 'anonyme', sport: 'surf', spot: '', city: '', lat: null,
      lon: null, started_at: new Date().toISOString(), ended_at: null, duration_minutes: null, swimmers: null,
      practitioners: null, boats_fishing: null, boats_leisure: null, boats_sail: null, products: [], symptoms: [],
      notes: '', photos: [], comparison: null,
    }
    apply(s, data)
    mine.push(s)
    save()
    return finish(s)
  },
  update(id: number, data: Partial<Session>, end = false) {
    const s = find(id)
    apply(s, data)
    if (end) s.ended_at = new Date().toISOString()
    save()
    return finish(s)
  },
  async photo(id: number, kind: 'before' | 'after', image: Blob) {
    const s = find(id)
    if (image.size > 10 * 1024 * 1024) throw new Error('Photo trop lourde (10 Mo max) : prends-en une plus légère.')
    const { url, score } = await analyse(image)
    s.photos = [
      ...s.photos.filter((p) => p.kind !== kind),
      { id: Date.now(), kind, url, created_at: new Date().toISOString(), pollution_score: score, ...verdict(score) },
    ]
    save()
    return finish(s)
  },
  csvUrl() {
    const cols = ['id', 'pseudo', 'sport', 'spot', 'city', 'lat', 'lon', 'started_at', 'ended_at', 'duration_minutes',
      'swimmers', 'practitioners', 'boats_fishing', 'boats_leisure', 'boats_sail', 'products', 'symptoms',
      'score_before', 'score_after', 'notes']
    const rows = [...mine, ...EXEMPLES].sort((x, y) => x.started_at.localeCompare(y.started_at)).map((s) => {
      const sc = (k: string) => s.photos.find((p) => p.kind === k)?.pollution_score ?? ''
      const row: Record<string, unknown> = { ...s, products: s.products.join(','), symptoms: s.symptoms.join(','),
        score_before: sc('before'), score_after: sc('after') }
      return cols.map((c) => csvCell(row[c])).join(';')
    })
    const text = '﻿' + [cols.join(';'), ...rows].join('\r\n') + '\r\n'
    if (csvCache?.text !== text) {
      if (csvCache) URL.revokeObjectURL(csvCache.url)
      csvCache = { text, url: URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' })) }
    }
    return csvCache.url
  },
}
