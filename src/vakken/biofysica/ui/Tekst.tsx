// Samenvattingstekst: **vet**, *cursief*, de herkomstmarkeringen *(les)*, *(oud examen)* … als chip, en een gemarkeerde zin.
// Zelfde opbouw als spijs/ui/Tekst.tsx, met de markeringen van deze samenvatting (zie scripts/biofys/extract_samenvatting.py).
import { Fragment, type ReactNode } from 'react'
import { plat } from '../inhoud'

type Stuk = { tekst: string; vet: boolean; cursief: boolean; merk?: string }

// zelfde trefwoorden als VAK["markers"] in het extractiescript; een jaartal of toevoeging mag volgen: *(oud examen, 2019)*
export const MERK = /(\*\((?:les|dia|werkzitting|cursus|oud examen|aanvulling)\b[^)*\n]*\)\*)/i

export function ontleed(tekst: string): Stuk[] {
  const uit: Stuk[] = []
  let vet = false
  let cursief = false
  for (const blok of tekst.split(MERK)) {
    if (MERK.test(blok)) {
      uit.push({ tekst: blok.slice(1, -1), vet: false, cursief: false, merk: blok.slice(2, -2) })
      continue
    }
    for (const deel of blok.split(/(\*\*|\*)/)) {
      if (deel === '**') vet = !vet
      else if (deel === '*') cursief = !cursief
      else if (deel) uit.push({ tekst: deel, vet, cursief })
    }
  }
  return uit
}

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
          const oud = /^oud examen/i.test(s.merk)
          return <span key={i} className={`chip !px-1.5 !py-0 align-middle !text-[0.68em] ${oud ? '!bg-amber-100 font-semibold !text-amber-900 dark:!bg-amber-500/20 dark:!text-amber-100' : 'font-normal opacity-70'}`}>{s.merk}</span>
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
