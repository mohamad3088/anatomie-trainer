// Oude examens (/filo/oud): per zitting (examen.json; nu alleen het voorbeeldexamen vb2026, later Apollonia-zittingen
// met code JJJJ-MM) de vragen in volgorde met het modelantwoord, en "Maak dit examen" (→ /filo/examen?zitting=<code>).
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { EXAMEN, examenItem } from '../bank'
import { DEEL_LABEL, zittingExamen, type Deel } from '../examen'
import { kort } from '../inhoud'
import type { ExamenVraag } from '../schema'
import { BronLink, zonderOordeel } from '../ui/Kaarten'
import Tekst from '../ui/Tekst'

const DEEL: Record<ExamenVraag['vorm'], Deel> = { invul: 'invul', essay: 'essay', stelling: 'stelling' }

function Vraag({ v }: { v: ExamenVraag }) {
  const x = examenItem(v)
  const punten = v.vorm === 'essay' ? (v.punten ?? (x?.vorm === 'essay' ? x.essay.punten : 0)) : 1
  const antwoord = v.vorm === 'invul' ? (v.antwoord ?? (x?.vorm === 'invul' ? x.begrip.begrip : '')) : null
  const varianten = v.varianten ?? (x?.vorm === 'invul' ? x.begrip.varianten : [])
  const st = x?.vorm === 'stelling' ? (x.stelling as { juist: boolean; reden: string; foutWoord?: string; correct?: string }) : null
  const juist = v.juist ?? st?.juist
  return (
    <li className="card space-y-2">
      <p className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <span className="chip">{v.z2 ?? `Vraag ${v.nr}`}</span>
        <span>{kort(v.hoofdstuk)} · {punten} {punten === 1 ? 'punt' : 'punten'}</span>
      </p>
      <p className="leading-relaxed">{v.tekst}</p>
      <details className="text-sm">
        <summary className="cursor-pointer font-medium text-teal-700 dark:text-teal-300">Toon het modelantwoord</summary>
        <div className="mt-2 space-y-1.5 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
          {v.vorm === 'invul' && (
            <p>
              <b>{antwoord}</b>
              {varianten.length > 0 && <> (ook goed: {varianten.join(', ')})</>}
            </p>
          )}
          {v.vorm === 'stelling' && (
            <>
              <p><b>{juist ? 'Juist' : 'Fout'}</b>{!juist && (v.foutWoord ?? st?.foutWoord) && <>: «{v.foutWoord ?? st?.foutWoord}» moet zijn «{v.correct ?? st?.correct}»</>}.</p>
              <p>{zonderOordeel(v.reden ?? st?.reden ?? '')}</p>
            </>
          )}
          {v.vorm === 'essay' && (
            <>
              {v.antwoord && <p className="font-medium">{v.antwoord}</p>}
              <p className="whitespace-pre-line"><Tekst tekst={v.model ?? (x?.vorm === 'essay' ? x.essay.model : '')} /></p>
              {x?.vorm === 'essay' && <Link className="underline" to={`/filo/essays/${x.essay.id}`}>Oefen dit essay in de essaytrainer</Link>}
            </>
          )}
          {v.uitleg && <p className="text-slate-600 dark:text-slate-300">{v.uitleg}</p>}
          <BronLink bron={v.bron} />
        </div>
      </details>
    </li>
  )
}

export default function FiloOud() {
  return (
    <div className="space-y-5">
      <PaginaTitel>Oude examens</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Voorlopig is er alleen het voorbeeldexamen van de prof, met zijn eigen modelantwoorden. Oude examens van Apollonia komen erbij zodra ze beschikbaar zijn.</p>
      {EXAMEN.zittingen.map((z) => {
        const vragen = EXAMEN.vragen.filter((v) => v.zitting === z.code).sort((a, b) => a.nr - b.nr)
        const sam = zittingExamen(z.code)
        const delen = (['invul', 'essay', 'stelling'] as const).filter((d) => vragen.some((v) => DEEL[v.vorm] === d))
        return (
          <section key={z.code} className="space-y-3">
            <div className="card flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold">{z.naam}</h2>
                <p className="text-xs text-slate-500">{vragen.length} vragen · {sam.vragen.reduce((s, v) => s + v.punten, 0)} punten · bron: {z.bron}</p>
              </div>
              <Link className="btn btn-primary" to={`/filo/examen?zitting=${z.code}`}>Maak dit examen<Icoon naam="ArrowRight" size={16} /></Link>
            </div>
            {delen.map((d) => (
              <div key={d} className="space-y-2">
                <h3 className="font-semibold">{DEEL_LABEL[d]}</h3>
                <ol className="space-y-2">{vragen.filter((v) => DEEL[v.vorm] === d).map((v) => <Vraag key={v.nr} v={v} />)}</ol>
              </div>
            ))}
          </section>
        )
      })}
    </div>
  )
}
