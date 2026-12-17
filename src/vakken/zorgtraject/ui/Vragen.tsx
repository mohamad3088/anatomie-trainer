// Bouwstenen van de vraagweergave: opties, uitleg met bron, labels (oud examen, twijfel), roosters, en de kaarten voor
// MKV, stellingen, kernfeiten, korte open vragen en bouwstenen.
import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import Md from '../../epidemiologie/ui/Md'
import type { Bouwsteen, BouwsteenMetVraag, Item } from '../bank'
import { schud } from '../gen/basis'
import { sectieVoor } from '../inhoud'
import { roosterFractie, scoreStelling, voorgevinkt } from '../score'

/** Jaren chronologisch: eerst het jaartal, dan de maand (januari < juni < augustus), dan de rest ("(1)", "(2)"). */
const MAAND = ['jan', 'feb', 'maa', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec']
export function chronologisch(jaren: string[]): string[] {
  const sleutel = (j: string) => {
    const jaar = Number(/\d{4}/.exec(j)?.[0] ?? 0)
    const m = MAAND.findIndex((x) => j.toLowerCase().includes(x))
    return jaar * 100 + (m < 0 ? 0 : m + 1)
  }
  return [...jaren].sort((a, b) => sleutel(a) - sleutel(b) || a.localeCompare(b, 'nl'))
}
const metHoofdletter = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

export type Uitkomst = { rating: 1 | 2 | 3 | 4; punten: number; gegeven?: string }

/** Link naar de sectie van de bron (eerste "H<n> › kop" in de bron, anders hoofdstuk en kop van de vraag). */
export function BronLink({ bron, h, kop }: { bron: string; h?: number; kop?: string }) {
  const m = /H(\d+) › ([^;]+)/.exec(bron)
  const sectie = m ? sectieVoor(Number(m[1]), m[2].trim()) : h !== undefined ? sectieVoor(h, kop ?? '') : null
  return <p className="text-xs text-slate-600 dark:text-slate-400">Bron: {sectie ? <Link className="underline" to={`/zorg/lezen/${sectie}`}>{bron}</Link> : bron}</p>
}

/** Labels bij een vraag: oud examen (jaren), aantal keer gevraagd, twijfel, eigen. */
export function Labels({ jaren = [], herhaal, twijfel, eigen, variant, extra }: { jaren?: string[]; herhaal?: number; twijfel?: boolean; eigen?: boolean; variant?: boolean; extra?: ReactNode }) {
  if (!jaren.length && !herhaal && !twijfel && !eigen && !variant && !extra) return null
  return (
    <p className="flex flex-wrap gap-1.5 text-xs">
      {jaren.length > 0 && <span className="chip">Oud examen: {chronologisch(jaren).join(', ')}</span>}
      {(herhaal ?? 0) >= 2 && <span className="chip !bg-sky-100 dark:!bg-sky-900/50">{herhaal}× gevraagd</span>}
      {eigen && <span className="chip">Eigen vraag (niet in oude examens)</span>}
      {variant && <span className="chip !bg-violet-100 dark:!bg-violet-900/50">Variant</span>}
      {twijfel && <span className="chip !bg-amber-100 dark:!bg-amber-900/50" title="Antwoord of bron is onzeker: zie TE_CONTROLEREN.md">Te controleren</span>}
      {extra}
    </p>
  )
}

/** Keuzelijst; na `toon` gekleurd met de uitleg per optie. */
export function Opties({ opties, juist, waarom, keuze, kies, toon, aanvaardbaar = [] }: { opties: string[]; juist: number; waarom?: string[] | string; keuze: number | null; kies: (i: number) => void; toon: boolean; aanvaardbaar?: number[] }) {
  return (
    <div className="grid gap-2">
      {opties.map((o, i) => {
        const goed = i === juist || aanvaardbaar.includes(i)
        const kleur = !toon ? (keuze === i ? '!border-teal-600 ring-1 ring-teal-600' : '') : goed ? '!border-emerald-500 !bg-emerald-50 dark:!bg-emerald-950/40' : i === keuze ? '!border-rose-500 !bg-rose-50 dark:!bg-rose-950/40' : 'opacity-70'
        const w = Array.isArray(waarom) ? waarom[i] : undefined
        return (
          <button key={i} type="button" aria-pressed={keuze === i} aria-disabled={toon} onClick={() => !toon && kies(i)} className={`btn !h-auto !justify-start !whitespace-normal !text-left ${toon ? 'cursor-default' : ''} ${kleur}`}>
            <span className="min-w-0">
              <Md tekst={o} />
              {toon && w && (i === keuze || goed) && <span className="mt-1 block text-xs font-normal text-slate-600 dark:text-slate-300">{metHoofdletter(w.replace(/^Juist:\s*/, ''))}</span>}
              {toon && aanvaardbaar.includes(i) && i !== juist && <span className="mt-1 block text-xs font-normal">Aanvaardbaar mits goed geargumenteerd.</span>}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** Feedbackkader: juist/fout, uitleg, bron. */
export function Uitleg({ goed, titel, children, bron, h, kop }: { goed: boolean | null; titel?: string; children?: ReactNode; bron?: string; h?: number; kop?: string }) {
  const rand = goed === null ? 'border-slate-400 bg-slate-50 dark:bg-slate-900' : goed ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30' : 'border-rose-500 bg-rose-50/60 dark:bg-rose-950/30'
  return (
    <div className={`space-y-2 rounded-lg border-l-4 px-3 py-2 text-sm ${rand}`} role="status">
      <p className="font-semibold">{titel ?? (goed === null ? 'Vergelijk zelf' : goed ? 'Juist.' : 'Niet juist.')}</p>
      {children}
      {bron && <BronLink bron={bron} h={h} kop={kop} />}
    </div>
  )
}

/** Rooster van bouwstenen om af te vinken; voorgevinkt via de trefwoorden, de student bevestigt. */
export function Rooster({ bouwstenen, aan, zet, groepeer = false, alleenLezen = false, max }: { bouwstenen: Bouwsteen[]; aan: number[]; zet?: (a: number[]) => void; groepeer?: boolean; alleenLezen?: boolean; /** punten op het examen (anders de som van de gewichten) */ max?: number }) {
  const totaal = bouwstenen.reduce((s, b) => s + b.gewicht, 0)
  const score = roosterFractie(bouwstenen, aan) * totaal
  let vorigeKop: string | undefined
  return (
    <div className="space-y-2">
      <ul className="space-y-1.5">
        {bouwstenen.map((b, i) => {
          const kopRegel = groepeer && b.kop && b.kop !== vorigeKop
          vorigeKop = b.kop
          return (
            <li key={i}>
              {kopRegel && <p className="pt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{b.kop}</p>}
              <label className={`flex items-start gap-2 rounded-lg border px-2 py-1.5 text-sm ${aan.includes(i) ? 'border-emerald-400 bg-emerald-50/60 dark:border-emerald-700 dark:bg-emerald-950/30' : 'border-slate-200 dark:border-slate-700'}`}>
                <input type="checkbox" className="mt-1" disabled={alleenLezen} checked={aan.includes(i)} onChange={() => zet?.(aan.includes(i) ? aan.filter((x) => x !== i) : [...aan, i])} />
                <span className="min-w-0 flex-1"><Md tekst={b.tekst} /></span>
                <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-500">{String(b.gewicht).replace('.', ',')}</span>
              </label>
            </li>
          )
        })}
      </ul>
      <p className="text-sm font-semibold tabular-nums">Score: {String(Math.round((max ? (score / totaal) * max : score) * 10) / 10).replace('.', ',')} / {String(max ?? totaal).replace('.', ',')}</p>
    </div>
  )
}

const RATING_KNOPPEN: [1 | 2 | 3, string][] = [[1, 'Wist ik niet'], [2, 'Half'], [3, 'Wist ik']]
function ZelfOordeel({ kies }: { kies: (r: 1 | 2 | 3) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {RATING_KNOPPEN.map(([r, t]) => <button key={r} className={`btn ${r === 3 ? 'btn-primary' : ''}`} onClick={() => kies(r)}>{t}</button>)}
    </div>
  )
}

const Volgende = ({ onClick }: { onClick: () => void }) => <button className="btn btn-primary" onClick={onClick}>Volgende <Icoon naam="ArrowRight" size={16} /></button>

/** Eén vraag uit de bank om te oefenen. `onAntwoord` meteen bij het antwoord (bewaren), `onVolgende` bij de knop. */
export function ItemKaart({ item, onAntwoord, onVolgende }: { item: Item; onAntwoord: (u: Uitkomst) => void; onVolgende: () => void }) {
  const kop = (
    <div className="space-y-1">
      <p className="kicker">{item.onderdeel} · H{item.hoofdstuk} · {item.kop}</p>
      <Labels jaren={item.jaren} herhaal={item.herhaal} twijfel={item.teControleren} />
    </div>
  )
  return (
    <div className="space-y-4">
      {kop}
      {item.vorm === 'mkv' && <MkvDeel item={item} onAntwoord={onAntwoord} onVolgende={onVolgende} />}
      {item.vorm === 'stelling' && <StellingDeel item={item} onAntwoord={onAntwoord} onVolgende={onVolgende} />}
      {item.vorm === 'kernfeit' && <KernfeitDeel vraag={item.vraag} antwoord={item.antwoord} bron={item.bron} h={item.hoofdstuk} kop={item.kop} onAntwoord={onAntwoord} onVolgende={onVolgende} />}
      {item.vorm === 'kortopen' && <KortOpenDeel vraag={item.vraag} model={item.modelantwoord} bouwstenen={item.bouwstenen} uitleg={item.uitleg} bron={item.bron} h={item.hoofdstuk} kop={item.kop} onAntwoord={onAntwoord} onVolgende={onVolgende} />}
    </div>
  )
}

function MkvDeel({ item, onAntwoord, onVolgende }: { item: Extract<Item, { vorm: 'mkv' }>; onAntwoord: (u: Uitkomst) => void; onVolgende: () => void }) {
  const [keuze, setKeuze] = useState<number | null>(null)
  const toon = keuze !== null
  return (
    <>
      <Md tekst={item.vraag} className="font-medium" />
      <Opties opties={item.opties} juist={item.juist} waarom={item.waarom} keuze={keuze} toon={toon} kies={(i) => { setKeuze(i); onAntwoord({ rating: i === item.juist ? 3 : 1, punten: i === item.juist ? 1 : 0, gegeven: item.opties[i] }) }} />
      {toon && (
        <>
          <Uitleg goed={keuze === item.juist} bron={item.bron} h={item.hoofdstuk} kop={item.kop}>{item.uitleg && <Md tekst={item.uitleg} />}</Uitleg>
          <Volgende onClick={onVolgende} />
        </>
      )}
    </>
  )
}

/** Stelling: juist of fout; bij "fout" de verbetering kiezen (uit afleiders) of zelf typen en vergelijken. */
export function StellingDeel({ item, onAntwoord, onVolgende }: { item: Extract<Item, { vorm: 'stelling' }>; onAntwoord: (u: Uitkomst) => void; onVolgende: () => void }) {
  const [jf, setJf] = useState<boolean | null>(null)
  const [wijze, setWijze] = useState<'kies' | 'typ' | null>(null)
  const [keuze, setKeuze] = useState<number | null>(null)
  const [getypt, setGetypt] = useState('')
  const [toonTyp, setToonTyp] = useState(false)
  const [klaar, setKlaar] = useState(false)
  const [verbOk, setVerbOk] = useState(false)
  const opties = useMemo(() => schud([item.verbetering ?? '', ...(item.afleiders ?? [])].filter(Boolean), Math.random), [item])
  const juisteVerb = opties.indexOf(item.verbetering ?? '')
  const afronden = (verbeteringOk: boolean, gegeven: string) => {
    setVerbOk(verbeteringOk)
    const f = scoreStelling(item.juist, { jf, verbeteringOk })
    setKlaar(true)
    onAntwoord({ rating: f === 1 ? 3 : f > 0 ? 2 : 1, punten: f, gegeven })
  }
  const kiesJf = (w: boolean) => {
    setJf(w)
    // verbetering pas vragen als de student terecht "fout" zegt
    if (!(w === false && item.juist === false)) {
      const f = scoreStelling(item.juist, { jf: w, verbeteringOk: false })
      setKlaar(true)
      onAntwoord({ rating: f === 1 ? 3 : 1, punten: f, gegeven: w ? 'juist' : 'fout' })
    }
  }
  return (
    <>
      <p className="text-sm text-slate-500">Juist of fout? Is ze fout, verbeter ze dan in één zin.</p>
      <Md tekst={item.tekst} className="font-medium" />
      <div className="flex gap-2">
        {[true, false].map((w) => (
          <button key={String(w)} type="button" aria-disabled={jf !== null} onClick={() => jf === null && kiesJf(w)} className={`btn flex-1 ${jf === w ? (w === item.juist ? '!border-emerald-500 !bg-emerald-50 dark:!bg-emerald-950/40' : '!border-rose-500 !bg-rose-50 dark:!bg-rose-950/40') : ''}`}>{w ? 'Juist' : 'Fout'}</button>
        ))}
      </div>
      {jf === false && !item.juist && !klaar && (
        <div className="space-y-3">
          {!wijze && (
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-primary" onClick={() => setWijze('kies')}>Kies de verbetering</button>
              <button className="btn" onClick={() => setWijze('typ')}>Typ ze zelf</button>
            </div>
          )}
          {wijze === 'kies' && <Opties opties={opties} juist={juisteVerb} keuze={keuze} toon={false} kies={(i) => { setKeuze(i); afronden(i === juisteVerb, opties[i]) }} />}
          {wijze === 'typ' && (
            <div className="space-y-2">
              <textarea className="input min-h-20" value={getypt} onChange={(e) => setGetypt(e.target.value)} placeholder="Jouw verbetering in één zin…" aria-label="Jouw verbetering" disabled={toonTyp} />
              {!toonTyp ? (
                <button className="btn btn-primary" onClick={() => setToonTyp(true)}>Vergelijk</button>
              ) : (
                <Uitleg goed={null} titel="Vergelijk met de verbetering">
                  <p><b>Jouw verbetering:</b> {getypt.trim() || <i>leeg</i>}</p>
                  <p><b>Verbetering:</b> {item.verbetering}</p>
                  <div className="flex flex-wrap gap-2">
                    <button className="btn btn-primary" onClick={() => afronden(true, getypt)}>Mijn verbetering klopt</button>
                    <button className="btn" onClick={() => afronden(false, getypt)}>Klopt niet</button>
                  </div>
                </Uitleg>
              )}
            </div>
          )}
        </div>
      )}
      {wijze === 'kies' && klaar && <Opties opties={opties} juist={juisteVerb} keuze={keuze} toon kies={() => undefined} />}
      {klaar && (
        <>
          <Uitleg goed={jf === item.juist && (item.juist || verbOk)} titel={jf !== item.juist ? (item.juist ? 'Niet juist: de stelling klopt.' : 'Niet juist: de stelling is fout.') : item.juist ? 'Juist: de stelling klopt.' : verbOk ? 'Juist: de stelling is fout en je verbetering klopt.' : 'Half juist: de stelling is fout, maar je verbetering klopt niet.'} bron={item.bron} h={item.hoofdstuk} kop={item.kop}>
            {!item.juist && <p><b>Verbetering:</b> {item.verbetering}</p>}
            {item.uitleg && <Md tekst={item.uitleg} />}
          </Uitleg>
          <Volgende onClick={onVolgende} />
        </>
      )}
    </>
  )
}

export function KernfeitDeel({ vraag, antwoord, bron, h, kop, onAntwoord, onVolgende }: { vraag: string; antwoord: string; bron?: string; h?: number; kop?: string; onAntwoord: (u: Uitkomst) => void; onVolgende: () => void }) {
  const [toon, setToon] = useState(false)
  const [klaar, setKlaar] = useState(false)
  return (
    <>
      <Md tekst={vraag} className="font-medium" />
      {!toon ? (
        <button className="btn btn-primary" onClick={() => setToon(true)}>Toon antwoord</button>
      ) : (
        <>
          <Uitleg goed={null} titel="Antwoord" bron={bron} h={h} kop={kop}><Md tekst={antwoord} /></Uitleg>
          {!klaar ? <ZelfOordeel kies={(r) => { setKlaar(true); onAntwoord({ rating: r, punten: (r - 1) / 2 }) }} /> : <Volgende onClick={onVolgende} />}
        </>
      )}
    </>
  )
}

/** Korte open vraag: typen (of op papier), dan het rooster met voorgevinkte bouwstenen, zelf bevestigen. */
export function KortOpenDeel({ vraag, model, bouwstenen, uitleg, bron, h, kop, onAntwoord, onVolgende }: { vraag: string; model: string; bouwstenen: Bouwsteen[]; uitleg?: string; bron?: string; h?: number; kop?: string; onAntwoord: (u: Uitkomst) => void; onVolgende: () => void }) {
  const [tekst, setTekst] = useState('')
  const [aan, setAan] = useState<number[] | null>(null)
  const [klaar, setKlaar] = useState(false)
  return (
    <>
      <Md tekst={vraag} className="font-medium" />
      <textarea className="input min-h-28" value={tekst} onChange={(e) => setTekst(e.target.value)} disabled={aan !== null} placeholder="Typ je antwoord, of schrijf het op papier en klik meteen op 'Toon rooster'." aria-label="Jouw antwoord" />
      {aan === null ? (
        <button className="btn btn-primary" onClick={() => setAan(voorgevinkt(tekst, bouwstenen))}>Toon rooster</button>
      ) : (
        <>
          <p className="text-sm text-slate-600 dark:text-slate-400">Vink aan wat in je antwoord staat{tekst.trim() ? ' (voorgevinkt via trefwoorden: controleer zelf)' : ''}.</p>
          <Rooster bouwstenen={bouwstenen} aan={aan} zet={klaar ? undefined : setAan} alleenLezen={klaar} />
          <details className="text-sm"><summary className="cursor-pointer font-medium">Modelantwoord</summary><div className="mt-2"><Md tekst={model} /></div></details>
          {!klaar ? (
            <button className="btn btn-primary" onClick={() => { const f = roosterFractie(bouwstenen, aan); setKlaar(true); onAntwoord({ rating: f >= 0.8 ? 3 : f >= 0.5 ? 2 : 1, punten: f, gegeven: tekst.slice(0, 500) }) }}>Bevestig mijn score</button>
          ) : (
            <>
              {(uitleg || bron) && <Uitleg goed={null} titel="Uitleg" bron={bron} h={h} kop={kop}>{uitleg && <Md tekst={uitleg} />}</Uitleg>}
              <Volgende onClick={onVolgende} />
            </>
          )}
        </>
      )}
    </>
  )
}

/** Flashcard van een bouwsteen: welk punt hoort bij deze kop van de hoofdvraag? */
export function BouwsteenKaart({ b, onAntwoord, onVolgende }: { b: BouwsteenMetVraag; onAntwoord: (u: Uitkomst) => void; onVolgende: () => void }) {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <p className="kicker">Hoofdvraag · {b.hv.onderdeel} · H{b.hv.hoofdstuk}</p>
        <Labels jaren={b.hv.jaren} herhaal={b.hv.herhaal} twijfel={b.hv.teControleren} eigen={!!(b.hv as { eigen?: boolean }).eigen} />
      </div>
      <KernfeitDeel vraag={`${b.hv.vraag}\n\n**${b.kop ?? 'Bouwsteen'}**: wat hoort hier (${String(b.gewicht).replace('.', ',')} van 10 punten)?`} antwoord={b.tekst} bron={b.bron ?? b.hv.bron} h={b.hv.hoofdstuk} onAntwoord={onAntwoord} onVolgende={onVolgende} />
    </div>
  )
}
