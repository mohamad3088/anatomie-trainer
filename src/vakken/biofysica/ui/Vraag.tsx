// Eén Biofysica-vraag, in alle vormen: meerkeuze met argumentatiestap (kies de redenering of bouw ze met blokken),
// juist/fout-reeks van 5 met de geldigheidsvoorwaarden van de wet, rangschikken (slepen, "=" voor gelijke waarden) en
// toon-antwoordkaart. `feedback = false` (proefexamen): geen uitleg tussendoor, alleen het antwoord vastleggen.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { shuffle } from '../../../lib/questions'
import { foutNaam } from '../bank'
import { getal } from '../getal'
import { gelijkWaarde, juisteVolgorde } from '../gen/rang'
import { scoreBouw, scoreJf, scoreMk, scoreMkMetBouw, scoreRang } from '../score'
import type { BVraag, JfVraag, KaartVraag, MkVraag, RangVraag, Redenering, Uitslag } from '../types'
import Figuur from './Figuur'
import Rijk from './Rijk'
import Sleep from './Sleep'

export type Antwoord = { uitslag: Uitslag; ms: number; redenering?: { punten: number; soort?: Redenering['soort'] | 'bouw' } }

const SOORT_LABEL: Record<Redenering['soort'], string> = { sluitend: 'Sluitend', onvolledig: 'Onvolledig', denkfout: 'Denkfout' }

export function Chips({ v }: { v: BVraag }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      <span className="chip">{v.hoofdstuk}</span>
      {v.oudExamen && <span className="chip border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200">Oud examen</span>}
      {v.naarOudExamen && <span className="chip" title={v.naarOudExamen}>Gebaseerd op oud examen</span>}
      {v.onvolledig && <span className="chip" title="De vraag is niet volledig overgeleverd; Z2 vulde aan">Onvolledig overgeleverd</span>}
      {v.teControleren && <span className="chip border-yellow-300 bg-yellow-50 text-yellow-900 dark:border-yellow-500/40 dark:bg-yellow-500/10 dark:text-yellow-200" title={v.twijfel}>Te controleren</span>}
      {v.tandContext && <span className="chip">Tandheelkunde: {v.tandContext}</span>}
    </div>
  )
}

function Nalezen({ v, extra }: { v: BVraag; extra?: ReactNode }) {
  return (
    <div className="space-y-1 text-xs text-slate-500">
      {extra}
      <p>Bron: {v.bron}</p>
      {v.sectie && <p><Link className="font-medium text-teal-700 underline dark:text-teal-400" to={`/biofys/lezen/${v.sectie}`}>Lees dit na</Link></p>}
    </div>
  )
}

function Kader({ goed, children }: { goed: boolean | null; children: ReactNode }) {
  const k = goed === null ? 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/40' : goed ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/5' : 'border-rose-200 bg-rose-50/60 dark:border-rose-500/30 dark:bg-rose-500/5'
  return <div className={`space-y-2 rounded-2xl border p-4 text-sm ${k}`}>{children}</div>
}

const FoutChip = ({ id }: { id?: string }) => (id ? <span className="mt-1 inline-block rounded-md bg-rose-100 px-1.5 py-0.5 text-xs font-medium text-rose-800 dark:bg-rose-500/15 dark:text-rose-200">Klassieke fout: {foutNaam(id)}</span> : null)

// ---------------------------------------------------------------- meerkeuze + argumentatie
function Keuzes<T extends { tekst: string; tex?: boolean }>({ lijst, keuze, zet, uitkomst, sleutel }: { lijst: T[]; keuze: number | null; zet: (i: number) => void; uitkomst?: (x: T, i: number) => { kleur: 'goed' | 'fout' | null; onder?: ReactNode }; sleutel: string }) {
  return (
    <div className="grid gap-2" role="radiogroup">
      {lijst.map((o, i) => {
        const aan = keuze === i
        const u = uitkomst?.(o, i)
        const kleur = u ? (u.kleur === 'goed' ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : u.kleur === 'fout' ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20' : aan ? 'border-teal-600 bg-teal-50/60 dark:border-teal-400 dark:bg-teal-500/10' : 'border-slate-200 dark:border-slate-700') : aan ? 'border-teal-600 bg-teal-50 ring-1 ring-teal-600 dark:border-teal-400 dark:bg-teal-500/10' : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900'
        return (
          <button key={`${sleutel}-${i}`} type="button" role="radio" aria-checked={aan} disabled={!!uitkomst} onClick={() => zet(i)} className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition ${kleur}`}>
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{String.fromCharCode(65 + i)}</span>
            <span className="min-w-0 flex-1 overflow-x-auto overflow-y-hidden py-0.5">
              <Rijk tekst={o.tekst} tex={o.tex} />
              {u?.onder}
            </span>
          </button>
        )
      })}
    </div>
  )
}

const SCHEIDING = '§'

function Bouw({ v, klaar, zet }: { v: MkVraag; klaar: boolean; zet: (gekozen: string[]) => void }) {
  const b = v.blokken!
  const [lijst, setLijst] = useState<string[]>(() => shuffle([b.wet, b.toepassing, b.conclusie, SCHEIDING, ...b.afleiders]))
  useEffect(() => zet(lijst.slice(0, lijst.indexOf(SCHEIDING))), [lijst, zet])
  const sep = lijst.indexOf(SCHEIDING)
  const doel = [b.wet, b.toepassing, b.conclusie]
  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-500">Sleep de blokjes van je redenering boven de lijn, in de volgorde wet → toepassing → conclusie. Wat er niet bij hoort, laat je onder de lijn.</p>
      <Sleep
        items={lijst}
        zet={setLijst}
        vast={klaar}
        kleur={(id, i) => (id === SCHEIDING ? 'stil' : !klaar ? undefined : i < sep ? (doel[i] === id ? 'goed' : 'fout') : doel.includes(id) ? 'fout' : undefined)}
        render={(id, i) =>
          id === SCHEIDING ? (
            <span className="block text-center text-xs font-semibold uppercase tracking-wide text-slate-500">hieronder: hoort er niet bij</span>
          ) : (
            <span>
              {i < sep && <span className="mr-2 text-xs font-semibold text-slate-500">{['Wet', 'Toepassing', 'Conclusie'][i] ?? 'Extra'}</span>}
              <Rijk tekst={id} />
            </span>
          )
        }
      />
      {klaar && (
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Juist: <b>wet</b> <Rijk tekst={b.wet} /> → <b>toepassing</b> <Rijk tekst={b.toepassing} /> → <b>conclusie</b> <Rijk tekst={b.conclusie} />
        </p>
      )}
    </div>
  )
}

export function MkKaart({ v, feedback, onKlaar }: { v: MkVraag; feedback: boolean; onKlaar: (a: Antwoord) => void }) {
  const [keuze, setKeuze] = useState<number | null>(null)
  const [stap, setStap] = useState<'antwoord' | 'redenering' | 'klaar'>('antwoord')
  const [red, setRed] = useState<number | null>(null)
  const [vorm, setVorm] = useState<'kies' | 'bouw'>('kies')
  const [bouw, setBouw] = useState<string[]>([])
  const start = useRef(Date.now())
  const redeneringen = useMemo(() => (v.redeneringen ? shuffle(v.redeneringen.map((r, i) => ({ ...r, i }))) : []), [v])
  const metRedenering = redeneringen.length > 0
  const optie = keuze === null ? null : v.opties[keuze]

  const uitslag = (): Antwoord => {
    if (vorm === 'bouw' && v.blokken) {
      const b = scoreBouw(v.blokken, bouw)
      return { uitslag: scoreMkMetBouw(v, optie?.id ?? null, b.punten), ms: Date.now() - start.current, redenering: { punten: b.punten, soort: 'bouw' } }
    }
    const r = red === null ? null : redeneringen[red].i
    const u = scoreMk(v, optie?.id ?? null, r)
    return { uitslag: u, ms: Date.now() - start.current, redenering: metRedenering ? { punten: r === null ? 0 : { sluitend: 1, onvolledig: 0.5, denkfout: 0 }[v.redeneringen![r].soort], soort: r === null ? undefined : v.redeneringen![r].soort } : undefined }
  }
  const verder = () => {
    if (stap === 'antwoord' && metRedenering) return setStap('redenering')
    if (!feedback) return onKlaar(uitslag())
    setStap('klaar')
  }
  const klaar = stap === 'klaar'
  const u = klaar ? uitslag() : null
  const kanVerder = stap === 'antwoord' ? keuze !== null : vorm === 'kies' ? red !== null : bouw.length > 0

  return (
    <div className="space-y-4">
      <Chips v={v} />
      {v.titel && <p className="text-sm font-medium text-slate-600 dark:text-slate-300"><Rijk tekst={v.titel} /></p>}
      {v.figuur && <div className="flex justify-center"><Figuur figuur={v.figuur} /></div>}
      <h2 className="text-lg font-bold leading-snug"><Rijk tekst={v.vraag} /></h2>
      {v.gegeven && (
        <ul className="grid gap-1 rounded-xl border border-slate-200 p-3 text-sm sm:grid-cols-2 dark:border-slate-700">
          {v.gegeven.map((g) => <li key={g.symbool}><Rijk tekst={g.symbool} /> = {g.waarde}{g.eenheid ? ` ${g.eenheid}` : ''} <span className="text-slate-500">(<Rijk tekst={g.betekenis} />)</span></li>)}
        </ul>
      )}
      {v.gevraagd && <p className="text-sm text-slate-600 dark:text-slate-400">Gevraagd: <Rijk tekst={v.gevraagd} /></p>}

      <Keuzes
        lijst={v.opties}
        keuze={keuze}
        zet={(i) => stap === 'antwoord' && setKeuze(i)}
        sleutel="o"
        uitkomst={klaar ? (o, i) => ({ kleur: o.juist ? 'goed' : i === keuze ? 'fout' : null, onder: (o.juist || i === keuze) && <><span className="mt-1 block text-xs text-slate-600 dark:text-slate-400"><Rijk tekst={o.waarom} /></span>{i === keuze && <FoutChip id={o.fout} />}</> }) : stap === 'redenering' ? () => ({ kleur: null }) : undefined}
      />

      {stap !== 'antwoord' && metRedenering && (
        <section className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">Stap 2: welke redenering schrijf je op?</h3>
            {v.blokken && !klaar && (
              <div className="flex gap-1 text-xs">
                <button type="button" className={`btn ${vorm === 'kies' ? 'btn-primary' : ''}`} onClick={() => setVorm('kies')}>Kies</button>
                <button type="button" className={`btn ${vorm === 'bouw' ? 'btn-primary' : ''}`} onClick={() => setVorm('bouw')}><Icoon naam="Puzzle" size={14} /> Bouw je redenering</button>
              </div>
            )}
          </div>
          {vorm === 'bouw' && v.blokken ? (
            <Bouw v={v} klaar={klaar} zet={setBouw} />
          ) : (
            <Keuzes
              lijst={redeneringen}
              keuze={red}
              zet={(i) => !klaar && setRed(i)}
              sleutel="r"
              uitkomst={klaar ? (r, i) => ({ kleur: r.soort === 'sluitend' ? 'goed' : i === red ? 'fout' : null, onder: <span className="mt-1 block text-xs text-slate-600 dark:text-slate-400"><b>{SOORT_LABEL[r.soort]}.</b> <Rijk tekst={r.waarom} />{i === red && <><br /><FoutChip id={r.fout} /></>}</span> }) : undefined}
            />
          )}
        </section>
      )}

      {!klaar && (
        <button className="btn btn-primary" disabled={!kanVerder} onClick={verder}>
          {stap === 'antwoord' && metRedenering ? 'Verder: redenering' : feedback ? 'Controleer' : 'Volgende'}
        </button>
      )}

      {klaar && u && (
        <Kader goed={u.uitslag.juist}>
          <p className={`font-semibold ${u.uitslag.juist ? 'text-emerald-600' : 'text-rose-600'}`}>
            {u.uitslag.juist ? 'Juist, met een sluitende redenering' : optie?.juist ? 'Juist antwoord, maar de redenering is niet sluitend' : 'Fout antwoord'}
            {' · '}
            {getal(u.uitslag.punten * 2, 2)}/2 punten
          </p>
          {v.valkuil && <p><b>Valkuil:</b> {v.valkuil}</p>}
          {v.modelantwoord && <p><b>Modelantwoord:</b> <Rijk tekst={v.modelantwoord} /></p>}
          {v.stappen && <ol className="list-decimal space-y-0.5 pl-5">{v.stappen.map((s, i) => <li key={i}><Rijk tekst={s} /></li>)}</ol>}
          <Nalezen v={v} />
          <button className="btn btn-primary" onClick={() => onKlaar(u)}>Volgende</button>
        </Kader>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- juist/fout-reeks
export function JfKaart({ v, feedback, onKlaar }: { v: JfVraag; feedback: boolean; onKlaar: (a: Antwoord) => void }) {
  const [antw, setAntw] = useState<(boolean | null)[]>(() => v.stellingen.map(() => null))
  const [klaar, setKlaar] = useState(false)
  const start = useRef(Date.now())
  const u = scoreJf(v, antw)
  const af = () => ({ uitslag: u, ms: Date.now() - start.current })
  return (
    <div className="space-y-4">
      <Chips v={v} />
      <h2 className="text-lg font-bold leading-snug"><Rijk tekst={v.vraag} /></h2>
      {v.wet.latex && !klaar && <p className="text-sm text-slate-500"><Rijk tekst={`$${v.wet.latex}$`} /></p>}
      <ol className="space-y-2">
        {v.stellingen.map((s, i) => {
          const goed = antw[i] === s.juist
          return (
            <li key={s.id} className={`rounded-xl border p-3 text-sm ${klaar ? (goed ? 'border-emerald-400' : 'border-rose-400') : 'border-slate-200 dark:border-slate-700'}`}>
              <div className="flex flex-wrap items-start gap-3">
                <span className="min-w-0 flex-1"><b>{i + 1}.</b> <Rijk tekst={s.tekst} /></span>
                <span className="flex shrink-0 gap-1">
                  {[true, false].map((w) => (
                    <button key={String(w)} type="button" disabled={klaar} onClick={() => setAntw((a) => a.map((x, j) => (j === i ? w : x)))} className={`btn px-3 py-1 text-xs ${antw[i] === w ? 'btn-primary' : ''}`}>{w ? 'Juist' : 'Fout'}</button>
                  ))}
                </span>
              </div>
              {klaar && (
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  <b>{s.juist ? 'Juist' : 'Fout'}.</b> <Rijk tekst={s.waarom} /> {!goed && <FoutChip id={s.fout} />}
                </p>
              )}
            </li>
          )
        })}
      </ol>
      {!klaar && <button className="btn btn-primary" disabled={antw.some((x) => x === null)} onClick={() => (feedback ? setKlaar(true) : onKlaar(af()))}>{feedback ? 'Controleer' : 'Volgende'}</button>}
      {klaar && (
        <Kader goed={u.juist}>
          <p className={`font-semibold ${u.juist ? 'text-emerald-600' : 'text-rose-600'}`}>{Math.round(u.punten * v.stellingen.length)} van {v.stellingen.length} juist</p>
          {(v.wet.voorwaarden.length > 0 || v.wet.latex) && (
            <div>
              <p className="font-semibold">Wanneer geldt {v.wet.naam.charAt(0).toLowerCase() + v.wet.naam.slice(1)}?</p>
              {v.wet.latex && <p className="my-1"><Rijk tekst={`$${v.wet.latex}$`} /></p>}
              <ul className="list-disc pl-5">{v.wet.voorwaarden.map((x, i) => <li key={i}><Rijk tekst={x} /></li>)}</ul>
              {v.wet.valkuilen.length > 0 && <><p className="mt-1 font-semibold">Valkuilen</p><ul className="list-disc pl-5">{v.wet.valkuilen.map((x, i) => <li key={i}><Rijk tekst={x} /></li>)}</ul></>}
            </div>
          )}
          {v.modelantwoord && <p><b>Modelantwoord:</b> {v.modelantwoord}</p>}
          <Nalezen v={v} />
          <button className="btn btn-primary" onClick={() => onKlaar(af())}>Volgende</button>
        </Kader>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- rangschikken
export function RangKaart({ v, feedback, onKlaar }: { v: RangVraag; feedback: boolean; onKlaar: (a: Antwoord) => void }) {
  const [volgorde, setVolgorde] = useState(() => shuffle(v.items.map((i) => i.id)))
  const [gelijk, setGelijk] = useState<Set<string>>(new Set())
  const [klaar, setKlaar] = useState(false)
  const start = useRef(Date.now())
  const item = new Map(v.items.map((i) => [i.id, i]))
  const juist = juisteVolgorde(v)
  const u = scoreRang(v, volgorde, gelijk)
  const af = () => ({ uitslag: u, ms: Date.now() - start.current })
  return (
    <div className="space-y-4">
      <Chips v={v} />
      <h2 className="text-lg font-bold leading-snug">{v.vraag}</h2>
      <p className="text-xs text-slate-500">Sleep (of gebruik de pijltjes) van {v.aflopend ? 'groot' : 'klein'} (boven) naar {v.aflopend ? 'klein' : 'groot'} (onder). Zijn twee buren gelijk, tik dan op "=" ertussen.</p>
      <Sleep
        items={volgorde}
        zet={setVolgorde}
        vast={klaar}
        kleur={klaar ? (id, i) => (u.juist || gelijkWaarde(item.get(id)!.waarde, item.get(juist.volgorde[i])!.waarde) ? 'goed' : 'fout') : undefined}
        tussen={(i) => (
          <div className="flex justify-center py-0.5">
            <button type="button" disabled={klaar} onClick={() => setGelijk((g) => { const n = new Set(g); const id = volgorde[i]; if (n.has(id)) n.delete(id); else n.add(id); return n })} className={`rounded-md border px-2 text-xs font-bold ${gelijk.has(volgorde[i]) ? 'border-teal-600 bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300' : 'border-slate-200 text-slate-400 dark:border-slate-700'}`} aria-pressed={gelijk.has(volgorde[i])} aria-label="gelijk aan het vorige">=</button>
          </div>
        )}
        render={(id) => {
          const it = item.get(id)!
          return (
            <span className="flex items-center gap-3">
              <b className="w-5 shrink-0">{it.id}</b>
              {it.figuur && <span className="w-28 shrink-0 sm:w-40"><Figuur figuur={it.figuur} klein /></span>}
              <span className="min-w-0"><Rijk tekst={it.label} />{klaar && <span className="block text-xs text-slate-500"><Rijk tekst={v.grootheid} />: {getal(it.waarde)}</span>}</span>
            </span>
          )
        }}
      />
      {!klaar && <button className="btn btn-primary" onClick={() => (feedback ? setKlaar(true) : onKlaar(af()))}>{feedback ? 'Controleer' : 'Volgende'}</button>}
      {klaar && (
        <Kader goed={u.juist}>
          <p className={`font-semibold ${u.juist ? 'text-emerald-600' : 'text-rose-600'}`}>{u.juist ? 'Juiste volgorde' : 'Niet helemaal'}</p>
          <p>Juist: <Rijk tekst={juist.volgorde.map((id, i) => `${i && juist.gelijkNa.has(id) ? ' = ' : i ? (v.aflopend ? ' > ' : ' < ') : ''}${item.get(id)!.label}`).join('')} /></p>
          <p>{v.uitleg}</p>
          <Nalezen v={v} />
          <button className="btn btn-primary" onClick={() => onKlaar(af())}>Volgende</button>
        </Kader>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- toon-antwoordkaart
export function KaartKaart({ v, feedback, onKlaar }: { v: KaartVraag; feedback: boolean; onKlaar: (a: Antwoord) => void }) {
  const [open, setOpen] = useState(false)
  const start = useRef(Date.now())
  const af = (goed: boolean) => onKlaar({ uitslag: { punten: goed ? 1 : 0, max: 1, juist: goed, fouten: [] }, ms: Date.now() - start.current })
  return (
    <div className="space-y-4">
      <Chips v={v} />
      <h2 className="text-lg font-bold leading-snug"><Rijk tekst={v.voor} /></h2>
      {!open && <button className="btn btn-primary" onClick={() => setOpen(true)}>Toon antwoord</button>}
      {open && (
        <Kader goed={null}>
          <p><Rijk tekst={v.achter} /></p>
          {v.stappen && <ol className="list-decimal space-y-0.5 pl-5">{v.stappen.map((s, i) => <li key={i}><Rijk tekst={s} /></li>)}</ol>}
          <Nalezen v={v} />
          <div className="flex flex-wrap gap-2 pt-1">
            <button className="btn" onClick={() => af(false)}>{feedback ? 'Wist ik niet' : 'Niet juist'}</button>
            <button className="btn btn-primary" onClick={() => af(true)}>{feedback ? 'Wist ik' : 'Juist'}</button>
          </div>
        </Kader>
      )}
    </div>
  )
}

export default function Vraag({ v, feedback = true, onKlaar }: { v: BVraag; feedback?: boolean; onKlaar: (a: Antwoord) => void }) {
  switch (v.vorm) {
    case 'mk':
      return <MkKaart key={v.id} v={v} feedback={feedback} onKlaar={onKlaar} />
    case 'jf':
      return <JfKaart key={v.id} v={v} feedback={feedback} onKlaar={onKlaar} />
    case 'rang':
      return <RangKaart key={v.id} v={v} feedback={feedback} onKlaar={onKlaar} />
    case 'kaart':
      return <KaartKaart key={v.id} v={v} feedback={feedback} onKlaar={onKlaar} />
  }
}
