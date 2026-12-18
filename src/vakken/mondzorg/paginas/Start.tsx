// Startpagina: VakKop, SessieKaart, VakTegels (uit register.ts), aftelling, kerncijfers en instellingen.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Inklapbaar from '../../../components/Inklapbaar'
import { SessieKaart, VakKop, VakTegels } from '../../../components/VakStart'
import type { Vak } from '../../../lib/vakken'
import { aftelling, examenMoment } from '../aftelling'
import { EXAMEN, LEERSTOF, kort } from '../inhoud'
import { laadPlan } from '../laad'
import type { Plan } from '../plan'
import { useLeesStatus, usePmzInstellingen } from '../opslag'

export const MONDZORG: Vak = 'mondzorg'

function Aftelling({ datum }: { datum: string }) {
  const [nu, setNu] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNu(new Date()), 30_000)
    return () => clearInterval(t)
  }, [])
  const a = aftelling(examenMoment(datum), nu)
  const vak = (n: number, label: string) => (
    <div className="card !p-3 text-center"><p className="font-display text-3xl font-extrabold tabular-nums sm:text-4xl">{n}</p><p className="text-xs text-slate-500">{label}</p></div>
  )
  return (
    <section aria-label="Aftelling naar het examen" className="space-y-2">
      <p className="kicker">Examen op {examenMoment(datum).toLocaleDateString('nl-BE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} om 8u30</p>
      {a.voorbij ? <p className="card">Het examen is voorbij.</p> : <div className="grid grid-cols-3 gap-2 sm:max-w-md">{vak(a.dagen, 'dagen')}{vak(a.uren, 'uren')}{vak(a.minuten, 'minuten')}</div>}
    </section>
  )
}

export default function PmzStart() {
  const [inst, setInst, instKlaar] = usePmzInstellingen()
  const [gelezen, , leesKlaar] = useLeesStatus()
  const [plan, setPlan] = useState<Plan | null>(null)
  useEffect(() => { if (instKlaar) void laadPlan(inst).then(setPlan) }, [instKlaar])
  if (!instKlaar || !leesKlaar) return <p>Laden…</p>
  const secties = LEERSTOF.flatMap((h) => h.secties)
  const nGelezen = secties.filter((s) => gelezen[s.id]?.gelezen).length
  const nBegrepen = secties.filter((s) => gelezen[s.id]?.begrepen).length
  const pct = (n: number) => Math.round((100 * n) / Math.max(1, secties.length))
  const balk = (n: number, t: number) => <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full bg-teal-600" style={{ width: `${(100 * n) / Math.max(1, t)}%` }} /></div>
  return (
    <div className="space-y-5">
      <VakKop vak={MONDZORG} titel="Preventieve mondzorg">E0910A. Schriftelijk examen, meerkeuze met giscorrectie (+1 / 0 / −⅓). Concepten, verschillen en beslissingen: geen lijstjes of jaartallen.</VakKop>
      <Aftelling datum={inst.examendatum || EXAMEN.datum} />
      <SessieKaart totaal={plan?.volgorde.length ?? 0} eenheid="vragen" minuten={Math.round((plan?.volgorde.length ?? 0) * 0.75)} herhalen={plan?.due.length ?? 0} herhaalLabel="concepten te herhalen" nieuw={plan?.nieuw.length ?? 0} zwak={plan?.zwak.length ?? 0} naar="/pmz/sessie" leeg={<>Vandaag niets meer te doen. Doe een <Link to="/pmz/examen">proefexamen</Link> of bekijk de <Link to="/pmz/planning">planning</Link>.</>} />
      <VakTegels vak={MONDZORG} />
      <section className="kerncijfers">
        <div className="card"><p className="text-2xl font-bold">{pct(nGelezen)} %</p><p className="text-xs text-slate-500">van de secties gelezen</p></div>
        <div className="card"><p className="text-2xl font-bold">{pct(nBegrepen)} %</p><p className="text-xs text-slate-500">begrepen</p></div>
        <div className="card"><p className="text-2xl font-bold">{LEERSTOF.length}</p><p className="text-xs text-slate-500">hoofdstukken, {secties.length} secties</p></div>
      </section>
      <section className="card space-y-2 text-sm">
        <h2 className="font-semibold">Gelezen per hoofdstuk</h2>
        {LEERSTOF.map((h) => {
          const n = h.secties.filter((s) => gelezen[s.id]?.gelezen).length
          return <div key={h.id}><p className="flex justify-between gap-2"><Link className="min-w-0 truncate hover:underline" to={`/pmz/lezen/${h.secties[0].id}`}>{kort(h.id)} {h.titel}</Link><span className="shrink-0 tabular-nums">{n}/{h.secties.length}</span></p>{balk(n, h.secties.length)}</div>
        })}
      </section>
      <Inklapbaar titel="Examendatum en instellingen">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm">Examendatum<input type="date" className="input mt-1" value={inst.examendatum} onChange={(e) => setInst({ examendatum: e.target.value })} /></label>
          <label className="text-sm">Nieuwe concepten per dag<input type="number" min={1} max={60} className="input mt-1" value={inst.nieuwPerDag} onChange={(e) => setInst({ nieuwPerDag: Math.max(1, Number(e.target.value) || 1) })} /></label>
          <label className="text-sm">Max. vragen per sessie<input type="number" min={5} max={300} className="input mt-1" value={inst.maxPerSessie} onChange={(e) => setInst({ maxPerSessie: Math.max(5, Number(e.target.value) || 5) })} /></label>
        </div>
        <p className="text-xs text-slate-500">Volgens de examenregeling: 22 januari 2027 om 8u30. Het aantal vragen en de duur zijn niet gekend.</p>
      </Inklapbaar>
      <p className="text-sm"><Link className="underline" to="/instellingen">Instellingen en back-up van je voortgang</Link></p>
    </div>
  )
}
