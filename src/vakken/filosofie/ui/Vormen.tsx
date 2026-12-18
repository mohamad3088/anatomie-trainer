// Weergave van de oefenvormen van fase 3b: meerkeuze (trainers, argumenten, experimenten, toepassing), koppelen
// (tegenargument → premisse, slepen met muis of vinger, of tikken) en een sleeplijst (redenering in volgorde).
// Elke kaart meldt haar antwoord meteen (`onAntwoord`) en gaat verder met `onVolgende`, zoals ui/Kaarten.tsx.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import Icoon from '../../../components/Icoon'
import { Volgorde } from '../../zorgtraject/ui/Volgorde'
import { markeerGezien } from '../opslag'
import type { KeuzeOpgave, KoppelOpgave, VolgordeOpgave, VormOpgave } from '../vormen'
import { BronLink, lab, type FiUitslag } from './Kaarten'

type Basis = { onAntwoord: (u: FiUitslag) => void | Promise<void>; onVolgende: () => void }

function Kop({ o, children }: { o: VormOpgave; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span className="chip">{o.label}</span>
      {o.soort === 'keuze' && o.eigen && <span className="chip">eigen vraag</span>}
      {o.teControleren && <span className="chip !bg-amber-200 !text-amber-900 dark:!bg-amber-800 dark:!text-amber-100">Te controleren</span>}
      {children}
    </div>
  )
}
function Melding({ goed, children }: { goed: boolean; children: ReactNode }) {
  return <p className={`font-semibold ${goed ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>{children}</p>
}
const Volgende = ({ onClick }: { onClick: () => void }) => (
  <button className="btn btn-primary" onClick={onClick} autoFocus>Volgende<Icoon naam="ArrowRight" size={16} /></button>
)
/** Tekst met regeleinden (premissen onder elkaar). */
const Regels = ({ tekst, className = '' }: { tekst: string; className?: string }) => (
  <div className={className}>{tekst.split('\n').map((r, i) => <p key={i}>{r}</p>)}</div>
)
function useGezien(o: VormOpgave) {
  useEffect(() => markeerGezien(o.kaartId, o.variant), [o.kaartId, o.variant])
}
const Nabespreking = ({ o, onVolgende }: { o: VormOpgave; onVolgende: () => void }) => (
  <>
    {o.uitleg && <p className="text-sm text-slate-600 dark:text-slate-300">{o.uitleg}</p>}
    <BronLink bron={o.bron} />
    <Volgende onClick={onVolgende} />
  </>
)

// ---------------------------------------------------------------- meerkeuze
export function KeuzeKaart({ opgave: o, onAntwoord, onVolgende }: Basis & { opgave: KeuzeOpgave }) {
  const start = useRef(Date.now())
  const [gekozen, setGekozen] = useState<string | null>(null)
  useGezien(o)
  const juist = o.opties.find((x) => x.juist)!
  const kies = (id: string) => {
    if (gekozen) return
    setGekozen(id)
    const x = o.opties.find((y) => y.id === id)!
    void onAntwoord({ kaartId: o.kaartId, vorm: o.vorm, uitslag: x.juist ? 'juist' : 'fout', punten: x.juist ? 1 : 0, ms: Date.now() - start.current, gegeven: lab(x.sleutel ?? x.tekst, juist.sleutel ?? juist.tekst), tags: o.tags })
  }
  return (
    <div className="card space-y-4">
      <Kop o={o} />
      {o.situatie && <Regels tekst={o.situatie} className="space-y-1 rounded-lg bg-slate-50 p-3 leading-relaxed dark:bg-slate-800/60" />}
      <p className="text-lg font-medium">{o.vraag}</p>
      <ul className="space-y-2">
        {o.opties.map((x, i) => {
          const kleur = !gekozen ? 'hover:border-teal-500' : x.juist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' : x.id === gekozen ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40' : 'opacity-75'
          return (
            <li key={x.id}>
              <button type="button" disabled={!!gekozen} onClick={() => kies(x.id)} className={`w-full rounded-lg border border-slate-300 px-3 py-2 text-left dark:border-slate-600 ${kleur}`}>
                <span className="flex gap-2">
                  <span className="font-semibold">{'ABCD'[i]}.</span>
                  <span className="min-w-0 flex-1">{x.tekst}</span>
                </span>
                {gekozen && <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">{x.juist ? 'Juist: ' : 'Fout: '}{x.waarom}</span>}
              </button>
            </li>
          )
        })}
      </ul>
      {gekozen && (
        <div className="space-y-3">
          <Melding goed={gekozen === juist.id}>{gekozen === juist.id ? 'Juist!' : 'Fout.'}</Melding>
          <Nabespreking o={o} onVolgende={onVolgende} />
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- koppelen (slepen of tikken)
type Sleep = { id: string; x: number; y: number; dx: number; dy: number; bewogen: boolean }

/** Kaartjes (links) naar vakken (doelen) brengen: slepen aan het greepje (muis of vinger, pointer events) of tikken op een kaartje en dan op een vak. */
export function Koppelbord({ links, doelen, toewijzing, zet, toon, juist }: {
  links: { id: string; tekst: string }[]
  doelen: { id: string; label: string; tekst: string }[]
  toewijzing: Record<string, string>
  zet: (t: Record<string, string>) => void
  toon: boolean
  juist: Record<string, string>
}) {
  const [gekozen, setGekozen] = useState<string | null>(null)
  const [sleep, setSleep] = useState<Sleep | null>(null)
  const plaats = (id: string, doel: string | null) => {
    const n = { ...toewijzing }
    if (doel) n[id] = doel
    else delete n[id]
    zet(n)
    setGekozen(null)
  }
  const losLaten = (s: Sleep) => {
    setSleep(null)
    if (!s.bewogen) return setGekozen(gekozen === s.id ? null : s.id)
    const el = document.elementFromPoint(s.x, s.y)
    const doel = el?.closest<HTMLElement>('[data-doel]')?.dataset.doel
    if (doel) plaats(s.id, doel)
    else if (el?.closest('[data-stapel]')) plaats(s.id, null)
  }
  const tekstVan = (id: string) => links.find((l) => l.id === id)?.tekst ?? ''
  const nr = (id: string) => links.findIndex((l) => l.id === id) + 1

  // een renderfunctie, geen eigen component: anders wordt het kaartje bij elke beweging opnieuw aangemaakt en gaat de pointer capture verloren
  const kaartje = (id: string) => {
    const status = toon ? (toewijzing[id] === juist[id] ? 'goed' : 'fout') : null
    const rand = status === 'goed' ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' : status === 'fout' ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40' : gekozen === id ? 'border-teal-500 ring-2 ring-teal-500/40' : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
    return (
      <div key={id} className={`flex items-start gap-1.5 rounded-lg border px-2 py-1.5 text-sm ${rand} ${sleep?.id === id && sleep.bewogen ? 'opacity-40' : ''}`}>
        {!toon && (
          <span
            role="button"
            tabIndex={-1}
            aria-label="Slepen"
            className="flex h-8 w-6 shrink-0 cursor-grab touch-none items-center justify-center text-slate-400"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              const r = e.currentTarget.parentElement!.getBoundingClientRect()
              setSleep({ id, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, bewogen: false })
            }}
            onPointerMove={(e) => {
              if (!sleep || sleep.id !== id) return
              const bewogen = sleep.bewogen || Math.hypot(e.clientX - sleep.x, e.clientY - sleep.y) > 6
              setSleep({ ...sleep, x: e.clientX, y: e.clientY, bewogen })
            }}
            onPointerUp={(e) => sleep && losLaten({ ...sleep, x: e.clientX, y: e.clientY })}
            onPointerCancel={() => setSleep(null)}
            onClick={(e) => e.stopPropagation()}
          >
            <Icoon naam="GripVertical" size={16} />
          </span>
        )}
        <button type="button" disabled={toon} className="min-w-0 flex-1 text-left" onClick={(e) => { e.stopPropagation(); setGekozen(gekozen === id ? null : id) }}>
          <b className="mr-1 text-xs text-slate-500">T{nr(id)}</b>
          {tekstVan(id)}
        </button>
      </div>
    )
  }

  const vrij = links.filter((l) => !toewijzing[l.id])
  return (
    <div className="space-y-3">
      {!toon && (
        <div data-stapel className="min-h-12 space-y-2 rounded-lg border border-dashed border-slate-300 p-2 dark:border-slate-600" onClick={() => gekozen && toewijzing[gekozen] && plaats(gekozen, null)}>
          <p className="text-xs text-slate-500">{vrij.length ? 'Tegenargumenten: sleep aan het greepje naar een premisse, of tik een kaartje en dan een premisse.' : 'Alles is geplaatst. Tik hier om een gekozen kaartje terug te leggen.'}</p>
          {vrij.map((l) => kaartje(l.id))}
        </div>
      )}
      <ul className="space-y-2">
        {doelen.map((d) => {
          const hier = links.filter((l) => toewijzing[l.id] === d.id)
          const mist = toon ? links.filter((l) => juist[l.id] === d.id && toewijzing[l.id] !== d.id) : []
          return (
            <li
              key={d.id}
              data-doel={d.id}
              className={`space-y-2 rounded-lg border-2 p-2 ${gekozen && !toon ? 'cursor-pointer border-teal-400 dark:border-teal-600' : 'border-slate-200 dark:border-slate-700'}`}
              onClick={() => {
                if (gekozen && !toon) plaats(gekozen, d.id)
              }}
            >
              <p className="text-sm"><b>{d.label}.</b> {d.tekst}</p>
              {hier.map((l) => kaartje(l.id))}
              {mist.length > 0 && <p className="text-xs text-emerald-700 dark:text-emerald-300">Hoort hier: {mist.map((l) => `T${nr(l.id)}`).join(', ')}</p>}
            </li>
          )
        })}
      </ul>
      {sleep?.bewogen && (
        <div className="pointer-events-none fixed z-50 max-w-xs rounded-lg border border-teal-500 bg-white px-2 py-1.5 text-sm shadow-lg dark:bg-slate-900" style={{ left: sleep.x - sleep.dx, top: sleep.y - sleep.dy }}>
          {tekstVan(sleep.id).slice(0, 120)}
        </div>
      )}
    </div>
  )
}

export function KoppelKaart({ opgave: o, onAntwoord, onVolgende }: Basis & { opgave: KoppelOpgave }) {
  const start = useRef(Date.now())
  const [t, setT] = useState<Record<string, string>>({})
  const [klaar, setKlaar] = useState(false)
  useGezien(o)
  const goed = o.links.filter((l) => t[l.id] === o.juist[l.id]).length
  const alles = o.links.every((l) => t[l.id])
  const sleutel = (m: Record<string, string>) => o.links.map((l) => `${l.id}>${m[l.id] ?? '-'}`).join(',')
  const controleer = () => {
    setKlaar(true)
    void onAntwoord({ kaartId: o.kaartId, vorm: o.vorm, uitslag: goed === o.links.length ? 'juist' : 'fout', punten: goed / o.links.length, ms: Date.now() - start.current, gegeven: lab(sleutel(t), sleutel(o.juist)), tags: o.tags })
  }
  return (
    <div className="card space-y-4">
      <Kop o={o} />
      <p className="text-lg font-medium">{o.vraag}</p>
      <Koppelbord links={o.links} doelen={o.doelen} toewijzing={t} zet={setT} toon={klaar} juist={o.juist} />
      {!klaar ? (
        <button className="btn btn-primary" disabled={!alles} onClick={controleer}>Controleer</button>
      ) : (
        <div className="space-y-3">
          <Melding goed={goed === o.links.length}>{goed === o.links.length ? 'Alles juist gekoppeld!' : `${goed} van ${o.links.length} juist.`}</Melding>
          <Nabespreking o={o} onVolgende={onVolgende} />
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- volgorde
export function VolgordeKaart({ opgave: o, onAntwoord, onVolgende }: Basis & { opgave: VolgordeOpgave }) {
  const start = useRef(Date.now())
  const [lijst, setLijst] = useState(o.start)
  const [klaar, setKlaar] = useState(false)
  useGezien(o)
  const goed = lijst.filter((s, i) => s === o.stappen[i]).length
  const controleer = () => {
    setKlaar(true)
    const idx = (l: string[]) => l.map((s) => o.stappen.indexOf(s) + 1).join('-')
    void onAntwoord({ kaartId: o.kaartId, vorm: o.vorm, uitslag: goed === o.stappen.length ? 'juist' : 'fout', punten: goed / o.stappen.length, ms: Date.now() - start.current, gegeven: lab(idx(lijst), idx(o.stappen)), tags: o.tags })
  }
  return (
    <div className="card space-y-4">
      <Kop o={o} />
      <p className="text-lg font-medium">{o.vraag}</p>
      <Volgorde items={lijst} zet={setLijst} toon={klaar} juist={o.stappen} />
      {!klaar ? (
        <button className="btn btn-primary" onClick={controleer}>Controleer</button>
      ) : (
        <div className="space-y-3">
          <Melding goed={goed === o.stappen.length}>{goed === o.stappen.length ? 'Alles op zijn plaats!' : `${goed} van ${o.stappen.length} op de juiste plaats.`}</Melding>
          <Nabespreking o={o} onVolgende={onVolgende} />
        </div>
      )}
    </div>
  )
}

/** Eén opgave van fase 3b, in de juiste kaart. */
export function VormKaart({ opgave, ...basis }: Basis & { opgave: VormOpgave }) {
  if (opgave.soort === 'koppel') return <KoppelKaart opgave={opgave} {...basis} />
  if (opgave.soort === 'volgorde') return <VolgordeKaart opgave={opgave} {...basis} />
  return <KeuzeKaart opgave={opgave} {...basis} />
}
