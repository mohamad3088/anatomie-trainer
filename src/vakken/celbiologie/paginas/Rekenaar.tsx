import { PaginaTitel } from '../../../components/Pagina'
// Interactieve membraan- en ionencalculator, met de formules van het formularium.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { fmt, metTeken } from '../basis'
import { vmGewogen } from '../fysica'
import { analyseer, sgltVerhouding, synapsEffect } from '../membraan'

const VOORBEELDEN = [
  { naam: 'K⁺', z: 1, co: 5, ci: 150 },
  { naam: 'Na⁺', z: 1, co: 145, ci: 10 },
  { naam: 'Cl⁻', z: -1, co: 120, ci: 10 },
  { naam: 'Ca²⁺', z: 2, co: 1, ci: 0.0001 },
]

function Veld({ label, waarde, zet, stap }: { label: string; waarde: string; zet: (v: string) => void; stap?: number }) {
  return (
    <label className="text-sm">
      {label}
      <input className="input mt-1" type="number" inputMode="decimal" step={stap ?? 'any'} value={waarde} onChange={(e) => zet(e.target.value)} />
    </label>
  )
}
const getal = (s: string) => Number(s.replace(',', '.'))
const mv = (x: number) => `${metTeken(Math.round(x * 10) / 10)} mV`

function Ion() {
  const [ion, setIon] = useState(VOORBEELDEN[0])
  const [co, setCo] = useState('5')
  const [ci, setCi] = useState('150')
  const [vm, setVm] = useState('-70')
  const kies = (naam: string) => {
    const n = VOORBEELDEN.find((x) => x.naam === naam)!
    setIon(n)
    setCo(String(n.co))
    setCi(String(n.ci))
  }
  const ok = getal(co) > 0 && getal(ci) > 0 && vm !== ''
  const r = ok ? analyseer({ z: ion.z, co: getal(co), ci: getal(ci), vm: getal(vm) }) : null
  return (
    <section className="card space-y-3">
      <h2 className="font-semibold">Eén ion</h2>
      <div className="flex flex-wrap gap-2">
        {VOORBEELDEN.map((v) => (
          <button key={v.naam} className={`btn ${ion.naam === v.naam ? 'btn-primary' : ''} !py-1`} onClick={() => kies(v.naam)}>{v.naam}</button>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <Veld label="Buiten (mM)" waarde={co} zet={setCo} />
        <Veld label="Binnen (mM)" waarde={ci} zet={setCi} />
        <Veld label="Vm (mV)" waarde={vm} zet={setVm} />
      </div>
      <input type="range" className="w-full" aria-label="Membraanpotentiaal" min={-120} max={80} value={getal(vm) || 0} onChange={(e) => setVm(e.target.value)} />
      {r ? (
        <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
          <dt>E = (60/z)·log(Co/Ci)</dt><dd className="font-semibold">{mv(r.E)}</dd>
          <dt>Drijvende kracht Vm − E</dt><dd className="font-semibold">{mv(r.drijvend)}</dd>
          <dt>Stroom bij open kanaal</dt><dd className="font-semibold">{r.stroom}</dd>
          <dt>{ion.naam} beweegt</dt><dd className="font-semibold">{r.flux}</dd>
          <dt>ΔG voor transport naar binnen</dt><dd className="font-semibold">{fmt(r.dGin / 1000)} kJ/mol ({r.dGin > 0 ? 'actief' : 'passief'})</dd>
          <dt>Effect van openen op Vm</dt><dd className="font-semibold">{synapsEffect(r.E, getal(vm))}</dd>
        </dl>
      ) : (
        <p className="text-sm text-rose-600">Vul positieve concentraties en een membraanpotentiaal in.</p>
      )}
    </section>
  )
}

function Rust() {
  const [g, setG] = useState({ K: '8', Na: '1', Cl: '0' })
  const [E, setE] = useState({ K: '-90', Na: '60', Cl: '-70' })
  const ionen = ['K', 'Na', 'Cl'] as const
  const kanalen = ionen.map((i) => ({ g: Math.max(0, getal(g[i]) || 0), E: getal(E[i]) || 0 }))
  const som = kanalen.reduce((s, k) => s + k.g, 0)
  const vm = som > 0 ? vmGewogen(kanalen) : null
  return (
    <section className="card space-y-3">
      <h2 className="font-semibold">Rustpotentiaal uit conductanties</h2>
      {ionen.map((i) => (
        <div key={i} className="grid grid-cols-[3rem_1fr_1fr] items-end gap-2">
          <span className="pb-2 font-medium">{i}</span>
          <Veld label="g (relatief)" waarde={g[i]} zet={(v) => setG((x) => ({ ...x, [i]: v }))} />
          <Veld label="E (mV)" waarde={E[i]} zet={(v) => setE((x) => ({ ...x, [i]: v }))} />
        </div>
      ))}
      <p>Vm = Σ(g·E)/Σg = <b>{vm === null ? 'geen kanalen open' : mv(vm)}</b></p>
      {vm !== null && (
        <ul className="text-sm text-slate-600 dark:text-slate-400">
          {ionen.map((i, n) => kanalen[n].g > 0 && <li key={i}>Stroom van {i}: g·(Vm − E) = {metTeken(Math.round(kanalen[n].g * (vm - kanalen[n].E)))}</li>)}
          <li>De som van alle stromen is nul.</li>
        </ul>
      )}
    </section>
  )
}

function Koppeling() {
  const [n, setN] = useState(2)
  const [na, setNa] = useState('10')
  const [vm, setVm] = useState('-60')
  const r = getal(na) > 0 ? sgltVerhouding(n, getal(na), getal(vm) || 0) : 0
  return (
    <section className="card space-y-3">
      <h2 className="font-semibold">Hoe ver kan SGLT glucose ophopen?</h2>
      <div className="grid gap-2 sm:grid-cols-3">
        <label className="text-sm">Na⁺ per glucose
          <select className="input mt-1" value={n} onChange={(e) => setN(Number(e.target.value))}><option value={1}>1 (SGLT2)</option><option value={2}>2 (SGLT1)</option></select>
        </label>
        <Veld label="[Na⁺] buiten / binnen" waarde={na} zet={setNa} />
        <Veld label="Vm (mV)" waarde={vm} zet={setVm} />
      </div>
      <p>Maximale [glucose] binnen / buiten: <b>{fmt(r)}</b> <span className="text-sm text-slate-500">(een uniporter zoals GLUT: 1)</span></p>
    </section>
  )
}

export default function Rekenaar() {
  return (
    <div className="space-y-4">
      <PaginaTitel>Membraanrekenaar</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Schuif aan de waarden en voorspel eerst zelf wat er verandert.</p>
      <div className="flex flex-wrap gap-2">
        {[['mem-richting', 'Stroomrichting'], ['mem-synaps', 'EPSP of IPSP'], ['mem-actief', 'Actief of passief'], ['mem-glucose', 'GLUT en SGLT']].map(([id, naam]) => (
          <Link key={id} className="btn !py-1 text-sm" to={`/cel/trainer/${id}`}>Oefen: {naam}</Link>
        ))}
      </div>
      <Ion />
      <Rust />
      <Koppeling />
    </div>
  )
}
