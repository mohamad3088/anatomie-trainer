// Een reeks gesloten vragen na elkaar (sessie, oefenen, controlevragen bij Lezen, trainers).
import { useMemo, useRef, useState } from 'react'
import { SessieKader, SessieKlaar } from '../../../components/Pagina'
import { useApp } from '../../../state'
import { onthoud } from '../gezien'
import { bewaar } from '../kaarten'
import { opgaveVoor } from '../opgave'
import { volledig } from '../score'
import { VraagKaart } from './VraagKaart'

export type ReeksUitslag = { totaal: number; juist: number; fout: number }

export function Reeks({ ids, bron, onKlaar, kort = false, concepten = false, naKlaar }: {
  ids: string[]
  bron: 'sessie' | 'oefenen' | 'leren'
  onKlaar?: (r: ReeksUitslag) => void
  /** compact (onder een sectie van Lezen) */
  kort?: boolean
  /** FSRS van de concepten bijwerken (dagelijkse sessie) */
  concepten?: boolean
  naKlaar?: React.ReactNode
}) {
  const { inst } = useApp()
  const [pos, setPos] = useState(0)
  const [stand, setStand] = useState({ juist: 0, fout: 0 })
  const begin = useRef(Date.now())
  // per positie één opgave (een generator geeft telkens nieuwe getallen)
  const opgaven = useMemo(() => ids.map((id) => opgaveVoor(id)), [ids])
  const volgende = () => {
    if (pos + 1 >= ids.length) onKlaar?.({ totaal: ids.length, ...stand })
    setPos(pos + 1)
    if (!kort) window.scrollTo(0, 0)
  }
  if (pos >= ids.length) {
    if (kort) return null
    return (
      <div className="card space-y-3 text-center">
        <SessieKlaar res={{ totaal: ids.length, ...stand, ms: Date.now() - begin.current }} />
        {naKlaar}
      </div>
    )
  }
  const o = opgaven[pos]
  if (!o) {
    // onbekende kaart (bv. na een nieuwe import): overslaan
    queueMicrotask(volgende)
    return null
  }
  const inhoud = (
    <VraagKaart
      key={`${ids[pos]}#${pos}`}
      opgave={o}
      onAntwoord={(u) => {
        setStand((s) => (volledig(u.punten) ? { ...s, juist: s.juist + 1 } : { ...s, fout: s.fout + 1 }))
        onthoud(ids[pos])
        void bewaar(ids[pos], u, bron, { retentie: inst.retentie, concepten })
      }}
      onVolgende={volgende}
    />
  )
  if (kort) return <div className="space-y-2"><p className="text-xs text-slate-500">Vraag {pos + 1} van {ids.length}</p>{inhoud}</div>
  return <SessieKader positie={pos + 1} totaal={ids.length} stand={stand}>{inhoud}</SessieKader>
}
