// Flashcards (eigen FSRS-schema per kaart): kernbegrippen en de bouwstenen van de open vragen. Zelf beoordelen.
import { useMemo, useState } from 'react'
import { AantalVeld, OefenStart, OnderwerpKiezer, StopKnop } from '../../../components/Oefen'
import { PaginaTitel, SessieKader, SessieKlaar, StapKop } from '../../../components/Pagina'
import { useKaarten } from '../../../lib/hooks'
import Md from '../../epidemiologie/ui/Md'
import { schud } from '../../zorgtraject/gen/basis'
import { BOUWSTEEN_BY_ID, BOUWSTENEN, FLASHCARDS, bouwsteenKaart, flashKaart } from '../bank'
import { LEERSTOF, kort } from '../inhoud'
import { bewaar, specVan } from '../kaarten'
import { OPEN_LABEL } from '../types'
import { BronLinks } from '../ui/VraagKaart'

type Soort = 'begrip' | 'bouwsteen'
const wissel = <T,>(lijst: T[], x: T) => (lijst.includes(x) ? lijst.filter((y) => y !== x) : [...lijst, x])

function Kaart({ id, klaar }: { id: string; klaar: (r: 1 | 2 | 3 | 4) => void }) {
  const [om, setOm] = useState(false)
  const [start] = useState(Date.now())
  const f = id.startsWith('mp:fc:') ? FLASHCARDS.find((x) => flashKaart(x.id) === id) : undefined
  const b = id.startsWith('mp:bs:') ? BOUWSTEEN_BY_ID.get(id.slice(6)) : undefined
  const voor = f ? f.vraag : b ? `**${OPEN_LABEL[b.ov.type]}** · ${b.ov.skelet[b.skelet]?.split(/:\s/)[0]}\n\n${b.ov.casus}` : id
  const achter = f ? f.antwoord : (b?.tekst ?? '')
  const kies = (r: 1 | 2 | 3 | 4) => {
    void bewaar(id, { rating: r, punten: r >= 3 ? 1 : r === 2 ? 0.5 : 0, ms: Date.now() - start }, 'leren')
    klaar(r)
  }
  return (
    <div className="space-y-4">
      {f?.teControleren && <span className="chip !bg-amber-100 dark:!bg-amber-900/50">Te controleren</span>}
      <div className="font-semibold"><Md tekst={voor} /></div>
      {!om ? <button className="btn btn-primary" onClick={() => setOm(true)}>Toon antwoord</button> : (
        <>
          <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60"><Md tekst={achter} /></div>
          <BronLinks bron={f?.bron ?? b?.bron ?? ''} />
          <div className="flex flex-wrap gap-2">
            {([[1, 'Opnieuw'], [2, 'Moeilijk'], [3, 'Goed'], [4, 'Makkelijk']] as const).map(([r, t]) => <button key={r} className={`btn ${r === 3 ? 'btn-primary' : ''}`} onClick={() => kies(r)}>{t}</button>)}
          </div>
        </>
      )}
    </div>
  )
}

export default function Flashcards() {
  const [nr, setNr] = useState(0)
  const { map, klaar } = useKaarten(nr, 'mpv')
  const [soorten, setSoorten] = useState<Soort[]>(['begrip'])
  const [hoofdstukken, setH] = useState<string[]>([])
  const [aantal, setAantal] = useState(30)
  const [reeks, setReeks] = useState<{ ids: string[]; pos: number; juist: number; fout: number; start: number } | null>(null)
  const basis = useMemo(() => [...(soorten.includes('begrip') ? FLASHCARDS.map((f) => flashKaart(f.id)) : []), ...(soorten.includes('bouwsteen') ? BOUWSTENEN.map((b) => bouwsteenKaart(b.id)) : [])], [soorten])
  if (!klaar) return <p>Laden…</p>
  const alle = basis.filter((id) => !hoofdstukken.length || hoofdstukken.includes(specVan(id)?.hoofdstuk ?? ''))
  const nu = Date.now()
  const due = alle.filter((id) => map.has(id) && new Date(map.get(id)!.due).getTime() <= nu)
  const nieuw = schud(alle.filter((id) => !map.has(id)), Math.random)
  if (reeks) {
    if (reeks.pos >= reeks.ids.length)
      return <div className="card space-y-3 text-center"><SessieKlaar res={{ totaal: reeks.ids.length, juist: reeks.juist, fout: reeks.fout, ms: Date.now() - reeks.start }} /><button className="btn" onClick={() => { setReeks(null); setNr(nr + 1) }}>Terug</button></div>
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2"><PaginaTitel>Flashcards</PaginaTitel><StopKnop onClick={() => { setReeks(null); setNr(nr + 1) }} /></div>
        <SessieKader positie={reeks.pos + 1} totaal={reeks.ids.length} stand={{ juist: reeks.juist, fout: reeks.fout }}>
          <Kaart key={reeks.pos} id={reeks.ids[reeks.pos]} klaar={(r) => setReeks({ ...reeks, pos: reeks.pos + 1, juist: reeks.juist + (r >= 3 ? 1 : 0), fout: reeks.fout + (r < 3 ? 1 : 0) })} />
        </SessieKader>
      </div>
    )
  }
  const onderwerpen = LEERSTOF.map((h) => ({ id: h.id, kort: kort(h.id), titel: h.titel, ids: basis.filter((id) => specVan(id)?.hoofdstuk === h.id) }))
  return (
    <div className="space-y-4">
      <PaginaTitel>Flashcards</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Kernbegrippen en criteria (bv. de RIZIV-criteria, de vier functies van het EMD) en de bouwstenen van de open vragen. Je beoordeelt zelf; het schema (FSRS) bepaalt wanneer een kaart terugkomt.</p>
      <StapKop nr={1} titel="Wat" />
      <div className="flex flex-wrap gap-2">
        {(['begrip', 'bouwsteen'] as Soort[]).map((s) => <button key={s} aria-pressed={soorten.includes(s)} className={`btn ${soorten.includes(s) ? 'btn-primary' : ''}`} onClick={() => setSoorten(wissel(soorten, s))}>{s === 'begrip' ? `Begrippen (${FLASHCARDS.length})` : `Bouwstenen van open vragen (${BOUWSTENEN.length})`}</button>)}
      </div>
      <StapKop nr={2} titel="Hoofdstukken" onder="niets gekozen = alles" />
      <OnderwerpKiezer onderwerpen={onderwerpen} gekozen={(id) => hoofdstukken.includes(id)} kies={(id) => setH(wissel(hoofdstukken, id))} alles={{ aan: !hoofdstukken.length, kies: () => setH([]) }} />
      <OefenStart aantal={Math.min(aantal, due.length + nieuw.length)} tekst={`${due.length} te herhalen · ${nieuw.length} nieuw`} links={<AantalVeld waarde={aantal} zet={setAantal} />}
        onStart={() => setReeks({ ids: [...due, ...nieuw].slice(0, aantal), pos: 0, juist: 0, fout: 0, start: Date.now() })} />
    </div>
  )
}
