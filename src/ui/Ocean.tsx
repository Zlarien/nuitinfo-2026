// La mer du spot, calculée en direct dans un shader WebGL (aucune bibliothèque 3D).
// Dix trains de vagues superposés :
//  - la longueur d'onde du premier vient de la période réelle de la houle : L = g·T² / 2π ;
//  - chaque train est φ fois plus court que le précédent (φ = 1,618…, le nombre d'or) : comme φ est
//    le plus irrationnel des nombres, le motif ne se répète jamais à l'œil ;
//  - les directions sont réparties par la suite du nombre d'or, et s'ouvrent quand le vent monte ;
//  - chaque train avance à sa vraie vitesse en eau profonde : ω = √(g·k).
// L'horizon est placé à la section d'or du cadre. Le ciel suit l'heure qu'il est.
import { useEffect, useRef } from 'react'

type Props = {
  /** Met la mer en pause (bouton « Figer la mer »). */
  fige?: boolean
  /** Hauteur de houle en mètres. */
  houle: number | null
  /** Période en secondes. */
  periode: number | null
  /** Vent en nœuds. */
  vent: number | null
  /** Heure locale de 0 à 24 (par défaut : maintenant). */
  heure?: number
  className?: string
}

const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }'

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uT, uL, uS0, uChop, uSpread, uEcume, uNuit;
uniform vec3 uZen, uHor, uSoleil, uSun, uEau, uClair;
const float PHI = 1.61803398875;
const float PI = 3.14159265359;
const float HORIZON = 0.618;
const float HC = 3.0;
const float FOV = 0.9;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

vec3 ciel(vec3 d, float etoiles){
  float e = clamp(d.y * 2.6, 0.0, 1.0);
  vec3 c = mix(uHor, uZen, pow(e, 0.6));
  float s = max(dot(d, uSun), 0.0);
  c += uSoleil * (pow(s, 90.0) * 0.3 + pow(s, 5000.0) * 5.0);
  c += etoiles * uNuit * step(0.9975, hash(floor(d.xy * 260.0))) * e * 0.9;
  return c;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec3 d = normalize(vec3((uv.x - 0.5) * (uRes.x / uRes.y) * FOV, (uv.y - HORIZON) * FOV, 1.0));
  vec3 col;
  if (d.y >= 0.0) {
    col = ciel(d, 1.0);
  } else {
    float t = HC / -d.y;
    vec2 p = d.xz * t;
    float empreinte = t * t / (HC * uRes.y * FOV);
    float k0 = 2.0 * PI / uL;
    vec2 pente = vec2(0.0);
    float h = 0.0;
    for (int i = 0; i < 10; i++) {
      float fi = float(i);
      float k = k0 * pow(PHI, fi);
      float ang = (fract(fi * PHI) - 0.5) * uSpread;
      vec2 dir = vec2(sin(ang), -cos(ang));
      float raideur = i < 3 ? uS0 : uChop;
      float fondu = 1.0 / (1.0 + pow(k * empreinte * 1.5, 2.0));
      float ph = k * dot(dir, p) - sqrt(9.81 * k) * uT + fi * PHI * PI;
      h += raideur * sin(ph) * fondu / (k / k0);
      pente += raideur * dir * cos(ph) * fondu;
    }
    vec3 n = normalize(vec3(-pente.x, 1.0, -pente.y));
    float fres = 0.02 + 0.98 * pow(1.0 - max(dot(n, -d), 0.0), 5.0);
    vec3 r = reflect(d, n);
    r.y = abs(r.y);
    vec3 corps = mix(uEau, uClair, clamp(0.22 + 0.5 * h / max(uS0, 0.03), 0.0, 0.6));
    col = mix(corps, ciel(r, 0.0), fres);
    col += uSoleil * pow(max(dot(r, uSun), 0.0), 260.0) * 2.5;
    float mousse = smoothstep(0.34, 0.5, length(pente)) * uEcume;
    col = mix(col, vec3(0.93, 0.96, 0.97), mousse * 0.65);
    float brume = 1.0 - exp(-t * 0.0016);
    col = mix(col, ciel(normalize(vec3(d.x, 0.004, d.z)), 0.0), brume * brume);
  }
  col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`

type Vec3 = [number, number, number]
type Palette = { zen: Vec3; hor: Vec3; soleil: Vec3; sun: Vec3; eau: Vec3; clair: Vec3; nuit: number }

const norm = (v: Vec3): Vec3 => {
  const l = Math.hypot(v[0], v[1], v[2])
  return [v[0] / l, v[1] / l, v[2] / l]
}
const JOUR: Palette = {
  zen: [0.14, 0.45, 0.85], hor: [0.74, 0.88, 0.97], soleil: [1, 0.96, 0.86], sun: norm([0.35, 0.5, 0.8]),
  eau: [0.01, 0.2, 0.34], clair: [0.0, 0.52, 0.58], nuit: 0,
}
const DORE: Palette = {
  zen: [0.2, 0.3, 0.56], hor: [1.0, 0.72, 0.46], soleil: [1.0, 0.74, 0.44], sun: norm([0.22, 0.09, 1]),
  eau: [0.03, 0.12, 0.22], clair: [0.3, 0.4, 0.42], nuit: 0,
}
const NUIT: Palette = {
  zen: [0.01, 0.03, 0.1], hor: [0.07, 0.13, 0.24], soleil: [0.5, 0.56, 0.7], sun: norm([-0.28, 0.2, 1]),
  eau: [0.0, 0.035, 0.08], clair: [0.04, 0.12, 0.2], nuit: 1,
}
/** ponytail: lever et coucher fixes (8 h 30 et 17 h 30, côte basque en décembre), à calculer par date et latitude. */
export function palette(heure: number): Palette {
  if (heure >= 9.5 && heure < 16.5) return JOUR
  if ((heure >= 7.5 && heure < 9.5) || (heure >= 16.5 && heure < 18.5)) return DORE
  return NUIT
}

/** Paramètres physiques de la mer à partir des mesures du spot. */
export function mer(houle: number | null, periode: number | null, vent: number | null) {
  const H = Math.min(Math.max(houle ?? 1, 0.1), 6)
  const T = Math.min(Math.max(periode ?? 9, 3), 20)
  const V = Math.min(Math.max(vent ?? 6, 0), 45)
  const L = (9.81 * T * T) / (2 * Math.PI) // longueur d'onde en eau profonde
  return {
    L,
    // Cambrure réelle (π·H/L), amplifiée 4 fois pour rester lisible sur un petit écran.
    s0: Math.min(Math.max((Math.PI * H * 4) / L, 0.03), 0.25),
    chop: Math.min(0.04 + 0.006 * V, 0.22),
    spread: Math.min(0.5 + V / 40, 1.6),
    ecume: Math.min(Math.max((V - 12) / 15, 0), 1),
  }
}

const maintenant = () => new Date().getHours() + new Date().getMinutes() / 60

export default function Ocean({ houle, periode, vent, heure, fige = false, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const cible = useRef<ReturnType<typeof mer> & { pal: Palette }>(null)
  const redessine = useRef<() => void>(() => {})
  const pause = useRef(fige)
  useEffect(() => {
    pause.current = fige
    if (!fige) redessine.current()
  }, [fige])

  useEffect(() => {
    cible.current = { ...mer(houle, periode, vent), pal: palette(heure ?? maintenant()) }
    redessine.current()
  }, [houle, periode, vent, heure])

  useEffect(() => {
    const canvas = ref.current
    const c0 = cible.current
    if (!canvas || !c0) return
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!gl) return // sans WebGL, le dégradé CSS du parent reste visible

    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)
      if (!s) return null
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null
    }
    const vs = shader(gl.VERTEX_SHADER, VERT)
    const fs = shader(gl.FRAGMENT_SHADER, FRAG)
    const prog = gl.createProgram()
    if (!vs || !fs || !prog) return
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const u = (nom: string) => gl.getUniformLocation(prog, nom)
    const U = {
      res: u('uRes'), t: u('uT'), L: u('uL'), s0: u('uS0'), chop: u('uChop'), spread: u('uSpread'), ecume: u('uEcume'),
      nuit: u('uNuit'), zen: u('uZen'), hor: u('uHor'), soleil: u('uSoleil'), sun: u('uSun'), eau: u('uEau'), clair: u('uClair'),
    }
    canvas.style.opacity = '1'

    const calme = matchMedia('(prefers-reduced-motion: reduce)').matches
    // Valeurs affichées : elles glissent vers la cible, pour passer d'un spot à l'autre sans à-coup.
    const vu = { L: c0.L, s0: c0.s0, chop: c0.chop, spread: c0.spread, ecume: c0.ecume, nuit: c0.pal.nuit }
    const CLES = ['zen', 'hor', 'soleil', 'sun', 'eau', 'clair'] as const
    const couleurs = {
      zen: [...c0.pal.zen], hor: [...c0.pal.hor], soleil: [...c0.pal.soleil], sun: [...c0.pal.sun], eau: [...c0.pal.eau], clair: [...c0.pal.clair],
    }
    let raf = 0
    let visible = true
    let perdu = false
    const debut = performance.now()

    const taille = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5)
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr))
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
      }
    }

    const dessine = (now: number) => {
      const c = cible.current ?? c0
      const a = calme ? 1 : 0.06
      vu.L += (c.L - vu.L) * a
      vu.s0 += (c.s0 - vu.s0) * a
      vu.chop += (c.chop - vu.chop) * a
      vu.spread += (c.spread - vu.spread) * a
      vu.ecume += (c.ecume - vu.ecume) * a
      vu.nuit += (c.pal.nuit - vu.nuit) * a
      for (const cle of CLES) for (let i = 0; i < 3; i++) couleurs[cle][i] += (c.pal[cle][i] - couleurs[cle][i]) * a
      taille()
      gl.uniform2f(U.res, canvas.width, canvas.height)
      gl.uniform1f(U.t, calme ? 3 : (now - debut) / 1000)
      gl.uniform1f(U.L, vu.L)
      gl.uniform1f(U.s0, vu.s0)
      gl.uniform1f(U.chop, vu.chop)
      gl.uniform1f(U.spread, vu.spread)
      gl.uniform1f(U.ecume, vu.ecume)
      gl.uniform1f(U.nuit, vu.nuit)
      gl.uniform3fv(U.zen, couleurs.zen)
      gl.uniform3fv(U.hor, couleurs.hor)
      gl.uniform3fv(U.soleil, couleurs.soleil)
      gl.uniform3fv(U.sun, couleurs.sun)
      gl.uniform3fv(U.eau, couleurs.eau)
      gl.uniform3fv(U.clair, couleurs.clair)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    const boucle = (now: number) => {
      raf = 0
      if (perdu) return
      dessine(now)
      if (!calme && !pause.current && visible && !document.hidden) raf = requestAnimationFrame(boucle)
    }
    const relance = () => {
      if (!raf && !perdu) raf = requestAnimationFrame(boucle)
    }
    redessine.current = relance

    // On ne calcule rien quand la mer n'est pas à l'écran ou que l'onglet est caché.
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) relance()
    })
    io.observe(canvas)
    const ro = new ResizeObserver(relance)
    ro.observe(canvas)
    document.addEventListener('visibilitychange', relance)
    const onPerdu = (e: Event) => {
      e.preventDefault()
      perdu = true
      canvas.style.opacity = '0'
    }
    canvas.addEventListener('webglcontextlost', onPerdu)
    relance()

    return () => {
      redessine.current = () => {}
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', relance)
      canvas.removeEventListener('webglcontextlost', onPerdu)
    }
  }, [])

  // Invisible tant que le shader n'a pas démarré : le dégradé du parent sert de repli.
  return <canvas ref={ref} aria-hidden="true" className={className} style={{ opacity: 0, transition: 'opacity 0.6s' }} />
}
