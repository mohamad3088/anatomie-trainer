// Bronnen (/thk/biostat/bronnen): waar de inhoud vandaan komt, wat beredeneerd is, wat buiten de leerstof valt,
// bekende bronfouten, aantallen vragen per hoofdstuk (uit de data berekend) en de lijst "te controleren".
import { Link } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { DATA, K } from '../bank'
import { GENERATOREN } from '../gen'
import { HOOFDSTUKKEN, NIET_VERWERKT, SECTIES, nummer } from '../inhoud'
import { BLOK_KORT, blokVan } from '../types'
import Blokken from '../ui/Blokken'

const DOCENT: Record<number, string> = {
  0: 'inleiding en examenregels',
  1: 'prof. Vandamme', 2: 'prof. Vandamme', 3: 'prof. Vandamme',
  4: 'prof. Verbeke',
  5: 'prof. Molenberghs', 6: 'prof. Molenberghs', 7: 'prof. Molenberghs', 8: 'prof. Molenberghs', 9: 'prof. Molenberghs', 10: 'prof. Molenberghs',
  11: 'prof. Verbakel (lessen door dr. Bos)', 12: 'prof. Verbakel (lessen door dr. Bos)',
  13: 'werkzittingen (SPSS)',
}

export default function ThkBiostatBronnen() {
  const rijen = HOOFDSTUKKEN.filter((h) => nummer(h.id) >= 1).map((h) => {
    const n = nummer(h.id)
    const bank = DATA.bank.filter((v) => v.hoofdstuk === n)
    return {
      n,
      titel: h.titel,
      bank: bank.length,
      varianten: bank.reduce((t, v) => t + 1 + v.varianten.length, 0),
      stellingen: DATA.stellingen.filter((x) => x.hoofdstuk === n).length,
      scenarios: DATA.scenarios.filter((x) => x.hoofdstuk === n).length + DATA.pico.filter((x) => x.hoofdstuk === n).length,
      oud: DATA.oud.filter((x) => x.hoofdstuk === n).length,
      gen: GENERATOREN.filter((g) => g.hoofdstuk === n).length,
    }
  })
  const som = (k: keyof (typeof rijen)[number]) => rijen.reduce((t, r) => t + (r[k] as number), 0)
  const teControleren = [
    ...DATA.bank.filter((x) => x.teControleren).map((x) => ({ id: `tbs:v:${x.id}`, soort: 'Vragenbank', h: x.hoofdstuk, tekst: x.stam, twijfel: x.twijfel, sectie: x.sectie })),
    ...DATA.stellingen.filter((x) => x.teControleren).map((x) => ({ id: `tbs:st:${x.id}`, soort: 'Stellingen', h: x.hoofdstuk, tekst: `Stellingen over ${x.onderwerp}`, twijfel: x.twijfel, sectie: x.sectie })),
    ...DATA.scenarios.filter((x) => x.teControleren).map((x) => ({ id: `tbs:sc:${x.id}`, soort: 'Designscenario', h: x.hoofdstuk, tekst: x.tekst, twijfel: x.twijfel, sectie: x.sectie })),
    ...DATA.pico.filter((x) => x.teControleren).map((x) => ({ id: `tbs:pico:${x.id}`, soort: 'PICO/PIRT', h: x.hoofdstuk, tekst: x.casus, twijfel: x.twijfel, sectie: x.sectie })),
  ].sort((a, b) => a.h - b.h)
  const onzeker = DATA.oud.filter((o) => o.antwoordOnzeker)
  const zonder = DATA.oud.filter((o) => !o.opties.length)
  const fouten = SECTIES.get('tbsz3-onnauwkeurigheden-bronnen')
  const kort = (t: string) => (t.length > 140 ? `${t.slice(0, 140).replace(/\s+\S*$/, '')}…` : t).replace(/[*$|#]/g, '')

  return (
    <div className="space-y-5">
      <PaginaTitel>Bronnen</PaginaTitel>

      <section className="card space-y-2 text-sm">
        <h2 className="text-base font-bold">Waar de inhoud vandaan komt</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Een <b>eigen samenvatting</b> van H0 tot H13, met drie slotdelen: Z1 grote lijn, Z2 oefenvragen, Z3 wat niet (volledig) verwerkt is. Ze steunt op de dia's, de lesopnames (waar die er zijn) en de werkzittingen; bij elke alinea staat de herkomst (les, dia, oud examen, werkzitting, aanvulling).</li>
          <li><b>Docenten per hoofdstuk</b>: {HOOFDSTUKKEN.map((h) => `H${nummer(h.id)} ${DOCENT[nummer(h.id)] ?? ''}`).join(' · ')}.</li>
          <li><b>Oude examens</b>: reconstructies door studenten (Apollonia) van 2023–2024, 2024–2025 en 2025–2026, in eigen woorden herschreven ({DATA.oud.length} vragen). Ontbrekende opties zijn soms aangevuld met afleiders uit de samenvatting. Zie <Link className="underline" to="/thk/biostat/oud">Oude examens</Link>.</li>
          <li><b>Werkzittingen</b>: de SPSS-oefeningen en datasets van de werkzittingen (H13). De SPSS-tabellen in de trainers zijn <b>nagemaakt</b> met zelf berekende, onderling kloppende getallen; het zijn geen uitsneden.</li>
        </ul>
      </section>

      <section className="card space-y-2 text-sm">
        <h2 className="text-base font-bold">De antwoorden zijn geen officiële oplossing</h2>
        <p>Er bestaat geen verbetersleutel. Elk antwoord is <b>beredeneerd uit de leerstof</b>, en bij elke vraag staat de bron ("Lees dit na"). {onzeker.length} oude vragen hebben een onzeker antwoord en {zonder.length} hebben geen bruikbare opties: die kan je oefenen (met label), maar ze tellen niet mee in de sessie, het proefexamen of het rapport.</p>
      </section>

      <section className="card space-y-2 text-sm">
        <h2 className="text-base font-bold">Buiten de leerstof</h2>
        <p>Volgens de docenten pas in de master en daarom niet uitgewerkt (Z3): <b>logistische regressie</b>, <b>overlevingsanalyse</b>, <b>analyse van tellingen</b>, <b>herhaalde metingen</b>, <b>surveys</b>, <b>ontbrekende gegevens (missing data)</b> en <b>power</b> (power alleen kort bij de steekproefgrootte). ANOVA (H10) is wel leerstof, vooral bij de werkzittingen. Oude vragen hierover dragen het label "Geen leerstof meer" ({DATA.oud.filter((o) => o.buitenScope).length}) en komen niet in het proefexamen.</p>
        <p><Link className="underline" to={`/thk/biostat/lezen/${NIET_VERWERKT.secties[0]?.id}`}>Lees Z3: wat niet (volledig) verwerkt is</Link></p>
      </section>

      {fouten && (
        <section className="card space-y-2 text-sm">
          <h2 className="text-base font-bold">Bekende fouten in de bronnen</h2>
          <p>Zelf opgemerkt (Z3): de PPV-uitspraak in het transcript van Verbakel, de Z-waarde van McNemar op de slide, en de getallen van het flunarizinevoorbeeld. De site volgt telkens de juiste versie.</p>
          <Blokken sectie={fouten.id} blokken={fouten.blokken} />
        </section>
      )}

      <section className="card space-y-2 overflow-x-auto">
        <h2 className="text-base font-bold">Vragen per hoofdstuk</h2>
        <table className="w-full min-w-[34rem] text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500 dark:text-slate-400">
              <th className="py-1">Hoofdstuk</th><th>Blok</th><th className="text-right">Bankvragen</th><th className="text-right">Varianten</th><th className="text-right">Stellingen</th><th className="text-right">Scenario's/PICO</th><th className="text-right">Oud examen</th><th className="text-right">Generatoren</th>
            </tr>
          </thead>
          <tbody>
            {rijen.map((r) => (
              <tr key={r.n} className="border-t border-slate-100 dark:border-slate-800">
                <td className="py-1"><Link className="underline" to={`/thk/biostat/oefenen?h=${r.n}`}>H{r.n}</Link> <span className="text-xs text-slate-500 dark:text-slate-400">{r.titel}</span></td>
                <td>{BLOK_KORT[blokVan(r.n)]}</td>
                <td className="text-right">{r.bank}</td><td className="text-right">{r.varianten}</td><td className="text-right">{r.stellingen}</td><td className="text-right">{r.scenarios}</td><td className="text-right">{r.oud}</td><td className="text-right">{r.gen}</td>
              </tr>
            ))}
            <tr className="border-t border-slate-300 font-semibold dark:border-slate-600">
              <td className="py-1">Totaal</td><td />
              <td className="text-right">{som('bank')}</td><td className="text-right">{som('varianten')}</td><td className="text-right">{som('stellingen')}</td><td className="text-right">{som('scenarios')}</td><td className="text-right">{som('oud')}</td><td className="text-right">{som('gen')}</td>
            </tr>
          </tbody>
        </table>
        <p className="text-xs text-slate-500 dark:text-slate-400">Samen {K.vragen.length} kaarten en {K.concepten.length} concepten in de dagelijkse sessie. Generatoren maken telkens nieuwe getallen.</p>
      </section>

      <section className="card space-y-2 text-sm">
        <h2 className="text-base font-bold">Te controleren ({teControleren.length})</h2>
        <p>Vragen waarvan het antwoord nog nagekeken wordt (gele chip "Te controleren"). Ze staan in Oefenen, maar niet in het proefexamen en niet in het rapport.</p>
        <details>
          <summary className="cursor-pointer">Toon de lijst</summary>
          <ul className="mt-2 space-y-2">
            {teControleren.map((x) => (
              <li key={x.id} className="border-b border-slate-100 pb-2 last:border-0 dark:border-slate-800">
                <span className="chip mr-1 text-xs">H{x.h} · {x.soort}</span>
                {kort(x.tekst)}
                {x.twijfel && <span className="block text-xs text-amber-700 dark:text-amber-300">{x.twijfel}</span>}
                <span className="block text-xs"><Link className="underline" to={`/thk/biostat/oefenen?sectie=${x.sectie}`}>Oefen deze sectie</Link> · <Link className="underline" to={`/thk/biostat/lezen/${x.sectie}`}>Lees dit na</Link></span>
              </li>
            ))}
          </ul>
        </details>
      </section>
    </div>
  )
}
