// Leerpad per hoofdstuk: lezen → begrippen → families → generator- of zorgplanvragen → mini-toets.
import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { mulberry32, shuffle } from '../../../lib/questions'
import { ITEMS, specVan } from '../alle'
import { CONCEPTEN } from '../concepten'
import { DOSSIERS } from '../data/dossiers'
import { LEERSTOF, kort, nummer } from '../inhoud'
import { useLeesStatus } from '../opslag'
import Reeks from '../ui/Reeks'

const MINI = 5

function MiniToets({ h, onStop }: { h: number; onStop: () => void }) {
  const [pool] = useState(() => shuffle(ITEMS.filter((it) => it.hoofdstuk === h && !it.teControleren), mulberry32(Date.now() % 2 ** 31)))
  const nr = useRef(0)
  return <Reeks totaal={Math.min(MINI, pool.length)} onStop={onStop} volgende={() => { const it = pool[nr.current++ % pool.length]; return { vraag: it.maak(), spec: specVan(it) } }} />
}

export default function PmzLeerpad() {
  const [zoek, setZoek] = useSearchParams()
  const [gelezen, , klaar] = useLeesStatus()
  const [toets, setToets] = useState<number | null>(null)
  if (!klaar) return <p>Laden…</p>
  const open = Number(zoek.get('h')) || null
  if (toets !== null) return <div className="space-y-3"><PaginaTitel>Mini-toets H{toets}</PaginaTitel><MiniToets h={toets} onStop={() => setToets(null)} /></div>
  return (
    <div className="space-y-4">
      <PaginaTitel>Leerpad</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Per hoofdstuk vijf stappen: lezen, begrippen, families van verwarbare begrippen, toepassen (zorgplan, patiënten, rekenen) en een mini-toets van {MINI} vragen.</p>
      {LEERSTOF.map((hs) => {
        const h = nummer(hs.id)
        const nGel = hs.secties.filter((s) => gelezen[s.id]?.gelezen).length
        const items = ITEMS.filter((it) => it.hoofdstuk === h)
        const concepten = CONCEPTEN.filter((c) => c.hoofdstuk === hs.id).length
        const dossiers = DOSSIERS.filter((d) => d.vragen.some((v) => v.hoofdstuk === h))
        const vormen = new Set(items.map((it) => it.vorm))
        const stap = (nr: number, titel: string, inhoud: React.ReactNode, af = false) => (
          <li className="flex gap-3"><span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${af ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>{nr}</span><div className="min-w-0 text-sm"><p className="font-medium">{titel}</p><div className="text-slate-600 dark:text-slate-400">{inhoud}</div></div></li>
        )
        return (
          <details key={hs.id} open={open === h} className="card" onToggle={(e) => { if ((e.target as HTMLDetailsElement).open) setZoek({ h: String(h) }, { replace: true }) }}>
            <summary className="flex cursor-pointer items-center justify-between gap-2"><span className="min-w-0 font-semibold">{kort(hs.id)} {hs.titel}</span><span className="shrink-0 text-xs text-slate-500">{nGel}/{hs.secties.length} gelezen · {concepten} concepten</span></summary>
            <ol className="mt-3 space-y-3">
              {stap(1, 'Lezen', <Link className="underline" to={`/pmz/lezen/${(hs.secties.find((s) => !gelezen[s.id]?.gelezen) ?? hs.secties[0]).id}`}>{nGel ? 'Verder lezen' : 'Begin met lezen'}</Link>, nGel === hs.secties.length)}
              {stap(2, 'Begrippen', vormen.has('begrip') ? <Link className="underline" to={`/pmz/begrippen?h=${h}`}>Begrippen van H{h}</Link> : 'De begrippenkaarten komen met de vragenbank.')}
              {stap(3, 'Families en misvattingen', vormen.has('familie') || vormen.has('misvatting') ? <Link className="underline" to={`/pmz/oefenen?h=${h}`}>Oefenen op H{h}</Link> : 'Komen met de vragenbank.')}
              {stap(4, 'Toepassen', <span className="flex flex-wrap gap-x-3">
                {h === 10 && <Link className="underline" to="/pmz/zorgplan">Zorgplan-bouwer</Link>}
                {dossiers.map((d) => <Link key={d.id} className="underline" to={`/pmz/patienten?d=${d.id}`}>{d.naam}</Link>)}
                {vormen.has('reken') && <Link className="underline" to="/pmz/rekenen">Rekenen</Link>}
                {h === 5 && <Link className="underline" to="/pmz/stephan">Stephan-curve</Link>}
                {!dossiers.length && !vormen.has('reken') && h !== 10 && h !== 5 && 'Geen toepassingsvragen voor dit hoofdstuk.'}
              </span>)}
              {stap(5, 'Mini-toets', items.length ? <button className="btn mt-1" onClick={() => setToets(h)}>Start mini-toets ({Math.min(MINI, items.length)} vragen)</button> : 'Nog geen vragen voor dit hoofdstuk.')}
            </ol>
          </details>
        )
      })}
    </div>
  )
}
