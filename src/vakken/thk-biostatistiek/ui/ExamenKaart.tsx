// De kaart van het examen: vier blokken als één verdeelde balk (aandeel van de 40 vragen) en een tegel per blok.
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { EXAMEN_BLOKKEN, EXAMEN_REGELS, EXAMEN_TOTAAL, procent } from '../examen'
import { eersteSectie } from '../inhoud'

// vier tinten blauw tot zwart (huisstijl), van donker naar licht
const KLEUR: Record<string, string> = {
  theorie: 'bg-[#0b2a5b] text-white',
  werkzitting: 'bg-[#1d6fb8] text-white',
  verbakel: 'bg-[#5aa7e8] text-slate-900',
  tandheelkundig: 'bg-[#b9dcf8] text-slate-900',
}

export function ExamenVerdeling() {
  return (
    <section className="card space-y-4" aria-label="Kaart van het examen">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold">Kaart van het examen</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">{EXAMEN_TOTAAL} meerkeuzevragen</p>
      </div>
      <div className="flex h-12 w-full overflow-hidden rounded-xl" role="img" aria-label={EXAMEN_BLOKKEN.map((b) => `${b.naam}: ${b.vragen} vragen`).join(', ')}>
        {EXAMEN_BLOKKEN.map((b) => (
          <div key={b.id} className={`flex min-w-0 items-center justify-center px-1 text-sm font-bold tabular-nums ${KLEUR[b.id]}`} style={{ width: `${procent(b.vragen)}%` }} title={`${b.naam}: ${b.vragen} vragen`}>
            {b.vragen}
          </div>
        ))}
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {EXAMEN_BLOKKEN.map((b) => (
          <li key={b.id} className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-700">
            <div className="flex items-start gap-3">
              <span className={`flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg leading-none ${KLEUR[b.id]}`}>
                <span className="text-base font-extrabold tabular-nums">{b.vragen}</span>
                <span className="text-[10px] opacity-80">vragen</span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-snug">{b.naam} <span className="font-normal text-slate-500 dark:text-slate-400">· {procent(b.vragen).toLocaleString('nl-BE')} %</span></p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{b.docent} · {b.hoofdstukTekst}</p>
              </div>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{b.toetst}</p>
            <p className="mt-2 flex flex-wrap gap-1.5">
              {b.hoofdstukken.map((n) => {
                const s = eersteSectie(n)
                return s ? <Link key={n} to={`/thk/biostat/lezen/${s}`} className="chip hover:underline">H{n}</Link> : null
              })}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function ExamenRegels() {
  return (
    <section className="card space-y-2" aria-label="Examenregels">
      <h2 className="text-lg font-bold">Examenregels</h2>
      <ul className="space-y-1.5 text-sm">
        {EXAMEN_REGELS.map((r) => (
          <li key={r} className="flex gap-2"><Icoon naam="Check" size={16} className="mt-0.5 text-teal-600" /><span>{r}</span></li>
        ))}
      </ul>
      <p className="text-xs text-slate-500 dark:text-slate-400">Bron: samenvatting H0, "Het examen" (dia's en lessen 2026–2027).</p>
    </section>
  )
}
