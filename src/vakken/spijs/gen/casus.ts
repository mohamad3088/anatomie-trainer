// Casusmotor: casussen uit de ziektefiches. De waarheid komt uit de fiche zelf:
//   elementen  = `aanwijzingen` die naar deze fiche wijzen (doorslaggevend, met uitleg), plus het profiel als dat er is
//   afleiders  = fiches uit dezelfde `familie` (de echte differentiaal), aangevuld met hetzelfde orgaan
//   vragen     = diagnose, eerste onderzoek, behandeling; "zeker niet" (nietDoen) als kaart met zelfbeoordeling
// Een aanwijzing die de naam of een synoniem van de diagnose bevat, wordt nooit getoond (zou het antwoord verklappen).
// Een aanwijzing die een sleutelwoord deelt met het juiste antwoord (behandeling, onderzoek of diagnose) valt weg.
// Geen leeftijd of geslacht verzinnen: alleen als het profiel ze geeft, en niet als een aanwijzing zelf al een persoon
// beschrijft ("62-jarige", "zwangere", "kind"); hooguit één zo'n aanwijzing per casus.
import type { Rng } from '../../../lib/questions'
import { shuffle } from '../../../lib/questions'
import { docentVan, sectieVoor } from '../inhoud'
import type { Fiche } from '../types'
import { kies, tussen, type Element, type GenOptie, type Generator, type Opgave } from './types'

export type Aanwijzing = { tekst: string; wijstNaar: string; uitleg: string }
export type FicheVol = Fiche & {
  profiel?: { leeftijd: number[]; geslacht: string }
  kliniek?: string[]
  eersteOnderzoek?: string
  diagnose?: string
  behandeling?: { situatie: string; keuze: string }[]
  nietDoen?: string[]
  drempels?: string[]
  aanwijzingen?: Aanwijzing[]
  figuren?: string[]
  secties?: { hoofdstuk: number; kop: string }[]
}

const STOP = new Set(['bij', 'met', 'voor', 'naar', 'door', 'later', 'meteen', 'eerst', 'geen', 'niet', 'enkel', 'altijd', 'zonder', 'onder', 'over', 'tegen', 'binnen', 'daarna', 'dan', 'eventueel', 'zeker', 'vroeg', 'snel', 'naargelang', 'indien', 'andere', 'oorzaak', 'behandeling', 'behandelen', 'stoppen', 'starten', 'opvolging', 'ondersteunend', 'supportief'])
const klein = (t: string) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const woordIn = (tekst: string, woord: string) => {
  const w = klein(woord).trim()
  if (w.length < 2) return false
  // korte afkortingen (HCC, PBC, AIH) alleen als heel woord
  if (w.length <= 5) return new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`).test(klein(tekst))
  return klein(tekst).includes(w)
}
/** woorden die niets verklappen (te algemeen om een antwoord weg te geven) */
const ALGEMEEN = new Set(['acute', 'acuut', 'chron', 'ziekt', 'klacht', 'patie', 'jarig', 'eerst', 'tweed', 'grote', 'groot', 'klein', 'meest', 'vaak', 'zonde', 'tijde', 'allee', 'behan', 'thera', 'typis', 'ernst', 'beeld', 'zelde', 'dagen', 'weken', 'maand', 'jaren', 'altij', 'norma', 'verho', 'verla', 'links', 'recht', 'boven', 'onder', 'pijn', 'aanwe', 'afwez', 'lange', 'korte', 'nadie', 'daarn', 'beide', 'andere'])
/** sleutelwoorden: woorden van minstens 5 letters, genormaliseerd tot hun eerste 5 letters (corticoïden ~ corticosteroïden) */
export const sleutelwoorden = (t: string) =>
  new Set(klein(t).split(/[^a-z]+/).filter((w) => w.length >= 5).map((w) => w.slice(0, 5)).filter((w) => !ALGEMEEN.has(w)))
/** deelt de aanwijzing een sleutelwoord met het antwoord? */
export const deeltSleutel = (a: string, antwoord: string) => {
  const s = sleutelwoorden(antwoord)
  return [...sleutelwoorden(a)].some((w) => s.has(w))
}
/** beschrijft de aanwijzing zelf een persoon (leeftijd, geslacht, zwangerschap, kind)? */
export const beschrijftPersoon = (t: string) =>
  /\b\d{1,3}[- ]?jarige|\b\d{1,3} jaar\b|(^|[^a-zà-ÿ])(vrouw|man|meisje|jongen|zwangere|baby|kind|kinderen|pasgeborene|zuigeling|tiener|bejaarde|oudere|adolescent)([^a-zà-ÿ]|$)/i.test(t)

/** namen die in een casus niet mogen voorkomen */
export const namenVan = (f: Fiche) => [f.naam, ...f.synoniemen, f.id.replace(/-/g, ' ')]
export const verklapt = (tekst: string, f: Fiche) => namenVan(f).some((n) => woordIn(tekst, n))

/** hoofdstuk + docent + sectie waar de fiche thuishoort */
export function plaatsVan(f: FicheVol) {
  const s = f.secties?.[0]
  const nr = s?.hoofdstuk ?? f.hoofdstukken[0] ?? 0
  return { nr, docent: docentVan(nr), sectie: f.sectieIds[0] ?? (s ? sectieVoor(s.hoofdstuk, s.kop) : '') }
}

/** situatie uit de fiche als bijzin: "standaard" of "behandeling" zegt niets en valt weg, "eerst" wordt "als eerste stap" */
const SITUATIE: Record<string, string> = {
  standaard: '', behandeling: '', algemeen: '', altijd: '', klachten: '', medicatie: '', medicamenteus: '', ziekte: '', therapie: '',
  eerst: ' als eerste stap', daarna: ' als volgende stap', nadien: ' als volgende stap', preventie: ' ter preventie', controle: ' bij de opvolging',
  opvolging: ' bij de opvolging', surveillance: ' bij de opvolging', ernstig: ' bij een ernstige vorm', mild: ' bij een milde vorm', acuut: ' in de acute fase',
  symptomatisch: ' voor de klachten', onderhoud: ' als onderhoud', herstel: ' na herstel', zelden: ' in zeldzame gevallen',
}
export function situatieZin(situatie: string) {
  const t = (situatie ?? '').trim()
  if (!t) return ''
  const k = t.toLowerCase()
  if (k in SITUATIE) return SITUATIE[k]
  if (/^(bij|na|in|als|voor|tijdens|ter|zonder|met)\b/i.test(t)) return ` ${t}`
  return ` bij ${t}`
}

export function maakCasusmotor(fiches: FicheVol[]) {
  const perId = new Map(fiches.map((f) => [f.id, f]))
  /** alle aanwijzingen per diagnose, over alle fiches heen (ook contrastaanwijzingen uit een buurfiche) */
  const wijzers = new Map<string, Aanwijzing[]>()
  for (const f of fiches)
    for (const a of f.aanwijzingen ?? []) {
      if (!perId.has(a.wijstNaar)) continue
      const lijst = wijzers.get(a.wijstNaar) ?? []
      if (!lijst.some((x) => x.tekst === a.tekst)) lijst.push(a)
      wijzers.set(a.wijstNaar, lijst)
    }
  const bruikbaar = (f: FicheVol) => (wijzers.get(f.id) ?? []).filter((a) => !verklapt(a.tekst, f))
  /** aanwijzingen die ook het gevraagde antwoord niet verklappen */
  const bruikbaarVoor = (f: FicheVol, antwoord: string) => bruikbaar(f).filter((a) => !deeltSleutel(a.tekst, antwoord))
  /** hoeveel aanwijzingen kunnen samen in één casus (hooguit één die zelf een persoon beschrijft) */
  const kiesbaar = (lijst: Aanwijzing[]) => lijst.filter((a) => !beschrijftPersoon(a.tekst)).length + (lijst.some((a) => beschrijftPersoon(a.tekst)) ? 1 : 0)
  const diagnoseTekst = (f: FicheVol) => namenVan(f).join(' ')

  /** buren: eerst dezelfde familie, dan hetzelfde orgaan; nooit een fiche waarvan de naam een synoniem is */
  function buren(f: FicheVol): FicheVol[] {
    const eigen = new Set(namenVan(f).map(klein))
    const ok = (g: FicheVol) => g.id !== f.id && !eigen.has(klein(g.naam))
    const fam = fiches.filter((g) => ok(g) && g.familie.some((x) => f.familie.includes(x)))
    const orgaan = fiches.filter((g) => ok(g) && !fam.includes(g) && g.orgaan === f.orgaan)
    return [...fam, ...orgaan]
  }

  /** "Man van 54 jaar", "Meisje van 7 jaar", "Zuigeling"; nooit 0 jaar */
  function persoon(f: FicheVol, rng: Rng): string | null {
    const p = f.profiel
    if (!p || p.leeftijd.length !== 2) return null
    const [lo, hi] = p.leeftijd
    if (hi <= 1) return 'Zuigeling'
    const jaar = tussen(Math.max(1, lo), hi, rng)
    const wie = jaar < 16 ? (p.geslacht === 'm' ? 'Jongen' : p.geslacht === 'v' ? 'Meisje' : 'Kind') : p.geslacht === 'm' ? 'Man' : p.geslacht === 'v' ? 'Vrouw' : 'Patiënt'
    return `${wie} van ${jaar} jaar`
  }

  function elementen(f: FicheVol, rng: Rng, antwoord: string): Element[] {
    const lijst = bruikbaarVoor(f, antwoord)
    const n = Math.min(3, Math.max(2, Math.ceil(kiesbaar(lijst) / 2)))
    const aw: Aanwijzing[] = []
    for (const a of shuffle(lijst, rng)) {
      if (aw.length >= n) break
      if (beschrijftPersoon(a.tekst) && aw.some((x) => beschrijftPersoon(x.tekst))) continue
      aw.push(a)
    }
    const uit: Element[] = []
    const wie = aw.some((a) => beschrijftPersoon(a.tekst)) ? null : persoon(f, rng)
    if (wie) uit.push({ tekst: wie })
    for (const a of aw) uit.push({ tekst: a.tekst, beslissend: true, uitleg: a.uitleg })
    return uit
  }

  const sleutel = (t: string) => klein(t).replace(/[^a-z0-9]+/g, ' ').trim()
  /** past de tekst (bijna letterlijk) bij iets in de eigen fiche? dan is ze geen eerlijke afleider */
  const inFiche = (f: FicheVol, t: string) => sleutel(JSON.stringify(f)).includes(sleutel(t))
  /** deelt de tekst een vakwoord met het eigen beleid (onderzoek, diagnose, behandeling, niet doen)? dan kan ze
   *  ook hier kloppen (bv. "ERCP …" bij cholangitis) en is ze geen eerlijke afleider */
  const beleidVan = (f: FicheVol) => new Set(sleutel([f.eersteOnderzoek ?? '', f.diagnose ?? '', ...(f.behandeling ?? []).map((x) => x.keuze), ...(f.nietDoen ?? [])].join(' ')).split(' '))
  const deeltVakwoord = (f: FicheVol, t: string) => {
    const eigen = beleidVan(f)
    return sleutel(t).split(' ').some((w) => w.length >= 4 && !STOP.has(w) && eigen.has(w))
  }
  const eerlijk = (f: FicheVol, t: string) => t.length >= 12 && !inFiche(f, t) && !deeltVakwoord(f, t)

  function opgave(f: FicheVol, gen: string, vraag: string, opties: GenOptie[], uitleg: string, rng: Rng, el: Element[] | string): Opgave {
    const { sectie } = plaatsVan(f)
    return { gen, titel: 'Casus', elementen: typeof el === 'string' ? elementen(f, rng, el) : el, vraag, opties: shuffle(opties, rng), uitleg, sectie, bron: `Ziektefiche “${f.naam}” (${f.bron})` }
  }

  const generatoren: Generator[] = []
  const basis = (f: FicheVol) => {
    const { nr, docent, sectie } = plaatsVan(f)
    return { nr, docent, sectie, concept: f.id, fiche: f.id, beeld: false, teControleren: !!f.teControleren }
  }

  for (const f of fiches) {
    if (kiesbaar(bruikbaar(f)) < 2) continue
    const b = buren(f)

    // 1. diagnose
    if (b.length >= 3 && kiesbaar(bruikbaarVoor(f, diagnoseTekst(f))) >= 2)
      generatoren.push({
        ...basis(f), id: `casus:diagnose:${f.id}`, naam: `Casus: diagnose (${f.naam})`, vaardigheid: 'diagnose',
        maak: (rng) => {
          const fam = b.filter((g) => g.familie.some((x) => f.familie.includes(x)))
          const afl = shuffle(fam.length >= 3 ? fam : b, rng).slice(0, 3)
          const opties: GenOptie[] = [
            { id: f.id, tekst: f.naam, juist: true, waarom: 'De doorslaggevende elementen wijzen hiernaar.' },
            ...afl.map((g) => {
              const kenmerk = bruikbaar(g)[0]?.tekst ?? g.kliniek?.[0] ?? ''
              return { id: g.id, tekst: g.naam, juist: false, waarom: kenmerk ? `Bij ${g.naam} verwacht je eerder: ${kenmerk}.` : `${g.naam} hoort bij dezelfde differentiaal, maar de elementen wijzen niet hierheen.` }
            }),
          ]
          return opgave(f, `casus:diagnose:${f.id}`, 'Wat is de meest waarschijnlijke diagnose?', opties, f.diagnose ? `Diagnose: ${f.diagnose}` : '', rng, diagnoseTekst(f))
        },
      })

    // 2. eerste onderzoek
    if (f.eersteOnderzoek && kiesbaar(bruikbaarVoor(f, f.eersteOnderzoek)) >= 2) {
      const andere = (lijst: FicheVol[]) => {
        const gezien = new Set([sleutel(f.eersteOnderzoek!)])
        const uit: FicheVol[] = []
        for (const g of lijst) {
          const s = g.eersteOnderzoek ? sleutel(g.eersteOnderzoek) : ''
          if (!s || gezien.has(s) || !eerlijk(f, g.eersteOnderzoek!)) continue
          gezien.add(s)
          uit.push(g)
        }
        return uit
      }
      const kandidaten = andere([...b, ...fiches.filter((g) => !b.includes(g) && g.id !== f.id)])
      if (kandidaten.length >= 3)
        generatoren.push({
          ...basis(f), id: `casus:onderzoek:${f.id}`, naam: `Casus: eerste onderzoek (${f.naam})`, vaardigheid: 'onderzoek',
          maak: (rng) => {
            const fam = kandidaten.filter((g) => b.includes(g))
            const afl = [...shuffle(fam, rng), ...shuffle(kandidaten.filter((g) => !fam.includes(g)), rng)].slice(0, 3)
            const opties: GenOptie[] = [
              { id: `eo:${f.id}`, tekst: f.eersteOnderzoek!, juist: true, waarom: `Het eerste onderzoek bij ${f.naam}.` },
              ...afl.map((g) => ({ id: `eo:${g.id}`, tekst: g.eersteOnderzoek!, juist: false, waarom: `Dat is het eerste onderzoek bij ${g.naam}, niet hier.` })),
            ]
            return opgave(f, `casus:onderzoek:${f.id}`, 'Wat is het eerste onderzoek?', opties, `De diagnose is ${f.naam}.`, rng, f.eersteOnderzoek!)
          },
        })
    }

    // 3. behandeling: afleiders alleen uit dezelfde familie of hetzelfde orgaan (de echte differentiaal)
    // de casus mag geen enkele behandeling van deze fiche beschrijven (ook niet die van een andere situatie, bv. "groot
    // defect … progressief gesloten" naast de vraag over een klein defect)
    const alleBeh = (x: { keuze: string; situatie: string }) => [x.situatie, ...(f.behandeling ?? []).map((y) => y.keuze)].join(' ')
    const beh = (f.behandeling ?? []).filter((x) => x.keuze && kiesbaar(bruikbaarVoor(f, alleBeh(x))) >= 2)
    if (beh.length) {
      const pool: { g: FicheVol; keuze: string; situatie: string }[] = []
      const gezien = new Set((f.behandeling ?? []).map((x) => sleutel(x.keuze)))
      for (const g of b)
        for (const x of g.behandeling ?? []) {
          const s = sleutel(x.keuze)
          if (!x.keuze || gezien.has(s) || !eerlijk(f, x.keuze)) continue
          gezien.add(s)
          pool.push({ g, keuze: x.keuze, situatie: x.situatie })
        }
      if (new Set(pool.map((x) => x.g.id)).size >= 3)
        generatoren.push({
          ...basis(f), id: `casus:behandeling:${f.id}`, naam: `Casus: behandeling (${f.naam})`, vaardigheid: 'behandeling',
          maak: (rng) => {
            const doel = kies(beh, rng)
            const fam = pool.filter((x) => x.g.familie.some((y) => f.familie.includes(y)))
            const afl: typeof pool = []
            for (const x of [...shuffle(fam, rng), ...shuffle(pool.filter((y) => !fam.includes(y)), rng)]) if (afl.length < 3 && !afl.some((y) => y.g.id === x.g.id)) afl.push(x)
            const sit = situatieZin(doel.situatie)
            const opties: GenOptie[] = [
              { id: `beh:${f.id}`, tekst: doel.keuze, juist: true, waarom: `De behandeling bij ${f.naam}${sit}.` },
              ...afl.map((x) => ({ id: `beh:${x.g.id}`, tekst: x.keuze, juist: false, waarom: `Dat is de behandeling bij ${x.g.naam}${situatieZin(x.situatie)}.` })),
            ]
            return opgave(f, `casus:behandeling:${f.id}`, `De diagnose is ${f.naam}. Wat is de behandeling${sit}?`, opties, '', rng, alleBeh(doel))
          },
        })
    }

    // 4. zeker niet: kaart met zelfbeoordeling (een "geen X"-regel laat zich niet eerlijk tot afleiders omvormen)
    if ((f.nietDoen ?? []).length)
      generatoren.push({
        ...basis(f), id: `casus:niet:${f.id}`, naam: `Wat doe je zeker NIET (${f.naam})`, vaardigheid: 'niet',
        maak: (rng) => {
          const el: Element[] = [{ tekst: `Diagnose: ${f.naam}`, beslissend: true, uitleg: 'de regels hieronder gelden voor deze diagnose' }]
          return opgave(f, `casus:niet:${f.id}`, 'Wat doe je hier zeker NIET? Denk na en toon dan het antwoord.', [], (f.nietDoen ?? []).map((x) => `• ${x}`).join('\n'), rng, el)
        },
      })
  }
  return { generatoren, bruikbaar, bruikbaarVoor, buren, wijzers }
}
