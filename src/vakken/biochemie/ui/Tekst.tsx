// Weergave van de samenvattingstekst: **vet** (aanklikbaar begrip), ~cursief~ en een gemarkeerde zin.
import { Fragment, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { plat } from '../inhoud'

type Stuk = { tekst: string; vet: boolean; cursief: boolean }

function ontleed(tekst: string): Stuk[] {
  const uit: Stuk[] = []
  let vet = false
  let cursief = false
  for (const deel of tekst.split(/(\*\*|~)/)) {
    if (deel === '**') vet = !vet
    else if (deel === '~') cursief = !cursief
    else if (deel) uit.push({ tekst: deel, vet, cursief })
  }
  return uit
}

/** "H9" in de tekst wordt een link naar het hoofdstuk (gebruikt op "De grote lijn"). */
function metLinks(tekst: string): ReactNode {
  return tekst.split(/(\bH(?:[1-9]|1\d|2[0-5])\b)/).map((d, i) =>
    i % 2 ? (
      <Link key={i} className="text-teal-700 underline dark:text-teal-400" to={`/bio/lezen/h${d.slice(1)}-s1`}>{d}</Link>
    ) : (
      <Fragment key={i}>{d}</Fragment>
    ),
  )
}

export default function Tekst({ tekst, zin, onBegrip, links }: { tekst: string; zin?: string; onBegrip?: (term: string) => void; links?: boolean }) {
  const stukken = ontleed(tekst)
  const volledig = plat(tekst)
  const van = zin ? volledig.indexOf(zin) : -1
  const tot = van < 0 ? -1 : van + zin!.length
  let positie = 0
  return (
    <>
      {stukken.map((s, i) => {
        const begin = positie
        positie += s.tekst.length
        const a = Math.min(s.tekst.length, Math.max(0, van - begin))
        const b = Math.min(s.tekst.length, Math.max(0, tot - begin))
        const toon = (t: string) => (links ? metLinks(t) : t)
        let inhoud: ReactNode =
          van >= 0 && b > a ? (
            <>
              {toon(s.tekst.slice(0, a))}
              <mark data-gemarkeerd className="rounded bg-yellow-200 text-slate-900">{toon(s.tekst.slice(a, b))}</mark>
              {toon(s.tekst.slice(b))}
            </>
          ) : (
            toon(s.tekst)
          )
        if (s.cursief) inhoud = <em>{inhoud}</em>
        if (s.vet) {
          const term = s.tekst.trim().replace(/[.:,;]$/, '')
          inhoud = onBegrip ? (
            <button type="button" className="inline text-left font-semibold underline decoration-teal-500/50 decoration-dotted underline-offset-2" onClick={() => onBegrip(term)}>{inhoud}</button>
          ) : (
            <strong>{inhoud}</strong>
          )
        }
        return <Fragment key={i}>{inhoud}</Fragment>
      })}
    </>
  )
}
