// Volgorde (fase 3, punt 10): sleeplijsten. De juiste volgorde staat hier, elke lijst met zijn kop.
// Een volgorde-opgave heeft geen opties maar `volgorde` (juist) en `items` (geschud, nooit al juist).
import { shuffle } from '../../../lib/questions'
import { sectieVan } from '../bank'
import type { Gen } from './basis'

export type Reeks = { id: string; stam: string; hoofdstuk: string; kop: string; items: string[]; uitleg: string; klassieker?: boolean; tand?: boolean }
export const VOLGORDES: Reeks[] = [
  {
    id: 'ontsteking', hoofdstuk: 'BT10', kop: 'De ontstekingsreactie', klassieker: true,
    stam: 'Een snijwonde door papier. Zet de gebeurtenissen in de juiste volgorde.',
    items: ['Bacteriën dringen binnen door de wonde', 'Weefsel- en mestcellen geven alarmsignalen vrij (histamine, prostaglandines)', 'Vasodilatatie en een verhoogde capillaire doorlaatbaarheid: rood, warm, gezwollen', 'Neutrofielen komen als eerste en fagocyteren de bacteriën', 'Monocyten worden aangetrokken en worden macrofagen', 'T-helpercellen: het verworven systeem wordt ingeschakeld'],
    uitleg: 'Eerst het binnendringen, dan het alarm (histamine), de vaatreactie, de neutrofielen en macrofagen; pas later het verworven systeem.',
  },
  {
    id: 'stolling', hoofdstuk: 'BT10', kop: 'Bloedstolling', stam: 'Zet de stappen van de bloedstolling in de juiste volgorde.',
    items: ['De vaatwand is beschadigd: collageen komt in contact met het bloed', 'Bloedplaatjes kleven en vormen een prop; ze zetten tromboplastine vrij', 'De stollingsfactoren starten een enzymcascade', 'Protrombine wordt trombine', 'Trombine zet fibrinogeen om in fibrine', 'Fibrinedraden vangen rode bloedcellen: een klonter', 'Na het herstel breekt plasmine het fibrine af'],
    uitleg: 'Prop, cascade, trombine, fibrine, klonter; daarna lost plasmine de klonter op.',
  },
  {
    id: 'ap', hoofdstuk: 'BT4', kop: 'Hoe ontstaat hij?', stam: 'Zet de fasen van de actiepotentiaal in de juiste volgorde.',
    items: ['Rust: beide spanningsafhankelijke kanalen dicht (−70 mV)', 'De drempel (−55 mV) wordt bereikt', 'Na⁺-kanalen openen: Na⁺ stroomt binnen (stijgende fase)', 'Na⁺-kanalen sluiten, K⁺-kanalen staan open: K⁺ stroomt buiten (dalende fase)', 'Undershoot: de K⁺-kanalen sluiten traag', 'De Na⁺/K⁺-pomp herstelt het evenwicht'],
    uitleg: 'Rust, drempel, depolarisatie door Na⁺, repolarisatie door K⁺, undershoot, herstel.',
  },
  {
    id: 'synaps', hoofdstuk: 'BT4', kop: 'Hoe werkt een chemische synaps?', stam: 'Zet de stappen van de synaptische transmissie in de juiste volgorde.',
    items: ['De actiepotentiaal bereikt het axonuiteinde', 'Spanningsafhankelijke Ca²⁺-kanalen openen: Ca²⁺ stroomt binnen', 'Vesikels fuseren met het membraan: exocytose van neurotransmitter', 'De neurotransmitter diffundeert en bindt op ligand-afhankelijke receptoren', 'Postsynaptisch ontstaat een EPSP of IPSP', 'De neurotransmitter verdwijnt (afbraak, heropname, diffusie)'],
    uitleg: 'AP, Ca²⁺-instroom, exocytose, binding, postsynaptische potentiaal, stoppen van het signaal.',
  },
  {
    id: 'embryo', hoofdstuk: 'BT2', kop: 'Klieving', stam: 'Zet de stadia van de vroege embryonale ontwikkeling in de juiste volgorde.',
    items: ['Bevruchting in de eileider', 'Zygote', 'Klievingsdelingen: blastomeren', 'Compactie (vanaf het 8-cellig stadium)', 'Morula (16 cellen)', 'Cavitatie: blastocyst', 'Hatching en innesteling', 'Gastrulatie: drie kiembladen', 'Organogenese en neurulatie'],
    uitleg: 'Zygote, klieving, compactie, morula, blastocyst, innesteling, gastrulatie, organogenese.',
  },
  {
    id: 'dogma', hoofdstuk: 'BT1', kop: 'Het centrale dogma: van gen tot eiwit', stam: 'Van gen tot eiwit: zet de stappen in de juiste volgorde.',
    items: ['RNA-polymerase en transcriptiefactoren binden op de promoter', 'Transcriptie: de matrijsstreng wordt afgeschreven tot de terminator', 'Rijping van het pre-mRNA: splicing, capping, poly(A)-staart', 'Het rijpe mRNA verlaat de kern via de kernporiën', 'Translatie in het ribosoom: initiatie, elongatie, terminatie', 'Plooiing en post-translationele modificaties'],
    uitleg: 'Transcriptie in de kern, rijping, export, translatie in het cytoplasma, daarna plooiing en modificaties.',
  },
  {
    id: 'hart', hoofdstuk: 'BT9', kop: '9.2 De evolutie van het hart', stam: 'Zet de weg van het bloed door hart en longen in de juiste volgorde.',
    items: ['Holle aders', 'Rechter atrium', 'Rechter ventrikel', 'Longslagader', 'Longen', 'Longaders', 'Linker atrium', 'Linker ventrikel', 'Aorta'],
    uitleg: 'Lichaam → holle aders → rechter atrium → rechter ventrikel → longslagader → longen → longaders → linker atrium → linker ventrikel → aorta.',
  },
  {
    id: 'nefron', hoofdstuk: 'BT7', kop: 'Bouw', stam: 'Zet de weg van het filtraat en de urine in de juiste volgorde.',
    items: ['Glomerulus en kapsel van Bowman', 'Proximale tubulus', 'Dalende tak van de lus van Henle', 'Stijgende tak van de lus van Henle', 'Distale tubulus', 'Verzamelbuis', 'Nierbekken', 'Ureter', 'Urineblaas'],
    uitleg: 'Glomerulus, proximale tubulus, lus van Henle (dalend, stijgend), distale tubulus, verzamelbuis, nierbekken, ureter, blaas.',
  },
  {
    id: 'voedsel', hoofdstuk: 'BT11', kop: '11.2 Bouw van het spijsverteringsstelsel bij vertebraten', stam: 'Zet de weg van het voedsel in de juiste volgorde.',
    items: ['Mond en farynx', 'Slokdarm', 'Maag', 'Dunne darm', 'Dikke darm', 'Rectum'],
    uitleg: 'Mond, slokdarm, maag, dunne darm (vertering en absorptie), dikke darm (water), rectum (opslag).',
  },
  {
    id: 'bcel', hoofdstuk: 'BT10', kop: 'Humorale immuniteit: B-cellen en antilichamen', stam: 'Zet de stappen van de B-celactivatie in de juiste volgorde.',
    items: ['Het antigen bindt op de immunoglobulinereceptor van een naïeve B-cel én een helper-T-cel geeft cytokines af (samen activeren ze de B-cel)', 'De B-cel deelt massaal: klonale expansie', 'Er ontstaan plasmacellen en geheugen-B-cellen', 'Plasmacellen secreteren antilichamen met dezelfde specificiteit'],
    uitleg: 'Binding van het antigen én cytokines van een helper-T-cel activeren de B-cel; ze deelt tot plasmacellen en geheugencellen; plasmacellen maken de antilichamen.',
  },
]

export const VOLGORDE: Gen[] = VOLGORDES.map((r) => {
  const id = `bt:vg:${r.id}`
  return {
    id, herkomst: 'volgorde' as const, hoofdstuk: r.hoofdstuk, klassieker: r.klassieker, tand: r.tand,
    maak: (rng) => {
      let items = shuffle(r.items, rng)
      while (items.every((t, i) => t === r.items[i])) items = shuffle(r.items, rng)
      return {
        id, herkomst: 'volgorde', hoofdstuk: r.hoofdstuk, sectie: sectieVan(r.hoofdstuk, r.kop) ?? '', soort: 'volgorde', label: 'Volgorde',
        stam: r.stam, opties: [], volgorde: r.items, items, uitleg: r.uitleg, tand: !!r.tand, chips: [],
      }
    },
  }
})
