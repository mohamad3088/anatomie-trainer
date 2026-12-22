// Alle kaarten van Ontleedkunde THK, met stabiele id's (nooit hernoemen: voortgang):
//   ok:rel:<v|a>:<gegeven>:<relatie>  relatievraag (vorm wisselt: open, meerkeuze, juist/fout, meervoudig)
//   ok:st:<id>                        strikvraag (stelling juist/fout, uit de Let op's, ezelsbruggetjes en cursusfouten)
//   ok:bb:<beeld>:<nr>                benoem op beeld (genummerde dia van Jacobs, legende afgedekt)
//   ok:route:<id>                     routepuzzel (stappen in volgorde)
//   ok:fc:<id>                        flashcard (osteologie Visible Body, myologie deel 1–12): eigen pagina
//   ok:ex:<id>                        oude examenvraag (Z2, antwoord achter een knop)
import { shuffle, type KaartSpec, type Rng, type Soort, type Vraag } from '../../lib/questions'
import { DB, isEntiteitId, namenVan, type Regio, type Stelling } from './databank'
import { bouwRelatieKaarten, BASIS, maakRelatieVraag, vormenVoor, type RelKaart, type RelVorm } from './gen/relatie'
import { sectieVanBron } from './inhoud'
import beeldenJson from './inhoud/beelden.json'
// als tekst: anders leidt TypeScript het type van 2352 kaarten af (geheugen op bij tsc)
import flashTekst from './inhoud/flashcards.json?raw'
import oudJson from './inhoud/oud.json'
import { maakIndex } from './waarheid'

export const THK = 'ok:'
export const IX = maakIndex(DB)

export type Herkomst = 'rel' | 'st' | 'bb' | 'route' | 'fc' | 'ex'
export const HERKOMST_LABEL: Record<Herkomst, string> = {
  rel: 'Relatievraag', st: 'Strikvraag', bb: 'Benoem op beeld', route: 'Routepuzzel', fc: 'Flashcard', ex: 'Oude examenvraag',
}
export type OkSpec = KaartSpec & { herkomst: Herkomst; regio: Regio; teControleren: boolean }

export type BeeldItem = { nr: number; x: number; y: number; naam: string; buitenExamen: boolean }
export type Beeld = { id: string; deck: string; regio: Regio; hoofdstuk: string; dia: number; bestand: string; ratio: number; maskers: { x: number; y: number; w: number; h: number }[]; items: BeeldItem[]; bron: string }
export const BEELDEN = (beeldenJson as { beelden: Beeld[] }).beelden

export type Flashcard = {
  id: string; deck: string; hoofdstuk: string; regio: Regio; groep: string; onder: string; soort: string
  vraag: string; antwoord: string; extra: string[]; beeldVraag: string | null; beeldAntwoord: string[]; inCursus: boolean; bron: string
}
export const FLASHCARDS = (JSON.parse(flashTekst) as { kaarten: Flashcard[] }).kaarten
export const DECK_LABEL: Record<string, string> = { osteologie: 'Osteologie (Visible Body)', 'myologie-1': 'Kaakspieren', 'myologie-2': 'Aangezichtsspieren', 'myologie-3': 'Infrahyoïdale spieren', 'myologie-4': 'Halsspieren', 'myologie-5': 'Nekspieren', 'myologie-6': 'Spieren van de romp', 'myologie-7': 'Schoudergordel', 'myologie-8': 'Bovenarm', 'myologie-9': 'Voorarm', 'myologie-10': 'Heup', 'myologie-11': 'Dijspieren', 'myologie-12': 'Onderbeenspieren' }

export type OudVraag = { id: string; nr: number; deel: string; jaar: string; echt: boolean; onderwerp: string; vraag: string; antwoord: string }
export const OUD = (oudJson as { vragen: OudVraag[] }).vragen

export const REL = bouwRelatieKaarten(IX)
const REL_BY = new Map(REL.map((k) => [k.id, k]))
const STELLING_BY = new Map(DB.stellingen.map((s) => [s.id, s]))
const BEELD_BY = new Map(BEELDEN.map((b) => [b.id, b]))
const ROUTE_BY = new Map(DB.routes.map((r) => [r.id, r]))
const FC_BY = new Map(FLASHCARDS.map((f) => [f.id, f]))
const OUD_BY = new Map(OUD.map((o) => [o.id, o]))

/** hoofdstuk van een stelling/route: uit de bron "H3 › …" */
const hVan = (bron: string) => /^H[1-7]/.exec(bron)?.[0] ?? 'H1'
const REGIO_H: Record<string, Regio> = { H1: 'hoofdhals', H2: 'lichaam', H3: 'hoofdhals', H4: 'hoofdhals', H5: 'lichaam', H6: 'lichaam', H7: 'hoofdhals' }
/** regio van een stelling: die van de eerste genoemde entiteit, anders van het hoofdstuk */
function regioVanTekst(t: string, h: string): Regio {
  for (const e of DB.entiteiten.values()) if (e.naam.length > 6 && t.includes(e.naam)) return e.regio
  return REGIO_H[h] ?? 'lichaam'
}

export const spec = (id: string, herkomst: Herkomst, hoofdstuk: string, regio: Regio, soort: string, teControleren: boolean, fsrs = true, structuurId?: string): OkSpec =>
  ({ id, type: 'thk', herkomst, hoofdstuk, prof: regio, regio, soort: soort as Soort, fsrs, teControleren, structuurId })

export const SPECS: OkSpec[] = [
  ...REL.map((k) => spec(k.id, 'rel', k.hoofdstuk, k.regio, k.relatie, k.teControleren, true, isEntiteitId(k.gegeven) ? k.gegeven : undefined)),
  ...DB.stellingen.map((s) => spec(`ok:st:${s.id}`, 'st', hVan(s.bron), regioVanTekst(s.stelling, hVan(s.bron)), 'strik', false)),
  ...BEELDEN.flatMap((b) => b.items.filter((it) => !it.buitenExamen).map((it) => spec(`ok:bb:${b.id}:${it.nr}`, 'bb', b.hoofdstuk, b.regio, 'benoemen', false))),
  ...DB.routes.map((r) => spec(`ok:route:${r.id}`, 'route', hVan(r.bron), REGIO_H[hVan(r.bron)] ?? 'lichaam', 'route', !!r.teControleren)),
  ...FLASHCARDS.map((f) => spec(`ok:fc:${f.id}`, 'fc', f.hoofdstuk, f.regio, 'flashcard', false)),
  ...OUD.map((o) => spec(`ok:ex:${o.id}`, 'ex', 'H0', 'hoofdhals', 'oud', false, false)),
]
export const SPEC_BY = new Map(SPECS.map((s) => [s.id, s]))

/** kaarten die in de dagelijkse sessie mogen (flashcards: eigen pagina; oude vragen: eigen pagina) */
export const SESSIE_HERKOMST: Herkomst[] = ['rel', 'st', 'bb', 'route']

export const relKaart = (id: string) => REL_BY.get(id)
export const beeldVan = (id: string) => BEELD_BY.get(id)

// ---------- vragen ----------

const lees = (bron: string) => {
  const sectie = sectieVanBron(bron)
  return sectie ? { sectie, basis: BASIS } : undefined
}

export function stellingVraag(s: Stelling, sp: OkSpec): Vraag {
  const callout = s.callout === 'cursusfout' ? 'Fout in de cursustekst' : s.callout === 'ezelsbruggetje' ? 'Ezelsbruggetje' : 'Let op'
  return {
    kaartId: sp.id, type: 'thk', vorm: 'mc', hoofdstuk: sp.hoofdstuk, prof: sp.prof, soort: sp.soort, typeLabel: `Strikvraag · ${callout}`, hoofdstukLabel: sp.hoofdstuk,
    prompt: s.stelling, sub: 'Juist of fout?', opties: [{ id: 'J', tekst: 'Juist' }, { id: 'F', tekst: 'Fout' }], juisteIds: [s.waar ? 'J' : 'F'], mcN: 2,
    antwoordTekst: s.waar ? 'Juist' : 'Fout', uitleg: s.uitleg, bron: s.bron, lees: lees(s.bron),
  }
}

export function beeldVraag(b: Beeld, nr: number, sp: OkSpec): Vraag | null {
  const it = b.items.find((x) => x.nr === nr)
  if (!it) return null
  const e = DB.entiteiten.get(naarId(it.naam) ?? '')
  const geaccepteerd = [it.naam, ...(e ? namenVan(e) : [])]
  return {
    kaartId: sp.id, type: 'thk', vorm: 'typ', hoofdstuk: sp.hoofdstuk, prof: sp.prof, soort: sp.soort, typeLabel: 'Benoem op beeld', hoofdstukLabel: sp.hoofdstuk,
    prompt: `Welke structuur is nummer ${nr}?`, sub: b.deck,
    figuur: { id: b.id, bestand: b.bestand, titel: `${b.deck}, dia ${b.dia}`, map: 'figs-thk-dia', maskers: b.maskers, marker: { x: it.x, y: it.y } },
    geaccepteerd, antwoordTekst: it.naam, bron: b.bron, structuurId: e?.id,
  }
}

/** Serie: alle nummers van één dia tegelijk (zoals op het examen). */
export function beeldSerie(b: Beeld, sp: Pick<OkSpec, 'id' | 'hoofdstuk' | 'prof' | 'soort'>, metBuiten = false): Vraag {
  const items = b.items.filter((x) => metBuiten || !x.buitenExamen)
  return {
    kaartId: sp.id, type: 'thk', vorm: 'serie', hoofdstuk: sp.hoofdstuk, prof: sp.prof, soort: sp.soort, typeLabel: 'Benoem op beeld', hoofdstukLabel: sp.hoofdstuk,
    prompt: 'Benoem de genummerde structuren.', sub: `${b.deck}, dia ${b.dia}`,
    figuur: { id: b.id, bestand: b.bestand, titel: `${b.deck}, dia ${b.dia}`, map: 'figs-thk-dia', maskers: b.maskers },
    serieItems: items.map((it) => {
      const e = DB.entiteiten.get(naarId(it.naam) ?? '')
      return { nr: it.nr, x: it.x, y: it.y, antwoord: it.naam, geaccepteerd: [it.naam, ...(e ? namenVan(e) : [])] }
    }),
    antwoordTekst: items.map((i) => `${i.nr}. ${i.naam}`).join('   '), bron: b.bron,
  }
}

const NAAM_ID = new Map<string, string>()
for (const e of DB.entiteiten.values()) for (const n of namenVan(e)) if (!NAAM_ID.has(n.toLowerCase())) NAAM_ID.set(n.toLowerCase(), e.id)
/** entiteit-id bij een naam (hoofdletterongevoelig, ook synoniemen) */
export const naarId = (naam: string) => NAAM_ID.get(naam.toLowerCase().replace(/^proc\. /, 'processus '))

export function routeVraag(id: string, sp: OkSpec, rng: Rng): Vraag | null {
  const r = ROUTE_BY.get(id)
  if (!r) return null
  return {
    kaartId: sp.id, type: 'thk', vorm: 'volgorde', hoofdstuk: sp.hoofdstuk, prof: sp.prof, soort: sp.soort, typeLabel: 'Routepuzzel', hoofdstukLabel: sp.hoofdstuk,
    prompt: r.titel, sub: 'Zet de stappen in de juiste volgorde.', items: shuffleAnders(r.stappen, rng), juisteVolgorde: r.stappen,
    antwoordTekst: r.stappen.join(' → '), bron: r.bron, lees: lees(r.bron), teControleren: r.teControleren ? 'Deze volgorde is nog niet zeker.' : undefined,
  }
}
/** schudden tot de volgorde echt anders is */
export function shuffleAnders<T>(a: T[], rng: Rng): T[] {
  for (let i = 0; i < 10; i++) {
    const s = shuffle(a, rng)
    if (s.some((x, j) => x !== a[j])) return s
  }
  return [...a].reverse()
}

export function oudVraag(o: OudVraag, sp: Pick<OkSpec, 'id' | 'hoofdstuk' | 'prof' | 'soort'>): Vraag {
  return {
    kaartId: sp.id, type: 'thk', vorm: 'kaart', hoofdstuk: sp.hoofdstuk, prof: sp.prof, soort: sp.soort, typeLabel: o.echt ? `Oude examenvraag ${o.jaar}` : 'Extra vraag in examenstijl',
    prompt: o.vraag, sub: o.onderwerp, antwoordTekst: o.antwoord.replace(/\*\*/g, ''), bron: `Z2, vraag ${o.nr}`,
  }
}

/** Maak de vraag voor een kaart. Bij relatievragen kies je de vorm (anders willekeurig uit wat kan). */
export function maakOkVraag(sp: OkSpec, rng: Rng = Math.random, vorm?: RelVorm): Vraag | null {
  const rest = sp.id.slice(THK.length)
  switch (sp.herkomst) {
    case 'rel': {
      const k = REL_BY.get(sp.id)
      if (!k) return null
      const kan = vormenVoor(IX, k)
      const v = vorm && kan.includes(vorm) ? vorm : kan.length ? kan[Math.floor(rng() * kan.length)] : null
      return v ? maakRelatieVraag(IX, k, v, rng) : null
    }
    case 'st': {
      const s = STELLING_BY.get(rest.slice(3))
      return s ? stellingVraag(s, sp) : null
    }
    case 'bb': {
      const [, beeld, nr] = rest.split(':')
      const b = BEELD_BY.get(beeld)
      return b ? beeldVraag(b, Number(nr), sp) : null
    }
    case 'route': return routeVraag(rest.slice(6), sp, rng)
    case 'ex': {
      const o = OUD_BY.get(rest.slice(3))
      return o ? oudVraag(o, sp) : null
    }
    case 'fc': {
      const f = FC_BY.get(rest.slice(3))
      if (!f) return null
      return {
        kaartId: sp.id, type: 'thk', vorm: 'kaart', hoofdstuk: sp.hoofdstuk, prof: sp.prof, soort: sp.soort, typeLabel: `Flashcard · ${DECK_LABEL[f.deck] ?? f.deck}`,
        prompt: f.vraag, sub: f.onder, antwoordTekst: f.antwoord, bron: f.bron,
        figuur: f.beeldVraag ? { id: f.id, bestand: f.beeldVraag.split('/')[1], titel: f.onder, map: f.beeldVraag.split('/')[0] as 'figs-thk-vb' } : undefined,
      }
    }
  }
}

export type { RelKaart, RelVorm }
