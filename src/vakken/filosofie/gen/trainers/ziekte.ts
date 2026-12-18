// Ziektecalculator (fi:gen:ziekte, H7). Gegeven: schade ja/nee × disfunctie ja/nee. De vijf posities volgens H7:
//   normativisme   ziekte ⇔ schade (onwenselijkheid; een biologische afwijking is niet nodig en niet voldoende)
//   naturalisme    ziekte ⇔ disfunctie (negatieve afwijking van de biologische norm; Boorse: zonder schade = stoornis)
//   hybridisme     ziekte ⇔ schade én disfunctie (elk apart noodzakelijk, samen voldoende: Wakefield)
//   pluralisme     geen vaste essentie: gelijkenis met prototypische ziekten (familiegelijkenissen), geen ja/nee uit één voorwaarde
//   eliminativisme het begrip is overbodig: beschrijven, verklaren en behandelen
import type { Rng } from '../../../../lib/questions'
import type { Moeilijkheid } from '../../types'
import { kies, opties, type Situatie, type TrainerGenerator, type TrainerOptie } from './basis'

export type ZiekteData = { schade: boolean; disfunctie: boolean }
export type Drie = 'normativisme' | 'naturalisme' | 'hybridisme'
export const DRIE: Drie[] = ['normativisme', 'naturalisme', 'hybridisme']

/** De definities van H7 (de enige plaats waar het antwoord vandaan komt). */
export const ZIEKTE_REGEL: Record<Drie, (d: ZiekteData) => boolean> = {
  normativisme: (d) => d.schade,
  naturalisme: (d) => d.disfunctie,
  hybridisme: (d) => d.schade && d.disfunctie,
}
const REDEN: Record<Drie, (d: ZiekteData, ja: boolean) => string> = {
  normativisme: (d) => (d.schade ? 'het normativisme kijkt alleen naar schade (onwenselijkheid), en die is er' : 'het normativisme vraagt schade (onwenselijkheid), en die is er niet; een afwijking alleen volstaat niet'),
  naturalisme: (d) => (d.disfunctie ? `het naturalisme kijkt naar disfunctie, en die is er${d.schade ? '' : ' (zonder schade noemt Boorse het een stoornis, disease)'}` : 'het naturalisme vraagt een disfunctie (negatieve afwijking van de biologische norm), en die is er niet'),
  hybridisme: (d) => (d.schade && d.disfunctie ? 'het hybridisme vraagt schade én disfunctie, en beide zijn er' : `het hybridisme vraagt schade én disfunctie; hier ontbreekt ${!d.schade && !d.disfunctie ? 'allebei' : !d.schade ? 'de schade' : 'de disfunctie'}`),
}
const POS_NAAM: Record<Drie, string> = { normativisme: 'Normativisme', naturalisme: 'naturalisme', hybridisme: 'hybridisme' }
const jn = (b: boolean) => (b ? 'ja' : 'nee')
export const comboSleutel = (n: boolean, a: boolean, h: boolean) => `n${+n}-a${+a}-h${+h}`
const comboTekst = (n: boolean, a: boolean, h: boolean) => `${POS_NAAM.normativisme}: ${jn(n)} · ${POS_NAAM.naturalisme}: ${jn(a)} · ${POS_NAAM.hybridisme}: ${jn(h)}`

const H7 = {
  intuities: 'H7 › Twee intuïties over ziekte',
  depressie: 'H7 › Voorbeeld: klinische depressie',
  voorbeelden: 'H7 › Voorbeelden',
  norm: 'H7 › De biologische norm is niet nodig',
  normativisme: 'H7 › 2. Normativisme',
  naturalisme: 'H7 › 3. Naturalisme',
  hybridisme: 'H7 › 4. Hybridisme',
  pluralisme: 'H7 › 5. Pluralisme',
  eliminativisme: 'H7 › 6. Eliminativisme',
}

/** Situaties uit H7 (met de gegevens zoals de samenvatting ze geeft of expliciet in de tekst). */
export const ZIEKTE_SITUATIES: Situatie<ZiekteData>[] = [
  { id: 'rouw', uit: 'bron', bron: H7.depressie, data: { schade: true, disfunctie: false }, tekst: 'Iemand is na de dood van haar partner maandenlang neerslachtig. Dat brengt veel leed mee, maar het verdriet is een proportionele reactie op het verlies: er loopt niets mis.' },
  { id: 'depressie', uit: 'bron', bron: H7.depressie, data: { schade: true, disfunctie: true }, tekst: 'Iemand is neerslachtig zonder duidelijke oorzaak en zonder einde: verdriet en angst zijn buiten proportie. Ze heeft geen eetlust, fut of levenslust meer.' },
  { id: 'drapetomanie', uit: 'bron', bron: H7.voorbeelden, data: { schade: true, disfunctie: false }, tekst: 'In 1843 noemt Samuel Cartwright het weglopen van slaven een ziekte (drapetomanie). Voor de slavenhouders is het weglopen onwenselijk; er is geen enkele biologische afwijking.' },
  { id: 'homoseksualiteit-boorse', uit: 'bron', bron: H7.naturalisme, data: { schade: false, disfunctie: true }, tekst: 'Volgens Boorse bemoeilijkt homoseksualiteit (biologisch) de voortplanting: een negatieve afwijking van de biologische norm. De samenleving ziet het niet langer als schadelijk, maar als een variatie van de menselijke seksualiteit.' },
  { id: 'blauwe-ogen', uit: 'bron', bron: H7.norm, data: { schade: false, disfunctie: false }, tekst: 'Blauwe ogen zijn wereldwijd een statistische afwijking. Ze bemoeilijken overleving of voortplanting niet (geen negatieve afwijking) en niemand lijdt eronder.' },
  { id: 'hufter', uit: 'bron', bron: H7.normativisme, data: { schade: true, disfunctie: false }, tekst: 'Iemand gedraagt zich als een hufter. Zijn omgeving vindt dat zeer onwenselijk, maar in zijn lichaam en psyche werkt alles zoals het hoort: er is geen disfunctie.', noot: 'Dit is het tegenvoorbeeld tegen het normativisme: onwenselijk, maar niemand noemt het ziek.' },
  { id: 'alzheimer', uit: 'bron', bron: H7.hybridisme, data: { schade: true, disfunctie: true }, tekst: 'Een alzheimerpatiënt in een vroeg stadium heeft zelf weinig last, maar zijn omgeving lijdt eronder. Zijn hersenen functioneren niet meer zoals het hoort.', noot: 'Schade mag volgens Wakefield ook schade voor de entourage zijn: zo antwoordt hij op dit tegenvoorbeeld.' },
  { id: 'dyslexie', uit: 'bron', bron: H7.hybridisme, data: { schade: true, disfunctie: false }, tekst: 'Dyslexie is een probleem omdat onze maatschappij leesvaardigheid hoog inschat: wie dyslexie heeft, ondervindt er last van. Geen evolutionair proces maakt er een natuurlijke disfunctie van.', noot: 'Dit is het tegenvoorbeeld tegen het hybridisme: we noemen dyslexie wel een stoornis.' },
  { id: 'een-been', uit: 'bron', bron: H7.naturalisme, data: { schade: false, disfunctie: true }, tekst: 'Iemand is geboren met één been: een negatieve afwijking van de biologische norm. Stel dat hij er geen pijn of leed van ondervindt, en zijn omgeving evenmin.', noot: 'Dit is het tegenvoorbeeld tegen het naturalisme: een disfunctie, maar niet ziek.' },
  { id: 'sterke-nieren', uit: 'bron', bron: H7.naturalisme, data: { schade: false, disfunctie: false }, tekst: 'Iemands nieren werken beter dan gemiddeld: een statistische afwijking, maar een positieve. Hij heeft nergens last van.' },
]

/** Neutrale situatie: alle gegevens staan er letterlijk in. */
function neutraal(d: ZiekteData): Situatie<ZiekteData> {
  const s = d.schade ? 'De toestand brengt pijn of leed mee voor de persoon of voor de mensen om hem heen (schade).' : 'Niemand ondervindt er pijn of leed van, de persoon niet en zijn omgeving niet (geen schade).'
  const f = d.disfunctie ? 'Een orgaan doet niet meer wat het (door natuurlijke selectie) hoort te doen (disfunctie).' : 'Alle organen doen wat ze (door natuurlijke selectie) horen te doen (geen disfunctie).'
  return { id: `neutraal-${+d.schade}${+d.disfunctie}`, uit: 'neutraal', bron: H7.intuities, data: d, tekst: `Stel: een toestand. ${s} ${f}` }
}

const PLUR = 'Geen vaste essentie: het hangt af van hoe sterk de toestand lijkt op prototypische ziekten (familiegelijkenissen), niet van één voorwaarde.'
const ELIM = 'De vraag is overbodig: de geneeskunde moet het probleem beschrijven, verklaren en behandelen, niet als ziekte definiëren.'

function situatie(rng: Rng, m: Moeilijkheid): Situatie<ZiekteData> {
  if (m === 1 && rng() < 0.5) return neutraal({ schade: rng() < 0.5, disfunctie: rng() < 0.5 })
  return kies(ZIEKTE_SITUATIES, rng)
}

function maak(rng: Rng, m: Moeilijkheid = 2) {
  const s = situatie(rng, m)
  const d = s.data
  const [n, a, h] = DRIE.map((p) => ZIEKTE_REGEL[p](d))
  const eenJa = [n, a, h].filter(Boolean).length === 1
  const soorten = ['combo', 'combo', ...(eenJa ? ['positie'] : []), 'plural']
  const soort = kies(soorten, rng)
  const uitlegBasis = `Schade: ${jn(d.schade)}, disfunctie: ${jn(d.disfunctie)}. ${DRIE.map((p) => `${p[0].toUpperCase()}${p.slice(1)}: ${jn(ZIEKTE_REGEL[p](d))} (${REDEN[p](d, ZIEKTE_REGEL[p](d))}).`).join(' ')}${s.noot ? ` ${s.noot}` : ''}`
  const basis = { kaartId: 'fi:gen:ziekte', label: 'Ziektecalculator · H7', situatie: s.tekst, bron: s.bron, uitleg: uitlegBasis }

  if (soort === 'combo') {
    const juist = comboSleutel(n, a, h)
    const alle: [boolean, boolean, boolean][] = []
    for (const x of [false, true]) for (const y of [false, true]) for (const z of [false, true]) alle.push([x, y, z])
    const fout = alle.filter((c) => comboSleutel(...c) !== juist)
    // moeilijker: eerst combinaties die maar op één positie verschillen
    const verschil = (c: boolean[]) => c.filter((v, i) => v !== [n, a, h][i]).length
    const gekozen = (m >= 2 ? fout.sort((p, q) => verschil(p) - verschil(q) || rng() - 0.5) : fout.sort(() => rng() - 0.5)).slice(0, 3)
    const foutOpties: TrainerOptie[] = gekozen.map((c) => {
      const p = DRIE.find((_, i) => c[i] !== [n, a, h][i])!
      return { tekst: comboTekst(...c), sleutel: comboSleutel(...c), waarom: `${p}: ${jn(ZIEKTE_REGEL[p](d))}, want ${REDEN[p](d, ZIEKTE_REGEL[p](d))}.` }
    })
    return { ...basis, vraag: 'Is dit een ziekte volgens het normativisme, het naturalisme en het hybridisme?', opties: opties({ tekst: comboTekst(n, a, h), sleutel: juist, waarom: 'zo volgen de drie definities uit schade en disfunctie.' }, foutOpties, rng), tags: ['normativisme', 'naturalisme', 'hybridisme'], controle: { vraag: 'combo', ...d } }
  }
  if (soort === 'positie') {
    const juist = DRIE[[n, a, h].indexOf(true)]
    const fout: TrainerOptie[] = DRIE.filter((p) => p !== juist).map((p) => ({ tekst: p, sleutel: p, waarom: `${REDEN[p](d, false)}.` }))
    fout.push({ tekst: 'eliminativisme', sleutel: 'eliminativisme', waarom: 'het eliminativisme noemt niets een ziekte: het begrip is overbodig.' })
    return { ...basis, vraag: 'Welke positie noemt dit een ziekte?', opties: opties({ tekst: juist, sleutel: juist, waarom: `${REDEN[juist](d, true)}.` }, fout, rng), tags: [juist, 'eliminativisme'], controle: { vraag: 'positie', ...d } }
  }
  // pluralisme of eliminativisme: wat zegt die positie?
  const welk = rng() < 0.5 ? 'pluralisme' : 'eliminativisme'
  const normT = d.schade ? 'Een ziekte, want er is schade; meer is niet nodig.' : 'Geen ziekte, want er is geen schade.'
  const natT = d.disfunctie ? 'Een ziekte (of minstens een stoornis), want er is een disfunctie.' : 'Geen ziekte, want er is geen disfunctie.'
  const alle: Record<string, TrainerOptie> = {
    pluralisme: { tekst: PLUR, sleutel: 'pluralisme', waarom: 'dat is het pluralisme (Graham, Wittgensteins familiegelijkenissen).' },
    eliminativisme: { tekst: ELIM, sleutel: 'eliminativisme', waarom: 'dat is het eliminativisme (Ereshefsky): het begrip ziekte is overbodig.' },
    normativisme: { tekst: normT, sleutel: 'normativisme', waarom: 'zo redeneert het normativisme (alleen de schade-voorwaarde).' },
    naturalisme: { tekst: natT, sleutel: 'naturalisme', waarom: 'zo redeneert het naturalisme (alleen de disfunctie-voorwaarde).' },
  }
  const juistO = alle[welk]
  return {
    ...basis,
    bron: welk === 'pluralisme' ? H7.pluralisme : H7.eliminativisme,
    uitleg: `${welk === 'pluralisme' ? 'Het pluralisme: ziekte heeft geen gemeenschappelijke component; er zijn prototypes en randgevallen.' : 'Het eliminativisme: het ziekteconcept is overbodig; de kerntaak van de geneeskunde is beschrijven, verklaren en behandelen.'} ${uitlegBasis}`,
    vraag: `Wat zegt het ${welk} over deze situatie?`,
    opties: opties({ ...juistO, waarom: `${juistO.waarom.replace(/^dat is /, 'dit is ')}` }, Object.values(alle).filter((o) => o !== juistO), rng),
    tags: [welk],
    controle: { vraag: 'welk', welk, ...d },
  }
}

export const ZIEKTE: TrainerGenerator = {
  id: 'fi:gen:ziekte',
  naam: 'Ziektecalculator',
  uitleg: 'Schade ja/nee × disfunctie ja/nee: wat zeggen normativisme, naturalisme, hybridisme, pluralisme en eliminativisme? Situaties uit H7 (rouw, depressie, drapetomanie, dyslexie, …) en neutrale gevallen.',
  hoofdstuk: 'FI7',
  bron: H7.intuities,
  tags: ['normativisme', 'naturalisme', 'hybridisme', 'pluralisme', 'eliminativisme'],
  maak,
}
