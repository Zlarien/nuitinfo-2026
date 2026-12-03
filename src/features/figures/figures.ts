import type { Sport } from '../../ui/api'
import type { Creneau } from '../../ui/meteo'

export type Trace = 'vague' | 'saut' | 'loop' | 'turn' | 'tube'
export type Figure = {
  id: string
  nom: string
  niveau: 1 | 2 | 3
  comment: string
  humour: string
  trace: Trace
  /** surf : houle en m ; kite et windsurf : vent en nœuds */
  min: number
  max: number
  /** surf seulement : période minimale en s (sa présence dit que la figure se juge sur la houle) */
  periode?: number
}

export const NIVEAUX = { 1: 'Débutant', 2: 'Intermédiaire', 3: 'Confirmé' } as const

export const FIGURES: Record<Sport, Figure[]> = {
  surf: [
    { id: 'surf-takeoff', nom: 'Take-off', niveau: 1, trace: 'vague', min: 0.5, max: 2, periode: 7,
      comment: "Rame, sens la vague te soulever, pousse sur les mains et pose les pieds d'un seul mouvement, regard vers la plage.",
      humour: "Le genou qui touche la planche d'abord, on appelle ça une prise de température." },
    { id: 'surf-bottom', nom: 'Bottom turn', niveau: 1, trace: 'turn', min: 0.8, max: 2.5, periode: 8,
      comment: 'En bas de la vague, plie les jambes, appuie sur le rail intérieur et tourne la tête vers la paroi.',
      humour: 'Ton virage le plus honnête : personne ne te juge, sauf la mousse.' },
    { id: 'surf-cutback', nom: 'Cutback', niveau: 2, trace: 'turn', min: 0.8, max: 2.5, periode: 8,
      comment: "Quand tu t'éloignes de la bosse, tourne les épaules et reviens vers le creux pour te recentrer sur la vague.",
      humour: "Demi-tour élégant, comme quand tu as oublié ta serviette sur la plage." },
    { id: 'surf-floater', nom: 'Floater', niveau: 2, trace: 'saut', min: 1, max: 2.5, periode: 9,
      comment: 'Monte sur la lèvre qui déferle, glisse dessus à plat et redescends avec elle, genoux souples.',
      humour: 'Tu surfes sur la crête comme un chat sur le dossier du canapé.' },
    { id: 'surf-tube', nom: 'Tube', niveau: 3, trace: 'tube', min: 1.2, max: 3, periode: 10,
      comment: "Ralentis, place-toi sous la lèvre, baisse-toi et regarde la sortie, pas les murs d'eau.",
      humour: 'Le silence dedans est magnifique. Le retour à la plage, moins.' },
    { id: 'surf-aerial', nom: 'Aerial', niveau: 3, trace: 'saut', min: 0.8, max: 2, periode: 8,
      comment: 'Prends de la vitesse vers la section, décolle sur la rampe de la lèvre et retombe les genoux fléchis, dans le sens de la vague.',
      humour: 'Dix secondes de gloire, trois mètres de chute, zéro témoin.' },
  ],
  kite: [
    { id: 'kite-waterstart', nom: 'Waterstart', niveau: 1, trace: 'vague', min: 12, max: 25,
      comment: 'Plonge le kite à 45 degrés, plie les genoux, laisse la traction te lever et pose la planche à plat.',
      humour: "Après la dixième tentative, l'élégance devient un détail." },
    { id: 'kite-saut', nom: 'Saut', niveau: 2, trace: 'saut', min: 15, max: 25,
      comment: 'Prends de la vitesse, bordure la planche, pousse sur la jambe arrière en tirant le kite vers le haut, puis ramène-le doucement.',
      humour: "Monter, c'est facile. Redescendre sans un plat, c'est un art." },
    { id: 'kite-transition', nom: 'Transition sautée', niveau: 2, trace: 'saut', min: 15, max: 25,
      comment: "Saute, change de direction en l'air en passant le kite de l'autre côté, puis retombe sur le nouveau bord.",
      humour: "Tu changes de bord sans toucher l'eau : classe, et un peu show-off." },
    { id: 'kite-loop', nom: 'Kiteloop', niveau: 3, trace: 'loop', min: 18, max: 28,
      comment: "En plein saut, plonge le kite d'un grand coup vers l'avant et laisse-le faire sa boucle avant de relâcher la barre.",
      humour: "La boucle fait tourner la tête. Pas seulement la sienne." },
    { id: 'kite-handle', nom: 'Handle pass', niveau: 3, trace: 'loop', min: 18, max: 28,
      comment: "En l'air, lâche la barre d'une main, passe-la dans le dos et reprends-la de l'autre main avant l'atterrissage.",
      humour: 'Un lancer de barre dans le dos, et ton ego fait le reste.' },
    { id: 'kite-boardoff', nom: 'Board off', niveau: 3, trace: 'loop', min: 15, max: 25,
      comment: "Déchausse-toi en l'air en gardant le kite stable, fais passer la planche autour de toi puis chausse-la à nouveau.",
      humour: 'Ta planche et toi, c\'est compliqué, mais ça va mieux.' },
  ],
  windsurf: [
    { id: 'wind-waterstart', nom: 'Waterstart', niveau: 1, trace: 'vague', min: 12, max: 25,
      comment: "Allonge la voile au vent, laisse-la te tirer hors de l'eau et glisse les pieds sur la planche sans attendre.",
      humour: 'La première fois, on boit la tasse. La deuxième, aussi, mais avec style.' },
    { id: 'wind-jibe', nom: 'Jibe', niveau: 2, trace: 'turn', min: 12, max: 25,
      comment: 'Prends de la vitesse, pousse le mât, penche la planche en tournant et change de main pour reprendre l\'autre bord.',
      humour: 'Le plus beau demi-cercle de ta journée, si la voile suit.' },
    { id: 'wind-saut', nom: 'Saut', niveau: 2, trace: 'saut', min: 15, max: 28,
      comment: 'Dans une vague ou un clapot, tire sur la voile, plie les genoux, saute et retombe pieds à plat sur la planche.',
      humour: "Voler en windsurf, c'est un grand moment. Atterrir, c'est un autre sujet." },
    { id: 'wind-carving', nom: 'Carving jibe', niveau: 3, trace: 'turn', min: 16, max: 28,
      comment: 'Garde une grande vitesse, incline fort la planche sur son rail, tourne le plus long possible et change de main au dernier moment.',
      humour: 'Ta planche sculpte l\'eau, la voile pense à autre chose.' },
    { id: 'wind-forward', nom: 'Forward loop', niveau: 3, trace: 'loop', min: 20, max: 30,
      comment: "Dans un saut, envoie la voile devant toi, plonge la tête vers l'avant et fais le tour avant d'arriver sur l'eau.",
      humour: 'Un vrai salto avant. Les chutes sont très bien notées par le public.' },
    { id: 'wind-backloop', nom: 'Back loop', niveau: 3, trace: 'loop', min: 18, max: 28,
      comment: "Décolle sur une rampe, tire sur la voile pour partir vers l'arrière, regarde ton mât et finis la rotation.",
      humour: 'Regarder le ciel la tête à l\'envers : un reset complet.' },
  ],
}

export type Verdict = 'ok' | 'limite' | 'non'

/** Verdict d'une figure pour le créneau donné ; null si la mesure manque. */
export function faisable(fig: Figure, m: Pick<Creneau, 'houle' | 'periode' | 'vent'>): Verdict | null {
  if (fig.periode !== undefined) {
    if (m.houle === null) return null
    const p = m.periode ?? 0
    if (m.houle >= fig.min && m.houle <= fig.max && p >= fig.periode) return 'ok'
    if (m.houle >= fig.min * 0.75 && m.houle <= fig.max * 1.25 && p >= fig.periode - 2) return 'limite'
    return 'non'
  }
  if (m.vent === null) return null
  if (m.vent >= fig.min && m.vent <= fig.max) return 'ok'
  if (m.vent >= fig.min - 3 && m.vent <= fig.max + 3) return 'limite'
  return 'non'
}

export function titre(n: number): string {
  if (n === 0) return 'Bouchon de liège'
  if (n <= 3) return 'Mousse en progrès'
  if (n <= 8) return 'Rideur du dimanche'
  if (n <= 14) return 'Local du spot'
  return 'Légende de la côte'
}

// Tracés stylisés sur une grille de 48 x 48.
export const TRACES: Record<Trace, string> = {
  vague: 'M4 36 Q14 14 24 30 T44 20',
  saut: 'M4 38 Q12 38 18 28 Q24 10 30 28 Q36 38 44 38',
  loop: 'M4 38 Q16 38 22 26 C14 6 38 6 28 24 Q34 38 44 38',
  turn: 'M6 10 Q6 38 24 38 Q40 38 42 14',
  tube: 'M6 40 Q4 10 28 8 Q44 8 42 28 Q38 16 26 18 Q16 20 24 32 L44 40',
}
