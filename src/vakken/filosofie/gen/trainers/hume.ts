// Hume (fi:gen:hume, H6). X veroorzaakt Y als (1) constante conjunctie: X is universeel verbonden met Y, (2) temporele
// prioriteit: X gaat vooraf aan Y, (3) contiguïteit: X en Y zijn spatio-temporeel aangrenzend. Elke voorwaarde apart is
// niet noodzakelijk (roken–longkanker, de bal op het kussen van Kant, trauma–stoornis) en samen zijn ze niet voldoende
// (de groep die samen ziek wordt). De vraag: welke voorwaarde is hier niet vervuld?
import type { Rng } from '../../../../lib/questions'
import type { Moeilijkheid } from '../../types'
import { kies, opties, type Situatie, type TrainerGenerator, type TrainerOptie } from './basis'

export type HumeData = { conjunctie: boolean; prioriteit: boolean; contiguiteit: boolean }
export type HumeAntwoord = 'conjunctie' | 'prioriteit' | 'contiguiteit' | 'geen'
/** Welke voorwaarde ontbreekt (in een situatie ontbreekt er hooguit één). */
export const humeRegel = (d: HumeData): HumeAntwoord => (!d.conjunctie ? 'conjunctie' : !d.prioriteit ? 'prioriteit' : !d.contiguiteit ? 'contiguiteit' : 'geen')

const BRON = 'H6 › Humes analyse van causaliteit'
const alles = { conjunctie: true, prioriteit: true, contiguiteit: true }
export const HUME_SITUATIES: Situatie<HumeData>[] = [
  { id: 'roken', uit: 'bron', bron: BRON, data: { ...alles, conjunctie: false }, tekst: 'Roken veroorzaakt longkanker. Toch krijgt niet elke roker longkanker, en ook niet-rokers krijgen het.', noot: 'Constante conjunctie is dus geen noodzakelijke voorwaarde.' },
  { id: 'kussen', uit: 'bron', bron: BRON, data: { ...alles, prioriteit: false }, tekst: 'Kant: een zware bal ligt op een kussen en veroorzaakt een kuil in het kussen. De bal en de kuil zijn er op hetzelfde moment.', noot: 'Temporele prioriteit is dus geen noodzakelijke voorwaarde.' },
  { id: 'trauma', uit: 'bron', bron: BRON, data: { ...alles, contiguiteit: false }, tekst: 'Een trauma in de kindertijd veroorzaakt een psychische stoornis, maar tussen beide liggen vele jaren.', noot: 'Contiguïteit is dus geen noodzakelijke voorwaarde. Let op: contiguïteit (aangrenzendheid) is iets anders dan continuïteit.' },
  { id: 'biljart', uit: 'bron', bron: BRON, data: alles, tekst: 'Telkens de keu tegen de biljartbal stoot, rolt de bal; eerst de stoot, dan het rollen; op dezelfde tafel, meteen.', noot: 'Het klassieke voorbeeld van Hume: alle drie de voorwaarden zijn vervuld.' },
  { id: 'groep', uit: 'bron', bron: BRON, data: alles, tekst: 'Mensen in een groep worden allemaal ziek, na elkaar, terwijl ze in elkaars nabijheid zijn. Je denkt aan een besmettelijke ziekte, maar misschien aten ze allemaal hetzelfde bedorven voedsel.', noot: 'Alle drie zijn vervuld en toch is het misschien geen oorzakelijk verband: samen zijn de voorwaarden niet voldoende.' },
]
function neutraal(d: HumeData): Situatie<HumeData> {
  const t = [
    d.conjunctie ? 'Telkens X optreedt, volgt Y.' : 'X en Y komen niet altijd samen voor: soms is er X zonder Y.',
    d.prioriteit ? 'X komt eerst, daarna Y.' : 'X en Y treden op precies hetzelfde moment op.',
    d.contiguiteit ? 'X en Y gebeuren op dezelfde plaats, kort na elkaar.' : 'Tussen X en Y liggen jaren.',
  ]
  return { id: `neutraal-${+d.conjunctie}${+d.prioriteit}${+d.contiguiteit}`, uit: 'neutraal', bron: BRON, data: d, tekst: `Stel: X veroorzaakt Y. ${t.join(' ')}` }
}

const OPT: Record<HumeAntwoord, TrainerOptie> = {
  conjunctie: { tekst: 'constante conjunctie', sleutel: 'conjunctie', waarom: '' },
  prioriteit: { tekst: 'temporele prioriteit', sleutel: 'prioriteit', waarom: '' },
  contiguiteit: { tekst: 'contiguïteit', sleutel: 'contiguiteit', waarom: '' },
  geen: { tekst: 'geen: alle drie zijn vervuld', sleutel: 'geen', waarom: '' },
}
const VERVULD: Record<Exclude<HumeAntwoord, 'geen'>, string> = {
  conjunctie: 'X en Y komen hier wel altijd samen voor',
  prioriteit: 'X gaat hier wel vooraf aan Y',
  contiguiteit: 'X en Y liggen hier wel dicht bij elkaar in ruimte en tijd',
}

function maak(rng: Rng, m: Moeilijkheid = 2) {
  const s = m === 1 && rng() < 0.5 ? neutraal(kies([alles, { ...alles, conjunctie: false }, { ...alles, prioriteit: false }, { ...alles, contiguiteit: false }], rng)) : kies(HUME_SITUATIES, rng)
  const j = humeRegel(s.data)
  const waarom = (k: HumeAntwoord) => (k === 'geen' ? `er ontbreekt wel een voorwaarde: ${OPT[j].tekst}.` : `${VERVULD[k]}.`)
  const juistW = j === 'geen' ? 'X en Y komen altijd samen voor, X gaat vooraf en ze grenzen aan elkaar.' : `die voorwaarde ontbreekt hier, en toch is er een oorzakelijk verband.`
  return {
    kaartId: 'fi:gen:hume',
    label: 'Hume en causaliteit · H6',
    situatie: s.tekst,
    vraag: 'Welke voorwaarde van Hume voor causaliteit is hier niet vervuld?',
    opties: opties({ ...OPT[j], waarom: juistW }, (Object.keys(OPT) as HumeAntwoord[]).filter((k) => k !== j).map((k) => ({ ...OPT[k], waarom: waarom(k) })), rng),
    uitleg: `Hume: X veroorzaakt Y bij constante conjunctie, temporele prioriteit en contiguïteit. Elk apart zijn ze geen noodzakelijke voorwaarde, samen geen voldoende voorwaarde.${s.noot ? ` ${s.noot}` : ''}`,
    bron: s.bron,
    tags: ['hume', ...(j === 'conjunctie' ? ['constante-conjunctie'] : j === 'prioriteit' ? ['temporele-prioriteit'] : j === 'contiguiteit' ? ['contiguiteit'] : ['causaliteit'])],
    controle: { ...s.data },
  }
}

export const HUME: TrainerGenerator = {
  id: 'fi:gen:hume',
  naam: 'Hume en causaliteit',
  uitleg: 'Welke voorwaarde voor causaliteit ontbreekt: constante conjunctie, temporele prioriteit of contiguïteit? Met de tegenvoorbeelden van H6 (roken, de bal op het kussen, trauma) en de biljartbal.',
  hoofdstuk: 'FI6',
  bron: BRON,
  tags: ['hume', 'constante-conjunctie', 'temporele-prioriteit', 'contiguiteit'],
  maak,
}
