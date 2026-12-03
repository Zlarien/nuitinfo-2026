import { useEffect, useState } from 'react'
import { api, type Photo, type Session } from '../../ui/api'
import type { Donnees } from '../../ui/meteo'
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
  if (score < 25) return { text: 'Plage plutôt propre', badge: 'badge-ok' }
  if (score < 55) return { text: 'Quelques déchets visibles', badge: 'badge-warn' }
  return { text: 'Plage bien chargée', badge: 'badge-danger' }
}

export const FRAME = 'relative -mx-4 aspect-[4/5] overflow-hidden bg-abysse sm:mx-0 sm:aspect-[4/3] sm:rounded-3xl'

export default function PhotoStep({ kind, sessionId, title, intro, continueLabel, skipLabel, meteo, onContinue }: Props) {
  const [busy, setBusy] = useState<'analyse' | 'suite' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)

  const photo: Photo | undefined = session?.photos.find((p) => p.kind === kind)

  // Libère l'aperçu local quand il change ou quand on quitte l'étape.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  async function send(file: File) {
    setBusy('analyse')
    setError(null)
    setPendingFile(file)
    try {
      const blob = await resizeImage(file)
      setPreview(URL.createObjectURL(blob))
      setSession(await api.uploadPhoto(sessionId, kind, blob))
      setPendingFile(null)
      setPreview(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Envoi impossible.')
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
      setError(e instanceof Error ? e.message : 'Une erreur est survenue.')
      setBusy(null)
    }
  }

  const inputId = `photo-${kind}`
  const disabled = busy !== null
  const analysing = busy === 'analyse'
  const alt = kind === 'before' ? 'Ta photo de la plage avant la session' : 'Ta photo de la plage après la session'
  const shownUrl = analysing || (error && preview) ? preview : photo ? api.mediaUrl(photo.url) : null

  return (
    <section className="space-y-4" aria-labelledby={`${inputId}-titre`}>
      <div>
        <h2 id={`${inputId}-titre`} className="text-2xl font-black">{title}</h2>
        <p className="mt-1 text-lg">{intro}</p>
      </div>

      <input
        id={inputId}
        type="file"
        accept="image/*"
        capture="environment"
        className="peer sr-only"
        disabled={disabled}
        onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (f) void send(f)
        }}
      />

      {shownUrl ? (
        <div className={FRAME}>
          <img src={shownUrl} alt={alt} className={`h-full w-full object-cover ${analysing ? 'blur-sm' : ''}`} />
          {analysing ? (
            <div aria-hidden="true" className="animate-scan pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-transparent via-white/40 to-transparent motion-reduce:animate-none" />
          ) : null}
          <HudRA meteo={meteo} photo={photo} analysing={analysing} />
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className={`${FRAME} flex cursor-pointer flex-col items-center justify-end p-6 pb-10 text-center peer-focus-visible:outline-4 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-vague sm:border-4 ${
            disabled ? 'pointer-events-none opacity-50' : 'hover:brightness-110'
          }`}
        >
          <HudRA meteo={meteo} viseur />
          <span className="relative mt-auto flex flex-col items-center gap-1 rounded-3xl bg-abysse/70 px-5 py-3 text-white">
            <span className="text-2xl font-black">Prends la plage en photo</span>
            <span className="text-base">Touche ici pour ouvrir l'appareil photo</span>
          </span>
        </label>
      )}

      <p className="min-h-7 text-lg font-semibold" aria-live="polite">
        {analysing ? 'Analyse de la plage…' : ''}
      </p>

      <p className="sr-only">{resumeHud(meteo, photo)}</p>

      {photo && !analysing ? (
        <p className="text-sm text-abysse/80">
          Ce score mesure les déchets visibles et l'aspect de l'eau, pas la qualité bactérienne (0 = propre).
        </p>
      ) : null}

      {error ? (
        <div role="alert" className="rounded-2xl bg-alerte/10 p-4 text-alerte ring-1 ring-alerte/40">
          <p className="font-semibold">{error}</p>
          {pendingFile ? (
            <button type="button" className="btn btn-secondary mt-3" onClick={() => send(pendingFile)} disabled={disabled}>
              Réessayer
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-3">
        {photo ? (
          <>
            <button type="button" className="btn btn-primary" disabled={disabled} onClick={() => next(session)}>
              {busy === 'suite' ? 'Un instant…' : continueLabel}
            </button>
            <label
              htmlFor={inputId}
              className={`btn btn-secondary cursor-pointer peer-focus-visible:outline-4 ${disabled ? 'pointer-events-none opacity-50' : ''}`}
            >
              Refaire la photo
            </label>
          </>
        ) : (
          <button type="button" className="btn btn-secondary" disabled={disabled} onClick={() => next(null)}>
            {skipLabel}
          </button>
        )}
      </div>
    </section>
  )
}
