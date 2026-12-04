import { useEffect, useRef, useState } from 'react'
import { api, type Session } from '../../ui/api'
import { crier } from '../../ui/mascotte/crier'
import { prefs, SPORT_LABELS } from '../../ui/prefs'
import { useMeteo } from '../../ui/meteo'
import Carnet from './Carnet'
import Comparateur from './Comparateur'
import Eau from './Eau'
import Fiche from './Fiche'
import MeteoBandeau from './MeteoBandeau'
import PhotoStep from './PhotoStep'

export const meta = { path: '/session', label: 'Ma session', order: 2 }

type Step = 'loading' | 'ready' | 'before' | 'water' | 'after' | 'result'

function stepFor(s: Session): Step {
  if (s.ended_at) return 'result'
  if (s.photos.some((p) => p.kind === 'after')) return 'after'
  if (s.photos.some((p) => p.kind === 'before')) return 'water'
  return 'before'
}

function clock(ms: number): string {
  const t = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(t / 3600)
  const m = String(Math.floor((t % 3600) / 60)).padStart(2, '0')
  const sec = String(t % 60).padStart(2, '0')
  return h > 0 ? `${h}:${m}:${sec}` : `${m}:${sec}`
}

const STEP_NAMES: Record<Step, string> = {
  loading: 'Chargement',
  ready: 'Étape 1 sur 5 : prêt',
  before: 'Étape 2 sur 5 : photo avant',
  water: "Étape 3 sur 5 : dans l'eau",
  after: 'Étape 4 sur 5 : photo après',
  result: 'Étape 5 sur 5 : résultat',
}

const STEP_NUM: Record<Step, number> = { loading: 0, ready: 1, before: 2, water: 3, after: 4, result: 5 }

export default function SessionPage() {
  const [step, setStep] = useState<Step>(() => (prefs.currentSession() ? 'loading' : 'ready'))
  const [session, setSession] = useState<Session | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const retry = useRef<(() => void) | null>(null)
  const titre = useRef<HTMLHeadingElement>(null)
  const premiere = useRef(true)

  // À chaque changement d'étape, le focus remonte au titre : clavier et lecteur d'écran repartent du haut.
  useEffect(() => {
    if (premiere.current) premiere.current = false
    else if (step !== 'loading') titre.current?.focus()
  }, [step])

  const sport = prefs.sport()
  const spot = prefs.spot()
  const { data: meteo, erreur: meteoErreur } = useMeteo(spot.lat, spot.lon)

  // Reprise d'une session en cours au chargement.
  useEffect(() => {
    const id = prefs.currentSession()
    if (!id) return
    let alive = true
    api
      .getSession(id)
      .then((s) => {
        if (!alive) return
        setSession(s)
        setStep(stepFor(s))
      })
      .catch(() => {
        if (!alive) return
        prefs.setCurrentSession(null)
        setStep('ready')
      })
    return () => {
      alive = false
    }
  }, [])

  // Chrono.
  useEffect(() => {
    if (step !== 'water') return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [step])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)
    retry.current = () => void run(action)
    try {
      await action()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ça n'a pas marché. Vérifie ta connexion puis réessaie.")
    } finally {
      setBusy(false)
    }
  }

  const start = () =>
    run(async () => {
      const s = await api.startSession({
        pseudo: prefs.pseudo(),
        sport,
        spot: spot.name,
        city: spot.city,
        lat: spot.lat,
        lon: spot.lon,
      })
      prefs.setCurrentSession(s.id)
      setSession(s)
      setNow(Date.now())
      setStep('before')
    })

  const reset = () => {
    prefs.setCurrentSession(null)
    setSession(null)
    setError(null)
    setStep('ready')
  }

  const errorBox = error ? (
    <div role="alert" className="rounded-2xl bg-alerte/10 p-4 text-alerte ring-1 ring-alerte/40">
      <p className="font-semibold">{error}</p>
      <button type="button" className="btn btn-secondary mt-3" onClick={() => retry.current?.()} disabled={busy}>
        Réessayer
      </button>
    </div>
  ) : null

  return (
    <div className="space-y-6">
      <h1 ref={titre} tabIndex={-1} className="titre outline-none">Ma session</h1>
      {step !== 'loading' ? <MeteoBandeau data={meteo} erreur={meteoErreur} /> : null}
      <p className="sr-only" aria-live="polite">{STEP_NAMES[step]}</p>
      {step !== 'loading' ? (
        <div aria-hidden="true" className="-mt-2 space-y-2">
          <p className="text-sm font-semibold uppercase tracking-wide text-abysse/80">Étape {STEP_NUM[step]} / 5</p>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= STEP_NUM[step] ? 'bg-ocean' : 'bg-abysse/15'}`} />
            ))}
          </div>
        </div>
      ) : null}

      {step === 'loading' ? <p role="status" className="text-lg">Chargement…</p> : null}

      {step === 'ready' ? (
        <section aria-labelledby="pret" className="space-y-5">
          <div className="relative -mx-5 overflow-hidden bg-abysse px-5 pb-6 pt-10 text-white sm:mx-0 sm:rounded-[1.75rem]">
            <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_110%,rgb(90_209_230/0.4),transparent)]" />
            <div className="relative space-y-5">
              <h2 id="pret" className="titre">Ta plage, avant et après</h2>
              <p className="text-lg text-white/90">
                Une photo avant de partir, une autre en revenant. On te dit si tu l'as laissée comme tu l'as trouvée.
              </p>
              <p className="verre-sombre inline-flex rounded-full px-4 py-2 font-semibold">
                {SPORT_LABELS[sport]} à {spot.name}, {spot.city}
              </p>
              {errorBox}
              <button type="button" className="btn btn-primary min-h-16 w-full text-xl" onClick={start} disabled={busy}>
                {busy ? 'On prépare ta session…' : "Je me mets à l'eau"}
              </button>
            </div>
          </div>
          <Carnet />
        </section>
      ) : null}

      {step === 'before' && session ? (
        <PhotoStep
          kind="before"
          sessionId={session.id}
          title="Photo avant : la plage telle qu'elle est"
          intro="Cadre le sable et l'eau devant toi. Pas besoin d'un chef-d'œuvre, juste de ce qu'on voit."
          continueLabel="C'est parti, direction l'eau"
          skipLabel="Passer la photo"
          meteo={meteo}
          onContinue={async (s) => {
            if (s) setSession(s)
            setNow(Date.now())
            setStep('water')
          }}
        />
      ) : null}

      {step === 'water' && session ? (
        <section className="space-y-6 text-center" aria-labelledby="eau">
          <h2 id="eau" className="sous-titre">Tu es dans l'eau</h2>
          <Eau photo={session.photos.find((x) => x.kind === 'before')} temps={clock(now - new Date(session.started_at).getTime())} meteo={meteo} />
          <p className="text-lg text-abysse/80">Profite de la vague, on garde le compte. Pense à regarder où tu mets les pieds en sortant.</p>
          <button type="button" className="btn btn-primary min-h-16 w-full text-xl" onClick={() => setStep('after')}>
            Je sors
          </button>
        </section>
      ) : null}

      {step === 'after' && session ? (
        <PhotoStep
          kind="after"
          sessionId={session.id}
          title="Photo après : et maintenant ?"
          intro="Même endroit, même cadrage si tu peux. On compare avec tout à l'heure."
          continueLabel="Voir mon résultat"
          skipLabel="Passer la photo"
          meteo={meteo}
          onContinue={async () => {
            const fin = await api.endSession(session.id, {})
            setSession(fin)
            try {
              localStorage.setItem('derniere-session', JSON.stringify({ id: fin.id, fin: fin.ended_at ?? new Date().toISOString() }))
            } catch {
              /* stockage indisponible */
            }
            prefs.ajouterCarnet({
              id: fin.id,
              fin: fin.ended_at ?? new Date().toISOString(),
              min: fin.duration_minutes,
              sport: fin.sport,
              spot: fin.spot,
              delta: fin.comparison?.score_delta ?? null,
            })
            setStep('result')
            crier('succes', "Session enregistrée. Merci pour l'océan !")
          }}
        />
      ) : null}

      {step === 'result' && session ? <Result session={session} onReset={reset} /> : null}
    </div>
  )
}

function plural(n: number, word: string) {
  return `${n} ${word}${n > 1 ? 's' : ''}`
}

function Result({ session, onReset }: { session: Session; onReset: () => void }) {
  const before = session.photos.find((p) => p.kind === 'before')
  const after = session.photos.find((p) => p.kind === 'after')
  const c = session.comparison

  let verdict: { badge: string; title: string; text: string } | null = null
  if (c) {
    const d = c.waste_delta
    // Le décompte ne s'affiche que s'il a changé : sinon il contredirait le score (aspect de l'eau et du sable).
    const wasteTxt = d > 0 ? ` (environ ${plural(d, 'déchet')} de plus)` : d < 0 ? ` (environ ${plural(-d, 'déchet')} de moins)` : ''
    if (c.score_delta >= 5) {
      verdict = {
        badge: 'badge-danger',
        title: 'Plage plus sale',
        text: `La plage a l'air plus sale qu'à ton arrivée${wasteTxt}. Un petit ramassage avant de partir ?`,
      }
    } else if (c.score_delta <= -5) {
      verdict = {
        badge: 'badge-ok',
        title: 'Plage plus propre',
        text: `Bravo, la plage a l'air plus propre qu'à ton arrivée${wasteTxt}. Tu y es peut-être pour quelque chose.`,
      }
    } else {
      verdict = {
        badge: 'badge-neutre',
        title: 'Plage pareille',
        text: `Pas de vrai changement entre tes deux photos${wasteTxt}. La plage est restée comme tu l'as trouvée.`,
      }
    }
  }

  const duration = session.duration_minutes
  const [partage, setPartage] = useState<string | null>(null)

  // Comme après une sortie de course à pied : on montre sa session, et ça donne envie aux copains.
  async function partager() {
    const texte =
      `${SPORT_LABELS[session.sport]} à ${session.spot}` +
      (duration ? `, ${duration} min dans l'eau` : '') +
      `. ${verdict ? verdict.title + '. ' : ''}Ma session compte pour l'océan, avec Écume.`
    const url = location.origin + location.pathname
    try {
      if ('share' in navigator) await navigator.share({ title: 'Écume', text: texte, url })
      else {
        await (navigator as Navigator).clipboard.writeText(`${texte} ${url}`)
        setPartage('Copié. Colle-le où tu veux.')
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError')) setPartage("Le partage n'est pas disponible sur ce navigateur.")
    }
  }

  return (
    <section className="space-y-6" aria-labelledby="resultat">
      <div>
        <h2 id="resultat" className="titre">Ta session est terminée</h2>
        <p className="mt-1 text-lg text-abysse/80">
          {SPORT_LABELS[session.sport]} à {session.spot}
          {duration === null ? '' : duration < 1 ? ", moins d'une minute dans l'eau" : `, ${duration} min dans l'eau`}.
        </p>
      </div>

      <Comparateur before={before} after={after} />
      {before && after ? (
        <p className="text-center text-sm text-abysse/80">Glisse pour passer de l'avant à l'après.</p>
      ) : null}

      <div className="card space-y-2">
        {verdict && c ? (
          <>
            <p>
              <span className={verdict.badge}>{verdict.title}</span>
            </p>
            <p className="font-display text-[4rem] font-black leading-none tabular-nums">
              {c.score_delta > 0 ? '+' : ''}
              {Math.round(c.score_delta)}
              <span className="ml-2 text-xl font-bold">{Math.abs(Math.round(c.score_delta)) >= 2 ? 'points' : 'point'}</span>
            </p>
            <p className="text-lg font-medium">{verdict.text}</p>
          </>
        ) : (
          <p className="text-lg">Il faut les deux photos pour comparer. La prochaine fois, on les prend toutes les deux.</p>
        )}
        <p className="text-sm text-abysse/80">
          Le score se base sur les déchets visibles et l'aspect de l'eau sur la photo. Ce n'est pas une mesure bactérienne.
        </p>
      </div>

      <div className="space-y-2 text-center">
        <button type="button" className="btn btn-secondary w-full" onClick={partager}>
          Partager ma session
        </button>
        <p role="status" className="text-sm text-abysse/80">{partage}</p>
      </div>

      <Fiche sessionId={session.id} />

      <button type="button" className="btn btn-primary w-full" onClick={onReset}>
        Nouvelle session
      </button>
    </section>
  )
}
