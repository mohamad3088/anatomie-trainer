// "Klopt dit?": één stelling per keer uit de stellingenpools, juist of fout, met de `waarom` bij een foute stelling en
// een link naar Lezen. Logt tbs:st:<pool> (gegeven `jf:<gekozen>@<juist>`). Twee opeenvolgende stellingen zijn nooit
// bijna elkaars spiegel (logica/misvattingen.ts).
import { useRef, useState } from 'react'
import { juistFoutReeks, type Stelling } from '../../logica/misvattingen'
import Md from '../Md'
import { LeesLink, Uitslag } from './Bouw'
import { logOefening } from './log'

export default function JuistFout({ stellingen, aantal = 10 }: { stellingen: Stelling[]; aantal?: number }) {
  const [reeks, setReeks] = useState(() => juistFoutReeks(stellingen, Math.random, aantal))
  const [i, setI] = useState(0)
  const [gekozen, setGekozen] = useState<boolean | null>(null)
  const [stand, setStand] = useState({ juist: 0, fout: 0 })
  const start = useRef(Date.now())
  const s = reeks[i]
  if (!s)
    return (
      <div className="space-y-2">
        <p className="font-semibold">Klaar: {stand.juist} van de {stand.juist + stand.fout} juist.</p>
        <button className="btn btn-primary" onClick={() => { setReeks(juistFoutReeks(stellingen, Math.random, aantal)); setI(0); setStand({ juist: 0, fout: 0 }); start.current = Date.now() }}>Nieuwe reeks</button>
      </div>
    )
  const kies = (k: boolean) => {
    if (gekozen !== null) return
    setGekozen(k)
    const goed = k === s.juist
    setStand((x) => (goed ? { ...x, juist: x.juist + 1 } : { ...x, fout: x.fout + 1 }))
    void logOefening(`tbs:st:${s.pool}`, { juist: goed, ms: Date.now() - start.current, gegeven: `jf:${k ? 'klopt' : 'klopt-niet'}@${s.juist ? 'klopt' : 'klopt-niet'}`, hoofdstuk: s.hoofdstuk })
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="chip">Klopt dit?</span>
        <span className="chip">H{s.hoofdstuk}</span>
        <span className="chip">{i + 1} / {reeks.length}</span>
        <span className="chip">{stand.juist} juist · {stand.fout} fout</span>
        {s.onzeker && <span className="chip !bg-amber-200 !text-amber-950 dark:!bg-amber-700 dark:!text-amber-50" title="Steunt op een niet-bevestigde reconstructie van een oud examen (Z3).">antwoord onzeker</span>}
        {s.teControleren && !s.onzeker && <span className="chip !bg-amber-200 !text-amber-950 dark:!bg-amber-700 dark:!text-amber-50">Te controleren</span>}
      </div>
      <div className="rounded-lg border border-slate-300 p-3 dark:border-slate-600"><Md tekst={s.tekst} /></div>
      <div className="flex gap-2">
        {([true, false] as const).map((k) => {
          const kleur = gekozen === null ? '' : k === s.juist ? '!border-emerald-500 !bg-emerald-50 dark:!bg-emerald-950/40' : k === gekozen ? '!border-red-500 !bg-red-50 dark:!bg-red-950/40' : 'opacity-60'
          return <button key={String(k)} className={`btn flex-1 ${kleur}`} disabled={gekozen !== null} onClick={() => kies(k)}>{k ? 'Klopt' : 'Klopt niet'}</button>
        })}
      </div>
      {gekozen !== null && (
        <div className="space-y-2">
          <Uitslag goed={gekozen === s.juist}>De stelling {s.juist ? 'klopt' : 'klopt niet'}.</Uitslag>
          {!s.juist && s.waarom && <Md tekst={`Waarom: ${s.waarom}`} className="text-sm" />}
          {s.onzeker && <p className="text-xs text-amber-700 dark:text-amber-300">Het antwoord steunt op een niet-bevestigde reconstructie van een oud examen (Z3).</p>}
          <p className="text-xs text-slate-500 dark:text-slate-400">Bron: H{s.hoofdstuk}, “{s.kop}” · <LeesLink sectie={s.sectie}>Lees dit na</LeesLink></p>
          <button className="btn btn-primary" autoFocus onClick={() => { setI((x) => x + 1); setGekozen(null); start.current = Date.now() }}>Volgende</button>
        </div>
      )}
    </div>
  )
}
