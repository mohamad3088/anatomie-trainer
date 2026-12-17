// Stapsgewijze trainer: casus + waarden, dan per stap een keuze met meteen feedback (uitleg, valkuil, rode draad, bron).
import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { SessieKader, SessieKlaar } from '../../../components/Pagina'
import { mulberry32 } from '../../../lib/questions'
import Md from '../../epidemiologie/ui/Md'
import { GENERATOR_BY_ID } from '../gen'
import { sectieVoor } from '../inhoud'
import { logOpgave } from '../trainers'
import type { TrainerOpgave, TrainerStap } from '../types'

function Waarden({ o }: { o: TrainerOpgave }) {
  if (!o.waarden?.length) return null
  const metNormaal = o.waarden.some((w) => w.normaal)
  return (
    <div className="overflow-x-auto">
      <table className="w-full max-w-lg border-collapse text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
            <th className="py-1 pr-3 font-semibold">Parameter</th><th className="py-1 pr-3 font-semibold">Waarde</th>{metNormaal && <th className="py-1 font-semibold">Normaal</th>}
          </tr>
        </thead>
        <tbody>
          {o.waarden.map((w) => (
            <tr key={w.naam} className="border-t border-slate-200 dark:border-slate-700">
              <td className="py-1 pr-3">{w.naam}</td>
              <td className="py-1 pr-3 font-semibold tabular-nums">{w.waarde}{w.eenheid && <span className="font-normal text-slate-500"> {w.eenheid}</span>}</td>
              {metNormaal && <td className="py-1 text-slate-500 tabular-nums">{w.normaal ?? ''}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Stap({ s, nr, gekozen, kies }: { s: TrainerStap; nr: number; gekozen: number | null; kies: (i: number) => void }) {
  const klaar = gekozen !== null
  const juist = klaar && s.opties[gekozen].juist
  const sectie = sectieVoor(s.kop.h, s.kop.kop)
  return (
    <section className="space-y-3" aria-label={`Stap ${nr}`}>
      <div className="flex gap-2">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white dark:bg-white dark:text-slate-900">{nr}</span>
        <Md tekst={s.vraag} className="font-medium" />
      </div>
      {s.figuur && <img src={`${import.meta.env.BASE_URL}figs-zorg/${s.figuur}`} alt="Figuur bij de vraag" loading="lazy" className="mx-auto h-auto max-h-80 max-w-full rounded-lg bg-white" />}
      <div className="grid gap-2">
        {s.opties.map((k, i) => {
          const kleur = !klaar ? '' : k.juist ? '!border-emerald-500 !bg-emerald-50 dark:!bg-emerald-950/40' : i === gekozen ? '!border-rose-500 !bg-rose-50 dark:!bg-rose-950/40' : 'opacity-60 cursor-default'
          return (
            <button key={i} type="button" aria-disabled={klaar} onClick={() => !klaar && kies(i)} className={`btn !justify-start !text-left !whitespace-normal ${kleur}`}>
              <Md tekst={k.tekst} />
            </button>
          )
        })}
      </div>
      {klaar && (
        <div className={`space-y-2 rounded-lg border-l-4 px-3 py-2 text-sm ${juist ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30' : 'border-rose-500 bg-rose-50/60 dark:bg-rose-950/30'}`} role="status">
          <p className="font-semibold">{juist ? 'Juist.' : 'Niet juist.'}</p>
          {!juist && s.opties[gekozen].waarom && <Md tekst={s.opties[gekozen].waarom!} />}
          <Md tekst={s.uitleg} />
          {s.valkuil && <p><b>Valkuil:</b> {s.valkuil}</p>}
          {s.rodeDraad && <p><b>Rode draad:</b> {s.rodeDraad}</p>}
          <p className="text-xs text-slate-600 dark:text-slate-400">Bron: <Link className="underline" to={`/zorg/lezen/${sectie}`}>{s.bron}</Link></p>
        </div>
      )}
    </section>
  )
}

/** Eén opgave; meldt het aantal juiste stappen als alles beantwoord is. */
export function TrainerKaart({ opgave, onKlaar }: { opgave: TrainerOpgave; onKlaar: (juist: number) => void }) {
  const [keuzes, setKeuzes] = useState<number[]>([])
  const klaar = keuzes.length === opgave.stappen.length
  const [toon, setToon] = useState(1)
  return (
    <div className="space-y-5">
      <header className="space-y-2">
        <p className="kicker">{opgave.titel}</p>
        {opgave.casus && <Md tekst={opgave.casus} />}
        <Waarden o={opgave} />
      </header>
      {opgave.stappen.slice(0, toon).map((s, i) => (
        <Stap key={i} s={s} nr={i + 1} gekozen={keuzes[i] ?? null} kies={(k) => setKeuzes((oud) => (oud.length === i ? [...oud, k] : oud))} />
      ))}
      {keuzes.length === toon && toon < opgave.stappen.length && (
        <button className="btn btn-primary" onClick={() => setToon(toon + 1)}>Volgende stap <Icoon naam="ArrowRight" size={16} /></button>
      )}
      {klaar && (
        <button className="btn btn-primary" onClick={() => onKlaar(keuzes.filter((k, i) => opgave.stappen[i].opties[k].juist).length)}>Volgende opgave <Icoon naam="ArrowRight" size={16} /></button>
      )}
    </div>
  )
}

const nieuweSeed = () => Math.floor(Math.random() * 2 ** 31)

/** Een reeks opgaven (één per generator-id in de lijst), met logboek en eindscherm. */
export function TrainerReeks({ ids, bron, onOpnieuw }: { ids: string[]; bron: 'sessie' | 'oefenen'; onOpnieuw?: () => void }) {
  const opgaven = useMemo(() => ids.map((id) => GENERATOR_BY_ID.get(id)!.maak(mulberry32(nieuweSeed()))), [ids])
  const [pos, setPos] = useState(0)
  const [stand, setStand] = useState({ juist: 0, bijna: 0, fout: 0 })
  const start = useRef(Date.now())
  const begin = useRef(Date.now())
  if (pos >= opgaven.length)
    return (
      <div className="card space-y-4 text-center">
        <SessieKlaar res={{ totaal: opgaven.length, ...stand, ms: Date.now() - begin.current }} titel="Reeks klaar" eenheid="opgaven" />
        {onOpnieuw && <button className="btn btn-primary" onClick={onOpnieuw}>Nog een reeks</button>}
      </div>
    )
  const o = opgaven[pos]
  return (
    <SessieKader positie={pos + 1} totaal={opgaven.length} stand={stand}>
      <TrainerKaart
        key={pos}
        opgave={o}
        onKlaar={(juist) => {
          const f = juist / o.stappen.length
          void logOpgave(o, juist, Date.now() - start.current, bron)
          setStand((s) => (f === 1 ? { ...s, juist: s.juist + 1 } : f >= 0.5 ? { ...s, bijna: s.bijna + 1 } : { ...s, fout: s.fout + 1 }))
          start.current = Date.now()
          setPos(pos + 1)
          window.scrollTo(0, 0)
        }}
      />
    </SessieKader>
  )
}
