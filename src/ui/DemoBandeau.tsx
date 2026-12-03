import { useEffect, useState } from 'react'
import { detectDemo } from './api'

export default function DemoBandeau() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    detectDemo().then(setOn)
  }, [])
  return on ? (
    <p role="status" className="bg-sable px-4 py-2 text-center text-sm font-semibold text-abysse">
      Mode démo : tout fonctionne, et tes sessions restent dans ce navigateur.
    </p>
  ) : null
}
