import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../ui/api'
import { PIECES, ajouterAuMusee } from '../../ui/musee'

const CLE = 'fiche-precedente'

const COMPTEURS = [
  ['swimmers', 'baigneur', 'Baigneurs'],
  ['practitioners', 'pratiquant', 'Autres pratiquants'],
  ['boats_fishing', 'bateau de pêche', 'Bateaux de pêche'],
  ['boats_leisure', 'bateau de loisir', 'Bateaux de loisir'],
  ['boats_sail', 'bateau à voile', 'Bateaux à voile'],
] as const

// Liste du sujet Surfrider : ce qui finit dans l'eau avec nous, ou depuis la côte.
const PRODUITS = [
  'crème solaire',
  'parfum / déodorant',
  'crème hydratante',
  'maquillage',
  'essence (moteur)',
  'cigarette',
  'engrais / pesticides',
  'peintures',
  'autre',
]

// Observations sur le milieu : ce qu'on voit ou sent sans instrument.
const EAU = ['Eau trouble', 'Mousse', 'Mauvaise odeur', 'Reflets huileux', 'Eau colorée', 'Algues en masse']

type Valeurs = { n: Record<string, number>; produits: string[] }

function charger(): Valeurs {
  try {
    const v = JSON.parse(localStorage.getItem(CLE) ?? '')
    return { n: { ...v.n }, produits: Array.isArray(v.produits) ? v.produits : [] }
  } catch {
    return { n: {}, produits: [] }
  }
}

/** Fiche rapide facultative, repliée par défaut, sous le comparateur. */
export default function Fiche({ sessionId }: { sessionId: number }) {
  const [ouvert, setOuvert] = useState(false)
  const [v, setV] = useState<Valeurs>(charger)
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'fait'>('saisie')
  const [erreur, setErreur] = useState<string | null>(null)
  const [passe, setPasse] = useState(false)
  const [dechets, setDechets] = useState<string[]>([])
  const [eau, setEau] = useState<string[]>([])
  const [ajoutes, setAjoutes] = useState(0)

  if (passe) return null

  const bouge = (k: string, d: number) => setV((p) => ({ ...p, n: { ...p.n, [k]: Math.max(0, (p.n[k] ?? 0) + d) } }))
  const bascule = (p: string) =>
    setV((x) => ({ ...x, produits: x.produits.includes(p) ? x.produits.filter((y) => y !== p) : [...x.produits, p] }))

  const basculeDechet = (id: string) =>
    setDechets((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]))

  async function envoyer() {
    setEtat('envoi')
    setErreur(null)
    const notes = [
      dechets.length ? 'Déchets vus : ' + PIECES.filter((p) => dechets.includes(p.id)).map((p) => p.nom).join(', ') : '',
      eau.length ? "Aspect de l'eau : " + eau.join(', ') : '',
    ]
      .filter(Boolean)
      .join('. ')
    // Compteurs jamais touchés : « non renseigné », pas zéro, pour ne pas fausser les moyennes de Surfrider.
    const compte = Object.keys(v.n).length > 0
    const n = (k: string) => (compte ? (v.n[k] ?? 0) : null)
    try {
      await api.updateSession(sessionId, {
        swimmers: n('swimmers'),
        practitioners: n('practitioners'),
        boats_fishing: n('boats_fishing'),
        boats_leisure: n('boats_leisure'),
        boats_sail: n('boats_sail'),
        products: v.produits,
        ...(notes ? { notes } : {}),
      })
      if (dechets.length) {
        ajouterAuMusee(dechets)
        setAjoutes(dechets.length)
      }
      try {
        localStorage.setItem(CLE, JSON.stringify(v))
      } catch {
        /* stockage indisponible : tant pis */
      }
      setEtat('fait')
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Ta fiche n'est pas partie. Vérifie ta connexion puis réessaie.")
      setEtat('saisie')
    }
  }

  if (etat === 'fait')
    return (
      <div role="status" className="card animate-apparait space-y-3">
        <p className="font-semibold">
          Merci ! Ta fiche est enregistrée. C'est avec ces observations que Surfrider suit l'état des plages.
        </p>
        {ajoutes > 0 ? (
          <Link to="/musee" className="btn btn-secondary w-full">
            Voir mes pièces au musée
          </Link>
        ) : null}
      </div>
    )

  return (
    <section className="card space-y-4" aria-label="Fiche rapide pour Surfrider">
      <button
        type="button"
        className="btn btn-secondary w-full"
        aria-expanded={ouvert}
        onClick={() => setOuvert(!ouvert)}
      >
        Aider Surfrider en 20 secondes
      </button>
      {ouvert ? (
        <div id="fiche-corps" className="animate-apparait space-y-4">
          <p>
            Surfrider croise ce que tu vois, la fréquentation de la plage et les produits utilisés avec la qualité de
            l'eau : ça l'aide à comprendre d'où viennent les pollutions. Tout est facultatif, sans compte.
          </p>
          <div role="group" aria-labelledby="fiche-dechets">
            <p id="fiche-dechets" className="font-semibold">Des déchets sur le sable ?</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PIECES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={dechets.includes(p.id)}
                  onClick={() => basculeDechet(p.id)}
                  className="puce ring-1 ring-abysse/15"
                >
                  {p.nom}
                </button>
              ))}
            </div>
          </div>
          <div role="group" aria-labelledby="fiche-eau">
            <p id="fiche-eau" className="font-semibold">Et l'eau, elle avait l'air comment ?</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {EAU.map((o) => (
                <button
                  key={o}
                  type="button"
                  aria-pressed={eau.includes(o)}
                  onClick={() => setEau((e) => (e.includes(o) ? e.filter((x) => x !== o) : [...e, o]))}
                  className="puce ring-1 ring-abysse/15"
                >
                  {o}
                </button>
              ))}
            </div>
          </div>
          <div role="group" aria-labelledby="fiche-monde" className="space-y-2">
            <p id="fiche-monde" className="font-semibold">Du monde autour de toi ?</p>
            {COMPTEURS.map(([k, mot, label]) => (
              <div key={k} className="flex items-center justify-between gap-2">
                <span className="font-semibold">{label}</span>
                <span className="flex items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary !min-h-12 !min-w-12 !p-0 text-2xl"
                    aria-label={`Retirer un ${mot}`}
                    onClick={() => bouge(k, -1)}
                  >
                    −
                  </button>
                  <output aria-live="polite" aria-label={label} className="w-10 text-center text-2xl font-black tabular-nums">
                    {v.n[k] ?? 0}
                  </output>
                  <button
                    type="button"
                    className="btn btn-secondary !min-h-12 !min-w-12 !p-0 text-2xl"
                    aria-label={`Ajouter un ${mot}`}
                    onClick={() => bouge(k, 1)}
                  >
                    +
                  </button>
                </span>
              </div>
            ))}
          </div>
          <div role="group" aria-labelledby="fiche-produits">
            <p id="fiche-produits" className="font-semibold">Produits utilisés aujourd'hui</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRODUITS.map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={v.produits.includes(p)}
                  onClick={() => bascule(p)}
                  className="puce ring-1 ring-abysse/15"
                >
                  {p[0].toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>
          {erreur ? (
            <div role="alert" className="rounded-2xl bg-alerte/10 p-4 text-alerte ring-1 ring-alerte/40">
              <p className="font-semibold">{erreur}</p>
              <button type="button" className="btn btn-secondary mt-3" onClick={envoyer}>
                Réessayer
              </button>
            </div>
          ) : null}
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" className="btn btn-sombre" onClick={envoyer} disabled={etat === 'envoi'}>
              {etat === 'envoi' ? 'Envoi…' : 'Envoyer à Surfrider'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setPasse(true)}>
              Passer
            </button>
          </div>
        </div>
      ) : null}
    </section>
  )
}
