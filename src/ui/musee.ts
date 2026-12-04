// Le Musée de la laisse de mer : les déchets croisés sur la plage deviennent des pièces de collection.
// Partagé par la page Musée et par la fiche de fin de session (qui les envoie à Surfrider comme pollution visible).
// Durées : ordres de grandeur couramment cités (NOAA, ADEME). En mer, le plastique ne disparaît pas, il se fragmente.

export type Piece = {
  id: string
  nom: string
  /** Durée de vie en mer, en clair. */
  duree: string
  /** Cartel du musée : une phrase d'humour pince-sans-rire. */
  cartel: string
  /** Le fait utile, vrai et court. */
  fait: string
}

export const PIECES: Piece[] = [
  {
    id: 'megot',
    nom: 'Mégot',
    duree: '1 à 5 ans',
    cartel: 'Art minimaliste, fin du XXe siècle. Œuvre la plus reproduite de la collection.',
    fait: "Un seul mégot peut polluer jusqu'à 500 litres d'eau.",
  },
  {
    id: 'bouchon',
    nom: 'Bouchon en plastique',
    duree: '100 à 1 000 ans',
    cartel: 'Habitat contemporain. Prêt longue durée de Bernard, notre gardien.',
    fait: 'Petit et flottant, il peut être avalé par les oiseaux marins qui le prennent pour de la nourriture.',
  },
  {
    id: 'bouteille',
    nom: 'Bouteille en plastique',
    duree: 'environ 450 ans',
    cartel: 'Sculpture transparente. Vidée en dix minutes, exposée pendant quatre siècles.',
    fait: 'Elle ne disparaît pas : elle se casse en microplastiques qui entrent dans la chaîne alimentaire.',
  },
  {
    id: 'sac',
    nom: 'Sac plastique',
    duree: '10 à 20 ans',
    cartel: "Installation flottante. Imitation de méduse si réussie que les tortues s'y trompent.",
    fait: "Les tortues marines le confondent souvent avec une méduse et peuvent s'étouffer avec.",
  },
  {
    id: 'filet',
    nom: 'Filet ou cordage de pêche',
    duree: 'environ 600 ans',
    cartel: 'Tissage monumental. Continue de travailler sans son auteur.',
    fait: 'Perdu en mer, un « filet fantôme » continue de piéger poissons, phoques et dauphins.',
  },
  {
    id: 'canette',
    nom: 'Canette en aluminium',
    duree: 'environ 200 ans',
    cartel: "Ready-made métallique. Recyclable à l'infini, sauf ici.",
    fait: "L'aluminium se recycle sans fin : dans une poubelle de tri, elle redevient canette en deux mois environ.",
  },
  {
    id: 'gobelet',
    nom: 'Gobelet en polystyrène',
    duree: 'environ 50 ans',
    cartel: "Période fast-food. Très fragile : s'émiette dès qu'on le regarde.",
    fait: "Il s'effrite en billes impossibles à ramasser, que les poissons avalent.",
  },
  {
    id: 'verre',
    nom: 'Bouteille en verre',
    duree: 'au moins 4 000 ans',
    cartel: "Antiquité future. Les archéologues de l'an 6000 nous remercient.",
    fait: 'Le verre poli par la mer est joli, mais cassé sur le sable il coupe les pieds nus.',
  },
  {
    id: 'fragment',
    nom: 'Fragment de plastique',
    duree: 'il ne disparaît jamais vraiment',
    cartel: 'Œuvre anonyme, origine inconnue. La pièce la plus répandue au monde.',
    fait: "C'est l'un des déchets les plus ramassés sur les plages d'Europe lors des collectes de Surfrider.",
  },
  {
    id: 'masque',
    nom: 'Masque jetable',
    duree: "jusqu'à 450 ans",
    cartel: "Souvenir de 2020. Personne n'avait demandé une exposition permanente.",
    fait: "Ses élastiques s'emmêlent autour des pattes et des becs des oiseaux : coupe-les avant de le jeter.",
  },
]

export type Collection = Record<string, number>

/** Combien de fois chaque pièce a été ramassée, lu dans le navigateur. */
export function lireMusee(): Collection {
  try {
    const brut: unknown = JSON.parse(localStorage.getItem('musee') ?? '{}')
    const c: Collection = {}
    if (brut && typeof brut === 'object') {
      for (const p of PIECES) {
        const n = (brut as Record<string, unknown>)[p.id]
        if (typeof n === 'number' && n > 0) c[p.id] = Math.floor(n)
      }
    }
    return c
  } catch {
    return {}
  }
}

/** Ajoute des pièces à la collection (une de plus par identifiant) et renvoie la collection à jour. */
export function ajouterAuMusee(ids: string[]): Collection {
  const c = lireMusee()
  for (const id of ids) if (PIECES.some((p) => p.id === id)) c[id] = (c[id] ?? 0) + 1
  try {
    localStorage.setItem('musee', JSON.stringify(c))
  } catch {
    /* navigation privée : la collection vit le temps de la visite */
  }
  return c
}

export const totalMusee = (c: Collection) => Object.values(c).reduce((a, b) => a + b, 0)
