import { PaginaTitel } from '../../../components/Pagina'
// Artikelmodus: een mini-artikel met afgedekte sleutelwoorden (████). Eerst begeleid (leesstappen met hints), later
// zonder hints en met een tijdslimiet. Daarna de vragen zoals op het examen (design, maat, bias, beperking, …).
import { useState } from 'react'
import { BANK } from '../bouw'
import Md from '../ui/Md'
import { EpiReeks } from '../ui/Runner'

type Modus = 'begeleid' | 'zelf' | 'tijd'
type Stap = { stap: string; hint?: string; antwoord: string }

function Leesstappen({ stappen, metHint }: { stappen: Stap[]; metHint: boolean }) {
  const [open, setOpen] = useState(new Set<number>())
  if (!stappen.length) return null
  return (
    <section className="card space-y-2">
      <h2 className="text-lg font-semibold">Leesstappen</h2>
      <p className="text-sm text-slate-500">Beantwoord elke stap eerst zelf (op papier), klik dan om te vergelijken.</p>
      <ol className="space-y-2">
        {stappen.map((s, i) => (
          <li key={i} className="rounded-lg border border-slate-200 p-2 dark:border-slate-700">
            <p className="font-medium">{i + 1}. {s.stap}</p>
            {metHint && s.hint && <p className="text-sm text-slate-600 dark:text-slate-400">Hint: {s.hint}</p>}
            {open.has(i) ? <Md tekst={s.antwoord} className="text-sm" /> : <button className="btn !py-1 text-sm" onClick={() => setOpen(new Set(open).add(i))}>Toon antwoord</button>}
          </li>
        ))}
      </ol>
    </section>
  )
}

const artId = (a: string, q: string) => `ep:art:${a.replace(/^ep-art-/, '')}:${q.replace(new RegExp(`^${a}-`), '')}`

export default function EpiArtikel() {
  const [keuze, setKeuze] = useState<string | null>(null)
  const [modus, setModus] = useState<Modus>('begeleid')
  const [vragen, setVragen] = useState(false)
  const [klaar, setKlaar] = useState(false)
  const a2026 = BANK.artikel2026
  const artikels = BANK.artikels
  const a = artikels.find((x) => x.id === keuze)
  const is2026 = a2026 && keuze === a2026.id

  if (!keuze)
    return (
      <div className="space-y-4">
        <PaginaTitel>Artikels lezen</PaginaTitel>
        <p className="text-slate-600 dark:text-slate-400">Op het examen gaan 6 van de 20 vragen over een artikel waarin design en maat onleesbaar gemaakt zijn: je leidt ze zelf af. Begin begeleid, oefen daarna zonder hints en met een tijdslimiet.</p>
        <div className="card flex flex-wrap gap-3 text-sm">
          {(['begeleid', 'zelf', 'tijd'] as Modus[]).map((m) => (
            <label key={m} className="flex items-center gap-1"><input type="radio" name="modus" checked={modus === m} onChange={() => setModus(m)} />{m === 'begeleid' ? 'Begeleid (met hints)' : m === 'zelf' ? 'Zonder hints' : 'Zonder hints, 9 min per vraag'}</label>
          ))}
        </div>
        <ul className="space-y-2">
          {a2026 && (
            <li><button className="card w-full text-left hover:border-teal-500" onClick={() => setKeuze(a2026.id)}><span className="chip">examen {a2026.examen}</span><span className="mt-1 block font-semibold">{a2026.titel}</span></button></li>
          )}
          {artikels.map((x) => (
            <li key={x.id}><button className="card w-full text-left hover:border-teal-500" onClick={() => setKeuze(x.id)}><span className="block font-semibold"><Md tekst={x.titel} /></span><span className="text-sm text-slate-500">{x.vragen.length} vragen</span>{x.teControleren && <span className="chip ml-2 !bg-amber-200 text-xs dark:!bg-amber-800">wordt nog nagekeken</span>}</button></li>
          ))}
        </ul>
        {!artikels.length && <p className="card text-sm">De oefenartikels (ARTIKELS.json) zitten nog niet in de vragenbank.{a2026 ? ' Het examenartikel van 2026 kan je al oefenen.' : ''}</p>}
      </div>
    )

  const terug = <button className="btn" onClick={() => { setKeuze(null); setVragen(false); setKlaar(false) }}>← Alle artikels</button>
  const tijd = modus === 'tijd' ? 9 * 60 : undefined
  if (is2026) {
    const s = a2026.samenvatting
    return (
      <div className="space-y-4">
        {terug}
        <PaginaTitel>{a2026.titel}</PaginaTitel>
        <p className="text-sm text-slate-600 dark:text-slate-400">{a2026.examen}. {a2026.opmerking}</p>
        {s.onderzoeksvraag && <p><b>Onderzoeksvraag:</b> {s.onderzoeksvraag}</p>}
        {modus === 'begeleid' && <Leesstappen stappen={a2026.leesstappen} metHint />}
        {vragen ? (
          <EpiReeks ids={a2026.vragen.map((v) => `ep:ex:${v.replace(/^ep-ex-/, '')}`)} tijd={tijd} />
        ) : (
          <button className="btn btn-primary" onClick={() => setVragen(true)}>Start de 6 examenvragen</button>
        )}
        <details className="card">
          <summary className="cursor-pointer font-semibold">Wat je uit het artikel moest halen</summary>
          <dl className="mt-2 space-y-1 text-sm">
            {Object.entries(s).map(([k, v]) => <div key={k}><dt className="inline font-semibold capitalize">{k}: </dt><dd className="inline">{v}</dd></div>)}
          </dl>
        </details>
      </div>
    )
  }
  if (!a) return terug
  return (
    <div className="space-y-4">
      {terug}
      <article className="card space-y-3">
        <PaginaTitel><Md tekst={a.titel} /></PaginaTitel>
        <h2 className="font-semibold">Abstract</h2>
        <Md tekst={a.abstract} />
        {a.methode && <><h2 className="font-semibold">Methode</h2><Md tekst={a.methode} /></>}
        {a.tabel && <><h2 className="font-semibold">Resultaten</h2><Md tekst={a.tabel} /></>}
      </article>
      {modus === 'begeleid' && <Leesstappen stappen={a.leesstappen} metHint />}
      {vragen ? (
        <EpiReeks ids={a.vragen.map((q) => artId(a.id, q.id))} tijd={tijd} onKlaar={() => setKlaar(true)} />
      ) : (
        <button className="btn btn-primary" onClick={() => setVragen(true)}>Start de {a.vragen.length} vragen</button>
      )}
      {klaar && a.beperkingen.length > 0 && (
        <details className="card"><summary className="cursor-pointer font-semibold">Bewuste beperkingen in dit artikel</summary><ul className="mt-2 list-disc pl-6 text-sm">{a.beperkingen.map((b, i) => <li key={i}>{b}</li>)}</ul></details>
      )}
    </div>
  )
}
