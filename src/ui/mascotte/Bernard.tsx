export type Expression = 'content' | 'inquiet' | 'endormi'

// Bernard-l'ermite dans un bouchon de bouteille. SVG inline, couleurs des jetons Tailwind.
export default function Bernard({ expression, className }: { expression: Expression; className?: string }) {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true" focusable="false" className={className}>
      <g className="stroke-corail" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M24 62 L20 69" />
        <path d="M33 64 L33 70" />
        <path d="M42 62 L46 69" />
        <path d="M13 44 L10 36" />
        <path d="M22 42 L22 33" />
      </g>
      <ellipse cx="30" cy="54" rx="23" ry="12" className="fill-corail" />
      <ellipse cx="19" cy="54" rx="12" ry="8" className="fill-sable" />
      <circle cx="6" cy="57" r="5" className="fill-corail" />
      <path d="M4 52 L8 57" className="stroke-sable" strokeWidth="1.5" strokeLinecap="round" />
      <g transform="rotate(-12 48 28)">
        <rect x="31" y="8" width="35" height="40" rx="6" className="fill-ocean" />
        {[37, 43, 49, 55, 61].map((x) => (
          <line key={x} x1={x} y1="15" x2={x} y2="41" className="stroke-white" strokeOpacity="0.4" strokeWidth="2.5" strokeLinecap="round" />
        ))}
        <rect x="31" y="8" width="35" height="7" rx="3" className="fill-vague" />
        <rect x="31" y="41" width="35" height="7" rx="3" className="fill-abysse" fillOpacity="0.45" />
      </g>
      {expression === 'endormi' ? (
        <g className="stroke-abysse" strokeWidth="2" strokeLinecap="round" fill="none">
          <path d="M5 31 Q10 36 15 31" />
          <path d="M17 29 Q22 34 27 29" />
          <circle cx="18" cy="56" r="2" className="fill-abysse" />
          <text x="2" y="14" className="fill-ocean stroke-none text-[10px] font-bold">z</text>
          <text x="10" y="8" className="fill-ocean stroke-none text-[8px] font-bold">z</text>
        </g>
      ) : (
        <>
          <circle cx="10" cy="31" r="5.5" className="fill-white stroke-abysse" strokeWidth="1" />
          <circle cx="22" cy="28" r="5.5" className="fill-white stroke-abysse" strokeWidth="1" />
          {expression === 'content' ? (
            <>
              <circle cx="11" cy="32" r="2.4" className="fill-abysse" />
              <circle cx="23" cy="29" r="2.4" className="fill-abysse" />
              <path d="M12 53 Q19 61 26 53" className="stroke-abysse" strokeWidth="2" strokeLinecap="round" fill="none" />
            </>
          ) : (
            <>
              <circle cx="10" cy="29.5" r="1.8" className="fill-abysse" />
              <circle cx="22" cy="26.5" r="1.8" className="fill-abysse" />
              <path d="M5 23 L13 26 M27 21 L18 24" className="stroke-abysse" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M12 57 Q15 53 19 57 T26 57" className="stroke-abysse" strokeWidth="2" strokeLinecap="round" fill="none" />
              <path d="M31 22 q-3 5 0 7 q3 -2 0 -7z" className="fill-vague" />
            </>
          )}
        </>
      )}
    </svg>
  )
}
