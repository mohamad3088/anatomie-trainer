// Hill en Rothman. De koppelitems komen letterlijk uit de samenvatting (H3 › Overzicht en de valkuilen bij het herkennen:
// de overzichtstabel en de voorbeelden in het Let op-kader). Het taartmodel gebruikt abstracte componenten (A, B, C…)
// en volgt de definities van H3 › Voldoende oorzaken en componentoorzaken (het taartmodel).
import type { Rng } from '../../../lib/questions'
import type { Tag } from '../concepten'
import type { Generator, Opgave } from '../types'
import { eis, geheel, kies, metHerkansing, neem, schud } from './basis'

export const CRITERIA = [
  { nr: 1, naam: 'Sterkte van de associatie', tag: 'hill-sterkte', kernvraag: 'Hoe groot is het RR/de OR?', voorbeeld: 'roken: OR tot >100; schoorsteenvegers ×200' },
  { nr: 2, naam: 'Consistentie', tag: 'hill-consistentie', kernvraag: 'Zelfde resultaat in andere studies/designs/populaties?', voorbeeld: '±888 studies over roken' },
  { nr: 3, naam: 'Specificiteit', tag: 'hill-specificiteit', kernvraag: 'Eén blootstelling → één ziekte?', voorbeeld: 'infecties; niet bij roken of asbest' },
  { nr: 4, naam: 'Temporele relatie', tag: 'hill-temporaliteit', kernvraag: 'Komt de blootstelling vóór de ziekte (met de juiste latentie)?', voorbeeld: 'longkanker 20 jaar na het roken' },
  { nr: 5, naam: 'Dosis-respons (biologische gradiënt)', tag: 'hill-gradient', kernvraag: 'Meer blootstelling → meer ziekte?', voorbeeld: 'straling; folaat (met drempel)' },
  { nr: 6, naam: 'Biologische plausibiliteit', tag: 'hill-plausibiliteit', kernvraag: 'Is er een mechanisme?', voorbeeld: 'carcinogenen → DNA-schade' },
  { nr: 7, naam: 'Coherentie', tag: 'hill-coherentie', kernvraag: 'Past alles samen zonder conflict?', voorbeeld: 'roken: man eerst, vrouw later' },
  { nr: 8, naam: 'Experiment of interventie', tag: 'hill-experiment', kernvraag: 'Blootstelling weg → ziekte weg?', voorbeeld: 'stoppen met roken, gordel' },
  { nr: 9, naam: 'Analogie', tag: 'hill-analogie', kernvraag: 'Lijkt het op een gekend verband?', voorbeeld: 'nanobuisjes ↔ asbest' },
] as const satisfies readonly { nr: number; naam: string; tag: Tag; kernvraag: string; voorbeeld: string }[]

/** Voorbeelden uit het Let op-kader (werkzitting, concept check) met het criterium volgens de sleutel. */
export const HILL_VOORBEELDEN: { tekst: string; nr: number; waarom: string }[] = [
  { tekst: '"Hoe meer schermtijd, hoe jonger men begint te roken."', nr: 5, waarom: 'Een gradiënt over meerdere niveaus: dosis-respons.' },
  { tekst: '"Kinderen die > 6 uur per dag naar een scherm keken, hadden 6 keer meer kans om voor 15 jaar te roken dan wie < 6 uur keek."', nr: 1, waarom: 'Eén vergelijking met een grote ratio: sterkte van de associatie.' },
  { tekst: '"De schermtijd werd prospectief gemeten."', nr: 4, waarom: 'Eerst de blootstelling, dan de outcome: temporele relatie.' },
  { tekst: '"Een vergelijkbaar verband werd gevonden tussen tv-kijken en de leeftijd waarop men begint te drinken."', nr: 9, waarom: 'Een gelijkaardig, gekend verband: analogie.' },
  { tekst: '"Geen, lage, gemiddelde en hoge cafeïne-inname gaven 1,5×, 1,7× en 2,0× meer risico op een laag geboortegewicht."', nr: 5, waarom: 'Stijgend risico met stijgende inname: biologische gradiënt (de sleutel houdt het bij de gradiënt).' },
  { tekst: 'Een abstract beschrijft UV als "complete carcinogen" (mutageen, tumorinitiator en -promotor) met MC1R-polymorfismen die de gevoeligheid bepalen.', nr: 6, waarom: 'Een mechanisme: biologische verklaarbaarheid.' },
]

/** Verwarringsparen binnen Hill (OPDRACHT_OEFENEN.md): die komen eerst als afleider. */
const VERWAR: Record<number, number[]> = { 1: [5], 5: [1, 4], 6: [7, 9], 7: [6, 9], 9: [6, 7], 4: [5], 2: [3], 3: [2], 8: [4] }
const naam = (nr: number) => CRITERIA.find((c) => c.nr === nr)!.naam

function afleiders(nr: number, rng: Rng): number[] {
  const eerst = schud(VERWAR[nr] ?? [], rng)
  const rest = schud(CRITERIA.map((c) => c.nr).filter((n) => n !== nr && !eerst.includes(n)), rng)
  return [...eerst, ...rest].slice(0, 3)
}

function hillKoppel(rng: Rng): Opgave {
  const r = rng()
  let tekst: string
  let nr: number
  let waarom: string
  if (r < 0.45) {
    const v = kies(HILL_VOORBEELDEN, rng)
    ;({ nr, waarom } = v)
    tekst = `Welk criterium van Hill illustreert deze zin?\n\n${v.tekst}`
  } else {
    const c = kies(CRITERIA, rng)
    nr = c.nr
    const kern = r < 0.75
    tekst = kern ? `Bij welk criterium van Hill hoort de kernvraag: "${c.kernvraag}"` : `Bij welk criterium van Hill hoort het lesvoorbeeld: ${c.voorbeeld}?`
    waarom = `${c.naam}: ${c.kernvraag} (voorbeeld: ${c.voorbeeld}).`
  }
  const c = CRITERIA.find((x) => x.nr === nr)!
  return {
    vraag: tekst,
    opties: [{ tekst: naam(nr), juist: true, waarom: `Juist. ${waarom}`, sleutel: c.tag }, ...afleiders(nr, rng).map((n) => ({ tekst: naam(n), waarom: `${naam(n)} gaat over: ${CRITERIA.find((x) => x.nr === n)!.kernvraag}`, sleutel: CRITERIA.find((x) => x.nr === n)!.tag }))],
    uitleg: 'Sterkte = één grote ratio; dosis-respons = een gradiënt over meerdere niveaus; temporaliteit = eerst de blootstelling (het enige onmisbare criterium); plausibiliteit = een mechanisme; coherentie = alles past samen; analogie = een gekend gelijkaardig verband.',
    hoofdstuk: 3,
    kop: 'Overzicht en de valkuilen bij het herkennen',
    bron: 'H3 › Overzicht en de valkuilen bij het herkennen',
    tags: [c.tag],
    vaardigheid: 'hill',
    letop: 'EP3-LO10',
  }
}

// ---------------------------------------------------------------- taartmodel
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']
/** Twee tot vier taarten; precies één component zit in elke taart (de noodzakelijke oorzaak). */
export function maakTaarten(rng: Rng): string[][] {
  const n = geheel(2, 4, rng)
  const nood = kies(LETTERS, rng)
  const andere = LETTERS.filter((l) => l !== nood)
  const taarten = Array.from({ length: n }, () => [nood, ...neem(andere, geheel(1, 3, rng), rng)].sort())
  const sleutels = new Set(taarten.map((t) => t.join('')))
  eis(sleutels.size === n)
  // geen taart mag een deelverzameling van een andere zijn (een voldoende oorzaak is minimaal)
  eis(taarten.every((t, i) => taarten.every((u, j) => i === j || !t.every((x) => u.includes(x)))))
  eis(noodzakelijk(taarten).length === 1)
  return taarten
}
export const noodzakelijk = (taarten: string[][]) => LETTERS.filter((l) => taarten.every((t) => t.includes(l)))

function taart(rng: Rng): Opgave {
  const taarten = maakTaarten(rng)
  const nood = noodzakelijk(taarten)[0]
  const alle = [...new Set(taarten.flat())].sort()
  const soort = kies(['noodzakelijk', 'voldoende'] as const, rng)
  if (soort === 'noodzakelijk') {
    const andere = neem(alle.filter((l) => l !== nood), 2, rng)
    eis(andere.length === 2)
    return {
      vraag: 'De taarten tonen alle voldoende oorzaken van een ziekte. Welke uitspraak klopt?',
      opties: [
        { tekst: `${nood} is een noodzakelijke oorzaak`, juist: true, waarom: `Juist: ${nood} zit in elke taart.` },
        ...andere.map((l) => ({ tekst: `${l} is een noodzakelijke oorzaak`, waarom: `${l} zit niet in elke taart: een componentoorzaak, geen noodzakelijke.` })),
        { tekst: `${nood} is op zich een voldoende oorzaak`, waarom: `${nood} alleen is geen volledige taart: zonder de andere componenten ontstaat de ziekte niet.` },
      ],
      visual: { taarten: { taarten } },
      uitleg: 'Een voldoende oorzaak is een volledige taart (een minimale set componenten). Een noodzakelijke oorzaak zit in elke taart. Elke component is een componentoorzaak.',
      hoofdstuk: 3,
      kop: 'Voldoende oorzaken en componentoorzaken (het taartmodel)',
      bron: 'H3 › Voldoende oorzaken en componentoorzaken (het taartmodel)',
      tags: ['rothman-taartmodel'],
      vaardigheid: 'hill',
    }
  }
  const juist = kies(taarten, rng)
  const deel = juist.slice(0, -1)
  eis(deel.length >= 1)
  const mengsel = [...new Set([...kies(taarten.filter((t) => t !== juist), rng).slice(0, 2), ...juist.slice(-1)])].sort()
  eis(!taarten.some((t) => t.join('') === mengsel.join('')) && mengsel.join('') !== deel.join(''))
  const set = (l: string[]) => l.join(' + ')
  eis(new Set([set(juist), set(deel), set(mengsel), nood]).size === 4)
  return {
    vraag: 'De taarten tonen alle voldoende oorzaken van een ziekte. Welke combinatie is een voldoende oorzaak?',
    opties: [
      { tekst: set(juist), juist: true, waarom: 'Juist: dat is een volledige taart.' },
      { tekst: set(deel), waarom: 'Er ontbreekt een stuk: een voldoende oorzaak is een minimale set waarin elke component nodig is.' },
      { tekst: set(mengsel), waarom: 'Stukken uit verschillende taarten vormen samen geen volledige taart.' },
      { tekst: nood, waarom: `${nood} is noodzakelijk (in elke taart), maar alleen niet voldoende.` },
    ],
    visual: { taarten: { taarten } },
    uitleg: 'Een voldoende oorzaak = een volledige taart. Pas als alle stukken van één taart aanwezig zijn, begint de ziekte.',
    hoofdstuk: 3,
    kop: 'Voldoende oorzaken en componentoorzaken (het taartmodel)',
    bron: 'H3 › Voldoende oorzaken en componentoorzaken (het taartmodel)',
    tags: ['rothman-taartmodel'],
    vaardigheid: 'hill',
  }
}

export const HILL_GENERATOREN: Generator[] = [
  { id: 'ep:gen:hill-koppel', titel: 'Welk criterium van Hill?', groep: 'hill', hoofdstuk: 3, kop: 'Overzicht en de valkuilen bij het herkennen', tags: ['hill-sterkte', 'hill-gradient'], vaardigheid: 'hill', maak: (rng) => metHerkansing(() => hillKoppel(rng)) },
  { id: 'ep:gen:taart', titel: 'Taartmodel van Rothman', groep: 'hill', hoofdstuk: 3, kop: 'Voldoende oorzaken en componentoorzaken (het taartmodel)', tags: ['rothman-taartmodel'], vaardigheid: 'hill', maak: (rng) => metHerkansing(() => taart(rng)) },
]
