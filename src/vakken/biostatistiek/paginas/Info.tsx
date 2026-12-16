import { PaginaTitel } from '../../../components/Pagina'
// Eerlijk over de bronnen: wat beredeneerd is, wat onzeker is en wat niet verwerkt werd.
import { Link } from 'react-router-dom'
import { HOOFDSTUKKEN } from '../inhoud'
import { BANK, CASUSSEN, GENERATOREN, GROEPEN } from '../kaarten'
import Blokken from '../ui/Blokken'

export default function BiostatInfo() {
  const vragen = [...BANK, ...CASUSSEN.flatMap((c) => c.vragen)]
  const nietVerwerkt = HOOFDSTUKKEN.find((h) => h.id === 'BS15')!
  return (
    <div className="space-y-5">
      <PaginaTitel>Over deze inhoud</PaginaTitel>
      <section className="card space-y-2 text-sm">
        <h2 className="font-semibold">De antwoorden zijn geen officiële oplossing</h2>
        <p>Van de oude examens bestaan alleen reconstructies door studenten, zonder verbetersleutel. De juiste antwoorden hier zijn <b>beredeneerd</b> uit de samenvatting en de slides. Bij elke vraag staat de bron; twijfel je, lees de sectie na.</p>
        <p>Vragen waarbij studenten het oneens waren blijven in de bank, met het label “reconstructie onzeker”. Je vindt ze in <Link className="underline" to="/biostat/oefenen?onzeker=1">Oefenen</Link>; ze tellen niet mee in de dagelijkse sessie, het proefexamen of het rapport.</p>
        <p>In de bank: {vragen.length} examenvragen ({vragen.filter((v) => v.onzeker).length} onzeker, {vragen.filter((v) => v.teControleren).length} nog na te kijken), {GROEPEN.length} groepen uitspraken en {GENERATOREN.length} generatoren die telkens nieuwe getallen maken.</p>
        <p>De SPSS-tabellen bij de gegenereerde vragen zijn nagemaakt met verzonnen, onderling kloppende getallen. Het zijn geen uitsneden uit de werkzittingen.</p>
      </section>
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">{nietVerwerkt.titel}</h2>
        {nietVerwerkt.secties.map((s) => (
          <div key={s.id} className="card space-y-2 break-words text-sm">
            {nietVerwerkt.secties.length > 1 && <h3 className="font-semibold">{s.titel}</h3>}
            <Blokken sectie={s.id} blokken={s.blokken} />
          </div>
        ))}
      </section>
    </div>
  )
}
