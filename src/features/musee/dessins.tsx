import type { ReactNode } from 'react'

// Dessins des pièces du musée. viewBox 96 x 96, traits arrondis, jetons de design + gris clair.
const A = '#04263a' // abysse
const O = '#0369a1' // ocean
const V = '#0891d1' // vague
const L = '#5ad1e6' // lagon
const S = '#f6ecd9' // sable
const G = '#dbe4ea' // gris clair
const C = '#b4410e' // corail
const W = '#ffffff'

const trait = { stroke: A, strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

const FORME_FILET = 'M16 30c10-14 54-14 64 0 6 14 2 34-10 44-12 8-32 8-44 0C14 64 10 44 16 30z'

const DESSINS: Record<string, ReactNode> = {
  megot: (
    <g {...trait}>
      <path d="M62 50c-6-6 6-10 0-16" fill="none" stroke={V} />
      <rect x="14" y="60" width="30" height="16" rx="6" fill="#e3b46a" />
      <path d="M22 66h.1M30 70h.1M37 65h.1" />
      <rect x="44" y="60" width="30" height="16" fill={W} />
      <rect x="74" y="60" width="9" height="16" rx="5" fill="#6b7a86" />
    </g>
  ),
  bouchon: (
    <g {...trait}>
      <path d="M20 56h56l-2 16a5 5 0 0 1-5 5H27a5 5 0 0 1-5-5z" fill={O} />
      <path d="M28 62v10M36 62v10M44 62v10M52 62v10M60 62v10M68 62v10" stroke={L} strokeWidth="2" />
      <ellipse cx="48" cy="56" rx="28" ry="8" fill={V} />
      <ellipse cx="48" cy="56" rx="17" ry="4.5" fill="none" stroke={L} />
    </g>
  ),
  bouteille: (
    <g {...trait}>
      <rect x="41" y="8" width="14" height="8" rx="3" fill={O} />
      <path d="M42 16h12v10c0 6 12 8 12 20v30a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6V46c0-12 12-14 12-20z" fill={L} fillOpacity="0.45" />
      <path d="M30 52h36v16H30z" fill={O} />
      <path d="M38 60h20" stroke={W} />
    </g>
  ),
  sac: (
    <g {...trait}>
      <path d="M34 36c0-20 6-24 8-24M62 36c0-20-6-24-8-24" fill="none" />
      <path d="M26 34h44l5 44a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4z" fill={G} />
      <path d="M32 46c4 8 4 18 2 28M64 46c-4 8-4 18-2 28" stroke={W} />
    </g>
  ),
  filet: (
    <g {...trait}>
      <defs>
        <clipPath id="clip-filet">
          <path d={FORME_FILET} />
        </clipPath>
      </defs>
      <path d={FORME_FILET} fill={L} fillOpacity="0.25" stroke="none" />
      <g clipPath="url(#clip-filet)" stroke={O} strokeWidth="2">
        <path d="M0 20L96 116M-20 20L76 116M20 20L116 116M40 20l76 96M60 20l56 96M0 60L56 4M0 90L86 4M20 100L96 24M50 100L96 54M0 30L26 4" />
        <path d="M96 20L0 116M116 20L20 116M76 20L-20 116M56 20L-20 96M36 20L-20 76" />
      </g>
      <path d={FORME_FILET} fill="none" />
      <circle cx="74" cy="22" r="7" fill={C} />
    </g>
  ),
  canette: (
    <g {...trait}>
      <path d="M30 24v50c0 4 8 8 18 8s18-4 18-8V24" fill={C} />
      <path d="M30 24c0-4 8-7 18-7s18 3 18 7-8 7-18 7-18-3-18-7z" fill={G} />
      <ellipse cx="48" cy="24" rx="8" ry="2.5" fill="none" />
      <path d="M30 40c10 5 26-3 36 0M30 58c10 5 26-3 36 0" stroke={W} />
    </g>
  ),
  gobelet: (
    <g {...trait}>
      <path d="M26 30h44l-6 48a4 4 0 0 1-4 4H36a4 4 0 0 1-4-4z" fill={W} />
      <path d="M29 46h38l-1 10H30z" fill={C} stroke="none" />
      <rect x="22" y="24" width="52" height="8" rx="4" fill={G} />
      <path d="M54 24l4-10" />
    </g>
  ),
  verre: (
    <g {...trait}>
      <rect x="42" y="8" width="12" height="6" rx="3" fill={G} />
      <path d="M43 14h10v14c0 6 11 8 11 20v28a6 6 0 0 1-6 6H38a6 6 0 0 1-6-6V48c0-12 11-14 11-20z" fill="#2f9e6a" />
      <path d="M40 52v20" stroke="#bfe9d3" />
      <rect x="32" y="58" width="32" height="12" fill={S} />
    </g>
  ),
  fragment: (
    <g {...trait}>
      <path d="M14 56l18-18 14 8-4 22-22 4z" fill={V} />
      <path d="M50 40l22-10 10 20-14 16-20-6z" fill={O} />
      <path d="M44 76l12-10 14 4-4 12z" fill={L} />
    </g>
  ),
  masque: (
    <g {...trait}>
      <path d="M26 44c-10 0-14 10-8 18M70 44c10 0 14 10 8 18" fill="none" />
      <path d="M24 38c8-6 40-6 48 0v28c-8 10-40 10-48 0z" fill="#bfe3f2" />
      <path d="M28 48c14 4 26 4 40 0M28 56c14 4 26 4 40 0" stroke={V} />
    </g>
  ),
}

export default function Dessin({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" className="h-full w-full">
      <ellipse cx="48" cy="86" rx="28" ry="5" fill={A} fillOpacity="0.14" />
      {DESSINS[id]}
    </svg>
  )
}
