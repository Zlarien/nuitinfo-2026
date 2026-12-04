// Plages d'exemple pour le juré (ou toi) qui n'a pas de plage sous la main : deux images dessinées
// au canvas, une plage propre et la même, salie. Aucun fichier à télécharger.
const L = 1200
const H = 1500
const HORIZON = 620
const RIVAGE = 1030

type RGB = [number, number, number]
const css = ([r, g, b]: RGB, a = 1) => `rgba(${r},${g},${b},${a})`

const PALETTES = {
  propre: {
    cielHaut: [0, 90, 255] as RGB, cielBas: [60, 175, 255] as RGB,
    merHaut: [0, 80, 190] as RGB, merBas: [0, 150, 220] as RGB,
    sableHaut: [240, 214, 150] as RGB, sableBas: [222, 190, 135] as RGB,
  },
  sale: {
    cielHaut: [185, 140, 100] as RGB, cielBas: [225, 185, 140] as RGB,
    merHaut: [155, 105, 45] as RGB, merBas: [190, 130, 65] as RGB,
    sableHaut: [215, 140, 80] as RGB, sableBas: [190, 122, 66] as RGB,
  },
}

function degrade(ctx: CanvasRenderingContext2D, y0: number, y1: number, a: RGB, b: RGB) {
  const g = ctx.createLinearGradient(0, y0, 0, y1)
  g.addColorStop(0, css(a))
  g.addColorStop(1, css(b))
  ctx.fillStyle = g
  ctx.fillRect(0, y0, L, y1 - y0)
}

/** Générateur pseudo-aléatoire à graine : la même plage à chaque fois. */
function hasard(graine: number) {
  let s = graine
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
}

function bouteille(ctx: CanvasRenderingContext2D, x: number, y: number, a: number, couleur: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(a)
  ctx.fillStyle = couleur
  ctx.strokeStyle = 'rgba(20,30,40,.55)'
  ctx.lineWidth = 4
  ctx.beginPath()
  // roundRect manque avant Safari 16 : un rectangle droit fait l'affaire.
  if (ctx.roundRect) ctx.roundRect(-70, -26, 120, 52, 20)
  else ctx.rect(-70, -26, 120, 52)
  ctx.fill()
  ctx.stroke()
  ctx.fillRect(48, -12, 30, 24)
  ctx.fillStyle = '#d33'
  ctx.fillRect(76, -14, 18, 28)
  ctx.fillStyle = 'rgba(255,255,255,.55)'
  ctx.fillRect(-52, -16, 80, 8)
  ctx.restore()
}

function sac(ctx: CanvasRenderingContext2D, x: number, y: number, k: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(k, k)
  ctx.fillStyle = 'rgba(245,245,240,.92)'
  ctx.strokeStyle = 'rgba(60,60,60,.5)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(-60, 20)
  ctx.bezierCurveTo(-90, -30, -30, -70, 0, -40)
  ctx.bezierCurveTo(30, -75, 90, -30, 62, 22)
  ctx.bezierCurveTo(30, 48, -30, 44, -60, 20)
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-10, -40)
  ctx.quadraticCurveTo(0, -85, 22, -52)
  ctx.stroke()
  ctx.restore()
}

function bouchon(ctx: CanvasRenderingContext2D, x: number, y: number, couleur: string) {
  ctx.fillStyle = couleur
  ctx.strokeStyle = 'rgba(0,0,0,.4)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.ellipse(x, y, 26, 18, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
}

function megot(ctx: CanvasRenderingContext2D, x: number, y: number, a: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(a)
  ctx.fillStyle = '#f4efe4'
  ctx.fillRect(-26, -7, 34, 14)
  ctx.fillStyle = '#d98a2b'
  ctx.fillRect(8, -7, 20, 14)
  ctx.restore()
}

function canette(ctx: CanvasRenderingContext2D, x: number, y: number, a: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(a)
  ctx.fillStyle = '#c8ccd0'
  ctx.strokeStyle = 'rgba(0,0,0,.45)'
  ctx.lineWidth = 3
  ctx.fillRect(-45, -24, 90, 48)
  ctx.strokeRect(-45, -24, 90, 48)
  ctx.fillStyle = '#c0282d'
  ctx.fillRect(-20, -24, 40, 48)
  ctx.restore()
}

function filet(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.strokeStyle = 'rgba(40,90,60,.9)'
  ctx.lineWidth = 3
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath()
    ctx.moveTo(i * 28, -70)
    ctx.quadraticCurveTo(i * 36, 0, i * 24, 70)
    ctx.stroke()
  }
  for (let j = -3; j <= 3; j++) {
    ctx.beginPath()
    ctx.moveTo(-150, j * 22)
    ctx.quadraticCurveTo(0, j * 22 + 26, 150, j * 22 - 8)
    ctx.stroke()
  }
  ctx.restore()
}

function dessiner(sale: boolean): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = L
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error("Ton navigateur ne sait pas dessiner la plage d'exemple.")
  const p = sale ? PALETTES.sale : PALETTES.propre
  const rnd = hasard(7)

  degrade(ctx, 0, HORIZON, p.cielHaut, p.cielBas)
  // Soleil et son halo.
  const halo = ctx.createRadialGradient(880, 330, 10, 880, 330, 300)
  halo.addColorStop(0, sale ? 'rgba(255,240,200,.6)' : 'rgba(255,250,220,.95)')
  halo.addColorStop(1, 'rgba(255,250,220,0)')
  ctx.fillStyle = halo
  ctx.fillRect(0, 0, L, HORIZON)
  ctx.fillStyle = sale ? 'rgba(255,235,190,.8)' : '#fffbe0'
  ctx.beginPath()
  ctx.arc(880, 330, 62, 0, Math.PI * 2)
  ctx.fill()

  // Mer, avec quelques reflets, puis sable avec un rivage ondulé.
  degrade(ctx, HORIZON, RIVAGE + 60, p.merHaut, p.merBas)
  ctx.fillStyle = sale ? 'rgba(220,200,160,.28)' : 'rgba(255,255,255,.35)'
  for (let i = 0; i < 38; i++) ctx.fillRect(rnd() * L, HORIZON + 20 + rnd() * 330, 60 + rnd() * 120, 5)

  const rivage = (dy: number) => {
    ctx.beginPath()
    ctx.moveTo(0, RIVAGE + dy)
    for (let x = 0; x <= L; x += 40) ctx.lineTo(x, RIVAGE + dy + Math.sin(x / 95) * 22)
    ctx.lineTo(L, H)
    ctx.lineTo(0, H)
    ctx.closePath()
  }
  rivage(-24) // écume
  ctx.fillStyle = sale ? 'rgba(235,225,200,.9)' : '#ffffff'
  ctx.fill()
  rivage(0)
  const sable = ctx.createLinearGradient(0, RIVAGE, 0, H)
  sable.addColorStop(0, css(p.sableHaut))
  sable.addColorStop(1, css(p.sableBas))
  ctx.fillStyle = sable
  ctx.fill()

  // Grains de sable.
  ctx.fillStyle = sale ? 'rgba(80,55,35,.35)' : 'rgba(150,115,70,.25)'
  for (let i = 0; i < 260; i++) ctx.fillRect(rnd() * L, RIVAGE + 40 + rnd() * (H - RIVAGE - 40), 4, 4)

  if (!sale) {
    // Quelques coquillages seulement.
    ctx.fillStyle = '#f7efe2'
    for (const [x, y] of [[250, 1130], [780, 1260], [520, 1400]]) {
      ctx.beginPath()
      ctx.ellipse(x, y, 20, 14, 0.4, 0, Math.PI * 2)
      ctx.fill()
    }
    return canvas
  }

  // Déchets : une douzaine, bien visibles.
  bouteille(ctx, 230, 1020, -0.35, 'rgba(120,190,230,.85)')
  bouteille(ctx, 840, 1150, 0.5, 'rgba(110,200,140,.85)')
  bouteille(ctx, 440, 1330, 0.15, 'rgba(235,235,235,.85)')
  sac(ctx, 640, 1030, 1.5)
  sac(ctx, 170, 1290, 1.2)
  sac(ctx, 960, 1360, 1.3)
  bouchon(ctx, 350, 1170, '#e23d3d')
  bouchon(ctx, 560, 1240, '#2d6fd6')
  bouchon(ctx, 980, 1040, '#f2c230')
  megot(ctx, 700, 1330, 0.4)
  megot(ctx, 120, 1100, -0.3)
  megot(ctx, 860, 1270, 1.1)
  canette(ctx, 390, 1450, 0.3)
  canette(ctx, 1040, 1230, -0.5)
  filet(ctx, 600, 1150)
  // Voile terne sur l'ensemble : la plage a l'air fatiguée.
  ctx.fillStyle = 'rgba(90,70,45,.10)'
  ctx.fillRect(0, 0, L, H)
  return canvas
}

/** `avant` : la plage propre. `apres` : la même, avec des déchets. */
export function plageExemple(kind: 'before' | 'after'): Promise<Blob> {
  const canvas = dessiner(kind === 'after')
  return new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error("La plage d'exemple n'a pas pu être dessinée."))), 'image/jpeg', 0.85),
  )
}
