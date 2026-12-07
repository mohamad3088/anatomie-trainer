// Samenvattingstekst: **vet**, ~cursief~, "!! Let op"- en "(les)"-stukjes (gekleurd) en een gemarkeerde zin.
import { Fragment, type ReactNode } from 'react'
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

export default function Tekst({ tekst, zin }: { tekst: string; zin?: string }) {
  const volledig = plat(tekst)
  const van = zin ? volledig.indexOf(zin) : -1
  const tot = van < 0 ? -1 : van + zin!.length
  let positie = 0
  let waarschuwing = false
  let les = false
  return (
    <>
      {ontleed(tekst).map((s, i) => {
        const begin = positie
        positie += s.tekst.length
        const a = Math.min(s.tekst.length, Math.max(0, van - begin))
        const b = Math.min(s.tekst.length, Math.max(0, tot - begin))
        let inhoud: ReactNode =
          van >= 0 && b > a ? (
            <>
              {s.tekst.slice(0, a)}
              <mark data-gemarkeerd className="rounded bg-yellow-200 text-slate-900">{s.tekst.slice(a, b)}</mark>
              {s.tekst.slice(b)}
            </>
          ) : (
            s.tekst
          )
        if (s.vet) inhoud = <strong>{inhoud}</strong>
        if (s.cursief) {
          waarschuwing = s.tekst.trimStart().startsWith('!!') || (waarschuwing && s.vet)
          les = s.tekst.trimStart().startsWith('(les') || (les && s.vet)
          inhoud = waarschuwing ? (
            <em className="rounded bg-amber-100 px-0.5 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100">{inhoud}</em>
          ) : les ? (
            <em className="rounded bg-sky-100 px-0.5 text-sky-900 dark:bg-sky-900/40 dark:text-sky-100">{inhoud}</em>
          ) : (
            <em className="text-slate-600 dark:text-slate-400">{inhoud}</em>
          )
        } else {
          waarschuwing = false
          les = false
        }
        return <Fragment key={i}>{inhoud}</Fragment>
      })}
    </>
  )
}
