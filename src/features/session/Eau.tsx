import { api, type Photo } from '../../ui/api'
import type { Donnees } from '../../ui/meteo'
import HudRA from './HudRA'

/** Écran « dans l'eau » : la photo avant en plus petit, le chrono par-dessus façon HUD. */
export default function Eau({ photo, temps, meteo }: { photo: Photo | undefined; temps: string; meteo: Donnees | null }) {
  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-xs overflow-hidden rounded-3xl bg-abysse">
      {photo ? (
        <img src={api.mediaUrl(photo.url)} alt="Ta photo de la plage avant la session" className="h-full w-full object-cover brightness-75" />
      ) : null}
      <HudRA meteo={meteo} />
      <p
        role="timer"
        aria-label="Durée de la session"
        className="absolute inset-x-6 top-1/2 -translate-y-1/2 rounded-3xl bg-abysse/60 py-3 text-center font-display text-3xl font-black tabular-nums text-white"
      >
        {temps}
      </p>
    </div>
  )
}
