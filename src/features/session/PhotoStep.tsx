import { useEffect, useRef, useState } from 'react'
import { api, type Photo, type Session } from '../../ui/api'
import type { Donnees } from '../../ui/meteo'
import Camera, { cameraPossible, demanderInclinaison } from './Camera'
import { plageExemple } from './exemples'
import HudRA, { resumeHud } from './HudRA'
import { resizeImage } from './resize'

type Props = {
  kind: 'before' | 'after'
  sessionId: number
  title: string
  intro: string
  continueLabel: string
  skipLabel: string
  meteo: Donnees | null
  /** Appelée au clic sur « continuer » ou « passer ». Peut lever une erreur : on reste sur l'étape. */
  onContinue: (session: Session | null) => Promise<void>
}

export function scoreLabel(score: number): { text: string; badge: string } {
  // Mêmes seuils que le viseur (HudRA) et la page Impact : 30 et 60.
  if (score < 30) return { text: 'Plage plutôt propre', badge: 'badge-ok' }
  if (score < 60) return { text: 'Quelques déchets visibles', badge: 'badge-warn' }
  return { text: 'Plage bien chargée', badge: 'badge-danger' }
}

export const FRAME = 'relative -mx-5 aspect-[4/5] overflow-hidden bg-abysse sm:mx-0 sm:aspect-[4/3] sm:rounded-[1.75rem]'

const LIEN = 'mx-auto flex min-h-11 items-center px-4 font-semibold text-ocean underline underline-offset-4 disabled:opacity-50'

export default function PhotoStep({ kind, sessionId, title, intro, continueLabel, skipLabel, meteo, onContinue }: Props) {
  const [busy, setBusy] = useState<'analyse' | 'suite' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [pending, setPending] = useState<Blob | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [live, setLive] = useState(false)
  const [avis, setAvis] = useState<string | null>(null)
  const [cameraKO, setCameraKO] = useState(false)
  const [exemple, setExemple] = useState(false)
  const [refaire, setRefaire] = useState(false)
  const fichier = useRef<HTMLInputElement>(null)

  const photo: Photo | undefined = session?.photos.find((p) => p.kind === kind)

  // Libère l'aperçu local quand il change ou quand on quitte l'étape.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  /** Chemin d'envoi unique : fichier choisi, photo de la caméra ou plage d'exemple. */
  async function send(image: Blob) {
    setBusy('analyse')
    setError(null)
    setPending(image)
    try {
      const blob = await resizeImage(image)
      setPreview(URL.createObjectURL(blob))
      setSession(await api.uploadPhoto(sessionId, kind, blob))
      setPending(null)
      setPreview(null)
      setRefaire(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : "La photo n'est pas partie. Vérifie ta connexion puis réessaie.")
    } finally {
      setBusy(null)
    }
  }

  async function next(s: Session | null) {
    setBusy('suite')
    setError(null)
    try {
      await onContinue(s)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ça n'a pas marché. Vérifie ta connexion puis réessaie.")
      setBusy(null)
    }
  }

  async function essayerExemple() {
    setBusy('analyse')
    setError(null)
    setAvis(null)
    try {
      const image = await plageExemple(kind)
      setExemple(true)
      await send(image)
    } catch (e) {
      setError(e instanceof Error ? e.message : "La plage d'exemple n'a pas pu être dessinée.")
      setBusy(null)
    }
  }

  function ouvrirCamera() {
    demanderInclinaison()
    setAvis(null)
    setLive(true)
  }

  const disabled = busy !== null
  const analysing = busy === 'analyse'
  const alt = kind === 'before' ? 'Ta photo de la plage avant la session' : 'Ta photo de la plage après la session'
  const apercu = analysing || (error && preview) ? preview : null
  const shownUrl = apercu ?? (photo && !refaire ? api.mediaUrl(photo.url) : null)
  const note = photo ? scoreLabel(photo.pollution_score) : null

  return (
    <section className="space-y-5" aria-labelledby={`photo-${kind}-titre`}>
      <div>
        <h2 id={`photo-${kind}-titre`} className="font-display text-[1.75rem] font-black leading-tight tracking-[-0.02em]">{title}</h2>
        <p className="mt-1 text-lg text-abysse/80">{intro}</p>
      </div>

      <input
        ref={fichier}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (f) {
            setExemple(false)
            setAvis(null)
            void send(f)
          }
        }}
      />

      {shownUrl ? (
        <div className={FRAME}>
          <img src={shownUrl} alt={alt} className={`h-full w-full object-cover ${analysing ? 'blur-sm' : ''}`} />
          {analysing ? (
            <div aria-hidden="true" className="animate-scan pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-transparent via-white/40 to-transparent motion-reduce:animate-none" />
          ) : null}
          <HudRA meteo={meteo} photo={photo} analysing={analysing} />
          {exemple ? (
            <span className="verre-sombre absolute right-4 top-[5.5rem] rounded-full px-3 py-1 text-sm font-semibold">
              Plage d'exemple
            </span>
          ) : null}
        </div>
      ) : (
        <div className={FRAME}>
          {live ? (
            <Camera
              meteo={meteo}
              onCapture={(b) => {
                setLive(false)
                setExemple(false)
                void send(b)
              }}
              onAnnuler={() => setLive(false)}
              onErreur={() => {
                setLive(false)
                setCameraKO(true)
                setAvis('Caméra indisponible. Choisis une photo à la place.')
              }}
            />
          ) : (
            <>
              <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(120%_70%_at_50%_100%,rgb(90_209_230/0.35),transparent)]" />
              <HudRA meteo={meteo} viseur />
              <div className="absolute inset-x-5 bottom-6 mx-auto grid max-w-xs gap-3">
                {!cameraKO && cameraPossible() ? (
                  <button type="button" className="btn btn-primary" disabled={disabled} onClick={ouvrirCamera}>
                    Ouvrir la caméra
                  </button>
                ) : null}
                <button type="button" className="btn btn-verre" disabled={disabled} onClick={() => fichier.current?.click()}>
                  Choisir une photo
                </button>
                <button type="button" className="btn btn-verre" disabled={disabled} onClick={() => void essayerExemple()}>
                  Essayer avec une plage d'exemple
                </button>
              </div>
            </>
          )}
        </div>
      )}

      <p aria-live="polite" className={analysing ? 'text-lg font-semibold' : 'sr-only'}>
        {analysing ? 'Analyse de la plage…' : ''}
      </p>

      <p className="sr-only">{resumeHud(meteo, photo)}</p>

      {avis ? (
        <p role="alert" className="rounded-2xl bg-corail/10 p-4 font-semibold text-corail ring-1 ring-corail/30">
          {avis}
        </p>
      ) : null}

      {photo && note && !analysing && shownUrl ? (
        <div className="animate-apparait card flex items-center gap-4">
          <p className="text-or-2 font-display font-black leading-none tabular-nums">{Math.round(photo.pollution_score)}</p>
          <div className="space-y-1">
            <span className={note.badge}>{note.text}</span>
            <p className="text-sm text-abysse/80">
              Score de 0 (propre) à 100 : déchets visibles et aspect de l'eau, pas la qualité bactérienne. Les
              cadres sur la photo sont une illustration.
            </p>
          </div>
        </div>
      ) : null}

      {error ? (
        <div role="alert" className="rounded-2xl bg-alerte/10 p-4 text-alerte ring-1 ring-alerte/40">
          <p className="font-semibold">{error}</p>
          {pending ? (
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="btn btn-secondary" onClick={() => void send(pending)} disabled={disabled}>
                Réessayer
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={disabled}
                onClick={() => {
                  setPending(null)
                  setPreview(null)
                  setError(null)
                }}
              >
                Prendre une autre photo
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {live ? null : photo && shownUrl ? (
        <div className="grid gap-3">
          <button type="button" className="btn btn-primary" disabled={disabled} onClick={() => void next(session)}>
            {busy === 'suite' ? 'Un instant…' : continueLabel}
          </button>
          <button type="button" className="btn btn-secondary" disabled={disabled} onClick={() => setRefaire(true)}>
            Refaire la photo
          </button>
        </div>
      ) : photo ? (
        <button type="button" className={LIEN} onClick={() => setRefaire(false)}>
          Garder ma photo
        </button>
      ) : (
        <button type="button" className={LIEN} disabled={disabled} onClick={() => void next(null)}>
          {skipLabel}
        </button>
      )}
    </section>
  )
}
