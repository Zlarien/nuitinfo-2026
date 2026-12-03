// Fait parler Bernard depuis n'importe quelle page : crier('erreur', 'Photo trop lourde').
export type TypeCri = 'succes' | 'erreur' | 'info'
export type DetailCri = { type: TypeCri; message?: string }

export const EVENEMENT_MASCOTTE = 'ecume:mascotte'

export function crier(type: TypeCri, message?: string) {
  window.dispatchEvent(new CustomEvent<DetailCri>(EVENEMENT_MASCOTTE, { detail: { type, message } }))
}
