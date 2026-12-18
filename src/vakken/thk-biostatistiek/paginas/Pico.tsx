// PICO-bouwer (H1, PIRT H12): casus → stukjes naar P, I, C, O (of P, I, R, T) slepen → nakijken → examenvraag.
// Extra: de vijf stappen van EBD in volgorde (H1) en "wat hoort niet bij het beoordelen van literatuur?" (H3), met
// tekst letterlijk uit de samenvatting. Logs: tbs:pico:<id>, tbs:oef:ebd-stappen, tbs:oef:beoordelen.
import { useMemo, useRef, useState } from 'react'
import { PaginaTitel } from '../../../components/Pagina'
import { DATA } from '../bank'
import { schudMet } from '../logica/basis'
import { SECTIE, beoordelen, ebdLetOp, ebdStappen, picoTabel, pirtTabel } from '../logica/bron'
import type { Opgave } from '../types'
import Kaart from '../ui/Kaart'
import { Kader, Keuze, Spiek, TabelMd, Uitslag } from '../ui/interactief/Bouw'
import { logOefening, oefId } from '../ui/interactief/log'
import PicoBouwer from '../ui/interactief/PicoBouwer'
import { Volgorde } from '../ui/interactief/Volgorde'

function EbdStappen() {
  const juist = useMemo(() => ebdStappen(), [])
  const nieuw = () => {
    let v = schudMet(juist, Math.random)
    while (v.every((t, i) => t === juist[i])) v = schudMet(juist, Math.random)
    return v
  }
  const [items, setItems] = useState(nieuw)
  const [toon, setToon] = useState(false)
  const start = useRef(Date.now())
  const goed = items.filter((t, i) => t === juist[i]).length
  return (
    <Kader titel="De vijf stappen van EBD" kort="Zet de stappen in de juiste volgorde: sleep aan het handvat of gebruik de pijltjes." secties={[SECTIE.ebdStappen]}>
      <Volgorde items={items} zet={setItems} toon={toon} juist={juist} />
      {!toon ? (
        <button className="btn btn-primary" onClick={() => {
          setToon(true)
          void logOefening(oefId('ebd-stappen'), { juist: goed === 5, punten: goed / 5, ms: Date.now() - start.current, gegeven: `volgorde:${goed}/5`, hoofdstuk: 1 })
        }}>Nakijken</button>
      ) : (
        <div className="space-y-2">
          <Uitslag goed={goed === 5}>{goed} van de 5 op de juiste plaats.</Uitslag>
          <p className="text-sm">{ebdLetOp()}</p>
          <button className="btn" onClick={() => { setItems(nieuw()); setToon(false); start.current = Date.now() }}>Opnieuw</button>
        </div>
      )}
    </Kader>
  )
}

function beoordelenOpgave(): Opgave {
  const b = beoordelen()
  return {
    id: oefId('beoordelen'),
    variant: 'beoordelen',
    hoofdstuk: 3,
    blok: 'vandamme',
    vaardigheid: 'begrijpen',
    stam: 'Een artikel beoordeel je op drie vlakken. **Wat hoort niet bij het beoordelen van literatuur?**',
    opties: schudMet([
      ...b.vlakken.map((v) => ({ tekst: v.kop, juist: false, waarom: `Dit hoort er wel bij: ${v.rest}` })),
      { tekst: b.nietErbij, juist: true },
    ], Math.random),
    uitleg: b.uitleg,
    sectie: SECTIE.beoordelen,
    kop: 'Literatuur beoordelen',
    concepten: ['literatuur-beoordelen'],
    label: 'Oefening: literatuur beoordelen',
  }
}

function Beoordelen() {
  const [n, setN] = useState(0)
  const o = useMemo(() => beoordelenOpgave(), [n])
  return (
    <Kader titel="Wat hoort niet bij het beoordelen van literatuur?" kort="Een vraag die op het examen kwam (H3).">
      <Kaart key={n} opgave={o} onAntwoord={(u) => logOefening(u.kaartId, { juist: u.juist, ms: u.ms, gegeven: u.gegeven, hoofdstuk: 3 })} onVolgende={() => setN((x) => x + 1)} />
    </Kader>
  )
}

export default function ThkBiostatPico() {
  const [soort, setSoort] = useState<'pico' | 'pirt' | 'beide'>('pico')
  const casussen = useMemo(() => DATA.pico.filter((p) => soort === 'beide' || p.soort === soort), [soort])
  return (
    <div className="space-y-4">
      <PaginaTitel>PICO-bouwer</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Vertaal een klinisch probleem in een beantwoordbare vraag: leg de stukjes in de juiste vakken, kijk na en beantwoord daarna de examenvraag.</p>
      <Spiek titel="Spiekkaart: wat betekenen de letters?">
        <p className="text-sm font-semibold">PICO (H1)</p>
        <TabelMd rijen={picoTabel()} klein />
        <p className="text-sm font-semibold">PIRT bij een diagnostische studie (H12)</p>
        <TabelMd rijen={pirtTabel()} klein />
      </Spiek>
      <Kader titel="Bouw de vraag" secties={[SECTIE.pico, SECTIE.pirt]}>
        <Keuze label="Soort casus" waarde={soort} zet={setSoort} opties={[['pico', `PICO (${DATA.pico.filter((p) => p.soort === 'pico').length})`], ['pirt', `PIRT (${DATA.pico.filter((p) => p.soort === 'pirt').length})`], ['beide', 'Beide']]} />
        <PicoBouwer key={soort} casussen={casussen} />
      </Kader>
      <EbdStappen />
      <Beoordelen />
    </div>
  )
}
