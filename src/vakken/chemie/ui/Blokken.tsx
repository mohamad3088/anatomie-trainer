// De blokken van de chemiesamenvatting: tekst, formules (KaTeX), tabellen, "Let op"- en ezelsbruggetjeskaders,
// figuren (public/figs-chem/, toestemming van de gebruiker) en per alinea markeren en een notitie.
import { useState, type ReactNode } from 'react'
import Icoon from '../../../components/Icoon'
import Formule from '../../celbiologie/ui/Formule'
import { plat, type Blok } from '../inhoud'
import type { Notities } from '../opslag'
import Tekst from './Tekst'

type Props = {
  sectie: string
  blokken: Blok[]
  zin?: string
  notities?: Notities
  setNotitie?: (sleutel: string, n: { tekst?: string; gemarkeerd?: boolean }) => void
}

export default function Blokken({ sectie, blokken, zin, notities, setNotitie }: Props) {
  const [bewerk, setBewerk] = useState<number | null>(null)
  const t = (tekst: string) => <Tekst tekst={tekst} zin={zin} />
  const item = (x: string, i: number) => (x.startsWith('↳ ') ? <li key={i} className="ml-5 list-[circle]">{t(x.slice(2))}</li> : <li key={i}>{t(x)}</li>)

  const inhoud = (b: Blok): ReactNode => {
    switch (b.t) {
      case 'p':
        return <p>{t(b.tekst)}</p>
      case 'kop4':
        return <h3 className="pt-2 font-semibold">{t(b.tekst)}</h3>
      case 'formule':
        return <div className="overflow-x-auto rounded-lg bg-slate-100 px-3 py-2 text-center dark:bg-slate-800">{b.tex ? <Formule tex={b.tekst} blok /> : <p className="whitespace-pre-wrap font-mono text-[0.9em]">{t(b.tekst)}</p>}</div>
      case 'callout':
        return (
          <aside className={`rounded-r-lg border-l-4 px-3 py-2 ${b.soort === 'letop' ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40' : 'border-violet-400 bg-violet-50 dark:bg-violet-950/40'}`}>
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide opacity-80">
              <Icoon naam={b.soort === 'letop' ? 'TriangleAlert' : 'Lightbulb'} size={14} />{b.soort === 'letop' ? 'Let op' : 'Ezelsbruggetje'}
            </p>
            <p>{t(b.tekst)}</p>
          </aside>
        )
      case 'ul':
        return <ul className="list-disc space-y-1 pl-6">{b.items.map(item)}</ul>
      case 'ol':
        return <ol className="list-decimal space-y-1 pl-6" start={b.start}>{b.items.map(item)}</ol>
      case 'tabel':
        return (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[0.9em]">
              <tbody>
                {b.rijen.map((r, i) => (
                  <tr key={i} className={i === 0 ? 'bg-slate-100 font-semibold dark:bg-slate-800' : ''}>
                    {r.map((c, j) => <td key={j} className="border border-slate-300 px-2 py-1 align-top dark:border-slate-600">{t(c)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      case 'figuur': {
        const src = `${import.meta.env.BASE_URL}figs-chem/${b.bestand}`
        return (
          <figure className="text-center">
            <a href={src} target="_blank" rel="noreferrer" title="Open de figuur groot">
              <img src={src} alt={plat(b.bijschrift) || b.bestand} loading="lazy" decoding="async" className="mx-auto h-auto max-w-full rounded-lg bg-white" />
            </a>
            <figcaption className="mt-1 text-[0.85em] text-slate-600 dark:text-slate-400">{b.bijschrift && t(b.bijschrift)} <span className="block text-[0.85em] opacity-70">{plat(b.bron)}</span></figcaption>
          </figure>
        )
      }
    }
  }

  return (
    <div className="space-y-4">
      {blokken.map((b, i) => {
        const sleutel = `${sectie}:${i}`
        const n = notities?.[sleutel]
        return (
          <div key={sleutel} className={`group relative ${n?.gemarkeerd ? '-mx-2 rounded-lg bg-yellow-100/70 px-2 py-1 dark:bg-yellow-500/10' : ''}`}>
            {inhoud(b)}
            {setNotitie && (
              <div className="flex justify-end gap-1 text-sm opacity-30 focus-within:opacity-100 group-hover:opacity-100">
                <button type="button" aria-label={n?.gemarkeerd ? 'Markering verwijderen' : 'Alinea markeren'} aria-pressed={!!n?.gemarkeerd} onClick={() => setNotitie(sleutel, { ...n, gemarkeerd: !n?.gemarkeerd })}><Icoon naam="Highlighter" size={16} className="inline-block align-[-0.15em]" /></button>
                <button type="button" aria-label="Notitie bij deze alinea" onClick={() => setBewerk(bewerk === i ? null : i)}><Icoon naam="Pencil" size={16} className="inline-block align-[-0.15em]" /></button>
              </div>
            )}
            {setNotitie && bewerk === i ? (
              <textarea className="input min-h-20 text-sm" autoFocus defaultValue={n?.tekst ?? ''} placeholder="Jouw notitie…" onBlur={(e) => { setNotitie(sleutel, { ...n, tekst: e.target.value.trim() || undefined }); setBewerk(null) }} />
            ) : (
              n?.tekst && <p className="whitespace-pre-line rounded-lg border border-dashed border-teal-500 px-2 py-1 text-sm"><Icoon naam="PenLine" size={16} className="inline-block align-[-0.15em]" /> {n.tekst}</p>
            )}
          </div>
        )
      })}
    </div>
  )
}
