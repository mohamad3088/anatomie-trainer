// Spierlogica: uit origo en insertie de functie voorspellen, en kaakbewegingen (welke spieren openen, sluiten,
// protruderen …). Logica en controle in gen/trainers.ts; de vraag loopt in de gedeelde VraagRunner.
import { useState } from 'react'
import { AantalVeld, OefenStart, StopKnop } from '../../../components/Oefen'
import { PaginaTitel, SessieKader, SessieKlaar, StapKop } from '../../../components/Pagina'
import VraagRunner, { type Resultaat } from '../../../components/VraagRunner'
import { db } from '../../../lib/db'
import { shuffle, type Soort, type Vraag } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { useApp } from '../../../state'
import { BASIS } from '../gen/relatie'
import {
  BEWEGINGEN, LOGICA_SPIEREN, bewegingOpgave, bewijs, functieOpgave, naamVanId, trainerSpec, type Beweging, type TrainerSpec,
} from '../gen/trainers'
import { IX } from '../kaarten'
import { sectieVanBron } from '../inhoud'
import { feitenVan } from '../waarheid'

type Modus = 'functie' | 'kaak'
type Item = { vraag: Vraag; spec: TrainerSpec }

const lees = (bron: string) => {
  const sectie = sectieVanBron(bron)
  return sectie ? { sectie, basis: BASIS } : undefined
}

function functieVraag(): Item | null {
  for (let poging = 0; poging < 20; poging++) {
    const o = functieOpgave(Math.random)
    if (!o) continue
    const spec = trainerSpec('spierlogica', o.spier, o.hoofdstuk, o.regio, 'functie')
    const bron = feitenVan(IX, o.spier, 'functie')[0].bron
    const opties = [o.juist, ...o.fout].map((t, i) => ({ id: i === 0 ? 'j' : `f${i}`, tekst: t }))
    return {
      spec,
      vraag: {
        kaartId: spec.id, type: 'thk', vorm: 'mc', hoofdstuk: o.hoofdstuk, prof: o.regio, soort: 'functie' as Soort, typeLabel: 'Spierlogica', hoofdstukLabel: o.hoofdstuk,
        prompt: `Origo: ${o.origo.join('; ')}. Insertie: ${o.insertie.join('; ')}. Wat is een functie van deze spier?`,
        sub: 'Denk na over de trekrichting: van de insertie naar de origo.',
        opties: shuffle(opties), juisteIds: ['j'], mcN: 4, structuurId: o.spier,
        antwoordTekst: o.juist,
        uitleg: `Dit is de ${naamVanId(o.spier)}. Functies: ${o.alleFuncties.join('; ')}.`,
        bron, lees: lees(bron),
      },
    }
  }
  return null
}

function kaakVraag(beweging: Beweging | 'alle'): Item | null {
  for (let poging = 0; poging < 20; poging++) {
    const o = bewegingOpgave(Math.random, beweging === 'alle' ? undefined : beweging)
    if (!o) continue
    const b = BEWEGINGEN.find((x) => x.id === o.beweging)!
    const spec = trainerSpec('kaak', o.beweging, 'H3', 'hoofdhals', 'functie')
    const bronnen = o.rijen.flatMap((r) => bewijs(r.spier, o.beweging).map((f) => f.bron))
    const bron = [...new Set(bronnen)].join(' · ') || 'H3'
    return {
      spec,
      vraag: {
        kaartId: spec.id, type: 'thk', vorm: 'matrix', hoofdstuk: 'H3', prof: 'hoofdhals', soort: 'functie' as Soort, typeLabel: 'Kaakbewegingen', hoofdstukLabel: 'H3',
        prompt: `Welke spieren zorgen voor ${b.label}?`, sub: 'Beoordeel elke spier apart: juist of fout?',
        matrix: o.rijen.map((r) => ({
          label: naamVanId(r.spier), opties: ['Juist', 'Fout'], juist: r.juist ? 'Juist' : 'Fout',
          uitleg: r.juist ? bewijs(r.spier, o.beweging).map((f) => f.object).join('; ') : 'Geen functie in deze richting in de cursus.',
        })),
        antwoordTekst: `Juist: ${o.rijen.filter((r) => r.juist).map((r) => naamVanId(r.spier)).join(', ')}`,
        bron, lees: bronnen[0] ? lees(bronnen[0]) : undefined,
      },
    }
  }
  return null
}

function Reeks({ maak, n, onStop }: { maak: () => Item | null; n: number; onStop: () => void }) {
  const { ctx } = useApp()
  const [i, setI] = useState(0)
  const [item, setItem] = useState<Item | null>(() => maak())
  const [stand, setStand] = useState({ juist: 0, fout: 0 })
  if (i >= n || !item)
    return (
      <div className="card space-y-3 text-center">
        <SessieKlaar res={{ totaal: stand.juist + stand.fout, ...stand }} titel="Reeks klaar" />
        {!item && i < n && <p className="text-sm text-slate-500">Geen opgaven meer voor deze keuze.</p>}
        <button className="btn btn-primary" onClick={onStop}>Terug</button>
      </div>
    )
  const klaar = async (r: Resultaat) => {
    setStand((s) => (r.b.oordeel === 'juist' ? { ...s, juist: s.juist + 1 } : { ...s, fout: s.fout + 1 }))
    await db.logs.add(logVan(item.spec, r.rating, r.b.punten, r.ms, 'oefenen', new Date(), r.gegevenId))
    setI((x) => x + 1)
    setItem(maak())
    window.scrollTo(0, 0)
  }
  return (
    <div className="space-y-3">
      <StopKnop onClick={onStop} />
      <SessieKader positie={i + 1} totaal={n} stand={stand}>
        <VraagRunner key={i} vraag={item.vraag} ctx={ctx} fsrsKnoppen={false} onKlaar={klaar} />
      </SessieKader>
    </div>
  )
}

export default function ThkSpierlogica() {
  const [modus, setModus] = useState<Modus>('functie')
  const [beweging, setBeweging] = useState<Beweging | 'alle'>('alle')
  const [n, setN] = useState(15)
  const [bezig, setBezig] = useState(0)

  if (bezig)
    return <Reeks key={bezig} n={n} maak={() => (modus === 'functie' ? functieVraag() : kaakVraag(beweging))} onStop={() => setBezig(0)} />

  return (
    <div className="space-y-5">
      <PaginaTitel>Spierlogica</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Een spier trekt zijn insertie naar zijn origo. Wie dat ziet, kan de functie afleiden in plaats van ze van buiten te leren.
      </p>
      <section className="space-y-2">
        <StapKop nr={1} titel="Wat wil je oefenen?" />
        <div className="flex flex-wrap gap-2">
          <button className={`chip ${modus === 'functie' ? '!bg-teal-600 !text-white' : ''}`} aria-pressed={modus === 'functie'} onClick={() => setModus('functie')}>
            Functie voorspellen ({LOGICA_SPIEREN.length} spieren)
          </button>
          <button className={`chip ${modus === 'kaak' ? '!bg-teal-600 !text-white' : ''}`} aria-pressed={modus === 'kaak'} onClick={() => setModus('kaak')}>
            Kaakbewegingen
          </button>
        </div>
      </section>
      {modus === 'kaak' && (
        <section className="space-y-2">
          <StapKop nr={2} titel="Welke beweging?" />
          <div className="flex flex-wrap gap-2">
            {[{ id: 'alle' as const, label: 'Alle bewegingen' }, ...BEWEGINGEN].map((b) => (
              <button key={b.id} className={`chip ${beweging === b.id ? '!bg-teal-600 !text-white' : ''}`} aria-pressed={beweging === b.id} onClick={() => setBeweging(b.id)}>{b.label}</button>
            ))}
          </div>
        </section>
      )}
      <OefenStart aantal={n} tekst="opgaven" onStart={() => setBezig(Date.now())} links={<AantalVeld waarde={n} zet={setN} max={100} />}>
        {modus === 'functie'
          ? 'Je krijgt origo en insertie; kies een functie. De foute opties zijn functies van andere spieren die volgens de cursus niet voor deze spier gelden.'
          : 'Meervoudig juist/fout over de kauwspieren (H3): beoordeel elke spier apart.'}
      </OefenStart>
    </div>
  )
}
