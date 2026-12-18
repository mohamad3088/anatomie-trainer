// Eén chemievraag in twee stappen, zoals op het examen: (1) antwoord kiezen, (2) verantwoorden. De verantwoording
// wisselt af: kies de juiste redenering, zet de redeneerstappen in volgorde (slepen, ook touch) of typ ze en vink
// daarna zelf de rubriek af (in dev kan Claude tegen dezelfde rubriek voorvinken). Pas daarna volgt de feedback.
import { Sub } from './Sub'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { claudeBeschikbaar } from '../../../lib/claude'
import { shuffle } from '../../../lib/questions'
import { Volgorde } from '../../zorgtraject/ui/Volgorde'
import { beoordeelVerantwoording } from '../claude'
import { goedGegokt, misvattingenVan, scoreAntwoord, scoreKies, scoreRubriek, scoreVolgorde } from '../score'
import { Figuur } from './figuren/Figuur'
import { VAARDIGHEID_LABEL, VORM_LABEL, type Opgave, type Uitkomst, type VerantwoordingsVorm } from '../types'

const LETTERS = 'ABCDEFGH'

function Score({ label, waarde }: { label: string; waarde: number }) {
  const kleur = waarde >= 1 ? 'text-emerald-700 dark:text-emerald-300' : waarde >= 0.5 ? 'text-amber-700 dark:text-amber-300' : 'text-rose-700 dark:text-rose-300'
  return (
    <div className="rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700">
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p className={`text-lg font-bold tabular-nums ${kleur}`}>{Math.round(waarde * 100)} %</p>
    </div>
  )
}

export default function OpgaveKaart({ opgave, vorm, onKlaar }: { opgave: Opgave; vorm: VerantwoordingsVorm; onKlaar: (u: Uitkomst, ms: number) => void }) {
  const start = useRef(Date.now())
  const [stap, setStap] = useState<'antwoord' | 'verantwoord' | 'klaar'>('antwoord')
  const [gekozen, setGekozen] = useState<number[]>([])
  const [redenering, setRedenering] = useState<number | null>(null)
  const geschud = useMemo(() => {
    // nooit al in de juiste volgorde beginnen
    let s = shuffle([...opgave.stappen])
    for (let i = 0; i < 5 && s.every((x, j) => x === opgave.stappen[j]); i++) s = shuffle([...opgave.stappen])
    return s
  }, [opgave])
  const [volgorde, setVolgorde] = useState<string[]>(geschud)
  const [tekst, setTekst] = useState('')
  const [rubriekOpen, setRubriekOpen] = useState(false)
  const [vinkjes, setVinkjes] = useState<boolean[]>(() => opgave.rubriek.map(() => false))
  const [claude, setClaude] = useState<{ kan: boolean; bezig: boolean; feedback?: string; fout?: string }>({ kan: false, bezig: false })
  const [uitkomst, setUitkomst] = useState<Uitkomst | null>(null)

  useEffect(() => {
    if (vorm === 'typ' && import.meta.env.DEV) void claudeBeschikbaar().then((kan) => setClaude((c) => ({ ...c, kan })))
  }, [vorm])

  const antwoordScore = scoreAntwoord(opgave, gekozen)
  const kies = (i: number) => {
    if (stap !== 'antwoord') return
    setGekozen((g) => (opgave.meerdereJuist ? (g.includes(i) ? g.filter((x) => x !== i) : [...g, i]) : [i]))
  }

  const rond = () => {
    const v = vorm === 'kies' ? scoreKies(opgave, redenering) : vorm === 'volgorde' ? scoreVolgorde(opgave.stappen, volgorde) : scoreRubriek(opgave.rubriek, vinkjes)
    const mis = misvattingenVan(opgave, gekozen)
    setUitkomst({ antwoord: antwoordScore, verantwoording: v, vorm, ...(mis.length ? { mis } : {}) })
    setStap('klaar')
  }

  const vraagClaude = async () => {
    setClaude((c) => ({ ...c, bezig: true, fout: undefined }))
    try {
      const r = await beoordeelVerantwoording(opgave, tekst)
      setVinkjes(r.punten)
      setClaude((c) => ({ ...c, bezig: false, feedback: r.feedback }))
    } catch (e) {
      setClaude((c) => ({ ...c, bezig: false, fout: String((e as Error).message ?? e) }))
    }
  }

  const klaar = stap === 'klaar'
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5 text-xs">
        <span className="chip">{opgave.hoofdstuk.replace('CH', 'H')}</span>
        <span className="chip">{VAARDIGHEID_LABEL[opgave.vaardigheid]}</span>
        {opgave.klassieker && <span className="chip !bg-amber-100 !text-amber-900 dark:!bg-amber-900/40 dark:!text-amber-100">Klassieker</span>}
        {opgave.zitting && <span className="chip">Oud examen · {opgave.zitting}</span>}
        {opgave.aangevuld && <span className="chip !bg-sky-100 !text-sky-900 dark:!bg-sky-900/40 dark:!text-sky-100" title={opgave.aangevuld}>Aangevuld</span>}
        {opgave.teControleren && <span className="chip !bg-yellow-200 !text-yellow-900">Te controleren</span>}
      </div>

      <p className="whitespace-pre-line text-[1.05rem] font-medium leading-relaxed"><Sub t={opgave.stam} /></p>
      {opgave.aangevuld && <p className="text-xs text-slate-500 dark:text-slate-400">Onvolledig overgeleverd, aangevuld: {opgave.aangevuld}</p>}
      {opgave.figuur && <Figuur figuur={opgave.figuur} />}
      {opgave.figuurTekst && (
        <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:border-slate-600 dark:bg-slate-800/60 dark:text-slate-300"><b>Figuur:</b> {opgave.figuurTekst}</p>
      )}
      {opgave.meerdereJuist && <p className="text-sm font-semibold text-teal-700 dark:text-teal-300">Meerdere antwoorden kunnen juist zijn: duid ze allemaal aan.</p>}

      {/* stap 1: antwoord */}
      <ul className="space-y-2" role={opgave.meerdereJuist ? 'group' : 'radiogroup'} aria-label="Antwoordopties">
        {opgave.opties.map((o, i) => {
          const aan = gekozen.includes(i)
          const kleur = !klaar ? (aan ? 'border-teal-500 ring-2 ring-teal-500/20' : 'border-slate-200 dark:border-slate-700')
            : o.juist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30' : aan ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30' : 'border-slate-200 opacity-80 dark:border-slate-700'
          return (
            <li key={i}>
              <button type="button" role={opgave.meerdereJuist ? 'checkbox' : 'radio'} aria-checked={aan} disabled={stap !== 'antwoord'} onClick={() => kies(i)}
                className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition ${kleur} ${stap === 'antwoord' ? 'cursor-pointer hover:border-teal-400' : ''}`}>
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center ${opgave.meerdereJuist ? 'rounded-md' : 'rounded-full'} border text-xs font-bold ${aan ? 'border-teal-600 bg-teal-600 text-white' : 'border-slate-300 dark:border-slate-600'}`}>{LETTERS[i]}</span>
                <span className="min-w-0 flex-1">
                  <Sub t={o.tekst} />
                  {klaar && o.waarom && <span className={`mt-1 block text-sm ${o.juist ? 'text-emerald-800 dark:text-emerald-200' : 'text-slate-600 dark:text-slate-400'}`}>{o.juist ? 'Juist: ' : 'Fout: '}<Sub t={o.waarom} /></span>}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {stap === 'antwoord' && (
        <button className="btn btn-primary" disabled={!gekozen.length} onClick={() => setStap('verantwoord')}>Bevestig antwoord<Icoon naam="ArrowRight" size={16} /></button>
      )}

      {/* stap 2: verantwoording */}
      {stap !== 'antwoord' && (
        <section className="space-y-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700 sm:p-4" aria-label="Verantwoording">
          <p className="kicker">Stap 2 · {VORM_LABEL[vorm]}</p>
          {vorm === 'kies' && (
            <ul className="space-y-2" role="radiogroup" aria-label="Redeneringen">
              {opgave.redeneringen.map((r, i) => {
                const aan = redenering === i
                const kleur = !klaar ? (aan ? 'border-teal-500 ring-2 ring-teal-500/20' : 'border-slate-200 dark:border-slate-700')
                  : r.juist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30' : aan ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/30' : 'border-slate-200 dark:border-slate-700'
                return (
                  <li key={i}>
                    <button type="button" role="radio" aria-checked={aan} disabled={klaar} onClick={() => setRedenering(i)} className={`w-full rounded-xl border px-3 py-2 text-left text-sm transition ${kleur} ${klaar ? '' : 'cursor-pointer hover:border-teal-400'}`}>
                      <Sub t={r.tekst} />
                      {klaar && !r.juist && r.waarom && <span className="mt-1 block text-slate-600 dark:text-slate-400">Fout: <Sub t={r.waarom} /></span>}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          {vorm === 'volgorde' && (
            <>
              {!klaar && <p className="text-sm text-slate-600 dark:text-slate-400">Sleep de stappen (of gebruik de pijltjes) tot de redenering klopt.</p>}
              <Volgorde items={volgorde} zet={setVolgorde} toon={klaar} juist={opgave.stappen} />
            </>
          )}
          {vorm === 'typ' && (
            <>
              <textarea className="input min-h-28 text-sm" value={tekst} disabled={rubriekOpen} onChange={(e) => setTekst(e.target.value)} placeholder="Schrijf je verantwoording zoals op het examen: welk principe, en hoe volgt het antwoord eruit?" aria-label="Jouw verantwoording" />
              {!rubriekOpen ? (
                <button className="btn" onClick={() => setRubriekOpen(true)}>Toon de rubriek</button>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm font-semibold">Vink aan wat in jouw verantwoording staat:</p>
                  <ul className="space-y-1.5">
                    {opgave.rubriek.map((p, i) => (
                      <li key={i}>
                        <label className="flex cursor-pointer items-start gap-2 text-sm">
                          <input type="checkbox" className="mt-0.5" disabled={klaar} checked={vinkjes[i]} onChange={(e) => setVinkjes((v) => v.map((x, j) => (j === i ? e.target.checked : x)))} />
                          <span><Sub t={p.tekst} />{p.gewicht && p.gewicht !== 1 ? <span className="text-slate-500"> ({p.gewicht} p)</span> : null}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                  {claude.kan && !klaar && (
                    <button className="btn" disabled={claude.bezig || !tekst.trim()} onClick={() => void vraagClaude()}><Icoon naam="Sparkles" size={16} />{claude.bezig ? 'Claude kijkt na…' : 'Laat Claude voorvinken (dev)'}</button>
                  )}
                  {claude.feedback && <p className="text-sm text-slate-600 dark:text-slate-400">Claude: {claude.feedback}</p>}
                  {claude.fout && <p className="text-sm text-rose-600">Claude kon niet nakijken: {claude.fout}</p>}
                  <details className="text-sm"><summary className="cursor-pointer font-semibold">Modelantwoord</summary><p className="mt-1"><Sub t={opgave.modelantwoord} /></p></details>
                </div>
              )}
            </>
          )}
          {!klaar && (
            <button className="btn btn-primary" disabled={vorm === 'kies' ? redenering === null : vorm === 'typ' ? !rubriekOpen : false} onClick={rond}>
              {vorm === 'typ' ? 'Bevestig mijn beoordeling' : 'Controleer'}
            </button>
          )}
        </section>
      )}

      {/* feedback */}
      {klaar && uitkomst && (
        <section className="space-y-3" aria-label="Uitslag">
          <div className="grid grid-cols-2 gap-2 sm:max-w-sm">
            <Score label="Antwoord" waarde={uitkomst.antwoord} />
            <Score label="Verantwoording" waarde={uitkomst.verantwoording} />
          </div>
          {goedGegokt(uitkomst) && (
            <p className="flex items-center gap-2 rounded-lg bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-900 dark:bg-amber-900/40 dark:text-amber-100"><Icoon naam="TriangleAlert" size={16} />Goed gegokt, fout geredeneerd: op het examen kost dit punten.</p>
          )}
          <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/60">
            <p className="font-semibold">De redenering die de prof wil zien</p>
            <ol className="mt-1 list-decimal space-y-1 pl-5">{opgave.stappen.map((s, i) => <li key={i}><Sub t={s} /></li>)}</ol>
            {vorm !== 'typ' && <p className="mt-2"><b>Modelantwoord:</b> <Sub t={opgave.modelantwoord} /></p>}
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Bron: <Link className="underline" to={`/chem/lezen/${opgave.sectie}`}>{opgave.bron}</Link></p>
          </div>
          <button className="btn btn-primary" onClick={() => onKlaar(uitkomst, Date.now() - start.current)}>Volgende<Icoon naam="ArrowRight" size={16} /></button>
        </section>
      )}
    </div>
  )
}
