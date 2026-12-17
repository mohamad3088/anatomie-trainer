// Matrixtrainer (/spijs/matrix): tabellen, koppelingen en volgordes uit OEFENINGEN_H*.json met de gedeelde
// VraagRunner (vorm matrix en volgorde). Logt per kaart sp:oef:<id>[:k<kolom>].
import { useMemo, useState } from 'react'
import { OnderwerpKiezer } from '../../../components/Oefen'
import { PaginaTitel, SessieKader, SessieKlaar } from '../../../components/Pagina'
import VraagRunner, { type Resultaat } from '../../../components/VraagRunner'
import { db } from '../../../lib/db'
import { mulberry32, shuffle, type Vraag } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { useApp } from '../../../state'
import { LEERSTOF, kort } from '../inhoud'
import ruw from '../inhoud/oefeningen.json'
import { oefVragen } from '../oefeningen'
import type { Oefening } from '../types'

export const OEFENINGEN = ruw as unknown as Oefening[]

function Runner({ vragen, klaar }: { vragen: Vraag[]; klaar: () => void }) {
  const { ctx } = useApp()
  const [i, setI] = useState(0)
  const [stand, setStand] = useState({ juist: 0, fout: 0 })
  const v = vragen[i]
  if (!v) return <div className="card space-y-3 text-center"><SessieKlaar res={{ totaal: stand.juist + stand.fout, ...stand, ms: 0 }} titel="Klaar" /><button className="btn btn-primary" onClick={klaar}>Terug</button></div>
  const na = async (r: Resultaat) => {
    setStand((s) => (r.b.oordeel === 'juist' ? { ...s, juist: s.juist + 1 } : { ...s, fout: s.fout + 1 }))
    await db.logs.add(logVan({ id: v.kaartId, hoofdstuk: v.hoofdstuk, soort: 'matrix', type: v.type, prof: v.prof }, r.rating, r.b.punten, r.ms, 'oefenen', new Date()))
    setI((x) => x + 1)
    window.scrollTo(0, 0)
  }
  return (
    <div className="space-y-3">
      <button className="btn" onClick={klaar}>Stop</button>
      <SessieKader positie={i + 1} totaal={vragen.length} stand={stand}><VraagRunner key={`${v.kaartId}-${i}`} vraag={v} ctx={ctx} fsrsKnoppen={false} onKlaar={na} /></SessieKader>
    </div>
  )
}

export default function SpijsMatrix() {
  const [h, setH] = useState('')
  const [rij, setRij] = useState<Vraag[] | null>(null)
  const lijst = useMemo(() => OEFENINGEN.filter((o) => !h || `SP${o.hoofdstuk}` === h), [h])
  if (rij) return <Runner vragen={rij} klaar={() => setRij(null)} />
  const start = (o: Oefening[]) => { const rng = mulberry32(Date.now() % 2 ** 31); setRij(shuffle(o.flatMap((x) => oefVragen(x, rng)), rng)); window.scrollTo(0, 0) }
  return (
    <div className="space-y-4">
      <PaginaTitel>Tabellen en koppelingen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Elke tabel uit de leerstof als matrix: per rij de juiste cel kiezen. Ook koppelingen en vaste volgordes. Het eerste foute vakje toont waar je redenering breekt.</p>
      {OEFENINGEN.length === 0 ? (
        <div className="card text-sm">De tabeloefeningen worden nog gemaakt.</div>
      ) : (
        <>
          <OnderwerpKiezer onderwerpen={LEERSTOF.map((x) => ({ id: x.id, kort: kort(x.id), titel: x.titel, ids: OEFENINGEN.filter((o) => `SP${o.hoofdstuk}` === x.id).map((o) => o.id) }))} gekozen={(id) => h === id} kies={(id) => setH(h === id ? '' : id)} alles={{ aan: !h, kies: () => setH('') }} />
          <button className="btn btn-primary" disabled={!lijst.length} onClick={() => start(lijst)}>Start alle {lijst.length} oefeningen</button>
          <ul className="space-y-1">
            {lijst.map((o) => (
              <li key={o.id} className="card flex flex-wrap items-center justify-between gap-2">
                <span><b>{o.titel}</b> <span className="text-xs text-slate-500">H{o.hoofdstuk} · {o.type}</span></span>
                <button className="btn" onClick={() => start([o])}>Oefen</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
