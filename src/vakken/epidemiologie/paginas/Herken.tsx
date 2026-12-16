import { PaginaTitel } from '../../../components/Pagina'
// Herkentrainer: scenario's uit sjablonen (eindeloos varianten). Na het antwoord lichten de doorslaggevende woorden op
// en zie je welke as je miste. Twee keer hetzelfde paar verward → het contrastsjabloon (verschilt op één woord of as) volgt.
import { useEffect, useMemo, useRef, useState } from 'react'
import { db } from '../../../lib/db'
import { useApp } from '../../../state'
import { SCENARIO } from '../bouw'
import type { Tag } from '../concepten'
import { maakEpiVraag } from '../kaarten'
import { useEpiInstellingen } from '../opslag'
import { labelTekst, verwarTeller } from '../statistiek'
import { EpiKaart, bewaar, foutenPerConcept } from '../ui/Runner'

const SOORT_LABEL: Record<string, string> = { design: 'Studiedesign', bias: 'Bias, confounding, effectmodificatie', hill: 'Hill', 'screening-bias': 'Bias bij screening' }
const kaartId = (sjabloon: string) => `ep:sj:${sjabloon.replace(/^ep-sj-/, '')}`

export default function EpiHerken() {
  const { inst: algemeen } = useApp()
  const [inst, setInst] = useEpiInstellingen()
  const soorten = useMemo(() => [...new Set(SCENARIO.sjablonen.map((s) => s.vaardigheid))], [])
  const [soort, setSoort] = useState<string>('alle')
  const [huidig, setHuidig] = useState<{ id: string; nr: number; contrast?: string } | null>(null)
  const [verwar, setVerwar] = useState(new Map<string, number>())
  const [fouten, setFouten] = useState(new Map<Tag, number>())
  const [stand, setStand] = useState({ juist: 0, totaal: 0 })
  useEffect(() => {
    void db.logs.where('kaartId').startsWith('ep:sj:').toArray().then((l) => setVerwar(verwarTeller(l)))
    void foutenPerConcept().then(setFouten)
  }, [])
  const pool = SCENARIO.sjablonen.filter((s) => soort === 'alle' || s.vaardigheid === soort)
  const laatste = useRef<{ sjabloon: string; gekozen?: string; teller: Map<string, number> } | null>(null)
  const volgende = (na?: { sjabloon: string; gekozen?: string; teller: Map<string, number> }) => {
    const s = na && SCENARIO.sjablonen.find((x) => x.id === na.sjabloon)
    if (s && na.gekozen && s.contrast && (na.teller.get(`${s.antwoord}>${na.gekozen}`) ?? 0) >= 2) {
      setHuidig((h) => ({ id: s.contrast!, nr: (h?.nr ?? 0) + 1, contrast: `Contrastvraag: je verwarde ${labelTekst(s.vaardigheid, s.antwoord).toLowerCase()} al twee keer met ${labelTekst(s.vaardigheid, na.gekozen!).toLowerCase()}. Dit scenario verschilt op één punt.` }))
      return
    }
    const kandidaten = pool.filter((x) => x.id !== na?.sjabloon)
    const k = (kandidaten.length ? kandidaten : pool)[Math.floor(Math.random() * Math.max(1, (kandidaten.length ? kandidaten : pool).length))]
    setHuidig((h) => (k ? { id: k.id, nr: (h?.nr ?? 0) + 1 } : null))
  }
  const vraag = useMemo(() => (huidig ? maakEpiVraag(kaartId(huidig.id)) : null), [huidig])

  if (!SCENARIO.sjablonen.length)
    return (
      <div className="card space-y-2">
        <PaginaTitel>Herkennen</PaginaTitel>
        <p>De scenario's (SCENARIO_*.json) zitten nog niet in de vragenbank. Zodra ze er zijn, verschijnen hier eindeloos varianten.</p>
      </div>
    )
  return (
    <div className="space-y-4">
      <PaginaTitel>Herkennen</PaginaTitel>
      <div className="card flex flex-wrap items-end gap-3">
        <label className="text-sm">Soort
          <select className="input mt-1" value={soort} onChange={(e) => { setSoort(e.target.value); setHuidig(null) }}>
            <option value="alle">Alles door elkaar</option>
            {soorten.map((s) => <option key={s} value={s}>{SOORT_LABEL[s] ?? s}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={inst.moeilijk} onChange={(e) => setInst({ moeilijk: e.target.checked })} />Moeilijke modus: klik eerst de doorslaggevende woorden</label>
        <span className="text-sm text-slate-500">{pool.length} sjablonen · {stand.juist}/{stand.totaal} juist</span>
        {!huidig && <button className="btn btn-primary" onClick={() => volgende()}>Start</button>}
      </div>
      {huidig?.contrast && <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm dark:bg-amber-950/40">{huidig.contrast}</p>}
      {vraag && huidig && (
        <EpiKaart
          key={huidig.nr}
          vraag={vraag}
          moeilijk={inst.moeilijk}
          eerderFout={Math.max(0, ...vraag.opgave.tags.map((t) => fouten.get(t) ?? 0))}
          onAntwoord={async (u) => {
            setStand((s) => ({ juist: s.juist + (u.juist ? 1 : 0), totaal: s.totaal + 1 }))
            const s = SCENARIO.sjablonen.find((x) => x.id === huidig.id)!
            const gekozen = u.gegeven.startsWith('lab:') && !u.juist ? u.gegeven.slice(4).split('@')[0] : undefined
            const teller = new Map(verwar)
            if (gekozen) teller.set(`${s.antwoord}>${gekozen}`, (teller.get(`${s.antwoord}>${gekozen}`) ?? 0) + 1)
            if (!u.juist) setFouten((m) => new Map([...m, ...u.tags.map((t) => [t, (m.get(t) ?? 0) + 1] as [Tag, number])]))
            setVerwar(teller)
            laatste.current = { sjabloon: huidig.id, gekozen, teller }
            await bewaar(u, 'oefenen', algemeen.retentie)
          }}
          onVolgende={() => {
            volgende(laatste.current ?? undefined)
            laatste.current = null
            window.scrollTo(0, 0)
          }}
        />
      )}
    </div>
  )
}
