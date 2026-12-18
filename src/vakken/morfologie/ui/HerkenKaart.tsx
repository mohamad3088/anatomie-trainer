// "Welke tand?" in stappen: groep → boven/onder → welke tand van de groep → mesiale kant (klik op het beeld) →
// tandnummer → 3 argumenten uit 6. Elke stap krijgt meteen feedback; bij een fout zie je het juiste antwoord en een
// argument, en ga je verder. Aan het einde: bij welke stap het eerst misliep. Logt `lab:<gekozen type>@<juist>;stap:<n>`.
import { useEffect, useRef, useState } from 'react'
import Icoon from '../../../components/Icoon'
import { typeId, volledigeNaam } from '../fdi'
import { herkLabel, STAP_NAAM, type Herkenning } from '../gen/herkennen'
import type { Optie } from '../opgave'
import Beeld, { getoond } from './Beeld'
import { TeControleren } from './OpgaveKaart'

export type HerkUitkomst = { rating: 1 | 2 | 3; punten: number; gegeven: string; ms: number; eersteFout: number | null }

const KANT: Record<string, string> = { links: 'links', rechts: 'rechts', boven: 'boven', onder: 'onder' }
const AANZICHT: Record<string, string> = { V: 'vestibulair', L: 'linguaal/palatinaal', M: 'mesiaal', D: 'distaal', O: 'occlusaal/incisaal' }

function Keuzes({ opties, gekozen, kies }: { opties: Optie[]; gekozen: string | null; kies: (id: string) => void }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {opties.map((o) => {
        const aan = gekozen === o.id
        const kleur = gekozen ? (o.juist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : aan ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20' : 'border-slate-200 opacity-70 dark:border-slate-700') : 'border-slate-200 bg-white hover:border-teal-500 dark:border-slate-700 dark:bg-slate-900'
        return <button key={o.id} type="button" disabled={!!gekozen} onClick={() => kies(o.id)} className={`min-h-11 rounded-xl border px-3.5 py-2.5 text-left transition ${kleur}`}>{o.tekst}</button>
      })}
    </div>
  )
}

export default function HerkenKaart({ h, onKlaar }: { h: Herkenning; onKlaar: (u: HerkUitkomst) => void }) {
  const [stap, setStap] = useState(1)
  const [keuzes, setKeuzes] = useState<Record<number, string>>({})
  const [klik, setKlik] = useState<{ x: number; y: number; juist: boolean } | null>(null)
  const [args, setArgs] = useState<string[]>([])
  const [argsKlaar, setArgsKlaar] = useState(false)
  const start = useRef(Date.now())
  useEffect(() => { setStap(1); setKeuzes({}); setKlik(null); setArgs([]); setArgsKlaar(false); start.current = Date.now() }, [h])

  const t = h.tand
  const stappen: Record<number, Optie[]> = { 1: h.stap1, 2: h.stap2, 3: h.stap3, 5: h.stap5 }
  const fout = (n: number) => {
    if (n === 4) return klik ? !klik.juist : false
    if (n === 6) return argsKlaar && (args.length !== 3 || args.some((a) => !h.stap6.find((o) => o.id === a)?.juist))
    const k = keuzes[n]
    return !!k && !stappen[n].find((o) => o.id === k)?.juist
  }
  const volgende = (n: number) => (n === 3 && !h.stap4 ? 5 : n + 1)
  const beantwoord = (n: number) => (n === 4 ? !!klik : n === 6 ? argsKlaar : !!keuzes[n])

  const paneel = h.stap4 ? h.beeld.panelen[h.stap4.paneel] : null
  const klikBeeld = stap === 4 && h.stap4 && !klik && paneel
    ? (x: number, y: number) => {
        const p = getoond(paneel, h.gespiegeld)
        const kant = h.stap4!.kant
        const links = x < p.x + p.w / 2
        const boven = y < p.y + p.h / 2
        setKlik({ x, y, juist: kant === 'links' ? links : kant === 'rechts' ? !links : kant === 'boven' ? boven : !boven })
      }
    : undefined

  const afronden = () => {
    const eersteFout = [1, 2, 3, 4, 5, 6].find((n) => (n !== 4 || h.stap4) && fout(n)) ?? null
    const gekozenNr = Number(keuzes[5]?.slice(1))
    const gekozenType = Number.isFinite(gekozenNr) && gekozenNr > 0 ? typeId(gekozenNr) : 'onbekend'
    const rating: 1 | 2 | 3 = eersteFout === null ? 3 : eersteFout === 6 ? 2 : 1
    onKlaar({ rating, punten: rating === 3 ? 1 : rating === 2 ? 0.5 : 0, gegeven: herkLabel(gekozenType, t.id, eersteFout), ms: Date.now() - start.current, eersteFout })
  }
  const eersteFout = [1, 2, 3, 4, 5, 6].find((n) => fout(n)) ?? null
  const klaar = stap > 6

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip">Welke tand?</span>
        <span className="chip !bg-slate-100 !text-slate-600 dark:!bg-slate-800 dark:!text-slate-300">moeilijkheid {h.beeld.moeilijkheid}</span>
        {h.gespiegeld && <span className="chip !bg-slate-100 !text-slate-600 dark:!bg-slate-800 dark:!text-slate-300">gespiegeld</span>}
        {h.teControleren && <TeControleren twijfel={h.beeld.uitleg} />}
      </div>
      <Beeld bestand={h.beeld.bestand} maskers={h.beeld.maskers} gespiegeld={h.gespiegeld} alt="Tand om te herkennen"
        paneel={stap === 4 && paneel ? { ...paneel, kleur: klik ? (klik.juist ? 'juist' : 'fout') : 'accent' } : undefined}
        punt={klik && klik.x >= 0 ? klik : undefined} onKlik={klikBeeld} />

      <ol className="flex flex-wrap gap-1.5 text-xs" aria-label="Stappen">
        {[1, 2, 3, 4, 5, 6].filter((n) => n !== 4 || h.stap4).map((n) => (
          <li key={n} className={`rounded-full px-2.5 py-1 font-medium ${n === stap ? 'bg-teal-600 text-white' : beantwoord(n) ? (fout(n) ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200') : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>{n}. {STAP_NAAM[n]}</li>
        ))}
      </ol>

      {!klaar && (
        <div className="space-y-3">
          {stap === 1 && <><h2 className="text-lg font-bold">1. Tot welke groep behoort deze tand?</h2><Keuzes opties={h.stap1} gekozen={keuzes[1] ?? null} kies={(id) => setKeuzes({ ...keuzes, 1: id })} /></>}
          {stap === 2 && <><h2 className="text-lg font-bold">2. Bovenkaak of onderkaak?</h2><Keuzes opties={h.stap2} gekozen={keuzes[2] ?? null} kies={(id) => setKeuzes({ ...keuzes, 2: id })} /></>}
          {stap === 3 && <><h2 className="text-lg font-bold">3. Welke {t.groep} precies?</h2><Keuzes opties={h.stap3} gekozen={keuzes[3] ?? null} kies={(id) => setKeuzes({ ...keuzes, 3: id })} /></>}
          {stap === 4 && h.stap4 && (
            <>
              <h2 className="text-lg font-bold">4. Klik in het omkaderde {AANZICHT[h.stap4.aanzicht]} aanzicht op de mesiale kant.</h2>
              {!klik && <p className="flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">Of kies:
                {(h.stap4.kant === 'boven' || h.stap4.kant === 'onder' ? (['boven', 'onder'] as const) : (['links', 'rechts'] as const)).map((k) => <button key={k} className="btn !min-h-8 !py-1" onClick={() => setKlik({ x: -1, y: -1, juist: h.stap4!.kant === k })}>{k}</button>)}
              </p>}
              {klik && <p className={`text-sm font-medium ${klik.juist ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>{klik.juist ? 'Juist' : 'Fout'}: mesiaal ligt in dit aanzicht {KANT[h.stap4.kant]}{h.gespiegeld ? ' (het beeld is gespiegeld)' : ''}.</p>}
            </>
          )}
          {stap === 5 && <><h2 className="text-lg font-bold">5. Welk tandnummer?</h2><Keuzes opties={h.stap5} gekozen={keuzes[5] ?? null} kies={(id) => setKeuzes({ ...keuzes, 5: id })} /></>}
          {stap === 6 && (
            <>
              <h2 className="text-lg font-bold">6. Kies de 3 argumenten die voor deze tand pleiten.</h2>
              <div className="grid gap-2">
                {h.stap6.map((o) => {
                  const aan = args.includes(o.id)
                  const kleur = argsKlaar ? (o.juist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : aan ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20' : 'border-slate-200 dark:border-slate-700') : aan ? 'border-teal-600 bg-teal-50 ring-1 ring-teal-600 dark:bg-teal-500/10' : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
                  return (
                    <button key={o.id} type="button" aria-pressed={aan} disabled={argsKlaar} onClick={() => setArgs(aan ? args.filter((a) => a !== o.id) : args.length < 3 ? [...args, o.id] : args)} className={`min-h-11 rounded-xl border px-3.5 py-2.5 text-left text-sm ${kleur}`}>
                      {o.tekst}
                      {argsKlaar && !o.juist && aan && <span className="mt-1 block text-xs text-slate-600 dark:text-slate-400">{o.waarom}</span>}
                    </button>
                  )
                })}
              </div>
              {!argsKlaar && <button className="btn btn-primary" disabled={args.length !== 3} onClick={() => setArgsKlaar(true)}>Controleer ({args.length}/3)</button>}
            </>
          )}
          {beantwoord(stap) && (
            <div className="space-y-2">
              {fout(stap) && stap !== 4 && stap !== 6 && <p className="text-sm text-rose-700 dark:text-rose-300">Fout: het juiste antwoord is <b>{stappen[stap].find((o) => o.juist)?.tekst}</b>. {stappen[stap].find((o) => o.id === keuzes[stap])?.waarom}</p>}
              <button className="btn btn-primary" onClick={() => setStap(stap === 6 ? 7 : volgende(stap))}>{stap === 6 ? 'Afronden' : 'Volgende stap'}<Icoon naam="ArrowRight" size={16} /></button>
            </div>
          )}
        </div>
      )}

      {klaar && (
        <div className={`space-y-2 rounded-2xl border p-4 text-sm ${eersteFout === null ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/5' : 'border-rose-200 bg-rose-50/60 dark:border-rose-500/30 dark:bg-rose-500/5'}`}>
          <p className="font-semibold">{eersteFout === null ? 'Alle stappen juist.' : `Het liep eerst mis bij stap ${eersteFout} (${STAP_NAAM[eersteFout]}).`}</p>
          <p>Dit is <b>{h.fdi}</b>, de {volledigeNaam(h.fdi)}{h.gespiegeld ? ' (gespiegeld beeld)' : ''}.</p>
          <p><b>Argumenten:</b></p>
          <ul className="list-disc space-y-0.5 pl-5">{t.argumenten.map((a) => <li key={a}>{a}</li>)}</ul>
          {h.partner && <p className="text-slate-600 dark:text-slate-400">Verschil met de {h.partner.naam} ({h.partner.fdi}): {h.partner.argumenten[0]}.</p>}
          {h.beeld.uitleg && <p className="text-slate-600 dark:text-slate-400">Toelichting bij dit beeld: {h.beeld.uitleg}</p>}
          <p className="text-xs text-slate-500 dark:text-slate-400">Bron: {h.beeld.bron}</p>
          <button className="btn btn-primary" onClick={afronden}>Volgende<Icoon naam="ArrowRight" size={16} /></button>
        </div>
      )}
    </div>
  )
}
