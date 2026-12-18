// De vragenbank van Filosofie (bank/*.json, geschreven door de vragenmakers): statisch geïmporteerd, met Zod
// gevalideerd en geïndexeerd. Alleen importeren vanuit de (lui geladen) pagina's van dit vak of via een dynamische
// import: zo zit de bank in een aparte chunk en niet in de hoofdbundel.
import { z } from 'zod'
import fi1 from './bank/FI1.json'
import fi2 from './bank/FI2.json'
import fi3 from './bank/FI3.json'
import fi4 from './bank/FI4.json'
import fi5 from './bank/FI5.json'
import fi6 from './bank/FI6.json'
import fi7 from './bank/FI7.json'
import fi8 from './bank/FI8.json'
import fi9 from './bank/FI9.json'
import fi10 from './bank/FI10.json'
import fi11 from './bank/FI11.json'
import argumentenRuw from './bank/argumenten.json'
import lijstRuw from './bank/begrippenlijst.json'
import conceptenRuw from './bank/concepten.json'
import denkersRuw from './bank/denkers.json'
import examenRuw from './bank/examen.json'
import experimentenRuw from './bank/experimenten.json'
import familiesRuw from './bank/families.json'
import toepassingRuw from './bank/toepassing.json'
import { sectieBijKop } from './inhoud'
import {
  ArgumentSchema,
  ConceptSchema,
  DenkerSchema,
  ExamenSchema,
  ExperimentSchema,
  FamilieSchema,
  HoofdstukBankSchema,
  LijstRegelSchema,
  ToepassingSchema,
  type Begrip,
  type Essay,
  type ExamenVraag,
  type Stelling,
  type Uitspraak,
} from './schema'

/** Valideert en geeft een leesbare fout (met bestand) als de bank niet klopt. */
function lees<T extends z.ZodTypeAny>(schema: T, data: unknown, bestand: string): z.infer<T> {
  const r = schema.safeParse(data)
  if (!r.success) throw new Error(`filosofie/bank/${bestand}: ${r.error.issues.slice(0, 5).map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`)
  return r.data
}

export const HOOFDSTUK_BANKEN = [fi1, fi2, fi3, fi4, fi5, fi6, fi7, fi8, fi9, fi10, fi11].map((d, i) => lees(HoofdstukBankSchema, d, `FI${i + 1}.json`))
export const LIJST = lees(z.array(LijstRegelSchema), lijstRuw, 'begrippenlijst.json')
export const DENKERS = lees(z.array(DenkerSchema), denkersRuw, 'denkers.json')
export const FAMILIES = lees(z.array(FamilieSchema), familiesRuw, 'families.json')
export const ARGUMENTEN = lees(z.array(ArgumentSchema), argumentenRuw, 'argumenten.json')
export const EXPERIMENTEN = lees(z.array(ExperimentSchema), experimentenRuw, 'experimenten.json')
export const TOEPASSINGEN = lees(z.array(ToepassingSchema), toepassingRuw, 'toepassing.json')
export const EXAMEN = lees(ExamenSchema, examenRuw, 'examen.json')
export const EXTRA_CONCEPTEN = lees(z.array(ConceptSchema), conceptenRuw, 'concepten.json')

type MetH = { hoofdstuk: string }
export type BegripH = Begrip & MetH
export type StellingH = Stelling & MetH
export type EssayH = Essay & MetH
export type UitspraakH = Uitspraak & MetH

export const BEGRIPPEN: BegripH[] = HOOFDSTUK_BANKEN.flatMap((h) => h.begrippen.map((b) => ({ ...b, hoofdstuk: h.hoofdstuk })))
export const STELLINGEN: StellingH[] = HOOFDSTUK_BANKEN.flatMap((h) => h.stellingen.map((s) => ({ ...s, hoofdstuk: h.hoofdstuk })))
export const ESSAYS: EssayH[] = HOOFDSTUK_BANKEN.flatMap((h) => h.essays.map((e) => ({ ...e, hoofdstuk: h.hoofdstuk })))
export const UITSPRAKEN: UitspraakH[] = HOOFDSTUK_BANKEN.flatMap((h) => h.uitspraken.map((u) => ({ ...u, hoofdstuk: h.hoofdstuk })))

export const BEGRIP_BY_ID = new Map(BEGRIPPEN.map((b) => [b.id, b]))
export const STELLING_BY_ID = new Map(STELLINGEN.map((s) => [s.id, s]))
export const ESSAY_BY_ID = new Map(ESSAYS.map((e) => [e.id, e]))
export const UITSPRAAK_BY_ID = new Map(UITSPRAKEN.map((u) => [u.id, u]))
export const DENKER_BY_ID = new Map(DENKERS.map((d) => [d.id, d]))
export const FAMILIE_BY_ID = new Map(FAMILIES.map((f) => [f.id, f]))
export const ARGUMENT_BY_ID = new Map(ARGUMENTEN.map((a) => [a.id, a]))
export const EXPERIMENT_BY_ID = new Map(EXPERIMENTEN.map((e) => [e.id, e]))

const groepeer = <T, K>(lijst: T[], sleutel: (x: T) => K | null) => {
  const m = new Map<K, T[]>()
  for (const x of lijst) {
    const k = sleutel(x)
    if (k !== null) m.set(k, [...(m.get(k) ?? []), x])
  }
  return m
}
export const BEGRIPPEN_PER_HOOFDSTUK = groepeer(BEGRIPPEN, (b) => b.hoofdstuk)
export const BEGRIPPEN_PER_FAMILIE = groepeer(BEGRIPPEN, (b) => b.familie)

/** Concepttags van een familie: de begrippen/denkers van haar leden en de begrippen die naar de familie verwijzen. */
export const tagsVanFamilie = (id: string) => {
  const f = FAMILIE_BY_ID.get(id)
  return new Set([...(f?.leden.flatMap((l) => (l.begrip ? [l.begrip] : [])) ?? []), ...(BEGRIPPEN_PER_FAMILIE.get(id) ?? []).map((b) => b.id)])
}

// ---------------------------------------------------------------- concepten
/** Een concepttag: een begrip-id, een denker-/stroming-id of een extra tag uit concepten.json. */
export type ConceptInfo = { tag: string; naam: string; soort: 'begrip' | 'denker' | 'stroming'; hoofdstuk: string; bron: string }
export const CONCEPTEN = new Map<string, ConceptInfo>()
for (const b of BEGRIPPEN) CONCEPTEN.set(b.id, { tag: b.id, naam: b.begrip, soort: 'begrip', hoofdstuk: b.hoofdstuk, bron: b.bron })
// een stroming deelt bewust haar id met het begrip: het begrip blijft de naam geven
for (const d of DENKERS) if (!CONCEPTEN.has(d.id)) CONCEPTEN.set(d.id, { tag: d.id, naam: d.naam, soort: d.soort, hoofdstuk: d.hoofdstukken[0], bron: d.bron })
for (const c of EXTRA_CONCEPTEN) if (!CONCEPTEN.has(c.tag)) CONCEPTEN.set(c.tag, { tag: c.tag, naam: c.naam, soort: c.soort, hoofdstuk: c.hoofdstuk, bron: c.bron })
export const conceptNaam = (tag: string) => CONCEPTEN.get(tag)?.naam ?? tag

// ---------------------------------------------------------------- bronnen
/** "H5 › kop" → sectie-id in de samenvatting (null als de kop niet bestaat). */
export function sectieVanBron(bron: string): string | null {
  const m = /^H(\d+) › (.+)$/.exec(bron)
  return m ? sectieBijKop(Number(m[1]), m[2]) : null
}
/** De kop uit "H5 › kop", zonder markdown-sterretjes (om te tonen). */
export const kopVanBron = (bron: string) => bron.replace(/\*/g, '')

// ---------------------------------------------------------------- voorbeeldexamen
export const zittingNaam = (code: string) => EXAMEN.zittingen.find((z) => z.code === code)?.naam ?? code
const vergelijk = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')

/**
 * Het item in de FI-bestanden waar een examenvraag volledig staat: invul → begrip (`verwijst`), stelling → de stelling
 * met dezelfde tekst, met id `…-a<nr>` of met de Z2-code in de uitleg, essay → het essay met dezelfde `z2`.
 */
export function examenItem(v: ExamenVraag): { vorm: 'invul'; begrip: BegripH } | { vorm: 'stelling'; stelling: StellingH } | { vorm: 'essay'; essay: EssayH } | null {
  if (v.vorm === 'invul') {
    const b = v.verwijst ? BEGRIP_BY_ID.get(v.verwijst) : undefined
    return b ? { vorm: 'invul', begrip: b } : null
  }
  if (v.vorm === 'stelling') {
    const z2 = v.z2 ?? ''
    const s =
      (v.verwijst ? STELLING_BY_ID.get(v.verwijst) : undefined) ??
      STELLINGEN.find((x) => vergelijk(x.tekst) === vergelijk(v.tekst)) ??
      STELLINGEN.find((x) => z2 && x.id.endsWith(`-${z2.toLowerCase()}`)) ??
      STELLINGEN.find((x) => z2 && new RegExp(`\\b${z2}\\b`).test(x.uitleg) && x.hoofdstuk === v.hoofdstuk)
    return s ? { vorm: 'stelling', stelling: s } : null
  }
  const e = (v.verwijst ? ESSAY_BY_ID.get(v.verwijst) : undefined) ?? ESSAYS.find((x) => v.z2 && x.z2 === v.z2)
  return e ? { vorm: 'essay', essay: e } : null
}
