// Begrippen (/pmz/begrippen): flashcards begrip → definitie (max. 3 zinnen, het oude examenformaat, geen FSRS)
// of meerkeuze definitie → begrip met afleiders uit dezelfde familie.
import { useMemo, useState } from 'react'
import { AantalVeld, OefenStart } from '../../../components/Oefen'
import { PaginaTitel } from '../../../components/Pagina'
import { BANK, BEGRIPPEN, type BankSpec } from '../bank'
import { LEERSTOF, kort } from '../inhoud'
import { kiesReeks, volgendeUit } from '../ui/bankReeks'
import Reeks from '../ui/Reeks'

export default function PmzBegrippen() {
  const [vorm, setVorm] = useState<'kaart' | 'mc'>('kaart')
  const [hoofdstuk, setHoofdstuk] = useState('')
  const [alleenZ2, setAlleenZ2] = useState(false)
  const [zoek, setZoek] = useState('')
  const [aantal, setAantal] = useState(20)
  const [rij, setRij] = useState<BankSpec[] | null>(null)

  const lijst = useMemo(() => BEGRIPPEN.filter((b) => (!hoofdstuk || b.hoofdstuk === hoofdstuk) && (!alleenZ2 || b.z2)).sort((a, b) => a.term.localeCompare(b.term, 'nl')), [hoofdstuk, alleenZ2])
  const pool = useMemo(() => {
    const ids = new Set(lijst.map((b) => (vorm === 'kaart' ? b.id : `${b.id}.mc1`)))
    return BANK.filter((s) => ids.has(s.id))
  }, [lijst, vorm])
  const getoond = zoek.trim() ? lijst.filter((b) => `${b.term} ${b.definitie}`.toLowerCase().includes(zoek.trim().toLowerCase())) : lijst

  if (rij)
    return (
      <div className="space-y-4">
        <PaginaTitel>Begrippen</PaginaTitel>
        <Reeks totaal={rij.length} volgende={volgendeUit(rij)} onStop={() => setRij(null)} />
      </div>
    )
  return (
    <div className="space-y-4">
      <PaginaTitel>Begrippen</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Het oude examen vroeg begrippen uit te leggen in maximaal 3 zinnen. Flashcards: zeg of schrijf de definitie, toon ze en beoordeel jezelf. Meerkeuze: kies het begrip bij de definitie; verwante begrippen zijn de afleiders.</p>
      <div className="flex flex-wrap gap-2">
        <button className={`btn ${vorm === 'kaart' ? 'btn-primary' : ''}`} onClick={() => setVorm('kaart')}>Flashcards</button>
        <button className={`btn ${vorm === 'mc' ? 'btn-primary' : ''}`} onClick={() => setVorm('mc')}>Meerkeuze</button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="min-w-0 text-sm">Hoofdstuk
          <select className="input mt-1" value={hoofdstuk} onChange={(e) => setHoofdstuk(e.target.value)}><option value="">Alle</option>{LEERSTOF.map((h) => <option key={h.id} value={h.id}>{kort(h.id)} {h.titel}</option>)}</select>
        </label>
        <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={alleenZ2} onChange={(e) => setAlleenZ2(e.target.checked)} />Alleen de examenbegrippen uit Z2</label>
      </div>
      <OefenStart aantal={pool.length} tekst="begrippen" onStart={() => { setRij(kiesReeks(pool, aantal)); window.scrollTo(0, 0) }} links={<AantalVeld waarde={aantal} zet={setAantal} />} />
      <section className="space-y-2">
        <input className="input" type="search" placeholder="Zoek een begrip…" value={zoek} onChange={(e) => setZoek(e.target.value)} />
        <ul className="divide-y divide-slate-200 dark:divide-slate-700">
          {getoond.map((b) => (
            <li key={b.id} className="py-2 text-sm">
              <details>
                <summary className="cursor-pointer font-medium">{b.term}{b.z2 && <span className="chip ml-2">Z2</span>}{b.nietMeerGedoceerd && <span className="chip ml-2">niet meer gedoceerd</span>}</summary>
                <p className="mt-1">{b.definitie}</p>
                {b.merkInBron && <p className="mt-1 text-xs text-slate-500">Ook bekend als (merknaam in de bron): {b.merkInBron}</p>}
                <p className="mt-1 text-xs text-slate-500">{b.bron}</p>
              </details>
            </li>
          ))}
          {!getoond.length && <li className="py-2 text-sm text-slate-500">Geen begrippen gevonden.</li>}
        </ul>
      </section>
    </div>
  )
}
