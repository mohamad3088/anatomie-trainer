import { PaginaTitel } from '../../../components/Pagina'
// Rekentrainer en grafieklezer: eindeloos nieuwe getallen of grafieken. Afleiders zijn benoemde rekenfouten;
// na het antwoord volgt de uitgewerkte 2×2-tabel met formule.
import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../../../state'
import type { Tag } from '../concepten'
import { GENERATOREN, maakEpiVraag } from '../kaarten'
import type { GenGroep } from '../types'
import { EpiKaart, bewaar, foutenPerConcept } from '../ui/Runner'

const TITEL: Record<GenGroep, [string, string]> = {
  reken: ['Rekenen', 'Ronde getallen, rekenen op papier. Elke foute optie is een gekende rekenfout; na je antwoord zie je de uitgewerkte tabel.'],
  grafiek: ['Grafieken lezen', 'Eigen grafieken met verzonnen getallen, in de stijl van de les: wat mag je besluiten en wat niet?'],
  hill: ['Meerkeuze met nieuwe varianten', 'Welk criterium? En welke taart is een voldoende oorzaak?'],
  design: ['Design', ''],
}

export default function EpiGeneratoren({ groep, onderdeel = false }: { groep: GenGroep; onderdeel?: boolean }) {
  const { inst } = useApp()
  const lijst = GENERATOREN.filter((g) => g.groep === groep)
  const [keuze, setKeuze] = useState('alle')
  const [nr, setNr] = useState(0)
  const [stand, setStand] = useState({ juist: 0, totaal: 0 })
  const [fouten, setFouten] = useState(new Map<Tag, number>())
  useEffect(() => void foutenPerConcept().then(setFouten), [])
  const id = useMemo(() => (keuze === 'alle' ? lijst[Math.floor(Math.random() * lijst.length)].id : keuze), [keuze, nr])
  const vraag = useMemo(() => maakEpiVraag(id), [id, nr])
  const [titel, uitleg] = TITEL[groep]
  return (
    <div className="space-y-4">
      {onderdeel ? <h2 className="text-lg font-semibold">{titel}</h2> : <PaginaTitel>{titel}</PaginaTitel>}
      {uitleg && <p className="text-slate-600 dark:text-slate-400">{uitleg}</p>}
      <div className="card flex flex-wrap items-end gap-3">
        <label className="text-sm">Oefening
          <select className="input mt-1" value={keuze} onChange={(e) => { setKeuze(e.target.value); setNr((n) => n + 1) }}>
            <option value="alle">Alles door elkaar</option>
            {lijst.map((g) => <option key={g.id} value={g.id}>{g.titel} (H{g.hoofdstuk})</option>)}
          </select>
        </label>
        <span className="text-sm text-slate-500">{stand.juist}/{stand.totaal} juist</span>
      </div>
      {vraag && (
        <EpiKaart
          key={nr}
          vraag={vraag}
          eerderFout={Math.max(0, ...vraag.opgave.tags.map((t) => fouten.get(t) ?? 0))}
          onAntwoord={async (u) => {
            setStand((s) => ({ juist: s.juist + (u.juist ? 1 : 0), totaal: s.totaal + 1 }))
            if (!u.juist) setFouten((m) => new Map([...m, ...u.tags.map((t) => [t, (m.get(t) ?? 0) + 1] as [Tag, number])]))
            await bewaar(u, 'oefenen', inst.retentie)
          }}
          onVolgende={() => {
            setNr((n) => n + 1)
            window.scrollTo(0, 0)
          }}
        />
      )}
    </div>
  )
}
