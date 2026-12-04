import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, type Sport } from '../../ui/api'
import { calculerVerdict, direction, f, useMeteo, type Creneau, type Niveau } from '../../ui/meteo'
import Ocean from '../../ui/Ocean'
import { prefs, SPORT_LABELS } from '../../ui/prefs'
import { SPOTS } from '../../ui/spots'
import AlerteSante from '../conditions/AlerteSante'

export const meta = { path: '/', label: 'Spot', order: 0 }

const SYMPTOMES = ['Otite', 'Gastro', 'Irritation de la peau', 'Yeux irrités', 'Autre']
const BADGE: Record<Niveau, string> = { ok: 'badge-ok', moyen: 'badge-warn', non: 'badge-danger' }
const MOT: Record<Niveau, string> = { ok: 'Bon', moyen: 'Moyen', non: 'Non' }

function lire<T>(cle: string, defaut: T): T {
  try {
    return JSON.parse(localStorage.getItem(cle) ?? '') ?? defaut
  } catch {
    return defaut
  }
}

/** Sessions pour lesquelles la question des symptômes a déjà été posée. */
function demandes(): number[] {
  const d = lire<unknown>('symptomes-demandes', [])
  return Array.isArray(d) ? d : []
}

function marquerDemandee(id: number) {
  try {
    localStorage.setItem('symptomes-demandes', JSON.stringify([...demandes(), id]))
  } catch {
    /* stockage indisponible */
  }
}

/** Session finie il y a plus de 24 h et moins de 7 jours, pas encore demandée (ou forcée par ?symptomes=1). */
function sessionASuivre(force: boolean): { id: number; fin: string } | null {
  const d = lire<{ id?: number; fin?: string } | null>('derniere-session', null)
  if (!d || typeof d.id !== 'number' || !d.fin) return null
  if (force) return { id: d.id, fin: d.fin }
  if (demandes().includes(d.id)) return null
  const age = Date.now() - new Date(d.fin).getTime()
  return age > 864e5 && age < 7 * 864e5 ? { id: d.id, fin: d.fin } : null
}

function CarteSymptomes({ cible, onFini }: { cible: { id: number; fin: string }; onFini: () => void }) {
  const [choix, setChoix] = useState<string[]>([])
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)
  const jour = new Date(cible.fin).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })

  async function envoyer(symptoms: string[]) {
    setEnvoi(true)
    setErreur(null)
    try {
      await api.updateSession(cible.id, { symptoms })
      marquerDemandee(cible.id)
      onFini()
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "L'envoi a échoué.")
      setEnvoi(false)
    }
  }

  return (
    <section className="card animate-apparait space-y-4" aria-labelledby="symptomes-titre">
      <div>
        <h2 id="symptomes-titre" className="sous-titre">Ta session de {jour} : tout va bien ?</h2>
        <p className="mt-1 text-abysse/80">Sans compte. Ta réponse aide Surfrider à relier baignade et santé.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {SYMPTOMES.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={choix.includes(s)}
            className="puce !shadow-none not-aria-pressed:!bg-ecume"
            onClick={() => setChoix(choix.includes(s) ? choix.filter((x) => x !== s) : [...choix, s])}
          >
            {s}
          </button>
        ))}
      </div>
      {erreur ? (
        <p role="alert" className="font-semibold text-alerte">{erreur}</p>
      ) : null}
      {choix.length ? (
        <button type="button" className="btn btn-primary w-full" disabled={envoi} onClick={() => envoyer(choix)}>
          {erreur ? 'Réessayer' : 'Envoyer'}
        </button>
      ) : (
        <button type="button" className="btn btn-secondary w-full" disabled={envoi} onClick={() => envoyer([])}>
          Rien à signaler
        </button>
      )}
      <button
        type="button"
        className="mx-auto flex min-h-11 cursor-pointer items-center px-4 font-semibold text-ocean underline underline-offset-4"
        onClick={() => {
          marquerDemandee(cible.id)
          onFini()
        }}
      >
        Ne pas répondre
      </button>
    </section>
  )
}

function Mesure({ nom, valeur, detail }: { nom: string; valeur: string; detail?: string }) {
  return (
    <div className="verre-sombre min-w-0 flex-1 rounded-2xl px-3 py-2">
      <p className="text-xs font-semibold text-white/85">{nom}</p>
      <p className="font-display text-xl leading-tight font-black tabular-nums">{valeur}</p>
      {detail ? <p className="truncate text-xs text-white/85">{detail}</p> : null}
    </div>
  )
}

/** Une heure de prévision : ce qui compte pour le sport choisi, et un mot de verdict. */
function Heure({ c, sport }: { c: Creneau; sport: Sport }) {
  const v = calculerVerdict(sport, c)
  const surf = sport === 'surf'
  return (
    <li className="card flex w-28 shrink-0 snap-start flex-col items-center gap-1 !p-3 text-center">
      <span className="text-sm font-semibold text-abysse/75">{c.heure.slice(11, 13)} h</span>
      <span className="font-display text-xl font-black tabular-nums">
        {surf ? (c.houle === null ? 'n.c.' : `${f(c.houle)} m`) : c.vent === null ? 'n.c.' : `${f(c.vent, 0)} nds`}
      </span>
      <span className="text-xs text-abysse/75">
        {surf
          ? c.periode === null ? 'période n.c.' : `toutes les ${f(c.periode, 0)} s`
          : c.rafales === null ? direction(c.dir) : `raf. ${f(c.rafales, 0)} ${direction(c.dir)}`}
      </span>
      <span className={`${BADGE[v.niveau]} mt-1 !px-2.5 !py-0.5 !text-xs`}>{MOT[v.niveau]}</span>
    </li>
  )
}

const ETAPES = [
  {
    to: '/session',
    titre: 'Fais une session',
    texte: "Deux photos de la plage, avant et après. Pas de plage sous la main ? Un bouton fournit un exemple.",
  },
  {
    to: '/surfrider',
    titre: 'Regarde ce que Surfrider reçoit',
    texte: 'Ta session arrive dans le tableau de bord, exportable en un clic.',
  },
  {
    to: '/musee',
    titre: 'Ramasse un déchet',
    texte: 'Il entre au musée de la laisse de mer, avec son cartel.',
  },
]

function etapesVues(): string[] {
  try {
    const brut: unknown = JSON.parse(localStorage.getItem('visite') ?? '[]')
    return Array.isArray(brut) ? brut.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

/** Le fil à suivre pour qui découvre l'appli : trois étapes, cochées au fur et à mesure. */
function Visite() {
  const [vues, setVues] = useState(etapesVues)
  const faite = (to: string) => (to === '/session' ? prefs.carnet().length > 0 : vues.includes(to))
  const noter = (to: string) => {
    if (to === '/session' || vues.includes(to)) return
    const suite = [...vues, to]
    setVues(suite)
    try {
      localStorage.setItem('visite', JSON.stringify(suite))
    } catch {
      /* navigation privée : la coche ne tient que pour cette visite */
    }
  }
  const reste = ETAPES.filter((e) => !faite(e.to)).length

  return (
    <section className="card space-y-3 !shadow-none ring-1 ring-abysse/10" aria-labelledby="visite-titre">
      <div>
        <h2 id="visite-titre" className="sous-titre !text-lg">Découvrir Écume en 2 minutes</h2>
        <p className="text-abysse/80">
          {reste ? 'Trois étapes, dans cet ordre. Sans compte, sans installation.' : 'Tu as tout vu. Merci pour la visite !'}
        </p>
      </div>
      <ol className="space-y-2">
        {ETAPES.map((e, i) => (
          <li key={e.to}>
            <Link
              to={e.to}
              viewTransition
              onClick={() => noter(e.to)}
              className="flex min-h-11 items-center gap-3 rounded-2xl bg-ecume p-3 hover:bg-ocean/10 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-vague"
            >
              <span
                aria-hidden="true"
                className={`grid size-9 shrink-0 place-items-center rounded-full font-display font-black text-white ${faite(e.to) ? 'bg-algue' : 'bg-ocean'}`}
              >
                {faite(e.to) ? '✓' : i + 1}
              </span>
              <span className="min-w-0">
                <span className="block font-semibold">
                  {e.titre}
                  {faite(e.to) ? <span className="font-normal text-abysse/80"> (fait)</span> : null}
                </span>
                <span className="block text-sm text-abysse/80">{e.texte}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function Accueil() {
  const [params] = useSearchParams()
  const [cible, setCible] = useState(() => sessionASuivre(params.get('symptomes') === '1'))
  const [sport, setSport] = useState<Sport>(prefs.sport)
  const [spotId, setSpotId] = useState(() => prefs.spot().id)
  const [pseudo, setPseudo] = useState(() => (prefs.pseudo() === 'anonyme' ? '' : prefs.pseudo()))
  const [essai, setEssai] = useState(0)
  const [fige, setFige] = useState(false)

  const spot = SPOTS.find((s) => s.id === spotId) ?? SPOTS[0]
  const { data, erreur } = useMeteo(spot.lat, spot.lon, essai)
  const m = data?.maintenant
  const v = m ? calculerVerdict(sport, m) : null
  // Paramètres de démonstration : ?pluie=1 force l'alerte santé, ?heure=14 fixe l'heure du ciel.
  const forcePluie = params.get('pluie') === '1'
  const heure = params.get('heure') === null ? undefined : Number(params.get('heure')) || 0

  const houle = (
    <Mesure
      key="h"
      nom="Houle"
      valeur={m?.houle == null ? '…' : `${f(m.houle)} m`}
      detail={m?.periode == null ? undefined : `toutes les ${f(m.periode, 0)} s`}
    />
  )
  const vent = (
    <Mesure
      key="v"
      nom="Vent"
      valeur={m?.vent == null ? '…' : `${f(m.vent, 0)} nds`}
      detail={m ? `${direction(m.dir)}${m.rafales === null ? '' : `, rafales ${f(m.rafales, 0)}`}` : undefined}
    />
  )
  const eau = (
    <Mesure
      key="e"
      nom={data && data.eau === null ? 'Air' : 'Eau'}
      valeur={data ? `${f(data.eau ?? data.air, 0)} °C` : '…'}
      detail={data && data.eau !== null && data.air !== null ? `air ${f(data.air, 0)} °C` : undefined}
    />
  )

  return (
    <div className="space-y-7">
      <section
        aria-labelledby="spot-titre"
        className="relative -mx-5 -mt-5 flex h-[61.8svh] max-h-[36rem] min-h-[27rem] flex-col justify-end overflow-hidden rounded-b-[2.25rem] bg-linear-to-b from-[#2473d9] from-0% via-[#bde0f7] via-38% to-abysse to-75% text-white sm:mx-0 sm:mt-0 sm:rounded-[2.25rem]"
      >
        <Ocean
          houle={m?.houle ?? null}
          periode={m?.periode ?? null}
          vent={m?.vent ?? null}
          heure={heure}
          fige={fige}
          className="absolute inset-0 h-full w-full"
        />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-abysse/90 via-abysse/45 to-transparent" />
        <p className="verre-sombre absolute top-4 left-4 rounded-full px-3.5 py-1 font-display text-lg font-black tracking-tight">
          écume
        </p>
        <button
          type="button"
          onClick={() => setFige(!fige)}
          className="verre-sombre absolute top-4 right-4 min-h-11 cursor-pointer rounded-full px-4 text-sm font-semibold"
        >
          {fige ? 'Relancer la mer' : 'Figer la mer'}
        </button>

        <div className="relative space-y-3 p-5">
          <div>
            <h1 id="spot-titre" className="titre">{spot.name}</h1>
            <p className="font-semibold text-white/90">
              {spot.city}, pour le {SPORT_LABELS[sport].toLowerCase()}
            </p>
          </div>
          <div aria-live="polite" className="min-h-14">
            {v ? (
              <p key={`${spot.id}-${sport}`} className="animate-apparait font-display text-[1.375rem] leading-snug font-bold">
                <span className={`${BADGE[v.niveau]} mr-2 align-middle !px-4 !py-1.5 !text-base`}>{v.badge}</span>
                {v.phrase}
              </p>
            ) : erreur ? (
              <div role="alert" className="flex flex-wrap items-center gap-3">
                <p className="font-semibold">La météo ne répond pas. Vérifie ta connexion.</p>
                <button type="button" className="btn btn-verre !min-h-11" onClick={() => setEssai((n) => n + 1)}>
                  Réessayer
                </button>
              </div>
            ) : (
              <p role="status" className="text-lg font-semibold text-white/90">Je regarde l'océan…</p>
            )}
          </div>
          <div className="flex gap-2">{sport === 'surf' ? [houle, vent, eau] : [vent, houle, eau]}</div>
          <div className="flex gap-2">
            <Mesure
              nom="Marée estimée"
              valeur={data ? (data.maree ? (data.maree.montante ? 'Montante' : 'Descendante') : 'n.c.') : '…'}
              detail={
                data?.maree?.prochaine
                  ? `${data.maree.montante ? 'haute' : 'basse'} vers ${Number(data.maree.prochaine.slice(11, 13))} h`
                  : undefined
              }
            />
            <Mesure nom="Fond" valeur={spot.fond} detail={spot.relief} />
          </div>
        </div>
      </section>

      {data ? <AlerteSante mm={data.pluie48} force={forcePluie} /> : null}

      {cible ? <CarteSymptomes cible={cible} onFini={() => setCible(null)} /> : null}

      <section className="space-y-2 text-center">
        <Link to="/session" viewTransition className="btn btn-primary !min-h-16 w-full !text-xl !shadow-[0_14px_30px_-10px_rgb(3_105_161/0.8)]">
          Je me mets à l'eau
        </Link>
        <p className="text-abysse/80">Une photo de la plage avant, une après. Surfrider s'occupe du reste.</p>
      </section>

      <Visite />

      <section className="space-y-3" aria-labelledby="choix-titre">
        <h2 id="choix-titre" className="sous-titre !text-lg">Ton sport, ton spot</h2>
        <div role="group" aria-label="Ton sport" className="flex rounded-full bg-abysse/6 p-1">
          {(Object.keys(SPORT_LABELS) as Sport[]).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={sport === s}
              onClick={() => {
                setSport(s)
                prefs.setSport(s)
              }}
              className="min-h-11 flex-1 cursor-pointer rounded-full font-semibold text-abysse/75 transition-[background-color,color,transform] duration-100 ease-out active:scale-[0.97] aria-pressed:bg-abysse aria-pressed:text-white"
            >
              {SPORT_LABELS[s]}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Ton spot" className="rangee">
          {SPOTS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={spot.id === s.id}
              onClick={() => {
                setSpotId(s.id)
                prefs.setSpot(s.id)
              }}
              className="puce snap-start"
            >
              {s.name}
            </button>
          ))}
        </div>
      </section>

      {data && data.prochains.length ? (
        <section className="space-y-3" aria-labelledby="heures-titre">
          <h2 id="heures-titre" className="sous-titre !text-lg">Les prochaines heures</h2>
          <ul className="rangee" tabIndex={0} aria-labelledby="heures-titre">
            {data.prochains.map((c) => (
              <Heure key={c.heure} c={c} sport={sport} />
            ))}
          </ul>
        </section>
      ) : null}

      <section className="space-y-2 border-t border-abysse/10 pt-6">
        <label htmlFor="pseudo" className="block font-display text-base font-bold">Ton nom de waterman</label>
        <p className="text-abysse/80">Facultatif, et sans compte. Il signe tes sessions pour Surfrider.</p>
        <input
          id="pseudo"
          value={pseudo}
          maxLength={40}
          autoComplete="nickname"
          onChange={(e) => {
            setPseudo(e.target.value)
            prefs.setPseudo(e.target.value)
          }}
          placeholder="anonyme"
          className="min-h-13 w-full rounded-full bg-ecume px-5 text-[1.0625rem] ring-1 ring-abysse/45 placeholder:text-abysse/70"
        />
      </section>

      <details className="text-sm text-abysse/80">
        <summary className="cursor-pointer py-3 font-semibold">La mer en haut de page est calculée en direct</summary>
        <p className="mt-2">
          Ce n'est pas une vidéo : dix trains de vagues se superposent, réglés sur la houle et le vent réels du spot
          (prévisions Open-Meteo). La longueur d'onde vient de la période par g·T²/2π, chaque train est 1,618 fois plus
          court que le précédent (le nombre d'or, pour que le motif ne se répète jamais) et l'horizon est posé à la
          section d'or du cadre. Zéro bibliothèque 3D. La marée est une estimation tirée du niveau de la mer heure par
          heure : pour naviguer, prends l'annuaire officiel. Ces prévisions ne disent rien de la qualité de l'eau : fie-toi
          aussi à ton œil et aux panneaux de la plage.
        </p>
      </details>
    </div>
  )
}
