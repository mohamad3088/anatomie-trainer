// Werkzittingfiguur met afdekvlakken (data/maskers.ts). Modus 'mc': het gevraagde vlak is gemarkeerd, alle labels zijn
// afgedekt. Modus 'klik': elk vraagbaar vlak is een knop (muis en aanraking). Na het antwoord (of met `open`) worden de
// labels zichtbaar, met een rand rond het gevraagde/juiste vlak en (bij een fout) rond het gekozen vlak.
import { FIGUREN, rel, type Vlak } from '../data/maskers'

type Props = {
  fig: string
  modus: 'mc' | 'klik' | 'kijk'
  vraag?: string | null
  juist?: string
  gekozen?: string
  klaar?: boolean
  kies?: (id: string) => void
  /** in leermodus: vlakken die al opengetikt zijn */
  open?: Set<string>
}

export default function Figuur({ fig, modus, vraag, juist, gekozen, klaar = false, kies, open }: Props) {
  const f = FIGUREN[fig]
  if (!f) return null
  const stijl = (v: Vlak) => {
    const [x, y, w, h] = rel(f, v)
    return { left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` }
  }
  return (
    <figure className="space-y-1">
      <div className="relative mx-auto w-full max-w-2xl">
        <img src={`${import.meta.env.BASE_URL}figs-bloed/${f.bestand}`} alt={f.titel} className="block h-auto w-full rounded-lg bg-white" draggable={false} />
        {f.vlakken.map((v, i) => {
          const zichtbaar = klaar || open?.has(v.id)
          const doel = v.id === vraag || (klaar && v.id === juist)
          const fout = klaar && gekozen === v.id && gekozen !== juist
          const ring = doel ? 'ring-2 ring-teal-600 dark:ring-teal-400' : fout ? 'ring-2 ring-red-600' : ''
          const vlak = zichtbaar ? 'bg-transparent' : doel ? 'bg-teal-600 dark:bg-teal-500' : 'bg-teal-200 dark:bg-teal-900'
          const klikbaar = !!v.label && ((modus === 'klik' && !!kies) || modus === 'kijk')
          if (klikbaar) {
            return (
              <button
                key={v.id}
                type="button"
                aria-label={modus === 'kijk' ? (zichtbaar ? v.label : 'Toon label') : `Afgedekt vlak ${i + 1}`}
                onClick={() => kies?.(v.id)}
                className={`absolute rounded-sm ${vlak} ${ring} ${gekozen === v.id && !klaar ? 'ring-2 ring-slate-900 dark:ring-white' : ''} cursor-pointer hover:ring-2 hover:ring-teal-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-600`}
                style={stijl(v)}
              />
            )
          }
          return (
            <span key={v.id} aria-hidden className={`pointer-events-none absolute flex items-center justify-center rounded-sm ${vlak} ${ring}`} style={stijl(v)}>
              {doel && !zichtbaar && <span className="text-xs font-bold text-white">?</span>}
            </span>
          )
        })}
      </div>
      <figcaption className="text-center text-xs text-slate-500 dark:text-slate-400">{f.titel} (werkzitting, Verbrugghe). Labels afgedekt.</figcaption>
    </figure>
  )
}
