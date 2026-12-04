// Météo et houle d'un spot via Open-Meteo (sans clé). Partagé par Conditions, Ma session et Figures.
import { useEffect, useState } from 'react'
import type { Sport } from './api'

export type Niveau = 'ok' | 'moyen' | 'non'
export type Verdict = { niveau: Niveau; badge: string; phrase: string }
export type Mesure = { houle: number | null; periode: number | null; vent: number | null; rafales: number | null }

/**
 * Verdict pur, selon le sport.
 * Surf (houle d'abord) : bon de 0,8 à 2,5 m avec une période d'au moins 8 s ;
 *   moyen si la houle est entre 0,5 et 3,2 m sans remplir les conditions du bon ; plat sous 0,5 m, trop gros au-delà de 3,2 m.
 *   Rafales de plus de 30 nœuds : jamais mieux que « moyen » (mer hachée).
 * Kite et windsurf (vent d'abord) : bon de 12 à 25 nœuds avec rafales de 32 nœuds au plus ;
 *   moyen de 8 à 12 nœuds ou de 25 à 30 nœuds ; reste au sec sous 8 nœuds, au-delà de 30 nœuds, ou si rafales > 35 nœuds.
 */
export function calculerVerdict(sport: Sport, m: Mesure): Verdict {
  const { houle, periode, vent, rafales } = m
  const OK = { niveau: 'ok', badge: 'Ça vaut le coup' } as const
  const MOYEN = { niveau: 'moyen', badge: 'Moyen' } as const
  const NON = { niveau: 'non', badge: 'Reste au sec' } as const

  if (sport === 'surf') {
    if (houle === null) return { ...MOYEN, phrase: "Je n'ai pas la houle pour ce spot : regarde l'océan de tes propres yeux." }
    if (houle > 3.2) return { ...NON, phrase: "Trop gros pour être raisonnable : laisse l'océan faire son show sans toi." }
    if (houle < 0.5) return { ...NON, phrase: "Presque plat : l'océan fait la sieste." }
    if (rafales !== null && rafales > 30) return { ...MOYEN, phrase: "La houle est là, mais le vent souffle fort : ça risque d'être haché." }
    if (houle >= 0.8 && houle <= 2.5 && (periode ?? 0) >= 8) return { ...OK, phrase: 'Belle houle bien rangée : sors la planche !' }
    return { ...MOYEN, phrase: 'Jouable, mais pas la session du siècle : houle courte ou taille limite.' }
  }

  if (vent === null) return { ...MOYEN, phrase: "Je n'ai pas le vent pour ce spot : vérifie sur place." }
  if (rafales !== null && rafales > 35) return { ...NON, phrase: "Rafales dangereuses : l'aile et la voile restent dans le sac." }
  if (vent < 8) return { ...NON, phrase: 'Trop peu de vent : ton matériel reste au repos.' }
  if (vent > 30) return { ...NON, phrase: 'Vent trop costaud : mieux vaut regarder les autres depuis la dune.' }
  if (vent >= 12 && vent <= 25 && (rafales === null || rafales <= 32))
    return { ...OK, phrase: `Vent bien établi : c'est le bon moment pour ${sport === 'kite' ? 'voler' : 'glisser'} !` }
  return {
    ...MOYEN,
    phrase: vent < 12 ? 'Un petit souffle : possible avec du gros matériel.' : "Ça tire fort et ça rafale : seulement si tu es à l'aise.",
  }
}

const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO']
export function direction(deg: number | null): string {
  if (deg === null) return ''
  return POINTS[Math.round((((deg % 360) + 360) % 360) / 45) % 8]
}

export type Creneau = {
  heure: string
  houle: number | null
  periode: number | null
  vent: number | null
  rafales: number | null
  dir: number | null
}
/** Marée estimée : sens actuel, et heure de la prochaine pleine mer (si montante) ou basse mer (si descendante). */
export type Maree = { montante: boolean; prochaine: string | null }
export type Donnees = {
  maintenant: Creneau
  eau: number | null
  air: number | null
  pluie48: number
  prochains: Creneau[]
  maree: Maree | null
}
type SerieHeure = { time: string[] } & Record<string, (number | null)[] | string[]>

const num = (n: unknown) => (typeof n === 'number' ? n : null)
const val = (s: SerieHeure, cle: string, i: number) => num((s[cle] as unknown[] | undefined)?.[i])

function heureParis(): string {
  const t = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris', dateStyle: 'short', timeStyle: 'short' }).format(new Date())
  return t.slice(0, 10) + 'T' + t.slice(11, 13) + ':00'
}

/** Sens de la marée à l'heure j et heure du prochain renversement, d'après le niveau de la mer heure par heure. */
export function lireMaree(mer: SerieHeure, j: number): Maree | null {
  const n = (i: number) => val(mer, 'sea_level_height_msl', i)
  const a = n(j)
  if (a === null) return null
  // À l'étale, deux heures peuvent avoir le même niveau : le sens se lit sur la première heure qui diffère.
  let k = j + 1
  while (k < mer.time.length && n(k) === a) k++
  const b = k < mer.time.length ? n(k) : null
  if (b === null) return null
  const montante = b > a
  for (; k + 1 < mer.time.length; k++) {
    const x = n(k)
    const y = n(k + 1)
    if (x === null || y === null) break
    if (y !== x && y > x !== montante) return { montante, prochaine: mer.time[k] }
  }
  return { montante, prochaine: null }
}

export async function charger(lat: number, lon: number, signal: AbortSignal): Promise<Donnees> {
  const base = `latitude=${lat}&longitude=${lon}&timezone=Europe%2FParis`
  const [rm, rv] = await Promise.all([
    fetch(
      `https://marine-api.open-meteo.com/v1/marine?${base}&forecast_days=2&hourly=wave_height,wave_period,wave_direction,swell_wave_height,sea_surface_temperature,sea_level_height_msl`,
      { signal },
    ).catch(() => null), // la houle est facultative, même quand le réseau la refuse
    fetch(
      `https://api.open-meteo.com/v1/forecast?${base}&past_days=2&forecast_days=2&wind_speed_unit=kn&hourly=wind_speed_10m,wind_gusts_10m,wind_direction_10m,temperature_2m,precipitation`,
      { signal },
    ),
  ])
  if (!rv.ok) throw new Error('vent')
  const vent = (await rv.json()).hourly as SerieHeure
  // La houle est facultative : sans données marines, on affiche quand même le vent.
  const mer: SerieHeure | null = rm?.ok ? ((await rm.json()).hourly as SerieHeure) : null

  const idxMer = new Map<string, number>()
  mer?.time.forEach((t, i) => idxMer.set(t, i))
  const now = heureParis()
  const i0 = vent.time.findIndex((t) => t >= now)
  if (i0 < 0) throw new Error('heure')

  const creneau = (i: number): Creneau => {
    const j = idxMer.get(vent.time[i])
    return {
      heure: vent.time[i],
      houle: mer && j !== undefined ? val(mer, 'wave_height', j) : null,
      periode: mer && j !== undefined ? val(mer, 'wave_period', j) : null,
      vent: val(vent, 'wind_speed_10m', i),
      rafales: val(vent, 'wind_gusts_10m', i),
      dir: val(vent, 'wind_direction_10m', i),
    }
  }
  const jNow = idxMer.get(vent.time[i0])
  let pluie48 = 0
  for (let i = Math.max(0, i0 - 47); i <= i0; i++) pluie48 += val(vent, 'precipitation', i) ?? 0

  const prochains: Creneau[] = []
  for (let k = 3; k <= 21 && i0 + k < vent.time.length; k += 3) prochains.push(creneau(i0 + k))

  return {
    maree: mer && jNow !== undefined ? lireMaree(mer, jNow) : null,
    maintenant: creneau(i0),
    eau: mer && jNow !== undefined ? val(mer, 'sea_surface_temperature', jNow) : null,
    air: val(vent, 'temperature_2m', i0),
    pluie48,
    prochains,
  }
}

export const f = (n: number | null, d = 1) =>
  n === null ? 'n.c.' : n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d })

/** Charge la météo du spot ; `essai` relance le chargement. */
export function useMeteo(lat: number, lon: number, essai = 0) {
  const [etat, setEtat] = useState<{ cle: string; data: Donnees | null; erreur: boolean }>({ cle: '', data: null, erreur: false })
  const cle = `${lat},${lon},${essai}`
  useEffect(() => {
    const ctrl = new AbortController()
    // Réseau qui pend : au bout de 12 s on le dit, au lieu de laisser « Je regarde l'océan… » pour toujours.
    let expire = false
    const minuteur = setTimeout(() => {
      expire = true
      ctrl.abort()
    }, 12000)
    charger(lat, lon, ctrl.signal)
      .then((data) => setEtat({ cle, data, erreur: false }))
      .catch((e: unknown) => {
        if (expire || !(e instanceof DOMException && e.name === 'AbortError')) setEtat({ cle, data: null, erreur: true })
      })
      .finally(() => clearTimeout(minuteur))
    return () => {
      clearTimeout(minuteur)
      ctrl.abort()
    }
  }, [lat, lon, cle])
  // Tant que la réponse ne correspond pas au spot demandé, on est en chargement.
  return etat.cle === cle ? { data: etat.data, erreur: etat.erreur } : { data: null, erreur: false }
}
