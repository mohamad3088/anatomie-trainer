// Samenvattingstekst: **vet**, *cursief*, $KaTeX$, "!! Let op"-stukjes en een gemarkeerde zin. De tekst zelf blijft ongewijzigd.
import { Fragment, type ReactNode } from 'react'
import Formule from '../../celbiologie/ui/Formule'
import { plat } from '../inhoud'

type Stuk = { tekst: string; vet: boolean; cursief: boolean; tex: boolean }

/** Splitst in stukken; een formule tussen $…$ is één stuk (sterretjes erin tellen niet als opmaak). */
export function ontleed(tekst: string): Stuk[] {
  const uit: Stuk[] = []
  let vet = false
  let cursief = false
  for (const deel of tekst.split(/(\$[^$\n]+\$|\*\*|\*)/)) {
    if (deel === '**') vet = !vet
    else if (deel === '*') cursief = !cursief
    else if (deel) uit.push({ tekst: deel, vet, cursief, tex: deel.length > 2 && deel.startsWith('$') && deel.endsWith('$') })
  }
  return uit
}

export default function Tekst({ tekst, zin }: { tekst: string; zin?: string }) {
  const volledig = plat(tekst)
  const van = zin ? volledig.indexOf(zin) : -1
  const tot = van < 0 ? -1 : van + zin!.length
  let positie = 0
  let waarschuwing = false
  return (
    <>
      {ontleed(tekst).map((s, i) => {
        const begin = positie
        // plat() haalt alle sterretjes weg, ook in een formule: de positie volgt de platte tekst
        const lengte = plat(s.tekst).length
        positie += lengte
        let inhoud: ReactNode
        if (s.tex) {
          inhoud = <Formule tex={s.tekst.slice(1, -1)} />
          if (van >= 0 && begin < tot && begin + lengte > van) inhoud = <mark data-gemarkeerd className="rounded bg-yellow-200 text-slate-900">{inhoud}</mark>
        } else {
          const a = Math.min(lengte, Math.max(0, van - begin))
          const b = Math.min(lengte, Math.max(0, tot - begin))
          inhoud = van >= 0 && b > a ? (
            <>
              {s.tekst.slice(0, a)}
              <mark data-gemarkeerd className="rounded bg-yellow-200 text-slate-900">{s.tekst.slice(a, b)}</mark>
              {s.tekst.slice(b)}
            </>
          ) : (
            s.tekst
          )
        }
        if (s.vet) inhoud = <strong>{inhoud}</strong>
        if (s.cursief) {
          waarschuwing = s.tekst.trimStart().startsWith('!!') || (waarschuwing && s.vet)
          inhoud = waarschuwing ? <em className="rounded bg-amber-100 px-0.5 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100">{inhoud}</em> : <em>{inhoud}</em>
        } else waarschuwing = false
        return <Fragment key={i}>{inhoud}</Fragment>
      })}
    </>
  )
}
