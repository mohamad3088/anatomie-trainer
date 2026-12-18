// Therapie of verbetering (fi:gen:therapie, H9). De definities van H9:
//   therapie     genezend: maakt een zieke persoon terug gezond (Grieks therapeia)
//   verbetering  niet-genezend: tilt een gezonde persoon boven het normale uit (enhancement)
//   enkel informatie: meet of toont alleen (de sensoren van A14): verbetert niets, dus geen human enhancement
// Bij een bijwerking telt wat beoogd is (doctrine van het dubbele effect, migrainevoorbeeld): de migrainepatiënt
// behandelt zijn migraine (therapie, het hogere IQ is een niet-geïntendeerd neveneffect); wie geen migraine heeft,
// beoogt enkel het hogere IQ (verbetering).
// Vaste valoptie: "therapie, want het gebeurt met medische middelen" — H9 verwerpt het onderscheid via het medisch
// instrumentarium (toevallige ontwikkeling, onvoorspelbaar traject, onduidelijkheid over ziekte).
import type { Rng } from '../../../../lib/questions'
import type { Moeilijkheid } from '../../types'
import { kies, opties, type Situatie, type TrainerGenerator, type TrainerOptie } from './basis'

export type Doet = 'geneest' | 'verbetert' | 'informeert'
/** ziek = de persoon heeft de aandoening die de ingreep (beoogd) aanpakt */
export type TherapieData = { ziek: boolean; doet: Doet; medisch: boolean }
export type TherapieAntwoord = 'therapie' | 'verbetering' | 'informatie'

/** De regel van H9 (de enige plaats waar het antwoord vandaan komt). */
export function therapieRegel(d: TherapieData): TherapieAntwoord {
  if (d.doet === 'informeert') return 'informatie'
  if (d.doet === 'geneest' && d.ziek) return 'therapie'
  return 'verbetering'
}

const B = {
  def: 'H9 › Therapie en verbetering',
  onverantwoord: 'H9 › Onverantwoorde praktijken?',
  kritiek: 'H9 › Kritiek op technologie',
  migraine: 'H9 › Bijwerkingen: het migrainevoorbeeld',
}

export const THERAPIE_SITUATIES: Situatie<TherapieData>[] = [
  { id: 'betablokker-hart', uit: 'bron', bron: B.kritiek, data: { ziek: true, doet: 'geneest', medisch: true }, tekst: 'Een patiënt met hartritmestoornissen krijgt bètablokkers om zijn hartritme te herstellen.' },
  { id: 'betablokker-stress', uit: 'bron', bron: B.kritiek, data: { ziek: false, doet: 'verbetert', medisch: true }, tekst: 'Een gezonde muzikant neemt bètablokkers voor hun kalmerende werking, om minder zenuwachtig te zijn voor een optreden.' },
  { id: 'brandwonden', uit: 'bron', bron: B.kritiek, data: { ziek: true, doet: 'geneest', medisch: true }, tekst: 'Een chirurg herstelt met plastische chirurgie de brandwonden van een slachtoffer van een keukenbrand.' },
  { id: 'esthetisch', uit: 'bron', bron: B.kritiek, data: { ziek: false, doet: 'verbetert', medisch: true }, tekst: 'Een gezonde vrouw laat in een ziekenhuis door een plastisch chirurg een esthetische operatie uitvoeren om er mooier uit te zien.' },
  { id: 'rilatine-adhd', uit: 'bron', bron: B.kritiek, data: { ziek: true, doet: 'geneest', medisch: true }, tekst: 'Een kind met ADHD krijgt Rilatine voorgeschreven tegen zijn ADHD.' },
  { id: 'rilatine-student', uit: 'bron', bron: B.onverantwoord, data: { ziek: false, doet: 'verbetert', medisch: true }, tekst: 'Een student zonder ADHD neemt Rilatine om zich tijdens de blokperiode beter te concentreren.' },
  { id: 'doping', uit: 'bron', bron: B.onverantwoord, data: { ziek: false, doet: 'verbetert', medisch: true }, tekst: 'Een gezonde wielrenner gebruikt bloeddoping om sneller te rijden.' },
  { id: 'sensoren', uit: 'bron', bron: B.def, data: { ziek: false, doet: 'informeert', medisch: true }, tekst: 'Topsporters dragen tijdens hun trainingen sensoren die biologische signalen meten (bloedvolume, temperatuur, zuurstofopname).' },
  { id: 'migraine-patient', uit: 'bron', bron: B.migraine, data: { ziek: true, doet: 'geneest', medisch: true }, tekst: 'Een migrainepatiënt neemt een (fictief) middel tegen migraine. Het middel verhoogt als bijwerking ook zijn IQ.' },
  { id: 'migraine-gezond', uit: 'bron', bron: B.migraine, data: { ziek: false, doet: 'verbetert', medisch: true }, tekst: 'Iemand zonder migraine neemt een (fictief) middel tegen migraine, enkel omdat het als bijwerking het IQ verhoogt.' },
]

const NEUTRAAL: Situatie<TherapieData>[] = [
  { id: 'n-tand-ontsteking', uit: 'neutraal', bron: B.def, data: { ziek: true, doet: 'geneest', medisch: true }, tekst: 'Stel: een patiënt heeft een ontstoken tand (ziek). De tandarts behandelt de ontsteking zodat de tand terug gezond is.' },
  { id: 'n-bleken', uit: 'neutraal', bron: B.def, data: { ziek: false, doet: 'verbetert', medisch: true }, tekst: 'Stel: een patiënt met gezonde tanden (geen ziekte, geen klachten) laat ze door de tandarts bleken om ze witter te maken dan normaal.' },
  { id: 'n-foto', uit: 'neutraal', bron: B.def, data: { ziek: false, doet: 'informeert', medisch: true }, tekst: 'Stel: bij een gezonde patiënt zonder klachten neemt de tandarts een foto die alleen toont hoe de tanden ervoor staan. Er wordt niets behandeld of veranderd.' },
  { id: 'n-geheugen', uit: 'neutraal', bron: B.def, data: { ziek: false, doet: 'verbetert', medisch: false }, tekst: 'Stel: een gezonde student volgt thuis een programma dat zijn geheugen boven het normale moet tillen. Er komt geen arts of medisch middel aan te pas.' },
]

const OPT: Record<TherapieAntwoord | 'medisch', TrainerOptie> = {
  therapie: { tekst: 'Therapie: een genezende ingreep die een zieke persoon terug gezond maakt', sleutel: 'therapie', waarom: '' },
  verbetering: { tekst: 'Verbetering: een niet-genezende ingreep die een gezond persoon boven het normale uittilt', sleutel: 'verbetering', waarom: '' },
  informatie: { tekst: 'Geen van beide: het geeft enkel informatie en verbetert of geneest niets', sleutel: 'informatie', waarom: '' },
  medisch: { tekst: 'Therapie, want het gebeurt met medische middelen of door een arts', sleutel: 'medisch', waarom: 'H9 verwerpt het onderscheid via het medisch instrumentarium: of iets medisch is, hangt af van de context, technieken verliezen hun medisch statuut, en we weten niet precies wat ziekte is.' },
}
const WAAROM: Record<TherapieAntwoord, (d: TherapieData) => string> = {
  therapie: (d) => (d.ziek ? 'hier wordt een ziekte genezen.' : 'er is geen ziekte om te genezen: de persoon is gezond.'),
  verbetering: (d) => (d.doet === 'informeert' ? 'er wordt niets verbeterd: het geeft alleen informatie over de capaciteiten.' : d.ziek ? 'de ingreep beoogt de ziekte te genezen; een gunstige bijwerking maakt er geen verbetering van (dubbel effect).' : 'de persoon is gezond en wordt boven het normale uitgetild: dat is verbetering.'),
  informatie: (d) => (d.doet === 'informeert' ? 'het meet of toont alleen.' : 'de ingreep verandert wel iets aan de persoon: het is meer dan informatie.'),
}

function maak(rng: Rng, m: Moeilijkheid = 2) {
  const s = m === 1 && rng() < 0.5 ? kies(NEUTRAAL, rng) : kies(m === 1 ? [...THERAPIE_SITUATIES, ...NEUTRAAL] : THERAPIE_SITUATIES, rng)
  const juist = therapieRegel(s.data)
  const juistO = { ...OPT[juist], waarom: WAAROM[juist](s.data) }
  const fout = (['therapie', 'verbetering', 'informatie'] as TherapieAntwoord[]).filter((x) => x !== juist).map((x) => ({ ...OPT[x], waarom: WAAROM[x](s.data) }))
  // de valoptie "medisch = therapie" alleen als therapie niet het juiste antwoord is (anders twee juiste)
  const vierde = juist === 'therapie' ? null : OPT.medisch
  const foutLijst = vierde ? [...fout, vierde] : fout
  if (!vierde) foutLijst.push({ tekst: 'Verbetering, want elk medicijn of elke ingreep verandert het lichaam', sleutel: 'alles-verbetering', waarom: 'een genezende ingreep bij een zieke persoon is therapie, ook al verandert ze het lichaam.' })
  const extra = juist === 'therapie' && s.id.startsWith('migraine') ? ' Het hogere IQ is een niet-geïntendeerd neveneffect: de patiënt beoogt de genezing van zijn migraine (doctrine van het dubbele effect).' : ''
  return {
    kaartId: 'fi:gen:therapie',
    label: 'Therapie of verbetering · H9',
    situatie: s.tekst,
    vraag: 'Is dit volgens de les therapie of verbetering?',
    opties: opties(juistO, foutLijst, rng),
    uitleg: `Therapie = genezend, voor zieke mensen; verbetering = niet-genezend, voor gezonde mensen; iets wat alleen meet, verbetert niets (A14).${extra}${s.data.ziek ? '' : ' De persoon is gezond.'}`,
    bron: s.bron,
    tags: ['therapie', 'verbetering', ...(s.id.startsWith('migraine') ? ['doctrine-van-het-dubbele-effect'] : [])],
    controle: { ...s.data },
  }
}

export const THERAPIE: TrainerGenerator = {
  id: 'fi:gen:therapie',
  naam: 'Therapie of verbetering',
  uitleg: 'Gezond of ziek × genezend of niet × wat het doet (ook "enkel informeren", zoals de sensoren van A14). Situaties uit H9: bètablokkers, plastische chirurgie, Rilatine, doping, het migrainemiddel.',
  hoofdstuk: 'FI9',
  bron: B.def,
  tags: ['therapie', 'verbetering', 'doctrine-van-het-dubbele-effect'],
  maak,
}
