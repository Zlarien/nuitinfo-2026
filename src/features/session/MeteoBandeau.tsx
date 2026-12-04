import type { ReactNode } from 'react'
import { prefs } from '../../ui/prefs'
import { calculerVerdict, direction, f, type Donnees } from '../../ui/meteo'
import { Fleche } from './HudRA'

const PASTILLE = 'flex shrink-0 snap-start items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-sm font-semibold tabular-nums whitespace-nowrap shadow-carte'
const BADGES = { ok: 'badge-ok', moyen: 'badge-warn', non: 'badge-danger' } as const

function Pastille({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <p className={PASTILLE}>
      <span className="font-normal text-abysse/80">{titre}</span>
      {children}
    </p>
  )
}

/** Bandeau météo compact du spot, sur une ligne (défile sur mobile). */
export default function MeteoBandeau({ data, erreur }: { data: Donnees | null; erreur: boolean }) {
  if (erreur) return <p className="text-sm text-abysse/80">Météo indisponible pour le moment, ta session reste utilisable.</p>
  if (!data) {
    return (
      <div role="status" aria-label="Chargement de la météo" className="flex gap-2">
        {[0, 1, 2].map((k) => (
          <div key={k} className="h-9 w-24 animate-pulse rounded-full bg-abysse/10 motion-reduce:animate-none" />
        ))}
      </div>
    )
  }
  const m = data.maintenant
  const v = calculerVerdict(prefs.sport(), m)
  return (
    <div className="space-y-2">
      <div role="region" aria-label="Conditions du spot" tabIndex={0} className="rangee">
        <p className={`${PASTILLE} !px-2`}>
          <span className={BADGES[v.niveau]}>{v.badge}</span>
        </p>
        {m.houle !== null ? (
          <Pastille titre="Houle">
            {f(m.houle)} m{m.periode !== null ? `, ${f(m.periode, 0)} s` : ''}
          </Pastille>
        ) : null}
        {m.vent !== null ? (
          <Pastille titre="Vent">
            <Fleche dir={m.dir} />
            {f(m.vent, 0)} nœuds {direction(m.dir)}
          </Pastille>
        ) : null}
        {data.eau !== null ? <Pastille titre="Eau">{f(data.eau, 0)} °C</Pastille> : null}
      </div>
      <p className="text-sm text-abysse/80">{v.phrase}</p>
    </div>
  )
}
