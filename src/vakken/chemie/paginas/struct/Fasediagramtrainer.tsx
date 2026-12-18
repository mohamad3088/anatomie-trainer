// Fasediagramtrainer (H3 en H5): kies een binair diagram, schuif samenstelling en temperatuur en lees gebied, fasen,
// samenstelling van de fasen (verbindingslijn) en hoeveelheden (hefboomregel) af; daaronder de p–T-diagrammen van
// water en CO₂ en een oefenblok met de fasediagramgeneratoren. Alle getallen komen uit data/struct/fasen.ts en zuiver.ts.
import { useState } from 'react'
import { PaginaTitel } from '../../../../components/Pagina'
import { DIAGRAMMEN, afkoelpad, faseTekst, fracties, gebiedBij, verbindingslijn } from '../../data/struct/fasen'
import { ZUIVER, FASE_NAAM } from '../../data/struct/zuiver'
import { FASE_GENERATOREN } from '../../gen/struct/fasen'
import { AGGREGATIE_GENERATOREN } from '../../gen/struct/aggregatie'
import { fmt } from '../../gen/struct/basis'
import Fasediagram from '../../ui/struct/Fasediagram'
import PT from '../../ui/struct/PT'
import Oefenblok from './Oefenblok'

const PT_GEN = AGGREGATIE_GENERATOREN.filter((g) => g.id.startsWith('ch:gen:pt-'))

export default function Fasediagramtrainer() {
  const [id, setId] = useState(DIAGRAMMEN[0].id)
  const d = DIAGRAMMEN.find((x) => x.id === id)!
  const [x, setX] = useState(40)
  const [T, setT] = useState(Math.round((d.TMin + d.TMax) / 2))
  const [lijn, setLijn] = useState(true)
  const [pad, setPad] = useState(false)
  const [stof, setStof] = useState<'water' | 'co2'>('water')
  const [pt, setPt] = useState<[number, number]>([20, 760])
  const kies = (nid: string) => {
    const nd = DIAGRAMMEN.find((y) => y.id === nid)!
    setId(nid)
    setT(Math.round((nd.TMin + nd.TMax) / 2))
  }
  const g = gebiedBij(d, x, T)
  const vl = verbindingslijn(d, x, T)
  const fr = g ? fracties(d, x, T) : {}
  const stappen = pad ? afkoelpad(d, x) : []
  const z = ZUIVER[stof]
  const pBereik: [number, number] = stof === 'water' ? [0, 6] : [-1, 2.7]
  return (
    <div className="space-y-5">
      <PaginaTitel>Fasediagramtrainer</PaginaTitel>
      <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
        Schuif een punt door het diagram. Je ziet in welk gebied het ligt, welke fasen er zijn, wat hun samenstelling is (uiteinden van de verbindingslijn) en hoeveel van elke fase er is (hefboomregel). Probeer het eerst zelf, kijk dan pas naar het paneel.
      </p>
      <section className="card space-y-3">
        <div className="flex flex-wrap gap-2">
          {DIAGRAMMEN.map((y) => (
            <button key={y.id} className={`chip ${y.id === id ? 'ring-2 ring-cyan-500' : ''}`} onClick={() => kies(y.id)}>{y.naam}</button>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
          <div>
            <Fasediagram data={{ diagram: id, punt: [x, T], labels: true, verbindingslijn: lijn, pad: pad ? x : undefined }} />
            <label className="mt-2 block text-sm">
              {d.xLabel}: <b className="tabular-nums">{x} %</b>
              <input type="range" min={0} max={100} step={1} value={x} onChange={(e) => setX(Number(e.target.value))} className="w-full accent-cyan-600" />
            </label>
            <label className="block text-sm">
              Temperatuur: <b className="tabular-nums">{T} °C</b>
              <input type="range" min={d.TMin} max={d.TMax} step={1} value={T} onChange={(e) => setT(Number(e.target.value))} className="w-full accent-cyan-600" />
            </label>
            <div className="mt-1 flex flex-wrap gap-3 text-sm">
              <label><input type="checkbox" checked={lijn} onChange={(e) => setLijn(e.target.checked)} /> verbindingslijn</label>
              <label><input type="checkbox" checked={pad} onChange={(e) => setPad(e.target.checked)} /> afkoellijn</label>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <p className="kicker">Aflezen</p>
            <p><b>Gebied:</b> {g ? g.label : 'op een lijn of buiten het diagram'}</p>
            {g && <p><b>Fasen:</b> {g.fasen.map((f) => faseTekst(d, f)).join(' + ')}</p>}
            {vl && (
              <p>
                <b>Samenstelling:</b> {faseTekst(d, vl.links.fase)} {fmt(vl.links.C, 1)} %, {faseTekst(d, vl.rechts.fase)} {fmt(vl.rechts.C, 1)} %
              </p>
            )}
            {g && (
              <p>
                <b>Hoeveelheden:</b> {Object.entries(fr).map(([f, w]) => `${faseTekst(d, f)} ${Math.round(w * 100)} %`).join(', ')}
              </p>
            )}
            {vl && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hefboom: W({vl.rechts.fase}) = (x − C<sub>links</sub>) / (C<sub>rechts</sub> − C<sub>links</sub>) = ({x} − {fmt(vl.links.C, 1)}) / ({fmt(vl.rechts.C, 1)} − {fmt(vl.links.C, 1)}). De fase tegenover het punt is de grootste.
              </p>
            )}
            {pad && (
              <div>
                <p><b>Afkoelen bij {x} %:</b></p>
                <ol className="ml-5 list-decimal">
                  {stappen.map((s, i) => <li key={i}>{s.gebied.label} vanaf {Math.round(s.Tvan)} °C</li>)}
                </ol>
              </div>
            )}
            <p className="text-xs text-slate-500 dark:text-slate-400">{d.kenmerk}</p>
            <p className="text-xs text-slate-400">Bron: {d.bron}</p>
          </div>
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="text-lg font-semibold">Zuivere stoffen: water en CO₂</h2>
        <div className="flex gap-2">
          {(['water', 'co2'] as const).map((s) => (
            <button key={s} className={`chip ${s === stof ? 'ring-2 ring-cyan-500' : ''}`} onClick={() => { setStof(s); setPt(s === 'water' ? [20, 760] : [-60, 1]) }}>{ZUIVER[s].naam}</button>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
          <div>
            <PT data={{ stof, punt: pt }} />
            <label className="mt-2 block text-sm">
              Temperatuur: <b className="tabular-nums">{pt[0]} °C</b>
              <input type="range" min={stof === 'water' ? -40 : -110} max={stof === 'water' ? 450 : 50} step={1} value={pt[0]} onChange={(e) => setPt([Number(e.target.value), pt[1]])} className="w-full accent-cyan-600" />
            </label>
            <label className="block text-sm">
              Druk: <b className="tabular-nums">{fmt(pt[1], pt[1] < 10 ? 2 : 0)} {z.eenheid}</b>
              <input type="range" min={pBereik[0]} max={pBereik[1]} step={0.01} value={Math.log10(pt[1])} onChange={(e) => setPt([pt[0], Number((10 ** Number(e.target.value)).toPrecision(3))])} className="w-full accent-cyan-600" />
            </label>
          </div>
          <div className="space-y-2 text-sm">
            <p><b>Fase:</b> {FASE_NAAM[z.fase(pt[0], pt[1])]}</p>
            <p>Tripelpunt: {fmt(z.tripel.T, 2)} °C en {fmt(z.tripel.p, 2)} {z.eenheid}{z.kritisch ? ` · kritisch punt: ${z.kritisch.T} °C en ${Math.round(z.kritisch.p / 760)} atm` : ''}.</p>
            <p>Smeltlijn helt {z.helling === 'negatief' ? 'naar links (water: druk verlaagt het smeltpunt)' : 'naar rechts (zoals bij de meeste stoffen)'}.</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">De vorm van de lijnen tussen de vaste punten is schematisch; lees alleen de vaste punten en de volgorde van de fasen af.</p>
          </div>
        </div>
      </section>

      <section className="card">
        <Oefenblok generatoren={[...FASE_GENERATOREN, ...PT_GEN]} titel="Oefenen met fasediagrammen" />
      </section>
    </div>
  )
}
