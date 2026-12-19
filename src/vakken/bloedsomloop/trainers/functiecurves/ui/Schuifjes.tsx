// Leermodus: schuifjes voor contractiliteit, MSFP en RVR; het snijpunt beweegt mee. Knoppen zetten een interventie.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../../../components/Icoon'
import { nl } from '../../basis'
import { INTERVENTIES, type Interventie } from '../data/interventies'
import { NORMAAL, richting, snijpunt, toestandVan, DREMPEL, type Richting, type Toestand } from '../model'
import Functiegrafiek, { KLEUR, Legenda } from './Functiegrafiek'

function Schuif({ label, uitleg, waarde, min, max, stap, zet, toon }: { label: string; uitleg: string; waarde: number; min: number; max: number; stap: number; zet: (x: number) => void; toon: string }) {
  return (
    <label className="block text-sm">
      <span className="flex items-baseline justify-between gap-2"><span className="font-semibold">{label}</span><span className="tabular-nums">{toon}</span></span>
      <input type="range" className="mt-1 w-full accent-teal-600" min={min} max={max} step={stap} value={waarde} onChange={(e) => zet(Number(e.target.value))} />
      <span className="block text-xs text-slate-500 dark:text-slate-400">{uitleg}</span>
    </label>
  )
}

const pijl = (r: Richting) => (r === 'stijgt' ? '↑' : r === 'daalt' ? '↓' : '=')

export default function Schuifjes() {
  const [t, setT] = useState<Toestand>(NORMAAL)
  const [gekozen, setGekozen] = useState<Interventie | null>(null)
  const n = snijpunt(NORMAAL)
  const p = snijpunt(t)
  const zet = (deel: Partial<Toestand>) => { setT((x) => ({ ...x, ...deel })); setGekozen(null) }
  const xMax = Math.max(12, Math.ceil(t.msfp) + 1)
  const yMax = Math.min(16, Math.max(9, Math.ceil(p.co + 2)))
  return (
    <div className="space-y-4">
      <section className="card space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Gestreept: de normale curves met punt A (CO 5 l/min bij RAP 2 mmHg). Vol: jouw curves en het nieuwe snijpunt N. Het snijpunt is de enige plaats waar CO = veneuze return.
        </p>
        <Functiegrafiek
          xMax={xMax} yMax={yMax}
          curves={[
            { soort: 'cardiaal', c: 1, streep: true, doorzichtig: 0.45 },
            { soort: 'vasculair', msfp: NORMAAL.msfp, rvr: NORMAAL.rvr, streep: true, doorzichtig: 0.45 },
            { soort: 'cardiaal', c: t.c },
            { soort: 'vasculair', msfp: t.msfp, rvr: t.rvr },
          ]}
          punten={[{ ...n, label: 'A', kleur: '#64748b' }, { ...p, label: 'N', ring: true }]}
        />
        <Legenda items={[{ tekst: 'cardiale functiecurve', kleur: KLEUR.cardiaal }, { tekst: 'vasculaire functiecurve', kleur: KLEUR.vasculair }, { tekst: 'normaal', kleur: '#94a3b8', streep: true }]} />
        <div className="grid grid-cols-2 gap-2 text-center text-sm sm:grid-cols-4">
          <div className="rounded-xl bg-slate-100 p-2 dark:bg-slate-800"><div className="text-xs text-slate-500">CO</div><div className="font-semibold tabular-nums">{nl(p.co, 1)} l/min {pijl(richting(n.co, p.co, DREMPEL.co))}</div></div>
          <div className="rounded-xl bg-slate-100 p-2 dark:bg-slate-800"><div className="text-xs text-slate-500">RAP</div><div className="font-semibold tabular-nums">{nl(p.rap, 1)} mmHg {pijl(richting(n.rap, p.rap, DREMPEL.rap))}</div></div>
          <div className="rounded-xl bg-slate-100 p-2 dark:bg-slate-800"><div className="text-xs text-slate-500">MSFP</div><div className="font-semibold tabular-nums">{nl(t.msfp, 1)} mmHg</div></div>
          <div className="rounded-xl bg-slate-100 p-2 dark:bg-slate-800"><div className="text-xs text-slate-500">helling vasculair</div><div className="font-semibold tabular-nums">−1/{nl(t.rvr, 2)}</div></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Schuif label="Contractiliteit" toon={`× ${nl(t.c, 2)}`} waarde={t.c} min={0.3} max={2.4} stap={0.05} zet={(c) => zet({ c })} uitleg="Inotropie (en frequentie): de cardiale curve omhoog of omlaag." />
          <Schuif label="MSFP" toon={`${nl(t.msfp, 1)} mmHg`} waarde={t.msfp} min={3} max={14} stap={0.1} zet={(msfp) => zet({ msfp })} uitleg="Bloedvolume en venotonus: de vasculaire curve schuift parallel." />
          <Schuif label="RVR (arteriolaire tonus)" toon={nl(t.rvr, 2)} waarde={t.rvr} min={0.5} max={2} stap={0.05} zet={(rvr) => zet({ rvr })} uitleg="Lager = arteriolaire dilatatie: de curve draait omhoog (steiler), MSFP gelijk." />
        </div>
        <button type="button" className="btn" onClick={() => { setT(NORMAAL); setGekozen(null) }}><Icoon naam="Repeat" size={16} />Normaal</button>
      </section>
      <section className="card space-y-3">
        <h2 className="font-semibold">Interventies uit de samenvatting</h2>
        <div className="flex flex-wrap gap-2">
          {INTERVENTIES.map((i) => (
            <button key={i.id} type="button" className={`btn !min-h-9 !px-3 ${gekozen?.id === i.id ? 'btn-primary' : ''}`} aria-pressed={gekozen?.id === i.id} onClick={() => { setT(toestandVan(i)); setGekozen(i) }}>{i.titel}</button>
          ))}
        </div>
        {gekozen && (
          <div className="space-y-2 rounded-2xl border border-slate-200 p-3 text-sm dark:border-slate-700">
            <p className="font-medium">{gekozen.situatie}</p>
            <ul className="list-disc space-y-1 pl-5">
              <li><b>Cardiale curve:</b> {gekozen.cardiaalWaarom}.</li>
              <li><b>Vasculaire curve:</b> {gekozen.vasculairWaarom}.</li>
              <li><b>Snijpunt:</b> CO {nl(n.co, 1)} → {nl(p.co, 1)} l/min, RAP {nl(n.rap, 1)} → {nl(p.rap, 1)} mmHg (model).</li>
            </ul>
            {gekozen.noot && <p className="text-slate-600 dark:text-slate-400">{gekozen.noot}</p>}
            <Link className="inline-flex items-center gap-1.5 underline" to={`/bloed/lezen/${gekozen.sectie}`}><Icoon naam="BookOpen" size={16} />Lees na</Link>
          </div>
        )}
        <p className="text-xs text-slate-500 dark:text-slate-400">De curves zijn schematisch: de vormen en verschuivingen volgen H6–H7, de getallen buiten de normaalwaarden zijn een model, geen meetwaarden.</p>
      </section>
    </div>
  )
}
