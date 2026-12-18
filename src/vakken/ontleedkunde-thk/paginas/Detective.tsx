// Wervel- en botdetective: uit 2–3 kenmerken (onderdelen met deel_van in H1–H2) de wervel of het bot herkennen,
// of op een Visible Body-beeld (flashcards osteologie) zeggen welk bot het is. Logica in gen/trainers.ts.
import { useState } from 'react'
import { AantalVeld, OefenStart, StopKnop } from '../../../components/Oefen'
import { PaginaTitel, SessieKader, SessieKlaar, StapKop } from '../../../components/Pagina'
import VraagRunner, { type Resultaat } from '../../../components/VraagRunner'
import { db } from '../../../lib/db'
import type { Soort, Vraag } from '../../../lib/questions'
import { logVan } from '../../../lib/srs'
import { useApp } from '../../../state'
import { DB } from '../databank'
import { BASIS } from '../gen/relatie'
import { BOT_KAARTEN, KENMERKEN, botOpgave, detectiveOpgave, naamVanId, trainerSpec, type TrainerSpec } from '../gen/trainers'
import { sectieVanBron } from '../inhoud'

type Modus = 'wervel' | 'bot' | 'beeld'
type Item = { vraag: Vraag; spec: TrainerSpec }

function kenmerkVraag(soort: 'wervel' | 'bot'): Item | null {
  for (let poging = 0; poging < 30; poging++) {
    const o = detectiveOpgave(Math.random, soort)
    if (!o) continue
    const spec = trainerSpec('detective', o.doel, o.hoofdstuk, o.regio, 'deel_van')
    const feiten = DB.feiten.filter((f) => f.relatie === 'deel_van' && f.object === o.doel && o.kenmerken.includes(f.subject))
    const bron = feiten[0]?.bron ?? o.hoofdstuk
    const sectie = sectieVanBron(bron)
    const alle = KENMERKEN.get(o.doel) ?? []
    return {
      spec,
      vraag: {
        kaartId: spec.id, type: 'thk', vorm: 'mc', hoofdstuk: o.hoofdstuk, prof: o.regio, soort: 'deel_van' as Soort, typeLabel: 'Wervel- en botdetective', hoofdstukLabel: o.hoofdstuk,
        prompt: soort === 'wervel' ? 'Welke wervel heeft deze kenmerken?' : 'Bij welk bot horen deze onderdelen?',
        sub: o.kenmerken.map(naamVanId).join(' · '),
        opties: o.opties.map((x) => ({ id: x, tekst: naamVanId(x) })), juisteIds: [o.doel], mcN: o.opties.length, structuurId: o.doel,
        antwoordTekst: naamVanId(o.doel),
        uitleg: `Andere onderdelen van ${naamVanId(o.doel)}: ${alle.filter((k) => !o.kenmerken.includes(k)).map(naamVanId).slice(0, 8).join(', ') || 'geen andere in de cursus'}.`,
        letOp: [...new Set(feiten.map((f) => f.letOp).filter((x): x is string => !!x))],
        bron: [...new Set(feiten.map((f) => f.bron))].join(' · ') || bron, lees: sectie ? { sectie, basis: BASIS } : undefined,
      },
    }
  }
  return null
}

function beeldVraag(): Item | null {
  for (let poging = 0; poging < 20; poging++) {
    const o = botOpgave(Math.random)
    if (!o) continue
    const k = o.kaart
    const spec = trainerSpec('bot', k.id, k.hoofdstuk, k.regio, 'benoemen')
    const [map, bestand] = (k.beeldVraag ?? '').split('/')
    return {
      spec,
      vraag: {
        kaartId: spec.id, type: 'thk', vorm: 'mc', hoofdstuk: k.hoofdstuk, prof: k.regio, soort: 'benoemen' as Soort, typeLabel: 'Welk bot is dit?', hoofdstukLabel: k.hoofdstuk,
        prompt: 'Welk bot is gekleurd op dit beeld?', sub: k.groep,
        figuur: { id: k.id, bestand, titel: 'Visible Body', map: map as 'figs-thk-vb' },
        opties: o.opties.map((x) => ({ id: x, tekst: x })), juisteIds: [o.juist], mcN: 4,
        antwoordTekst: o.juist, uitleg: `Aangeduid: ${k.antwoord}.`, bron: k.bron,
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

const MODI: { id: Modus; label: string; uitleg: string }[] = [
  { id: 'wervel', label: 'Welke wervel?', uitleg: 'Kenmerken van een wervelsoort (bv. foramen transversarium, processus spinosus bifidus): welke wervel is het?' },
  { id: 'bot', label: 'Welk bot?', uitleg: 'Twee of drie onderdelen: bij welk bot horen ze? Onderdelen die de naam verraden (zoals "caput humeri") worden niet getoond.' },
  { id: 'beeld', label: 'Welk bot is dit? (beeld)', uitleg: 'Een Visible Body-beeld uit de osteologie-flashcards: welk bot is gekleurd?' },
]

export default function ThkDetective() {
  const [modus, setModus] = useState<Modus>('wervel')
  const [n, setN] = useState(15)
  const [bezig, setBezig] = useState(0)
  const aantalDoelen = (s: 'wervel' | 'bot') => [...KENMERKEN.keys()].filter((d) => DB.entiteiten.get(d)?.soort === s).length

  if (bezig)
    return <Reeks key={bezig} n={n} maak={() => (modus === 'beeld' ? beeldVraag() : kenmerkVraag(modus))} onStop={() => setBezig(0)} />

  return (
    <div className="space-y-5">
      <PaginaTitel>Wervel- en botdetective</PaginaTitel>
      <section className="space-y-2">
        <StapKop nr={1} titel="Wat wil je oefenen?" />
        <div className="flex flex-wrap gap-2">
          {MODI.map((m) => (
            <button key={m.id} className={`chip ${modus === m.id ? '!bg-teal-600 !text-white' : ''}`} aria-pressed={modus === m.id} onClick={() => setModus(m.id)}>
              {m.label} ({m.id === 'beeld' ? BOT_KAARTEN.length : aantalDoelen(m.id)})
            </button>
          ))}
        </div>
      </section>
      <OefenStart aantal={n} tekst="opgaven" onStart={() => setBezig(Date.now())} links={<AantalVeld waarde={n} zet={setN} max={100} />}>
        {MODI.find((m) => m.id === modus)!.uitleg}
      </OefenStart>
    </div>
  )
}
