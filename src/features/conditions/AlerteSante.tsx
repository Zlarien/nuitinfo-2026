// Bandeau santé réutilisable (alerte #13). Il ne mesure pas l'eau : il prévient seulement après de fortes pluies.
export const SEUIL_PLUIE_MM = 10

export default function AlerteSante({ mm, force = false }: { mm: number; force?: boolean }) {
  if (!force && mm < SEUIL_PLUIE_MM) return null
  return (
    <div role="alert" className="rounded-[1.75rem] bg-alerte p-5 text-white shadow-carte">
      <p className="text-lg font-bold">Fortes pluies récentes : risque bactérien plus élevé (otites, gastro).</p>
      <p className="mt-1">
        Surfrider conseille d'attendre 48 h après de fortes pluies.
        {mm > 0 && <> Il est tombé environ {mm.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} mm ces 48 dernières heures.</>}
      </p>
    </div>
  )
}
