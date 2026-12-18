// Flashcards (FLASHCARDS.json): definities, eenheden, formules, wat-gebeurt-er-als. Eigen FSRS-schema per kaart
// (bf:fc:<id>): eerst wat vervallen is, dan nieuwe (per hoofdstuk), tot 30 per keer.
import { useEffect, useState } from 'react'
import { State } from 'ts-fsrs'
import { OnderwerpKiezer } from '../../../components/Oefen'
import { PaginaTitel, SessieKader, SessieKlaar } from '../../../components/Pagina'
import { db } from '../../../lib/db'
import type { KaartSpec } from '../../../lib/questions'
import { logVan, nieuweKaart, pasToe, RATING_LABEL } from '../../../lib/srs'
import { useApp } from '../../../state'
import { FLASHCARDS } from '../bank'
import { HOOFDSTUK_CODES, HOOFDSTUK_NAAM, type KaartVraag } from '../types'
import Rijk from '../ui/Rijk'

const spec = (k: KaartVraag): KaartSpec => ({ id: k.id, type: 'biofys', hoofdstuk: k.hoofdstuk, prof: k.concept, soort: 'concept' as KaartSpec['soort'], fsrs: true })

export default function BiofysFlashcards() {
  const { inst } = useApp()
  const [hfd, setHfd] = useState<Set<string>>(new Set())
  const [rij, setRij] = useState<KaartVraag[] | null>(null)
  const [i, setI] = useState(0)
  const [open, setOpen] = useState(false)
  const [stand, setStand] = useState({ juist: 0, fout: 0 })
  const [due, setDue] = useState<Set<string>>(new Set())
  const [bekend, setBekend] = useState<Set<string>>(new Set())

  useEffect(() => {
    void db.kaarten.where('id').startsWith('bf:fc:').toArray().then((ks) => {
      const nu = Date.now()
      setBekend(new Set(ks.map((k) => k.id)))
      setDue(new Set(ks.filter((k) => k.state !== State.New && k.due.getTime() <= nu).map((k) => k.id)))
    })
  }, [rij])

  const binnen = FLASHCARDS.filter((k) => !hfd.size || hfd.has(k.hoofdstuk))
  const start = () => {
    const vervallen = binnen.filter((k) => due.has(k.id))
    const nieuw = binnen.filter((k) => !bekend.has(k.id))
    setRij([...vervallen, ...nieuw].slice(0, 30))
    setI(0)
    setStand({ juist: 0, fout: 0 })
  }

  if (rij && i >= rij.length)
    return (
      <div className="card space-y-3 text-center">
        <SessieKlaar res={{ totaal: stand.juist + stand.fout, juist: stand.juist, fout: stand.fout }} titel="Flashcards klaar" eenheid="kaarten" />
        <button className="btn btn-primary" onClick={() => setRij(null)}>Terug</button>
      </div>
    )
  if (rij) {
    const k = rij[i]
    const beoordeel = async (r: 1 | 2 | 3 | 4) => {
      const nu = new Date()
      const rec = (await db.kaarten.get(k.id)) ?? nieuweKaart(spec(k), nu)
      await db.kaarten.put(pasToe(rec, r, nu, inst.retentie).rec)
      await db.logs.add(logVan(spec(k), r, r >= 3 ? 1 : 0, 0, 'leren', nu))
      setStand((s) => (r >= 3 ? { ...s, juist: s.juist + 1 } : { ...s, fout: s.fout + 1 }))
      setOpen(false)
      setI(i + 1)
    }
    return (
      <SessieKader positie={i + 1} totaal={rij.length} stand={stand}>
        <div className="space-y-4">
          <span className="chip">{k.hoofdstuk}</span>
          <h2 className="text-lg font-bold"><Rijk tekst={k.voor} /></h2>
          {!open ? (
            <button className="btn btn-primary" onClick={() => setOpen(true)}>Toon antwoord</button>
          ) : (
            <>
              <p className="rounded-xl border border-slate-200 p-3 dark:border-slate-700"><Rijk tekst={k.achter} /></p>
              <p className="text-xs text-slate-500">Bron: {k.bron}</p>
              <div className="flex flex-wrap gap-2">{([1, 2, 3, 4] as const).map((r) => <button key={r} className={`btn ${r === 3 ? 'btn-primary' : ''}`} onClick={() => void beoordeel(r)}>{RATING_LABEL[r]}</button>)}</div>
            </>
          )}
        </div>
      </SessieKader>
    )
  }
  const vervallen = binnen.filter((k) => due.has(k.id)).length
  const nieuw = binnen.filter((k) => !bekend.has(k.id)).length
  return (
    <div className="space-y-5">
      <PaginaTitel>Flashcards</PaginaTitel>
      <OnderwerpKiezer
        onderwerpen={HOOFDSTUK_CODES.map((h) => ({ id: h, kort: h, titel: HOOFDSTUK_NAAM[h], ids: FLASHCARDS.filter((k) => k.hoofdstuk === h).map((k) => k.id) })).filter((o) => o.ids.length)}
        gekozen={(id) => hfd.has(id)}
        kies={(id) => setHfd((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })}
        alles={{ aan: !hfd.size, kies: () => setHfd(new Set()) }}
        eenheid="kaarten"
      />
      <div className="card flex flex-wrap items-center gap-3 !p-4">
        <p className="mr-auto text-sm">{vervallen} te herhalen, {nieuw} nieuw (tot 30 per keer)</p>
        <button className="btn btn-primary" disabled={!vervallen && !nieuw} onClick={start}>Start</button>
      </div>
    </div>
  )
}
