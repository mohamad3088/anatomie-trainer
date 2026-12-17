// Radiologische tekens: eigen schetsen (ui/TekenSvg.tsx), in twee richtingen (teken → ziekte, ziekte → teken)
// en als herkenning (schets → naam van het teken). Elk teken draagt het citaat dat de koppeling bewijst.
// Het "appelklokhuis" (apple core) staat niet in de samenvatting en is daarom niet opgenomen.
import type { Rng } from '../../../lib/questions'
import { shuffle } from '../../../lib/questions'
import { docentVan } from '../inhoud'
import { sectieVan } from './bron'
import type { RekenGenerator } from './reken'
import type { GenOptie } from './types'

export const ZIEKTEN = {
  volvulus: 'Volvulus',
  'interne-hernia': 'Interne hernia (na gastric bypass)',
  invaginatie: 'Invaginatie (intussusceptie)',
  duodenumatresie: 'Duodenumatresie',
  achalasie: 'Achalasie',
  cu: 'Colitis ulcerosa',
  pancreaskop: 'Pancreaskopcarcinoom',
  fnh: 'Focale nodulaire hyperplasie (FNH)',
  hemangioom: 'Hemangioom',
  hcc: 'Hepatocellulair carcinoom (HCC)',
  perforatie: 'Perforatie van een hol orgaan',
  psc: 'Primaire scleroserende cholangitis (PSC)',
} as const
export type Ziekte = keyof typeof ZIEKTEN

export type Teken = { id: string; naam: string; wat: string; modaliteit: string; ziekten: Ziekte[]; nr: number; kop: string; citaat: string; fiche?: string; /** extra bewijs voor een tweede ziekte */ ook?: { nr: number; kop: string; citaat: string }[] }

export const TEKENS: Teken[] = [
  { id: 'whirl', naam: 'Whirl sign', wat: 'draaiing van de vaatsteel (minstens 360°)', modaliteit: 'CT', ziekten: ['volvulus', 'interne-hernia'], nr: 15, kop: 'Colon', citaat: 'whirl sign, minstens 360° draaiing', ook: [{ nr: 15, kop: 'Maag en duodenum', citaat: 'closed loop met een whirl sign' }] },
  { id: 'koffieboon', naam: 'Koffieboonteken', wat: 'omgekeerde, reusachtig opgezette sigmoïdlis', modaliteit: 'RX abdomen', ziekten: ['volvulus'], nr: 8, kop: 'Sigmoïdvolvulus', citaat: 'het koffieboonteken (een omgekeerde, reusachtig opgezette sigmoïdlis)' },
  { id: 'target', naam: 'Cocarde (target, donut)', wat: 'concentrische ringen van darm in darm', modaliteit: 'echo', ziekten: ['invaginatie'], nr: 15, kop: 'Colon', citaat: 'Echo: cocarde ("donut", "target")' },
  { id: 'double-bubble', naam: 'Double bubble', wat: 'lucht in maag en bulbus, daarna niets', modaliteit: 'RX', ziekten: ['duodenumatresie'], nr: 15, kop: 'Maag en duodenum', citaat: 'double bubble (lucht of contrast in maag en bulbus, daarna niets)' },
  { id: 'vogelbek', naam: 'Vogelbek (snavelbeeld)', wat: 'gedilateerd lumen dat spits toeloopt', modaliteit: 'RX met contrast', ziekten: ['achalasie', 'volvulus'], nr: 1, kop: 'Achalasie', citaat: 'onderaan een vogelbekbeeld door de niet-relaxerende LOS', ook: [{ nr: 8, kop: 'Sigmoïdvolvulus', citaat: "op contrast een snavelbeeld (bird's beak)" }] },
  { id: 'lead-pipe', naam: 'Lead pipe', wat: 'rechte buis zonder haustratie, vernauwd', modaliteit: 'CT of colon-inloop', ziekten: ['cu'], nr: 15, kop: 'Colon', citaat: 'microcolon: "lead pipe"' },
  { id: 'double-duct', naam: 'Double duct sign', wat: 'gedilateerde galweg én pancreasgang', modaliteit: 'MRCP of CT', ziekten: ['pancreaskop'], nr: 24, kop: 'Pancreas', citaat: 'bij een koptumor het "double duct sign"', fiche: 'pancreascarcinoom' },
  { id: 'litteken', naam: 'Centraal litteken', wat: 'stervormig litteken midden in een polylobulair letsel', modaliteit: 'CT of MRI', ziekten: ['fnh'], nr: 24, kop: 'Vaste goedaardige letsels', citaat: 'centraal litteken (hoog op T2)', fiche: 'fnh' },
  { id: 'randnodulair', naam: 'Randnodulaire, centripetale invulling', wat: 'nodulaire aankleuring aan de rand die naar binnen opvult', modaliteit: 'CT na contrast', ziekten: ['hemangioom'], nr: 24, kop: 'Vaste goedaardige letsels', citaat: 'randnodulaire, centripetale invulling', fiche: 'hemangioom' },
  { id: 'wash-out', naam: 'Arteriële aankleuring met wash-out', wat: 'wit in de arteriële fase, donker in de portoveneuze fase', modaliteit: 'CT of MRI', ziekten: ['hcc'], nr: 23, kop: 'Hepatocellulair carcinoom (HCC)', citaat: 'vroege arteriële aankleuring met snelle wash-out', fiche: 'hcc' },
  { id: 'vrije-lucht', naam: 'Vrije lucht', wat: 'lucht buiten de darm, stijgt op onder het diafragma', modaliteit: 'CT of RX', ziekten: ['perforatie'], nr: 15, kop: 'Maag en duodenum', citaat: 'duodenumperforatie: vrije lucht' },
  { id: 'closed-loop', naam: 'Closed loop', wat: 'darmlis die aan twee kanten is afgesloten', modaliteit: 'CT', ziekten: ['volvulus', 'interne-hernia'], nr: 15, kop: 'Colon', citaat: 'Het gevaar is de closed loop met afgeklemde vaatsteel', ook: [{ nr: 15, kop: 'Maag en duodenum', citaat: 'closed loop met een whirl sign' }] },
  { id: 'beaded', naam: 'Kralensnoer (beaded)', wat: 'galwegen met afwisselend stricturen en dilataties', modaliteit: 'MRCP', ziekten: ['psc'], nr: 17, kop: 'Primaire scleroserende cholangitis (PSC)', citaat: 'afwisselend stricturen en dilataties ("beaded", paternosterbeeld)', fiche: 'psc' },
]

const ALLE_ZIEKTEN = Object.keys(ZIEKTEN) as Ziekte[]

function basis(t: Teken) {
  const sectie = sectieVan(t.nr, t.kop)
  return { nr: t.nr, docent: docentVan(t.nr), vaardigheid: 'beeld' as const, concept: t.fiche ?? `teken-${t.id}`, fiche: t.fiche ?? '', sectie, beeld: true, citaten: [{ sectie, tekst: t.citaat }, ...(t.ook ?? []).map((o) => ({ sectie: sectieVan(o.nr, o.kop), tekst: o.citaat }))] }
}
const bron = (t: Teken) => `Samenvatting H${t.nr}, “${t.kop}”`

export const tekenGeneratoren: RekenGenerator[] = TEKENS.flatMap((t): RekenGenerator[] => {
  const b = basis(t)
  // schets → ziekte
  const naarZiekte: RekenGenerator = {
    ...b, id: `teken:${t.id}:ziekte`, naam: `${t.naam} → ziekte`,
    maak: (rng: Rng) => {
      const juist = t.ziekten[Math.floor(rng() * t.ziekten.length)]
      const fout = shuffle(ALLE_ZIEKTEN.filter((z) => !t.ziekten.includes(z)), rng).slice(0, 3)
      const opties: GenOptie[] = [
        { id: `z:${juist}`, tekst: ZIEKTEN[juist], juist: true, waarom: `${t.naam}: ${t.wat}.` },
        ...fout.map((z) => ({ id: `z:${z}`, tekst: ZIEKTEN[z], juist: false, waarom: `Het teken bij ${ZIEKTEN[z].toLowerCase()} is: ${TEKENS.filter((x) => x.ziekten.includes(z)).map((x) => x.naam).join(', ')}.` })),
      ]
      return { gen: `teken:${t.id}:ziekte`, titel: 'Radiologisch teken', teken: t.id, elementen: [{ tekst: `${t.naam} (${t.modaliteit})`, beslissend: true, uitleg: t.wat }], vraag: 'Bij welke aandoening past dit teken?', opties: shuffle(opties, rng), uitleg: `“${t.citaat}”`, sectie: b.sectie, bron: bron(t) }
    },
  }
  // schets → naam van het teken
  const naarNaam: RekenGenerator = {
    ...b, id: `teken:${t.id}:naam`, naam: `Herken: ${t.naam}`,
    maak: (rng: Rng) => {
      const fout = shuffle(TEKENS.filter((x) => x.id !== t.id), rng).slice(0, 3)
      const opties: GenOptie[] = [
        { id: `t:${t.id}`, tekst: t.naam, juist: true, waarom: t.wat },
        ...fout.map((x) => ({ id: `t:${x.id}`, tekst: x.naam, juist: false, waarom: `${x.naam}: ${x.wat}.` })),
      ]
      return { gen: `teken:${t.id}:naam`, titel: 'Radiologisch teken', teken: t.id, elementen: [{ tekst: `Schets (${t.modaliteit})` }], vraag: 'Welk teken is dit?', opties: shuffle(opties, rng), uitleg: `${t.naam}: ${t.wat}. Past bij: ${t.ziekten.map((z) => ZIEKTEN[z]).join(', ')}.`, sectie: b.sectie, bron: bron(t) }
    },
  }
  return [naarZiekte, naarNaam]
})

/** ziekte → teken: juist = een teken van die ziekte, afleiders = tekens die nergens met die ziekte te maken hebben */
export const ziekteTekenGeneratoren: RekenGenerator[] = ALLE_ZIEKTEN.map((z) => {
  const eigen = TEKENS.filter((t) => t.ziekten.includes(z))
  const t0 = eigen[0]
  return {
    ...basis(t0), id: `teken-ziekte:${z}`, naam: `${ZIEKTEN[z]} → teken`,
    maak: (rng: Rng) => {
      const t = eigen[Math.floor(rng() * eigen.length)]
      const fout = shuffle(TEKENS.filter((x) => !x.ziekten.includes(z)), rng).slice(0, 3)
      const opties: GenOptie[] = [
        { id: `t:${t.id}`, tekst: t.naam, juist: true, waarom: `${t.wat}.` },
        ...fout.map((x) => ({ id: `t:${x.id}`, tekst: x.naam, juist: false, waarom: `Past bij ${x.ziekten.map((y) => ZIEKTEN[y]).join(' of ')}.` })),
      ]
      return { gen: `teken-ziekte:${z}`, titel: 'Radiologisch teken', elementen: [], vraag: `Welk teken past bij: ${ZIEKTEN[z]}?`, opties: shuffle(opties, rng), uitleg: `“${t.citaat}”`, sectie: sectieVan(t.nr, t.kop), bron: bron(t) }
    },
  }
})
