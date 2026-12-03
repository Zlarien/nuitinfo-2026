// Spots communs à toutes les zones (voir CONTRACT.md). Coordonnées approximatives.
export type Spot = { id: string; name: string; city: string; lat: number; lon: number }

export const SPOTS: Spot[] = [
  { id: 'biarritz-grande-plage', name: 'Grande Plage', city: 'Biarritz', lat: 43.4832, lon: -1.5586 },
  { id: 'anglet-cavaliers', name: 'Les Cavaliers', city: 'Anglet', lat: 43.5196, lon: -1.5277 },
  { id: 'hossegor-graviere', name: 'La Gravière', city: 'Hossegor', lat: 43.6745, lon: -1.4433 },
  { id: 'lacanau-ocean', name: 'Lacanau Océan', city: 'Lacanau', lat: 45.0016, lon: -1.2027 },
]
