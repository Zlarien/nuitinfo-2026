import type { ReactNode, Ref } from 'react'
import type { Photo } from '../../ui/api'
import { direction, f, type Donnees } from '../../ui/meteo'

/* Effet de viseur « réalité augmentée » : purement visuel, rien n'est mesuré sur l'image. */

export function infosMeteo(d: Donnees | null) {
  const m = d?.maintenant
  return {
    houle: m && m.houle !== null ? `Houle ${f(m.houle)} m${m.periode !== null ? `, ${f(m.periode, 0)} s` : ''}` : null,
    vent: m && m.vent !== null ? `Vent ${f(m.vent, 0)} nœuds ${direction(m.dir)}`.trim() : null,
    dir: m?.dir ?? null,
    eau: d && d.eau !== null ? `Eau ${f(d.eau, 0)} °C` : null,
  }
}

/** Flèche du vent : `dir` est la provenance, la flèche montre où il va. */
export function Fleche({ dir, className = 'size-4' }: { dir: number | null; className?: string }) {
  if (dir === null) return null
  return (
    <svg viewBox="0 0 16 16" className={className} style={{ transform: `rotate(${dir + 180}deg)` }} fill="currentColor" aria-hidden="true">
      <path d="M8 1 13 14 8 11 3 14Z" />
    </svg>
  )
}

export function Coins({ className = 'inset-3' }: { className?: string }) {
  const c = 'absolute size-6 border-white'
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute ${className}`}>
      <span className={`${c} left-0 top-0 border-l-4 border-t-4`} />
      <span className={`${c} right-0 top-0 border-r-4 border-t-4`} />
      <span className={`${c} bottom-0 left-0 border-b-4 border-l-4`} />
      <span className={`${c} bottom-0 right-0 border-b-4 border-r-4`} />
    </div>
  )
}

export function Jauge({ score, className = '' }: { score: number; className?: string }) {
  const s = Math.max(0, Math.min(100, Math.round(score)))
  const c = 2 * Math.PI * 16
  const couleur = s < 30 ? 'stroke-algue' : s < 60 ? 'stroke-corail' : 'stroke-alerte'
  return (
    <svg viewBox="0 0 40 40" className={`size-14 rounded-full bg-white/90 shadow-lg ${className}`} aria-hidden="true">
      <circle cx="20" cy="20" r="16" fill="none" strokeWidth="4" className="stroke-abysse/15" />
      <circle
        cx="20" cy="20" r="16" fill="none" strokeWidth="4" strokeLinecap="round"
        strokeDasharray={`${(c * s) / 100} ${c}`} transform="rotate(-90 20 20)" className={couleur}
      />
      <text x="20" y="24" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-abysse font-display">{s}</text>
    </svg>
  )
}

export const PILULE = 'verre-sombre rounded-full px-2.5 py-1 font-display text-xs font-semibold tabular-nums'

function Tag({ children, className, rev = false }: { children: ReactNode; className: string; rev?: boolean }) {
  return (
    <div className={`absolute flex items-center ${rev ? 'flex-row-reverse' : ''} ${className}`}>
      <span className={`${PILULE} flex items-center gap-1.5`}>{children}</span>
      <span className="h-px w-6 bg-white/80" />
      <span className="size-1.5 rounded-full bg-white" />
    </div>
  )
}

/** Cadres de détection : positions pseudo-aléatoires mais stables (hash de photo.id). Un effet, pas une détection réelle. */
export function detections(p: Photo) {
  // « heuristique-couleur » est le nom de la méthode du serveur, pas une chose vue sur la photo.
  const textes = p.labels.filter((l) => !l.startsWith('heuristique')).slice(0, 3)
  if (!textes.length) {
    if (p.waste_count > 0) textes.push(`déchets visibles : ${p.waste_count}`)
    if (p.pollution_score >= 50) textes.push('eau : aspect trouble')
  }
  let h = Math.imul(p.id, 2654435761) >>> 0
  const rnd = () => (h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296
  return textes.map((texte) => {
    const w = 26 + rnd() * 16
    const hh = 14 + rnd() * 10
    return { texte, w, h: hh, x: 6 + rnd() * (88 - w), y: 42 + rnd() * (46 - hh) }
  })
}

/** `horizonRef` : la ligne d'horizon du viseur, que la caméra fait pivoter avec le capteur d'inclinaison. */
type Props = { meteo: Donnees | null; photo?: Photo; analysing?: boolean; viseur?: boolean; horizonRef?: Ref<HTMLDivElement> }

export default function HudRA({ meteo, photo, analysing = false, viseur = false, horizonRef }: Props) {
  const i = infosMeteo(meteo)
  const marques = photo && !analysing ? detections(photo) : []
  const vent = i.vent && (
    <>
      <Fleche dir={i.dir} />
      {i.vent}
    </>
  )
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <Coins />
      {viseur ? (
        <>
          <div ref={horizonRef} className="absolute -inset-x-1/4 top-1/3 will-change-transform">
            <div className="border-t border-dashed border-white/80" />
            <span className={`${PILULE} absolute right-[calc(25%+1.25rem)] top-0 -translate-y-full px-2 py-0.5`}>horizon</span>
          </div>
          <span className="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full border-2 border-white/90 motion-reduce:animate-none">
            <span className="absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
          </span>
          {i.houle ? <Tag className="left-4 top-[37%]">{i.houle}</Tag> : null}
          {vent ? <Tag rev className="right-4 top-[12%]">{vent}</Tag> : null}
          {i.eau ? <Tag className="left-4 top-[48%]">{i.eau}</Tag> : null}
        </>
      ) : (
        <>
          {i.houle ? <Tag className="left-4 top-4">{i.houle}</Tag> : null}
          {vent ? <Tag className="left-4 top-12">{vent}</Tag> : null}
          {i.eau ? <Tag className="left-4 top-20">{i.eau}</Tag> : null}
          {photo && !analysing ? <Jauge score={photo.pollution_score} className="animate-apparait absolute right-4 top-4" /> : null}
          {analysing ? (
            <span className={`${PILULE} absolute bottom-5 left-1/2 -translate-x-1/2 animate-pulse text-sm motion-reduce:animate-none`}>
              Analyse en cours
            </span>
          ) : null}
          {marques.map((m, k) => (
            <div
              key={k}
              className="animate-apparait absolute rounded-xl border-2 border-white"
              style={{ left: `${m.x}%`, top: `${m.y}%`, width: `${m.w}%`, height: `${m.h}%`, animationDelay: `${300 + k * 250}ms` }}
            >
              <span className={`${PILULE} absolute -top-7 whitespace-nowrap ${m.x > 50 ? 'right-0' : 'left-0'}`}>{m.texte}</span>
            </div>
          ))}
        </>
      )}
    </div>
  )
}

/** Mêmes informations que le HUD, en texte pour les lecteurs d'écran. */
export function resumeHud(meteo: Donnees | null, photo?: Photo): string {
  const parts = Object.values({ ...infosMeteo(meteo), dir: null })
  if (photo) parts.push(`Score ${Math.round(photo.pollution_score)} sur 100`, ...detections(photo).map((d) => d.texte))
  return parts.filter(Boolean).join('. ') + '.'
}
