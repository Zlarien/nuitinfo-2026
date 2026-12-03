import { useState, type CSSProperties } from 'react'
import { api, type Photo } from '../../ui/api'
import { Coins, Jauge } from './HudRA'
import { FRAME } from './PhotoStep'

type Props = { before: Photo | undefined; after: Photo | undefined }

/** Avant et après superposés : le curseur découpe l'image « avant ». */
export default function Comparateur({ before, after }: Props) {
  const [pos, setPos] = useState(50)
  const [sweeping, setSweeping] = useState(true)

  if (!before || !after) {
    const only = before ?? after
    return (
      <div className={FRAME}>
        {only ? (
          <img
            src={api.mediaUrl(only.url)}
            alt={`Plage ${before ? 'avant' : 'après'} la session`}
            className="h-full w-full object-cover"
          />
        ) : null}
      </div>
    )
  }

  // Pendant le balayage, --pos vient de l'animation CSS ; ensuite, du curseur.
  const style = (sweeping ? undefined : { '--pos': `${pos}%` }) as CSSProperties | undefined
  const stop = () => setSweeping(false)

  return (
    <div
      className={`${FRAME} touch-pan-y select-none ${sweeping ? 'animate-balayage' : ''}`}
      style={style}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) {
          setPos(50)
          setSweeping(false)
        }
      }}
    >
      <img src={api.mediaUrl(after.url)} alt="Plage après la session" className="absolute inset-0 h-full w-full object-cover" />
      <img
        src={api.mediaUrl(before.url)}
        alt="Plage avant la session"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: 'inset(0 calc(100% - var(--pos)) 0 0)' }}
      />
      <span className="absolute left-5 top-5 rounded-full bg-abysse/80 px-3 py-1 text-sm font-bold text-white">Avant</span>
      <span className="absolute right-5 top-5 rounded-full bg-abysse/80 px-3 py-1 text-sm font-bold text-white">Après</span>

      <Coins />
      <Jauge score={after.pollution_score} className="pointer-events-none absolute bottom-5 right-5" />

      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={pos}
        aria-label="Comparer avant et après"
        aria-valuetext={`${pos} % de la photo avant visible`}
        onPointerDown={stop}
        onKeyDown={stop}
        onChange={(e) => {
          stop()
          setPos(Number(e.target.value))
        }}
        className="peer absolute inset-0 z-10 h-full w-full cursor-ew-resize opacity-0"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-white shadow-lg peer-focus-visible:*:outline-4 peer-focus-visible:*:outline-vague"
        style={{ left: 'var(--pos)' }}
      >
        <span className="absolute left-1/2 top-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-xl font-black text-abysse shadow-lg">
          ↔
        </span>
      </div>
    </div>
  )
}
