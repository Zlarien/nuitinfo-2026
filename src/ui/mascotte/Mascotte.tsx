import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Bernard, { type Expression } from './Bernard'
import { EVENEMENT_MASCOTTE, type DetailCri } from './crier'
import { ASTUCES, CLIPPY, CONSEILS_PAGE, TEXTE_DODO, TEXTE_PAR_DEFAUT } from './textes'

type Mode = 'bavard' | 'discret' | 'silence' | 'clippy'
type Bulle = { texte: string; type: 'conseil' | 'astuce' | 'info' | 'succes' | 'erreur' | 'dodo'; reglages?: boolean }

const MODES: { id: Mode; label: string }[] = [
  { id: 'bavard', label: 'Bavard : tous les conseils' },
  { id: 'discret', label: 'Discret : erreurs et clic seulement' },
  { id: 'silence', label: 'Silence : je me cache' },
  { id: 'clippy', label: 'Mode 1997 : pénible, exprès' },
]
const INACTIVITE_MS = 45_000
const FERMETURE_MS = 7_000
const DELAI_CONSEIL_MS = 1_500
const CLIPPY_MS = 12_000

function lireMode(): Mode {
  try {
    const m = localStorage.getItem('mascotte')
    return m === 'discret' || m === 'silence' || m === 'clippy' ? m : 'bavard'
  } catch {
    return 'bavard'
  }
}

const FOCUS = 'focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-vague'

// À monter une fois, dans le routeur : <Mascotte />. Les pages le font parler avec crier().
export default function Mascotte() {
  const { pathname } = useLocation()
  const [mode, setModeEtat] = useState<Mode>(lireMode)
  const [bulle, setBulle] = useState<Bulle | null>(null)
  const [dort, setDort] = useState(false)
  const vues = useRef(new Set<string>())
  const derniere = useRef(-1)
  const bouton = useRef<HTMLButtonElement>(null)
  const zoneBulle = useRef<HTMLDivElement>(null)
  const survol = useRef(false)
  const insistant = mode === 'clippy'
  const parle = mode === 'bavard' || insistant

  const setMode = (m: Mode) => {
    setModeEtat(m)
    try {
      localStorage.setItem('mascotte', m)
    } catch {
      /* navigation privée : réglage gardé seulement pour cette visite */
    }
    if (m === 'silence') setBulle(null)
    if (m === 'clippy') setBulle({ texte: "Mode 1997 activé. Je reviens toutes les douze secondes. Tu l'auras voulu.", type: 'info' })
  }

  const fermer = useCallback(() => {
    // Le focus ne revient à Bernard que s'il était dans la bulle : Échap ne le vole pas au reste de la page.
    const dedans = zoneBulle.current?.contains(document.activeElement)
    setBulle(null)
    if (dedans) bouton.current?.focus()
  }, [])

  // (1) un conseil par page et par visite
  useEffect(() => {
    const conseil = CONSEILS_PAGE[pathname]
    if (!parle || !conseil || vues.current.has(pathname)) return
    // laisse le temps de lire la page avant de parler
    const minuteur = window.setTimeout(() => {
      vues.current.add(pathname)
      setBulle({ texte: conseil, type: 'conseil' })
    }, DELAI_CONSEIL_MS)
    return () => window.clearTimeout(minuteur)
  }, [pathname, parle])

  // (2) événement global crier()
  useEffect(() => {
    const ecouter = (e: Event) => {
      const { type, message } = (e as CustomEvent<DetailCri>).detail
      if (mode === 'silence' || (type !== 'erreur' && !parle)) return
      setBulle({ texte: message ?? TEXTE_PAR_DEFAUT[type], type })
    }
    window.addEventListener(EVENEMENT_MASCOTTE, ecouter)
    return () => window.removeEventListener(EVENEMENT_MASCOTTE, ecouter)
  }, [mode, parle])

  // Mode 1997 : il revient toutes les douze secondes, qu'on l'ait demandé ou non (c'est le principe).
  useEffect(() => {
    if (!insistant) return
    let i = 0
    const parler = () => setBulle({ texte: CLIPPY[i++ % CLIPPY.length], type: 'info' })
    const minuteur = window.setInterval(parler, CLIPPY_MS)
    return () => window.clearInterval(minuteur)
  }, [insistant])

  // (3) inactivité : il s'endort, la moindre action le réveille
  useEffect(() => {
    if (mode === 'silence') return
    let minuteur = 0
    const armer = () => {
      window.clearTimeout(minuteur)
      setDort(false)
      setBulle((b) => (b?.type === 'dodo' ? null : b))
      minuteur = window.setTimeout(() => {
        setDort(true)
        if (parle) setBulle({ texte: TEXTE_DODO, type: 'dodo' })
      }, INACTIVITE_MS)
    }
    const evts = ['pointerdown', 'keydown', 'scroll', 'pointermove'] as const
    evts.forEach((n) => window.addEventListener(n, armer, { passive: true }))
    armer()
    return () => {
      window.clearTimeout(minuteur)
      evts.forEach((n) => window.removeEventListener(n, armer))
    }
  }, [mode, parle])

  // Échap ferme la bulle ; elle se ferme seule après un moment (sauf si on est dedans)
  useEffect(() => {
    if (!bulle) return
    const touche = (e: KeyboardEvent) => e.key === 'Escape' && fermer()
    window.addEventListener('keydown', touche)
    const minuteur =
      bulle.type === 'dodo' || bulle.type === 'erreur' || bulle.reglages || insistant
        ? 0
        : window.setTimeout(() => {
            if (!survol.current && !zoneBulle.current?.contains(document.activeElement)) setBulle(null)
          }, FERMETURE_MS)
    return () => {
      window.removeEventListener('keydown', touche)
      window.clearTimeout(minuteur)
    }
  }, [bulle, fermer, insistant])

  // (4) clic : une astuce au hasard, jamais deux fois la même d'affilée
  const astuce = () => {
    let i = Math.floor(Math.random() * ASTUCES.length)
    if (i === derniere.current) i = (i + 1) % ASTUCES.length
    derniere.current = i
    setBulle({ texte: ASTUCES[i], type: 'astuce', reglages: true })
  }

  if (mode === 'silence') {
    return (
      <button
        type="button"
        onClick={() => setMode('bavard')}
        className={`fixed right-3 bottom-[4.6rem] z-40 min-h-11 rounded-full bg-white px-4 text-sm font-semibold text-ocean shadow ring-1 ring-abysse/20 hover:bg-ecume ${FOCUS}`}
      >
        Rappeler Bernard
      </button>
    )
  }

  const expression: Expression = dort ? 'endormi' : bulle?.type === 'erreur' ? 'inquiet' : 'content'
  const bord = bulle?.type === 'erreur' ? 'ring-alerte' : bulle?.type === 'succes' ? 'ring-algue' : 'ring-ocean'

  return (
    <div className="pointer-events-none fixed right-3 bottom-[4.6rem] z-40 flex flex-col items-end gap-2 sm:right-4">
      <style>{'@keyframes bernard-balance{0%,100%{transform:rotate(0)}25%{transform:rotate(-6deg)}75%{transform:rotate(6deg)}}'}</style>
      <div role="status" aria-live="polite" className="sr-only">
        {bulle?.type === 'dodo' ? '' : bulle?.texte}
      </div>
      {bulle && (
        <div
          ref={zoneBulle}
          onMouseEnter={() => (survol.current = true)}
          onMouseLeave={() => (survol.current = false)}
          className={`pointer-events-auto max-h-[40vh] w-[min(16rem,calc(100vw-1rem))] animate-apparait overflow-y-auto rounded-2xl bg-white p-3 text-sm text-abysse shadow-lg ring-2 motion-reduce:animate-none ${bord}`}
        >
          <p aria-hidden="true">{bulle.texte}</p>
          {bulle.reglages && (
            <fieldset className="mt-2 border-t border-abysse/10 pt-2">
              <legend className="font-semibold text-abysse/80">Bernard est…</legend>
              {MODES.map((m) => (
                <label key={m.id} className="flex min-h-11 items-center gap-2">
                  <input
                    type="radio"
                    name="mascotte-mode"
                    checked={mode === m.id}
                    onChange={() => setMode(m.id)}
                    className={`size-5 accent-ocean ${FOCUS}`}
                  />
                  {m.label}
                </label>
              ))}
            </fieldset>
          )}
          <div className="mt-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={fermer}
              className={`min-h-11 rounded-xl border-2 border-ocean px-3 font-semibold text-ocean hover:bg-ecume ${FOCUS}`}
            >
              Fermer
            </button>
            {insistant ? (
              <button
                type="button"
                onClick={() => {
                  setMode('bavard')
                  setBulle({ texte: 'Ouf. Je redeviens fréquentable.', type: 'info' })
                }}
                className={`min-h-11 rounded-xl px-2 font-semibold text-ocean underline hover:bg-ecume ${FOCUS}`}
              >
                Quitter le mode 1997
              </button>
            ) : !bulle.reglages && (
              <button
                type="button"
                onClick={() => setBulle({ ...bulle, reglages: true })}
                className={`min-h-11 rounded-xl px-2 font-semibold text-ocean underline hover:bg-ecume ${FOCUS}`}
              >
                ⚙ Réglages
              </button>
            )}
          </div>
        </div>
      )}
      <button
        ref={bouton}
        type="button"
        onClick={astuce}
        aria-label="Bernard, la mascotte : afficher une astuce"
        className={`pointer-events-auto rounded-full ${FOCUS}`}
      >
        <Bernard
          expression={expression}
          className={`size-14 sm:size-[72px] ${bulle && !dort ? '[animation:bernard-balance_0.8s_ease-in-out_3] motion-reduce:animate-none' : ''}`}
        />
      </button>
    </div>
  )
}
