// Rapport chemie: antwoord en verantwoording apart, per hoofdstuk en per vaardigheid, "goed gegokt, fout geredeneerd",
// de top van terugkerende misvattingen, de evolutie van je proefexamens met een voorspelling, en hoeveel van de bank
// je al zag.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { db, type ExamRec } from '../../../lib/db'
import { isChemExamen } from '../../../lib/vakken'
import { voorspel } from '../examen'
import { alleGezien } from '../gezien'
import { kort } from '../inhoud'
import { KAARTEN } from '../kaarten'
import { MISVATTING, misvattingNaam } from '../misvattingen'
import { bankGezien, maakRapport, type ChemRapport, type Telling } from '../rapport'
import { VAARDIGHEID_LABEL, VORM_LABEL, type Herkomst, type Vaardigheid, type VerantwoordingsVorm } from '../types'

const pct = (x: number) => `${Math.round(x * 100)} %`
const komma = (x: number) => String(x).replace('.', ',')

function Balk({ waarde }: { waarde: number }) {
  return (
    <span className="inline-block h-2 w-20 overflow-hidden rounded-full bg-slate-200 align-middle dark:bg-slate-700 sm:w-28">
      <span className={`block h-full ${waarde >= 0.75 ? 'bg-emerald-500' : waarde >= 0.5 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${Math.round(waarde * 100)}%` }} />
    </span>
  )
}

function Tabel({ titel, rijen }: { titel: string; rijen: [string, Telling][] }) {
  return (
    <section className="card overflow-x-auto">
      <h2 className="mb-2 text-lg font-semibold">{titel}</h2>
      <table className="w-full text-sm">
        <thead><tr className="text-left text-slate-500"><th className="py-1 pr-2"></th><th className="pr-2">Vragen</th><th className="pr-2">Antwoord</th><th className="pr-2">Verantwoording</th><th>Gegokt</th></tr></thead>
        <tbody>{rijen.map(([naam, t]) => (
          <tr key={naam} className="border-t border-slate-200 dark:border-slate-700">
            <td className="py-1.5 pr-2">{naam}</td><td className="pr-2 tabular-nums">{t.aantal}</td>
            <td className="pr-2 tabular-nums"><Balk waarde={t.antwoord} /> {pct(t.antwoord)}</td>
            <td className="pr-2 tabular-nums"><Balk waarde={t.verantwoording} /> {pct(t.verantwoording)}</td>
            <td className="tabular-nums">{t.gegokt}</td>
          </tr>
        ))}</tbody>
      </table>
    </section>
  )
}

const HERKOMST: [Herkomst, string][] = [['hand', 'Handgeschreven vragen'], ['ex', 'Oude examenvragen'], ['stel', 'Stellingvarianten'], ['gen', 'Generatorvarianten']]

export default function ChemRapportPagina() {
  const [r, setR] = useState<ChemRapport | null>(null)
  const [examens, setExamens] = useState<ExamRec[]>([])
  useEffect(() => {
    void db.logs.where('kaartId').startsWith('ch:').toArray().then((l) => setR(maakRapport(l)))
    void db.examens.toArray().then((e) => setExamens(e.filter(isChemExamen).sort((a, b) => a.ts - b.ts)))
  }, [])
  if (!r) return <p className="text-slate-500">Laden…</p>
  const bank = bankGezien(KAARTEN, alleGezien())
  const scores = examens.map((e) => e.score)
  const verwacht = voorspel(scores)
  return (
    <div className="space-y-4">
      <PaginaTitel>Rapport</PaginaTitel>
      {!r.aantal && !examens.length ? (
        <section className="card space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-400">Nog niets beantwoord. Beantwoord eerst een paar vragen: dan zie je hier je score op het antwoord en op de verantwoording, apart.</p>
          <div className="flex flex-wrap gap-2"><Link className="btn btn-primary" to="/chem/sessie"><Icoon naam="Target" size={16} />Dagelijkse sessie</Link><Link className="btn" to="/chem/oefenen">Oefenen</Link></div>
        </section>
      ) : (
        <>
          <section className="kerncijfers">
            <div className="card"><p className="text-2xl font-bold">{r.aantal}</p><p className="text-xs text-slate-500">vragen beantwoord</p></div>
            <div className="card"><p className="text-2xl font-bold">{pct(r.antwoord)}</p><p className="text-xs text-slate-500">antwoord juist</p></div>
            <div className="card"><p className="text-2xl font-bold">{pct(r.verantwoording)}</p><p className="text-xs text-slate-500">verantwoording</p></div>
            <div className="card"><p className="text-2xl font-bold text-amber-700 dark:text-amber-300">{r.gegokt}</p><p className="text-xs text-slate-500">goed gegokt, fout geredeneerd</p></div>
          </section>

          {r.gegokt > 0 && (
            <p className="flex items-start gap-2 rounded-lg bg-amber-100 px-3 py-2 text-sm text-amber-900 dark:bg-amber-900/40 dark:text-amber-100"><Icoon naam="TriangleAlert" size={16} className="mt-0.5 shrink-0" />{r.gegokt} keer koos je het juiste antwoord met een onvoldoende verantwoording. Op het examen kost dat punten: oefen de redenering, niet alleen het antwoord.</p>
          )}

          <section className="card space-y-2">
            <h2 className="text-lg font-semibold">Proefexamens</h2>
            {!examens.length ? (
              <p className="text-sm text-slate-600 dark:text-slate-400">Nog geen proefexamen gemaakt. <Link className="underline" to="/chem/examen">Maak er een</Link>.</p>
            ) : (
              <>
                <div className="flex h-28 items-end gap-1.5" role="img" aria-label={`Scores: ${scores.map(komma).join(', ')} op 20`}>
                  {examens.map((e, i) => (
                    <div key={e.id ?? i} className="flex flex-1 flex-col items-center gap-1" style={{ maxWidth: 48 }}>
                      <span className="text-[0.65rem] tabular-nums text-slate-500">{komma(e.score)}</span>
                      <span className={`w-full rounded-t ${e.score >= 10 ? 'bg-teal-500' : 'bg-rose-400'}`} style={{ height: `${Math.max(4, (e.score / 20) * 80)}px` }} />
                    </div>
                  ))}
                </div>
                <p className="text-sm">Laatste: <b>{komma(scores[scores.length - 1])}/20</b>{verwacht !== null && <> · voorspelling volgende: <b>{komma(verwacht)}/20</b> (gewogen gemiddelde van de laatste {Math.min(5, scores.length)}, recentste telt het zwaarst)</>}.</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">De puntentelling (de helft antwoord, de helft verantwoording) is een schatting. Chemie is een derde van Wetenschappelijke fundamenten: minstens 8/20 per onderdeel.</p>
              </>
            )}
          </section>

          {r.aantal > 0 && (
            <>
              <Tabel titel="Per hoofdstuk" rijen={Object.entries(r.perHoofdstuk).sort().map(([h, t]) => [kort(h) || h, t])} />
              <Tabel titel="Per vaardigheid" rijen={Object.entries(r.perVaardigheid).sort((a, b) => a[1].antwoord + a[1].verantwoording - b[1].antwoord - b[1].verantwoording).map(([v, t]) => [VAARDIGHEID_LABEL[v as Vaardigheid] ?? v, t])} />
              <Tabel titel="Per vorm van verantwoording" rijen={(Object.keys(r.perVorm) as VerantwoordingsVorm[]).filter((v) => r.perVorm[v].aantal).map((v) => [VORM_LABEL[v], r.perVorm[v]])} />
            </>
          )}

          <section className="card space-y-2">
            <h2 className="text-lg font-semibold">Terugkerende misvattingen</h2>
            {!r.misvattingen.length ? <p className="text-sm text-slate-600 dark:text-slate-400">Nog geen: je koos nog geen foute optie met een benoemde misvatting.</p> : (
              <ol className="space-y-2">
                {r.misvattingen.slice(0, 8).map((m) => (
                  <li key={m.id} className="rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700">
                    <p><b>{misvattingNaam(m.id)}</b> <span className="text-slate-500">({m.aantal}×)</span></p>
                    {MISVATTING.get(m.id)?.uitleg && <p className="mt-0.5 text-slate-600 dark:text-slate-400">{MISVATTING.get(m.id)!.uitleg}</p>}
                  </li>
                ))}
              </ol>
            )}
            <p className="text-xs text-slate-500 dark:text-slate-400">De dagelijkse sessie geeft extra vragen over misvattingen die je minstens twee keer koos.</p>
          </section>

          <section className="card space-y-2">
            <h2 className="text-lg font-semibold">Hoeveel van de bank je al zag</h2>
            <ul className="space-y-1.5 text-sm">
              {HERKOMST.map(([h, naam]) => (
                <li key={h} className="flex flex-wrap items-center gap-2">
                  <span className="w-44">{naam}</span>
                  {bank[h].totaal !== null ? <><Balk waarde={bank[h].totaal ? bank[h].gezien / bank[h].totaal! : 0} /><span className="tabular-nums">{bank[h].gezien} van {bank[h].totaal}</span></> : <span className="tabular-nums">{bank[h].gezien} verschillende gezien (de generatoren maken er telkens nieuwe)</span>}
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  )
}
