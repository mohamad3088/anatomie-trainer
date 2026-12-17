// Shockprofielen (H12 › De overzichtstabel, Mengvormen, de vier vormen; H14 casus 2). Het profiel volgt rechtstreeks uit de
// overzichtstabel; oorzaken en behandeling (causaal én supportief) uit de secties per vorm.
import type { Generator, TrainerOpgave } from '../types'
import { geheel, kies, keuzes, kop, metHerkansing, neem, stap, vasteKeuzes, type Rng } from './basis'

export type ShockType = 'distributief' | 'hypovolemisch' | 'cardiogeen' | 'obstructief'
type Niveau = 'laag' | 'hoog' | 'nl-hoog' | 'normaal'

/** H12 › De overzichtstabel (alleen de onderscheidende rijen; bloeddruk laag, lactaat hoog, bewustzijn en diurese daalt bij alle vormen). */
export const TABEL: Record<ShockType, { co: Niveau; cvd: Niveau; hf: ('laag' | 'normaal' | 'hoog')[]; svo2: Niveau; acra: 'warm' | 'koud'; refill: 'normaal' | 'vertraagd' }> = {
  distributief: { co: 'nl-hoog', cvd: 'laag', hf: ['hoog'], svo2: 'nl-hoog', acra: 'warm', refill: 'normaal' },
  hypovolemisch: { co: 'laag', cvd: 'laag', hf: ['hoog'], svo2: 'laag', acra: 'koud', refill: 'vertraagd' },
  cardiogeen: { co: 'laag', cvd: 'hoog', hf: ['laag', 'normaal', 'hoog'], svo2: 'laag', acra: 'koud', refill: 'vertraagd' },
  obstructief: { co: 'laag', cvd: 'hoog', hf: ['hoog'], svo2: 'laag', acra: 'koud', refill: 'vertraagd' },
}

/** Welke vormen passen bij een profiel volgens de tabel? */
export function passendeTypes(p: { co: Niveau; cvd: Niveau; hf: 'laag' | 'normaal' | 'hoog'; svo2: Niveau; acra: string; refill: string }): ShockType[] {
  return (Object.keys(TABEL) as ShockType[]).filter((t) => {
    const r = TABEL[t]
    return r.co === p.co && r.cvd === p.cvd && r.hf.includes(p.hf) && r.svo2 === p.svo2 && r.acra === p.acra && r.refill === p.refill
  })
}

type Oorzaak = { id: string; type: ShockType; naam: string; aanwijzing: string; hf?: 'laag' | 'normaal' | 'hoog'; behandeling: string }
const OORZAKEN: Oorzaak[] = [
  { id: 'sepsis', type: 'distributief', naam: 'Sepsis', aanwijzing: 'Koorts 39,1 °C, sinds gisteren productieve hoest en crepitaties rechts basaal.', behandeling: 'Causaal: de sepsis behandelen (culturen, breedspectrumantibiotica, de bron aanpakken); supportief: eerst IV vocht, dan vasoconstrictoren' },
  { id: 'anafylaxie', type: 'distributief', naam: 'Anafylaxie', aanwijzing: 'Het begon enkele minuten na de toediening van een bètalactamantibioticum bij de inductie.', behandeling: 'Causaal: de blootstelling aan het allergeen stoppen; supportief: IV vocht en vasoconstrictoren' },
  { id: 'spinaal', type: 'distributief', naam: 'Spinale shock (verlies van sympathische tonus)', aanwijzing: 'Na een val van een ladder: geen kracht en geen gevoel meer in beide benen.', behandeling: 'Causaal: het onderliggende trauma behandelen; supportief: IV vocht en vasoconstrictoren' },
  { id: 'bloeding', type: 'hypovolemisch', naam: 'Postoperatieve bloeding', aanwijzing: 'Dag 1 na de ingreep; via de drains kwam op korte tijd 800 ml rood bloed.', behandeling: 'Causaal: de bloeding stoppen (de chirurg bellen: heringreep of endovasculaire embolisatie); supportief: vocht en bloedproducten (packed cells, bij massief verlies ook FFP en plaatjes), tranexaminezuur' },
  { id: 'gi', type: 'hypovolemisch', naam: 'Vochtverlies via een enterocutane fistel', aanwijzing: 'Hoog-debiet dunnedarmfistel; de vochtbalans is al dagen sterk negatief.', behandeling: 'Causaal: het verlies stoppen of beperken; supportief: IV vocht (kristalloïden eerst) volgens het type verlies' },
  { id: 'third', type: 'hypovolemisch', naam: 'Sequestratie van vocht (third spacing) bij pancreatitis', aanwijzing: 'Ernstige acute pancreatitis met een capillair lek: veel vocht in het interstitium, de patiënt is niet bloedend.', behandeling: 'Causaal: de pancreatitis behandelen; supportief: IV vocht (kristalloïden eerst)' },
  { id: 'infarct', type: 'cardiogeen', naam: 'Acuut myocardinfarct', aanwijzing: 'Gekend coronair lijden; ECG en troponine wijzen op een acuut myocardinfarct.', behandeling: 'Causaal: de coronaire circulatie herstellen; supportief: preload optimaliseren, inotropica, afterload optimaliseren (niet te veel vasoconstrictie)' },
  { id: 'avblok', type: 'cardiogeen', naam: 'Derdegraads AV-blok', aanwijzing: 'Het ECG toont een derdegraads AV-blok.', hf: 'laag', behandeling: 'Pacing of isoprenaline (β-agonist) en de elektrolyten (kalium) corrigeren' },
  { id: 'papil', type: 'cardiogeen', naam: 'Papillairspierruptuur met acute mitralisinsufficiëntie', aanwijzing: 'Vijf dagen na een myocardinfarct; de echo toont een nieuwe, ernstige mitralisinsufficiëntie.', hf: 'normaal', behandeling: 'Causaal: de klep laten herstellen; supportief: preload en afterload optimaliseren, inotropica in functie van de kliniek' },
  { id: 'tamponade', type: 'obstructief', naam: 'Harttamponade', aanwijzing: 'Uren na cardiale heelkunde; de echo toont vocht rond het hart.', behandeling: 'Causaal: het pericardvocht draineren (punctie ± drain, eventueel heringreep); supportief: liberale vulling, vasoconstrictoren en inotropica in functie van de kliniek' },
  { id: 'pneumothorax', type: 'obstructief', naam: 'Spanningspneumothorax', aanwijzing: 'Net na het plaatsen van een centraal veneuze katheter (v. subclavia) links: links geen ademgeruis meer.', behandeling: 'Causaal: decompressie met een thoraxdrain; supportief: liberale vulling, vasoconstrictoren in functie van de kliniek' },
  { id: 'embool', type: 'obstructief', naam: 'Zadelembool (massieve longembolie)', aanwijzing: 'Dag 8 na een heupprothese, al dagen gezwollen kuit; plots dyspnoe en een gedilateerde rechterventrikel op echo.', behandeling: 'Causaal: de klonter wegnemen (endovasculair of chirurgisch; trombolyse postoperatief meestal geen optie); supportief: liberale vulling, noradrenaline, inotropie' },
]

const KOP = {
  tabel: kop(12, 'De overzichtstabel'),
  vormen: kop(12, 'De vier vormen van circulatoire shock'),
  per: { distributief: kop(12, 'Distributieve shock'), hypovolemisch: kop(12, 'Hypovolemische shock'), cardiogeen: kop(12, 'Cardiogene shock'), obstructief: kop(12, 'Obstructieve shock') } as Record<ShockType, ReturnType<typeof kop>>,
  meng: kop(12, 'Mengvormen'),
  addison: kop(12, 'Addison-crisis'),
}

const NAAM: Record<ShockType, string> = { distributief: 'Distributief', hypovolemisch: 'Hypovolemisch', cardiogeen: 'Cardiogeen', obstructief: 'Obstructief' }
const BIJV: Record<ShockType, string> = { distributief: 'distributieve', hypovolemisch: 'hypovolemische', cardiogeen: 'cardiogene', obstructief: 'obstructieve' }
const BEIDE = 'Cardiogeen of obstructief (het profiel alleen beslist niet)'

function profiel(o: Oorzaak, rng: Rng): TrainerOpgave {
  const r = TABEL[o.type]
  const hf = o.hf ?? 'hoog'
  const frequentie = hf === 'laag' ? geheel(32, 44, rng) : hf === 'normaal' ? geheel(68, 88, rng) : geheel(118, 148, rng)
  const s = geheel(62, 86, rng)
  const d = geheel(32, Math.min(52, s - 22), rng)
  const svo2 = r.svo2 === 'laag' ? geheel(46, 60, rng) : geheel(75, 84, rng)
  const lactaat = (geheel(30, 90, rng) / 10).toFixed(1).replace('.', ',')
  const passend = passendeTypes({ co: r.co, cvd: r.cvd, hf, svo2: r.svo2, acra: r.acra, refill: r.refill })
  const juist1 = passend.length === 1 ? NAAM[passend[0]] : BEIDE
  const tekstCo = r.co === 'laag' ? 'verlaagd' : 'normaal tot verhoogd'
  const tekstCvd = r.cvd === 'laag' ? 'laag' : 'hoog'
  const andere = OORZAKEN.filter((x) => x.id !== o.id)
  const leeftijd = geheel(48, 84, rng)
  return {
    generator: 'zt:gen:shockprofiel',
    titel: 'Shockprofiel',
    casus: `Je wordt geroepen bij een **${leeftijd}-jarige patiënt**: suf, plast nauwelijks nog.`,
    waarden: [
      { naam: 'Bloeddruk', waarde: `${s}/${d}`, eenheid: 'mmHg' },
      { naam: 'Hartfrequentie', waarde: String(frequentie), eenheid: '/min' },
      { naam: 'Hartdebiet (echo)', waarde: tekstCo },
      { naam: 'CVD', waarde: tekstCvd },
      { naam: 'SvO₂', waarde: String(svo2), eenheid: '%', normaal: '± 70–75' },
      { naam: 'Lactaat', waarde: lactaat, eenheid: 'mmol/l', normaal: '< 2' },
      { naam: 'Acra', waarde: r.acra },
      { naam: 'Capillaire refill', waarde: r.refill === 'normaal' ? 'normaal' : 'vertraagd (5 s)' },
    ],
    stappen: [
      stap({
        vraag: 'Welke vorm van shock past bij dit profiel?',
        opties: vasteKeuzes(['Distributief', 'Hypovolemisch', 'Cardiogeen', 'Obstructief', BEIDE], juist1),
        uitleg:
          o.type === 'distributief'
            ? 'Distributief is de "omgekeerde": **warme acra**, normale capillaire refill, **hoog debiet** en een **normale tot hoge SvO₂** (mitochondriale dysfunctie, microcirculatie), met een lage CVD.'
            : o.type === 'hypovolemisch'
              ? 'Laag debiet, **lage CVD** (te weinig volume in het veneuze systeem), lage SvO₂ (extra extractie), koude acra en vertraagde refill: hypovolemisch.'
              : passend.length === 1
                ? `Laag debiet en een **hoge CVD**: cardiogeen of obstructief ("die stuwen"). De hartfrequentie van ${frequentie}/min beslist: alleen bij cardiogene shock kan ze laag of normaal zijn (als een ritmestoornis of het hart zelf het probleem is).`
                : 'Laag debiet en een **hoge CVD**: alleen cardiogene en obstructieve shock stuwen. Met een hoge hartfrequentie kan je ze uit het profiel niet onderscheiden: de kliniek moet beslissen.',
        kop: KOP.tabel,
        rodeDraad: 'Shock herkennen: lage bloeddruk, tachycardie, lactaat ↑, suf, oligurie. Shock = urgentie.',
      }),
      stap({
        vraag: `Bijkomend gegeven: ${o.aanwijzing} Wat is de meest waarschijnlijke oorzaak?`,
        opties: keuzes(o.naam, [...neem(andere.filter((x) => x.type === o.type), 1, rng), ...neem(andere.filter((x) => x.type !== o.type), 3, rng)].map((x) => x.naam), rng, 4, 4),
        uitleg: `${o.naam}: een ${BIJV[o.type]} shock.`,
        kop: KOP.per[o.type],
      }),
      stap({
        vraag: 'Wat is de aanpak?',
        opties: keuzes(o.behandeling, neem(andere.filter((x) => x.type !== o.type), 3, rng).map((x) => x.behandeling), rng, 4, 4),
        uitleg: `${o.behandeling}. Causaal en supportief moeten **tegelijk** starten: alleen supportief lost de oorzaak niet op, alleen causaal de shock niet.`,
        kop: KOP.per[o.type],
        rodeDraad: 'Altijd causaal én supportief.',
      }),
    ],
    data: { type: o.type, oorzaak: o.id, hf, juist1, svo2, frequentie },
  }
}

// ---------------------------------------------------------------- mengvormen (H12 › Mengvormen)
type Component = 'hypovolemisch' | 'obstructief' | 'cardiogeen' | 'distributief'
export const MENG: { situatie: string; delen: Partial<Record<Component, string>> }[] = [
  {
    situatie: 'Shock na cardiale heelkunde (CABG + mitralisklep)',
    delen: {
      hypovolemisch: 'Bloeding (via de thoraxdrains of inwendig)',
      obstructief: 'Tamponade door bloed in pericard of pleura, spanningspneumothorax',
      cardiogeen: 'Stunning na de hart-longmachine, ischemie, VKF, slechte klepfunctie',
      distributief: 'Anafylaxie op antibiotica, inflammatoire respons na uitgebreide heelkunde',
    },
  },
  {
    situatie: 'Uitgebreid thoraco-abdominaal trauma',
    delen: { hypovolemisch: 'In- of uitwendige bloeding', obstructief: 'Spanningspneumothorax (ribfracturen)', cardiogeen: 'Myocardcontusie', distributief: 'Spinale shock, inflammatoire respons' },
  },
  { situatie: 'Septische shock', delen: { hypovolemisch: 'Capillair lek (intravasculaire vochtdepletie)', cardiogeen: 'Septische cardiomyopathie', distributief: 'Vasodilatatie' } },
  { situatie: 'Addison-crisis', delen: { hypovolemisch: 'Minder water- en zoutretentie', distributief: 'Vasodilatatie' } },
]
const COMP_NAAM: Record<Component, string> = { hypovolemisch: 'hypovolemische', obstructief: 'obstructieve', cardiogeen: 'cardiogene', distributief: 'distributieve' }

function mengvorm(rng: Rng): TrainerOpgave {
  const m = kies(MENG, rng)
  const comps = Object.keys(m.delen) as Component[]
  const stappen = []
  const gekozen = neem(comps, Math.min(2, comps.length), rng)
  for (const c of gekozen.slice(0, comps.length > 2 ? 2 : 1)) {
    const juist = m.delen[c]!
    const binnen = comps.filter((x) => x !== c).map((x) => ({ tekst: m.delen[x]!, waarom: `Dat is de ${COMP_NAAM[x]} component.` }))
    const eigen = new Set(Object.values(m.delen))
    const buiten = MENG.filter((x) => x !== m).flatMap((x) => Object.values(x.delen)).filter((t) => !eigen.has(t) && !t.split(/, | of /).some((d) => [...eigen].some((e) => e.includes(d))))
    stappen.push(
      stap({
        vraag: `${m.situatie}: wat is de **${COMP_NAAM[c]}** component?`,
        opties: keuzes(juist, [...binnen, ...neem(buiten, 3, rng).map((t) => ({ tekst: t, waarom: 'Hoort bij een andere situatie uit de tabel.' }))], rng, 4, 4),
        uitleg: `Bij ${m.situatie.toLowerCase()}: ${comps.map((x) => `${COMP_NAAM[x]}: ${m.delen[x]!.toLowerCase()}`).join('; ')}. De werkelijkheid is zelden zuiver: ga telkens na welke componenten spelen en wat je causaal kan doen.`,
        kop: m.situatie === 'Addison-crisis' ? KOP.addison : KOP.meng,
      }),
    )
  }
  if (comps.length < 4) {
    const ontbreekt = (['hypovolemisch', 'obstructief', 'cardiogeen', 'distributief'] as Component[]).filter((x) => !comps.includes(x))
    const juist = ontbreekt.length === 1 ? NAAM[ontbreekt[0]] : `${NAAM[ontbreekt[0]]} en ${NAAM[ontbreekt[1]].toLowerCase()}`
    const fout = (['hypovolemisch', 'obstructief', 'cardiogeen', 'distributief'] as Component[]).filter((x) => comps.includes(x)).map((x) => NAAM[x])
    stappen.push(
      stap({
        vraag: ontbreekt.length === 1 ? `${m.situatie}: welke component speelt hier (klassiek) niet?` : `${m.situatie}: welke componenten spelen hier (klassiek) niet?`,
        opties: keuzes(juist, ontbreekt.length === 1 ? fout : ['Hypovolemisch en distributief', 'Cardiogeen en distributief', 'Hypovolemisch en obstructief'], rng, 4, 3),
        uitleg:
          m.situatie === 'Septische shock'
            ? 'Septische shock is een mengbeeld: vasodilatatie (distributief), capillair lek (hypovolemisch) en soms een septische cardiomyopathie (cardiogeen). **Koude extremiteiten sluiten sepsis dus niet uit** en het hartdebiet is niet altijd hoog. Er is klassiek geen obstructieve component.'
            : 'Bij een Addison-crisis verklaart het aldosterontekort het zoutverlies (hypovolemisch) en het cortisoltekort de vasodilatatie (distributief): cortisol is nodig voor de gevoeligheid van de vaten voor catecholamines.',
        kop: m.situatie === 'Addison-crisis' ? KOP.addison : KOP.meng,
        rodeDraad: m.situatie === 'Addison-crisis' ? 'Chronisch steroïden + acute majeure stress → extra steroïdsubstitutie (stressdosis); nooit abrupt stoppen.' : 'Causaal de sepsis behandelen, supportief vocht en vasoconstrictoren (soms inotropie bij een septische cardiomyopathie).',
      }),
    )
  }
  return { generator: 'zt:gen:mengvorm', titel: 'Mengvormen van shock', casus: `**${m.situatie}.** Welke vormen van shock spelen mee?`, stappen, data: { situatie: m.situatie } }
}

export const SHOCK: Generator[] = [
  { id: 'zt:gen:shockprofiel', naam: 'Profiel → type, oorzaak en aanpak', groep: 'shock', hoofdstuk: 12, kop: 'De overzichtstabel', vaardigheid: 'classificeren', maak: (r) => metHerkansing(() => profiel(kies(OORZAKEN, r), r)) },
  { id: 'zt:gen:mengvorm', naam: 'Mengvormen', groep: 'shock', hoofdstuk: 12, kop: 'Mengvormen', vaardigheid: 'classificeren', maak: (r) => metHerkansing(() => mengvorm(r)) },
]
export const maakProfielVoor = (oorzaak: string, rng: Rng) => profiel(OORZAKEN.find((o) => o.id === oorzaak)!, rng)
export const SHOCK_OORZAKEN = OORZAKEN.map((o) => ({ id: o.id, type: o.type, hf: o.hf ?? 'hoog' }))
