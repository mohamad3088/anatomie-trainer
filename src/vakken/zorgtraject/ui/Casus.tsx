// Casusvragen in alle vormen (FORMAAT §5). Gestuurd: het antwoord zit in de ouder; `toon` = feedback tonen (na controle of na het examen).
import Md from '../../epidemiologie/ui/Md'
import type { Bouwsteen } from '../bank'
import { BELEID_LABEL, leesGetal, scoreCasus, voorgevinkt, type Beleid, type CasusAntwoord } from '../score'
import type { Casus, CasusVraag } from '../schema'
import { Volgorde } from './Volgorde'
import { Opties, Rooster, Uitleg } from './Vragen'

const BELEIDEN = Object.keys(BELEID_LABEL) as Beleid[]
const pct = (f: number) => `${Math.round(f * 100)} %`
const m2 = (l: string[], i: number, w: string, n: number) => Array.from({ length: n }, (_, j) => (j === i ? w : l[j] ?? ''))

/** Patiënt, voorgeschiedenis, medicatie en labo bij de start van een casus. */
export function CasusStart({ c }: { c: Casus }) {
  const labo = Object.entries(c.labo)
  return (
    <div className="space-y-3 text-sm">
      <Md tekst={c.patient} />
      {c.voorgeschiedenis.length > 0 && <div><p className="font-semibold">Voorgeschiedenis</p><ul className="list-disc pl-5">{c.voorgeschiedenis.map((v, i) => <li key={i}>{v}</li>)}</ul></div>}
      {c.medicatie.length > 0 && <div><p className="font-semibold">Thuismedicatie</p><ul className="list-disc pl-5">{c.medicatie.map((v, i) => <li key={i}>{v}</li>)}</ul></div>}
      {labo.length > 0 && <Labo waarden={labo} />}
    </div>
  )
}

/** Korte sleutels (bloedgas) leesbaar maken: subscript, lading en eenheid. */
const LABO_NAAM: Record<string, string> = {
  PaCO2: 'PaCO₂ (mmHg)', pCO2: 'pCO₂ (mmHg)', PaO2: 'PaO₂ (mmHg)', pO2: 'pO₂ (mmHg)', HCO3: 'HCO₃⁻ (mmol/l)', Na: 'Na⁺ (mmol/l)', K: 'K⁺ (mmol/l)',
  Cl: 'Cl⁻ (mmol/l)', lactaat: 'lactaat (mmol/l)', Hb: 'Hb (g/dl)', SpO2: 'SpO₂ (%)', FiO2: 'FiO₂',
}
export const laboNaam = (k: string) => LABO_NAAM[k] ?? k

/** Labo dat bij een stap van de casus hoort (`stappen[].labo`). */
export function StapLabo({ labo }: { labo?: unknown }) {
  const w = labo && typeof labo === 'object' ? Object.entries(labo as Record<string, number | string>) : []
  if (!w.length) return null
  return <div className="space-y-1 text-sm"><p className="font-semibold">Labo</p><Labo waarden={w} /></div>
}

export function Labo({ waarden }: { waarden: [string, number | string][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="border-collapse text-sm">
        <tbody>{waarden.map(([k, v]) => <tr key={k} className="border-t border-slate-200 dark:border-slate-700"><td className="py-1 pr-4">{laboNaam(k)}</td><td className="py-1 font-semibold tabular-nums">{typeof v === 'number' ? String(v).replace('.', ',') : v}</td></tr>)}</tbody>
      </table>
    </div>
  )
}

/** Eén casusvraag. Zonder `zet` alleen lezen. */
export function CasusVraagView({ v, a, zet, toon }: { v: CasusVraag; a: CasusAntwoord; zet?: (a: CasusAntwoord) => void; toon: boolean }) {
  const f = toon ? scoreCasus(v, a) : 0
  const invoer = (() => {
    switch (v.vorm) {
      case 'mkv':
      case 'classificeer': {
        const keuze = a.vorm === v.vorm ? a.keuze : null
        return <Opties opties={v.opties} juist={v.juist} waarom={v.waarom} keuze={keuze} toon={toon} aanvaardbaar={v.vorm === 'classificeer' ? v.aanvaardbaar : undefined} kies={(i) => zet?.({ vorm: v.vorm, keuze: i })} />
      }
      case 'medicatiebeleid': {
        const b = a.vorm === 'medicatiebeleid' ? a.beleid : []
        const dagen = (a.vorm === 'medicatiebeleid' && a.dagen) || []
        const redenen = (a.vorm === 'medicatiebeleid' && a.reden) || []
        return (
          <ul className="space-y-2">
            {v.middelen.map((m, i) => {
              const goed = b[i] === m.beleid
              return (
                <li key={i} className={`rounded-lg border p-2 text-sm ${toon ? (goed ? 'border-emerald-500' : 'border-rose-500') : 'border-slate-200 dark:border-slate-700'}`}>
                  <p className="font-semibold">{m.middel}</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {BELEIDEN.map((x) => (
                      <button key={x} type="button" aria-pressed={b[i] === x} aria-disabled={toon} onClick={() => !toon && zet?.({ vorm: 'medicatiebeleid', beleid: b.map((y, j) => (j === i ? x : y)), dagen, reden: redenen })}
                        className={`chip cursor-pointer !py-1 ${b[i] === x ? '!bg-teal-600 !text-white' : ''} ${toon && x === m.beleid ? 'ring-2 ring-emerald-500' : ''}`}>{BELEID_LABEL[x]}</button>
                    ))}
                  </div>
                  <div className="mt-2 grid gap-1.5 sm:grid-cols-[10rem_1fr]">
                    <input className="input !py-1 text-sm" value={dagen[i] ?? ''} disabled={toon || !zet} placeholder="Hoeveel dagen vooraf?" aria-label={`Dagen bij ${m.middel}`} onChange={(e) => zet?.({ vorm: 'medicatiebeleid', beleid: b, dagen: m2(dagen, i, e.target.value, v.middelen.length), reden: redenen })} />
                    <input className="input !py-1 text-sm" value={redenen[i] ?? ''} disabled={toon || !zet} placeholder="Waarom? (één zin)" aria-label={`Reden bij ${m.middel}`} onChange={(e) => zet?.({ vorm: 'medicatiebeleid', beleid: b, dagen, reden: m2(redenen, i, e.target.value, v.middelen.length) })} />
                  </div>
                  {toon && <p className="mt-1 text-xs text-slate-600 dark:text-slate-300"><b>{BELEID_LABEL[m.beleid as Beleid]}</b>{m.dagen ? ` (${m.dagen})` : ''}: {m.reden}{(dagen[i] || redenen[i]) && <> <i>Vergelijk met jouw antwoord{dagen[i] ? `: ${dagen[i]}` : ''}{redenen[i] ? ` · ${redenen[i]}` : ''}.</i></>}</p>}
                </li>
              )
            })}
          </ul>
        )
      }
      case 'rangschik': {
        const vol = a.vorm === 'rangschik' ? a.volgorde : v.items
        return <Volgorde items={vol} zet={(n) => zet?.({ vorm: 'rangschik', volgorde: n })} toon={toon} juist={v.items} />
      }
      case 'sorteer': {
        const bakken = a.vorm === 'sorteer' ? a.bakken : []
        return (
          <ul className="space-y-2">
            {v.items.map((it, i) => (
              <li key={i} className={`flex flex-wrap items-center gap-2 rounded-lg border p-2 text-sm ${toon ? (bakken[i] === it.bak ? 'border-emerald-500' : 'border-rose-500') : 'border-slate-200 dark:border-slate-700'}`}>
                <span className="min-w-0 flex-1">{it.tekst}</span>
                <span className="flex gap-1.5">
                  {v.bakken.map((bk) => <button key={bk} type="button" aria-pressed={bakken[i] === bk} aria-disabled={toon} onClick={() => !toon && zet?.({ vorm: 'sorteer', bakken: v.items.map((_, j) => (j === i ? bk : bakken[j] ?? null)) })} className={`chip cursor-pointer !py-1 ${bakken[i] === bk ? '!bg-teal-600 !text-white' : ''} ${toon && it.bak === bk ? 'ring-2 ring-emerald-500' : ''}`}>{bk}</button>)}
                </span>
              </li>
            ))}
          </ul>
        )
      }
      case 'bloedgas': {
        const keuzes = a.vorm === 'bloedgas' ? a.keuzes : []
        // stap voor stap: de volgende stap pas na een antwoord (latere stappen verklappen de eerdere)
        const eersteOpen = v.stappen.findIndex((_, j) => keuzes[j] === null || keuzes[j] === undefined)
        const zichtbaar = toon || eersteOpen < 0 ? v.stappen.length : eersteOpen + 1
        return (
          <div className="space-y-3">
            <Labo waarden={Object.entries(v.waarden)} />
            {v.stappen.slice(0, zichtbaar).map((s, i) => (
              <div key={i} className="space-y-1.5">
                <p className="text-sm font-medium">{i + 1}. {s.vraag}</p>
                <Opties opties={s.opties} juist={s.juist} keuze={keuzes[i] ?? null} toon={toon} kies={(k) => zet?.({ vorm: 'bloedgas', keuzes: v.stappen.map((_, j) => (j === i ? k : keuzes[j] ?? null)) })} />
                {toon && s.uitleg && <p className="text-xs text-slate-600 dark:text-slate-300">{s.uitleg}</p>}
              </div>
            ))}
          </div>
        )
      }
      case 'kortopen': {
        const ko = a.vorm === 'kortopen' ? a : { vorm: 'kortopen' as const, tekst: '', aan: [] }
        const bs = v.bouwstenen as Bouwsteen[]
        return (
          <div className="space-y-2">
            <textarea className="input min-h-24" value={ko.tekst} disabled={toon || !zet} onChange={(e) => zet?.({ ...ko, tekst: e.target.value })} placeholder="Jouw antwoord…" aria-label="Jouw antwoord" />
            {toon && (
              <>
                <p className="text-xs text-slate-600 dark:text-slate-400">Vink aan wat in je antwoord staat (voorgevinkt via trefwoorden, controleer zelf).</p>
                <Rooster bouwstenen={bs} aan={ko.aan} zet={zet ? (n) => zet({ ...ko, aan: n }) : undefined} alleenLezen={!zet} />
                <details className="text-sm"><summary className="cursor-pointer font-medium">Modelantwoord</summary><div className="mt-1"><Md tekst={v.modelantwoord} /></div></details>
              </>
            )}
          </div>
        )
      }
      case 'getal': {
        const w = a.vorm === 'getal' ? a.waarde : ''
        return (
          <label className="flex items-center gap-2 text-sm">
            <input className="input !w-32" inputMode="decimal" value={w} disabled={toon || !zet} onChange={(e) => zet?.({ vorm: 'getal', waarde: e.target.value })} aria-label="Jouw antwoord" />
            {v.eenheid}
            {toon && leesGetal(w) === null && <span className="text-rose-600">geen getal</span>}
          </label>
        )
      }
    }
  })()
  return (
    <div className="space-y-3">
      <Md tekst={v.vraag} className="font-medium" />
      {v.vorm === 'classificeer' && <p className="text-xs text-slate-500">Schaal: {v.schaal}</p>}
      {invoer}
      {toon && (
        <Uitleg goed={v.vorm === 'kortopen' ? null : f >= 0.999} titel={v.vorm === 'kortopen' ? 'Vergelijk met het rooster' : f >= 0.999 ? 'Juist.' : f > 0 ? `Deels juist (${pct(f)}).` : 'Niet juist.'} bron={v.bron}>
          {v.vorm === 'getal' && <p><b>Antwoord:</b> {String(v.antwoord).replace('.', ',')} {v.eenheid}{v.marge ? ` (± ${String(v.marge).replace('.', ',')})` : ''}. {v.uitwerking}</p>}
          {v.vorm === 'rangschik' && <p><b>Volgorde:</b> {v.items.join(' → ')}</p>}
          {v.vorm === 'classificeer' && typeof v.waarom === 'string' && <Md tekst={v.waarom} />}
          {v.uitleg && <Md tekst={v.uitleg} />}
        </Uitleg>
      )}
    </div>
  )
}

/** Is de vraag volledig genoeg ingevuld om te controleren? */
export function ingevuld(v: CasusVraag, a: CasusAntwoord): boolean {
  switch (a.vorm) {
    case 'mkv':
    case 'classificeer':
      return a.keuze !== null
    case 'medicatiebeleid':
      return a.beleid.every((x) => x !== null)
    case 'sorteer':
      return a.bakken.length === (v.vorm === 'sorteer' ? v.items.length : 0) && a.bakken.every((x) => x !== null)
    case 'bloedgas':
      return a.keuzes.every((x) => x !== null)
    case 'getal':
      return leesGetal(a.waarde) !== null
    default:
      return true
  }
}

/** Bij het controleren van een korte open vraag: voorvinken uit de getypte tekst. */
export const metVoorvink = (v: CasusVraag, a: CasusAntwoord): CasusAntwoord => (v.vorm === 'kortopen' && a.vorm === 'kortopen' ? { ...a, aan: voorgevinkt(a.tekst, v.bouwstenen as Bouwsteen[]) } : a)
