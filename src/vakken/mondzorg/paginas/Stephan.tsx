// Leerpagina Stephan-curve (/pmz/stephan): schuifjes, geen kaarten (zoals Intuïtie bij biostatistiek).
// Rekenlogica in stephan.ts (getest in reken.test.ts).
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { LUCAS, MODEL_SCHEMATISCH, aanvallen, duurTekst, minutenOnder, uur, verdeeld, type Model } from '../stephan'
import type { Inname } from '../types'
import { StephanSvg } from '../ui/Visueel'

function Schuif({ naam, waarde, min, max, stap = 1, zet, tekst }: { naam: string; waarde: number; min: number; max: number; stap?: number; zet: (n: number) => void; tekst: string }) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between gap-2"><span>{naam}</span><b className="tabular-nums">{tekst}</b></span>
      <input type="range" className="w-full" min={min} max={max} step={stap} value={waarde} onChange={(e) => zet(Number(e.target.value))} />
    </label>
  )
}
const Vink = ({ naam, aan, zet }: { naam: string; aan: boolean; zet: (b: boolean) => void }) => (
  <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4" checked={aan} onChange={(e) => zet(e.target.checked)} />{naam}</label>
)

type Stand = { n: number; per: number; kleverig: boolean; nacht: boolean; hyposialie: boolean; lucas: boolean; dentine: boolean }
const START: Stand = { n: 3, per: 20, kleverig: false, nacht: false, hyposialie: false, lucas: false, dentine: false }

export default function PmzStephan() {
  const [s, setS] = useState<Stand>(START)
  const zet = (d: Partial<Stand>) => setS((x) => ({ ...x, lucas: false, ...d }))
  const innames: Inname[] = useMemo(() => {
    if (s.lucas) return LUCAS
    const l = verdeeld(s.n, s.kleverig ? 'kleverig' : 'suiker')
    if (s.nacht && l.length) l[l.length - 1] = { ...l[l.length - 1], tijd: 21 * 60, nacht: true }
    return l
  }, [s])
  const model: Model = { minutenPerInname: s.per, hyposialie: s.hyposialie }
  const min = minutenOnder(innames, model)
  const drie = verdeeld(3), acht = verdeeld(8)
  const m20: Model = { minutenPerInname: 20 }

  return (
    <div className="space-y-4">
      <PaginaTitel>Stephan-curve</PaginaTitel>
      <p className="text-slate-600 dark:text-slate-400">Na elke suikerinname zakt de plaque-pH binnen enkele minuten rond 5 en herstelt ze traag. Zolang ze onder de kritische pH zit (glazuur 5,5), lost glazuur op. Speel met het aantal momenten en zie hoe lang de tanden per dag in de gevarenzone zitten.</p>

      <section className="card space-y-3">
        <div className="flex flex-wrap gap-2">
          <button className={`btn ${s.lucas ? 'btn-primary' : ''}`} onClick={() => setS({ ...START, per: 30, lucas: true })}>Lucas' dag (H5)</button>
          <button className="btn" onClick={() => setS({ ...START, n: 3, per: 20 })}>3 momenten</button>
          <button className="btn" onClick={() => setS({ ...START, n: 8, per: 20 })}>8 momenten</button>
        </div>
        <div className="grid gap-4 md:grid-cols-[16rem_minmax(0,1fr)]">
          <div className="space-y-3">
            <Schuif naam="Suikermomenten per dag" waarde={s.lucas ? 7 : s.n} min={0} max={12} zet={(n) => zet({ n })} tekst={String(s.lucas ? 7 : s.n)} />
            <Schuif naam="Minuten onder 5,5 per inname" waarde={s.per} min={20} max={30} zet={(per) => setS((x) => ({ ...x, per }))} tekst={`${s.per} min`} />
            <Vink naam="Kleverig (snoep, gedroogd fruit)" aan={s.kleverig} zet={(kleverig) => zet({ kleverig })} />
            <Vink naam="Laatste inname: fles in bed" aan={s.lucas || s.nacht} zet={(nacht) => zet({ nacht })} />
            <Vink naam="Hyposialie (droge mond)" aan={s.hyposialie} zet={(hyposialie) => setS((x) => ({ ...x, hyposialie }))} />
            <Vink naam="Toon de grens van worteldentine" aan={s.dentine} zet={(dentine) => setS((x) => ({ ...x, dentine }))} />
          </div>
          <div className="min-w-0 space-y-2">
            <StephanSvg reeksen={[{ naam: 'dag', innames, model }]} dentine={s.dentine} tot={s.lucas || s.nacht ? 24 * 60 : 23 * 60} />
            <p className="text-lg font-semibold">Onder pH 5,5: {duurTekst(min)} per dag <span className="text-sm font-normal text-slate-500">({aanvallen(innames, model)} zuuraanvallen)</span></p>
            {s.lucas && <p className="text-sm text-slate-600 dark:text-slate-300">{LUCAS.map((i) => `${uur(i.tijd)} ${i.label}`).join(' · ')}. Zonder de fles in bed: 7 × 30 = 210 minuten (± 3,5 uur); met de fles, zonder speeksel, eerder ± 4 uur.</p>}
          </div>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400"><span className="chip !bg-amber-100 !text-amber-800 dark:!bg-amber-500/15 dark:!text-amber-300">Te controleren</span> {MODEL_SCHEMATISCH}</p>
      </section>

      <section className="card space-y-2">
        <h2 className="text-lg font-semibold">Zelfde suiker: 3 of 8 momenten</h2>
        <StephanSvg reeksen={[{ naam: '3 momenten', innames: drie, model: m20 }, { naam: '8 momenten', innames: acht, model: m20 }]} />
        <p className="text-sm">Volle lijn: 3 momenten, ± {duurTekst(minutenOnder(drie, m20))} onder 5,5. Stippellijn: 8 momenten, ± {duurTekst(minutenOnder(acht, m20))}. Hoe vaak telt zwaarder dan hoeveel.</p>
      </section>

      <p className="text-sm">Lees verder: <Link className="text-teal-700 underline dark:text-teal-400" to="/pmz/lezen/pm4-stephan-curve">H4 · De Stephan-curve</Link> · <Link className="text-teal-700 underline dark:text-teal-400" to="/pmz/lezen/pm5-d-hoeveel-of-hoe">H5 · Hoeveel of hoe vaak?</Link> · <Link className="text-teal-700 underline dark:text-teal-400" to="/pmz/lezen/pm5-reken-mee-met-lucas">H5 · Reken mee met Lucas</Link></p>
    </div>
  )
}
