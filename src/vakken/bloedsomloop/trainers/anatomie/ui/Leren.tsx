// Leermodus van de trainer 'anatomie': (1) routeverkenner: kies begin en eind, de weg licht station per station op
// in het vaatboomschema (schuif); (2) coronairen: dominantie kiezen, de redeneerketting en de werkzittingfiguur;
// (3) figuren verkennen: tik op een afgedekt vlak om het label te zien.
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../../../components/Icoon'
import { ARTERIE, MEEGAANDE_VENE, PAPILLAIR, SEC_COR, VENE, pdBron, type Dominantie } from '../data/coronair'
import { naam } from '../data/graaf'
import { FIGUREN, vraagbaar } from '../data/maskers'
import {
  ARTERIE_DOELEN, EMBOLUS_ART_START, EMBOLUS_VEN_DOEL, EMBOLUS_VEN_START, KATHETER_START, PORTAAL_START, VENEUS_DOEL, VENEUS_START,
  maakPad, paneel, routeSectie, routeUitleg, type RouteSoort,
} from '../routes'
import Figuur from './Figuur'
import Vaatboom from './Vaatboom'

const SOORTEN: { id: RouteSoort; titel: string; starts: string[]; doelen: string[] }[] = [
  { id: 'katheter', titel: 'Katheter (arterieel)', starts: KATHETER_START, doelen: ARTERIE_DOELEN },
  { id: 'embolus-art', titel: 'Embolus uit het linker hartoortje', starts: [EMBOLUS_ART_START], doelen: ARTERIE_DOELEN },
  { id: 'veneus', titel: 'Veneuze katheter (Swan-Ganz)', starts: VENEUS_START, doelen: VENEUS_DOEL },
  { id: 'embolus-ven', titel: 'Veneus embool (longembolie)', starts: EMBOLUS_VEN_START, doelen: EMBOLUS_VEN_DOEL },
  { id: 'portaal', titel: 'Portaal bloed naar het hart', starts: PORTAAL_START, doelen: ['h-ra'] },
]
const opNaam = (a: string, b: string) => naam(a).localeCompare(naam(b), 'nl')

const veld = 'w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900'

function RouteVerkenner() {
  const [soortId, setSoortId] = useState<RouteSoort>('katheter')
  const soort = SOORTEN.find((s) => s.id === soortId)!
  const [start, setStart] = useState(soort.starts[0])
  const [doel, setDoel] = useState('a-ophth-d')
  const doelen = useMemo(() => [...soort.doelen].filter((d) => d !== start).sort(opNaam), [soort, start])
  const geldigStart = soort.starts.includes(start) ? start : soort.starts[0]
  const geldigDoel = doelen.includes(doel) ? doel : doelen[0]
  const pad = useMemo(() => maakPad(soortId, geldigStart, geldigDoel), [soortId, geldigStart, geldigDoel])
  const [tot, setTot] = useState(1)
  const n = Math.min(Math.max(tot, 1), pad.length)
  const kiesSoort = (id: RouteSoort) => {
    const s = SOORTEN.find((x) => x.id === id)!
    setSoortId(id)
    setStart(s.starts[0])
    setDoel(id === 'katheter' || id === 'embolus-art' ? 'a-ophth-d' : s.doelen[s.doelen.length - 1])
    setTot(1)
  }
  return (
    <section className="card space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-semibold"><Icoon naam="Route" size={18} />Routes door de vaatboom</h2>
      <p className="text-sm text-slate-600 dark:text-slate-400">Kies een soort route, een begin- en een eindpunt. Schuif om de weg station per station te volgen.</p>
      <div className="flex flex-wrap gap-1.5">
        {SOORTEN.map((s) => (
          <button key={s.id} type="button" className={`chip cursor-pointer ${s.id === soortId ? '!border-teal-600 !bg-teal-600 !text-white' : ''}`} onClick={() => kiesSoort(s.id)}>{s.titel}</button>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="kicker">Begin</span>
          <select className={veld} value={geldigStart} onChange={(e) => { setStart(e.target.value); setTot(1) }}>
            {[...soort.starts].sort(opNaam).map((s) => <option key={s} value={s}>{naam(s)}</option>)}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="kicker">Eindpunt</span>
          <select className={veld} value={geldigDoel} onChange={(e) => { setDoel(e.target.value); setTot(1) }}>
            {doelen.map((d) => <option key={d} value={d}>{naam(d)}</option>)}
          </select>
        </label>
      </div>
      <div className="grid gap-3 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <Vaatboom paneel={paneel(soortId)} pad={pad} tot={n} start={geldigStart} doel={geldigDoel} lijst={false} />
        <div className="space-y-3">
          <label className="block space-y-1 text-sm">
            <span className="kicker">Station {n} van {pad.length}: {naam(pad[n - 1])}</span>
            <input type="range" min={1} max={pad.length} value={n} onChange={(e) => setTot(Number(e.target.value))} className="w-full accent-teal-600" aria-label="Station op de route" />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn" disabled={n <= 1} onClick={() => setTot(n - 1)}>Vorige</button>
            <button type="button" className="btn btn-primary" disabled={n >= pad.length} onClick={() => setTot(n + 1)}>Volgende<Icoon naam="ChevronRight" size={16} /></button>
            <button type="button" className="btn" onClick={() => setTot(pad.length)}>Hele weg</button>
          </div>
          <ol className="space-y-1 text-sm">
            {pad.map((id, i) => (
              <li key={id} className={`flex items-center gap-2 rounded-lg px-2 py-1 ${i < n ? (i === n - 1 ? 'bg-teal-600 text-white dark:bg-teal-500' : 'bg-slate-100 dark:bg-slate-800') : 'text-slate-400 dark:text-slate-500'}`}>
                <span className="w-5 shrink-0 text-right tabular-nums">{i + 1}</span>{naam(id)}
              </li>
            ))}
          </ol>
          {n === pad.length && (
            <p className="text-sm">
              {routeUitleg({ soort: soortId, start: geldigStart, doel: geldigDoel, pad })}{' '}
              <Link className="inline-flex items-center gap-1 underline" to={`/bloed/lezen/${routeSectie({ soort: soortId, start: geldigStart, doel: geldigDoel, pad })}`}><Icoon naam="BookOpen" size={14} />Lees na</Link>
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

function Coronairen() {
  const [dom, setDom] = useState<Dominantie>('rechts')
  const [open, setOpen] = useState<Set<string>>(new Set())
  const fig = dom === 'rechts' ? 'rechtsdominant' : 'linksdominant'
  const bron = pdBron(dom)
  const tik = (id: string) => setOpen((o) => new Set(o).add(id))
  return (
    <section className="card space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-semibold"><Icoon naam="HeartPulse" size={18} />Coronairen: van dominantie tot vene</h2>
      <div className="flex flex-wrap gap-1.5">
        {(['rechts', 'links'] as const).map((d) => (
          <button key={d} type="button" className={`chip cursor-pointer ${d === dom ? '!border-teal-600 !bg-teal-600 !text-white' : ''}`} onClick={() => { setDom(d); setOpen(new Set()) }}>{d === 'rechts' ? 'Rechtsdominant (meest frequent)' : 'Linksdominant'}</button>
        ))}
      </div>
      <ol className="space-y-1.5 text-sm">
        <li><span className="font-semibold">1. Dominantie</span>: de arterie die de {ARTERIE.pd} levert. Hier: de {ARTERIE[bron]}.</li>
        <li><span className="font-semibold">2. Papillairspier</span>: de {PAPILLAIR.posterior} ligt op de onderwand en hangt meestal alleen van de {ARTERIE[bron]} af; de {PAPILLAIR.anterior} krijgt bloed van LAD en circumflex.</li>
        <li><span className="font-semibold">3. Gevolg</span>: valt die papillairspier uit, dan sluit de mitralisklep niet goed in de systole (insufficiëntie).</li>
        <li><span className="font-semibold">4. Vene</span>: in de sulcus interventricularis posterior loopt altijd de {VENE[MEEGAANDE_VENE.pd!]}, wat de dominantie ook is.</li>
      </ol>
      <p className="text-sm text-slate-600 dark:text-slate-400">Tik op een afgedekt vlak om het label te zien.</p>
      <Figuur fig={fig} modus="kijk" open={open} kies={tik} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn" onClick={() => setOpen(new Set(FIGUREN[fig].vlakken.map((v) => v.id)))}><Icoon naam="Eye" size={16} />Alles tonen</button>
        <button type="button" className="btn" onClick={() => setOpen(new Set())}>Alles afdekken</button>
        <Link className="btn" to={`/bloed/lezen/${SEC_COR}`}><Icoon naam="BookOpen" size={16} />Lees na</Link>
      </div>
    </section>
  )
}

function Figuren() {
  const sleutels = Object.keys(FIGUREN).filter((k) => k === 'venen' || k === 'skelet')
  const [fig, setFig] = useState(sleutels[0])
  const [open, setOpen] = useState<Set<string>>(new Set())
  const f = FIGUREN[fig]
  return (
    <section className="card space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-semibold"><Icoon naam="Image" size={18} />Figuren verkennen</h2>
      <div className="flex flex-wrap gap-1.5">
        {sleutels.map((k) => (
          <button key={k} type="button" className={`chip cursor-pointer ${k === fig ? '!border-teal-600 !bg-teal-600 !text-white' : ''}`} onClick={() => { setFig(k); setOpen(new Set()) }}>{FIGUREN[k].titel}</button>
        ))}
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-400">Bedenk eerst wat er onder een vlak staat en tik dan om te controleren ({vraagbaar(f).length} vlakken).</p>
      <Figuur fig={fig} modus="kijk" open={open} kies={(id) => setOpen((o) => new Set(o).add(id))} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn" onClick={() => setOpen(new Set(f.vlakken.map((v) => v.id)))}><Icoon naam="Eye" size={16} />Alles tonen</button>
        <button type="button" className="btn" onClick={() => setOpen(new Set())}>Alles afdekken</button>
        <Link className="btn" to={`/bloed/lezen/${f.sectie}`}><Icoon naam="BookOpen" size={16} />Lees na</Link>
      </div>
    </section>
  )
}

export default function AnatomieLeren() {
  return (
    <div className="space-y-4">
      <RouteVerkenner />
      <Coronairen />
      <Figuren />
    </div>
  )
}
