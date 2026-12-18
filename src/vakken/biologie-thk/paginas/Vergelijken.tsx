// Biologie THK — Vergelijken: tabellen uit de samenvatting (woordelijk of uit letterlijke citaten), met bron per cel.
// "Overhoor mezelf" verbergt de cellen; tik op een vakje om het te tonen.
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { sectieTitel } from '../inhoud'
import Tekst from '../ui/Tekst'
import { VERGELIJKINGEN, groepNaam, type Vergelijking } from '../vergelijk'

const GROEPEN = [...new Set(VERGELIJKINGEN.map((v) => v.groep))]

function Tabel({ v, verberg }: { v: Vergelijking; verberg: boolean }) {
  const [open, setOpen] = useState<Set<string>>(new Set())
  const toon = (k: string) => setOpen((s) => new Set(s).add(k))
  return (
    <div className="card overflow-x-auto !p-0">
      <table className={`w-full border-collapse text-sm ${v.kolommen.length > 2 ? "min-w-[36rem]" : ""}`}>
        <thead>
          <tr className="bg-slate-100 dark:bg-slate-800">
            <th className="border-b border-slate-200 p-2 text-left align-bottom font-semibold dark:border-slate-700"><Tekst tekst={v.hoek} /></th>
            {v.kolommen.map((k, i) => <th key={i} className="border-b border-slate-200 p-2 text-left align-bottom font-semibold dark:border-slate-700"><Tekst tekst={k} /></th>)}
          </tr>
        </thead>
        <tbody>
          {v.rijen.map((r, i) => (
            <tr key={i} className="border-t border-slate-200 align-top dark:border-slate-700">
              <th className="p-2 text-left font-medium"><Tekst tekst={r.label} /></th>
              {r.cellen.map((c, j) => {
                const k = `${i}-${j}`
                if (!c) return <td key={j} className="p-2 text-slate-400" title="Staat niet in de samenvatting">·</td>
                if (verberg && !open.has(k))
                  return (
                    <td key={j} className="p-1">
                      <button className="h-full min-h-9 w-full rounded-lg border border-dashed border-slate-300 text-slate-400 hover:border-teal-500 hover:text-teal-600 dark:border-slate-600" aria-label={`Toon: ${r.label.replace(/\*/g, '')}, ${v.kolommen[j]?.replace(/\*/g, '')}`} onClick={() => toon(k)}>?</button>
                    </td>
                  )
                return (
                  <td key={j} className="p-2" title={v.soort === 'samengesteld' ? `Bron: ${sectieTitel(c.sectie)}` : undefined}>
                    {c.tekst.map((t, n) => <span key={n} className="block"><Tekst tekst={t} /></span>)}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function ThkBioVergelijken() {
  const [params, setParams] = useSearchParams()
  const id = params.get('t') ?? VERGELIJKINGEN.find((v) => v.kern)!.id
  const v = VERGELIJKINGEN.find((x) => x.id === id) ?? VERGELIJKINGEN[0]
  const [verberg, setVerberg] = useState(false)
  const i = VERGELIJKINGEN.indexOf(v)
  const kies = (t: string) => setParams({ t }, { replace: true })
  return (
    <div className="space-y-4">
      <PaginaTitel>Vergelijken</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Alle tabellen komen uit de samenvatting. Zet "Overhoor mezelf" aan en vul in je hoofd elk vakje in voor je het omdraait. ★ = de belangrijkste vergelijkingen (op een groot scherm ook als knop).</p>
      <div className="flex flex-wrap items-center gap-2">
        <select className="input min-w-0 flex-1 sm:max-w-md" aria-label="Kies een tabel" value={v.id} onChange={(e) => kies(e.target.value)}>
          {GROEPEN.map((g) => (
            <optgroup key={g} label={groepNaam(g)}>
              {VERGELIJKINGEN.filter((x) => x.groep === g).map((x) => <option key={x.id} value={x.id}>{x.titel}{x.kern ? ' ★' : ''}</option>)}
            </optgroup>
          ))}
        </select>
        <button className="btn !px-3" aria-label="Vorige tabel" disabled={i <= 0} onClick={() => kies(VERGELIJKINGEN[i - 1].id)}>←</button>
        <button className="btn !px-3" aria-label="Volgende tabel" disabled={i >= VERGELIJKINGEN.length - 1} onClick={() => kies(VERGELIJKINGEN[i + 1].id)}>→</button>
      </div>
      <div className="hidden flex-wrap gap-1.5 sm:flex" aria-label="Belangrijkste vergelijkingen">
        {VERGELIJKINGEN.filter((x) => x.kern).map((x) => (
          <button key={x.id} aria-pressed={x.id === v.id} className={`chip ${x.id === v.id ? '!bg-teal-600 !text-white' : ''}`} onClick={() => kies(x.id)}>{x.titel}</button>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{v.titel}</h2>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={verberg} onChange={(e) => setVerberg(e.target.checked)} /> Overhoor mezelf
        </label>
      </div>
      <Tabel key={`${v.id}-${verberg}`} v={v} verberg={verberg} />
      <p className="text-xs text-slate-500">
        {v.soort === 'tabel' ? 'Tabel woordelijk uit de samenvatting' : 'Samengesteld uit letterlijke zinnen van de samenvatting (· = staat er niet in)'} · Bron:{' '}
        {v.bronnen.map((b, i) => <span key={b}>{i > 0 && ', '}<Link className="underline" to={`/thk-bio/lezen/${b}`}>{sectieTitel(b)}</Link></span>)}
      </p>
    </div>
  )
}
