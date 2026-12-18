// Eén opgave (meerkeuze) met feedback: juist/fout, uitleg, per foute optie het waarom, "Lees dit na" en chips
// (te controleren, Engels, klassieker, makkelijk). Een opgave zonder opties (oude vraag zonder bruikbare opties) wordt
// een "toon antwoord"-kaart waarop je jezelf beoordeelt.
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gegevenVan } from '../kaarten'
import type { Opgave } from '../types'
import Md from './Md'
import Visueel from './Visueel'

export type Uitslag = { juist: boolean; ms: number; gegeven: string; kaartId: string; concepten: string[] }

export function Chips({ o }: { o: Opgave }) {
  return (
    <>
      {o.label && <span className="chip">{o.label}</span>}
      <span className="chip">H{o.hoofdstuk}</span>
      {o.taal === 'en' && <span className="chip" title="De stam is een Engelse tekst, zoals op het examen.">Engels</span>}
      {o.klassieker && <span className="chip" title="Deze vraag kwam in meerdere jaren terug.">Klassieker</span>}
      {o.makkelijk && <span className="chip" title="De tekst bevat woorden die het design verklappen. In de moeilijke stand valt deze vraag weg.">makkelijk</span>}
      {o.teControleren && <span className="chip !bg-amber-200 !text-amber-950 dark:!bg-amber-700 dark:!text-amber-50" title={o.twijfel ?? 'Deze vraag wordt nog nagekeken.'}>Te controleren</span>}
      {o.onzeker && <span className="chip !bg-amber-200 !text-amber-950 dark:!bg-amber-700 dark:!text-amber-50" title={o.twijfel ?? ''}>{o.opties.length ? 'antwoord onzeker' : 'zonder opties'}</span>}
    </>
  )
}

export default function Kaart({ opgave: o, onAntwoord, onVolgende }: { opgave: Opgave; onAntwoord: (u: Uitslag) => void | Promise<void>; onVolgende: () => void }) {
  const start = useRef(Date.now())
  const [gekozen, setGekozen] = useState<number | null>(null)
  const [getoond, setGetoond] = useState(false)
  const [zelf, setZelf] = useState<boolean | null>(null)
  const gemeld = useRef(false)
  const juist = o.opties.find((x) => x.juist)
  const meld = (u: Omit<Uitslag, 'ms' | 'kaartId' | 'concepten'>) => {
    if (gemeld.current) return
    gemeld.current = true
    void onAntwoord({ ...u, ms: Date.now() - start.current, kaartId: o.id, concepten: o.concepten })
  }
  const kies = (i: number) => {
    if (gekozen !== null) return
    setGekozen(i)
    meld({ juist: o.opties[i].juist, gegeven: gegevenVan(o.opties[i], juist) })
  }
  const klaar = o.opties.length ? gekozen !== null : zelf !== null
  const goed = o.opties.length ? gekozen !== null && o.opties[gekozen].juist : !!zelf

  return (
    <div className="card space-y-4 !p-4 sm:!p-6">
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <Chips o={o} />
      </div>
      <div lang={o.taal === 'en' ? 'en' : 'nl'}>
        <Md tekst={o.stam} className="leading-relaxed" />
      </div>
      {o.visual && <Visueel v={o.visual} />}

      {o.opties.length ? (
        <ul className="space-y-2">
          {o.opties.map((x, i) => {
            const kleur = gekozen === null ? 'hover:border-teal-500' : x.juist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' : i === gekozen ? 'border-red-500 bg-red-50 dark:bg-red-950/40' : 'opacity-80'
            return (
              <li key={i}>
                <button type="button" disabled={gekozen !== null} onClick={() => kies(i)} className={`w-full rounded-lg border border-slate-300 px-3 py-2 text-left dark:border-slate-600 ${kleur}`}>
                  <span className="flex gap-2">
                    <span className="font-semibold">{'ABCDEF'[i]}.</span>
                    <Md tekst={x.tekst} className="min-w-0 flex-1" />
                  </span>
                  {gekozen !== null && !x.juist && x.waarom && <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300"><Md tekst={x.waarom} /></span>}
                </button>
              </li>
            )
          })}
        </ul>
      ) : !getoond ? (
        <div className="space-y-2">
          <p className="text-sm text-slate-500 dark:text-slate-400">Voor deze oude vraag zijn geen bruikbare opties bewaard. Denk na en toon dan het antwoord.</p>
          <button className="btn btn-primary" onClick={() => setGetoond(true)}>Toon het antwoord</button>
        </div>
      ) : zelf === null ? (
        <div className="space-y-3">
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60"><Md tekst={o.uitleg} className="text-sm" /></div>
          <p className="text-sm font-medium">Had je het juist?</p>
          <div className="flex gap-2">
            <button className="btn" onClick={() => { setZelf(true); meld({ juist: true, gegeven: 'zelf:juist' }) }}>Ja</button>
            <button className="btn" onClick={() => { setZelf(false); meld({ juist: false, gegeven: 'zelf:fout' }) }}>Nee</button>
          </div>
        </div>
      ) : null}

      {klaar && (
        <div className="space-y-3">
          <p className={`font-semibold ${goed ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>{goed ? 'Juist!' : 'Fout.'}</p>
          {o.opties.length > 0 && <Md tekst={o.uitleg} className="text-sm" />}
          {o.onzeker && <p className="text-xs text-amber-700 dark:text-amber-300">{o.opties.length ? 'Het antwoord van deze oude vraag is niet zeker' : 'Van deze oude vraag zijn geen opties bewaard'}: ze telt niet mee in je score en je rapport.</p>}
          {o.teControleren && o.twijfel && <p className="text-xs text-amber-700 dark:text-amber-300">Nog na te kijken: {o.twijfel}</p>}
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Bron: H{o.hoofdstuk}, “{o.kop}” · <Link className="underline" to={`/thk/biostat/lezen/${o.sectie}`}>Lees dit na</Link>
          </p>
          <button className="btn btn-primary" onClick={onVolgende} autoFocus>Volgende</button>
        </div>
      )}
    </div>
  )
}
