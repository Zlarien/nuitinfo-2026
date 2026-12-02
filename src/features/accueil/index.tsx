// Modèle de page : copie ce dossier sous src/features/<ta-zone>/ et change meta.
export const meta = { path: '/', label: 'Accueil' }

export default function Accueil() {
  return (
    <section>
      <h1 className="text-3xl font-bold">Nuit de l'Info 2026</h1>
      <p className="mt-2">Le squelette est en ligne. Le sujet arrive à 16h39.</p>
    </section>
  )
}
