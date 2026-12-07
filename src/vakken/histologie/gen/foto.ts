// Fotogeneratoren: "wat is dit?", structuur aanduiden, functie, combinaties, techniek op foto
// en lookalike-duels. Alle namen en uitleg komen uit weefsels.ts en structuren.ts.
import { kans, kies, neem } from '../../celbiologie/basis'
import { shuffle, type Rng } from '../../../lib/questions'
import { STRUCTUREN, STRUCTUUR } from '../data/structuren'
import { WEEFSEL, WEEFSELS, naamVan } from '../data/weefsels'
import { EERSTE_VRAGEN } from '../data/kijkwijzer'
import type { Generator, HoofdstukNr, Moeilijkheid, Opgave, Optie, Preparaat, Weefsel } from '../types'
import { PREPARATEN, herkenbaar, maakBeeld, markerVoor, metStructuur } from './beeld'

// ---------- persoonlijke verwarringen ----------
// gevuld uit het logboek (zie opslag.ts); de generatoren zetten die afleiders vooraan
const verwarringen = new Map<string, string[]>()
export function zetVerwarringen(paren: [juist: string, gekozen: string][]) {
  verwarringen.clear()
  for (const [juist, gekozen] of paren) {
    const l = verwarringen.get(juist) ?? []
    if (!l.includes(gekozen)) verwarringen.set(juist, [...l, gekozen])
  }
}

const TECHNIEKGROEPEN = new Set(['biopsie', 'kleuring', 'ihc', 'artefact'])
/** Paren die op dezelfde foto allebei verdedigbaar zijn: nooit samen als optie. */
const DUBBELZINNIG: [string, string][] = [
  ['basale-membraan-nier', 'bw-reticulair'],
  ['slijmbekercellen', 'epitheel-eenlagig-cilindrisch'],
  ['slijmbekercellen', 'epitheel-pseudomeerlagig'],
  ['neuron', 'zn-cortex'],
  ['bot-fibreus', 'bot-endesmaal'],
  ['periost-bot', 'bot-compact'],
]
const dubbelzinnig = (a: string, b: string) => DUBBELZINNIG.some(([x, y]) => (x === a && y === b) || (x === b && y === a))
const isEM = (id: string) => id.startsWith('em-')

const vanZelfdeSoort = (a: Weefsel, b: Weefsel) =>
  TECHNIEKGROEPEN.has(a.groep) || TECHNIEKGROEPEN.has(b.groep) ? a.groep === b.groep : isEM(a.id) === isEM(b.id) && b.groep !== 'em' && b.groep !== 'werkzitting'

/** Drie afleiders: eigen verwarringen, lookalikes, dezelfde familie, hetzelfde hoofdstuk, de rest. */
export function afleiders(w: Weefsel, rng: Rng, m: Moeilijkheid): Weefsel[] {
  const mag = (x?: Weefsel): x is Weefsel => !!x && x.id !== w.id && vanZelfdeSoort(w, x) && !dubbelzinnig(w.id, x.id)
  const op = (ids: string[]) => shuffle(ids.map((i) => WEEFSEL.get(i)).filter(mag), rng)
  const familie = shuffle(WEEFSELS.filter((x) => x.groep === w.groep && mag(x)), rng)
  const hoofdstuk = shuffle(WEEFSELS.filter((x) => x.hoofdstuk === w.hoofdstuk && mag(x)), rng)
  const rest = shuffle(WEEFSELS.filter(mag), rng)
  const eigen = op(verwarringen.get(w.id) ?? [])
  const lijkt = op(w.lijktOp ?? [])
  // op basisniveau mag er meer uit de brede familie komen
  const volgorde = m === 1 ? [...eigen, ...lijkt.slice(0, 1), ...hoofdstuk, ...familie, ...rest] : [...eigen, ...lijkt, ...familie, ...hoofdstuk, ...rest]
  return [...new Set(volgorde)].slice(0, 3)
}

const kenmerkZin = (w: Weefsel) => w.kenmerken[0].replace(/\.$/, '')
const hint = (w: Weefsel) => `Dit zou ${w.naam.toLowerCase()} zijn als je dit zag: ${kenmerkZin(w).toLowerCase()}.`

const fotoOpties = (juist: Weefsel, fout: Weefsel[], soort = 'w'): Optie[] => [
  { tekst: juist.naam, juist: true },
  ...fout.map((f) => ({ tekst: f.naam, waarom: hint(f), mis: `${soort}:${juist.id}|${f.id}` })),
]

const uitlegWeefsel = (w: Weefsel) => [`Dit is: ${w.naam}.`, ...w.kenmerken.map((k) => `• ${k}`), ...(w.voorkomen ? [`Voorkomen: ${w.voorkomen}.`] : [])]

const bronPrep = (p: Preparaat) => `${p.bron}${p.kleuring ? ` (${p.kleuring})` : ''}`

const VRAAG_HERKEN: Record<string, string[]> = {
  biopsie: ['Welk soort staal of preparaat is dit?'],
  kleuring: ['Welke kleuring is gebruikt?'],
  ihc: ['Immunohistochemie: welk aankleuringspatroon zie je?'],
  artefact: ['Welk artefact zie je?'],
}

function herkenOpgave(w: Weefsel, p: Preparaat, rng: Rng, m: Moeilijkheid): Opgave {
  const vraag = kies(VRAAG_HERKEN[w.groep] ?? ['Wat zie je op deze foto?', 'Welk weefsel of welke structuur is dit?', 'Herken dit preparaat.'], rng)
  return {
    vorm: 'mc',
    vraag,
    sub: m === 1 && !TECHNIEKGROEPEN.has(w.groep) ? `Kijkwijzer: ${kies(EERSTE_VRAGEN.slice(2), rng)}` : undefined,
    // staalname en artefacten herken je aan het geheel: niet uitsnijden
    beelden: [maakBeeld(p, rng, { moeilijkheid: w.groep === 'biopsie' || w.groep === 'artefact' ? 1 : m, houd: p.structuren.length ? [p.structuren[0]] : [] })],
    opties: [
      ...fotoOpties(w, afleiders(w, rng, m)),
      // er bestaan maar drie aankleuringspatronen: de vierde keuze is "geen immunohistochemie"
      ...(w.groep === 'ihc' ? [{ tekst: 'Geen immunohistochemie: een gewone H&E-kleuring', waarom: 'De bruine neerslag (DAB) toont dat er een antistof gebonden is; H&E is roze en paars.' }] : []),
    ],
    uitleg: [...uitlegWeefsel(w), `Foto: ${bronPrep(p)}.`],
    sectie: w.sectie,
    teControleren: p.teControleren,
  }
}

const herkenWeefsels = WEEFSELS.filter((w) => w.groep !== 'werkzitting' && w.groep !== 'em' && herkenbaar(w.id).length > 0)

const KLASSIEK_HERKEN = new Set([
  'klier-muceus', 'klier-sereus', 'epitheel-overgang', 'epitheel-pseudomeerlagig', 'epitheel-meerlagig-plaveisel', 'kraakbeen-hyalien',
  'bw-reticulair', 'vet-wit', 'spier-skelet', 'spier-hart', 'bot-compact', 'ganglion', 'ihc-kern', 'ihc-cytoplasma', 'slijmbekercellen',
])

const herkenGeneratoren: Generator[] = herkenWeefsels.map((w) => ({
  id: `hs:gen:herken:${w.id}`,
  titel: 'Herkennen',
  hoofdstuk: w.hoofdstuk as HoofdstukNr,
  vaardigheid: TECHNIEKGROEPEN.has(w.groep) ? 'techniek' : 'herkennen',
  sectie: w.sectie,
  bron: w.bron,
  foto: true,
  klassieker: KLASSIEK_HERKEN.has(w.id),
  maak: (rng, m) => herkenOpgave(w, kies(herkenbaar(w.id), rng), rng, m),
}))

// ---------- structuur aanduiden ----------
/** Structuren die op dezelfde pijl allebei juist kunnen zijn. */
const ZELFDE: string[][] = [
  ['glad-spier', 'glad-spier-overlangs', 'glad-spier-dwars', 'kern-glad'],
  ['skeletspier', 'skeletspiervezel', 'skeletspier-overlangs', 'skeletspier-dwars', 'kern-perifeer'],
  ['zenuw', 'zenuw-overlangs-s', 'zenuw-dwars-s', 'zenuwvezels'],
  ['ganglion-s', 'ganglioncel'],
  ['muceuze-klier', 'acinus-muceus', 'exocriene-klier'],
  ['slijmbekercel', 'exocriene-klier'],
  ['chondrocyt', 'chondroplast'],
  ['hyalien-kraakbeen', 'kraakbeenmatrix', 'territoriale-matrix'],
  ['hyalien-kraakbeen', 'kraakbeenmatrix', 'interterritoriale-matrix'],
  ['osteoplast', 'osteocyt'],
  ['beenmatrix', 'osseine'],
  ['beenmatrix', 'osteoid'],
  ['beenmatrix', 'trabekel'],
  ['osteon', 'havers'],
  ['microvilli', 'borstelzoom'],
  ['dens-bindweefsel', 'collageen'],
  ['losmazig-bindweefsel', 'collageen'],
  ['plaveiselepitheel', 'kern-basaal'],
  ['urotheel', 'parapluucel'],
  ['fibroblast', 'fibrocyt'],
  ['centraal-kanaal', 'lumen'],
  ['bloedvat', 'lumen'],
  ['havers', 'lumen'],
  ['afvoergang', 'lumen'],
  ['cytoplasma', 'vacuolair-cytoplasma'],
  ['cytoplasma', 'granulair-cytoplasma'],
  ['neuron', 'piramidale-cel'],
  ['neuron', 'purkinje'],
  ['neuron', 'ganglioncel'],
  ['kern', 'kern-basaal'],
  ['kern', 'kern-perifeer'],
  ['kern', 'kern-centraal'],
  ['kern', 'kern-glad'],
  ['kern', 'gliakern'],
  ['kern', 'schwanncel-kern'],
  ['kern', 'kern-adipocyt'],
]
const zelfde = (a: string, b: string) => ZELFDE.some((g) => g.includes(a) && g.includes(b))

function structuurAfleiders(id: string, p: Preparaat, rng: Rng): string[] {
  const s = STRUCTUUR.get(id)!
  const mag = (x: string) => x !== id && STRUCTUUR.has(x) && !zelfde(id, x)
  const volgorde = [
    ...shuffle(verwarringen.get(id) ?? [], rng),
    ...shuffle(s.verwar ?? [], rng),
    ...shuffle(p.structuren.map((x) => x.id), rng),
    ...shuffle(STRUCTUREN.filter((x) => x.sectie === s.sectie).map((x) => x.id), rng),
    ...shuffle(STRUCTUREN.filter((x) => x.hoofdstuk === s.hoofdstuk).map((x) => x.id), rng),
    // heel kleine hoofdstukken (H3): vul aan met oppervlaktestructuren van het epitheel
    ...shuffle(STRUCTUREN.filter((x) => x.hoofdstuk === 4).map((x) => x.id), rng),
  ].filter(mag)
  const uit: string[] = []
  for (const x of volgorde) {
    if (uit.length >= 3) break
    if (!uit.includes(x) && !uit.some((y) => zelfde(x, y))) uit.push(x)
  }
  return uit
}

const structuren = STRUCTUREN.filter((s) => metStructuur(s.id).length > 0)
const naamS = (id: string) => STRUCTUUR.get(id)!.naam
const KLASSIEK_STRUCTUUR = new Set(['havers', 'territoriale-matrix', 'fibroblast', 'myeline', 'slijmbekercel', 'perichondrium', 'osteoclast', 'endomysium', 'intercalaire-schijf', 'ganglioncel', 'howship'])

const structuurGeneratoren: Generator[] = structuren.map((s) => ({
  id: `hs:gen:str:${s.id}`,
  titel: 'Structuur aanduiden',
  hoofdstuk: s.hoofdstuk,
  vaardigheid: 'structuur',
  sectie: s.sectie,
  foto: true,
  klassieker: KLASSIEK_STRUCTUUR.has(s.id),
  maak: (rng, m) => {
    const p = kies(metStructuur(s.id), rng)
    return {
      vorm: 'mc',
      vraag: kies(['Wat duidt de pijl aan?', 'Welke structuur is aangeduid?'], rng),
      beelden: [maakBeeld(p, rng, { moeilijkheid: m, markers: [markerVoor(p, s.id, rng)] })],
      opties: [
        { tekst: s.naam, juist: true },
        ...structuurAfleiders(s.id, p, rng).map((x) => ({ tekst: naamS(x), waarom: STRUCTUUR.get(x)!.uitleg, mis: `s:${s.id}|${x}` })),
      ],
      uitleg: [`${s.naam}: ${s.uitleg}`, ...(s.functie ? [`Functie: ${s.functie}.`] : []), `Foto: ${bronPrep(p)}.`],
      teControleren: p.labelsGeschat ? 'De plaats van de pijl is geschat; controleer ze in de labeleditor.' : p.teControleren,
    }
  },
}))

// ---------- functie van het aangeduide ----------
const metFunctie = structuren.filter((s) => s.functie)
const functieGeneratoren: Generator[] = metFunctie.map((s) => ({
  id: `hs:gen:fn:${s.id}`,
  titel: 'Wat doet dit?',
  hoofdstuk: s.hoofdstuk,
  vaardigheid: 'structuur',
  sectie: s.sectie,
  foto: true,
  maak: (rng, m) => {
    const p = kies(metStructuur(s.id), rng)
    const gezien = new Set([s.functie!])
    const fout: Optie[] = []
    const kandidaten = [...shuffle(s.verwar ?? [], rng), ...shuffle(p.structuren.map((x) => x.id), rng), ...shuffle(metFunctie.filter((x) => x.hoofdstuk === s.hoofdstuk).map((x) => x.id), rng), ...shuffle(metFunctie.map((x) => x.id), rng)]
    for (const id of kandidaten) {
      const x = STRUCTUUR.get(id)
      if (fout.length >= 3) break
      if (!x?.functie || gezien.has(x.functie) || zelfde(s.id, x.id)) continue
      gezien.add(x.functie)
      fout.push({ tekst: x.functie, waarom: `Dat is de functie van: ${x.naam.toLowerCase()}.` })
    }
    return {
      vorm: 'mc',
      vraag: kies(['Wat is de functie van wat de pijl aanduidt?', 'Waarvoor dient de aangeduide structuur?'], rng),
      beelden: [maakBeeld(p, rng, { moeilijkheid: m, markers: [markerVoor(p, s.id, rng)] })],
      opties: [{ tekst: s.functie!, juist: true }, ...fout],
      uitleg: [`Aangeduid: ${s.naam}. ${s.uitleg}`, `Functie: ${s.functie}.`],
    }
  },
}))

// ---------- combinaties ----------
const LETTERS = ['A', 'B', 'C']
function combiBeelden(prep: Preparaat, rng: Rng) {
  // drie verschillende structuren, ver genoeg uit elkaar om de pijlen te onderscheiden
  const gekozen: { id: string; x: number; y: number }[] = []
  for (const s of shuffle(prep.structuren, rng)) {
    if (gekozen.length >= 3) break
    if (!STRUCTUUR.has(s.id) || gekozen.some((g) => g.id === s.id || zelfde(g.id, s.id) || Math.hypot(g.x - s.x, g.y - s.y) < 0.12)) continue
    gekozen.push(s)
  }
  return gekozen
}
const geschikt = (p: Preparaat) => {
  const ids = [...new Set(p.structuren.map((s) => s.id))]
  // minstens drie onderscheidbare, ver genoeg uit elkaar liggende structuren in élke trekking
  return ids.length >= 3 && combiBeelden(p, () => 0.0).length >= 3 && combiBeelden(p, () => 0.999).length >= 3
}

function combiOpgave(preps: Preparaat[], rng: Rng, m: Moeilijkheid): Opgave {
  let p = kies(preps, rng)
  let k = combiBeelden(p, rng)
  for (let i = 0; i < 20 && k.length < 3; i++) {
    p = kies(preps, rng)
    k = combiBeelden(p, rng)
  }
  const ids = k.map((x) => x.id)
  const toon = (a: string[]) => a.map((id, i) => `${LETTERS[i]} = ${naamS(id)}`).join(' · ')
  const gezien = new Set([toon(ids)])
  const fout: Optie[] = []
  for (let i = 0; i < 60 && fout.length < 3; i++) {
    const c = [...ids]
    const plek = Math.floor(rng() * c.length)
    if (kans(0.4, rng)) {
      const ander = (plek + 1) % c.length
      ;[c[plek], c[ander]] = [c[ander], c[plek]]
    } else {
      const vervang = structuurAfleiders(c[plek], p, rng).filter((x) => !c.includes(x))
      if (vervang.length) c[plek] = kies(vervang, rng)
    }
    if (gezien.has(toon(c))) continue
    gezien.add(toon(c))
    fout.push({ tekst: toon(c), waarom: 'Fout bij ' + c.map((id, j) => (id === ids[j] ? '' : LETTERS[j])).filter(Boolean).join(' en ') + '.' })
  }
  return {
    vorm: 'mc',
    vraag: 'Welke combinatie van aanduidingen is juist?',
    beelden: [maakBeeld(p, rng, { moeilijkheid: m === 3 ? 2 : m, markers: k.map((x, i) => ({ x: x.x, y: x.y, label: LETTERS[i] })) })],
    opties: [{ tekst: toon(ids), juist: true }, ...fout],
    uitleg: [...ids.map((id, i) => `${LETTERS[i]}: ${naamS(id)} — ${STRUCTUUR.get(id)!.uitleg}`), `Foto: ${bronPrep(p)}.`],
  }
}

const combiGeneratoren: Generator[] = [0, 1, 4, 5, 6, 7, 8, 9].flatMap((h) => {
  const preps = PREPARATEN.filter((p) => p.hoofdstuk === h && geschikt(p))
  if (!preps.length) return []
  return [
    {
      id: `hs:gen:combi:${h || 'wz'}`,
      titel: h ? `Combinaties H${h}` : 'Combinaties werkzitting',
      hoofdstuk: (h || 6) as HoofdstukNr,
      vaardigheid: 'structuur' as const,
      sectie: WEEFSEL.get(preps[0].weefsel)!.sectie,
      foto: true,
      maak: (rng: Rng, m: Moeilijkheid) => combiOpgave(preps, rng, m),
    },
  ]
})

// ---------- techniek op foto ----------
const fotoVan = (weefsels: string[]) => PREPARATEN.filter((p) => weefsels.includes(p.weefsel) && p.herken !== false)

const techniekFoto: Generator[] = [
  {
    id: 'hs:gen:foto:ihc', titel: 'Wat is aangetoond?', hoofdstuk: 1, vaardigheid: 'techniek', sectie: 'hs1-immunohistochemie', bron: 'H1 dia 87–91', foto: true, klassieker: true,
    maak: (rng, m) => {
      const p = kies(fotoVan(['ihc-kern', 'ihc-membraan', 'ihc-cytoplasma']), rng)
      const doel: Record<string, string> = { 'ihc-kern': 'Een nucleair eiwit', 'ihc-membraan': 'Een membraaneiwit', 'ihc-cytoplasma': 'Een cytoplasmatisch eiwit' }
      const waarom: Record<string, string> = { 'ihc-kern': 'Dan zouden enkel de kernen bruin zijn.', 'ihc-membraan': 'Dan zou je bruine celranden zien (honingraat).', 'ihc-cytoplasma': 'Dan zou het cytoplasma bruin zijn met uitgespaarde kernen.' }
      return {
        vorm: 'mc',
        vraag: 'Deze coupe is gekleurd met immunohistochemie (DAB). Wat is aangetoond?',
        beelden: [maakBeeld(p, rng, { moeilijkheid: m })],
        opties: [
          { tekst: doel[p.weefsel], juist: true },
          ...Object.keys(doel).filter((k) => k !== p.weefsel).map((k) => ({ tekst: doel[k], waarom: waarom[k], mis: `w:${p.weefsel}|${k}` })),
          { tekst: kies(['Een DNA-sequentie', 'Een RNA-sequentie'], rng), waarom: 'DNA en RNA toon je met in situ hybridisatie, niet met antistoffen.' },
        ],
        uitleg: [...uitlegWeefsel(WEEFSEL.get(p.weefsel)!), `Foto: ${bronPrep(p)}.`],
      }
    },
  },
  {
    id: 'hs:gen:foto:microscoop', titel: 'LM, TEM of SEM?', hoofdstuk: 1, vaardigheid: 'techniek', sectie: 'hs1-elektronenmicroscopie', bron: 'H1 dia 100–104', foto: true, klassieker: true,
    maak: (rng, m) => {
      const soort = kies(['tem', 'sem', 'lm'] as const, rng)
      const preps =
        soort === 'sem' ? fotoVan(['sem-beeld']) : soort === 'tem' ? PREPARATEN.filter((p) => p.weefsel === 'tem-beeld' || isEM(p.weefsel)) : fotoVan(['kraakbeen-hyalien', 'klier-sereus', 'epitheel-eenlagig-cilindrisch', 'spier-skelet', 'ganglion', 'vet-wit'])
      const p = kies(preps, rng)
      const naam = { tem: 'Transmissie-elektronenmicroscopie', sem: 'Scanning-elektronenmicroscopie', lm: 'Lichtmicroscopie' }
      const waarom = { tem: 'TEM geeft een zwart-wit doorsnede met zeer fijne details.', sem: 'SEM geeft een driedimensionaal beeld van een oppervlak.', lm: 'Een lichtmicroscopisch beeld van een gekleurde coupe is in kleur en toont geen membraandetails.' }
      return {
        vorm: 'mc',
        vraag: 'Met welke techniek is dit beeld gemaakt?',
        beelden: [maakBeeld(p, rng, { moeilijkheid: m === 3 ? 2 : m })],
        opties: [
          { tekst: naam[soort], juist: true },
          ...(['tem', 'sem', 'lm'] as const).filter((k) => k !== soort).map((k) => ({ tekst: naam[k], waarom: waarom[k] })),
          { tekst: 'Fluorescentiemicroscopie', waarom: 'Dan zie je oplichtende structuren op een donkere achtergrond.' },
        ],
        uitleg: [waarom[soort], `Foto: ${bronPrep(p)}.`],
        sectie: 'hs1-elektronenmicroscopie',
      }
    },
  },
  {
    id: 'hs:gen:foto:leeg', titel: 'Waarom is dit wit?', hoofdstuk: 1, vaardigheid: 'techniek', sectie: 'hs1-paraffinecoupes', bron: 'H1 dia 63; H5 dia 17; H6 dia 46', foto: true, klassieker: true,
    maak: (rng, m) => {
      const p = kies(fotoVan(['vet-wit', 'artefact-vet', 'slijmbekercellen']), rng)
      const mucus = p.weefsel === 'slijmbekercellen'
      const juist = mucus ? 'Het mucus is (deels) opgelost tijdens de verwerking en kleurt niet met H&E' : 'De lipiden zijn opgelost door alcohol en xyleen tijdens de verwerking'
      return {
        vorm: 'mc',
        vraag: mucus ? 'Waarom zien de aangeduide soort cellen er op H&E bleek of leeg uit?' : 'Waarom zien deze cellen er van binnen wit uit?',
        beelden: [maakBeeld(p, rng, { moeilijkheid: m, houd: p.structuren.slice(0, 1) })],
        opties: [
          { tekst: juist, juist: true },
          { tekst: 'De inhoud is opgelost door eosine', waarom: 'Eosine is een kleurstof, geen oplosmiddel voor vet of mucus.' },
          { tekst: 'De cellen waren tijdens het leven leeg', waarom: 'Het is een gevolg van de verwerking (artefact).' },
          { tekst: 'Formol heeft de inhoud verteerd', waarom: 'Formol fixeert (crosslinks) en verteert niet.' },
        ],
        uitleg: [mucus ? 'Mucigeen kleurt slecht met H&E en gaat deels verloren; met PAS wordt het magenta.' : 'Bij dehydratatie en klaring (alcohol, xyleen) lossen vetten op: er blijft een lege vacuole over.', 'Wil je vet aantonen, dan gebruik je een vriescoupe.', `Foto: ${bronPrep(p)}.`],
        sectie: 'hs1-paraffinecoupes',
      }
    },
  },
]

// ---------- waar komt het voor ----------
const waarGeneratoren: Generator[] = ['epitheel', 'kraakbeen', 'bindweefsel'].map((groep) => {
  const lijst = WEEFSELS.filter((w) => w.groep === groep && w.voorkomen && herkenbaar(w.id).length)
  return {
    id: `hs:gen:waar:${groep}`,
    titel: `Waar vind je dit? (${groep})`,
    hoofdstuk: lijst[0].hoofdstuk as HoofdstukNr,
    vaardigheid: 'herkennen' as const,
    sectie: lijst[0].sectie,
    foto: true,
    klassieker: true,
    maak: (rng: Rng, m: Moeilijkheid): Opgave => {
      const w = kies(lijst, rng)
      const p = kies(herkenbaar(w.id), rng)
      const fout = neem(lijst.filter((x) => x.id !== w.id), 3, rng)
      // kraakbeen heeft maar drie types: vul aan met een plaats van dens bindweefsel
      if (fout.length < 3) fout.push(WEEFSEL.get('bw-dens-geordend')!)
      return {
        vorm: 'mc',
        vraag: 'In welke van deze plaatsen vind je typisch dit weefsel?',
        beelden: [maakBeeld(p, rng, { moeilijkheid: m })],
        opties: [{ tekst: w.voorkomen!, juist: true }, ...fout.map((f) => ({ tekst: f.voorkomen!, waarom: `Daar vind je typisch: ${f.naam.toLowerCase()}.`, mis: `w:${w.id}|${f.id}` }))],
        uitleg: [...uitlegWeefsel(w), `Foto: ${bronPrep(p)}.`],
        sectie: w.sectie,
      }
    },
  }
})

// ---------- kenmerk ----------
const KENMERKGROEPEN: [string, string][] = [['epitheel', 'epitheel'], ['klier', 'klieren'], ['spier', 'spierweefsel'], ['kraakbeen', 'kraakbeen'], ['bot', 'bot'], ['bindweefsel', 'bindweefsel'], ['zenuwweefsel', 'zenuwweefsel']]
const kenmerkGeneratoren: Generator[] = KENMERKGROEPEN.map(([groep, label]) => {
  const lijst = WEEFSELS.filter((w) => w.groep === groep && !isEM(w.id))
  const metFoto = lijst.filter((w) => herkenbaar(w.id).length)
  return {
    id: `hs:gen:kenmerk:${groep}`,
    titel: `Waaraan herken je het? (${label})`,
    hoofdstuk: metFoto[0].hoofdstuk as HoofdstukNr,
    vaardigheid: 'herkennen' as const,
    sectie: metFoto[0].sectie,
    foto: true,
    maak: (rng: Rng, m: Moeilijkheid): Opgave => {
      const w = kies(metFoto, rng)
      const p = kies(herkenbaar(w.id), rng)
      const fout = afleiders(w, rng, m)
      return {
        vorm: 'mc',
        vraag: 'Aan welk kenmerk herken je wat op deze foto staat?',
        beelden: [maakBeeld(p, rng, { moeilijkheid: m })],
        opties: [{ tekst: w.kenmerken[0], juist: true }, ...fout.map((f) => ({ tekst: f.kenmerken[0], waarom: `Dat is typisch voor: ${f.naam.toLowerCase()}.`, mis: `w:${w.id}|${f.id}` }))],
        uitleg: [...uitlegWeefsel(w), `Foto: ${bronPrep(p)}.`],
        sectie: w.sectie,
      }
    },
  }
})

// ---------- lookalike-duels ----------
export const DUELS: { id: string; a: string; b: string; titel: string }[] = [
  { id: 'sereus-muceus', a: 'klier-sereus', b: 'klier-muceus', titel: 'Sereus of muceus' },
  { id: 'glad-skelet', a: 'spier-glad', b: 'spier-skelet', titel: 'Glad of skeletspier' },
  { id: 'hart-skelet', a: 'spier-hart', b: 'spier-skelet', titel: 'Hart- of skeletspier' },
  { id: 'hyalien-fibreus', a: 'kraakbeen-hyalien', b: 'kraakbeen-fibreus', titel: 'Hyalien of fibreus kraakbeen' },
  { id: 'hyalien-elastisch', a: 'kraakbeen-hyalien', b: 'kraakbeen-elastisch', titel: 'Hyalien of elastisch kraakbeen' },
  { id: 'dens', a: 'bw-dens-geordend', b: 'bw-dens-ongeordend', titel: 'Dens geordend of ongeordend' },
  { id: 'los-dens', a: 'bw-losmazig', b: 'bw-dens-ongeordend', titel: 'Losmazig of dens' },
  { id: 'urotheel-plaveisel', a: 'epitheel-overgang', b: 'epitheel-meerlagig-plaveisel', titel: 'Urotheel of plaveisel' },
  { id: 'pseudo-cilindrisch', a: 'epitheel-pseudomeerlagig', b: 'epitheel-eenlagig-cilindrisch', titel: 'Pseudomeerlagig of eenlagig cilindrisch' },
  { id: 'compact-spongieus', a: 'bot-compact', b: 'bot-spongieus', titel: 'Compact of spongieus bot' },
  { id: 'vet', a: 'vet-wit', b: 'vet-bruin', titel: 'Wit of bruin vet' },
  { id: 'grijs-wit', a: 'zn-cortex', b: 'zn-witte-stof', titel: 'Grijze of witte stof' },
  { id: 'zenuw-glad', a: 'zenuw-overlangs', b: 'spier-glad', titel: 'Zenuw of glad spierweefsel' },
  { id: 'pees-glad', a: 'bw-dens-geordend', b: 'spier-glad', titel: 'Pees of glad spierweefsel' },
]

const duelGeneratoren: Generator[] = DUELS.map((d) => {
  const wa = WEEFSEL.get(d.a)!
  const wb = WEEFSEL.get(d.b)!
  return {
    id: `hs:gen:duel:${d.id}`,
    titel: d.titel,
    hoofdstuk: wa.hoofdstuk as HoofdstukNr,
    vaardigheid: 'herkennen' as const,
    sectie: wa.sectie,
    foto: true,
    lookalike: true,
    maak: (rng: Rng, m: Moeilijkheid): Opgave => {
      const links = kies([wa, wb], rng)
      const rechts = kans(0.25, rng) ? links : links === wa ? wb : wa
      const eerste = kies(herkenbaar(links.id), rng)
      const andere = herkenbaar(rechts.id).filter((p) => p.id !== eerste.id)
      const tweede = kies(andere.length ? andere : herkenbaar(rechts.id), rng)
      const toon = (x: Weefsel, y: Weefsel) => (x === y ? `A en B zijn allebei: ${x.naam}` : `A = ${x.naam} · B = ${y.naam}`)
      const alle: [Weefsel, Weefsel][] = [[wa, wb], [wb, wa], [wa, wa], [wb, wb]]
      return {
        vorm: 'mc',
        vraag: `${d.titel}? Vergelijk foto A en B.`,
        beelden: [maakBeeld(eerste, rng, { moeilijkheid: m, label: 'A' }), maakBeeld(tweede, rng, { moeilijkheid: m, label: 'B' })],
        opties: alle.map(([x, y]) => ({
          tekst: toon(x, y),
          juist: x === links && y === rechts,
          waarom: x === links && y === rechts ? undefined : [x !== links ? `Bij A klopt het niet: ${kenmerkZin(links).toLowerCase()}.` : '', y !== rechts ? `Bij B klopt het niet: ${kenmerkZin(rechts).toLowerCase()}.` : ''].filter(Boolean).join(' '),
          mis: x === links && y === rechts ? undefined : `w:${x !== links ? links.id : rechts.id}|${x !== links ? x.id : y.id}`,
        })),
        uitleg: [`${wa.naam}: ${wa.kenmerken.join('; ')}.`, `${wb.naam}: ${wb.kenmerken.join('; ')}.`, `A = ${naamVan(links.id)} (${eerste.bron}), B = ${naamVan(rechts.id)} (${tweede.bron}).`],
      }
    },
  }
})

export const FOTO_GENERATOREN: Generator[] = [
  ...herkenGeneratoren,
  ...structuurGeneratoren,
  ...functieGeneratoren,
  ...combiGeneratoren,
  ...techniekFoto,
  ...waarGeneratoren,
  ...kenmerkGeneratoren,
  ...duelGeneratoren,
]
