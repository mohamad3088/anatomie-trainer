// Medische praktijkvoering (kopie van zorgtraject/ui/Tekst.tsx). Samenvattingstekst: **vet**, *cursief*, de herkomstmarkeringen *(les)*, *(dia)* … en een gemarkeerde zin.
import { Fragment, type ReactNode } from 'react'
import { plat } from '../inhoud'

type Stuk = { tekst: string; vet: boolean; cursief: boolean; merk?: string }

// zelfde trefwoorden als scripts/zorg/extract_samenvatting.py (MARKER); een jaartal of toevoeging mag volgen
const MERK = /(\*\((?:les|dia|aanvulling|werkzitting|concept check|proefexamen|syllabus|formularium|Casella|Vermeersch|Soubry|vragenforum|Rothman|workshop|video|handboek|quiz)\b[^)*\n]*\)\*)/i

function ontleed(tekst: string): Stuk[] {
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
        if (s.merk) return <span key={i} className="chip !px-1.5 !py-0 align-middle !text-[0.68em] font-normal opacity-70">{s.merk}</span>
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
