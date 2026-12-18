// Generatoren voor H4 kleur, bleaching en fluorescentie: λ rangschikken volgens conjugatie, complementaire kleur,
// λ = 1240/E, bleaching, Jablonski-processen, Stokes-verschuiving en fluorescentiediagnostiek.
// Waarheid: ABSORPTIE, CONJUGATIE, COMPLEMENTAIR, JABLONSKI, FLUORESCENTIE in data/struct/atomen.ts.
import type { Moeilijkheid } from '../../types'
import { ABSORPTIE, COMPLEMENTAIR, CONJUGATIE, JABLONSKI, complement } from '../../data/struct/atomen'
import { begripOpgave, fmt, geheel, getalOpties, kans, kies, metBronId, neem, opgave, opties, redeneringen, shuffle, volgordeOpties, type Begrip, type OptieIn, type Rng, type StructGenerator } from './basis'

const S_KLEUR = 'ch4-4-6-kleur'
const S_BLEACH = 'ch4-4-7-tandverkleuring-bleaching'
const S_FLUO = 'ch4-4-8-fluorescentie'
const S_DIAG = 'ch4-4-9-diagnostiek-basis'
const BRON_KLEUR = 'Samenvatting H4, 4.6 Kleur (dia H4_s56–s61); formularium p. 8 (kleurencirkel, λ = 1240/E)'

// ---------------- 1. conjugatie → λ en kleur ----------------

function conjugatieVraag(rng: Rng, m: Moeilijkheid) {
  const reeks = kies(['aceen', 'polyeen', 'gemengd'] as const, rng)
  const pool = ABSORPTIE.filter((a) => a.lambda && (reeks === 'gemengd' || a.reeks === reeks))
  if (kans(0.35, rng)) {
    // heeft deze stof een kleur?
    const a = kies(pool, rng)
    const kleur = a.waargenomen !== 'kleurloos'
    const juist = kleur ? `ja: ze absorbeert ${a.geabsorbeerd} (${a.lambda} nm) en ziet er ${a.waargenomen} uit` : `nee: ze absorbeert in het UV (${a.lambda} nm) en is kleurloos`
    const fouten: OptieIn[] = kleur
      ? [
          { tekst: `ja: ze ziet er ${a.geabsorbeerd} uit`, waarom: 'Je ziet de complementaire kleur van wat geabsorbeerd wordt.', mis: 'kleur-is-geabsorbeerd' },
          { tekst: `nee: ze absorbeert in het UV (${a.lambda} nm)`, waarom: `${a.lambda} nm ligt tussen 400 en 700 nm: zichtbaar.` },
          { tekst: 'ja: ze is zwart omdat ze licht absorbeert', waarom: 'Zwart = alle zichtbare golflengtes geabsorbeerd; hier één gebied.', mis: 'zwart-is-kleur' },
          { tekst: `ja: ze zendt zelf ${a.waargenomen} licht uit`, waarom: 'Gewone kleur is teruggekaatst licht, geen emissie.', mis: 'absorptie-fluorescentie-verward' },
        ]
      : [
          { tekst: `ja: ze absorbeert ${a.lambda} nm en ziet er geel uit`, waarom: `${a.lambda} nm ligt in het UV (< 400 nm): onzichtbaar.` },
          { tekst: 'nee: zonder ringen is er nooit kleur', waarom: 'Kleur vraagt een lang geconjugeerd systeem, geen ring (β-caroteen heeft er geen nodig).', mis: 'ring-nodig-voor-kleur' },
          { tekst: 'ja: ze is zwart omdat ze UV absorbeert', waarom: 'UV-absorptie zie je niet; al het zichtbare licht komt terug.', mis: 'zwart-is-kleur' },
          { tekst: 'nee: alleen metalen hebben een kleur', waarom: 'Organische moleculen met een lang geconjugeerd systeem zijn gekleurd.' },
        ]
    return opgave({
      variant: `conj:kleur:${a.molecule}`,
      hoofdstuk: 'CH4',
      sectie: S_KLEUR,
      vaardigheid: 'structuur',
      moeilijkheid: m,
      klassieker: a.reeks === 'polyeen',
      stam: `${a.molecule.charAt(0).toUpperCase() + a.molecule.slice(1)} absorbeert het sterkst bij ${a.lambda} nm. Heeft ${a.molecule} een kleur?`,
      opties: opties({ tekst: juist, waarom: kleur ? `Zichtbaar (400–700 nm): je ziet de complementaire kleur van ${a.geabsorbeerd}.` : 'Onder 400 nm: UV, onzichtbaar, al het zichtbare licht komt terug.' }, fouten, rng),
      stappen: ['Zichtbaar licht: 400–700 nm.', `${a.lambda} nm is ${kleur ? 'zichtbaar' : 'UV'}.`, kleur ? `Geabsorbeerd ${a.geabsorbeerd} → waargenomen complementaire kleur ${a.waargenomen}.` : 'Geen zichtbare absorptie: kleurloos.'],
      redeneringen: redeneringen(
        kleur ? `${a.lambda} nm is zichtbaar (${a.geabsorbeerd}); de stof kaatst de rest terug en ziet er ${a.waargenomen} uit.` : `${a.lambda} nm < 400 nm: UV; al het zichtbare licht wordt teruggekaatst: kleurloos.`,
        [kleur ? `Ja, want ${a.molecule} heeft ringen.` : 'Nee, want er is geen ring.', 'Juist besluit, foute reden: het gaat om de lengte van het geconjugeerde systeem en waar λ valt.'],
        [kleur ? `${a.lambda} nm is zichtbaar; je ziet dus ${a.geabsorbeerd}.` : `${a.lambda} nm is zichtbaar, dus de stof heeft een kleur.`, kleur ? 'Fout in de laatste stap: je ziet de complementaire kleur.' : 'Fout: onder 400 nm is UV.'],
        ['Een gekleurde stof zendt zelf licht van die kleur uit.', 'Verwisseld: dat is fluorescentie; kleur is teruggekaatst licht.'],
      ),
      bron: `Samenvatting ${a.bron}`,
    })
  }
  const set = neem(pool, Math.min(pool.length, kies([3, 4], rng)), rng)
  const op = [...set].sort((a, b) => a.lambda! - b.lambda!)
  const lang = (x: string) => CONJUGATIE[x]
  return opgave({
    variant: `conj:rang:${set.map((a) => a.molecule).sort().join(',')}`,
    hoofdstuk: 'CH4',
    sectie: S_KLEUR,
    vaardigheid: 'trends',
    moeilijkheid: m,
    klassieker: true,
    stam: `Rangschik volgens de golflengte van het geabsorbeerde licht, van kort naar lang: ${shuffle(set.map((a) => a.molecule), rng).join(', ')}.`,
    opties: volgordeOpties(op.map((a) => a.molecule), ' < ', rng, {
      omgekeerd: 'Omgekeerd: hoe langer het geconjugeerde systeem, hoe kleiner de HOMO–LUMO-afstand en hoe LANGER λ.',
      misOmgekeerd: 'conjugatie-lambda-omgekeerd',
      wissel: (a, b) => `${a} en ${b} verwisseld: vergelijk de lengte van hun geconjugeerde systeem.`,
    }),
    stappen: [
      `Lengte van het geconjugeerde systeem: ${op.map((a) => `${a.molecule} ${lang(a.molecule)} ${a.reeks === 'aceen' ? 'ringen' : 'C=C'}`).join(', ')}.`,
      'Langer geconjugeerd → kleinere HOMO–LUMO-afstand → kleinere E → langere λ.',
      `Dus: ${op.map((a) => `${a.molecule} (${a.lambda} nm)`).join(' < ')}.`,
    ],
    redeneringen: redeneringen(
      'Hoe langer het geconjugeerde systeem, hoe kleiner ΔE(HOMO–LUMO) en hoe langer λ = hc/ΔE.',
      ['Juiste volgorde, want zwaardere moleculen absorberen langere golflengtes.', 'Juist antwoord, foute reden: het gaat om de lengte van de conjugatie, niet de massa.'],
      ['Langere conjugatie = kleinere ΔE; kleinere ΔE = kortere λ.', 'Fout in de laatste stap: λ = hc/E, dus kleinere E = langere λ.'],
      ['Langere conjugatie = grotere HOMO–LUMO-afstand.', 'Verwisseld: de afstand krimpt met de lengte.'],
    ),
    bron: `Samenvatting ${op[0].bron}`,
  })
}

// ---------------- 2. complementaire kleur ----------------

function complementVraag(rng: Rng, m: Moeilijkheid) {
  const metStof = kans(0.5, rng)
  const kleuren = COMPLEMENTAIR.flat()
  if (metStof) {
    const a = kies(ABSORPTIE.filter((x) => x.waargenomen !== 'kleurloos'), rng)
    const omgekeerd = kans(0.4, rng)
    const juist = omgekeerd ? a.geabsorbeerd : a.waargenomen
    const fouten = kleuren.filter((k) => k !== juist).map((k) => ({
      tekst: k,
      waarom: k === (omgekeerd ? a.waargenomen : a.geabsorbeerd) ? 'Geabsorbeerde en waargenomen kleur verwisseld.' : `${k} staat niet tegenover ${omgekeerd ? a.waargenomen : a.geabsorbeerd} in de kleurencirkel.`,
      mis: k === (omgekeerd ? a.waargenomen : a.geabsorbeerd) ? 'kleur-is-geabsorbeerd' : undefined,
    }))
    return opgave({
      variant: `compl:${a.molecule}:${omgekeerd}`,
      hoofdstuk: 'CH4',
      sectie: S_KLEUR,
      vaardigheid: 'structuur',
      moeilijkheid: m,
      stam: omgekeerd ? `${cap(a.molecule)} ziet er ${a.waargenomen} uit. Welke kleur absorbeert het vooral?` : `${cap(a.molecule)} absorbeert vooral ${a.geabsorbeerd} licht. Welke kleur heeft het?`,
      opties: opties({ tekst: juist, waarom: `${a.geabsorbeerd} en ${a.waargenomen} staan tegenover elkaar in de kleurencirkel.` }, fouten, rng),
      stappen: ['Een stof die één kleur absorbeert, kaatst de rest terug.', 'Je ziet de complementaire kleur: tegenover in de kleurencirkel (geel–paars, oranje–blauw, rood–groen).', `${a.geabsorbeerd} ↔ ${a.waargenomen}.`],
      redeneringen: redeneringen(
        `Geabsorbeerd ${a.geabsorbeerd}, teruggekaatst de rest: je ziet de complementaire kleur ${a.waargenomen}.`,
        [`${juist}, want ${a.molecule} bevat veel dubbele bindingen.`, 'Juist antwoord, foute reden: de kleur volgt uit de kleurencirkel.'],
        [`Complementaire kleur zoeken; dat is de naburige kleur in de cirkel.`, 'Fout: complementair = tegenover, niet ernaast.'],
        ['Je ziet de kleur die geabsorbeerd wordt.', 'Verwisseld: je ziet het teruggekaatste licht.'],
      ),
      bron: `Samenvatting ${a.bron}`,
    })
  }
  const k = kies(kleuren, rng)
  const c = complement(k)
  const fouten = kleuren.filter((x) => x !== c).map((x) => ({ tekst: x, waarom: x === k ? 'Dat is de geabsorbeerde kleur zelf.' : `${x} staat niet tegenover ${k}.`, mis: x === k ? 'kleur-is-geabsorbeerd' : undefined }))
  fouten.push({ tekst: 'zwart', waarom: 'Zwart = alle zichtbare golflengtes geabsorbeerd.', mis: 'zwart-is-kleur' })
  return opgave({
    variant: `compl:kleur:${k}`,
    hoofdstuk: 'CH4',
    sectie: S_KLEUR,
    vaardigheid: 'structuur',
    moeilijkheid: m,
    stam: `Een stof absorbeert vooral ${k} licht en kaatst de rest van het zichtbare licht terug. Welke kleur zie je?`,
    opties: opties({ tekst: c, waarom: `${c} staat tegenover ${k} in de kleurencirkel.` }, fouten, rng),
    stappen: ['Je ziet het teruggekaatste licht.', 'Dat is de complementaire kleur: tegenover in de kleurencirkel.', `${k} ↔ ${c}.`],
    redeneringen: redeneringen(
      `Het teruggekaatste licht mist ${k}: je ziet de complementaire kleur ${c}.`,
      [`${c}, want ${c} heeft een langere golflengte dan ${k}.`, 'Juist antwoord, foute reden: het gaat om de kleurencirkel, niet om "langer".'],
      ['Complementair zoeken: de kleur naast de geabsorbeerde.', 'Fout: tegenover, niet ernaast.'],
      ['Je ziet de geabsorbeerde kleur.', 'Verwisseld.'],
    ),
    bron: BRON_KLEUR,
  })
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// ---------------- 3. λ = 1240/E ----------------

function energieVraag(rng: Rng, m: Moeilijkheid) {
  const naarLambda = kans(0.6, rng)
  if (naarLambda) {
    const E = geheel(15, 50, rng) / 10 // 1,5–5,0 eV
    const l = 1240 / E
    const o = getalOpties(
      l,
      [
        { waarde: 1240 * E, waarom: 'Vermenigvuldigd in plaats van gedeeld: λ = 1240/E.', mis: 'golflengte-frequentie-recht' },
        { waarde: E / 1240 * 1e6, waarom: 'Formule omgekeerd.' },
        { waarde: 1240 / (E * 1.602), waarom: 'eV en J door elkaar gehaald.' },
      ],
      (x) => `${fmt(x, 0)} nm`,
      Math.max(40, l * 0.15),
      [l * 1.5, l / 1.5, l * 2].map((w) => ({ waarde: w, waarom: 'Rekenfout.' })),
    )
    const zichtbaar = l >= 400 && l <= 700
    return opgave({
      variant: `lambda:${E}`,
      hoofdstuk: 'CH4',
      sectie: S_KLEUR,
      vaardigheid: 'rekenen',
      moeilijkheid: m,
      stam: `De HOMO–LUMO-afstand van een molecule is ${fmt(E, 1)} eV. Bij welke golflengte absorbeert het? (λ [nm] = 1240 / E [eV])`,
      opties: o,
      stappen: [`λ = 1240 / ${fmt(E, 1)} = ${fmt(l, 0)} nm.`, zichtbaar ? 'Dat ligt in het zichtbare gebied (400–700 nm): het molecule is gekleurd.' : l < 400 ? 'Dat ligt onder 400 nm (UV): kleurloos.' : 'Dat ligt boven 700 nm (IR): geen zichtbare kleur door deze sprong.'],
      redeneringen: redeneringen(
        `λ = hc/E = 1240/${fmt(E, 1)} = ${fmt(l, 0)} nm.`,
        [`${fmt(l, 0)} nm, want hoe groter E, hoe langer λ.`, 'Juist getal, foute reden: λ is omgekeerd evenredig met E.'],
        [`λ = 1240 · ${fmt(E, 1)}.`, 'Fout in de laatste stap: delen, niet vermenigvuldigen.'],
        ['E = h · λ: energie en golflengte zijn recht evenredig.', 'Verwisseld: E = hc/λ.'],
      ),
      bron: BRON_KLEUR,
    })
  }
  const l = kies([275, 375, 406, 475, 520, 580, 633, 650], rng)
  const E = 1240 / l
  const o = getalOpties(
    E,
    [
      { waarde: l / 1240, waarom: 'Formule omgekeerd.' },
      { waarde: 1240 / (l / 10), waarom: 'Eenheden niet juist (nm).' },
      { waarde: E * 2, waarom: 'Rekenfout.' },
    ],
    (x) => `${fmt(x, 2)} eV`,
    Math.max(0.3, E * 0.15),
    [E * 1.5, E / 1.6, E + 1].map((w) => ({ waarde: w, waarom: 'Rekenfout.' })),
  )
  return opgave({
    variant: `energie:${l}`,
    hoofdstuk: 'CH4',
    sectie: S_KLEUR,
    vaardigheid: 'rekenen',
    moeilijkheid: m,
    stam: `Een molecule absorbeert licht van ${l} nm. Hoe groot is de energie van dat foton? (λ [nm] = 1240 / E [eV])`,
    opties: o,
    stappen: [`E = 1240 / λ = 1240 / ${l}.`, `E = ${fmt(E, 2)} eV.`],
    redeneringen: redeneringen(
      `E = 1240/λ = ${fmt(E, 2)} eV.`,
      [`${fmt(E, 2)} eV, want een langere golflengte geeft een hogere energie.`, 'Juist getal, foute reden: langere λ = lagere E.'],
      [`E = λ / 1240.`, 'Fout in de laatste stap: formule omgekeerd.'],
      ['E hangt af van de intensiteit van het licht.', 'Verwisseld: de intensiteit bepaalt het aantal fotonen, niet de energie per foton.'],
    ),
    bron: BRON_KLEUR,
  })
}

// ---------------- 4. bleaching en fluorescentie (begrip) ----------------

const BLEACH: Begrip[] = [
  {
    id: 'wat', sectie: S_BLEACH, klassieker: true,
    stammen: ['Hoe werkt bleaching met H₂O₂ op verkleurde tanden?', 'Wat gebeurt er met de gekleurde moleculen in een tand bij bleaching?'],
    juist: 'het verkort het geconjugeerde systeem: absorptie verschuift buiten het zichtbare, de moleculen blijven', jw: '"Bleaching verwijdert niks, het vormt alleen iets om."',
    fouten: [['het verwijdert de gekleurde moleculen uit de tand', 'Ze blijven aanwezig; ze worden kleurloos.', 'bleaching-verwijdert'], ['het verlengt het geconjugeerde systeem zodat het meer licht absorbeert', 'Omgekeerd: verkorten.', 'conjugatie-lambda-omgekeerd'], ['het vormt een witte laag over het glazuur', 'Het verandert de moleculen zelf.'], ['het verschuift de absorptie naar langere golflengtes (IR)', 'Korter systeem = grotere HOMO–LUMO-afstand = kortere λ (UV).', 'conjugatie-lambda-omgekeerd']],
    stappen: ['H₂O₂ zet sommige C=C om in vicinale alcoholen: die C-atomen worden sp³.', 'De conjugatie wordt lokaal verbroken: kortere geconjugeerde stukken.', 'Grotere HOMO–LUMO-afstand → absorptie in het UV → kleurloos. De moleculen blijven.'],
    red: ['Sp²→sp³ knipt het geconjugeerde systeem: kortere stukken absorberen in het UV.', ['Kleurloos, want H₂O₂ is wit.', 'Juist besluit, foute reden: het gaat om het verkorten van de conjugatie.'], ['Conjugatie verkort; kortere conjugatie absorbeert een langere golflengte.', 'Fout in de laatste stap: kortere conjugatie = kortere λ.'], ['Bleaching lost de kleurstoffen op en spoelt ze weg.', 'Verwisseld: de moleculen blijven, ze worden omgevormd.']],
    bron: 'Samenvatting H4, 4.7 Tandverkleuring en bleaching',
  },
  {
    id: 'sp3', sectie: S_BLEACH,
    stammen: ['Welke hybridisatieverandering is de kern van bleaching met H₂O₂?', 'Waarom verbreekt de omzetting van C=C in een vicinaal diol de conjugatie?'],
    juist: 'sp² → sp³: die C-atomen verliezen hun p-orbitaal', jw: 'Zonder p-orbitaal geen doorlopend π-systeem.',
    fouten: [['sp³ → sp²: er komen dubbele bindingen bij', 'Er verdwijnen dubbele bindingen.'], ['sp → sp²', 'Het gaat om C=C (sp²) die verzadigd worden.'], ['er verandert niets aan de hybridisatie, alleen aan de lading', 'De C-atomen worden sp³.']],
    stappen: ['In een geconjugeerd systeem levert elk sp²-C een p-orbitaal.', 'H₂O₂ zet C=C om in C(OH)–C(OH): sp³.', 'Daar valt de p-orbitaal weg: de conjugatie is onderbroken.'],
    red: ['sp²-C met p-orbitaal → sp³-C zonder: het π-systeem wordt in stukken geknipt.', ['sp² → sp³, want OH-groepen zijn groot.', 'Juist antwoord, foute reden: het gaat om het verlies van de p-orbitaal.'], ['Het C wordt sp³ en houdt zijn p-orbitaal; de conjugatie blijft.', 'Fout in de laatste stap: sp³ heeft geen vrije p-orbitaal.'], ['De conjugatie loopt via de σ-bindingen.', 'Verwisseld: via evenwijdige p-orbitalen (π).']],
    bron: 'Samenvatting H4, 4.7 Tandverkleuring en bleaching ("Het mechanisme")',
  },
  {
    id: 'grens', sectie: S_BLEACH,
    stammen: ['Welke tandverkleuring krijg je NIET weg met bleaching?', 'Bij welke verkleuring helpt bleaching niet?'],
    juist: 'verkleuring door tetracycline of een doorschijnende amalgaamvulling', jw: 'Die zit in de tand zelf.',
    fouten: [['verkleuring door koffie en wijn', 'Afgezette geconjugeerde moleculen: bleaching helpt.'], ['verkleuring door roken', 'Geconjugeerde moleculen uit tabak: bleaching helpt.'], ['verkleuring door voeding (food stain)', 'Bleaching helpt wel.']],
    stappen: ['Voeding en roken: geconjugeerde moleculen afgezet in de poreuze tand → bleaching verkort de conjugatie.', 'Tetracycline en doorschijnend amalgaam zitten in de tand zelf: bleaching helpt niet.'],
    red: ['Bleaching werkt op afgezette geconjugeerde moleculen, niet op verkleuring in de tand zelf.', ['Tetracycline, want dat is een metaal.', 'Juist antwoord, foute reden: tetracycline is een antibioticum dat de tandgroei beïnvloedt.'], ['Bleaching werkt op geconjugeerde moleculen; dus niet op roken.', 'Fout: tabak geeft net geconjugeerde moleculen.'], ['Bleaching verwijdert elke verkleuring door de moleculen weg te spoelen.', 'Verwisseld: bleaching verwijdert niets.']],
    bron: 'Samenvatting H4, 4.7 Tandverkleuring en bleaching',
  },
]

const FLUO: Begrip[] = [
  {
    id: 'proto', sectie: S_DIAG, klassieker: true,
    stammen: ['Waarom licht cariës rood op onder violet licht (406 nm), terwijl gezond glazuur groen oplicht?', 'Welke stof is verantwoordelijk voor de rode fluorescentie (633 nm) van tandplak en cariës bij excitatie met 406 nm?'],
    juist: 'protoporfyrine (een bacterieel product) fluoresceert rood; hydroxyapatiet groen door roosterdefecten', jw: 'Protoporfyrine: excitatie 406 nm, emissie 633 nm.',
    fouten: [['hydroxyapatiet fluoresceert rood, protoporfyrine groen', 'Omgekeerd.'], ['de rode kleur is gewoon teruggekaatst licht van bloed', 'Het is fluorescentie: het molecule zendt zelf licht uit.', 'absorptie-fluorescentie-verward'], ['protoporfyrine absorbeert rood en zendt violet uit', 'Fluorescentie heeft een langere golflengte dan de excitatie.', 'fluorescentie-kortere-golflengte'], ['hydroxyapatiet is een organisch molecule met lange conjugatie', 'Het is een ionisch rooster; de fluorescentie komt van defecten.']],
    stappen: ['Protoporfyrine: metabolisch product van bacteriën; groot, star, geconjugeerd.', 'Absorptiemaximum 406 nm (violet), fluorescentiemaximum 633 nm (rood).', 'Hydroxyapatiet fluoresceert groenachtig door defecten in het ionrooster.'],
    red: ['Bacterieel protoporfyrine: 406 nm in, 633 nm uit (rood); glazuur (HAP): groen via roosterdefecten.', ['Rood, want cariës bevat bloed.', 'Juiste vaststelling, foute reden: het is protoporfyrine van bacteriën.'], ['Protoporfyrine absorbeert 406 nm; het zendt dus ook 406 nm uit.', 'Fout in de laatste stap: emissie bij langere golflengte (633 nm).'], ['De rode kleur ontstaat doordat cariës groen licht absorbeert.', 'Verwisseld: dat is absorptiekleur; hier zendt het molecule zelf licht uit.']],
    bron: 'Samenvatting H4, 4.9 Diagnostiek op basis van fluorescentie (dia H4_s77, H4_s79)',
  },
  {
    id: 'glowstick', sectie: S_FLUO,
    stammen: ['Een glow stick blijft lang licht geven. Is dat fosforescentie?', 'Welk proces zendt het licht uit in een glow stick?'],
    juist: 'nee: het is fluorescentie na chemische excitatie; het duurt lang door de reactiekinetiek', jw: 'Chemoluminescentie: een reactie slaat de fluorofoor aan, die fluoresceert.',
    fouten: [['ja: lang nagloeien is altijd fosforescentie', 'De duur komt van de trage reactie, niet van T₁.', 'glowstick-fosforescentie'], ['ja: de fluorofoor gaat via intersysteemkruising naar T₁', 'Bij de glow stick fluoresceert de fluorofoor vanuit S₁.', 'glowstick-fosforescentie'], ['nee: het is gewone absorptiekleur', 'De stick zendt zelf licht uit.', 'absorptie-fluorescentie-verward']],
    stappen: ['Een chemische reactie (H₂O₂ + difenyloxalaat) levert de energie voor proces 1.', 'De aangeslagen fluorofoor relaxeert (2) en fluoresceert (3).', 'De reactie verloopt geleidelijk: het licht houdt lang aan, maar elk foton is fluorescentie.'],
    red: ['Chemische excitatie gevolgd door fluorescentie; de lange duur komt van de reactiesnelheid.', ['Fluorescentie, want het licht is gekleurd.', 'Juist besluit, foute reden: het gaat om het pad S₁ → S₀.'], ['De fluorofoor wordt chemisch aangeslagen; lang licht betekent dus fosforescentie.', 'Fout in de laatste stap: de duur komt van de kinetiek.'], ['Fosforescentie is snel, fluorescentie traag.', 'Verwisseld: fluorescentie is nagenoeg instantaan, fosforescentie traag.']],
    bron: 'Samenvatting H4, 4.8 Fluorescentie ("Chemoluminescentie en fotoluminescentie")',
  },
  {
    id: 'fluorofoor', sectie: S_FLUO,
    stammen: ['Welke moleculen zijn goede fluoroforen?', 'Waarom fluoresceert een star, vlak molecule efficiënter dan een soepel molecule?'],
    juist: 'starre, vlakke, geconjugeerde moleculen: weinig trillingen, dus weinig interne conversie', jw: 'Minder kans op niet-radiatieve relaxatie (proces 4).',
    fouten: [['soepele moleculen met vrij draaibare bindingen', 'Veel trillingen = veel interne conversie = weinig fluorescentie.', 'soepel-molecule-fluoresceert'], ['kleine moleculen zonder dubbele bindingen', 'Die absorberen in het UV en hebben geen groot π-systeem.'], ['moleculen met veel ongepaarde elektronen', 'Het gaat om stijfheid en conjugatie.']],
    stappen: ['Kwantumefficiëntie = fractie die via fluorescentie relaxeert.', 'Star: weinig trillingsmogelijkheden → weinig interne conversie.', 'Geconjugeerd: kleine energiesprongen → zichtbaar licht.'],
    red: ['Starheid onderdrukt interne conversie; conjugatie brengt de sprong in het zichtbare.', ['Star en vlak, want die zijn zwaarder.', 'Juist antwoord, foute reden: het gaat om minder trillingen.'], ['Starre moleculen trillen weinig; dus meer interne conversie.', 'Fout in de laatste stap: minder trillingen = minder interne conversie.'], ['Interne conversie zendt licht uit.', 'Verwisseld: interne conversie is niet-radiatief.']],
    bron: 'Samenvatting H4, 4.8 Fluorescentie ("Wat maakt een goede fluorofoor?")',
  },
]

// ---------------- 5. Jablonski ----------------

function jablonskiVraag(rng: Rng, m: Moeilijkheid) {
  const p = kies(JABLONSKI.filter((x) => ![6, 8].includes(x.nr)), rng)
  const vorm = kies(['naam', 'licht', 'traag'] as const, rng)
  if (vorm === 'traag') {
    const juist = 'fosforescentie (T₁ → S₀): de spin moet opnieuw omklappen'
    return opgave({
      variant: 'jab:traag',
      hoofdstuk: 'CH4',
      sectie: S_FLUO,
      vaardigheid: 'structuur',
      moeilijkheid: m,
      klassieker: true,
      stam: kies(['Een glow-in-the-dark-sticker blijft nagloeien nadat het licht uit is. Welk proces is dat?', 'Welk stralend proces in het Jablonski-diagram is traag (minuten tot een uur)?'], rng),
      opties: opties({ tekst: juist, waarom: 'Vanuit T₁ moet de spin terugklappen: traag.' }, [
        { tekst: 'fluorescentie (S₁ → S₀)', waarom: 'Fluorescentie volgt nagenoeg instantaan op de absorptie.' },
        { tekst: 'interne conversie (S₁ → S₀)', waarom: 'Interne conversie zendt geen licht uit.' },
        { tekst: 'vibrationele relaxatie', waarom: 'Geeft warmte af, geen licht.' },
        { tekst: 'chemoluminescentie zoals in een glow stick', waarom: 'Een glow stick fluoresceert; de duur komt van de reactie.', mis: 'glowstick-fosforescentie' },
      ], rng),
      stappen: ['Intersysteemkruising (5) brengt het molecule naar T₁ (spin omgeklapt).', 'Fosforescentie (7): T₁ → S₀ met licht; de spin moet weer omklappen: traag.', 'Fluorescentie (3) is daarentegen nagenoeg instantaan.'],
      redeneringen: redeneringen(
        'Fosforescentie vertrekt uit T₁; terugkeren naar S₀ vraagt een spinomkering: traag.',
        ['Fosforescentie, want het licht is zwakker.', 'Juist antwoord, foute reden: het gaat om de spinomkering.'],
        ['Het molecule komt in T₁; vanuit T₁ is fluorescentie mogelijk.', 'Fout in de laatste stap: emissie vanuit T₁ heet fosforescentie.'],
        ['Fluorescentie is traag, fosforescentie snel.', 'Verwisseld.'],
      ),
      bron: 'Samenvatting H4, 4.8 Het Jablonski-diagram (dia H4_s68–s69)',
      figuur: { soort: 'jablonski', data: { markeer: [5, 7] }, alt: 'Jablonski-diagram' },
    })
  }
  if (vorm === 'licht') {
    const metLicht = JABLONSKI.filter((x) => x.licht && x.nr !== 1)
    const zonder = JABLONSKI.filter((x) => !x.licht)
    const vraagLicht = kans(0.5, rng)
    const j = vraagLicht ? kies(metLicht, rng) : kies(zonder, rng)
    const fs = (vraagLicht ? neem(zonder, 3, rng) : [...metLicht, JABLONSKI[0]]).map((x) => ({ tekst: x.naam, waarom: `${x.naam}: ${x.uitleg}.` }))
    return opgave({
      variant: `jab:licht:${vraagLicht}:${j.nr}:${fs.map((f) => f.tekst).sort().join('|')}`,
      hoofdstuk: 'CH4',
      sectie: S_FLUO,
      vaardigheid: 'structuur',
      moeilijkheid: m,
      stam: vraagLicht ? 'Welk relaxatieproces zendt licht uit?' : 'Welk proces gebeurt ZONDER uitzending of opname van licht?',
      opties: opties({ tekst: j.naam, waarom: `${j.naam}: ${j.uitleg}.` }, fs, rng),
      stappen: ['Met licht: absorptie (1, opname), fluorescentie (3) en fosforescentie (7).', 'Zonder licht (warmte): vibrationele relaxatie (2, 6), interne conversie (4), intersysteemkruising (5, 8).'],
      redeneringen: redeneringen(
        `${j.naam}: ${j.uitleg}.`,
        [`${j.naam}, want het is een snel proces.`, 'Juist antwoord, foute reden: snelheid zegt niets over licht of warmte.'],
        ['Interne conversie gaat van S₁ naar S₀, net als fluorescentie; dus zendt ze ook licht uit.', 'Fout: interne conversie verliest de energie in kleine stapjes als warmte.'],
        ['Fosforescentie is niet-radiatief, interne conversie radiatief.', 'Verwisseld.'],
      ),
      bron: 'Samenvatting H4, 4.8 Het Jablonski-diagram',
      figuur: { soort: 'jablonski', data: {}, alt: 'Jablonski-diagram' },
    })
  }
  const fouten = JABLONSKI.filter((x) => x.naam !== p.naam && x.nr !== 6 && x.nr !== 8).map((x) => ({ tekst: x.naam, waarom: `${x.naam}: ${x.van} → ${x.naar}, ${x.uitleg}.` }))
  return opgave({
    variant: `jab:naam:${p.nr}`,
    hoofdstuk: 'CH4',
    sectie: S_FLUO,
    vaardigheid: 'structuur',
    moeilijkheid: m,
    stam: `Welk proces in het Jablonski-diagram gaat van ${p.van} naar ${p.naar}, ${p.licht ? 'met' : 'zonder'} licht? (Wat er gebeurt: ${p.uitleg}.)`,
    opties: opties({ tekst: p.naam, waarom: `Proces ${p.nr}: ${p.naam}.` }, fouten, rng),
    stappen: ['Jablonski: 1 absorptie, 2 vibrationele relaxatie, 3 fluorescentie, 4 interne conversie, 5 intersysteemkruising, 6 relaxatie in T₁, 7 fosforescentie, 8 terug zonder licht.', `${p.van} → ${p.naar}, ${p.licht ? 'met' : 'zonder'} licht: ${p.naam}.`],
    redeneringen: redeneringen(
      `${p.van} → ${p.naar} ${p.licht ? 'met' : 'zonder'} licht: ${p.naam}.`,
      [`${p.naam}, want het is het snelste proces.`, 'Juist antwoord, foute reden: het gaat om begin- en eindtoestand en of er licht is.'],
      ['S₁ → S₀ met licht; dat is fosforescentie.', 'Fout: vanuit S₁ is het fluorescentie, vanuit T₁ fosforescentie.'],
      ['T₁ ligt hoger dan S₁.', 'Verwisseld: T₁ ligt iets lager.'],
    ),
    bron: 'Samenvatting H4, 4.8 Het Jablonski-diagram (dia H4_s68–s69)',
    figuur: { soort: 'jablonski', data: { markeer: [p.nr] }, alt: 'Jablonski-diagram' },
  })
}

// ---------------- 6. Stokes ----------------

function stokesVraag(rng: Rng, m: Moeilijkheid) {
  const ex = geheel(30, 50, rng) * 10 // 300–500 nm
  const em = ex + geheel(3, 15, rng) * 10
  const kort = neem([20, 40, 60, 80, 100], 3, rng).map((d) => ex - d).filter((x) => x > 200)
  while (kort.length < 3) kort.push(ex - 120 - kort.length * 20)
  const fouten: OptieIn[] = kort.map((l) => ({ tekst: `${l} nm`, waarom: `Korter dan de excitatie (${ex} nm): fluorescentie heeft altijd een langere golflengte (lagere energie).`, mis: 'fluorescentie-kortere-golflengte' }))
  fouten.push({ tekst: `${ex} nm, altijd precies gelijk aan de excitatie`, waarom: 'Er gaat energie verloren (vibrationele relaxatie, Stokes-verschuiving).' })
  return opgave({
    variant: `stokes:${ex}:${em}:${kort.join(',')}`,
    hoofdstuk: 'CH4',
    sectie: S_FLUO,
    vaardigheid: 'structuur',
    moeilijkheid: m,
    klassieker: true,
    stam: `Een fluorofoor wordt aangeslagen met licht van ${ex} nm. Bij welke golflengte kan het fluorescentiemaximum liggen?`,
    opties: opties({ tekst: `${em} nm`, waarom: 'Langere golflengte (lagere energie) dan de excitatie.' }, shuffle(fouten, rng), rng),
    stappen: ['Na absorptie verliest het molecule trillingsenergie (vibrationele relaxatie) vóór de fluorescentie.', 'Het uitgezonden foton heeft dus minder energie: lagere frequentie, langere golflengte (Stokes).', `Alleen ${em} nm ligt boven ${ex} nm.`],
    redeneringen: redeneringen(
      'Energie gaat verloren vóór de emissie: E(fluorescentie) < E(excitatie), dus λ(fluorescentie) > λ(excitatie).',
      [`${em} nm, want fluorescentie heeft een hogere frequentie.`, 'Juist antwoord, foute reden: een langere golflengte betekent een LAGERE frequentie.'],
      ['Er gaat energie verloren; dus heeft het fluorescente licht een kortere golflengte.', 'Fout in de laatste stap: minder energie = langere golflengte.'],
      ['De frequentie van het fluorescente licht is altijd groter dan die van het geabsorbeerde.', 'Verwisseld: de geabsorbeerde frequentie is groter.'],
    ),
    bron: 'Samenvatting H4, 4.8 Fluorescentie (Stokes shift, dia H4_s75); 4.9 (protoporfyrine 406 → 633 nm)',
  })
}

export const LICHT_GENERATOREN: StructGenerator[] = metBronId([
  { id: 'ch:gen:kleur-conjugatie', titel: 'Kleur en conjugatielengte', hoofdstuk: 'CH4', vaardigheid: 'trends', sectie: S_KLEUR, klassieker: true, maak: conjugatieVraag },
  { id: 'ch:gen:kleur-complementair', titel: 'Complementaire kleur', hoofdstuk: 'CH4', vaardigheid: 'structuur', sectie: S_KLEUR, maak: complementVraag },
  { id: 'ch:gen:lambda-energie', titel: 'λ = 1240 / E', hoofdstuk: 'CH4', vaardigheid: 'rekenen', sectie: S_KLEUR, maak: energieVraag },
  { id: 'ch:gen:bleaching', titel: 'Bleaching', hoofdstuk: 'CH4', vaardigheid: 'stellingen', sectie: S_BLEACH, klassieker: true, maak: (rng, m) => begripOpgave(kies(BLEACH, rng), 'CH4', rng, m, 'bleach') },
  { id: 'ch:gen:jablonski', titel: 'Jablonski-diagram', hoofdstuk: 'CH4', vaardigheid: 'structuur', sectie: S_FLUO, maak: jablonskiVraag },
  { id: 'ch:gen:stokes', titel: 'Stokes-verschuiving', hoofdstuk: 'CH4', vaardigheid: 'structuur', sectie: S_FLUO, klassieker: true, maak: stokesVraag },
  { id: 'ch:gen:fluorescentie', titel: 'Fluorescentie en diagnostiek (begrip)', hoofdstuk: 'CH4', vaardigheid: 'stellingen', sectie: S_DIAG, klassieker: true, maak: (rng, m) => begripOpgave(kies(FLUO, rng), 'CH4', rng, m, 'fluo') },
])
