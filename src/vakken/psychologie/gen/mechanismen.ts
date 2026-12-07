// Mechanismen: de waarheid staat hier in code (2×2-schema's), de situaties zijn invulbaar.
import type { Rng } from '../../../lib/questions'
import { geheel, husselen, kies, metNamen, neem, opgave } from '../basis'
import type { Generator, Opgave } from '../types'

// ---------- pijnpoort (H10) ----------

type Toestand = 'hoog' | 'neglaag' | 'poslaag'

export const TOESTANDEN: Record<Toestand, string[]> = {
  hoog: [
    '{m} zit midden in de beslissende slotfase van een voetbalfinale, met bonzend hart',
    '{v} vlucht in paniek uit haar brandende keuken',
    '{m} is euforisch en springt rond omdat zijn ploeg net kampioen speelde',
    '{v} moet onverwacht en onmiddellijk een volle aula toespreken en voelt haar hart razen',
    '{m} heeft net een auto-ongeval gezien en helpt vol adrenaline de gewonden',
    '{v} staat uitgelaten en opgezweept te dansen op een festival',
    '{m} wordt in een donker steegje achtervolgd en rent voor zijn leven',
    'bergbeklimster {v} hangt in een penibele positie en is op het toppunt van spanning',
  ],
  neglaag: [
    '{v} zorgt al twee jaar voor haar dementerende man en voelt zich somber en leeg',
    '{m} piekert al maanden over zijn schulden en voelt zich neerslachtig',
    '{v} voelt zich sinds weken beschaamd en lusteloos na haar ontslag',
    '{m} wordt al een jaar gepest op het werk en ziet er elke dag tegenop',
    'student {v} sukkelt al het hele semester met aanhoudende druk en een triest gevoel',
    '{m} woont geïsoleerd en voelt zich al lange tijd eenzaam en gespannen',
    '{v} zit na een scheiding al maanden in een sluimerende, negatieve stemming',
    'verpleegkundige {m} is door langdurige overbelasting uitgeput en mistroostig',
  ],
  poslaag: [
    '{v} geniet loom en tevreden na van een rustige avond in de tuin',
    '{m} voelt een kalme trots terwijl hij de diploma-uitreiking van zijn dochter herbekijkt',
    '{v} ligt ontspannen en voldaan in een warm bad met zachte muziek',
    '{m} zit rustig en content oude vakantiefoto’s te bekijken',
  ],
}
const PRIKKELS = ['een bloedafname', 'een snijwondje', 'een verstuikte enkel', 'een prik bij de tandarts', 'een warmteprikkel op de onderarm in het labo', 'een injectie in de schouder', 'een stoot tegen het scheenbeen', 'een hechting aan de vinger']

type Poort = { banen: string; membraan: string; poort: string; pijn: string }
export const POORT: Record<'hoog' | 'neglaag', Poort> = {
  hoog: { banen: 'dalende remming sterker', membraan: 'dorsale-hoornneuron gehyperpolariseerd', poort: 'poort meer dicht', pijn: 'minder pijn' },
  neglaag: { banen: 'dalende remming zwakker', membraan: 'dorsale-hoornneuron relatief gedepolariseerd', poort: 'poort meer open', pijn: 'meer pijn' },
}
const combi = (p: Poort) => `${p.banen} → ${p.membraan} → ${p.poort} → ${p.pijn}`
const POORT_UITLEG = {
  hoog: 'Hoge arousal (positief of negatief, ook acute stress) activeert de dalende antinociceptieve banen: hyperpolarisatie, poort dicht, minder pijn (stress-analgesie).',
  neglaag: 'Negatieve emotie of chronische stress met lage tot matige arousal vermindert de dalende remming: relatieve depolarisatie, poort open, meer pijn.',
}

function pijnpoort(rng: Rng): Opgave {
  const toestand: Toestand = kies(rng, ['hoog', 'hoog', 'neglaag', 'neglaag', 'neglaag', 'poslaag'] as const)
  const situatie = kies(rng, TOESTANDEN[toestand])
  const prikkel = kies(rng, PRIKKELS)
  const intro = metNamen(rng, `${situatie[0].toUpperCase()}${situatie.slice(1)}. Op dat moment is er ${prikkel}.`)

  if (toestand === 'poslaag')
    return opgave(
      'mechanisme',
      `${intro}\n\nWat verwacht je voor de pijn volgens de dimensies valentie en arousal?`,
      'Weinig effect op de pijndrempel',
      ['Positieve emoties met lage arousal beïnvloeden de pijndrempel weinig.'],
      [
        ['Sterke pijnremming zoals bij stress-analgesie', 'Daarvoor is hoge arousal nodig.', 'pijnpoort:poslaag>hoog'],
        ['Duidelijk versterkte pijn', 'Dat hoort bij negatieve emotie of chronische stress met lage tot matige arousal.', 'pijnpoort:poslaag>neglaag'],
        ['De pijn verdwijnt omdat de nociceptoren uitgeschakeld worden', 'Emoties moduleren de doorgifte; ze schakelen nociceptoren niet uit.'],
      ],
    )

  const juist = POORT[toestand]
  const anders = POORT[toestand === 'hoog' ? 'neglaag' : 'hoog']
  const vorm = kies(rng, ['combi', 'niet', 'klopt'] as const)
  const sleutels = ['banen', 'membraan', 'poort', 'pijn'] as const

  if (vorm === 'combi') {
    const [x, y] = neem(rng, sleutels, 2)
    return opgave(
      'mechanisme',
      `${intro}\n\nWelke keten klopt het best?`,
      combi(juist),
      [POORT_UITLEG[toestand]],
      [
        [combi(anders), 'Dit is de keten voor de omgekeerde emotionele toestand.', `pijnpoort:${toestand}>omgekeerd`],
        [combi({ ...juist, [x]: anders[x] }), `Niet consistent: “${anders[x]}” klopt hier niet.`],
        [combi({ ...juist, [y]: anders[y] }), `Niet consistent: “${anders[y]}” klopt hier niet.`],
      ],
    )
  }

  const juisteZinnen = [
    toestand === 'hoog' ? 'De dalende antinociceptieve banen zijn actiever.' : 'De dalende antinociceptieve banen zijn minder actief.',
    toestand === 'hoog' ? 'De membraanpotentiaal in de dorsale hoorn komt verder van de drempel (bv. −80 mV).' : 'De membraanpotentiaal in de dorsale hoorn komt dichter bij de drempel (bv. −65 mV).',
    toestand === 'hoog' ? 'De pijnpoort staat relatief dicht.' : 'De pijnpoort staat relatief open.',
    toestand === 'hoog' ? 'Zowel het laterale als het mediale pijnsysteem krijgt minder signaal.' : 'Zowel het laterale als het mediale pijnsysteem krijgt meer signaal.',
    toestand === 'hoog' ? 'Noradrenaline, serotonine en endogene opioïden remmen de doorgifte sterker.' : 'De remming via noradrenaline, serotonine en endogene opioïden schiet tekort.',
  ]
  const fouteZinnen: [string, string][] =
    toestand === 'hoog'
      ? [
          ['Het dorsale-hoornneuron wordt relatief gedepolariseerd.', 'Bij sterke dalende remming wordt het gehyperpolariseerd.'],
          ['De pijnpoort gaat verder open.', 'Ze gaat meer dicht.'],
          ['Alleen het mediale pijnsysteem wordt beïnvloed; de ervaren intensiteit blijft exact gelijk.', 'Beide systemen krijgen minder signaal.'],
          ['De dalende banen vallen stil.', 'Ze zijn net actiever.'],
        ]
      : [
          ['Het dorsale-hoornneuron wordt gehyperpolariseerd.', 'Er is een relatieve depolarisatie.'],
          ['De pijnpoort gaat meer dicht.', 'Ze staat meer open.'],
          ['Alleen de beleving verandert; het laterale systeem krijgt exact evenveel signaal.', 'De poort zit in het ruggenmerg: beide systemen krijgen meer.'],
          ['De dalende antinociceptieve banen werken op volle kracht.', 'Ze zijn minder actief.'],
        ]

  if (vorm === 'niet') {
    const [tekst, correctie] = kies(rng, fouteZinnen)
    return opgave(
      'mechanisme',
      `${intro}\n\nWelke bewering is hier FOUT?`,
      tekst,
      [correctie, POORT_UITLEG[toestand]],
      neem(rng, juisteZinnen, 3).map((t) => [t, 'Deze bewering klopt in deze toestand.']),
    )
  }
  return opgave(
    'mechanisme',
    `${intro}\n\nWelke bewering klopt?`,
    kies(rng, juisteZinnen),
    [POORT_UITLEG[toestand]],
    neem(rng, fouteZinnen, 3),
  )
}

// ---------- operante conditionering (H5) ----------

type Operant = 'pos-bekr' | 'neg-bekr' | 'pos-straf' | 'neg-straf'
export const OPERANT: Record<Operant, { naam: string; uitleg: string }> = {
  'pos-bekr': { naam: 'Positieve bekrachtiging', uitleg: 'Iets aangenaams erbij, gedrag neemt toe.' },
  'neg-bekr': { naam: 'Negatieve bekrachtiging', uitleg: 'Iets onaangenaams weg, gedrag neemt toe.' },
  'pos-straf': { naam: 'Positieve straf', uitleg: 'Iets onaangenaams erbij, gedrag neemt af.' },
  'neg-straf': { naam: 'Negatieve straf', uitleg: 'Iets aangenaams weg, gedrag neemt af.' },
}
type Domein = {
  wie: string
  /** [handeling ("als … X"), meer ervan, minder ervan] */
  gedrag: [string, string][]
  erbijFijn: string[]
  erbijNaar: string[]
  wegFijn: string[]
  wegNaar: string[]
}
const DOMEINEN: Domein[] = [
  {
    wie: 'kleuter {v}',
    gedrag: [['haar speelgoed opruimt', 'opruimen'], ['om snoep zeurt', 'zeuren'], ['aan tafel blijft zitten', 'blijven zitten'], ['haar broertje knijpt', 'knijpen']],
    erbijFijn: ['krijgt ze een sticker', 'krijgt ze een dikke knuffel', 'mag ze een extra verhaaltje kiezen'],
    erbijNaar: ['krijgt ze een strenge uitbrander', 'moet ze een extra karweitje doen'],
    wegFijn: ['mag ze die avond niet meer naar haar tekenfilm kijken', 'wordt haar lievelingsknuffel een uur weggelegd'],
    wegNaar: ['hoeft ze haar spruitjes niet meer op te eten', 'houdt het gemopper van papa op'],
  },
  {
    wie: 'leerling {m}',
    gedrag: [['zijn huiswerk indient', 'indienen'], ['in de klas praat', 'praten'], ['een vraag stelt', 'vragen stellen'], ['te laat komt', 'te laat komen']],
    erbijFijn: ['krijgt hij een compliment van de leerkracht', 'krijgt hij een bonuspunt'],
    erbijNaar: ['krijgt hij strafwerk', 'moet hij na schooltijd blijven'],
    wegFijn: ['verliest hij zijn speelkwartier', 'mag hij niet mee met de sportnamiddag'],
    wegNaar: ['wordt zijn saaie extra oefenreeks geschrapt', 'stoppen de dagelijkse controles van zijn agenda die hij zo vervelend vindt'],
  },
  {
    wie: 'werknemer {v}',
    gedrag: [['haar rapport vroeg indient', 'vroeg indienen'], ['in de vergadering ideeën oppert', 'ideeën opperen'], ['privé belt tijdens de dienst', 'privé bellen']],
    erbijFijn: ['krijgt ze lof van haar chef', 'krijgt ze een cadeaubon'],
    erbijNaar: ['krijgt ze een officiële berisping', 'krijgt ze er een vervelende administratieve taak bij'],
    wegFijn: ['verliest ze haar recht op glijdende uren', 'wordt haar premie ingetrokken'],
    wegNaar: ['wordt ze vrijgesteld van de gehate weekendwacht', 'houden de dagelijkse controlemails op'],
  },
  {
    wie: 'revalidatiepatiënt {m}',
    gedrag: [['zijn oefeningen doet', 'oefenen'], ['klaagt tijdens de sessie', 'klagen'], ['zelf uit bed komt', 'zelf opstaan']],
    erbijFijn: ['krijgt hij warme aandacht van de kinesist', 'krijgt hij een welgemeend compliment van de arts'],
    erbijNaar: ['krijgt hij een lange preek', 'volgt er een pijnlijke extra controle'],
    wegFijn: ['vervalt het gezellige praatje na afloop', 'mag hij die dag niet naar de tuin'],
    wegNaar: ['verdwijnt de zeurende stijfheid', 'hoeft hij de hinderlijke spalk niet meer te dragen'],
  },
  {
    wie: 'voetbalster {v}',
    gedrag: [['op tijd op training komt', 'op tijd komen'], ['met de scheidsrechter discussieert', 'discussiëren'], ['de bal afspeelt', 'afspelen']],
    erbijFijn: ['krijgt ze applaus van de coach', 'mag ze de aanvoerdersband dragen'],
    erbijNaar: ['moet ze strafrondjes lopen', 'krijgt ze een publieke uitbrander'],
    wegFijn: ['verliest ze haar basisplaats', 'mag ze niet mee op stage'],
    wegNaar: ['hoeft ze de gehate conditieproef niet te doen', 'stopt het voortdurende gemor van de coach'],
  },
]

function operant(rng: Rng): Opgave {
  const d = kies(rng, DOMEINEN)
  const type: Operant = kies(rng, ['pos-bekr', 'neg-bekr', 'pos-straf', 'neg-straf'] as const)
  const [handeling, werkwoord] = kies(rng, d.gedrag)
  const gevolg = kies(rng, type === 'pos-bekr' ? d.erbijFijn : type === 'pos-straf' ? d.erbijNaar : type === 'neg-straf' ? d.wegFijn : d.wegNaar)
  const toe = type.endsWith('bekr')
  const nadien = kies(rng, toe ? [`Sindsdien zie je het ${werkwoord} vaker.`, `De weken erna neemt het ${werkwoord} toe.`] : [`Sindsdien zie je het ${werkwoord} minder.`, `De weken erna neemt het ${werkwoord} af.`])
  const vraag = metNamen(rng, `Telkens als ${d.wie} ${handeling}, ${gevolg}. ${nadien}\n\n${kies(rng, ['Welk principe is dit?', 'Hoe noem je dit gevolg in operante termen?', 'Wat wordt hier toegepast?'])}`)
  const sleutel = (k: Operant) => `operant4:${type}>${k}`
  const waarom = (k: Operant): [string, string, string] => [OPERANT[k].naam, `${OPERANT[k].uitleg} Hier ${toe ? 'neemt het gedrag toe' : 'neemt het gedrag af'} en wordt iets ${type === 'pos-bekr' || type === 'neg-straf' ? 'aangenaams' : 'onaangenaams'} ${type.startsWith('pos') ? 'toegevoegd' : 'weggenomen'}.`, sleutel(k)]
  const rest = husselen(rng, (Object.keys(OPERANT) as Operant[]).filter((k) => k !== type))
  const uitleg = [`${OPERANT[type].naam}: ${OPERANT[type].uitleg}`, '“Positief” = toevoegen, “negatief” = wegnemen; bekrachtiging = méér gedrag, straf = minder.']
  const geen = 'Geen van bovenstaande'
  if (rng() < 0.25) {
    const o = opgave('mechanisme', vraag, geen, [...uitleg, `Het juiste begrip (${OPERANT[type].naam.toLowerCase()}) staat niet tussen de andere opties.`], rest.map(waarom))
    o.opties[0].laatst = true
    return o
  }
  const o = opgave('mechanisme', vraag, OPERANT[type].naam, uitleg, [...rest.slice(0, 2).map(waarom), [geen, `Het juiste principe staat er wel bij: ${OPERANT[type].naam.toLowerCase()}.`]])
  o.opties[3].laatst = true
  return o
}

// ---------- Henry (H8) ----------

type Henry = [boolean, boolean] // [veel inspanning, controle verloren]
const HENRY_SITUATIES: { h: Henry; s: string }[] = [
  { h: [true, false], s: 'Kunstschaatsster {v} staat uitstekend voorbereid aan de start van haar kür en heeft het gevoel alles in de hand te hebben, al moet ze het uiterste geven' },
  { h: [true, false], s: 'Chirurg {m} voert een zware, lange ingreep uit die hij perfect beheerst' },
  { h: [true, false], s: 'Student {v} werkt keihard door aan een opdracht waarvan ze weet precies hoe ze die tot een goed einde brengt' },
  { h: [true, false], s: 'Brandweerman {m} blust geconcentreerd een brand volgens een draaiboek dat hij door en door kent' },
  { h: [true, true], s: 'Spoedarts {v} werkt zich uit de naad terwijl de ene onverwachte patiënt na de andere binnenkomt en ze de greep kwijtraakt' },
  { h: [true, true], s: 'Kok {m} zwoegt in een overvolle keuken waar toestellen uitvallen en niets nog te sturen is' },
  { h: [true, true], s: 'Een student zwoegt dag en nacht voor een examen waarvan de eisen voortdurend en onvoorspelbaar veranderen, zonder dat {v} er vat op krijgt' },
  { h: [false, true], s: '{m} wacht machteloos in de gang op nieuws over zijn kind en kan niets doen' },
  { h: [false, true], s: '{v} krijgt te horen dat haar afdeling gesloten wordt; zij heeft geen enkele inspraak en kan alleen afwachten' },
  { h: [false, true], s: '{m} zit al uren vast in een stilstaande lift zonder enig contact en ondergaat het lijdzaam' },
  { h: [false, false], s: '{v} ligt op haar vrije dag ontspannen in de zetel met een boek, zonder iets te moeten' },
  { h: [false, false], s: '{m} maakt rustig zijn eigen planning en doet daarna een kalme wandeling' },
  { h: [false, false], s: '{v} verzorgt op haar gemak haar moestuin en beslist zelf wat en wanneer' },
]
const henryTekst = ([effort, verlies]: Henry) => `sympathische activiteit ${effort ? 'sterk verhoogd' : 'laag'}, HPA-as (cortisol) ${verlies ? 'sterk verhoogd' : 'laag'}`

function henry(rng: Rng): Opgave {
  const { h, s } = kies(rng, HENRY_SITUATIES)
  const andere = ([[true, false], [true, true], [false, true], [false, false]] as Henry[]).filter((x) => x[0] !== h[0] || x[1] !== h[1])
  return opgave(
    'mechanisme',
    metNamen(rng, `${s}.\n\n${kies(rng, ['Welk hormonaal patroon verwacht je volgens Henry & Meehan?', 'Wat voorspelt het model van Henry hier?', 'Welke stressrespons past hierbij (inspanning × controle)?'])}`),
    henryTekst(h),
    ['Henry & Meehan: inspanning activeert vooral het sympathische systeem; verlies van controle vooral de HPA-as.', `Hier: ${h[0] ? 'veel' : 'weinig'} inspanning en controle ${h[1] ? 'verloren' : 'behouden'}.`],
    andere.map((x) => [henryTekst(x), `Dat zou passen bij ${x[0] ? 'veel' : 'weinig'} inspanning met ${x[1] ? 'controleverlies' : 'behoud van controle'}.`, `henry:${h.join('-')}>${x.join('-')}`]),
  )
}

// ---------- Karasek (H8) ----------

const BEROEPEN = ['kassierster', 'buschauffeur', 'leerkracht', 'verpleegkundige', 'callcentermedewerker', 'architect', 'bandwerker', 'huisarts', 'boekhouder', 'kok', 'postbode', 'onderzoeker', 'ploegbaas', 'maatschappelijk werker']
type Job = [boolean, boolean, boolean] // [hoge eisen, veel controle, veel steun]
const jobTekst = (rng: Rng, naam: string, beroep: string, [e, c, s]: Job) => {
  const eisen = kies(rng, e ? ['werkt onder hoge tijdsdruk', 'heeft een zeer zware werklast'] : ['heeft een rustige werklast', 'kent weinig tijdsdruk'])
  const controle = kies(rng, c ? ['beslist zelf over aanpak en planning', 'heeft veel regelmogelijkheden'] : ['heeft niets te zeggen over aanpak of tempo', 'kan zelf niets regelen'])
  const steun = kies(rng, s ? ['kan rekenen op collega’s en chef', 'krijgt veel steun van het team'] : ['staat er helemaal alleen voor', 'krijgt geen steun van collega’s of chef'])
  return `${naam}, ${beroep}: ${eisen}, ${controle} en ${steun}.`
}

function karasek(rng: Rng): Opgave {
  const meest = rng() < 0.6
  const doel: Job = meest ? [true, false, false] : [true, true, true]
  const rest: Job[] = meest ? neem(rng, [[true, true, true], [true, true, false], [false, false, false], [false, true, true], [true, false, true]] as Job[], 3) : neem(rng, [[true, false, false], [true, false, true], [true, true, false]] as Job[], 3)
  const namen = neem(rng, ['Els', 'Jan', 'Amina', 'Karim', 'Lotte', 'Bram', 'Noor', 'Wout', 'Sara', 'Dries'], 4)
  const beroepen = neem(rng, BEROEPEN, 4)
  const teksten = [doel, ...rest].map((j, i) => jobTekst(rng, namen[i], beroepen[i], j))
  const kort = (j: Job) => `eisen ${j[0] ? 'hoog' : 'laag'}, controle ${j[1] ? 'veel' : 'weinig'}, steun ${j[2] ? 'veel' : 'weinig'}`
  return opgave(
    'mechanisme',
    meest ? 'Bij wie is het werk volgens het model van Karasek het meest schadelijk voor de gezondheid?' : 'Vier mensen met een veeleisende job: bij wie zijn de hoge eisen volgens Karasek het best draaglijk?',
    teksten[0],
    ['Job Demand-Control(-Support): hoge eisen met weinig controle (en weinig steun) is het schadelijkst; controle en steun maken hoge eisen draaglijker.', `Juiste profiel: ${kort(doel)}.`],
    rest.map((j, i) => [teksten[i + 1], `Profiel: ${kort(j)}. ${meest ? 'Er is minder risico omdat minstens één beschermende voorwaarde aanwezig is of de eisen laag zijn.' : 'Hier ontbreekt controle en/of steun.'}`]),
  )
}

// ---------- angstboodschap (H6) ----------

const RISICOS = [
  { ziekte: 'huidkanker', actie: 'zich insmeren' },
  { ziekte: 'longkanker', actie: 'stoppen met roken' },
  { ziekte: 'een hartinfarct', actie: 'dagelijks wandelen' },
  { ziekte: 'een zware griep', actie: 'zich laten vaccineren' },
  { ziekte: 'een soa', actie: 'een condoom gebruiken' },
  { ziekte: 'gehoorschade', actie: 'oordopjes dragen' },
  { ziekte: 'diabetes type 2', actie: 'minder frisdrank drinken' },
  { ziekte: 'cariës', actie: 'twee keer per dag poetsen' },
]
type Reactie = 'danger' | 'fear' | 'geen' | 'weinig'
const REACTIES: Record<Reactie, string> = {
  danger: 'Danger control: het gevaar aanpakken met beschermend gedrag',
  fear: 'Fear control: de angst wegwerken door ontkenning of verzet',
  geen: 'Geen respons',
  weinig: 'Wat beschermend gedrag, maar weinig gemotiveerd',
}

function angst(rng: Rng): Opgave {
  const r = kies(rng, RISICOS)
  const dreig = rng() < 0.65
  const eff = rng() < 0.5
  const doel: Reactie = dreig ? (eff ? 'danger' : 'fear') : eff ? 'weinig' : 'geen'
  const d = dreig ? kies(rng, [`vindt ${r.ziekte} ernstig en acht zichzelf echt kwetsbaar`, `schrikt zich rot van de cijfers over ${r.ziekte} en voelt zich persoonlijk bedreigd`]) : kies(rng, [`vindt ${r.ziekte} niet erg en denkt dat het eerder anderen treft`, `ligt niet wakker van ${r.ziekte} en acht de eigen kans verwaarloosbaar`])
  const e = eff ? kies(rng, [`gelooft dat ${r.actie} werkt en dat het goed haalbaar is`, `weet dat ${r.actie} helpt en twijfelt niet aan het eigen kunnen`]) : kies(rng, [`gelooft niet dat ${r.actie} lukt of veel uithaalt`, `denkt dat ${r.actie} toch niet vol te houden is en weinig helpt`])
  return opgave(
    'mechanisme',
    metNamen(rng, `Na een campagne over ${r.ziekte}: {v} ${d}. Ze ${e}.\n\nWelke reactie verwacht je het meest?`),
    REACTIES[doel],
    ['Hoge dreiging + hoge efficacy → danger control; hoge dreiging + lage efficacy → fear control; lage dreiging + lage efficacy → geen respons; lage dreiging + hoge efficacy → enig gedrag.', `Hier: dreiging ${dreig ? 'hoog' : 'laag'}, efficacy ${eff ? 'hoog' : 'laag'}.`],
    (Object.keys(REACTIES) as Reactie[]).filter((k) => k !== doel).map((k) => [REACTIES[k], 'Past niet bij deze combinatie van dreiging en efficacy.', `angstreactie:${doel}>${k}`]),
  )
}

// ---------- acute versus chronische stress (H10/H8) ----------

const ACUUT = [
  '{v} moet binnen vijf minuten onverwacht een presentatie geven',
  '{m} ontwijkt op het nippertje een aanrijding',
  '{v} wordt plots aangesproken door een agressieve voorbijganger',
  '{m} staat vlak voor zijn parachutesprong',
  '{v} hoort ’s nachts glasgerinkel beneden',
  '{m} begint aan een mondeling examen',
]
const CHRONISCH = [
  '{v} zorgt al drie jaar dag en nacht voor haar zieke partner',
  '{m} leeft al lang in armoede met aanhoudende geldzorgen',
  '{v} zit al meer dan een jaar in een vechtscheiding',
  '{m} werkt al maanden onder onhoudbare druk zonder zicht op beterschap',
  '{v} woont al jaren in een onveilige, gewelddadige thuissituatie',
  '{m} piekert al sinds vorig jaar onafgebroken over zijn werkzekerheid',
]
export const STRESSEFFECT = [
  { maat: 'pijngevoeligheid', acuut: false, chronisch: true },
  { maat: 'immuunrespons', acuut: true, chronisch: false },
  { maat: 'hartritmevariabiliteit', acuut: false, chronisch: false },
  { maat: 'bloeddruk', acuut: true, chronisch: true },
  { maat: 'hartslag', acuut: true, chronisch: true },
]
const pijl = (m: string, op: boolean) => `${m} ${op ? 'hoger' : 'lager'}`

function stressduur(rng: Rng): Opgave {
  const acuut = rng() < 0.5
  const [a, b] = neem(rng, STRESSEFFECT, 2)
  const richting = (x: (typeof STRESSEFFECT)[number]) => (acuut ? x.acuut : x.chronisch)
  const combo = (p: boolean, q: boolean) => `${pijl(a.maat, p)} en ${pijl(b.maat, q)}`
  const [p, q] = [richting(a), richting(b)]
  return opgave(
    'mechanisme',
    metNamen(rng, `${kies(rng, acuut ? ACUUT : CHRONISCH)}.\n\nWat verwacht je het meest, vergeleken met een rustige toestand?`),
    combo(p, q),
    [
      `Dit is ${acuut ? 'acute' : 'chronische'} stress.`,
      'Hartslag en bloeddruk gaan omhoog en de hartritmevariabiliteit omlaag, acuut én chronisch. Tegengesteld zijn pijn (acuut minder, chronisch meer) en immuunrespons (acuut beter, chronisch zwakker).',
    ],
    [
      [combo(!p, q), `${a.maat} gaat hier net de andere kant op.`],
      [combo(p, !q), `${b.maat} gaat hier net de andere kant op.`],
      [combo(!p, !q), 'Beide richtingen zijn omgedraaid.'],
    ],
  )
}

// ---------- vierarmige studie: welke groep bevat wat (H10) ----------

export const ARMEN = [
  { naam: 'wachtlijstgroep', extra: 'spontane verbetering, Hawthorne-effect, regressie naar het gemiddelde en co-interventie' },
  { naam: 'opvolggroep', extra: 'context- en interactievariabelen' },
  { naam: 'placebogroep', extra: 'hoop en verwachting (placebo-effect in enge zin)' },
  { naam: 'groep met het actieve product', extra: 'het intrinsiek farmacologisch effect' },
]

function armen(rng: Rng): Opgave {
  const ziekte = kies(rng, ['migraine', 'slapeloosheid', 'prikkelbaredarmklachten', 'chronische rugpijn', 'angstklachten', 'een opstoot van een darmontsteking', 'seizoensgebonden niesklachten', 'vermoeidheid na kanker', 'spanningshoofdpijn', 'jeuk bij eczeem'])
  const i = geheel(rng, 1, 3)
  const j = geheel(rng, 0, i - 1)
  const arm = ARMEN[i]
  const tussen = ARMEN.slice(j + 1, i + 1).map((a) => a.extra).join(' + ')
  const alle = [
    ARMEN[1].extra,
    ARMEN[2].extra,
    ARMEN[3].extra,
    `${ARMEN[1].extra} + ${ARMEN[2].extra}`,
    `${ARMEN[2].extra} + ${ARMEN[3].extra}`,
    `${ARMEN[1].extra} + ${ARMEN[2].extra} + ${ARMEN[3].extra}`,
    ARMEN[0].extra,
  ]
  return opgave(
    'mechanisme',
    `Een vierarmige studie bij ${ziekte} (wachtlijst, opvolging zonder pil, placebo, actief product). Wat meet je met het verschil tussen de ${arm.naam} en de ${ARMEN[j].naam}?`,
    tussen,
    ['Elke groep voegt één component toe: wachtlijst (tijd, Hawthorne, regressie, co-interventie) → + context en interactie → + hoop en verwachting → + intrinsiek farmacologisch effect.'],
    neem(rng, alle.filter((x) => x !== tussen), 3).map((x) => [x, 'Deze component(en) komen niet precies overeen met wat tussen deze twee groepen verschilt.']),
  )
}

export const MECHANISMEN: Generator[] = [
  { id: 'ps:gen:pijnpoort', titel: 'Pijnpoort', hoofdstuk: 10, type: 'mechanisme', sectie: 'ps10-pijn', klassieker: 'pijnpoort', maak: pijnpoort },
  { id: 'ps:gen:operant', titel: 'Bekrachtiging en straf', hoofdstuk: 5, type: 'mechanisme', sectie: 'ps5-b-operante-conditionering', klassieker: 'negatieve-straf', maak: operant },
  { id: 'ps:gen:henry', titel: 'Henry: inspanning × controle', hoofdstuk: 8, type: 'mechanisme', sectie: 'ps8-a4-psychologische-dimensies-stress', klassieker: 'henry', maak: henry },
  { id: 'ps:gen:karasek', titel: 'Karasek', hoofdstuk: 8, type: 'mechanisme', sectie: 'ps8-a4-psychologische-dimensies-stress', klassieker: 'karasek', maak: karasek },
  { id: 'ps:gen:angstboodschap', titel: 'Dreiging × efficacy', hoofdstuk: 6, type: 'mechanisme', sectie: 'ps6-gedrag-verklaren-veranderen', klassieker: 'angstboodschap', maak: angst },
  { id: 'ps:gen:stressduur', titel: 'Acute × chronische stress', hoofdstuk: 10, type: 'mechanisme', sectie: 'ps10-pijn', klassieker: 'acuut-chronisch', maak: stressduur },
  { id: 'ps:gen:armen', titel: 'Vierarmige studie', hoofdstuk: 10, type: 'mechanisme', sectie: 'ps10-placebo-effecten-medische-behandelingen', klassieker: 'placebo', maak: armen },
]
