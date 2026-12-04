// Spots communs à toutes les zones (voir CONTRACT.md). Coordonnées approximatives.
// fond : nature du fond marin ; relief : ce qu'il faut en savoir avant d'y aller.
export type Spot = { id: string; name: string; city: string; lat: number; lon: number; fond: string; relief: string }

export const SPOTS: Spot[] = [
  { id: 'biarritz-grande-plage', name: 'Grande Plage', city: 'Biarritz', lat: 43.4832, lon: -1.5586, fond: 'Sable', relief: 'rochers sur les côtés' },
  { id: 'anglet-cavaliers', name: 'Les Cavaliers', city: 'Anglet', lat: 43.5196, lon: -1.5277, fond: 'Sable', relief: 'bancs qui bougent' },
  { id: 'hossegor-graviere', name: 'La Gravière', city: 'Hossegor', lat: 43.6745, lon: -1.4433, fond: 'Sable', relief: 'casse près du bord' },
  { id: 'lacanau-ocean', name: 'Lacanau Océan', city: 'Lacanau', lat: 45.0016, lon: -1.2027, fond: 'Sable', relief: 'baïnes, courant' },
]
