import { PaginaTitel } from '../../../components/Pagina'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EERSTE_VRAGEN, KIJKWIJZER, type Knoop } from '../data/kijkwijzer'
import { WEEFSEL } from '../data/weefsels'
import { herkenbaar } from '../gen/beeld'

function Blad({ id }: { id: string }) {
  const w = WEEFSEL.get(id)!
  const p = herkenbaar(id)[0]
  return (
    <Link to={`/histo/atlas/${id}`} className="card flex gap-3 !p-2 hover:border-teal-500">
      {p && <img src={`${import.meta.env.BASE_URL}figs-histo/${p.bestand}`} alt="" loading="lazy" className="h-20 w-24 shrink-0 rounded object-cover" />}
      <span className="text-sm">
        <span className="block font-semibold">{w.naam}</span>
        <span className="text-slate-600 dark:text-slate-400">{w.kenmerken[0]}</span>
      </span>
    </Link>
  )
}

export default function Kijkwijzer() {
  // het gevolgde pad: telkens de gekozen tak
  const [pad, setPad] = useState<number[]>([])
  let knoop: Knoop | undefined = KIJKWIJZER
  const stappen: { vraag: string; antwoord: string }[] = []
  let blad: Knoop['takken'][number] | undefined
  for (const i of pad) {
    const tak: Knoop['takken'][number] = knoop!.takken[i]
    stappen.push({ vraag: knoop!.vraag, antwoord: tak.antwoord })
    knoop = tak.verder
    if (!knoop) blad = tak
  }
  return (
    <div className="space-y-4">
      <PaginaTitel>Kijkwijzer</PaginaTitel>
      <div className="card text-sm">
        <h2 className="mb-1 font-semibold">Stel altijd eerst deze vragen</h2>
        <ol className="list-decimal space-y-1 pl-5">{EERSTE_VRAGEN.map((v) => <li key={v}>{v}</li>)}</ol>
      </div>
      {stappen.length > 0 && (
        <ol className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
          {stappen.map((s, i) => (
            <li key={i}>
              <button className="text-left underline" onClick={() => setPad(pad.slice(0, i))}>{s.vraag}</button> <b>{s.antwoord}</b>
            </li>
          ))}
        </ol>
      )}
      {knoop ? (
        <div className="space-y-2">
          <p className="text-lg font-semibold">{knoop.vraag}</p>
          {knoop.takken.map((t, i) => <button key={t.antwoord} className="btn w-full !justify-start text-left" onClick={() => setPad([...pad, i])}>{t.antwoord}</button>)}
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-lg font-semibold">Dan denk je aan:</p>
          {blad?.tip && <p className="text-sm">{blad.tip}</p>}
          {blad?.weefsels?.map((id) => <Blad key={id} id={id} />)}
        </div>
      )}
      {pad.length > 0 && <button className="btn" onClick={() => setPad([])}>Opnieuw beginnen</button>}
      <p className="text-sm"><Link className="underline" to="/histo/oefenen?soort=foto">Nu zonder hulp: oefen met foto’s →</Link></p>
    </div>
  )
}
