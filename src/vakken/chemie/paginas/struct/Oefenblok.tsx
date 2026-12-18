// Oefenblok voor de structuurtrainers: trekt een opgave uit een lijst generatoren, tekent de figuur erboven en laat
// ze beantwoorden met de gewone chemiekaart (antwoord + verantwoording). Telt alleen binnen de pagina (geen FSRS-log:
// de kaarten van deze generatoren loggen via de gewone sessie zodra ze in kaarten.ts zitten).
import { useMemo, useState } from 'react'
import Icoon from '../../../../components/Icoon'
import { mulberry32 } from '../../../../lib/questions'
import type { StructGenerator } from '../../gen/struct'
import { kiesVorm } from '../../score'
import type { Moeilijkheid, Uitkomst } from '../../types'
import OpgaveKaart from '../../ui/OpgaveKaart'
import { TEKENAARS_STRUCT } from '../../ui/struct'

export default function Oefenblok({ generatoren, titel = 'Oefenen' }: { generatoren: StructGenerator[]; titel?: string }) {
  const [nr, setNr] = useState(0)
  const [seed] = useState(() => Math.floor(Math.random() * 1e9))
  const [m, setM] = useState<Moeilijkheid>(2)
  const [stand, setStand] = useState({ n: 0, a: 0, v: 0 })
  const { gen, opgave } = useMemo(() => {
    const rng = mulberry32(seed + nr * 7919)
    const gen = generatoren[Math.floor(rng() * generatoren.length)]
    return { gen, opgave: gen.maak(rng, m) }
  }, [generatoren, nr, seed, m])
  const vorm = useMemo(() => kiesVorm(opgave, gen.id, nr), [opgave, gen, nr])
  const fig = opgave.figuur ? TEKENAARS_STRUCT[opgave.figuur.soort] : undefined
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{titel}</h2>
        <div className="flex items-center gap-2 text-sm">
          <label className="text-slate-500 dark:text-slate-400" htmlFor="struct-m">Niveau</label>
          <select id="struct-m" className="rounded-lg border border-slate-300 bg-transparent px-2 py-1 dark:border-slate-600" value={m} onChange={(e) => setM(Number(e.target.value) as Moeilijkheid)}>
            <option value={1}>basis</option>
            <option value={2}>examen</option>
            <option value={3}>moeilijk</option>
          </select>
          {stand.n > 0 && <span className="chip tabular-nums">{stand.n} vragen · antwoord {Math.round((stand.a / stand.n) * 100)} % · verantwoording {Math.round((stand.v / stand.n) * 100)} %</span>}
        </div>
      </div>
      {fig && opgave.figuur && <div className="card">{fig(opgave.figuur.data)}</div>}
      <OpgaveKaart
        key={`${nr}-${m}`}
        opgave={opgave}
        vorm={vorm}
        onKlaar={(u: Uitkomst) => {
          setStand((s) => ({ n: s.n + 1, a: s.a + u.antwoord, v: s.v + u.verantwoording }))
          setNr((x) => x + 1)
        }}
      />
      <div className="flex justify-end">
        <button className="btn" onClick={() => setNr((x) => x + 1)}>
          <Icoon naam="Shuffle" size={16} />
          Andere vraag
        </button>
      </div>
    </section>
  )
}
