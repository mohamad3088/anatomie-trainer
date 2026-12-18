// Grafiektrainer (fase 3, punt 6): actiepotentiaal, O₂-dissociatie, insuline/glucagon, IgM/IgG, osmolariteit
// langs het nefron en vuurfrequentie. De waarheid staat hier in de tabellen; de curves komen uit visueel.ts.
import { shuffle } from '../../../lib/questions'
import { kies, letters, opgave, type Gen, type Keuze } from './basis'
import {
  O2_X, O2_Y, apLijn, apPaneel, igPaneel, maaltijdPaneel, o2Lijn, osmoLijn, osmoPaneel, spoorPaneel,
  type ApVariant, type Paneel, type Spoor, type Stof,
} from './visueel'

// ---------- actiepotentiaal (H4 › Wat als je kanalen blokkeert of openhoudt?) ----------
const AP_KOP = 'Wat als je kanalen blokkeert of openhoudt?'
export const AP_INFO: Record<ApVariant, { oorzaak: string; beeld: string; waarom: string }> = {
  normaal: { oorzaak: 'Geen ingreep: de kanalen werken normaal', beeld: 'een normale actiepotentiaal met undershoot', waarom: 'Normaal: Na⁺-kanalen openen bij de drempel (stijgende fase) en sluiten; de trage K⁺-kanalen geven de dalende fase en de undershoot.' },
  nablok: { oorzaak: 'Spanningsafhankelijke Na⁺-kanalen geblokkeerd (zoals lidocaïne)', beeld: 'alleen een kleine graduele depolarisatie die terugzakt: geen actiepotentiaal', waarom: 'Zonder Na⁺-instroom is er geen stijgende fase: de potentiaal komt niet verder dan de graduele depolarisatie. Zo werkt lidocaïne.' },
  naopen: { oorzaak: 'Een gif houdt de Na⁺-kanalen open (zoals het toxine van de pitohui)', beeld: 'een blijvende depolarisatie zonder terugkeer naar de rustpotentiaal', waarom: 'De membraan blijft gedepolariseerd en kan niet repolariseren; zonder terugkeer naar rust ontstaan er geen nieuwe actiepotentialen (verlamming).' },
  natraag: { oorzaak: 'Het sluiten van de Na⁺-kanalen is vertraagd', beeld: 'een bredere actiepotentiaal: de piek duurt langer, de repolarisatie start later', waarom: 'De piek duurt langer en de repolarisatie start later: een bredere actiepotentiaal.' },
  kblok: { oorzaak: 'K⁺-kanalen geblokkeerd', beeld: 'een normale piek, daarna een zeer trage daling zonder undershoot', waarom: 'Zonder K⁺-uitstroom vertraagt de repolarisatie sterk: een bredere actiepotentiaal zonder undershoot.' },
}
const VARIANTEN = Object.keys(AP_INFO) as ApVariant[]

function apOorzaak(v: ApVariant): Gen {
  const id = `bt:gr:ap-oorzaak:${v}`
  return {
    id, herkomst: 'grafiek', hoofdstuk: 'BT4',
    maak: (rng) => {
      const andere = shuffle(VARIANTEN.filter((x) => x !== v), rng).slice(0, 3)
      const lijnen = v === 'normaal' ? [apLijn(v)] : [apLijn('normaal', { stip: true, kleur: 2, label: 'normaal' }), apLijn(v)]
      return opgave({
        id, herkomst: 'grafiek', hoofdstuk: 'BT4', kop: AP_KOP, soort: 'beeld', label: 'Grafiek · actiepotentiaal',
        stam: v === 'normaal' ? 'De lijn toont de membraanpotentiaal van een neuron na een prikkel. Welke situatie past?' : 'De volle lijn toont de membraanpotentiaal na een prikkel; de stippellijn is een normale actiepotentiaal. Welke ingreep past bij de volle lijn?',
        visueel: { soort: 'grafiek', panelen: [apPaneel(lijnen)] }, uitleg: AP_INFO[v].waarom,
      }, [
        { tekst: AP_INFO[v].oorzaak, juist: true, waarom: AP_INFO[v].waarom },
        ...andere.map((x) => ({ tekst: AP_INFO[x].oorzaak, juist: false, waarom: `Dan verwacht je ${AP_INFO[x].beeld}.` })),
      ], rng)
    },
  }
}

function apCurve(v: ApVariant): Gen {
  const id = `bt:gr:ap-curve:${v}`
  return {
    id, herkomst: 'grafiek', hoofdstuk: 'BT4', tand: v === 'nablok',
    maak: (rng) => {
      const rij = shuffle([v, ...shuffle(VARIANTEN.filter((x) => x !== v), rng).slice(0, 3)], rng)
      return opgave({
        id, herkomst: 'grafiek', hoofdstuk: 'BT4', kop: AP_KOP, soort: 'beeld', label: 'Grafiek · actiepotentiaal', tand: v === 'nablok',
        stam: `${AP_INFO[v].oorzaak}. Welke grafiek toont de membraanpotentiaal na een prikkel?`,
        visueel: { soort: 'grafiek', panelen: rij.map((x, i) => apPaneel([apLijn(x)], `Grafiek ${letters[i]}`)) }, uitleg: AP_INFO[v].waarom,
      }, rij.map((x, i) => ({ tekst: `Grafiek ${letters[i]}`, betekenis: AP_INFO[x].beeld, juist: x === v, waarom: x === v ? AP_INFO[v].waarom : `Grafiek ${letters[i]} toont ${AP_INFO[x].beeld}: dat past bij "${AP_INFO[x].oorzaak.toLowerCase()}".` })), rng, false)
    },
  }
}

// ---------- O₂-dissociatie (H8 › De Bohr-verschuiving) ----------
const BOHR = 'De Bohr-verschuiving'
const VERSCHUIF: { tekst: string; rechts: boolean; reden: string }[] = [
  { tekst: 'De pH van het bloed daalt (zuurder).', rechts: true, reden: 'In een zuurder milieu binden H⁺-ionen aan hemoglobine: de affiniteit voor O₂ daalt (Bohr-verschuiving).' },
  { tekst: 'De pH van het bloed stijgt.', rechts: false, reden: 'Een hogere pH schuift de curve naar links: de affiniteit stijgt.' },
  { tekst: 'De temperatuur stijgt (bv. koorts).', rechts: true, reden: 'Een hogere temperatuur schuift de curve naar rechts; koorts geeft zo meer O₂ aan de weefsels.' },
  { tekst: 'De temperatuur daalt.', rechts: false, reden: 'Een lagere temperatuur schuift de curve naar links.' },
  { tekst: 'In een werkende spier: zuur, warm en veel CO₂.', rechts: true, reden: 'Rechts = release: zuur, warm, veel CO₂ zijn de omstandigheden van een werkende spier.' },
  { tekst: 'Hyperventilatie bij paniek: veel CO₂ wordt uitgeademd.', rechts: false, reden: 'Het bloed wordt minder zuur, de curve schuift naar links en de weefsels krijgen minder O₂.' },
]
const verschuiving: Gen = {
  id: 'bt:gr:o2-verschuiving', herkomst: 'grafiek', hoofdstuk: 'BT8', klassieker: true,
  maak: (rng) => {
    const s = kies(VERSCHUIF, rng)
    const k = (rechts: boolean, meer: boolean): Keuze => {
      const juist = rechts === s.rechts && meer === s.rechts
      const waarom = juist ? s.reden : rechts !== meer ? 'Rechts hoort bij een lagere affiniteit en dus méér afgifte; links bij minder afgifte.' : `Verkeerde richting. ${s.reden}`
      return { tekst: `Naar ${rechts ? 'rechts' : 'links'}: ${meer ? 'meer' : 'minder'} O₂-afgifte bij dezelfde PO₂`, juist, waarom }
    }
    return opgave({
      id: 'bt:gr:o2-verschuiving', herkomst: 'grafiek', hoofdstuk: 'BT8', kop: BOHR, soort: 'beeld', label: 'Grafiek · O₂-dissociatie', verkenner: 'o2',
      stam: `${s.tekst} Hoe verschuift de O₂-dissociatiecurve?`, visueel: { soort: 'grafiek', panelen: [{ x: O2_X, y: O2_Y, lijnen: [o2Lijn(26, { label: 'normaal' })] }] }, uitleg: s.reden,
    }, [k(true, true), k(false, false), k(true, false), k(false, true)], rng)
  },
}

const drieCurves: Gen = {
  id: 'bt:gr:o2-drie', herkomst: 'grafiek', hoofdstuk: 'BT8', klassieker: true,
  maak: (rng) => {
    const p50 = [18, 26, 36] // links, midden, rechts
    const namen = shuffle(['A', 'B', 'C'], rng)
    const opnemen = rng() < 0.5
    const doel = opnemen ? 0 : 2
    const pos = ['het meest naar links', 'in het midden', 'het meest naar rechts']
    return opgave({
      id: 'bt:gr:o2-drie', herkomst: 'grafiek', hoofdstuk: 'BT8', kop: BOHR, soort: 'beeld', label: 'Grafiek · O₂-dissociatie', verkenner: 'o2',
      stam: `Drie O₂-dissociatiecurves. Bij welke curve wordt O₂ het makkelijkst ${opnemen ? 'opgenomen (bij normale druk in de long)' : 'afgegeven aan de weefsels'}?`,
      visueel: { soort: 'grafiek', panelen: [{ x: O2_X, y: O2_Y, lijnen: p50.map((p, i) => o2Lijn(p, { label: namen[i], kleur: i as 0 | 1 | 2 })) }] },
      uitleg: 'De curve het meest naar links heeft de hoogste affiniteit (neemt het makkelijkst op); de curve het meest naar rechts geeft het makkelijkst af.',
    }, [
      ...['A', 'B', 'C'].map((n) => {
        const i = namen.indexOf(n)
        return { tekst: `Curve ${n}`, betekenis: `curve ${pos[i]}`, juist: i === doel, waarom: `Curve ${n} ligt ${pos[i]}: ${i === 0 ? 'hoogste affiniteit, neemt het makkelijkst op' : i === 2 ? 'laagste affiniteit, geeft het makkelijkst af' : 'tussenin'}.` }
      }),
      { tekst: 'Bij alle drie even makkelijk', juist: false, waarom: 'De curves liggen verschoven: de affiniteit voor O₂ verschilt.' },
    ], rng, false)
  },
}

const gans: Gen = {
  id: 'bt:gr:o2-gans', herkomst: 'grafiek', hoofdstuk: 'BT8',
  maak: (rng) => {
    const [l, r] = shuffle(['1', '2'], rng)
    return opgave({
      id: 'bt:gr:o2-gans', herkomst: 'grafiek', hoofdstuk: 'BT8', kop: BOHR, soort: 'beeld', label: 'Grafiek · O₂-dissociatie',
      stam: 'Eén curve is van de Indische gans, die over de Himalaya vliegt, de andere van de tamme eend. Welke uitspraak klopt?',
      visueel: { soort: 'grafiek', panelen: [{ x: O2_X, y: O2_Y, lijnen: [o2Lijn(18, { label: l, kleur: 0 }), o2Lijn(32, { label: r, kleur: 1 })] }] },
      uitleg: 'De curve van de Indische gans ligt links: hogere affiniteit (lagere P50). Bij hypoxie neemt ze in de longen nog gemakkelijk O₂ op en geeft het in de weefsels ook nog af.',
    }, [
      { tekst: `Curve ${l} is van de gans: haar hemoglobine heeft een hogere affiniteit (lagere P50)`, betekenis: 'linkse curve, hogere affiniteit', juist: true, waarom: 'Links = hogere affiniteit: zo kan ze in ijle lucht nog O₂ opnemen.' },
      { tekst: `Curve ${r} is van de gans: een lagere affiniteit geeft bij hypoxie meer O₂ af`, betekenis: 'rechtse curve, lagere affiniteit geeft meer af', juist: false, waarom: 'Bij hypoxie is het probleem het opnemen in de longen: daarvoor is een hogere affiniteit nodig (curve links).' },
      { tekst: `Curve ${l} is van de gans: haar hemoglobine heeft een lagere affiniteit`, betekenis: 'linkse curve, lagere affiniteit', juist: false, waarom: 'Links ligt de curve met de hogere affiniteit: bij dezelfde lage PO₂ is ze sterker verzadigd.' },
      { tekst: `Curve ${r} is van de gans: een hogere P50 betekent een hogere affiniteit`, betekenis: 'rechtse curve, hogere P50 = hogere affiniteit', juist: false, waarom: 'Omgekeerd: een hogere P50 (curve rechts) betekent een lagere affiniteit.' },
    ], rng)
  },
}

// ---------- insuline en glucagon na een maaltijd (H6 › De pancreas) ----------
const STOF: Record<Stof, { eenheid: string; beschrijving: string }> = {
  glucose: { eenheid: 'mg/dL', beschrijving: 'de bloedglucose: stijgt na de maaltijd en zakt dan terug (eenheid mg/dL, geen hormoon)' },
  insuline: { eenheid: 'µU/ml', beschrijving: 'insuline: stijgt sterk na de maaltijd (β-cellen) en verlaagt zo de glucose' },
  glucagon: { eenheid: 'pg/ml', beschrijving: 'glucagon: daalt na de maaltijd en stijgt weer als de glucose zakt (α-cellen, tussen de maaltijden)' },
}
const maaltijd: Gen = {
  id: 'bt:gr:maaltijd', herkomst: 'grafiek', hoofdstuk: 'BT6', klassieker: true,
  maak: (rng) => {
    const rij = shuffle<Stof>(['glucose', 'insuline', 'glucagon'], rng)
    const doel = kies(rij, rng)
    return opgave({
      id: 'bt:gr:maaltijd', herkomst: 'grafiek', hoofdstuk: 'BT6', kop: 'De pancreas: een direct endocrien systeem', soort: 'beeld', label: 'Grafiek · maaltijd',
      stam: `Drie plasmaconcentraties rond een maaltijd (met hun eenheid). Welke grafiek is ${doel === 'glucose' ? 'de bloedglucose' : doel}?`,
      visueel: { soort: 'grafiek', panelen: rij.map((s, i) => { const p = maaltijdPaneel(s, `Grafiek ${i + 1}`); return { ...p, y: { ...p.y, label: STOF[s].eenheid } } }) },
      uitleg: 'Na een maaltijd stijgt de glucose; insuline stijgt mee en verlaagt ze; glucagon daalt en stijgt pas weer als de glucose zakt.',
    }, [
      ...rij.map((s, i) => ({ tekst: `Grafiek ${i + 1}`, betekenis: s, juist: s === doel, waarom: `Grafiek ${i + 1} is ${STOF[s].beschrijving}.` })),
      { tekst: 'Geen van deze grafieken', juist: false, waarom: 'De drie grafieken zijn glucose, insuline en glucagon.' },
    ], rng, false)
  },
}

// ---------- primaire en secundaire respons (H10) ----------
const ig: Gen = {
  id: 'bt:gr:ig', herkomst: 'grafiek', hoofdstuk: 'BT10',
  maak: (rng) => {
    const [m, g] = shuffle(['P', 'Q'], rng)
    const juist: Keuze[] = [
      { tekst: `Lijn ${g} is IgG: die stijgt vooral bij het tweede contact`, betekenis: 'IgG-lijn is IgG', juist: true, waarom: 'De secundaire respons geeft grote hoeveelheden IgG.' },
      { tekst: 'Bij het tweede contact komen er sneller en meer antilichamen', juist: true, waarom: 'De talrijke geheugencellen reageren sneller en sterker.' },
      { tekst: 'In de primaire respons komt eerst IgM, later meer IgG', juist: true, waarom: 'De primaire respons start traag, eerst met IgM.' },
    ]
    const fout: Keuze[] = [
      { tekst: `Lijn ${m} is IgG`, betekenis: 'IgM-lijn is IgG', juist: false, waarom: `Lijn ${m} is IgM: die komt eerst in de primaire respons; IgG domineert de secundaire.` },
      { tekst: 'De secundaire respons komt trager op gang dan de primaire', juist: false, waarom: 'Omgekeerd: de geheugencellen reageren sneller.' },
      { tekst: 'In de primaire respons komt eerst IgG, pas later IgM', juist: false, waarom: 'Eerst IgM, later meer IgG.' },
      { tekst: 'Na de primaire respons blijven de antilichamen op hun maximum', juist: false, waarom: 'De antilichamen dalen weer (eiwitten worden afgebroken); de geheugencellen blijven.' },
      { tekst: 'Bij het tweede contact word je even ziek als de eerste keer', juist: false, waarom: 'Bij de secundaire respons word je niet meer ziek.' },
      { tekst: 'De secundaire respons bestaat vooral uit IgM', juist: false, waarom: 'Vooral IgG.' },
    ]
    const j = kies(juist, rng)
    const f = shuffle(fout.filter((x) => !(j.tekst.startsWith('Lijn') && x.tekst.startsWith('Lijn'))), rng).slice(0, 3)
    return opgave({
      id: 'bt:gr:ig', herkomst: 'grafiek', hoofdstuk: 'BT10', kop: 'Primaire en secundaire respons', soort: 'beeld', label: 'Grafiek · immuunrespons',
      stam: 'De grafiek toont twee klassen antilichamen na een eerste en een tweede contact met hetzelfde antigen. Welke uitspraak klopt?',
      visueel: { soort: 'grafiek', panelen: [igPaneel({ igm: m, igg: g })] },
      uitleg: 'Primair: traag, eerst IgM, je wordt ziek, daarna dalen de antilichamen maar blijven geheugencellen. Secundair: sneller en sterker, vooral IgG, je wordt niet ziek.',
    }, [j, ...f], rng)
  },
}

// ---------- osmolariteit langs het nefron (H7 › De lus van Henle) ----------
const HENLE = 'De lus van Henle: een concentratiegradiënt opbouwen'
const OSMO_VRAGEN: { vraag: string; opties: Keuze[] }[] = [
  {
    vraag: 'In welk deel is het filtraat hypotoon?',
    opties: [
      { tekst: 'Distale tubulus', juist: true, waarom: 'De stijgende tak haalt zout weg zonder water: het filtraat komt hypotoon aan in de distale tubulus.' },
      { tekst: 'Proximale tubulus', juist: false, waarom: 'Daar is het filtraat isotoon (±300 mOsm).' },
      { tekst: 'Onderaan de lus van Henle', juist: false, waarom: 'Daar is het filtraat het meest geconcentreerd.' },
      { tekst: 'Dalende tak', juist: false, waarom: 'In de dalende tak verlaat water het filtraat: het wordt steeds geconcentreerder.' },
    ],
  },
  {
    vraag: 'In welk deel blijft het filtraat isotoon (±300 mOsm)?',
    opties: [
      { tekst: 'Proximale tubulus', juist: true, waarom: 'Het filtraat is isotoon in de proximale tubulus.' },
      { tekst: 'Distale tubulus', juist: false, waarom: 'Daar is het filtraat hypotoon.' },
      { tekst: 'Onderaan de lus van Henle', juist: false, waarom: 'Daar is het filtraat het meest geconcentreerd (±1200 mOsm bij de mens).' },
      { tekst: 'Verzamelbuis met ADH', juist: false, waarom: 'Met ADH wordt het filtraat in de verzamelbuis opnieuw sterk geconcentreerd.' },
    ],
  },
  {
    vraag: 'In welk deel verlaat water het filtraat, zodat het steeds geconcentreerder wordt?',
    opties: [
      { tekst: 'Dalende tak', juist: true, waarom: 'De dalende tak is alleen doorlaatbaar voor water.' },
      { tekst: 'Stijgende tak', juist: false, waarom: 'De stijgende tak is niet doorlaatbaar voor water: hier gaat NaCl eruit.' },
      { tekst: 'Proximale tubulus', juist: false, waarom: 'Hier blijft het filtraat isotoon.' },
      { tekst: 'Distale tubulus', juist: false, waarom: 'Hier is het filtraat hypotoon.' },
    ],
  },
]
const osmoPlaats: Gen = {
  id: 'bt:gr:osmo-plaats', herkomst: 'grafiek', hoofdstuk: 'BT7',
  maak: (rng) => {
    const v = kies(OSMO_VRAGEN, rng)
    return opgave({
      id: 'bt:gr:osmo-plaats', herkomst: 'grafiek', hoofdstuk: 'BT7', kop: HENLE, soort: 'beeld', label: 'Grafiek · nefron',
      stam: `De grafiek toont de osmolariteit van het filtraat langs het nefron (mens, met ADH). ${v.vraag}`,
      visueel: { soort: 'grafiek', panelen: [osmoPaneel([osmoLijn(false)])] },
      uitleg: 'Isotoon in de proximale tubulus, steeds geconcentreerder in de dalende tak (maximum onderaan de lus), verdund in de stijgende tak (hypotoon in de distale tubulus), opnieuw geconcentreerd in de verzamelbuis.',
    }, v.opties, rng)
  },
}
const osmoRat: Gen = {
  id: 'bt:gr:osmo-rat', herkomst: 'grafiek', hoofdstuk: 'BT7', klassieker: true,
  maak: (rng) => {
    const [rat, mens] = shuffle(['1', '2'], rng)
    const lijnen = [osmoLijn(true, { label: rat, kleur: 0 }), osmoLijn(false, { label: mens, kleur: 1, stip: true })]
    return opgave({
      id: 'bt:gr:osmo-rat', herkomst: 'grafiek', hoofdstuk: 'BT7', kop: HENLE, soort: 'beeld', label: 'Grafiek · nefron',
      stam: 'Twee lijnen tonen de osmolariteit van het filtraat langs het nefron: één van de mens, één van een woestijnrat met een lange lus van Henle. Welke lijn is van de woestijnrat?',
      visueel: { soort: 'grafiek', panelen: [osmoPaneel(shuffle(lijnen, rng))] },
      uitleg: 'Hoe langer de lus, hoe hoger de gradiënt, hoe meer water teruggewonnen kan worden en hoe geconcentreerder de urine.',
    }, [
      { tekst: `Lijn ${rat}`, betekenis: 'lange lus (woestijnrat)', juist: true, waarom: 'Het hoogste maximum onderaan de lus en de meest geconcentreerde urine: een lange lus bouwt een hogere gradiënt op.' },
      { tekst: `Lijn ${mens}`, betekenis: 'kortere lus (mens)', juist: false, waarom: 'Deze lijn heeft het lagere maximum: een kortere lus, minder gradiënt.' },
      { tekst: 'Beide: de lengte van de lus verandert de osmolariteit niet', juist: false, waarom: 'Hoe langer de lus, hoe hoger de gradiënt.' },
      { tekst: 'Geen van beide: met een lange lus wordt de urine hypotoon', juist: false, waarom: 'Een lange lus geeft juist zeer hypertone urine.' },
    ], rng)
  },
}

// ---------- vuurfrequentie (H4 › Kenmerken, H5 › 5.2) ----------
const SPOOR: Record<Exclude<Spoor, 'zwak'>, { beeld: string; juist: boolean; reden: string }> = {
  sterk: { beeld: 'meer actiepotentialen per seconde, met dezelfde amplitude', juist: true, reden: 'Sterkte wordt gecodeerd door de frequentie.' },
  hoger: { beeld: 'actiepotentialen met een grotere amplitude', juist: false, reden: 'De amplitude is altijd dezelfde (alles-of-niets).' },
  blijvend: { beeld: 'een aanhoudende depolarisatie zonder repolarisatie', juist: false, reden: 'Een sterkere prikkel geeft een trein van actiepotentialen, geen blijvende depolarisatie.' },
}
const frequentie: Gen = {
  id: 'bt:gr:frequentie', herkomst: 'grafiek', hoofdstuk: 'BT5', klassieker: true,
  maak: (rng) => {
    const rij = shuffle<Spoor>(['sterk', 'hoger', 'blijvend', 'zwak'], rng)
    const panelen: Paneel[] = [spoorPaneel('zwak', 'Zwakke prikkel'), ...rij.map((s, i) => spoorPaneel(s, `Spoor ${letters[i]}`))]
    return opgave({
      id: 'bt:gr:frequentie', herkomst: 'grafiek', hoofdstuk: 'BT5', kop: '5.2 Van stimulus naar actiepotentiaal', soort: 'beeld', label: 'Grafiek · vuurfrequentie',
      stam: 'Bovenaan de actiepotentialen in een sensorisch neuron bij een zwakke prikkel. Je komt dichter bij de bloemen: de prikkel wordt sterker. Welk spoor past?',
      visueel: { soort: 'grafiek', panelen }, uitleg: 'Een actiepotentiaal is alles-of-niets en heeft altijd dezelfde amplitude: de sterkte van een prikkel wordt gecodeerd door de frequentie.',
    }, rij.map((s, i) => s === 'zwak'
      ? { tekst: `Spoor ${letters[i]}`, betekenis: 'zelfde spoor als bij de zwakke prikkel', juist: false, waarom: `Spoor ${letters[i]} is hetzelfde als bij de zwakke prikkel: een sterkere prikkel verandert de frequentie.` }
      : { tekst: `Spoor ${letters[i]}`, betekenis: SPOOR[s].beeld, juist: SPOOR[s].juist, waarom: `Spoor ${letters[i]} toont ${SPOOR[s].beeld}. ${SPOOR[s].reden}` }), rng, false)
  },
}

export const GRAFIEK: Gen[] = [
  ...VARIANTEN.map(apOorzaak), ...VARIANTEN.filter((v) => v !== 'normaal').map(apCurve),
  verschuiving, drieCurves, gans, maaltijd, ig, osmoPlaats, osmoRat, frequentie,
]
