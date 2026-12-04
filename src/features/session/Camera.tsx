import { useEffect, useRef, useState } from 'react'
import type { Donnees } from '../../ui/meteo'
import HudRA from './HudRA'

/** La caméra en direct n'existe qu'en https (ou localhost) et sur un navigateur qui sait la demander. */
export const cameraPossible = () =>
  typeof window !== 'undefined' && window.isSecureContext && !!navigator.mediaDevices?.getUserMedia

/** iOS demande une autorisation pour le capteur d'inclinaison. À appeler DANS le clic qui ouvre la caméra. */
export function demanderInclinaison() {
  const D = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> } | undefined
  try {
    void D?.requestPermission?.().catch(() => undefined)
  } catch {
    /* un refus n'est pas une erreur : la ligne d'horizon reste droite */
  }
}

const mouvementReduit = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

type Props = {
  meteo: Donnees | null
  onCapture: (photo: Blob) => void
  onAnnuler: () => void
  /** Refus, pas de caméra, flux coupé : l'appelant revient aux autres choix. */
  onErreur: () => void
}

/** Viseur en direct : le flux de la caméra avec le HUD de réalité augmentée par-dessus. */
export default function Camera({ meteo, onCapture, onAnnuler, onErreur }: Props) {
  const video = useRef<HTMLVideoElement>(null)
  const horizon = useRef<HTMLDivElement>(null)
  const flash = useRef<HTMLDivElement>(null)
  const flux = useRef<MediaStream | null>(null)
  const pris = useRef(false)
  const rappels = useRef({ onCapture, onAnnuler, onErreur })
  const [pret, setPret] = useState(false)
  const [fige, setFige] = useState(false)

  useEffect(() => {
    rappels.current = { onCapture, onAnnuler, onErreur }
  })

  // Ouverture et fermeture du flux : toujours coupé au démontage et quand l'onglet est caché.
  useEffect(() => {
    let annule = false
    const couper = () => {
      flux.current?.getTracks().forEach((t) => t.stop())
      flux.current = null
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 } }, audio: false })
      .then((s) => {
        if (annule) {
          s.getTracks().forEach((t) => t.stop())
          return
        }
        flux.current = s
        const v = video.current
        if (v) {
          v.srcObject = s
          v.play().catch(() => undefined)
        }
        setPret(true)
      })
      .catch(() => {
        if (!annule) rappels.current.onErreur()
      })
    const cache = () => {
      if (document.hidden && !pris.current) {
        couper()
        rappels.current.onAnnuler()
      }
    }
    document.addEventListener('visibilitychange', cache)
    return () => {
      annule = true
      document.removeEventListener('visibilitychange', cache)
      couper()
    }
  }, [])

  // Ligne d'horizon vivante : pivote de -gamma degrés (bornés à 20), sauf si l'on préfère moins de mouvement.
  useEffect(() => {
    if (mouvementReduit()) return
    let raf = 0
    let angle = 0
    const bouge = (e: DeviceOrientationEvent) => {
      if (e.gamma === null) return
      angle = Math.max(-20, Math.min(20, -e.gamma))
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0
          if (horizon.current) horizon.current.style.transform = `rotate(${angle}deg)`
        })
    }
    window.addEventListener('deviceorientation', bouge)
    return () => {
      window.removeEventListener('deviceorientation', bouge)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Attend la fin du flash avant de rendre la photo ; si on quitte entre-temps, rien n'est envoyé.
  const minuteur = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(minuteur.current), [])

  async function declencher() {
    const v = video.current
    if (!v || !v.videoWidth || pris.current) return
    pris.current = true
    setFige(true)
    // Ce que l'on voit (object-cover) est ce que l'on garde.
    const ar = v.clientWidth / v.clientHeight
    let sw = v.videoWidth
    let sh = v.videoHeight
    if (sw / sh > ar) sw = sh * ar
    else sh = sw / ar
    const sx = (v.videoWidth - sw) / 2
    const sy = (v.videoHeight - sh) / 2
    const ratio = Math.min(1, 1600 / Math.max(sw, sh))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(sw * ratio)
    canvas.height = Math.round(sh * ratio)
    const ctx = canvas.getContext('2d')
    const blob = ctx
      ? (ctx.drawImage(v, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height),
        await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', 0.85)))
      : null
    flux.current?.getTracks().forEach((t) => t.stop())
    flux.current = null
    if (!blob) {
      rappels.current.onErreur()
      return
    }
    navigator.vibrate?.(12)
    const delai = mouvementReduit() ? 0 : 150
    if (delai) flash.current?.animate([{ opacity: 0 }, { opacity: 0.8 }, { opacity: 0 }], { duration: delai })
    minuteur.current = window.setTimeout(() => rappels.current.onCapture(blob), delai)
  }

  return (
    <div className="absolute inset-0">
      <video
        ref={video}
        autoPlay
        playsInline
        muted
        aria-label="Ce que voit ta caméra"
        className="absolute inset-0 h-full w-full bg-abysse object-cover"
      />
      <HudRA meteo={meteo} viseur horizonRef={horizon} />
      <div ref={flash} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-white opacity-0" />
      {!pret ? (
        <p role="status" className="verre-sombre absolute inset-x-8 top-1/2 -translate-y-1/2 rounded-3xl p-4 text-center font-semibold">
          Autorise la caméra pour voir la plage.
        </p>
      ) : null}
      <div className="absolute inset-x-5 bottom-6 flex items-center justify-center">
        <button
          type="button"
          className="btn btn-verre absolute left-0 !min-h-11 !px-4 text-base"
          onClick={onAnnuler}
          disabled={fige}
        >
          Annuler
        </button>
        <button
          type="button"
          aria-label="Prendre la photo"
          disabled={!pret || fige}
          onClick={() => void declencher()}
          className="grid size-[72px] cursor-pointer place-items-center rounded-full border-4 border-white transition-transform duration-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="size-14 rounded-full bg-white" />
        </button>
      </div>
    </div>
  )
}
