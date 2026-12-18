// Kopie van de weergave van epidemiologie (geen import uit andere vakmappen).
// Kleine markdown-weergave voor vragen en uitleg: alinea's, **vet**, *cursief*, $KaTeX$, $$blok$$, markdown-tabellen,
// ████ (afgedekte woorden) en het oplichten van letterlijke fragmenten (verklappende woorden in de herkentrainer).
import { Fragment, type ReactNode } from 'react'
import Formule from './Formule'

type Props = { tekst: string; licht?: string[]; className?: string }

function inline(t: string, sleutel: string): ReactNode[] {
  const uit: ReactNode[] = []
  let vet = false
  let cursief = false
  t.split(/(\$[^$\n]+\$|\*\*|\*|█+)/).forEach((deel, i) => {
    if (!deel) return
    if (deel === '**') vet = !vet
    else if (deel === '*') cursief = !cursief
    else {
      let n: ReactNode = deel.startsWith('$') && deel.length > 2 ? <Formule tex={deel.slice(1, -1)} /> : /^█+$/.test(deel) ? <span className="rounded bg-slate-800 px-1 text-slate-800 dark:bg-slate-300 dark:text-slate-300" aria-label="afgedekt">{deel}</span> : deel
      if (vet) n = <strong>{n}</strong>
      if (cursief) n = <em>{n}</em>
      uit.push(<Fragment key={`${sleutel}-${i}`}>{n}</Fragment>)
    }
  })
  return uit
}

/** Licht de fragmenten op (eerste voorkomen, letterlijk), de rest gaat door `inline`. */
function metLicht(t: string, licht: string[], sleutel: string): ReactNode[] {
  const stukken: { van: number; tot: number }[] = []
  for (const f of licht) {
    const i = f ? t.indexOf(f) : -1
    if (i >= 0 && !stukken.some((s) => i < s.tot && i + f.length > s.van)) stukken.push({ van: i, tot: i + f.length })
  }
  if (!stukken.length) return inline(t, sleutel)
  stukken.sort((a, b) => a.van - b.van)
  const uit: ReactNode[] = []
  let p = 0
  stukken.forEach((s, k) => {
    uit.push(...inline(t.slice(p, s.van), `${sleutel}-v${k}`))
    uit.push(<mark key={`${sleutel}-m${k}`} className="rounded bg-yellow-200 px-0.5 text-slate-900">{inline(t.slice(s.van, s.tot), `${sleutel}-i${k}`)}</mark>)
    p = s.tot
  })
  uit.push(...inline(t.slice(p), `${sleutel}-eind`))
  return uit
}

const isTabelRij = (r: string) => /^\s*\|.*\|\s*$/.test(r)
const cellen = (r: string) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())

export default function Md({ tekst, licht = [], className = '' }: Props) {
  const blokken = tekst.split(/\n{2,}/)
  return (
    <div className={`space-y-2 break-words ${className}`}>
      {blokken.map((b, i) => {
        const regels = b.split('\n')
        if (/^\$\$[\s\S]*\$\$$/.test(b.trim())) return <div key={i} className="overflow-x-auto"><Formule tex={b.trim().slice(2, -2)} blok /></div>
        if (regels.length >= 2 && regels.every(isTabelRij)) {
          const rijen = regels.filter((r) => !/^\s*\|[\s:|-]+\|\s*$/.test(r)).map(cellen)
          return (
            <div key={i} className="overflow-x-auto">
              <table className="border-collapse text-sm">
                <tbody>
                  {rijen.map((r, j) => (
                    <tr key={j} className={j === 0 ? 'bg-slate-100 font-semibold dark:bg-slate-800' : ''}>
                      {r.map((c, k) => <td key={k} className="border border-slate-300 px-2 py-1 dark:border-slate-600">{metLicht(c, licht, `${i}-${j}-${k}`)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
        if (regels.every((r) => /^\s*[-•]\s/.test(r))) return <ul key={i} className="list-disc pl-6">{regels.map((r, j) => <li key={j}>{metLicht(r.replace(/^\s*[-•]\s/, ''), licht, `${i}-${j}`)}</li>)}</ul>
        return <p key={i} className="whitespace-pre-line">{metLicht(b, licht, String(i))}</p>
      })}
    </div>
  )
}
