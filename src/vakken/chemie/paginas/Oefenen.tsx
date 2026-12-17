// Oefenen (fase 1): de voorbeeldvragen, eventueel gefilterd op de sectie waar je vandaan komt (?sectie=…).
// De filters op hoofdstuk, vaardigheid, oude examens, klassiekers en moeilijkheid komen met de vragenbank (fase 6).
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { shuffle } from '../../../lib/questions'
import { HOOFDSTUK_VAN_SECTIE, kort, sectieTitel } from '../inhoud'
import { KAARTEN, type ChemKaart } from '../kaarten'
import { VAARDIGHEID_LABEL } from '../types'
import Reeks from '../ui/Reeks'

export default function ChemOefenen() {
  const [params, setParams] = useSearchParams()
  const sectie = params.get('sectie')
  const [reeks, setReeks] = useState<ChemKaart[] | null>(null)
  if (reeks) return <Reeks kaarten={reeks} titel="Oefenreeks" onStop={() => setReeks(null)} />

  const vanSectie = sectie ? KAARTEN.filter((k) => k.sectie === sectie) : []
  const hoofdstuk = sectie ? HOOFDSTUK_VAN_SECTIE.get(sectie) : undefined
  const vanHoofdstuk = hoofdstuk ? KAARTEN.filter((k) => k.hoofdstuk === hoofdstuk && k.sectie !== sectie) : []
  return (
    <div className="space-y-4">
      <PaginaTitel>Oefenen</PaginaTitel>
      <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-400">
        Elke vraag heeft twee stappen, zoals op het examen: eerst kies je je antwoord, dan verantwoord je het. De verantwoording wisselt af: de juiste redenering kiezen, de redeneerstappen in volgorde zetten of je verantwoording typen en aan de rubriek toetsen. Antwoord en verantwoording krijgen elk een score.
      </p>

      {sectie && (
        <section className="card space-y-2">
          <p className="kicker">Uit Lezen</p>
          <p className="font-semibold">{hoofdstuk && `${kort(hoofdstuk)} · `}{sectieTitel(sectie)}</p>
          {vanSectie.length ? (
            <button className="btn btn-primary" onClick={() => setReeks(shuffle([...vanSectie]))}><Icoon naam="Target" size={16} />Oefen dit stuk ({vanSectie.length})</button>
          ) : (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Voor dit stuk zijn er nog geen vragen: de generatoren en de handgeschreven bank per hoofdstuk volgen.
              {vanHoofdstuk.length > 0 && <> Er zijn wel {vanHoofdstuk.length} vragen uit hetzelfde hoofdstuk.</>}
            </p>
          )}
          {!vanSectie.length && vanHoofdstuk.length > 0 && <button className="btn" onClick={() => setReeks(shuffle([...vanHoofdstuk]))}>Oefen {kort(hoofdstuk!)}</button>}
          <p className="text-sm"><button className="underline" onClick={() => setParams({})}>Alle vragen tonen</button> · <Link className="underline" to={`/chem/lezen/${sectie}`}>Terug naar de tekst</Link></p>
        </section>
      )}

      <section className="card space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold">Voorbeeldvragen</h2>
          <span className="chip">tijdelijk: de bank volgt</span>
        </div>
        <ul className="divide-y divide-slate-200 text-sm dark:divide-slate-700">
          {KAARTEN.map((k) => {
            const o = k.maak(Math.random, k.moeilijkheid)
            return (
              <li key={k.id} className="flex flex-wrap items-center gap-2 py-2">
                <span className="min-w-0 flex-1">{o.stam}</span>
                <span className="chip">{kort(k.hoofdstuk)}</span>
                <span className="chip">{VAARDIGHEID_LABEL[k.vaardigheid]}</span>
                {o.meerdereJuist && <span className="chip">meerdere juist</span>}
              </li>
            )
          })}
        </ul>
        <button className="btn btn-primary" onClick={() => setReeks(shuffle([...KAARTEN]))}><Icoon naam="Target" size={16} />Start ({KAARTEN.length} vragen)</button>
      </section>
    </div>
  )
}
