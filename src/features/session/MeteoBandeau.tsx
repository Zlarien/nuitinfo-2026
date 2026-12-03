import type { ReactNode } from 'react'
import { prefs } from '../../ui/prefs'
import { calculerVerdict, direction, f, type Donnees } from '../../ui/meteo'
import { Fleche } from './HudRA'

const PASTILLE = 'shrink-0 rounded-2xl bg-white px-3 py-2 ring-1 ring-abysse/10'
const BADGES = { ok: 'badge-ok', moyen: 'badge-warn', non: 'badge-danger' } as const

function Pastille({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <div className={PASTILLE}>
      <p className="text-xs text-abysse/80">{titre}</p>
      <p className="flex items-center gap-1.5 whitespace-nowrap text-base font-bold tabular-nums">{children}</p>
    </div>
  )
}

/** Bandeau météo compact du spot, sur une ligne (défile sur mobile). */
export default function MeteoBandeau({ data, erreur }: { data: Donnees | null; erreur: boolean }) {
  if (erreur) return <p className="text-sm text-abysse/80">Météo indisponible pour le moment, ta session reste utilisable.</p>
  if (!data) {
    return (
      <div role="status" aria-label="Chargement de la météo" className="flex gap-2">
        {[0, 1, 2].map((k) => (
          <div key={k} className="h-14 w-28 animate-pulse rounded-2xl bg-abysse/10 motion-reduce:animate-none" />
        ))}
      </div>
    )
  }
  const m = data.maintenant
  const v = calculerVerdict(prefs.sport(), m)
  return (
    <div role="region" aria-label="Conditions du spot" tabIndex={0} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
      <div className={`${PASTILLE} flex w-72 items-center gap-3`}>
        <span className={`${BADGES[v.niveau]} shrink-0`}>{v.badge}</span>
        <span className="text-sm leading-snug">{v.phrase}</span>
      </div>
      {m.houle !== null ? (
        <Pastille titre="Houle">
          {f(m.houle)} m{m.periode !== null ? ` · ${f(m.periode, 0)} s` : ''}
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
  )
}
