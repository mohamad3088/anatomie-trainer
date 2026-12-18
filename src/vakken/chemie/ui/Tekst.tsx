// Samenvattingstekst (formaat van celbiologie): **vet**, ~cursief~, de herkomstmarkeringen ~(les)~, ~(dia)~ …
// als duidelijk zichtbaar label, en een gemarkeerde zin (zoeken).
import { Fragment, type ReactNode } from 'react'
import { plat } from '../inhoud'

type Stuk = { tekst: string; vet: boolean; cursief: boolean; merk?: string }

// zelfde markers als H0 van de samenvatting; een toevoeging mag volgen: ~(les, aangekondigd als examenvraag)~
const MERK = /(~\((?:les|dia|aanvulling|werkzitting|proefexamen|concept check)\b[^~()]*\)~)/i

const KLEUR: Record<string, string> = {
  les: 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200',
  dia: 'bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-200',
}

function ontleed(tekst: string): Stuk[] {
  const uit: Stuk[] = []
  let vet = false
  let cursief = false
  for (const blok of tekst.split(MERK)) {
    if (MERK.test(blok)) {
      uit.push({ tekst: blok.slice(1, -1), vet: false, cursief: false, merk: blok.slice(2, -2) })
      continue
    }
    for (const deel of blok.split(/(\*\*|~)/)) {
      if (deel === '**') vet = !vet
      else if (deel === '~') cursief = !cursief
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
          const soort = s.merk.split(/[ ,]/)[0].toLowerCase()
          return <span key={i} title="Herkomst" className={`mx-0.5 inline-block rounded px-1.5 align-[0.1em] text-[0.7em] font-semibold leading-snug ${KLEUR[soort] ?? 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'}`}>{s.merk}</span>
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
        if (s.cursief) inhoud = <em className="text-slate-600 dark:text-slate-400">{inhoud}</em>
        return <Fragment key={i}>{inhoud}</Fragment>
      })}
    </>
  )
}
