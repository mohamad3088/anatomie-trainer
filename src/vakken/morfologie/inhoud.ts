// De negen inhoudsbestanden van Morfologie der tanden (FORMAAT.md), geladen en gevalideerd met schema.ts.
//
// TIJDELIJK (fase 1, 17/12/2026): de bestanden worden tegelijk door andere agents geschreven en bestaan misschien nog niet.
// Daarom laden we ze met `import.meta.glob` (eager): een bestand dat er niet is, geeft gewoon geen treffer en wordt
// een lege lijst (`LEEG`), in plaats van een bouwfout. Zodra alle negen bestanden bestaan, mag dit een gewone
// statische import worden (en kan `ontbreekt` weg). Een bestand dat er WEL is maar niet aan het schema voldoet,
// geeft een fout (in de app: een waarschuwing in de console en een lege lijst; `npm run validate` faalt dan).
import { ExamenvragenSchema, INHOUD_NAMEN, LEEG, SCHEMAS, controleerVerwijzingen, type Examenvraag, type Inhoud, type InhoudNaam } from './schema'

const RUW = import.meta.glob<{ default: unknown }>('./inhoud/{tanden,kenmerken,regels,vragen,open,tekenen,leeftijd,beelden,tekeningen}.json', { eager: true })

/** Valideert ruwe JSON per bestand; ontbrekende bestanden worden leeg. Geeft ook de fouten terug (voor tests en validate). */
export function laadInhoud(ruw: Partial<Record<InhoudNaam, unknown>>): { inhoud: Inhoud; ontbreekt: InhoudNaam[]; fouten: string[] } {
  const inhoud = { ...LEEG } as Record<InhoudNaam, unknown>
  const ontbreekt: InhoudNaam[] = []
  const fouten: string[] = []
  for (const naam of INHOUD_NAMEN) {
    if (ruw[naam] === undefined) {
      ontbreekt.push(naam)
      continue
    }
    const r = SCHEMAS[naam].safeParse(ruw[naam])
    if (r.success) inhoud[naam] = r.data
    else fouten.push(...r.error.issues.slice(0, 20).map((i) => `${naam}.json ${i.path.join('.')}: ${i.message}`))
  }
  const klaar = inhoud as Inhoud
  fouten.push(...controleerVerwijzingen(klaar))
  return { inhoud: klaar, ontbreekt, fouten }
}

const geladen = laadInhoud(
  Object.fromEntries(Object.entries(RUW).map(([pad, m]) => [pad.replace(/^.*\/(\w+)\.json$/, '$1'), m.default])) as Partial<Record<InhoudNaam, unknown>>,
)
if (geladen.fouten.length) console.warn('Morfologie: fouten in de inhoud', geladen.fouten)

export const INHOUD: Inhoud = geladen.inhoud
/** Welke inhoudsbestanden er (nog) niet zijn. */
export const ONTBREEKT: InhoudNaam[] = geladen.ontbreekt
export const TANDEN = INHOUD.tanden
export const TAND = new Map(TANDEN.map((t) => [t.id, t]))

// Oude examens (Apollonia): optioneel. Bestaat `inhoud/examenvragen.json`, dan verschijnt de preset "Oude examens"
// in het proefexamen en komen de vragen in Oefenen (kaart-id mo:ex:<id>); zonder bestand verandert er niets.
const EXAMEN_RUW = import.meta.glob<{ default: unknown }>('./inhoud/examenvragen.json', { eager: true })
function laadExamenvragen(): Examenvraag[] {
  const m = Object.values(EXAMEN_RUW)[0]
  if (!m) return []
  const r = ExamenvragenSchema.safeParse(m.default)
  if (!r.success) {
    console.warn('Morfologie: examenvragen.json voldoet niet aan het schema', r.error.issues.slice(0, 10))
    return []
  }
  return r.data
}
export const EXAMENVRAGEN: Examenvraag[] = laadExamenvragen()
