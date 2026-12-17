// Flashcards: kernfeiten en bouwstenen van hoofdvragen, met FSRS (eerst wat vervalt, dan nieuwe).
import { useMemo, useState } from 'react'
import { AantalVeld, OefenStart, StopKnop } from '../../../components/Oefen'
import { PaginaTitel, StapKop } from '../../../components/Pagina'
import { useKaarten } from '../../../lib/hooks'
import { BOUWSTENEN, ITEMS, bouwsteenKaart, vraagKaart } from '../bank'
import { specVan } from '../kaarten'
import { interleave } from '../plan'
import { ONDERDEEL_LABEL, type Onderdeel } from '../types'
import { Reeks } from '../ui/Reeks'

const ONDERDELEN: Onderdeel[] = ['ANE', 'HK', 'IZ', 'SEM', 'MULTI']
type Soort = 'kernfeit' | 'bouwsteen'

export default function Flashcards() {
  const [nr, setNr] = useState(0)
  const { map, klaar } = useKaarten(nr, 'zorgtraject')
  const [ond, setOnd] = useState<Onderdeel[]>([])
  const [soorten, setSoorten] = useState<Soort[]>(['kernfeit', 'bouwsteen'])
  const [aantal, setAantal] = useState(30)
  const [reeks, setReeks] = useState<string[] | null>(null)
  const alle = useMemo(
    () => [
      ...(soorten.includes('kernfeit') ? ITEMS.filter((x) => x.vorm === 'kernfeit').map((x) => vraagKaart(x.id)) : []),
      ...(soorten.includes('bouwsteen') ? BOUWSTENEN.map((b) => bouwsteenKaart(b.id)) : []),
    ].filter((id) => !ond.length || ond.includes(specVan(id)!.prof)),
    [soorten, ond],
  )
  if (!klaar) return <p>Laden…</p>
  const nu = Date.now()
  const due = alle.filter((id) => map.has(id) && new Date(map.get(id)!.due).getTime() <= nu)
  const nieuw = alle.filter((id) => !map.has(id))
  if (reeks)
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2"><PaginaTitel>Flashcards</PaginaTitel><StopKnop onClick={() => { setReeks(null); setNr(nr + 1) }} /></div>
        <Reeks ids={reeks} bron="oefenen" />
      </div>
    )
  const wissel = <T,>(lijst: T[], x: T) => (lijst.includes(x) ? lijst.filter((y) => y !== x) : [...lijst, x])
  return (
    <div className="space-y-4">
      <PaginaTitel>Flashcards</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Kernfeiten (getallen, criteria, ezelsbruggetjes) en de bouwstenen van de hoofdvragen. Je beoordeelt zelf; het schema (FSRS) bepaalt wanneer een kaart terugkomt.</p>
      <StapKop nr={1} titel="Wat" />
      <div className="flex flex-wrap gap-2">
        {(['kernfeit', 'bouwsteen'] as Soort[]).map((s) => <button key={s} aria-pressed={soorten.includes(s)} className={`btn ${soorten.includes(s) ? 'btn-primary' : ''}`} onClick={() => setSoorten(wissel(soorten, s))}>{s === 'kernfeit' ? 'Kernfeiten' : 'Bouwstenen van hoofdvragen'}</button>)}
      </div>
      <StapKop nr={2} titel="Onderdeel" onder="niets gekozen = alles" />
      <div className="flex flex-wrap gap-2">
        {ONDERDELEN.map((o) => <button key={o} aria-pressed={ond.includes(o)} className={`btn ${ond.includes(o) ? 'btn-primary' : ''}`} onClick={() => setOnd(wissel(ond, o))}>{ONDERDEEL_LABEL[o]}</button>)}
      </div>
      <OefenStart aantal={Math.min(aantal, due.length + nieuw.length)} tekst={`${due.length} te herhalen · ${nieuw.length} nieuw`} links={<AantalVeld waarde={aantal} zet={setAantal} />}
        onStart={() => setReeks(interleave([...due, ...nieuw].slice(0, aantal), (id) => specVan(id)!.prof))} />
    </div>
  )
}
