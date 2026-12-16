import { PaginaTitel, Stap, StapKop, SessieKlaar } from '../../../components/Pagina'
import { AantalVeld, OefenStart, OnderwerpKiezer, StopKnop } from '../../../components/Oefen'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import SessieRunner, { type Samenvatting } from '../../../components/SessieRunner'
import { db } from '../../../lib/db'
import { shuffle } from '../../../lib/questions'
import { CONCEPTEN, CONCEPT_TAGS, conceptLabel, type Concept } from '../concepten'
import { LEERSTOF, kort, sectieTitel } from '../inhoud'
import { HERKOMST_LABEL, VRAAG_SPECS, type BsSpec } from '../kaarten'
import { SOORTEN_BS, SOORT_LABEL } from '../types'

type Filter = { hoofdstuk: string; concept: string; soort: string; herkomst: string; negatief: boolean; onzeker: boolean; aantal: number }

/** Eerst wat je nog niet (of het minst) beantwoordde. */
const oefenLijst = (pool: BsSpec[], aantal: number, keren: Map<string, number>): BsSpec[] =>
  shuffle(shuffle(pool).sort((x, y) => (keren.get(x.id) ?? 0) - (keren.get(y.id) ?? 0)).slice(0, aantal))

export default function BiostatOefenen() {
  const [params, setParams] = useSearchParams()
  const sectie = params.get('sectie') ?? ''
  const [f, setF] = useState<Filter>({ hoofdstuk: params.get('hoofdstuk') ?? '', concept: params.get('concept') ?? '', soort: '', herkomst: '', negatief: false, onzeker: params.get('onzeker') === '1', aantal: 20 })
  const [rij, setRij] = useState<BsSpec[] | null>(null)
  const [res, setRes] = useState<Samenvatting | null>(null)
  const [keren, setKeren] = useState(new Map<string, number>())
  useEffect(() => {
    db.logs.where('kaartId').startsWith('bs:').toArray().then((logs) => {
      const m = new Map<string, number>()
      for (const l of logs) m.set(l.kaartId, (m.get(l.kaartId) ?? 0) + 1)
      setKeren(m)
    })
  }, [rij])
  const pool = useMemo(
    () =>
      VRAAG_SPECS.filter((s) => {
        if (sectie) return s.sectie === sectie
        if (f.onzeker) return s.onzeker
        return (
          (!f.hoofdstuk || s.hoofdstuk === f.hoofdstuk) &&
          (!f.concept || s.concepten.includes(f.concept as Concept)) &&
          (!f.soort || s.bsSoort === f.soort) &&
          (!f.herkomst || s.herkomst === f.herkomst) &&
          (!f.negatief || s.negatief)
        )
      }),
    [f, sectie],
  )

  const start = () => {
    setRes(null)
    setRij(oefenLijst(pool, f.aantal, keren))
    window.scrollTo(0, 0)
  }

  if (rij && !res)
    return (
      <div className="space-y-3">
        <StopKnop onClick={() => setRij(null)} />
        <SessieRunner specs={rij} modus="oefenen" onKlaar={setRes} />
      </div>
    )

  const keuze = (label: string, sleutel: 'hoofdstuk' | 'concept' | 'soort' | 'herkomst', lijst: [string, string][]) => (
    <label className="min-w-0 text-sm">{label}
      <select className="input mt-1" value={f[sleutel]} disabled={f.onzeker} onChange={(e) => setF({ ...f, [sleutel]: e.target.value, ...(sleutel === 'hoofdstuk' ? { concept: '' } : {}) })}>
        {lijst.map(([w, n]) => <option key={w} value={w}>{n}</option>)}
      </select>
    </label>
  )
  const concepten = CONCEPT_TAGS.filter((c) => !f.hoofdstuk || `BS${CONCEPTEN[c].hoofdstuk}` === f.hoofdstuk)

  return (
    <div className="space-y-4">
      <PaginaTitel>Oefenen</PaginaTitel>
      {res && <div className="card text-center"><SessieKlaar res={res} titel="Reeks klaar" /></div>}
      {sectie ? (
        <div className="card flex flex-wrap items-center justify-between gap-2">
          <span>Je oefent nu: <b>{sectieTitel(sectie)}</b></span>
          <button className="btn" onClick={() => setParams({})}>Alles tonen</button>
        </div>
      ) : (
        <>
          <Stap nr={1} titel="Kies een onderwerp">
            <OnderwerpKiezer eenheid="kaarten" onderwerpen={LEERSTOF.map((h) => ({ id: h.id, kort: kort(h.id), titel: h.titel, ids: VRAAG_SPECS.filter((s) => s.hoofdstuk === h.id).map((s) => s.id) }))} gekozen={(id) => f.hoofdstuk === id} kies={(id) => setF({ ...f, hoofdstuk: f.hoofdstuk === id ? '' : id, concept: '' })} alles={{ aan: !f.hoofdstuk, kies: () => setF({ ...f, hoofdstuk: '', concept: '' }) }} />
          </Stap>
          <StapKop nr={2} titel="Verfijn" onder="mag je overslaan" />
          <div className="grid gap-3 sm:grid-cols-2">
            {keuze('Concept', 'concept', [['', 'Alle'], ...concepten.map((c) => [c, conceptLabel(c)] as [string, string])])}
            {keuze('Soort vraag', 'soort', [['', 'Alle'], ...SOORTEN_BS.map((s) => [s, SOORT_LABEL[s]] as [string, string])])}
            {keuze('Herkomst', 'herkomst', [['', 'Alles'], ...Object.entries(HERKOMST_LABEL)])}
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" checked={f.negatief} disabled={f.onzeker} onChange={(e) => setF({ ...f, negatief: e.target.checked })} />Alleen “welke is NIET juist?”</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={f.onzeker} onChange={(e) => setF({ ...f, onzeker: e.target.checked })} />Alleen onzekere reconstructies</label>
          </div>
        </>
      )}
      <OefenStart aantal={pool.length} tekst="in de selectie" onStart={start} links={<AantalVeld waarde={f.aantal} zet={(n) => setF({ ...f, aantal: n })} />}>Oefenen telt mee in het rapport, maar verandert je herhaalschema niet. Je krijgt eerst de vragen die je nog niet zag.</OefenStart>
    </div>
  )
}
