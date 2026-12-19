// Tekenmodus voor de open examenvraag (Z2: 2024 en 2025–2026): assen benoemen, curves verslepen, snijpunten A en B
// zetten, daarna "Toon model" en zelf afvinken. Geen automatische beoordeling van de tekening.
import { useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../../../components/Icoon'
import { nl } from '../../basis'
import { INTERVENTIE, INTERVENTIES } from '../data/interventies'
import { coHart, NORMAAL, RAP_COLLAPS, snijpunt, toestandVan, verandering, type Punt, type Toestand } from '../model'
import Functiegrafiek, { KLEUR, Legenda, type CurveStijl, type GrafiekPunt, schaal } from './Functiegrafiek'

const X_ASSEN = ['RAP (mmHg)', 'CO (l/min)', 'MAP (mmHg)', 'EDV (ml)', 'Tijd (s)']
const Y_ASSEN = ['CO / veneuze return (l/min)', 'RAP (mmHg)', 'LV-druk (mmHg)', 'SVR (mmHg·min/l)', 'EDV (ml)']
const SCENARIOS = [
  { id: 'hfref-maanden', tekst: 'HFrEF na enkele maanden (examen 2025–2026)' },
  { id: 'myocardinfarct', tekst: 'Groot myocardinfarct (examen 2024)' },
  ...INTERVENTIES.filter((i) => !['hfref-maanden', 'myocardinfarct'].includes(i.id)).map((i) => ({ id: i.id, tekst: i.titel })),
]
const X_MAX = 16
const Y_MAX = 12
const HANDVAT_RAP = 12
const SCHAAL = schaal(X_MAX, Y_MAX)
const START: Toestand = { c: 0.7, msfp: 11, rvr: 1.8 }

type Sleep = 'cardiaal' | 'msfp' | 'plateau' | null
type Deel = 'A' | 'B'
const r1 = (x: number) => Math.round(x * 10) / 10
const klem = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))

function richtingTekst(r: string) { return r === 'gelijk' ? 'blijft ± gelijk' : r }

export default function Tekenen() {
  const [xAs, setXAs] = useState('')
  const [yAs, setYAs] = useState('')
  const [scenario, setScenario] = useState('hfref-maanden')
  const [deel, setDeel] = useState<Deel>('A')
  const [curves, setCurves] = useState<Record<Deel, Toestand>>({ A: START, B: START })
  const [punt, setPunt] = useState<Record<Deel, Punt | null>>({ A: null, B: null })
  const [gereedschap, setGereedschap] = useState<'slepen' | 'punt'>('slepen')
  const [model, setModel] = useState(false)
  const [vinkjes, setVinkjes] = useState<Set<string>>(new Set())
  const sleep = useRef<Sleep>(null)
  const svg = useRef<SVGSVGElement>(null)

  const I = INTERVENTIE[scenario]
  const t = curves[deel]
  const zetT = (deelT: Partial<Toestand>) => setCurves((c) => ({ ...c, [deel]: { ...c[deel], ...deelT } }))

  const naarData = (e: RPointerEvent<SVGSVGElement>) => {
    const el = svg.current
    const s = SCHAAL
    if (!el) return null
    const pt = el.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const m = el.getScreenCTM()
    if (!m) return null
    const q = pt.matrixTransform(m.inverse())
    return { rap: s.rap(q.x), co: s.co(q.y) }
  }
  const verplaats = (d: { rap: number; co: number }) => {
    if (sleep.current === 'cardiaal') zetT({ c: Math.round((klem(d.co, 0.5, Y_MAX - 0.5) / coHart(HANDVAT_RAP, { c: 1 })) * 20) / 20 })
    if (sleep.current === 'msfp') zetT({ msfp: r1(klem(d.rap, 2, X_MAX - 0.5)) })
    if (sleep.current === 'plateau') zetT({ rvr: Math.round((t.msfp / klem(d.co, 1, Y_MAX - 0.3)) * 100) / 100 })
  }
  const neer = (e: RPointerEvent<SVGSVGElement>) => {
    const d = naarData(e)
    if (!d) return
    const doel = (e.target as Element).getAttribute?.('data-handvat') as Sleep
    if (gereedschap === 'slepen' && doel) {
      sleep.current = doel
      svg.current?.setPointerCapture(e.pointerId)
      e.preventDefault()
      return
    }
    if (gereedschap === 'punt' && d.rap >= -2 && d.rap <= X_MAX && d.co >= 0 && d.co <= Y_MAX) {
      setPunt((p) => ({ ...p, [deel]: { rap: r1(d.rap), co: r1(d.co) } }))
    }
  }
  const beweeg = (e: RPointerEvent<SVGSVGElement>) => {
    if (!sleep.current) return
    const d = naarData(e)
    if (d) verplaats(d)
  }
  const los = (e: RPointerEvent<SVGSVGElement>) => {
    if (sleep.current) svg.current?.releasePointerCapture?.(e.pointerId)
    sleep.current = null
  }

  const startB = () => { setCurves((c) => ({ ...c, B: { ...c.A } })); setDeel('B') }
  const nA = snijpunt(NORMAAL)
  const mB = snijpunt(toestandVan(I))
  const v = verandering(NORMAAL, toestandVan(I))

  const lijnen: CurveStijl[] = []
  if (deel === 'B') {
    lijnen.push({ soort: 'cardiaal', c: curves.A.c, doorzichtig: 0.35 }, { soort: 'vasculair', msfp: curves.A.msfp, rvr: curves.A.rvr, doorzichtig: 0.35 })
  }
  lijnen.push({ soort: 'cardiaal', c: t.c }, { soort: 'vasculair', msfp: t.msfp, rvr: t.rvr })
  if (model) {
    lijnen.push(
      { soort: 'cardiaal', c: 1, kleur: KLEUR.model, streep: true, dikte: 2.5 },
      { soort: 'vasculair', msfp: NORMAAL.msfp, rvr: NORMAAL.rvr, kleur: KLEUR.model, streep: true, dikte: 2.5 },
    )
    const tI = toestandVan(I)
    if (tI.c !== 1) lijnen.push({ soort: 'cardiaal', c: tI.c, kleur: '#a16207', streep: true, dikte: 2.5 })
    if (tI.msfp !== NORMAAL.msfp || tI.rvr !== NORMAAL.rvr) lijnen.push({ soort: 'vasculair', msfp: tI.msfp, rvr: tI.rvr, kleur: '#a16207', streep: true, dikte: 2.5 })
  }
  const punten: GrafiekPunt[] = []
  if (punt.A) punten.push({ ...punt.A, label: 'A' })
  if (punt.B) punten.push({ ...punt.B, label: 'B' })
  if (model) punten.push({ ...nA, label: 'A model', kleur: KLEUR.model }, { ...mB, label: 'B model', kleur: '#a16207' })

  const LIJST = [
    { id: 'assen', deel: 'A', tekst: 'Assen: x = rechteratriumdruk RAP (± CVP, mmHg); y = cardiac output / veneuze return (l/min).' },
    { id: 'cardiaal', deel: 'A', tekst: 'Cardiale functiecurve stijgt (Frank-Starling) en vlakt af (plateau).' },
    { id: 'vasculair', deel: 'A', tekst: 'Vasculaire functiecurve daalt, snijdt de x-as bij de MSFP (± 7 mmHg) en is vlak bij negatieve RAP (de venen vallen dicht).' },
    { id: 'snijpunt-a', deel: 'A', tekst: 'Kruispunt A: CO = VR ≈ 5 l/min bij RAP ± 0–2 mmHg.' },
    { id: 'cardiaal-b', deel: 'B', tekst: `Cardiale curve bij ${I.titel}: ${I.cardiaalWaarom}.` },
    { id: 'vasculair-b', deel: 'B', tekst: `Vasculaire curve: ${I.vasculairWaarom}.` },
    { id: 'snijpunt-b', deel: 'B', tekst: `Kruispunt B: CO ${richtingTekst(v.co)}, RAP ${richtingTekst(v.rap)} (model: ${nl(mB.co, 1)} l/min bij ${nl(mB.rap, 1)} mmHg).` },
    { id: 'verklaring', deel: 'B', tekst: `Verklaring van de verschuiving in eigen woorden${I.noot ? `: ${I.noot}` : '.'}` },
    { id: 'starling', deel: 'C', tekst: 'Starling-formule: J_V = L_P · [(P_c − P_if) − σ · (π_c − π_if)].' },
    { id: 'factor', deel: 'C', tekst: 'Bij longoedeem (linkerhartfalen) is P_c, de pulmonale capillaire hydrostatische druk, gestegen (door de hoge LA-druk): meer filtratie.' },
  ]
  const vink = (id: string) => setVinkjes((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })

  return (
    <div className="space-y-4">
      <section className="card space-y-3">
        <p className="kicker">Open vraag (examen 2024–2026)</p>
        <p className="text-sm font-medium">
          A) Teken de normale cardiale en vasculaire functiecurve, benoem de assen en geef de normaalwaarden in kruispunt A.
          B) Teken de curves bij <b>{I.titel}</b> met het nieuwe kruispunt B en verklaar de verschuiving.
          C) Longoedeem: schrijf de Starling-formule en duid de veranderde factor aan.
        </p>
        <label className="block text-sm">Situatie bij deel B
          <select className="input mt-1" value={scenario} onChange={(e) => { setScenario(e.target.value); setPunt((p) => ({ ...p, B: null })) }}>
            {SCENARIOS.map((s) => <option key={s.id} value={s.id}>{s.tekst}</option>)}
          </select>
        </label>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="block text-sm">x-as
            <select className="input mt-1" value={xAs} onChange={(e) => setXAs(e.target.value)}>
              <option value="">Kies de x-as …</option>
              {X_ASSEN.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>
          <label className="block text-sm">y-as
            <select className="input mt-1" value={yAs} onChange={(e) => setYAs(e.target.value)}>
              <option value="">Kies de y-as …</option>
              {Y_ASSEN.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="tabs" role="tablist" aria-label="Deel">
            <button type="button" role="tab" className="tab" aria-selected={deel === 'A'} onClick={() => setDeel('A')}>Deel A: normaal</button>
            <button type="button" role="tab" className="tab" aria-selected={deel === 'B'} onClick={() => (deel === 'B' ? undefined : curves.B === START ? startB() : setDeel('B'))}>Deel B: {I.titel}</button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Gereedschap">
          <button type="button" role="radio" aria-checked={gereedschap === 'slepen'} className={`btn !min-h-9 ${gereedschap === 'slepen' ? 'btn-primary' : ''}`} onClick={() => setGereedschap('slepen')}><Icoon naam="GripVertical" size={16} />Curves verslepen</button>
          <button type="button" role="radio" aria-checked={gereedschap === 'punt'} className={`btn !min-h-9 ${gereedschap === 'punt' ? 'btn-primary' : ''}`} onClick={() => setGereedschap('punt')}><Icoon naam="Crosshair" size={16} />Snijpunt {deel} zetten</button>
          {deel === 'B' && <button type="button" className="btn !min-h-9" onClick={startB}><Icoon naam="Repeat" size={16} />Begin B vanaf je curves van A</button>}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {gereedschap === 'slepen'
            ? 'Sleep de handvatten: het rode bolletje tilt de cardiale curve op of laat ze zakken; het blauwe bolletje op de x-as verschuift de vasculaire curve (MSFP); het blauwe vierkant links verandert haar helling.'
            : `Tik in de grafiek waar volgens jou kruispunt ${deel} ligt.`}
        </p>
        <Functiegrafiek
          svgRef={svg} xMax={X_MAX} yMax={Y_MAX} curves={lijnen} punten={punten}
          xLabel={xAs || 'x-as: ?'} yLabel={yAs || 'y-as: ?'}
          onPointerDown={neer} onPointerMove={beweeg} onPointerUp={los}
          className={gereedschap === 'punt' ? 'cursor-crosshair' : ''}
          label="Tekenvlak voor de cardiale en vasculaire functiecurve"
        >
          {(s) => {
            if (gereedschap !== 'slepen') return null
            return (
              <g>
                <circle data-handvat="cardiaal" cx={s.X(HANDVAT_RAP)} cy={s.Y(coHart(HANDVAT_RAP, t))} r="11" fill={KLEUR.cardiaal} fillOpacity="0.25" stroke={KLEUR.cardiaal} strokeWidth="2" style={{ cursor: 'ns-resize' }} />
                <circle data-handvat="msfp" cx={s.X(t.msfp)} cy={s.Y(0)} r="11" fill={KLEUR.vasculair} fillOpacity="0.25" stroke={KLEUR.vasculair} strokeWidth="2" style={{ cursor: 'ew-resize' }} />
                <rect data-handvat="plateau" x={s.X(RAP_COLLAPS - 1) - 10} y={s.Y(t.msfp / t.rvr) - 10} width="20" height="20" rx="4" fill={KLEUR.vasculair} fillOpacity="0.25" stroke={KLEUR.vasculair} strokeWidth="2" style={{ cursor: 'ns-resize' }} />
              </g>
            )
          }}
        </Functiegrafiek>
        <Legenda items={[
          { tekst: 'jouw cardiale curve', kleur: KLEUR.cardiaal }, { tekst: 'jouw vasculaire curve', kleur: KLEUR.vasculair },
          ...(model ? [{ tekst: 'model normaal', kleur: KLEUR.model, streep: true }, { tekst: `model ${I.titel}`, kleur: '#a16207', streep: true }] : []),
        ]} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={`btn ${model ? '' : 'btn-primary'}`} onClick={() => setModel((m) => !m)}><Icoon naam="Eye" size={16} />{model ? 'Verberg model' : 'Toon model'}</button>
          <button type="button" className="btn" onClick={() => { setCurves({ A: START, B: START }); setPunt({ A: null, B: null }); setDeel('A'); setModel(false); setVinkjes(new Set()); setXAs(''); setYAs('') }}><Icoon naam="Eraser" size={16} />Opnieuw</button>
        </div>
        {model && (
          <div className="space-y-1 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3 text-sm dark:border-emerald-500/30 dark:bg-emerald-500/5">
            <p><b>Assen:</b> x = RAP (mmHg), y = CO / veneuze return (l/min).{xAs || yAs ? ` Jij koos: x = ${xAs || '?'}, y = ${yAs || '?'}.` : ''}</p>
            <p><b>A (model):</b> CO {nl(nA.co, 1)} l/min bij RAP {nl(nA.rap, 1)} mmHg; MSFP 7 mmHg.{punt.A ? ` Jouw A: ${nl(punt.A.co, 1)} l/min bij ${nl(punt.A.rap, 1)} mmHg.` : ''}</p>
            <p><b>B (model, {I.titel}):</b> CO {nl(mB.co, 1)} l/min bij RAP {nl(mB.rap, 1)} mmHg.{punt.B ? ` Jouw B: ${nl(punt.B.co, 1)} l/min bij ${nl(punt.B.rap, 1)} mmHg.` : ''}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">Het model is schematisch: vergelijk vooral de vorm, de richting en de normaalwaarden, niet de exacte getallen.</p>
          </div>
        )}
      </section>
      {model && (
        <section className="card space-y-3">
          <h2 className="font-semibold">Afvinklijst (zelf beoordelen)</h2>
          {(['A', 'B', 'C'] as const).map((d) => (
            <div key={d} className="space-y-1.5">
              <p className="kicker">Deel {d}</p>
              {LIJST.filter((x) => x.deel === d).map((x) => (
                <label key={x.id} className="flex cursor-pointer items-start gap-2 text-sm">
                  <input type="checkbox" className="mt-1 h-4 w-4 accent-teal-600" checked={vinkjes.has(x.id)} onChange={() => vink(x.id)} />
                  <span>{x.tekst}</span>
                </label>
              ))}
            </div>
          ))}
          <p className="chip inline-flex">{vinkjes.size} van {LIJST.length} punten afgevinkt</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">De puntenverdeling van het echte examen is niet gekend: elk punt telt hier even zwaar.</p>
          <p className="text-sm">
            <Link className="underline" to={`/bloed/lezen/${I.sectie}`}>Lees na: {I.titel}</Link>{' · '}
            <Link className="underline" to="/bloed/lezen/bl7-cardiale-en-vasculaire-functiecurve-samen">Functiecurves samen</Link>{' · '}
            <Link className="underline" to="/bloed/lezen/bl2-4-de-uitwisseling-van-water-het-starling-princip">Starling</Link>
          </p>
        </section>
      )}
    </div>
  )
}
