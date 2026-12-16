import { PaginaTitel } from '../../../components/Pagina'
// Stellingen, misvattingen, flashcards (alleen echt geheugenwerk, eigen FSRS) en koppeloefeningen buiten H3.
import { useEffect, useMemo, useState } from 'react'
import { db } from '../../../lib/db'
import { shuffle, type KaartSpec } from '../../../lib/questions'
import { nieuweKaart, pasToe } from '../../../lib/srs'
import { useApp } from '../../../state'
import { BANK, tagsVan } from '../bouw'
import { VRAAG_SPECS } from '../kaarten'
import type { Flashcard } from '../schema'
import Md from '../ui/Md'
import { EpiReeks } from '../ui/Runner'
import { Koppelen } from './Hill'

const fcId = (f: Flashcard) => `ep:fc:${f.id.replace(/^ep-fc-/, '')}`
const fcSpec = (f: Flashcard): KaartSpec => ({ id: fcId(f), type: 'epi', hoofdstuk: `EP${f.hoofdstuk}`, prof: 'Soubry', soort: tagsVan(f.tags, f.hoofdstuk, f.kop)[0], fsrs: true })

function Flashcards() {
  const { inst } = useApp()
  const [rij, setRij] = useState<Flashcard[] | null>(null)
  const [i, setI] = useState(0)
  const [om, setOm] = useState(false)
  useEffect(() => {
    void db.kaarten.where('id').startsWith('ep:fc:').toArray().then((recs) => {
      const m = new Map(recs.map((r) => [r.id, r]))
      const nu = Date.now()
      const due = BANK.flashcards.filter((f) => (m.get(fcId(f))?.due.getTime() ?? Infinity) <= nu)
      const nieuw = shuffle(BANK.flashcards.filter((f) => !m.has(fcId(f)))).slice(0, 15)
      setRij([...shuffle(due), ...nieuw])
    })
  }, [])
  if (!BANK.flashcards.length) return <p className="card">Er zijn nog geen flashcards in de vragenbank.</p>
  if (!rij) return <p>Laden…</p>
  const f = rij[i]
  if (!f) return <p className="card">Geen flashcards meer voor vandaag ({BANK.flashcards.length} in totaal).</p>
  const beoordeel = async (r: 1 | 3 | 4) => {
    const nu = new Date()
    const spec = fcSpec(f)
    const rec = (await db.kaarten.get(spec.id)) ?? nieuweKaart(spec, nu)
    await db.kaarten.put(pasToe(rec, r, nu, inst.retentie).rec)
    setOm(false)
    setI(i + 1)
  }
  return (
    <div className="card space-y-3">
      <p className="text-xs text-slate-500">Kaart {i + 1} van {rij.length} · H{f.hoofdstuk} · {f.kop}</p>
      <Md tekst={f.voor} className="text-lg font-medium" />
      {om ? (
        <>
          <hr className="border-slate-200 dark:border-slate-700" />
          <Md tekst={f.achter} />
          <p className="text-xs text-slate-500">Bron: {f.bron}</p>
          <div className="flex flex-wrap gap-2">
            <button className="btn" onClick={() => beoordeel(1)}>Opnieuw</button>
            <button className="btn btn-primary" onClick={() => beoordeel(3)}>Goed</button>
            <button className="btn" onClick={() => beoordeel(4)}>Makkelijk</button>
          </div>
        </>
      ) : (
        <button className="btn btn-primary" onClick={() => setOm(true)}>Toon antwoord</button>
      )}
    </div>
  )
}

type Tab = 'stellingen' | 'misvattingen' | 'flashcards' | 'koppelen'
export default function EpiStellingen() {
  const [tab, setTab] = useState<Tab>('stellingen')
  const [nr, setNr] = useState(0)
  const ids = useMemo(() => shuffle(VRAAG_SPECS.filter((s) => s.herkomst === (tab === 'stellingen' ? 'st' : 'mis'))).slice(0, 15).map((s) => s.id), [tab, nr])
  const sets = BANK.koppel.filter((k) => k.hoofdstuk !== 3)
  const TABS: [Tab, string, number][] = [
    ['stellingen', 'Stellingen', BANK.stellingen.length],
    ['misvattingen', 'Misvattingen', BANK.misvattingen.length],
    ['flashcards', 'Flashcards', BANK.flashcards.length],
    ['koppelen', 'Koppelen', sets.length],
  ]
  return (
    <div className="space-y-4">
      <PaginaTitel>Stellingen en geheugenwerk</PaginaTitel>
      <div className="flex flex-wrap gap-2" role="tablist">
        {TABS.map(([t, naam, n]) => (
          <button key={t} role="tab" aria-selected={tab === t} className={`btn ${tab === t ? 'btn-primary' : ''}`} onClick={() => { setTab(t); setNr((x) => x + 1) }}>{naam} ({n})</button>
        ))}
      </div>
      {tab === 'flashcards' ? (
        <Flashcards />
      ) : tab === 'koppelen' ? (
        sets.length ? sets.map((k) => <Koppelen key={k.id} titel={`${k.titel} (H${k.hoofdstuk})`} doelen={k.doelen} items={k.items} kaartId={`ep:kp:${k.id.replace(/^ep-kp-/, '')}`} />) : <p className="card">Nog geen koppeloefeningen.</p>
      ) : ids.length ? (
        <>
          <p className="text-sm text-slate-500">Absolute woorden ("altijd", "nooit", "bewijst") zijn meestal fout, maar niet altijd: lees elk woord.</p>
          <EpiReeks key={`${tab}-${nr}`} ids={ids} onKlaar={() => undefined} />
          <button className="btn" onClick={() => setNr((x) => x + 1)}>Nieuwe reeks</button>
        </>
      ) : (
        <p className="card">Nog geen {tab} in de vragenbank.</p>
      )}
    </div>
  )
}
