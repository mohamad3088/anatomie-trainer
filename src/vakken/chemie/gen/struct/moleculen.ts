// Generatoren voor H4 (moleculen): hybridisatie van een gemarkeerd atoom, tellen (sp², σ, π), vlakheid, mesomerie,
// VBT-begrip, MO-diagrammen van diatomaire moleculen en ionen. Waarheid: data/struct/moleculen.ts + moltypes.ts
// (sterisch getal en hybridisatie worden uit de structuur berekend) en de MO-vulregels van de cursus.
import type { Moeilijkheid } from '../../types'
import { MOLECULEN } from '../../data/struct/moleculen'
import { HYB_LABEL, HYB_VAN_SG, buren, formule, gehybridiseerd, hybridisatie, sterischGetal, telHyb, telHybC, telPi, telSigma, type Atoom, type Hyb, type Molecuul } from '../../data/struct/moltypes'
import { begripOpgave, getalOpties, kans, kies, metBronId, neem, opgave, opties, redeneringen, shuffle, type Begrip, type OptieIn, type Rng, type StructGenerator } from './basis'

const S_VBT = 'ch4-4-2-valentiebindingstheorie'
const S_C = 'ch4-4-3-koolstofverbindingen'
const S_MES = 'ch4-4-4-mesomerie-resonanties'
const S_MO = 'ch4-4-5-moleculaire-orbitaaltheorie'

/** Moleculen bruikbaar voor atoomvragen (expliciete H, niet te controleren). */
const BRUIKBAAR = MOLECULEN.filter((m) => !m.hImpliciet && !m.teControleren)
const mNaam = (m: Molecuul) => `${m.naam} (${formule(m.formule)})`
const MOL = Object.fromEntries(MOLECULEN.map((m) => [m.id, m])) as Record<string, Molecuul>

// ---------------- 1. hybridisatie van een atoom ----------------

const ORDE = ['', 'enkel', 'dubbel', 'drievoudig']

/** Beschrijving van een atoom in woorden (zoals je het op een Lewisstructuur ziet). */
function beschrijf(m: Molecuul, a: Atoom): string {
  const b = buren(m, a.id)
  const groepen = new Map<string, number>()
  for (const x of b) {
    const k = `${ORDE[x.orde]} gebonden aan ${x.atoom.el}`
    groepen.set(k, (groepen.get(k) ?? 0) + 1)
  }
  const delen = [...groepen].map(([k, n]) => (n > 1 ? k.replace(/aan (\w+)$/, `aan ${n} × $1`) : k))
  const vp = a.vp ? ` met ${a.vp} vrij${a.vp > 1 ? 'e' : ''} elektronenpa${a.vp > 1 ? 'ren' : 'ar'}` : ' zonder vrije elektronenparen'
  const lad = a.lading ? ` (lading ${a.lading > 0 ? '+' : '−'}${Math.abs(a.lading) > 1 ? Math.abs(a.lading) : ''})` : ''
  return `het ${a.el}-atoom${lad} dat ${delen.join(', ')} is,${vp}`
}

const hybNaam = (h: Hyb) => HYB_LABEL[h]

function hybridisatieVraag(rng: Rng, m: Moeilijkheid) {
  const mol = kies(BRUIKBAAR.filter((x) => gehybridiseerd(x).length), rng)
  const a = kies(gehybridiseerd(mol), rng)
  const h = hybridisatie(mol, a)!
  const sg = sterischGetal(mol, a)
  const b = buren(mol, a.id)
  const fout1 = HYB_VAN_SG[b.length] // vrije paren vergeten
  const ordeSom = b.reduce((s, x) => s + x.orde, 0) + a.vp
  const fout2 = HYB_VAN_SG[ordeSom] // elke binding als aparte domeinen
  const fouten: OptieIn[] = (['sp', 'sp2', 'sp3'] as Hyb[])
    .filter((x) => x !== h)
    .map((x) => ({
      tekst: hybNaam(x),
      waarom:
        x === fout1 && a.vp ? `Alleen de ${b.length} gebonden atomen geteld; de ${a.vp} vrije paren tellen ook mee als domein.`
        : x === fout2 ? 'Een meervoudige binding telt als één domein, niet als twee of drie.'
        : `Sterisch getal ${sg} hoort bij ${hybNaam(h)}, niet bij ${hybNaam(x)}.`,
      mis: x === fout1 && a.vp ? 'vrije-paren-vergeten' : x === fout2 ? 'meervoudige-binding-meerdere-domeinen' : undefined,
    }))
  fouten.push({ tekst: 'niet gehybridiseerd (zuivere p-orbitalen)', waarom: 'Een atoom met twee of meer domeinen in de cursus is gehybridiseerd (H uitgezonderd).', mis: h === 'sp' ? 'sp-is-p' : undefined })
  return opgave({
    variant: `hyb:${mol.id}:${a.id}`,
    hoofdstuk: 'CH4',
    sectie: mol.atomen.some((x) => x.el === 'C') && a.el === 'C' ? S_C : S_VBT,
    vaardigheid: 'structuur',
    moeilijkheid: m,
    klassieker: ['aspartaam', 'alanine', 'azijnzuur', 'co2', 'water'].includes(mol.id),
    stam: `Welke hybridisatie heeft in ${mNaam(mol)} ${beschrijf(mol, a)}?`,
    opties: opties({ tekst: hybNaam(h), waarom: `Sterisch getal ${sg} (${b.length} gebonden ${b.length === 1 ? 'atoom' : 'atomen'} + ${a.vp} vrije ${a.vp === 1 ? 'paar' : 'paren'}) → ${hybNaam(h)}.` }, fouten, rng),
    stappen: [
      `Tel de gebonden atomen: ${b.length} (een meervoudige binding telt één keer).`,
      `Tel de vrije elektronenparen: ${a.vp}.`,
      `Sterisch getal = ${b.length} + ${a.vp} = ${sg} → ${hybNaam(h)} (${h === 'sp' ? 'lineair' : h === 'sp2' ? 'trigonaal vlak' : 'tetraëder'}).`,
    ],
    redeneringen: redeneringen(
      `Sterisch getal = gebonden atomen + vrije paren = ${b.length} + ${a.vp} = ${sg}, dus ${hybNaam(h)}.`,
      [`${hybNaam(h)}, want ${a.el} is altijd ${hybNaam(h)}.`, `Juist antwoord, foute reden: de hybridisatie hangt van de omgeving af (bv. O in C=O is sp², in O–H sp³).`],
      [`Sterisch getal ${sg}; ${sg} domeinen geven ${hybNaam(HYB_VAN_SG[sg === 4 ? 3 : sg + 1])}.`, 'Fout in de laatste stap: SG 2 = sp, 3 = sp², 4 = sp³.'],
      [`Het aantal π-bindingen bepaalt het sterisch getal.`, 'Verwisseld: π-bindingen komen uit niet-gehybridiseerde p-orbitalen; het SG telt σ-buren en vrije paren.'],
    ),
    bron: `Samenvatting ${mol.bron}`,
    figuur: { soort: 'molecuul', data: { id: mol.id, markeer: [a.id] }, alt: `Structuur van ${mol.naam} met een gemarkeerd atoom` },
  })
}

// ---------------- 2. tellen: sp², sp³, σ, π ----------------

function telVraag(rng: Rng, m: Moeilijkheid) {
  const vorm = kies(['sp2', 'sp2', 'sp3', 'sigma', 'pi'] as const, rng)
  const kandidaten = BRUIKBAAR.filter((x) => (vorm === 'sp2' ? telHyb(x, 'sp2') >= 2 : vorm === 'sp3' ? telHyb(x, 'sp3') >= 2 : vorm === 'pi' ? telPi(x) >= 1 : telSigma(x) >= 3))
  const mol = kies(kandidaten, rng)
  let juist: number
  const fouten: { waarde: number; waarom: string; mis?: string }[] = []
  let wat: string
  let stappen: string[]
  let red: [string, [string, string], [string, string], [string, string]]
  if (vorm === 'sp2' || vorm === 'sp3') {
    const h: Hyb = vorm
    juist = telHyb(mol, h)
    const alleenC = telHybC(mol, h)
    const atomen = gehybridiseerd(mol).filter((a) => hybridisatie(mol, a) === h)
    const els = [...new Set(atomen.map((a) => a.el))]
    if (alleenC !== juist) fouten.push({ waarde: alleenC, waarom: `Alleen de C-atomen geteld; ook ${els.filter((e) => e !== 'C').join(' en ')} ${h === 'sp2' ? 'kan sp² zijn (bv. O in C=O)' : 'telt mee'}.`, mis: 'alleen-c-atomen' })
    const metH = juist + mol.atomen.filter((a) => a.el === 'H').length
    fouten.push({ waarde: metH, waarom: 'H-atomen meegeteld: H hybridiseert nooit (alleen 1s).', mis: 'h-hybridiseert' })
    const ander = telHyb(mol, h === 'sp2' ? 'sp3' : 'sp2')
    if (ander !== juist) fouten.push({ waarde: ander, waarom: `Dat is het aantal ${h === 'sp2' ? 'sp³' : 'sp²'}-atomen.` })
    // vrije paren vergeten: atomen met (buren) = 3 tellen als sp²
    const vpVergeten = gehybridiseerd(mol).filter((a) => HYB_VAN_SG[buren(mol, a.id).length] === h).length
    if (vpVergeten !== juist) fouten.push({ waarde: vpVergeten, waarom: 'Alleen de gebonden atomen geteld, zonder vrije paren.', mis: 'vrije-paren-vergeten' })
    wat = `${hybNaam(h)}-gehybridiseerde atomen`
    stappen = [
      'Bepaal per atoom (behalve H) het sterisch getal: gebonden atomen + vrije paren.',
      `${h === 'sp2' ? 'SG 3' : 'SG 4'} → ${hybNaam(h)}: ${els.map((e) => `${atomen.filter((a) => a.el === e).length} × ${e}`).join(', ')}.`,
      `Totaal: ${juist}.`,
    ]
    red = [
      `Per atoom SG = buren + vrije paren; ${hybNaam(h)} bij SG ${h === 'sp2' ? 3 : 4}: ${juist} atomen (${els.join(', ')}).`,
      [`${juist}, want elke dubbele binding geeft twee ${hybNaam(h)}-atomen.`, 'Juist getal, foute reden: tel per atoom het sterisch getal (O met vrije paren telt ook, H nooit).'],
      [`SG per atoom juist bepaald; alleen de C-atomen tellen: ${alleenC}.`, 'Fout in de laatste stap: ook O en N hebben een hybridisatie.'],
      ['Het aantal sp²-atomen is het aantal π-bindingen.', 'Verwisseld: een π-binding verbindt twee sp²-atomen (of sp), en O met vrije paren kan sp² zijn.'],
    ]
  } else if (vorm === 'sigma') {
    juist = telSigma(mol)
    const zonderH = mol.bindingen.filter((b) => ![b.van, b.naar].some((id) => mol.atomen.find((a) => a.id === id)!.el === 'H')).length
    fouten.push({ waarde: zonderH, waarom: 'De bindingen met H zijn ook σ-bindingen.' })
    fouten.push({ waarde: juist + telPi(mol), waarom: 'σ + π samen geteld: een dubbele binding bevat één σ.' })
    fouten.push({ waarde: mol.bindingen.reduce((s, b) => s + b.orde, 0) + 0, waarom: 'Elke binding van orde n als n σ-bindingen geteld: een dubbele binding = 1 σ + 1 π.', mis: 'meervoudige-binding-meerdere-domeinen' })
    fouten.push({ waarde: mol.atomen.length, waarom: 'Het aantal atomen is niet het aantal bindingen.' })
    wat = 'σ-bindingen'
    stappen = ['Elke binding (enkel, dubbel of drievoudig) bevat precies één σ-binding.', `Tel alle bindingen, ook C–H en O–H: ${juist}.`]
    red = [`Elke binding bevat één σ: ${juist} bindingen = ${juist} σ.`, [`${juist}, want elk atoom vormt één σ-binding.`, 'Juist getal, foute reden: het gaat om het aantal bindingen, niet atomen.'], [`Eén σ per binding; een dubbele binding telt als twee σ.`, 'Fout in de laatste stap: dubbel = 1 σ + 1 π.'], ['σ-bindingen ontstaan uit zijdelingse overlap van p-orbitalen.', 'Verwisseld: dat zijn π-bindingen; σ overlapt op de as.']]
  } else {
    juist = telPi(mol)
    const meervoud = mol.bindingen.filter((b) => b.orde > 1).length
    if (meervoud !== juist) fouten.push({ waarde: meervoud, waarom: 'Een drievoudige binding bevat twee π-bindingen.' })
    fouten.push({ waarde: juist * 2, waarom: 'Elke π-binding dubbel geteld.' })
    fouten.push({ waarde: telSigma(mol), waarom: 'Dat is het aantal σ-bindingen.' })
    fouten.push({ waarde: telHyb(mol, 'sp2'), waarom: 'Het aantal sp²-atomen is niet het aantal π-bindingen.' })
    wat = 'π-bindingen'
    stappen = ['Een dubbele binding = 1 σ + 1 π; een drievoudige = 1 σ + 2 π.', `Tel: ${juist} π-bindingen.`]
    red = [`Per dubbele binding één π, per drievoudige twee: ${juist}.`, [`${juist}, want elk sp²-atoom vormt een π-binding.`, 'Juist getal, foute reden: tel per meervoudige binding.'], ['Eén π per meervoudige binding, ook bij een drievoudige.', 'Fout in de laatste stap: een drievoudige binding heeft twee π-bindingen.'], ['π-bindingen worden gevormd door hybride orbitalen.', 'Verwisseld: π komt uit niet-gehybridiseerde p-orbitalen.']]
  }
  return opgave({
    variant: `tel:${vorm}:${mol.id}`,
    hoofdstuk: 'CH4',
    sectie: S_C,
    vaardigheid: 'structuur',
    moeilijkheid: m,
    klassieker: mol.id === 'aspartaam' || mol.id === 'alanine',
    stam: `Hoeveel ${wat} bevat ${mNaam(mol)}?`,
    opties: getalOpties(juist, fouten, (x) => String(x), 1, [juist + 1, juist - 1, juist + 2, juist - 2, juist + 3].map((w) => ({ waarde: w, waarom: 'Verkeerd geteld.' })), 4, [0, 200]),
    stappen,
    redeneringen: redeneringen(red[0], red[1], red[2], red[3]),
    bron: `Samenvatting ${mol.bron}`,
    figuur: { soort: 'molecuul', data: { id: mol.id, toonHyb: false }, alt: `Structuur van ${mol.naam}` },
  })
}

// ---------------- 3. vlak of niet ----------------

const VLAK = ['formol', 'carbonaat', 'etheen', 'butadieen', 'hexatrieen', 'benzeen', 'naftaleen', 'antraceen', 'naftaceen', 'bh3', 'bcl3']
const NIET_VLAK: Record<string, [string, string?]> = {
  propadieen: ['het middelste C is sp: de twee π-bindingen staan loodrecht, dus de CH₂-groepen zijn 90° gedraaid', 'propadieen-vlak'],
  methaan: ['C is sp³: tetraëder'],
  ethaan: ['beide C zijn sp³: tetraëders', 'sp3-keten-vlak'],
  ethanol: ['de C- en O-atomen zijn sp³: tetraëders', 'sp3-keten-vlak'],
  ammoniak: ['N is sp³ (3 buren + 1 vrij paar): trigonale piramide'],
  chcl3: ['C is sp³: tetraëder'],
  ccl4: ['C is sp³: tetraëder'],
  diethylether: ['sp³-keten: tetraëders, vrij draaibaar', 'sp3-keten-vlak'],
  azijnzuur: ['het CH₃-koolstofatoom is sp³: de H-atomen steken uit het vlak'],
  alanine: ['het Cα en de CH₃-groep zijn sp³'],
}

function vlakVraag(rng: Rng, m: Moeilijkheid) {
  const nietVlak = kans(0.4, rng)
  const vlakNamen = VLAK.map((id) => MOL[id])
  const nvNamen = Object.keys(NIET_VLAK).map((id) => MOL[id])
  const juist = nietVlak ? kies(nvNamen, rng) : kies(vlakNamen, rng)
  const fouten: OptieIn[] = nietVlak
    ? neem(vlakNamen, 3, rng).map((x) => ({ tekst: mNaam(x), waarom: `${x.naam} is wel vlak: alle zware atomen sp² (of sp), p-orbitalen evenwijdig.` }))
    : neem(nvNamen, 3, rng).map((x) => ({ tekst: mNaam(x), waarom: `${x.naam} is niet vlak: ${NIET_VLAK[x.id][0]}.`, mis: NIET_VLAK[x.id][1] ?? 'tekening-is-vlak' }))
  return opgave({
    variant: `vlak:${nietVlak}:${juist.id}:${fouten.map((f) => f.tekst).sort().join('|')}`,
    hoofdstuk: 'CH4',
    sectie: S_C,
    vaardigheid: 'structuur',
    moeilijkheid: m,
    klassieker: juist.id === 'propadieen' || fouten.some((f) => f.tekst.startsWith('propadieen')),
    stam: nietVlak ? 'Welk van deze moleculen is NIET vlak (niet alle atomen in één vlak)?' : 'Welk van deze moleculen is volledig vlak (alle atomen in één vlak)?',
    opties: opties({ tekst: mNaam(juist), waarom: nietVlak ? `${juist.naam}: ${NIET_VLAK[juist.id][0]}.` : `${juist.naam}: alle zware atomen sp², p-orbitalen evenwijdig voor de π-bindingen.` }, fouten, rng),
    stappen: [
      'Bepaal de hybridisatie van elk zwaar atoom.',
      'Een sp³-centrum met drie of vier buren is een tetraëder of piramide: niet vlak.',
      'Alle atomen sp² (geconjugeerd of één C=X) met evenwijdige p-orbitalen: vlak. Let op propadieen: het sp-C draait de uiteinden 90°.',
    ],
    redeneringen: redeneringen(
      nietVlak ? `${juist.naam}: ${NIET_VLAK[juist.id][0]}; de andere zijn sp²-systemen.` : `${juist.naam}: alle zware atomen sp²; de π-overlap houdt alles in één vlak.`,
      ['Juist gekozen, want de Lewistekening van de andere moleculen is vlak.', 'Juiste keuze, foute reden: een tekening is altijd vlak; je moet in 3D denken.'],
      ['Hybridisaties juist bepaald; sp³-atomen liggen in één vlak met hun buren.', 'Fout in de laatste stap: sp³ is tetraëdrisch.'],
      ['Een molecule is vlak als het een ring heeft.', 'Verwisseld: het gaat om de hybridisatie (sp² en evenwijdige p-orbitalen), niet om ringen.'],
    ),
    bron: 'Samenvatting H4, 4.3 Koolstofverbindingen ("Geometrie en functie", "Een VBT-tekening maken")',
  })
}

// ---------------- 4. mesomerie ----------------

const MESOMEER = ['carbonaat', 'benzeen', 'naftaleen', 'antraceen']
const NIET_MESOMEER = ['etheen', 'formol', 'ethaan', 'methaan', 'co2', 'water', 'ethyn', 'ammoniak']

const MES_BEGRIP: Begrip[] = [
  {
    id: 'pijl', sectie: S_MES,
    stammen: ['Wat stelt de dubbelkoppige pijl (↔) tussen resonantievormen voor?', 'Welke uitspraak over resonantievormen van het carbonaation is juist?'],
    juist: 'de echte structuur ligt ertussen (gedelokaliseerd); het is geen evenwicht tussen twee stoffen', jw: 'Resonantie is geen chemisch evenwicht: één gedelokaliseerde structuur.',
    fouten: [['het molecule wisselt snel heen en weer tussen de vormen', 'Er wordt niet gewisseld: de echte structuur is één gedelokaliseerde vorm.', 'resonantie-evenwicht'], ['het is een chemisch evenwicht zoals bij een zuur-basereactie', 'Daarvoor gebruikt men ⇌; ↔ is geen evenwicht.', 'resonantie-evenwicht'], ['de vorm met de meeste dubbele bindingen is de echte', 'Geen enkele afzonderlijke vorm is de echte.'], ['in CO₃²⁻ is één C–O-binding korter dan de andere twee', 'Experimenteel zijn ze even lang.']],
    stappen: ['De VBT-orbitalen zijn gelokaliseerd; de werkelijkheid niet altijd.', 'De echte structuur ligt tussen de resonantievormen: de elektronen zijn gedelokaliseerd.', 'Daarom ↔, geen ⇌; alle C–O in CO₃²⁻ zijn even lang en resonantie geeft extra stabiliteit.'],
    red: ['Resonantievormen zijn tekeningen van één gedelokaliseerde werkelijkheid: ↔, geen ⇌.', ['De echte structuur ligt ertussen, want het molecule is meestal in de stabielste vorm.', 'Juist antwoord, foute reden: er is geen "meestal": de echte structuur is één tussenvorm.'], ['De elektronen zijn gedelokaliseerd; dus wisselen de vormen elkaar snel af.', 'Fout in de laatste stap: delokalisatie is geen wisselen.'], ['↔ betekent hetzelfde als ⇌.', 'Verwisseld: ⇌ is een chemisch evenwicht tussen stoffen.']],
    bron: 'Samenvatting H4, 4.4 Mesomerie en resonanties',
  },
]

function mesomerieVraag(rng: Rng, m: Moeilijkheid) {
  if (kans(0.35, rng)) return begripOpgave(MES_BEGRIP[0], 'CH4', rng, m, 'mes')
  const welke = kans(0.6, rng)
  const juist = MOL[welke ? kies(MESOMEER, rng) : kies(NIET_MESOMEER, rng)]
  const fouten = (welke ? neem(NIET_MESOMEER, 3, rng) : neem(MESOMEER, 3, rng)).map((id) => ({
    tekst: mNaam(MOL[id]),
    waarom: welke ? `${MOL[id].naam} heeft één eenduidige VBT-structuur.` : `${MOL[id].naam} is mesomeer: meerdere gelijkwaardige VBT-structuren.`,
  }))
  return opgave({
    variant: `mes:${welke}:${juist.id}:${fouten.map((f) => f.tekst).sort().join('|')}`,
    hoofdstuk: 'CH4',
    sectie: S_MES,
    vaardigheid: 'structuur',
    moeilijkheid: m,
    stam: welke ? 'Voor welk deeltje kan je meerdere gelijkwaardige VBT-structuren (resonantievormen) tekenen?' : 'Welk deeltje is NIET mesomeer?',
    opties: opties({ tekst: mNaam(juist), waarom: welke ? `${juist.naam}: ${juist.grensstructuren ?? 'meerdere'} gelijkwaardige structuren, gedelokaliseerde π-elektronen.` : `${juist.naam}: één eenduidige VBT-structuur.` }, fouten, rng),
    stappen: ['Mesomeer = de VBT-structuur is niet eenduidig: de π-elektronen (of de lading) kunnen op meerdere gelijkwaardige plaatsen staan.', 'Voorbeelden: CO₃²⁻ (3 vormen, alle C–O even lang), benzeen (2 Kekulé-vormen) en de acenen.', 'Een enkele geïsoleerde dubbele binding (etheen, formol) is niet mesomeer.'],
    redeneringen: redeneringen(
      'Mesomeer als je de dubbele binding(en) op meerdere gelijkwaardige plaatsen kan tekenen.',
      ['Juist gekozen, want alleen ionen zijn mesomeer.', 'Juiste keuze, foute reden: ook neutrale moleculen zoals benzeen zijn mesomeer.'],
      ['Mesomerie vraagt een π-binding; dus is elk molecule met een dubbele binding mesomeer.', 'Fout in de laatste stap: de π-binding moet op meerdere gelijkwaardige plaatsen kunnen staan.'],
      ['Mesomerie betekent dat het molecule tussen twee vormen heen en weer schakelt.', 'Verwisseld: de echte structuur ligt ertussen (geen evenwicht).'],
    ),
    bron: 'Samenvatting H4, 4.4 Mesomerie en resonanties',
  })
}

// ---------------- 5. VBT-begrip ----------------

const VBT: Begrip[] = [
  {
    id: 'pisigma', sectie: S_C, klassieker: true,
    stammen: ['Waarom is een C=C-binding (± 728 kJ/mol) niet twee keer zo sterk als een C–C-binding (± 376 kJ/mol)?', 'Welke binding is sterker: een σ- of een π-binding?'],
    juist: 'een π-binding is zwakker dan een σ-binding: de overlap naast de as is minder efficiënt', jw: 'π-overlap ligt buiten de interkernas.',
    fouten: [['een π-binding is sterker dan een σ-binding', 'Omgekeerd.', 'pi-sterker-dan-sigma'], ['beide zijn even sterk; het verschil komt van de vrije paren', 'σ en π verschillen in sterkte.'], ['de dubbele binding bestaat uit twee σ-bindingen', 'Een dubbele binding = 1 σ + 1 π.', 'meervoudige-binding-meerdere-domeinen']],
    stappen: ['Dubbel = σ + π.', 'σ overlapt op de as (efficiënt), π naast de as (minder efficiënt).', 'Dus de π-bijdrage is kleiner dan een σ: 728 < 2 × 376.'],
    red: ['Dubbel = σ + π, en π is zwakker dan σ: 728 < 2 × 376.', ['π is zwakker, want π-elektronen zitten verder van de kernen en zijn daardoor sterker gebonden.', 'Juist besluit, foute reden: verder van de as = minder overlap = zwakker.'], ['Dubbel = σ + π; π overlapt beter, dus de dubbele binding zou sterker moeten zijn.', 'Fout in de laatste stap: π overlapt minder goed.'], ['De σ-binding komt uit zijdelingse overlap.', 'Verwisseld: σ op de as, π naast de as.']],
    bron: 'Samenvatting H4, 4.3 Koolstofverbindingen',
  },
  {
    id: 'draaien', sectie: S_C,
    stammen: ['Waarom kan je rond een C=C-binding niet vrij draaien, rond een C–C-binding wel?', 'Waarom bestaan er cis- en trans-vormen bij een C=C-binding?'],
    juist: 'draaien zou de zijdelingse overlap van de p-orbitalen (de π-binding) breken', jw: 'De π-binding houdt de p-orbitalen evenwijdig.',
    fouten: [['de σ-binding van een dubbele binding is te kort om te draaien', 'De σ-binding is rotatiesymmetrisch; het is de π-binding die draaien verhindert.'], ['ook rond C=C draait het vrij; cis en trans wisselen voortdurend', 'Draaien breekt de π-binding.', 'pi-vrij-draaien'], ['sp²-atomen hebben vrije paren die in de weg zitten', 'Het gaat om de p-orbitalen van de π-binding.']],
    stappen: ['σ-overlap is rotatiesymmetrisch: draaien rond C–C kan.', 'π: twee evenwijdige p-orbitalen overlappen zijdelings.', 'Draaien zet ze loodrecht: de π-binding breekt. Dus geen vrije rotatie.'],
    red: ['De π-overlap vraagt evenwijdige p-orbitalen; draaien breekt die.', ['Niet vrij draaien, want een dubbele binding is zwaarder.', 'Juist besluit, foute reden: het gaat om de π-overlap.'], ['De π-binding is zijdelings; draaien laat de overlap intact.', 'Fout in de laatste stap: draaien zet de p-orbitalen loodrecht.'], ['De σ-binding verhindert de rotatie.', 'Verwisseld: σ is rotatiesymmetrisch.']],
    bron: 'Samenvatting H4, 4.3 Koolstofverbindingen',
  },
  {
    id: 'water', sectie: S_VBT, klassieker: true,
    stammen: ['Waarom is H₂O gebogen en CO₂ lineair, hoewel het centrale atoom in beide twee buren heeft?', 'Waarom is water geen lineair molecule?'],
    juist: 'O in water heeft 2 vrije paren (SG 4, sp³), C in CO₂ heeft er geen (SG 2, sp)', jw: 'De vrije paren tellen mee in het sterisch getal.',
    fouten: [['beide zijn lineair; water lijkt alleen gebogen op tekeningen', 'Water is gebogen.', 'h2o-lineair'], ['het aantal gebonden atomen bepaalt de geometrie: beide zijn sp', 'Ook vrije paren tellen mee.', 'gebonden-atomen-bepalen-hybridisatie'], ['de dubbele bindingen in CO₂ duwen de O-atomen recht', 'Een dubbele binding telt als één domein; het verschil zijn de vrije paren op O in water.']],
    stappen: ['O in H₂O: 2 buren + 2 vrije paren = SG 4 → sp³, gebogen.', 'C in CO₂: 2 buren + 0 vrije paren = SG 2 → sp, lineair.', 'Dus de vrije paren maken het verschil.'],
    red: ['SG = buren + vrije paren: O in water 4 (sp³), C in CO₂ 2 (sp).', ['Water is gebogen, want H is kleiner dan O.', 'Juist besluit, foute reden: het gaat om de vrije paren.'], ['O in water heeft 2 buren en 2 vrije paren, dus SG 2: sp.', 'Fout in de laatste stap: 2 + 2 = 4.'], ['De π-bindingen bepalen het sterisch getal.', 'Verwisseld: het SG telt σ-buren en vrije paren.']],
    bron: 'Samenvatting H4, 4.2 "Het sterisch getal bepaalt de hybridisatie"',
  },
  {
    id: 'hybride', sectie: S_VBT,
    stammen: ['Welke orbitalen vormen de π-binding in etheen?', 'Waaruit bestaat de π-binding van een C=C-binding?'],
    juist: 'de niet-gehybridiseerde p-orbitalen van de twee sp²-koolstofatomen', jw: 'π komt alleen uit niet-gehybridiseerde p-orbitalen.',
    fouten: [['twee sp²-hybride orbitalen', 'Hybride orbitalen bouwen het σ-skelet of dragen vrije paren.', 'hybride-vormt-pi'], ['het 1s-orbitaal van H en een p-orbitaal van C', 'H vormt alleen σ-bindingen.', 'h-hybridiseert'], ['een sp³-orbitaal en een p-orbitaal', 'In etheen zijn de C-atomen sp².']],
    stappen: ['C in etheen: SG 3 → sp² (drie hybride orbitalen voor σ).', 'Eén p-orbitaal blijft over, loodrecht op het vlak.', 'De twee p-orbitalen overlappen zijdelings: de π-binding.'],
    red: ['sp² gebruikt 2s + 2 p-orbitalen; de derde p blijft over en vormt de π-binding.', ['p-orbitalen, want π-bindingen zijn altijd langer.', 'Juist antwoord, foute reden: het gaat om de zijdelingse overlap van de overgebleven p-orbitalen.'], ['sp² laat één p-orbitaal over; de π-binding komt uit de sp²-orbitalen.', 'Fout in de laatste stap: de overgebleven p vormt de π.'], ['Hybride orbitalen vormen de π, p-orbitalen de σ.', 'Verwisseld.']],
    bron: 'Samenvatting H4, 4.2 De valentiebindingstheorie',
  },
  {
    id: 'promotie', sectie: S_VBT,
    stammen: ['Waarom hybridiseert koolstof in methaan, hoewel promotie en hybridisatie energie kosten?', 'Wanneer hybridiseert een atoom?'],
    juist: 'alleen in functie van binding: na binding ligt het geheel lager in energie', jw: 'Promotie en hybridisatie kosten energie maar leveren meer bindingen op.',
    fouten: [['een vrij C-atoom is altijd sp³ gehybridiseerd', 'Een atoom hybridiseert niet op zichzelf.', 'hybridisatie-vanzelf'], ['hybride orbitalen liggen lager in energie dan het 2s-orbitaal', 'Hybridisatie kost energie; de winst komt uit de bindingen.'], ['omdat het 2p-orbitaal leeg moet zijn', 'Het gaat om het bindingsvermogen (vier bindingen) en de geometrie.']],
    stappen: ['C (2s² 2p²) heeft maar twee ongepaarde elektronen.', 'Promotie + hybridisatie: vier gelijke sp³-orbitalen, vier bindingen.', 'Die extra bindingen leveren meer energie op dan de promotie kost.'],
    red: ['Hybridisatie kost energie maar levert meer en betere bindingen op: netto lager.', ['Omdat sp³-orbitalen stabieler zijn dan s en p.', 'Juist besluit, foute reden: de winst komt uit de binding.'], ['Promotie kost energie; dus gebeurt ze spontaan in elk vrij atoom.', 'Fout in de laatste stap: alleen in functie van binding.'], ['Hybridisatie levert minder orbitalen op dan je erin stopt.', 'Verwisseld: altijd evenveel hybride orbitalen als atoomorbitalen.']],
    bron: 'Samenvatting H4, 4.2 "Hybridisatie"',
  },
]

// ---------------- 6. MO-diagrammen ----------------

type Soort = 's' | 'p2' | 'p2-licht'
/** Valentie-elektronen per atoom; soort: s-type (H/He, groep 1/2), p-type 2e periode (licht: σ2p boven π2p tot N). */
const ATOOM: Record<string, { ve: number; soort: Soort }> = {
  H: { ve: 1, soort: 's' }, He: { ve: 2, soort: 's' }, Li: { ve: 1, soort: 's' }, Be: { ve: 2, soort: 's' }, Na: { ve: 1, soort: 's' }, Mg: { ve: 2, soort: 's' }, K: { ve: 1, soort: 's' }, Ca: { ve: 2, soort: 's' },
  B: { ve: 3, soort: 'p2-licht' }, C: { ve: 4, soort: 'p2-licht' }, N: { ve: 5, soort: 'p2-licht' }, O: { ve: 6, soort: 'p2' }, F: { ve: 7, soort: 'p2' }, Ne: { ve: 8, soort: 'p2' },
}
const LADING: Record<number, string> = { 0: '', 1: '⁺', [-1]: '⁻', 2: '²⁺', [-2]: '²⁻' }
const DEELTJES: [string, number][] = [
  ['H', 0], ['H', 1], ['H', -1], ['He', 0], ['He', 1], ['Li', 0], ['Be', 0], ['Be', 1], ['Na', 0], ['Mg', 0], ['Mg', 1], ['K', 0], ['Ca', 0],
  ['B', 0], ['C', 0], ['N', 0], ['N', 1], ['O', 0], ['O', 1], ['O', -1], ['O', -2], ['F', 0], ['F', 1], ['Ne', 0],
]

type Niveau = { naam: string; bindend: boolean; n: number }
/** Niveaus in volgorde van stijgende energie (valentie). */
function niveaus(s: Soort, el: string): Niveau[] {
  if (s === 's') {
    const k = el === 'H' || el === 'He' ? '1s' : el === 'Li' || el === 'Be' ? '2s' : el === 'Na' || el === 'Mg' ? '3s' : '4s'
    return [{ naam: `σ${k}`, bindend: true, n: 1 }, { naam: `σ*${k}`, bindend: false, n: 1 }]
  }
  const s2 = [{ naam: 'σ2s', bindend: true, n: 1 }, { naam: 'σ*2s', bindend: false, n: 1 }]
  const sig = { naam: 'σ2p', bindend: true, n: 1 }
  const pi = { naam: 'π2p', bindend: true, n: 2 }
  return [...s2, ...(s === 'p2-licht' ? [pi, sig] : [sig, pi]), { naam: 'π*2p', bindend: false, n: 2 }, { naam: 'σ*2p', bindend: false, n: 1 }]
}

type MO = { naam: string; e: number; bindend: number; anti: number; bo: number; ongepaard: number; config: string; soort: Soort }
function mo(el: string, q: number): MO {
  const a = ATOOM[el]
  const e = 2 * a.ve - q
  let rest = e
  let bindend = 0
  let anti = 0
  let ongepaard = 0
  const delen: string[] = []
  for (const nv of niveaus(a.soort, el)) {
    if (rest <= 0) break
    const k = Math.min(rest, 2 * nv.n)
    rest -= k
    if (nv.bindend) bindend += k
    else anti += k
    // Hund: over n gelijke orbitalen eerst enkel
    ongepaard += k <= nv.n ? k : 2 * nv.n - k
    delen.push(`(${nv.naam})${k > 1 ? sup(k) : '¹'}`)
  }
  return { naam: `${el}₂${LADING[q]}`, e, bindend, anti, bo: (bindend - anti) / 2, ongepaard, config: delen.join(' '), soort: a.soort }
}
const sup = (n: number) => ({ 1: '¹', 2: '²', 3: '³', 4: '⁴' })[n] ?? String(n)
const boTekst = (b: number) => (b === 0 ? '0' : Number.isInteger(b) ? String(b) : `${Math.floor(b) ? Math.floor(b) + ' ' : ''}½`.trim())

function moVraag(rng: Rng, m: Moeilijkheid) {
  const [el, q] = kies(DEELTJES, rng)
  const x = mo(el, q)
  const mag = x.ongepaard ? `paramagnetisch (${x.ongepaard} ongepaard${x.ongepaard > 1 ? 'e' : ''} e⁻)` : 'diamagnetisch'
  const vorm = x.bo === 0 || ['He₂⁺', 'Be₂⁺', 'H₂⁺', 'Mg₂⁺'].includes(x.naam) ? kies(['bestaat', 'bo'] as const, rng) : kies(['bo', 'bo', 'mag'] as const, rng)
  const fig = { soort: 'mo', data: { el, lading: q, soort: x.soort }, alt: `MO-diagram van ${x.naam}` }
  const stappen = [
    `Valentie-elektronen: 2 × ${ATOOM[el].ve}${q ? ` ${q > 0 ? '−' : '+'} ${Math.abs(q)}` : ''} = ${x.e}.`,
    x.soort === 's' ? 'Vul σ en daarna σ* (zoals H₂ en He₂: groep 1 gedraagt zich als H, groep 2 als He).' : x.soort === 'p2-licht' ? 'Volgorde (Li₂–N₂): σ2s, σ*2s, π2p (×2), σ2p, π*2p (×2), σ*2p; gelijke π-niveaus eerst enkel bezetten (Hund).' : 'Volgorde (O₂–Ne₂): σ2s, σ*2s, σ2p, π2p (×2), π*2p (×2), σ*2p; gelijke π-niveaus eerst enkel bezetten (Hund).',
    `Configuratie: ${x.config}.`,
    `Bindingsorde = (${x.bindend} − ${x.anti}) / 2 = ${boTekst(x.bo)}; ${x.ongepaard ? `${x.ongepaard} ongepaard: paramagnetisch` : 'alles gepaard: diamagnetisch'}${x.bo === 0 ? '; bindingsorde 0: bestaat niet' : ''}.`,
  ]
  const red = redeneringen(
    `Vul ${x.e} valentie-elektronen in volgens de juiste volgorde: BO = (${x.bindend} − ${x.anti})/2 = ${boTekst(x.bo)}, ${x.ongepaard} ongepaard.`,
    [`BO ${boTekst(x.bo)}, want de Lewisstructuur van ${x.naam} heeft zoveel bindingen.`, 'Juist antwoord, foute reden: de Lewisstructuur kan geen halve bindingsorde of ongepaarde elektronen in O₂ verklaren; je hebt het MO-diagram nodig.'],
    [`Bindend ${x.bindend}, antibindend ${x.anti}; BO = ${x.bindend} − ${x.anti} = ${x.bindend - x.anti}.`, 'Fout in de laatste stap: delen door 2.'],
    ['Paramagnetisch = alle elektronen gepaard; diamagnetisch = ongepaarde elektronen.', 'Verwisseld: ongepaarde elektronen maken een deeltje paramagnetisch.'],
  )
  if (vorm === 'bestaat') {
    const bestaat = x.bo > 0
    const juist = bestaat ? `ja: bindingsorde ${boTekst(x.bo)}` : 'nee: bindingsorde 0'
    const fouten: OptieIn[] = [
      { tekst: bestaat ? 'nee: bindingsorde 0' : `ja: bindingsorde ${boTekst(x.bindend / 2)}`, waarom: bestaat ? 'Er zijn meer bindende dan antibindende elektronen.' : 'De antibindende elektronen heffen de bindende volledig op.', mis: bestaat ? (el === 'Be' || el === 'Mg' ? 'be2plus-bestaat-niet' : undefined) : 'bindingsorde-nul-bestaat' },
      { tekst: 'nee: een deeltje met een lading kan geen covalente binding hebben', waarom: 'H₂⁺ en He₂⁺ bestaan wel.', mis: 'be2plus-bestaat-niet' },
      { tekst: bestaat ? 'nee: een halve binding bestaat niet' : 'ja: elke twee atomen kunnen een binding vormen', waarom: bestaat ? 'De MOT laat halve bindingsordes toe: één elektron in een bindend orbitaal volstaat.' : 'Niet als de bindingsorde 0 is.', mis: bestaat ? 'be2plus-bestaat-niet' : 'bindingsorde-nul-bestaat' },
      { tekst: 'ja: bindingsorde 2', waarom: 'Bindingsorde = (bindend − antibindend)/2.' },
      { tekst: 'ja: bindingsorde 1', waarom: 'Bindingsorde = (bindend − antibindend)/2.' },
    ].filter((f) => f.tekst !== juist)
    return opgave({
      variant: `mo:bestaat:${x.naam}`,
      hoofdstuk: 'CH4',
      sectie: S_MO,
      vaardigheid: 'structuur',
      moeilijkheid: m,
      klassieker: ['Be₂⁺', 'He₂', 'He₂⁺', 'Be₂'].includes(x.naam),
      stam: `Bestaat ${x.naam} volgens de MO-theorie (in de gasfase)?`,
      opties: opties({ tekst: juist, waarom: bestaat ? 'Netto daling in energie: het deeltje bestaat.' : 'Geen netto daling: het deeltje bestaat niet.' }, fouten, rng),
      stappen,
      redeneringen: red,
      bron: 'Samenvatting H4, 4.5 De moleculaire-orbitaaltheorie ("Energiediagram en bindingsorde", alkali- en aardalkalimetalen)',
      figuur: fig,
    })
  }
  if (vorm === 'bo') {
    const o = getalOpties(
      x.bo,
      [
        { waarde: x.bindend / 2, waarom: 'De antibindende elektronen vergeten.' },
        { waarde: x.bindend - x.anti, waarom: 'Niet gedeeld door 2.' },
        { waarde: x.e / 2, waarom: 'Alle elektronen gedeeld door 2: antibindende elektronen tellen negatief.' },
        { waarde: x.bo + 0.5, waarom: 'Verkeerd ingevuld.' },
        { waarde: x.bo - 0.5, waarom: 'Verkeerd ingevuld.' },
      ],
      boTekst,
      0.5,
      [x.bo + 1, x.bo - 1, x.bo + 1.5].map((w) => ({ waarde: w, waarom: 'Verkeerd ingevuld.' })),
      4,
      [0, 4],
    )
    return opgave({
      variant: `mo:bo:${x.naam}`,
      hoofdstuk: 'CH4',
      sectie: S_MO,
      vaardigheid: 'structuur',
      moeilijkheid: m,
      klassieker: ['O₂', 'N₂', 'F₂'].includes(x.naam),
      stam: `Wat is de bindingsorde van ${x.naam} volgens het MO-diagram?`,
      opties: o,
      stappen,
      redeneringen: red,
      bron: 'Samenvatting H4, 4.5 De moleculaire-orbitaaltheorie',
      figuur: fig,
    })
  }
  const juist = `bindingsorde ${boTekst(x.bo)}, ${mag}`
  const andereMag = x.ongepaard ? 'diamagnetisch' : 'paramagnetisch (2 ongepaarde e⁻)'
  const fouten: OptieIn[] = shuffle(
    [
      { tekst: `bindingsorde ${boTekst(x.bo)}, ${andereMag}`, waarom: x.ongepaard ? `Er ${x.ongepaard > 1 ? 'zijn' : 'is'} ${x.ongepaard} ongepaard: paramagnetisch.` : 'Alle elektronen zijn gepaard: diamagnetisch.', mis: x.naam === 'O₂' ? 'lewis-o2-diamagnetisch' : 'para-dia-verwisseld' },
      { tekst: `bindingsorde ${boTekst(x.bindend - x.anti)}, ${mag}`, waarom: 'Niet gedeeld door 2.' },
      { tekst: `bindingsorde ${boTekst(x.bindend - x.anti)}, ${andereMag}`, waarom: 'Niet gedeeld door 2, en de magnetische eigenschap omgekeerd.', mis: 'para-dia-verwisseld' },
      { tekst: `bindingsorde ${boTekst(x.bindend / 2)}, ${mag}`, waarom: 'De antibindende elektronen vergeten.' },
      { tekst: `bindingsorde ${boTekst(x.bo + 1)}, ${andereMag}`, waarom: 'Verkeerd ingevuld.' },
    ],
    rng,
  ).filter((f) => f.tekst !== juist)
  return opgave({
    variant: `mo:mag:${x.naam}`,
    hoofdstuk: 'CH4',
    sectie: S_MO,
    vaardigheid: 'structuur',
    moeilijkheid: m,
    klassieker: x.naam === 'O₂',
    stam: `Wat zijn de bindingsorde en het magnetisch gedrag van ${x.naam}?`,
    opties: opties({ tekst: juist, waarom: `BO = (${x.bindend} − ${x.anti})/2; ${x.ongepaard} ongepaarde elektronen.` }, fouten, rng),
    stappen,
    redeneringen: red,
    bron: 'Samenvatting H4, 4.5 De moleculaire-orbitaaltheorie ("Diatomaire moleculen met p-orbitalen")',
    figuur: fig,
  })
}

function moVergelijk(rng: Rng, m: Moeilijkheid) {
  // rangschik op bindingssterkte (bindingsorde) of -lengte
  for (let i = 0; i < 100; i++) {
    const set = neem(DEELTJES.filter(([el]) => ATOOM[el].soort !== 's'), 3, rng).map(([el, q]) => mo(el, q))
    const bos = set.map((x) => x.bo)
    if (new Set(bos).size < 3 || bos.includes(0)) continue
    const lengte = kans(0.4, rng)
    const op = [...set].sort((a, b) => (lengte ? b.bo - a.bo : a.bo - b.bo))
    return opgave({
      variant: `mo:rang:${lengte}:${set.map((x) => x.naam).sort().join(',')}`,
      hoofdstuk: 'CH4',
      sectie: S_MO,
      vaardigheid: 'trends',
      moeilijkheid: m,
      stam: `Rangschik op ${lengte ? 'bindingslengte, van kort naar lang' : 'bindingssterkte, van zwak naar sterk'}: ${shuffle(set.map((x) => x.naam), rng).join(', ')}.`,
      opties: (() => {
        const t = op.map((x) => x.naam)
        const fouten: OptieIn[] = [{ tekst: [...t].reverse().join(' < '), waarom: lengte ? 'Omgekeerd: hogere bindingsorde = kortere binding.' : 'Omgekeerd: hogere bindingsorde = sterkere binding.' }]
        fouten.push({ tekst: [t[1], t[0], t[2]].join(' < '), waarom: 'Bindingsordes van de eerste twee verkeerd vergeleken.' })
        fouten.push({ tekst: [t[0], t[2], t[1]].join(' < '), waarom: 'Bindingsordes van de laatste twee verkeerd vergeleken.' })
        fouten.push({ tekst: [t[2], t[0], t[1]].join(' < '), waarom: 'Verkeerde volgorde van de bindingsordes.' })
        return opties({ tekst: t.join(' < '), waarom: `Bindingsordes: ${op.map((x) => `${x.naam} ${boTekst(x.bo)}`).join(', ')}.` }, fouten, rng)
      })(),
      stappen: [...set.map((x) => `${x.naam}: ${x.config} → BO ${boTekst(x.bo)}.`), lengte ? 'Hogere bindingsorde = kortere binding.' : 'Hogere bindingsorde = sterkere binding.'],
      redeneringen: redeneringen(
        `Bindingsordes uit het MO-diagram; hogere orde = ${lengte ? 'korter' : 'sterker'}: ${op.map((x) => x.naam).join(' < ')}.`,
        ['Juiste volgorde, want zwaardere atomen binden sterker.', 'Juist antwoord, foute reden: het gaat om de bindingsorde.'],
        [`Bindingsordes juist bepaald; hogere orde = ${lengte ? 'langere' : 'zwakkere'} binding.`, 'Fout in de laatste stap: het verband omgekeerd.'],
        ['Hoe meer ongepaarde elektronen, hoe sterker de binding.', 'Verwisseld: ongepaarde elektronen bepalen het magnetisme, niet de sterkte.'],
      ),
      bron: 'Samenvatting H4, 4.5 ("F₂ < O₂ < N₂"; lagere bindingsorde = langere en zwakkere binding)',
    })
  }
  return moVraag(rng, m)
}

export const MOLECUUL_GENERATOREN: StructGenerator[] = metBronId([
  { id: 'ch:gen:mol-hybridisatie', titel: 'Hybridisatie van een atoom', hoofdstuk: 'CH4', vaardigheid: 'structuur', sectie: S_VBT, klassieker: true, maak: hybridisatieVraag },
  { id: 'ch:gen:mol-tellen', titel: 'Tellen: sp²-atomen, σ- en π-bindingen', hoofdstuk: 'CH4', vaardigheid: 'structuur', sectie: S_C, klassieker: true, maak: telVraag },
  { id: 'ch:gen:mol-vlak', titel: 'Vlak of niet?', hoofdstuk: 'CH4', vaardigheid: 'structuur', sectie: S_C, maak: vlakVraag },
  { id: 'ch:gen:mol-mesomerie', titel: 'Mesomerie en resonantievormen', hoofdstuk: 'CH4', vaardigheid: 'structuur', sectie: S_MES, maak: mesomerieVraag },
  { id: 'ch:gen:vbt-begrip', titel: 'VBT: σ, π en hybridisatie (begrip)', hoofdstuk: 'CH4', vaardigheid: 'stellingen', sectie: S_VBT, maak: (rng, m) => begripOpgave(kies(VBT, rng), 'CH4', rng, m, 'vbt') },
  { id: 'ch:gen:mo-diatoom', titel: 'MO-diagram: bindingsorde, magnetisme, bestaan', hoofdstuk: 'CH4', vaardigheid: 'structuur', sectie: S_MO, klassieker: true, maak: moVraag },
  { id: 'ch:gen:mo-rangschik', titel: 'MO: bindingssterkte en -lengte rangschikken', hoofdstuk: 'CH4', vaardigheid: 'trends', sectie: S_MO, maak: moVergelijk },
])

export { mo as moVan }

/** Voor de MO-tekening: de valentieniveaus (stijgende energie) met hun bezetting, en de atoomorbitalen per kant. */
export function moTekening(el: string, q: number) {
  const a = ATOOM[el]
  let rest = 2 * a.ve - q
  const mos = niveaus(a.soort, el).map((nv) => {
    const k = Math.max(0, Math.min(rest, 2 * nv.n))
    rest -= k
    return { ...nv, e: k }
  })
  const ao = a.soort === 's' ? [mos[0].naam.replace('σ', '')] : ['2s', '2p']
  return { naam: mo(el, q).naam, soort: a.soort, mos, ao }
}
