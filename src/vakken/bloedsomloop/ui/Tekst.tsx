// Samenvattingstekst: **vet**, *cursief*, de herkomstmarkeringen als subtiel label (examenlabels opvallender) en een gemarkeerde zin.
import { Fragment, type ReactNode } from 'react'
import { plat } from '../inhoud'
import { isExamenMerk, ontleed } from '../tekst'

export default function Tekst({ tekst, zin }: { tekst: string; zin?: string }) {
  const volledig = plat(tekst)
  const van = zin ? volledig.indexOf(zin) : -1
  const tot = van < 0 ? -1 : van + zin!.length
  let positie = 0
  return (
    <>
      {ontleed(tekst).map((s, i) => {
        const begin = positie
        positie += s.tekst.length
        if (s.merk) {
          const examen = isExamenMerk(s.merk)
          return <span key={i} className={`chip !px-1.5 !py-0 align-middle !text-[0.68em] ${examen ? '!bg-amber-100 font-semibold !text-amber-900 dark:!bg-amber-500/20 dark:!text-amber-100' : 'font-normal opacity-70'}`}>{s.merk}</span>
        }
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
        if (s.cursief) inhoud = <em>{inhoud}</em>
        return <Fragment key={i}>{inhoud}</Fragment>
      })}
    </>
  )
}
