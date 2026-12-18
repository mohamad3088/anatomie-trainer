// Alle kaarten van Filosofie. Kaart-id's NOOIT hernoemen (voortgang):
//   fi:beg:<begrip-id>        invulkaart (invullen én omgekeerd: begrip → omschrijving; de log zegt welke vorm in `soort`)
//   fi:stel:<id>              handgeschreven stelling
//   fi:ess:<id>               essayvraag (essaytrainer /filo/essays/:id; log, punten = roosterfractie)
//   fi:gen:<naam>             generator (fi:gen:stelling, fi:gen:stelling-fi<n>)
//   fi:ex:<zitting>-<nr>      oude examenvraag (vb2026-1 … vb2026-15 = voorbeeldexamen)
//   fi:gen:<trainer>          logische trainer (fi:gen:ziekte, therapie, pervers, popper, hume, deontisch, epicurus)
//   fi:arg:<id>               argumentkaart (koppelen, welke premisse valt weg, tegenargument, conclusie, volgorde)
//   fi:exp:<id>               gedachte-experiment (wat wil het aantonen, tegen welke positie, wie bedacht het)
//   fi:tp:<id>                toepassen in de tandartspraktijk (eigen vraag)
//   fi:concept:<tag>          het enige met een FSRS-schema; al de rest krijgt alleen logs
import type { KaartSpec } from '../../lib/questions'
import { ARGUMENTEN, BEGRIPPEN, CONCEPTEN, ESSAYS, EXAMEN, EXPERIMENTEN, STELLINGEN, TOEPASSINGEN, examenItem, sectieVanBron } from './bank'
import { STELLING_GENERATOREN } from './gen/stelling'
import { TRAINERS } from './gen/trainers'
import { argumentVormen, experimentVormen, hoofdstukVanBron, toepassingKaartId } from './vormen'

export type KaartSoort = 'beg' | 'stel' | 'ess' | 'gen' | 'ex' | 'arg' | 'exp' | 'tp' | 'concept'
export type FiSpec = KaartSpec & {
  type: 'filo'
  kaart: KaartSoort
  /** concepttags (begrip-, denker- of extra tag) */
  tags: string[]
  /** sectie-id van de bron in de samenvatting (null als er geen bron is, bv. de generator over alle hoofdstukken) */
  sectie: string | null
  teControleren: boolean
}

export const begripKaart = (id: string) => `fi:beg:${id}`
export const stellingKaart = (id: string) => `fi:stel:${id}`
export const essayKaart = (id: string) => `fi:ess:${id}`
export const examenKaart = (zitting: string, nr: number) => `fi:ex:${zitting}-${nr}`
export const argumentKaart = (id: string) => `fi:arg:${id}`
export const experimentKaart = (id: string) => `fi:exp:${id}`
export const conceptKaart = (tag: string) => `fi:concept:${tag}`

const specs: FiSpec[] = []
function voeg(id: string, kaart: KaartSoort, hoofdstuk: string, tags: string[], bron: string | null, teControleren = false) {
  specs.push({ id, type: 'filo', kaart, hoofdstuk, prof: 'FI', soort: kaart as KaartSpec['soort'], fsrs: kaart === 'concept', tags, sectie: bron ? sectieVanBron(bron) : null, teControleren })
}

for (const b of BEGRIPPEN) voeg(begripKaart(b.id), 'beg', b.hoofdstuk, b.concepten, b.bron, b.teControleren)
for (const s of STELLINGEN) voeg(stellingKaart(s.id), 'stel', s.hoofdstuk, s.concepten, s.bron, s.teControleren)
for (const e of ESSAYS) voeg(essayKaart(e.id), 'ess', e.hoofdstuk, e.concepten, e.bron, e.teControleren)
for (const g of STELLING_GENERATOREN) voeg(g.id, 'gen', g.hoofdstuk ?? 'FI1', [...new Set(g.uitspraken.flatMap((u) => u.concepten))], g.hoofdstuk ? g.uitspraken[0].bron : null)
for (const v of EXAMEN.vragen) voeg(examenKaart(v.zitting, v.nr), 'ex', v.hoofdstuk, v.concepten, v.bron)
for (const a of ARGUMENTEN) voeg(argumentKaart(a.id), 'arg', a.hoofdstuk, a.concepten, a.bron, a.teControleren)
for (const e of EXPERIMENTEN) voeg(experimentKaart(e.id), 'exp', e.hoofdstuk, e.concepten, e.bron, e.teControleren)
for (const t of TRAINERS) voeg(t.id, 'gen', t.hoofdstuk, t.tags, t.bron)
for (const t of TOEPASSINGEN) voeg(toepassingKaartId(t.id), 'tp', hoofdstukVanBron(t.bron), t.concepten, t.bron, t.teControleren)

/** Alle concrete kaarten (zonder de conceptkaarten). */
export const ITEM_SPECS: readonly FiSpec[] = [...specs]
/** Kaarten per concepttag (de sessie kiest hieruit per vervallen concept). */
export const POOL = new Map<string, FiSpec[]>()
for (const s of ITEM_SPECS) for (const t of s.tags) POOL.set(t, [...(POOL.get(t) ?? []), s])
for (const [tag, c] of CONCEPTEN) if (POOL.get(tag)?.length) voeg(conceptKaart(tag), 'concept', c.hoofdstuk, [tag], c.bron)

export const CONCEPT_SPECS: readonly FiSpec[] = specs.filter((s) => s.kaart === 'concept')
export const ALLE_SPECS: readonly FiSpec[] = specs
export const SPEC_BY_ID = new Map(specs.map((s) => [s.id, s]))

// ---------------------------------------------------------------- oefenbare items (Oefenen)
export type Vorm = 'invul' | 'omgekeerd' | 'stelling' | 'gen' | 'essay' | 'trainer' | 'argument' | 'experiment' | 'toepassing'
export const VORMEN: Vorm[] = ['invul', 'omgekeerd', 'stelling', 'gen', 'essay', 'trainer', 'argument', 'experiment', 'toepassing']
export const VORM_LABEL: Record<Vorm, string> = { invul: 'Invullen', omgekeerd: 'Omgekeerd (kies de omschrijving)', stelling: 'Stellingen', gen: 'Stellingengenerator', essay: 'Essayvragen (opent de essaytrainer)', trainer: 'Logische trainers', argument: 'Argumenten', experiment: 'Gedachte-experimenten', toepassing: 'Toepassen in de tandartspraktijk' }
/** Vormen die bij elke keer een nieuwe opgave geven (mogen vaker in een reeks terugkomen). */
export const HERHAALBAAR: ReadonlySet<Vorm> = new Set<Vorm>(['gen', 'trainer'])

/** Eén oefenbare vraag: een kaart in een bepaalde vorm. `examen` = vraag van het voorbeeldexamen. */
export type Item = { sleutel: string; kaartId: string; vorm: Vorm; hoofdstuk: string; tags: string[]; examen: boolean; teControleren: boolean }
const items: Item[] = []
for (const b of BEGRIPPEN) {
  items.push({ sleutel: `${begripKaart(b.id)}|invul`, kaartId: begripKaart(b.id), vorm: 'invul', hoofdstuk: b.hoofdstuk, tags: b.concepten, examen: false, teControleren: b.teControleren })
  items.push({ sleutel: `${begripKaart(b.id)}|omgekeerd`, kaartId: begripKaart(b.id), vorm: 'omgekeerd', hoofdstuk: b.hoofdstuk, tags: b.concepten, examen: false, teControleren: b.teControleren })
}
for (const s of STELLINGEN) items.push({ sleutel: `${stellingKaart(s.id)}|stelling`, kaartId: stellingKaart(s.id), vorm: 'stelling', hoofdstuk: s.hoofdstuk, tags: s.concepten, examen: false, teControleren: s.teControleren })
for (const g of STELLING_GENERATOREN.filter((x) => x.hoofdstuk))
  items.push({ sleutel: `${g.id}|gen`, kaartId: g.id, vorm: 'gen', hoofdstuk: g.hoofdstuk!, tags: SPEC_BY_ID.get(g.id)!.tags, examen: false, teControleren: false })
// essays (ook A7–A9 van het voorbeeldexamen) worden niet in een reeks gezet: Oefenen opent de essaytrainer
for (const e of ESSAYS) items.push({ sleutel: `${essayKaart(e.id)}|essay`, kaartId: essayKaart(e.id), vorm: 'essay', hoofdstuk: e.hoofdstuk, tags: e.concepten, examen: false, teControleren: e.teControleren })
for (const v of EXAMEN.vragen) {
  const x = examenItem(v)
  if (!x) continue
  if (x.vorm === 'essay') {
    // voorbeeldexamen A7–A9: zelfde essaykaart, opent de essaytrainer
    items.push({ sleutel: `${examenKaart(v.zitting, v.nr)}|essay`, kaartId: essayKaart(x.essay.id), vorm: 'essay', hoofdstuk: x.essay.hoofdstuk, tags: x.essay.concepten, examen: true, teControleren: x.essay.teControleren })
    continue
  }
  const vorm: Vorm = x.vorm === 'invul' ? 'invul' : 'stelling'
  items.push({ sleutel: `${examenKaart(v.zitting, v.nr)}|${vorm}`, kaartId: examenKaart(v.zitting, v.nr), vorm, hoofdstuk: v.hoofdstuk, tags: v.concepten, examen: true, teControleren: false })
}
// fase 3b: trainers, argumenten, gedachte-experimenten, toepassingen (logs; de vorm van een kaart wisselt)
for (const t of TRAINERS) items.push({ sleutel: `${t.id}|trainer`, kaartId: t.id, vorm: 'trainer', hoofdstuk: t.hoofdstuk, tags: t.tags, examen: false, teControleren: false })
for (const a of ARGUMENTEN.filter((x) => argumentVormen(x).length))
  items.push({ sleutel: `${argumentKaart(a.id)}|argument`, kaartId: argumentKaart(a.id), vorm: 'argument', hoofdstuk: a.hoofdstuk, tags: a.concepten, examen: false, teControleren: a.teControleren })
for (const e of EXPERIMENTEN.filter((x) => experimentVormen(x).length))
  items.push({ sleutel: `${experimentKaart(e.id)}|experiment`, kaartId: experimentKaart(e.id), vorm: 'experiment', hoofdstuk: e.hoofdstuk, tags: e.concepten, examen: false, teControleren: e.teControleren })
for (const t of TOEPASSINGEN)
  items.push({ sleutel: `${toepassingKaartId(t.id)}|toepassing`, kaartId: toepassingKaartId(t.id), vorm: 'toepassing', hoofdstuk: hoofdstukVanBron(t.bron), tags: t.concepten, examen: false, teControleren: t.teControleren })
export const ITEMS: readonly Item[] = items
export const ITEM_BY_SLEUTEL = new Map(items.map((i) => [i.sleutel, i]))
