import { PaginaTitel } from '../../../components/Pagina'
// Interactieve grafieken: met een schuifje zien wat verandert. Alle waarden komen uit fysica.ts.
import { useState } from 'react'
import { fmt } from '../../celbiologie/basis'
import * as f from '../fysica'
import { curveO2 } from '../generatoren'
import Grafiek from '../ui/Grafiek'

function Schuif({ naam, waarde, eenheid, min, max, stap = 1, zet }: { naam: string; waarde: number; eenheid: string; min: number; max: number; stap?: number; zet: (n: number) => void }) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between gap-2"><span>{naam}</span><b className="tabular-nums">{fmt(waarde)} {eenheid}</b></span>
      <input type="range" className="w-full" min={min} max={max} step={stap} value={waarde} onChange={(e) => zet(Number(e.target.value))} />
    </label>
  )
}

function Dissociatie() {
  const [p50, setP50] = useState(27)
  const [po2, setPo2] = useState(40)
  const [hb, setHb] = useState(15)
  const sat = f.hill(po2, p50)
  return (
    <section className="card space-y-2">
      <h2 className="font-semibold">Dissociatiecurve verschuiven</h2>
      <Grafiek g={{ soort: 'grafiek', xLabel: 'PO₂ (mmHg)', yLabel: 'saturatie (%)', x: [0, 130], y: [0, 105], xTicks: [0, 27, 40, 60, 100, 130], yTicks: [0, 50, 75, 100], reeksen: [curveO2('normaal', 27), curveO2('jouw curve', p50, true), { naam: 'jouw PO₂', punten: [[po2, 0], [po2, sat]] }] }} />
      <Schuif naam="P50 (links ← 27 → rechts)" waarde={p50} eenheid="mmHg" min={17} max={40} zet={setP50} />
      <Schuif naam="PO₂" waarde={po2} eenheid="mmHg" min={10} max={130} zet={setPo2} />
      <Schuif naam="Hemoglobine" waarde={hb} eenheid="g/dL" min={6} max={20} zet={setHb} />
      <p className="text-sm">Saturatie <b>{Math.round(sat)} %</b> (normale curve: {Math.round(f.hill(po2))} %) · O₂-content <b>{fmt(f.content(hb, sat / 100, po2))} mL/dL</b></p>
    </section>
  )
}

function Cascade() {
  const [pb, setPb] = useState(760)
  const [fio2, setFio2] = useState(21)
  const [paco2, setPaco2] = useState(40)
  const [aa, setAa] = useState(8)
  const droog = f.pDroog(fio2 / 100, pb)
  const trachea = f.pTrachea(fio2 / 100, pb)
  const berekend = f.pAO2(paco2, fio2 / 100, pb)
  const alveool = Math.max(0, berekend)
  const arterie = Math.max(0, alveool - aa)
  const trappen = [droog, trachea, alveool, arterie]
  const top = Math.max(170, Math.ceil(droog / 100) * 100)
  return (
    <section className="card space-y-2">
      <h2 className="font-semibold">Zuurstofcascade opbouwen</h2>
      <Grafiek g={{ soort: 'grafiek', xLabel: '', yLabel: 'PO₂ (mmHg)', x: [0, 4], y: [0, top], xTicks: [0.5, 1.5, 2.5, 3.5], yTicks: [0, top / 2, top], xNamen: { 0.5: 'lucht', 1.5: 'trachea', 2.5: 'alveool', 3.5: 'arterie' }, reeksen: [{ naam: 'PO₂', punten: trappen.flatMap((y, i) => [[i, y], [i + 1, y]] as [number, number][]) }], merken: trappen.map((y, i) => ({ x: i + 0.5, y: y + top * 0.03, tekst: String(Math.round(y)) })) }} />
      <Schuif naam="Barometerdruk (hoogte)" waarde={pb} eenheid="mmHg" min={250} max={760} stap={10} zet={setPb} />
      <Schuif naam="FIO₂" waarde={fio2} eenheid="%" min={21} max={100} zet={setFio2} />
      <Schuif naam="PaCO₂ (ventilatie)" waarde={paco2} eenheid="mmHg" min={20} max={80} zet={setPaco2} />
      <Schuif naam="A-a-gradiënt" waarde={aa} eenheid="mmHg" min={0} max={50} zet={setAa} />
      <p className="text-sm">P_AO₂ = {fmt(fio2 / 100)} × ({pb} − 47) − {paco2}/0,8 = <b>{fmt(Math.round(berekend))} mmHg</b>{berekend - aa > 0 ? <> · PaO₂ <b>{Math.round(arterie)} mmHg</b>{arterie < 60 ? ' · hypoxemie' : ''}</> : ' · deze combinatie kan niet voorkomen: bij zo’n lage barometerdruk moet de PaCO₂ lager zijn'}</p>
    </section>
  )
}

function Zones() {
  const [pa, setPa] = useState(0)
  const [ppa, setPpa] = useState(10)
  const [ppv, setPpv] = useState(4)
  const zone = f.westZone(pa, ppa, ppv)
  /** de veneuze druk kan nooit hoger zijn dan de arteriële */
  const zetArterieel = (n: number) => {
    setPpa(n)
    setPpv((v) => Math.min(v, n))
  }
  return (
    <section className="card space-y-2">
      <h2 className="font-semibold">Zones van West</h2>
      <Schuif naam="Alveolaire druk P_A" waarde={pa} eenheid="cmH₂O" min={-5} max={25} zet={setPa} />
      <Schuif naam="Arteriële druk P_a" waarde={ppa} eenheid="cmH₂O" min={0} max={30} zet={zetArterieel} />
      <Schuif naam="Veneuze druk P_v" waarde={ppv} eenheid="cmH₂O" min={-5} max={ppa} zet={setPpv} />
      <p className="text-lg font-semibold">Zone {zone}</p>
      <p className="text-sm">{zone === 1 ? 'P_A > P_a: het capillair is dichtgedrukt, geen flow.' : zone === 2 ? `P_a > P_A > P_v: flow bepaald door P_a − P_A = ${f.westDrijf(pa, ppa, ppv)} cmH₂O.` : `P_a > P_v > P_A: flow bepaald door P_a − P_v = ${f.westDrijf(pa, ppa, ppv)} cmH₂O.`}</p>
    </section>
  )
}

export default function AdemSchuiven() {
  return (
    <div className="space-y-4">
      <PaginaTitel>Grafieken om te verschuiven</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">De curven zijn schematisch; de formules zijn die van de samenvatting.</p>
      <Dissociatie />
      <Cascade />
      <Zones />
    </div>
  )
}
