// Experimenten (fase 3, punt 9): gegenereerde transplantatieproeven (gespecificeerd / gedetermineerd) en de
// klassieke experimenten uit de samenvatting (wat toont het aan? welk experiment toonde dit aan?).
import { shuffle } from '../../../lib/questions'
import { kies, opgave, type Gen, type Keuze } from './basis'

// ---------- transplantatie (H2 › Differentiatie: taakverdeling) ----------
const PAREN = [
  { cel: 'Cellen van een gastrula die later oog zouden worden', eigen: 'oogweefsel', ander: 'gewoon rompweefsel', plaats: 'de romp van een neurula', ww: 'worden' },
  { cel: 'Een vroege cel uit het centrale zenuwstelsel', eigen: 'een zenuwcel', ander: 'een huidcel', plaats: 'de huid', ww: 'wordt' },
  { cel: 'Een embryonale cel die spier zou worden', eigen: 'een spiercel', ander: 'een neuron', plaats: 'een groep cellen die neuronen worden', ww: 'wordt' },
]
type Uitkomst = 'omgeving' | 'eigen' | 'isolatie'
const OPTIES: Record<'niet' | 'det' | 'spec' | 'mat', string> = {
  niet: 'Nog niet gedetermineerd (hooguit gespecificeerd): de nieuwe omgeving bepaalde haar lot',
  det: 'Gedetermineerd: haar lot ligt vast, ongeacht de omgeving',
  spec: 'Minstens gespecificeerd: in een neutrale omgeving volgt ze autonoom haar instructie; of ze gedetermineerd is, toont deze proef niet',
  mat: 'Al gematureerd: ze had haar functie al volledig verworven',
}
const JUIST: Record<Uitkomst, keyof typeof OPTIES> = { omgeving: 'niet', eigen: 'det', isolatie: 'spec' }
const WAAROM: Record<keyof typeof OPTIES, string> = {
  niet: 'Wordt een cel in een andere omgeving wat die omgeving maakt, dan was ze niet gedetermineerd: specificatie is nog labiel.',
  det: 'Alleen als de cel ook in een niet-neutrale omgeving haar eigen lot volgt, is ze gedetermineerd (onomkeerbaar).',
  spec: 'In een neutrale omgeving (petrischaal) differentieert een gespecificeerde cel autonoom; pas een niet-neutrale omgeving test de determinatie.',
  mat: 'Maturatie komt pas na specificatie en determinatie: de cel verwerft dan haar kenmerken, vaak met groei.',
}
function transplant(u: Uitkomst): Gen {
  const id = `bt:ex:transplant:${u}`
  return {
    id, herkomst: 'experiment', hoofdstuk: 'BT2', klassieker: u !== 'isolatie',
    maak: (rng) => {
      const p = kies(PAREN, rng)
      const stam = u === 'isolatie'
        ? `${p.cel} ${p.ww} geïsoleerd in een petrischaal (neutrale omgeving) en ${p.ww} ${p.eigen}. Wat besluit je?`
        : `${p.cel} ${p.ww} getransplanteerd naar ${p.plaats} en ${p.ww} ${u === 'omgeving' ? p.ander : `toch ${p.eigen}`}. Wat besluit je?`
      const juist = JUIST[u]
      return opgave({
        id, herkomst: 'experiment', hoofdstuk: 'BT2', kop: 'Differentiatie: taakverdeling', soort: 'experiment', label: 'Experiment · transplantatie', stam, uitleg: WAAROM[juist],
      }, (Object.keys(OPTIES) as (keyof typeof OPTIES)[]).map((k): Keuze => ({ tekst: OPTIES[k], juist: k === juist, waarom: WAAROM[k] })), rng)
    },
  }
}

// ---------- klassieke experimenten ----------
type Exp = { id: string; naam: string; opzet: string; besluit: string; familie: string; h: string; kop: string }
export const EXPERIMENTEN: Exp[] = [
  { id: 'gurdon', naam: 'Gurdon', familie: 'reprog', h: 'BT3', kop: 'Gurdon: klonen van kikkers (1962)', opzet: 'De kern van een darmepitheelcel van een (albino)kikkervisje wordt in een eicel zonder kern geplaatst; er groeien albinokikkers uit.', besluit: 'Een gedifferentieerde cel behoudt al haar genetische informatie, en differentiatie is omkeerbaar (reprogrammering)' },
  { id: 'yamanaka', naam: 'Yamanaka', familie: 'reprog', h: 'BT3', kop: 'Yamanaka: geïnduceerde pluripotente stamcellen (2006)', opzet: 'Muisfibroblasten krijgen een reeks transcriptiefactoren van pluripotente cellen; telkens wordt er één weggelaten.', besluit: 'Vier transcriptiefactoren (Oct4, Sox2, Klf4, c-Myc) volstaan om een gedifferentieerde cel tot een pluripotente iPS-cel te herprogrammeren' },
  { id: 'jenner', naam: 'Jenner', familie: 'vaccin', h: 'BT10', kop: 'Hoe werd het ontdekt?', opzet: 'Melkmeisjes die met het koepokkenvirus in contact kwamen, werden veel minder ziek van de pokken.', besluit: 'Contact met een gelijkend, mild virus beschermt tegen een later contact met het pokkenvirus' },
  { id: 'pasteur-cholera', naam: 'Pasteur (cholera bij kippen)', familie: 'vaccin', h: 'BT10', kop: 'Hoe werd het ontdekt?', opzet: 'Kippen krijgen eerst een oude cholera-cultuur en overleven; later krijgen ze een verse cultuur en overleven opnieuw, terwijl nieuwe kippen sterven.', besluit: 'Verzwakte bacteriën beschermen tegen de verse, ziekmakende bacteriën: een vaccinatie' },
  { id: 'pasteur-steriel', naam: 'Pasteur (opgekookt medium)', familie: 'spontaan', h: 'BT1', kop: 'Geen spontane generatie, wel energie', opzet: 'Een opgekookt (gesteriliseerd) medium blijft steriel.', besluit: 'Ook micro-organismen ontstaan niet spontaan uit dode materie (geen generatio spontanea)' },
  { id: 'redi', naam: 'Redi', familie: 'spontaan', h: 'BT1', kop: 'Geen spontane generatie, wel energie', opzet: 'Een vliegengaas over een pot met rottend vlees.', besluit: 'Maden ontstaan niet vanzelf uit rottend vlees: een gaas volstaat om ze te voorkomen' },
  { id: 'miller', naam: 'Miller-Urey', familie: 'oorsprong', h: 'BT1', kop: 'Het experiment van Miller-Urey', opzet: 'Waterdamp, methaan, ammoniak en waterstofgas, zonder O₂, met elektrische vonken als energie; na condensatie wordt de "oersoep" afgetapt.', besluit: 'Organische bouwstenen zoals aminozuren kunnen ontstaan uit gewone chemische reacties op de vroege aarde, mits er energie is' },
  { id: 'obob', naam: 'De ob/ob-muis', familie: 'leptine', h: 'BT11', kop: '11.8 De neuro-endocriene controle van het eetgedrag', opzet: 'Muizen met een mutatie in het ob-gen eten de hele dag en worden zwaarlijvig; met een leptine-injectie worden ze normaal.', besluit: 'Leptine uit het vetweefsel is een lange-termijnsignaal van verzadiging voor de hypothalamus' },
]
const anderen = (e: Exp, rng: () => number) => shuffle(EXPERIMENTEN.filter((x) => x.familie !== e.familie), rng).slice(0, 3)

function wat(e: Exp): Gen {
  const id = `bt:ex:wat:${e.id}`
  return {
    id, herkomst: 'experiment', hoofdstuk: e.h,
    maak: (rng) => opgave({
      id, herkomst: 'experiment', hoofdstuk: e.h, kop: e.kop, soort: 'experiment', label: 'Experiment · wat toont het aan?',
      stam: `${e.naam}: ${e.opzet} Wat toont dit aan?`, uitleg: `${e.besluit}.`,
    }, [{ tekst: e.besluit, juist: true, waarom: `${e.besluit}.` }, ...anderen(e, rng).map((x) => ({ tekst: x.besluit, juist: false, waarom: `Dat toont het experiment van ${x.naam} aan.` }))], rng),
  }
}
function wie(e: Exp): Gen {
  const id = `bt:ex:wie:${e.id}`
  return {
    id, herkomst: 'experiment', hoofdstuk: e.h,
    maak: (rng) => opgave({
      id, herkomst: 'experiment', hoofdstuk: e.h, kop: e.kop, soort: 'experiment', label: 'Experiment · wie?',
      stam: `Welk experiment toonde aan: ${e.besluit.charAt(0).toLowerCase()}${e.besluit.slice(1)}?`, uitleg: `${e.naam}: ${e.opzet}`,
    }, [{ tekst: e.naam, juist: true, waarom: e.opzet }, ...anderen(e, rng).map((x) => ({ tekst: x.naam, juist: false, waarom: `${x.naam} toonde aan: ${x.besluit.charAt(0).toLowerCase()}${x.besluit.slice(1)}.` }))], rng),
  }
}

export const EXPERIMENT: Gen[] = [...(['omgeving', 'eigen', 'isolatie'] as Uitkomst[]).map(transplant), ...EXPERIMENTEN.map(wat), ...EXPERIMENTEN.map(wie)]
