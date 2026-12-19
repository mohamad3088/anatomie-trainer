// Leermodus: kies een toestand en verschuif preload, afterload, contractiliteit en frequentie. Wiggers-diagram en
// PV-lus lopen synchroon: een cursor loopt mee (afspelen, of slepen/tikken in een van beide grafieken).
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../../../components/Icoon'
import { nl } from '../../basis'
import { fasenVan, lusVan, simuleer, type Cyclus, type FaseNaam, type Params } from '../model'
import { normaal, TOESTANDEN, type ToestandId } from '../toestanden'
import PVLus, { pvAssen } from './PVLus'
import Wiggers, { wiggersAssen } from './Wiggers'

const KEUZES: ToestandId[] = ['normaal', 'aortaklepstenose', 'aortaklepinsufficientie', 'mitralisstenose', 'mitralisinsufficientie', 'restrictie']
const FASE_TEKST: Record<FaseNaam, string> = {
  atriaal: 'atriale contractie (atrial kick)', ivc: 'isovolumetrische contractie (alle kleppen dicht)', ejectie: 'ejectie (aortaklep open)',
  ivr: 'isovolumetrische relaxatie (alle kleppen dicht)', snel: 'snelle vulling (mitralisklep open)', diastase: 'diastase (trage vulling)',
}

function Schuif({ naam, uitleg, waarde, toon, min, max, stap, zet }: { naam: string; uitleg: string; waarde: number; toon: string; min: number; max: number; stap: number; zet: (n: number) => void }) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between gap-2"><span className="font-medium">{naam}</span><b className="tabular-nums">{toon}</b></span>
      <input type="range" className="w-full" min={min} max={max} step={stap} value={waarde} onChange={(e) => zet(Number(e.target.value))} />
      <span className="block text-xs text-slate-500 dark:text-slate-400">{uitleg}</span>
    </label>
  )
}

function veilig(p: Params): Cyclus | null {
  try { return simuleer(p) } catch { return null }
}

export default function Leren() {
  const [toestand, setToestand] = useState<ToestandId>('normaal')
  const basis = TOESTANDEN[toestand].params[1]
  const [ppv, setPpv] = useState(basis.ppv)
  const [svr, setSvr] = useState(basis.svr)
  const [ees, setEes] = useState(basis.ees)
  const [hr, setHr] = useState(basis.hr)
  const [refAan, setRefAan] = useState(true)
  const [speelt, setSpeelt] = useState(true)
  const [t, setT] = useState(0)

  const kiesToestand = (id: ToestandId) => {
    const p = TOESTANDEN[id].params[1]
    setToestand(id); setPpv(p.ppv); setSvr(p.svr); setEes(p.ees); setHr(p.hr)
  }
  const params = useDeferredValue(useMemo<Params>(() => ({ ...TOESTANDEN[toestand].params[1], ppv, svr, ees, hr }), [toestand, ppv, svr, ees, hr]))
  const c = useMemo(() => veilig(params), [params])
  const n = normaal()

  // cursor afspelen (aan halve snelheid)
  const laatste = useRef<number | null>(null)
  useEffect(() => {
    if (!speelt || !c) return
    let id = 0
    const stap = (nu: number) => {
      const dt = laatste.current === null ? 0 : (nu - laatste.current) / 1000
      laatste.current = nu
      setT((x) => (x + dt * 0.5) % c.periode)
      id = requestAnimationFrame(stap)
    }
    id = requestAnimationFrame(stap)
    return () => { cancelAnimationFrame(id); laatste.current = null }
  }, [speelt, c])

  if (!c) {
    return (
      <section className="card space-y-2">
        <p>Deze combinatie geeft in het model geen stabiele cyclus. Kies minder extreme waarden.</p>
        <button type="button" className="btn" onClick={() => kiesToestand('normaal')}>Terug naar normaal</button>
      </section>
    )
  }
  const tc = Math.min(t, c.periode - 0.001)
  const i = Math.min(c.t.length - 1, Math.round(tc * 1000))
  const fasen = fasenVan(c)
  const fase = (Object.keys(fasen) as FaseNaam[]).find((f) => fasen[f].some(([a, b]) => tc >= a && tc < b)) ?? 'diastase'
  const ref = refAan ? normaal() : undefined
  const wAssen = wiggersAssen(ref ? [c, ref] : [c])
  const lus = lusVan(c)
  const pAssen = pvAssen(ref ? [lus, lusVan(ref)] : [lus])
  const m = c.m
  const rij = (naam: string, x: number, nx: number, eenheid: string, dec = 0) => (
    <tr key={naam} className="border-t border-slate-200 dark:border-slate-800">
      <td className="py-1 pr-2">{naam}</td>
      <td className="py-1 pr-2 text-right font-semibold tabular-nums">{nl(x, dec)} {eenheid}</td>
      <td className="py-1 text-right text-slate-500 tabular-nums dark:text-slate-400">{nl(nx, dec)}</td>
    </tr>
  )

  return (
    <div className="space-y-4">
      <section className="card space-y-3">
        <div className="flex flex-wrap items-end gap-3">
          <label className="block min-w-0 flex-1 text-sm sm:max-w-xs">Toestand
            <select className="input mt-1" value={toestand} onChange={(e) => kiesToestand(e.target.value as ToestandId)}>
              {KEUZES.map((k) => <option key={k} value={k}>{TOESTANDEN[k].naam}</option>)}
            </select>
          </label>
          <button type="button" className="btn" onClick={() => setSpeelt((x) => !x)} aria-pressed={speelt}>
            <Icoon naam={speelt ? 'Timer' : 'CirclePlay'} size={16} />{speelt ? 'Pauzeer' : 'Speel af'}
          </button>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={refAan} onChange={(e) => setRefAan(e.target.checked)} />Normale lus als stippellijn</label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Schuif naam="Preload (vullingsdruk)" uitleg="Druk in de longvenen: meer vulling, groter EDV (Frank-Starling)." waarde={ppv} toon={`${nl(ppv, 1)} mmHg`} min={6} max={20} stap={0.5} zet={setPpv} />
          <Schuif naam="Afterload (SVR)" uitleg="Weerstand van de vaten: hogere aortadruk, groter ESV." waarde={svr} toon={nl(svr, 2)} min={0.6} max={2} stap={0.05} zet={setSvr} />
          <Schuif naam="Contractiliteit (helling ESPVR)" uitleg="Inotropie: steilere ESPVR, kleiner ESV." waarde={ees} toon={`${nl(ees, 1)} mmHg/ml`} min={1.2} max={5} stap={0.1} zet={setEes} />
          <Schuif naam="Frequentie" uitleg="Carotismassage verlaagt de frequentie: vooral de diastole wordt langer." waarde={hr} toon={`${hr}/min`} min={40} max={150} stap={5} zet={setHr} />
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">{TOESTANDEN[toestand].naam}: {TOESTANDEN[toestand].ziet.wiggers}. In de PV-lus: {TOESTANDEN[toestand].ziet.pv}.</p>
      </section>

      <section className="card space-y-2">
        <p className="text-sm" aria-live="polite"><span className="kicker">Nu</span> <b>{FASE_TEKST[fase]}</b> · LV {nl(c.plv[i], 0)} mmHg · aorta {nl(c.pao[i], 0)} mmHg · LA {nl(c.pla[i], 0)} mmHg · volume {nl(c.vlv[i], 0)} ml</p>
        <div className="grid gap-4 lg:grid-cols-2">
          <Wiggers c={c} assen={wAssen} cursor={tc} onCursor={(x) => { setSpeelt(false); setT(x) }} titel="Wiggers-diagram" />
          <div>
            <PVLus lus={lus} params={c.params} referentie={ref && lusVan(ref)} lijnen assen={pAssen} cursor={i} onCursor={(k) => { setSpeelt(false); setT(c.t[k]) }} titel="PV-lus" />
            <p className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">Tik of sleep in een grafiek om de cursor te verplaatsen.</p>
          </div>
        </div>
      </section>

      <section className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-xs text-slate-500 dark:text-slate-400"><th className="pb-1">Grootheid</th><th className="pb-1 text-right">Nu</th><th className="pb-1 text-right">Normaal</th></tr></thead>
          <tbody>
            {rij('EDV', m.edv, n.m.edv, 'ml')}
            {rij('ESV', m.esv, n.m.esv, 'ml')}
            {rij('SV = EDV − ESV', m.sv, n.m.sv, 'ml')}
            {rij('EF = SV / EDV', m.ef * 100, n.m.ef * 100, '%')}
            {rij('Voorwaarts SV (naar de aorta)', m.svVoorwaarts, n.m.svVoorwaarts, 'ml')}
            {rij('CO = voorwaarts SV × HR', m.co, n.m.co, 'l/min', 1)}
            {rij('Aorta systolisch', m.aoSys, n.m.aoSys, 'mmHg')}
            {rij('Aorta diastolisch', m.aoDia, n.m.aoDia, 'mmHg')}
            {rij('Polsdruk', m.polsdruk, n.m.polsdruk, 'mmHg')}
            {rij('LVEDP', m.edp, n.m.edp, 'mmHg')}
            {rij('LA gemiddeld', m.laGem, n.m.laGem, 'mmHg')}
            {rij('Systole (mitralis dicht → aorta dicht)', m.systole * 1000, n.m.systole * 1000, 'ms')}
            {rij('Diastole', m.diastole * 1000, n.m.diastole * 1000, 'ms')}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Schematisch model (tijdsafhankelijke elastantie, windketel-aorta, passieve kleppen), afgesteld op de normaalwaarden van H5–H6. Geen reflexen: de baroreflex past hier niets aan.
          Lees na: <Link className="underline" to="/bloed/lezen/bl6-3-druk-en-volume-de-druk-volumecurve-pv-loop">de PV-lus</Link> en <Link className="underline" to="/bloed/lezen/bl5-het-wiggers-diagram-fase-per-fase-linkerhart">het Wiggers-diagram</Link>.
        </p>
      </section>
    </div>
  )
}

