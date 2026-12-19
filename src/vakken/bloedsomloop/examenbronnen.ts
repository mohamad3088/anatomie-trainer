// De echte bronnen van het proefexamen: kaarten uit de vragenbank en de oude examens (kaarten.ts) en de generatoren
// van de trainers (trainers/register.ts). Alleen vanuit luie pagina's importeren (de bank zit in een luie chunk).
import type { Bronnen, ExamKaart } from './examen'
import { BANK, BLOED_SPECS, OUD } from './kaarten'
import { ALLE_GENERATOREN } from './trainers/register'

const OUD_PER_ID = new Map(OUD.map((v) => [`bl:${v.id}`, v]))
const OPEN_TEKST = new Map(BANK.flatMap((h) => h.open.map((o) => [`bl:${o.id}`, o.vraag] as [string, string])))

/** Elke kaart die in een proefexamen kan: meerkeuze met vier opties (bank, casusdeelvraag, oud examen als meerkeuze) of open met puntenlijst. */
export const EXAM_KAARTEN: ExamKaart[] = BLOED_SPECS.flatMap((s): ExamKaart[] => {
  const basis = { id: s.id, nummer: s.nummer, sectie: s.sectie, herkomst: s.herkomst, klassieker: s.klassieker, telt: s.telt && !s.teControleren, tekst: s.tekst }
  if (s.vorm === 'mc' || s.vorm === 'casus') return [{ ...basis, vorm: 'mc' }]
  if (s.vorm === 'open') return [{ ...basis, vorm: 'open', tekst: OPEN_TEKST.get(s.id) ?? s.tekst }]
  if (s.vorm === 'oud') {
    const v = OUD_PER_ID.get(s.id)
    // alleen oude vragen die als meerkeuze met vier opties te oefenen zijn
    if (v && v.vorm === 'mc' && v.opties.length === 4) return [{ ...basis, vorm: 'mc' }]
  }
  return []
})

export const bronnen = (fouten?: ReadonlySet<string>): Bronnen => ({ kaarten: EXAM_KAARTEN, generatoren: ALLE_GENERATOREN, fouten })
