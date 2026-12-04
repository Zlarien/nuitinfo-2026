// Réduit une photo côté navigateur avant envoi : côté max 1600 px, JPEG 0,8.
const MAX_SIDE = 1600

export async function resizeImage(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    .catch(() => createImageBitmap(file)) // navigateurs qui refusent l'option
    .catch(() => null)
  if (!bitmap) throw new Error("Impossible de lire cette photo. Essaie avec une autre image.")
  const ratio = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * ratio)
  canvas.height = Math.round(bitmap.height * ratio)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error("Ce navigateur ne peut pas préparer la photo. Essaie avec un autre.")
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', 0.8))
  if (!blob) throw new Error("La photo n'a pas pu être préparée. Reprends-en une.")
  return blob
}
