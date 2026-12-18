// Modelkaarten: per model wanneer je het gebruikt, de kern, de valkuil en een examenvraag om het meteen toe te passen.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import Md from '../../epidemiologie/ui/Md'
import { MODELKAARTEN, VRAAG_BY_KAART, vraagKaart } from '../bank'
import { kort } from '../inhoud'
import { Reeks } from '../ui/Reeks'
import { BronLinks } from '../ui/VraagKaart'

export default function Modellen() {
  const [open, setOpen] = useState<string | null>(null)
  const lijst = [...MODELKAARTEN].sort((a, b) => a.hoofdstuk - b.hoofdstuk)
  return (
    <div className="space-y-4">
      <PaginaTitel>Modelkaarten</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">MPV is een toepassingsvak: je moet het juiste model herkennen en toepassen. Per model: wanneer gebruik je het, wat is de kern en waar ga je in de fout. Met "Pas toe" krijg je meteen een examenvraag.</p>
      {!lijst.length && <p className="card">De modelkaarten worden nog geschreven.</p>}
      <ul className="grid gap-3 md:grid-cols-2">
        {lijst.map((m) => {
          const vraag = m.vraag && VRAAG_BY_KAART.has(vraagKaart(m.vraag)) ? vraagKaart(m.vraag) : null
          return (
            <li key={m.id} className="card space-y-2 !p-4">
              <p className="text-xs text-slate-500">{kort(`MP${m.hoofdstuk}`)}</p>
              <h2 className="text-lg font-semibold">{m.naam}</h2>
              <p className="text-sm"><b>Wanneer:</b> {m.wanneer}</p>
              <ul className="list-disc space-y-1 pl-5 text-sm">{m.kern.map((k, i) => <li key={i}><Md tekst={k} /></li>)}</ul>
              {m.valkuil && <p className="rounded-lg bg-amber-50 px-2 py-1 text-sm dark:bg-amber-950/30"><b>Valkuil:</b> {m.valkuil}</p>}
              <BronLinks bron={m.bron} />
              {vraag && (open === m.id ? <div className="border-t border-slate-200 pt-3 dark:border-slate-700"><Reeks ids={[vraag]} bron="leren" kort /></div> : <button className="btn" onClick={() => setOpen(m.id)}>Pas toe</button>)}
            </li>
          )
        })}
      </ul>
      <p className="text-sm"><Link className="underline" to="/mpv/oefenen?v=modelherkenning">Oefen modelherkenning</Link></p>
    </div>
  )
}
