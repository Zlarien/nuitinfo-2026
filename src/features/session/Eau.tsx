import { api, type Photo } from '../../ui/api'
import type { Donnees } from '../../ui/meteo'
import HudRA from './HudRA'

/** Écran « dans l'eau » : la photo avant en plus petit, le chrono par-dessus façon HUD. */
export default function Eau({ photo, temps, meteo }: { photo: Photo | undefined; temps: string; meteo: Donnees | null }) {
  return (
    <div className="relative -mx-5 aspect-[4/5] overflow-hidden bg-abysse sm:mx-auto sm:max-w-xs sm:rounded-[1.75rem]">
      {photo ? (
        <img src={api.mediaUrl(photo.url)} alt="Ta photo de la plage avant la session" className="h-full w-full object-cover brightness-75" />
      ) : null}
      <HudRA meteo={meteo} />
      <p
        role="timer"
        aria-label="Durée de la session"
        className="verre-sombre absolute inset-x-6 top-1/2 -translate-y-1/2 rounded-3xl py-4 text-center font-display text-or-2 font-black tabular-nums"
      >
        {temps}
      </p>
    </div>
  )
}
