import { PaginaTitel } from '../../../components/Pagina'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import SessieRunner from '../../../components/SessieRunner'
import { shuffle } from '../../../lib/questions'
import { PADEN, type Pad, type Stap } from '../data/paden'
import { NETWERKEN } from '../data/regeling'
import { SPEC_BY_ID, type BioSpec } from '../kaarten'
import { sectieNaam } from '../inhoud'

const badges = (s: Stap) => {
  const uit: [string, string][] = []
  const getal = (n: number | undefined, naam: string) => {
    if (n) uit.push([`${n > 0 ? '+' : '−'}${Math.abs(n)} ${naam}`, n > 0 ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'])
  }
  getal(s.atp, 'ATP')
  getal(s.gtp, 'GTP')
  getal(s.nadh, 'NADH')
  getal(s.fadh2, 'FADH₂')
  getal(s.co2, 'CO₂')
  if (s.protonen !== undefined) uit.push([`${s.protonen} H⁺`, 'bg-sky-100 text-sky-900'])
  if (s.onomkeerbaar) uit.push(['onomkeerbaar', 'bg-amber-100 text-amber-900'])
  if (s.sfn) uit.push(['substraatniveau', 'bg-violet-100 text-violet-900'])
  if (s.dubbel) uit.push(['×2 per glucose', 'bg-slate-200 text-slate-800'])
  return uit
}

function Kaart({ pad }: { pad: Pad }) {
  const [invul, setInvul] = useState<'' | 'enzym' | 'stof'>('')
  const [gekozen, setGekozen] = useState<Record<number, string>>({})
  const [controle, setControle] = useState(false)
  const enzymen = useMemo(() => shuffle([...new Set(pad.stappen.map((s) => s.enzym))]), [pad])
  const stoffen = useMemo(() => shuffle([...new Set(pad.stappen.map((s) => s.naar))]), [pad])
  const reset = (m: '' | 'enzym' | 'stof') => { setInvul(m); setGekozen({}); setControle(false) }
  const juist = pad.stappen.filter((s, i) => gekozen[i] === (invul === 'enzym' ? s.enzym : s.naar)).length

  const gat = (i: number, goed: string, lijst: string[]) => (
    <select
      className={`input !w-auto max-w-full !py-1 text-sm ${controle ? (gekozen[i] === goed ? '!border-emerald-600 !bg-emerald-50 dark:!bg-emerald-900/30' : '!border-rose-600 !bg-rose-50 dark:!bg-rose-900/30') : ''}`}
      value={gekozen[i] ?? ''}
      aria-label={`Stap ${i + 1}`}
      onChange={(e) => { setGekozen({ ...gekozen, [i]: e.target.value }); setControle(false) }}
    >
      <option value="">…</option>
      {lijst.map((x) => <option key={x} value={x}>{x}</option>)}
    </select>
  )

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600 dark:text-slate-400">Plaats: {pad.plaats} · <Link className="underline" to={`/bio/lezen/${pad.sectie}`}>Lees na: {sectieNaam(pad.sectie)}</Link></p>
      <div className="flex flex-wrap gap-2">
        <button className={`btn ${!invul ? 'btn-primary' : ''}`} onClick={() => reset('')}>Verkennen</button>
        <button className={`btn ${invul === 'enzym' ? 'btn-primary' : ''}`} onClick={() => reset('enzym')}>Enzymen invullen</button>
        <button className={`btn ${invul === 'stof' ? 'btn-primary' : ''}`} onClick={() => reset('stof')}>Stoffen invullen</button>
      </div>
      <ol className="space-y-1">
        <li className="card !p-2 text-center font-semibold">{pad.stappen[0].van}</li>
        {pad.stappen.map((s, i) => {
          const vorige = i ? pad.stappen[i - 1].naar : s.van
          return (
            <li key={i} className="space-y-1">
              {i > 0 && vorige !== s.van && <p className="text-center text-xs text-slate-500">vanuit {s.van}</p>}
              <div className="ml-4 border-l-4 border-teal-600 py-1 pl-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-slate-500">{i + 1}.</span>
                  {invul === 'enzym' ? gat(i, s.enzym, enzymen) : <span className="text-sm font-medium">{s.enzym}</span>}
                  {badges(s).map(([t, k]) => <span key={t} className={`rounded-full px-1.5 text-[11px] ${k}`}>{t}</span>)}
                </div>
                {!invul && <p className="text-xs text-slate-500">{s.type}{s.info ? ` · ${s.info}` : ''}</p>}
              </div>
              <div className="card !p-2 text-center font-semibold">{invul === 'stof' ? gat(i, s.naar, stoffen) : s.naar}</div>
            </li>
          )
        })}
      </ol>
      {pad.cyclus && <p className="text-center text-sm text-slate-500">↻ en de cyclus begint opnieuw</p>}
      {invul && (
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn btn-primary" onClick={() => setControle(true)}>Controleer</button>
          <button className="btn" onClick={() => reset(invul)}>Opnieuw</button>
          {controle && <span className="text-sm">{juist} / {pad.stappen.length} juist</span>}
        </div>
      )}
    </div>
  )
}

export default function Padkaarten() {
  const [id, setId] = useState(PADEN[0].id)
  const [oefen, setOefen] = useState<BioSpec[] | null>(null)
  const pad = PADEN.find((p) => p.id === id)!

  if (oefen)
    return (
      <div className="space-y-3">
        <button className="btn !py-1" onClick={() => setOefen(null)}>← Terug naar de padkaarten</button>
        <SessieRunner specs={oefen} modus="oefenen" onKlaar={() => setOefen(null)} />
      </div>
    )

  return (
    <div className="space-y-5">
      <PaginaTitel>Padkaarten</PaginaTitel>
      <div className="flex flex-wrap gap-2">
        {PADEN.map((p) => <button key={p.id} className={`btn !py-1 ${p.id === id ? 'btn-primary' : ''}`} onClick={() => setId(p.id)}>{p.naam}</button>)}
      </div>
      <Kaart key={id} pad={pad} />
      <section className="card space-y-2">
        <h2 className="font-semibold">Oorzaak-gevolgketens en scenario’s</h2>
        <p className="text-sm text-slate-500">Volg schakel per schakel wat stijgt en daalt.</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary !py-1" onClick={() => setOefen(shuffle(NETWERKEN.map((n) => SPEC_BY_ID.get(`bc:net:${n.id}`)!)))}>Alle ketens</button>
          {NETWERKEN.map((n) => <button key={n.id} className="btn !py-1" onClick={() => setOefen([SPEC_BY_ID.get(`bc:net:${n.id}`)!])}>{n.titel}</button>)}
        </div>
      </section>
    </div>
  )
}
