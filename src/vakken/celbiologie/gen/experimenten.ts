// Experimenten met controle en behandeling: de uitslag volgt uit het mechanisme, het antwoord uit de uitslag.
import type { Rng } from '../../../lib/questions'
import { shuffle } from '../../../lib/questions'
import { geheel, kans, kies } from '../basis'
import type { CelVisual, Generator, Moeilijkheid, Opgave } from '../types'

const ruis = (x: number, rng: Rng) => Math.round(x * (0.95 + rng() * 0.1))

type Antwoord = { tekst: string; mis?: string; waarom?: string }
const mc = (vraag: string, juist: string, fouten: Antwoord[], uitleg: string[], extra: Partial<Opgave> = {}): Opgave => ({ vorm: 'experiment', vraag, opties: [{ tekst: juist, juist: true }, ...fouten], uitleg, ...extra })

// ---------- MDR1: rhodamine ----------
function mdr1(rng: Rng, m: Moeilijkheid): Opgave {
  const lijnen = shuffle([{ n: 'A', mdr: 3 }, { n: 'B', mdr: 1 }, { n: 'C', mdr: 0 }], rng).slice(0, m === 1 ? 2 : 3).sort((a, b) => a.n.localeCompare(b.n))
  const zonder = (mdr: number) => 100 / (1 + mdr)
  const visual: CelVisual = { soort: 'staven', yLabel: 'rhodamine in de cel (%)', reeksen: ['controle', 'met MDR1-remmer'], groepen: lijnen.map((l) => ({ naam: `cellijn ${l.n}`, waarden: [ruis(zonder(l.mdr), rng), ruis(100, rng)] })) }
  const meest = [...lijnen].sort((a, b) => b.mdr - a.mdr)[0]
  const minst = [...lijnen].sort((a, b) => a.mdr - b.mdr)[0]
  const vraagMeest = kans(0.7, rng)
  const doel = vraagMeest ? meest : minst
  const uitleg = ['MDR1 (P-glycoproteïne) is een ABC-transporter die rhodamine met ATP uit de cel pompt. Hoe meer MDR1, hoe minder kleurstof in de controle en hoe groter het effect van de remmer.', `Het grootste effect van de remmer zie je bij cellijn ${meest.n}, het kleinste bij ${minst.n}.`]
  if (m >= 2 && kans(0.35, rng)) {
    return mc(
      `Cellijnen werden met rhodamine geïncubeerd, met en zonder een MDR1-remmer. Welke cellijn is waarschijnlijk het meest resistent tegen een chemotherapeuticum dat door MDR1 wordt uitgepompt?`,
      `Cellijn ${meest.n}`,
      [...lijnen.filter((l) => l !== meest).map((l) => ({ tekst: `Cellijn ${l.n}`, mis: 'grafiek-aflezen' })), { tekst: 'Alle cellijnen zijn even resistent', mis: 'grafiek-aflezen' }, { tekst: 'Dat hangt niet van MDR1 af', mis: 'eigenschap-verwisseld' }].slice(0, 3),
      uitleg,
      { visual },
    )
  }
  return mc(
    `Cellijnen werden met rhodamine geïncubeerd, met en zonder een MDR1-remmer. Welke cellijn brengt het ${vraagMeest ? 'meeste' : 'minste'} MDR1 tot expressie?`,
    `Cellijn ${doel.n}`,
    [...lijnen.filter((l) => l !== doel).map((l) => ({ tekst: `Cellijn ${l.n}`, mis: 'grafiek-aflezen' })), { tekst: 'Ze brengen allemaal evenveel MDR1 tot expressie', mis: 'grafiek-aflezen' }, { tekst: 'Dat kan je uit dit experiment niet afleiden', mis: 'onnodig-opgegeven' }].slice(0, 3),
    uitleg,
    { visual, vast: false },
  )
}

// ---------- V-ATPase knock-out macrofaag ----------
function vatpase(rng: Rng): Opgave {
  const defect = kies(
    [
      { n: 'V-ATPase', w: [100, 98, 8], pH: 7.0, u: 'Zonder V-ATPase wordt het fagolysosoom niet zuur; de zure hydrolasen werken niet. Opname verloopt normaal.' },
      { n: 'een lysosomale hydrolase', w: [100, 98, 10], pH: 4.8, u: 'Opname en verzuring zijn normaal, alleen de afbraak ontbreekt.' },
      { n: 'actinepolymerisatie (fagocytose)', w: [12, 10, 9], pH: 4.8, u: 'Zonder actine kan de macrofaag niet fagocyteren: al bij de opname loopt het mis, en dus ook alles erna.' },
      { n: 'SNARE-gemedieerde fusie van fagosoom en lysosoom', w: [100, 10, 9], pH: 7.0, u: 'De bacterie wordt opgenomen maar het fagosoom fuseert niet met lysosomen.' },
    ],
    rng,
  )
  const visual: CelVisual = { soort: 'staven', yLabel: '% van controle', reeksen: ['controlecel', 'knock-out'], groepen: ['opname van bacteriën', 'fusie met lysosomen', 'afbraak van bacteriën'].map((naam, i) => ({ naam, waarden: [100, ruis(defect.w[i], rng)] })) }
  const alle = ['De V-ATPase die het lumen verzuurt', 'Een lysosomale hydrolase', 'De actinepolymerisatie die nodig is voor fagocytose', 'De fusie van het fagosoom met het lysosoom']
  const idx = ['V-ATPase', 'een lysosomale hydrolase', 'actinepolymerisatie (fagocytose)', 'SNARE-gemedieerde fusie van fagosoom en lysosoom'].indexOf(defect.n)
  return mc(
    `In macrofagen werd één onderdeel uitgeschakeld. De pH in het (fago)lysosoom is ${String(defect.pH).replace('.', ',')} (controle 4,8). Welk onderdeel ontbreekt?`,
    alle[idx],
    alle.filter((_, i) => i !== idx).map((t) => ({ tekst: t, mis: 'stroomop-stroomaf' })),
    [defect.u, 'Lees de stappen van links naar rechts: de eerste stap die faalt, wijst het defect aan; de pH onderscheidt verzuring van enzymdefect.'],
    { visual },
  )
}

// ---------- LDL-opname ----------
function ldlOpname(rng: Rng, m: Moeilijkheid): Opgave {
  const defecten = [
    { n: 'dynamine', w: [100, 4, 3], u: 'LDL bindt aan de receptor en de clathrineput vormt zich, maar dynamine knipt het vesikel niet af: geen internalisatie.' },
    { n: 'de LDL-receptor (geen binding)', w: [5, 4, 3], u: 'Al de binding aan het celoppervlak ontbreekt.' },
    { n: 'het adaptoreiwit AP2 of het NPXY-signaal van de receptor', w: [100, 6, 5], u: 'Zonder AP2-binding wordt de receptor niet in clathrineputjes verzameld: binding normaal, opname niet.' },
    { n: 'een lysosomaal enzym (of de verzuring van het lysosoom)', w: [100, 98, 6], u: 'Binding en opname zijn normaal, de afbraak van LDL niet: cholesterylesters stapelen in het lysosoom.' },
  ]
  const i = geheel(0, 3, rng)
  const visual: CelVisual = { soort: 'staven', yLabel: '% van controle', reeksen: ['controle', 'patiënt'], groepen: ['LDL gebonden aan celoppervlak', 'LDL opgenomen', 'LDL afgebroken'].map((naam, k) => ({ naam, waarden: [100, ruis(defecten[i].w[k], rng)] })) }
  // dynamine en AP2 geven dezelfde meting: nooit samen als optie zonder extra aanwijzing
  const hint = i === 0 ? ' Elektronenmicroscopie toont clathrine-omhulde putjes met een lange hals die niet loskomen.' : i === 2 ? ' Elektronenmicroscopie toont dat de gebonden receptoren verspreid liggen en niet in omhulde putjes.' : ''
  const namen = ['Dynamine werkt niet', 'De LDL-receptor bindt LDL niet', 'De receptor wordt niet door AP2 herkend', 'Een lysosomaal enzym of de verzuring ontbreekt']
  const juist = [0, 1, 2, 3][i]
  return mc(`Fibroblasten van een patiënt met hypercholesterolemie worden met gemerkt LDL geïncubeerd.${m >= 1 ? hint : ''} Wat is het defect?`, namen[juist], namen.filter((_, k) => k !== juist).map((t) => ({ tekst: t, mis: 'stroomop-stroomaf' })), [defecten[i].u], { visual, sectie: 'cb6-ldl-familiale-hypercholesterolemie' })
}

// ---------- hoe komt een stof binnen? ----------
const TRANSPORT = {
  eenvoudig: { n: 'Eenvoudige diffusie', f: { controle: 100, analoog: 100, na: 100, atp: 100 } },
  gefaciliteerd: { n: 'Gefaciliteerde diffusie', f: { controle: 100, analoog: 30, na: 100, atp: 100 } },
  secundair: { n: 'Secundair actief transport (Na⁺-gekoppeld)', f: { controle: 100, analoog: 30, na: 8, atp: 15 } },
  primair: { n: 'Primair actief transport', f: { controle: 100, analoog: 30, na: 100, atp: 5 } },
} as const

function transportType(rng: Rng, m: Moeilijkheid): Opgave {
  const soorten = Object.keys(TRANSPORT) as (keyof typeof TRANSPORT)[]
  const k = kies(m === 1 ? (['eenvoudig', 'gefaciliteerd', 'secundair'] as const) : soorten, rng)
  const t = TRANSPORT[k]
  const [stof, ander] = kies([['adenosine', 'inosine'], ['stof X', 'het verwante molecule Y'], ['leucine', 'isoleucine']] as const, rng)
  const visual: CelVisual = { soort: 'staven', yLabel: `opname van ${stof} (%)`, reeksen: ['opnamesnelheid'], groepen: ([['controle', t.f.controle], [`+ overmaat ${ander}`, t.f.analoog], ['zonder Na⁺ buiten', t.f.na], ['ATP-synthese geblokkeerd', t.f.atp]] as const).map(([naam, v]) => ({ naam, waarden: [ruis(v, rng)] })) }
  return mc(
    `Je meet de opname van ${stof} in cellen onder verschillende omstandigheden. Hoe komt ${stof} de cel binnen?`,
    t.n,
    soorten.filter((s) => s !== k).map((s) => ({ tekst: TRANSPORT[s].n, mis: 'actief-passief' })),
    [
      k === 'eenvoudig' ? `Geen competitie door ${ander}: er is geen eiwit met een bindingsplaats betrokken.` : `${ander} remt de opname (competitie): er is een transporteiwit betrokken.`,
      k === 'secundair' ? 'Zonder Na⁺ valt de opname weg: Na⁺-cotransport. ATP-blok werkt onrechtstreeks (de Na⁺-gradiënt verdwijnt).' : k === 'primair' ? 'Na⁺ doet er niet toe maar ATP wel: de transporter hydrolyseert zelf ATP.' : 'Noch Na⁺ noch ATP is nodig: passief transport.',
    ],
    { visual, sectie: 'cb3-indeling-membraantransport' },
  )
}

// ---------- simvastatine en CYP3A4 ----------
function statine(rng: Rng): Opgave {
  const g = kies(
    [
      { stof: 'remt CYP3A4', factor: 3, juist: 'X is een inhibitor van CYP3A4', u: 'Simvastatine wordt door CYP3A4 afgebroken. Een remmer vertraagt de afbraak → hogere concentratie → sterkere remming van HMG-CoA-reductase (en meer kans op bijwerkingen).' },
      { stof: 'induceert CYP3A4', factor: 0.35, juist: 'X is een inductor van CYP3A4', u: 'Een inductor doet de cel meer CYP3A4 aanmaken (en het gladde ER groeit) → snellere afbraak → lagere spiegel, minder effect.' },
    ],
    rng,
  )
  const curve = (c0: number, k: number): [number, number][] => Array.from({ length: 49 }, (_, i) => [i / 2, c0 * (i / 2 < 2 ? i / 4 : Math.exp(-k * (i / 2 - 2)))])
  const visual: CelVisual = { soort: 'grafiek', xLabel: 'uren na inname', yLabel: 'simvastatine in bloed', x: [0, 24], reeksen: [{ naam: 'simvastatine alleen', punten: curve(g.factor > 1 ? 30 : 60, 0.2) }, { naam: 'samen met stof X', punten: curve(g.factor > 1 ? 30 * 2.2 : 60 * 0.4, g.factor > 1 ? 0.08 : 0.5), kleur: 1, streep: true }], yTicks: [] }
  const vraagEffect = kans(0.4, rng)
  if (vraagEffect) {
    const juist = g.factor > 1 ? 'Sterkere daling van de cholesterolsynthese en meer risico op bijwerkingen' : 'Zwakkere daling van de cholesterolsynthese'
    return mc(`Een patiënt neemt simvastatine (wordt door CYP3A4 afgebroken) en begint daarbij stof X, die CYP3A4 ${g.factor > 1 ? 'remt' : 'induceert'}. Wat verwacht je?`, juist, [{ tekst: g.factor > 1 ? 'Zwakkere daling van de cholesterolsynthese' : 'Sterkere daling van de cholesterolsynthese en meer risico op bijwerkingen', mis: 'activeren-inhiberen' }, { tekst: 'Geen verandering: CYP3A4 zit enkel in de darm', mis: 'eigenschap-verwisseld' }, { tekst: 'Simvastatine activeert nu HMG-CoA-reductase', mis: 'activeren-inhiberen' }], [g.u], { sectie: 'cb6-cytochroom-p450-geneesmiddelen' })
  }
  return mc(
    'De grafiek toont de concentratie van simvastatine in het bloed, alleen of samen met stof X. Wat is de beste verklaring?',
    g.juist,
    [
      { tekst: g.factor > 1 ? 'X is een inductor van CYP3A4' : 'X is een inhibitor van CYP3A4', mis: 'activeren-inhiberen' },
      { tekst: 'X remt rechtstreeks HMG-CoA-reductase', mis: 'eigenschap-verwisseld', waarom: 'Dat verandert de bloedspiegel van simvastatine niet.' },
      { tekst: g.factor > 1 ? 'X stimuleert de uitpomping door MDR1 in de darm' : 'X blokkeert MDR1 in de darm', mis: 'richting-omgekeerd' },
    ],
    [g.u],
    { visual, sectie: 'cb6-cytochroom-p450-geneesmiddelen' },
  )
}

// ---------- MDR1 + CYP3A4 samen ----------
function mdrCyp(rng: Rng): Opgave {
  const hoog = kans(0.7, rng)
  const opties = ['MDR1 en CYP3A4 allebei remmen', 'MDR1 en CYP3A4 allebei induceren', 'MDR1 remmen en CYP3A4 induceren', 'MDR1 induceren en CYP3A4 remmen']
  const j = hoog ? 0 : 1
  return mc(
    `Een geneesmiddel wordt door MDR1 (apicaal in de darmepitheelcel) terug in het darmlumen gepompt en door CYP3A4 afgebroken. Bij welke combinatie is de bloedspiegel na orale inname het ${hoog ? 'hoogst' : 'laagst'}?`,
    opties[j],
    opties.filter((_, i) => i !== j).map((t) => ({ tekst: t, mis: 'activeren-inhiberen' })),
    ['MDR1 remmen → meer geneesmiddel blijft in de enterocyt en bereikt het bloed. CYP3A4 remmen → minder afbraak. Induceren doet telkens het omgekeerde.'],
    { sectie: 'cb6-cytochroom-p450-geneesmiddelen' },
  )
}

// ---------- FRAP, flippase en microdomeinen ----------
const frapCurve = (mobiel: number, tau: number): [number, number][] => Array.from({ length: 101 }, (_, t) => [t, t < 10 ? 100 : 15 + mobiel * (1 - Math.exp(-(t - 10) / tau))])

function frap(rng: Rng): Opgave {
  const varianten = [
    { n: 'een membraaneiwit dat aan het cytoskelet verankerd is', p: frapCurve(15, 12), u: 'Weinig herstel: de gemerkte eiwitten zitten vast (grote immobiele fractie).' },
    { n: 'een lagere temperatuur (membraan minder fluïde)', p: frapCurve(80, 45), u: 'Evenveel mobiele moleculen maar trager: later herstel.' },
    { n: 'meer onverzadigde vetzuren in de membraan', p: frapCurve(80, 4), u: 'Fluïdere membraan: sneller herstel.' },
    { n: 'een membraan waarvan een deel van de moleculen in microdomeinen opgesloten zit', p: frapCurve(45, 12), u: 'Het plateau is lager: een deel kan het gebleekte gebied niet bereiken.' },
  ]
  const doel = kies(varianten, rng)
  const controle = frapCurve(80, 12)
  const visual: CelVisual = { soort: 'grafiek', xLabel: 'tijd (s)', yLabel: 'fluorescentie (%)', x: [0, 100], y: [0, 110], yTicks: [0, 50, 100], reeksen: [{ naam: 'controle', punten: controle }, { naam: 'proef', punten: doel.p, kleur: 1, streep: true }] }
  if (kans(0.25, rng)) {
    return mc('Op t = 10 s wordt een plekje van de membraan gebleekt en daarna volgt men de fluorescentie (FRAP). Welk proces verklaart het herstel van de fluorescentie in de controle?', 'Laterale diffusie van gemerkte moleculen', [{ tekst: 'Flip-flop van lipiden van de ene naar de andere laag', mis: 'eigenschap-verwisseld' }, { tekst: 'Nieuwe synthese van de kleurstof', mis: 'eigenschap-verwisseld' }, { tekst: 'Rotatie van de moleculen om hun as', mis: 'eigenschap-verwisseld' }], ['Gebleekte moleculen diffunderen weg en niet-gebleekte diffunderen de plek binnen (FRAP meet laterale diffusie).'], { visual, sectie: 'cb2-mobiliteit-eiwitten-is-beperkt' })
  }
  return mc('FRAP-experiment: op t = 10 s wordt een plekje gebleekt. Wat past het best bij de stippellijn?', doel.n, varianten.filter((v) => v !== doel).map((v) => ({ tekst: v.n, mis: 'grafiek-aflezen', waarom: v.u })), [doel.u, 'Snelheid van herstel ↔ diffusiecoëfficiënt; hoogte van het plateau ↔ mobiele fractie.'], { visual, sectie: 'cb2-mobiliteit-eiwitten-is-beperkt' })
}

function flippase(rng: Rng): Opgave {
  const g = kies(
    [
      { v: 'Fluorescent fosfatidylserine wordt in de buitenste laag van intacte cellen gebracht. Na 30 minuten zit het vooral in de binnenste laag; als ATP wordt weggenomen, blijft het buiten. Welk eiwit is verantwoordelijk?', juist: 'Een flippase (ATP-afhankelijk)', fout: ['Een scramblase', 'Laterale diffusie', 'Een uniporter'], u: 'PS hoort in de binnenste (cytosolische) laag en wordt daar met ATP-verbruik gehouden door een flippase. Spontane flip-flop is zeer traag.' },
      { v: 'Tijdens apoptose verschijnt fosfatidylserine aan de buitenkant van de cel. Welke verandering verklaart dit?', juist: 'Activatie van een scramblase en inactivatie van de flippase', fout: ['Activatie van de flippase', 'Snellere laterale diffusie', 'Synthese van PS in de buitenste laag'], u: 'Een scramblase verdeelt lipiden zonder ATP over beide lagen; samen met het stilvallen van de flippase verschijnt PS buiten (“eet mij”-signaal).' },
      { v: 'Welke beweging van een fosfolipide in een kunstmatige dubbellaag (zonder eiwitten) gebeurt praktisch niet?', juist: 'Overstappen van de ene naar de andere laag (flip-flop)', fout: ['Laterale diffusie', 'Rotatie om de lengteas', 'Buigen van de vetzuurstaarten'], u: 'De polaire kop moet door de apolaire kern: zonder eiwit is flip-flop zeer zeldzaam.' },
    ],
    rng,
  )
  return mc(g.v, g.juist, g.fout.map((t) => ({ tekst: t, mis: 'eigenschap-verwisseld' })), [g.u], { sectie: 'cb2-asymmetrische-verdeling-lipiden' })
}

// ---------- Duvanal: celvolume ----------
function duvanal(rng: Rng): Opgave {
  const zwel = (tau: number, herstel: number): [number, number][] => Array.from({ length: 101 }, (_, t) => [t, t < 10 ? 100 : 100 + 40 * (1 - Math.exp(-(t - 10) / tau)) * Math.exp(-Math.max(0, t - 18) / herstel)])
  const visual: CelVisual = { soort: 'grafiek', xLabel: 'tijd', yLabel: 'celvolume (%)', x: [0, 100], y: [80, 150], reeksen: [{ naam: 'hypotoon', punten: zwel(3, 20) }, { naam: 'hypotoon + stof D', punten: zwel(3, 5000), kleur: 1, streep: true }] }
  if (kans(0.4, rng)) {
    return mc('Cellen worden in een hypotone oplossing gebracht, met of zonder stof D. Welk proces remt D?', 'De regulatory volume decrease (RVD)', [{ tekst: 'De regulatory volume increase (RVI)', mis: 'tonic-richting' }, { tekst: 'De waterinstroom door aquaporines', mis: 'grafiek-aflezen', waarom: 'De cel zwelt even snel: de waterinstroom is niet veranderd.' }, { tekst: 'De Na⁺/K⁺-pomp, waardoor de cel meteen lyseert', mis: 'grafiek-aflezen' }], ['De zwelling is identiek, alleen het herstel ontbreekt: D remt RVD.'], { visual, sectie: 'cb3-volumeregulatie-door-cel-rvd' })
  }
  return mc('Cellen worden in een hypotone oplossing gebracht, met of zonder stof D. Welk doelwit past het best bij het effect van D?', 'LRRC8 (volumegeregeld anionkanaal)', [{ tekst: 'NKCC (Na⁺/K⁺/2Cl⁻-cotransporter)', mis: 'tonic-richting', waarom: 'NKCC dient voor volumetoename (RVI), niet voor RVD.' }, { tekst: 'Aquaporine', mis: 'grafiek-aflezen', waarom: 'Dan zou de zwelling zelf trager zijn.' }, { tekst: 'De Na⁺/H⁺-uitwisselaar', mis: 'tonic-richting', waarom: 'NHE speelt in RVI en pH-regeling.' }], ['Bij RVD verliest de cel K⁺ en Cl⁻ (K⁺-kanalen, LRRC8, KCC) en volgt water. Zonder Cl⁻-uitstroom via LRRC8 geen herstel.'], { visual, sectie: 'cb3-volumeregulatie-door-cel-rvd' })
}

// ---------- stof die alleen met ACh contraheert ----------
function spierProef(rng: Rng): Opgave {
  const gevallen = [
    { n: 'blokkeert de presynaptische Ca²⁺-kanalen (of de ACh-vrijzetting)', w: [0, 100, 100], u: 'Zenuwprikkel werkt niet, maar toegediend ACh en rechtstreekse spierprikkel wel: het defect zit vóór de receptor (presynaptisch).' },
    { n: 'is een antagonist van de nicotine-acetylcholinereceptor', w: [0, 0, 100], u: 'Noch zenuwprikkel noch ACh werkt, rechtstreekse prikkeling wel: de receptor is geblokkeerd.' },
    { n: 'blokkeert de Ca²⁺-vrijzetting uit het sarcoplasmatisch reticulum', w: [0, 0, 0], u: 'Zelfs rechtstreekse spierprikkeling geeft geen contractie: het defect zit in de spiervezel zelf (excitatie-contractiekoppeling).' },
    { n: 'remt de spanningsgeschakelde Na⁺-kanalen van de zenuw, niet van de spier', w: [0, 100, 100], u: 'De actiepotentiaal bereikt de zenuwuitloper niet; ACh en rechtstreekse prikkeling werken wel.' },
  ]
  const i = geheel(0, 2, rng)
  const doel = gevallen[i]
  const visual: CelVisual = { soort: 'staven', yLabel: 'contractiekracht (%)', reeksen: ['controle', 'met stof S'], groepen: ['zenuw prikkelen', 'ACh toedienen', 'spier rechtstreeks prikkelen'].map((naam, k) => ({ naam, waarden: [100, doel.w[k] === 0 ? 0 : ruis(doel.w[k], rng)] })) }
  const anderen = i === 0 ? gevallen.filter((_, k) => k === 1 || k === 2) : gevallen.filter((_, k) => k !== i && k !== 3)
  return mc('Een zenuw-spierpreparaat wordt met stof S behandeld. Wat doet S?', `S ${doel.n}`, [...anderen.map((g) => ({ tekst: `S ${g.n}`, mis: 'stroomop-stroomaf', waarom: g.u })), { tekst: 'S remt acetylcholine-esterase', mis: 'activeren-inhiberen', waarom: 'Dat zou de contractie versterken of verlengen.' }].slice(0, 3), [doel.u], { visual, sectie: 'cb4-neuromusculaire-junctie' })
}

// ---------- longfibrose en O2 ----------
function fibrose(rng: Rng): Opgave {
  const g = kies(
    [
      { v: 'Bij longfibrose is de wand tussen alveolus en capillair dikker. Wat is het gevolg voor de O₂-flux bij een gelijk drukverschil?', juist: 'De flux daalt, omdat Δx stijgt en P = Dβ/Δx daalt', fout: ['De flux stijgt, omdat er meer weefsel is om doorheen te diffunderen', 'De flux blijft gelijk, omdat O₂ via aquaporines gaat', 'De flux daalt, omdat de Na⁺/K⁺-pomp minder ATP krijgt'], u: 'Eenvoudige diffusie: J = −P·ΔC met P = Dβ/Δx. Dikkere membraan → kleinere P.' },
      { v: 'Een patiënt met longfibrose heeft een lage zuurstofspanning in het bloed. Waarom helpt extra zuurstof via een neusbril?', juist: 'De alveolaire pO₂ stijgt, waardoor het drijvende concentratieverschil en dus de flux groter wordt', fout: ['De membraandikte neemt af door zuurstof', 'De permeabiliteitscoëfficiënt van O₂ stijgt', 'O₂ wordt dan actief getransporteerd'], u: 'J = −P·(Cᵢ − Cₒ): P verandert niet, wel ΔC.' },
    ],
    rng,
  )
  return mc(g.v, g.juist, g.fout.map((t) => ({ tekst: t, mis: 'eigenschap-verwisseld' })), [g.u], { sectie: 'cb3-macroscopische-diffusie-eerste-wet' })
}

// ---------- isotoop/merker volgen door de secretieweg ----------
function pulseChase(rng: Rng): Opgave {
  const defect = kies(
    [
      { n: 'COPII-vorming', plek: 'rER', u: 'COPII zorgt voor transport van het ER naar de Golgi.' },
      { n: 'de fusie van secretievesikels met de plasmamembraan', plek: 'secretievesikels', u: 'Alles verloopt tot de vesikels; die stapelen onder de plasmamembraan.' },
      { n: 'het signaalpeptide', plek: 'cytosol', u: 'Zonder signaalpeptide wordt het eiwit op vrije ribosomen gemaakt en blijft het in het cytosol.' },
      { n: 'de cisternale maturatie in de Golgi', plek: 'cis-Golgi', u: 'Het eiwit bereikt de cis-Golgi maar schuift niet door.' },
    ],
    rng,
  )
  const plekken = ['cytosol', 'rER', 'cis-Golgi', 'secretievesikels', 'buiten de cel']
  const visual: CelVisual = { soort: 'staven', yLabel: '% van het gemerkte eiwit na 90 min', reeksen: ['controle', 'mutant'], groepen: plekken.map((p, i) => ({ naam: p, waarden: [i === 4 ? 90 : 2, p === defect.plek ? ruis(88, rng) : 3] })) }
  const alle = ['COPII-vorming', 'de fusie van secretievesikels met de plasmamembraan', 'het signaalpeptide', 'de cisternale maturatie in de Golgi']
  return mc('Pulse-chase: een secretie-eiwit wordt kort radioactief gemerkt. Wat is in de mutante cel defect?', `Defect: ${defect.n}`, alle.filter((a) => a !== defect.n).map((a) => ({ tekst: `Defect: ${a}`, mis: 'stroomop-stroomaf' })), [defect.u, 'Het eiwit stapelt vlak vóór de geblokkeerde stap.'], { visual, sectie: 'cb6-secretorische-route' })
}

// ---------- microtubuli- en actine-geneesmiddelen ----------
function cytoskeletStof(rng: Rng): Opgave {
  const stoffen = [
    { n: 'colchicine (verhindert polymerisatie van tubuline)', mt: 8, actine: 100, mitose: 5, vesikel: 10 },
    { n: 'taxol (stabiliseert microtubuli)', mt: 170, actine: 100, mitose: 6, vesikel: 85 },
    { n: 'cytochalasine (blokkeert het plus-einde van actine)', mt: 100, actine: 20, mitose: 90, vesikel: 95 },
  ]
  const i = geheel(0, 2, rng)
  const s = stoffen[i]
  const visual: CelVisual = { soort: 'staven', yLabel: '% van controle', reeksen: ['met stof'], groepen: ([['hoeveelheid microtubuli', s.mt], ['hoeveelheid F-actine', s.actine], ['cellen die de mitose voltooien', s.mitose], ['lang vesikeltransport', s.vesikel]] as const).map(([naam, v]) => ({ naam, waarden: [ruis(v, rng)] })) }
  return mc('Cellen worden met een onbekende stof behandeld. Welke stof past bij deze resultaten?', stoffen[i].n, [...stoffen.filter((_, k) => k !== i).map((x) => ({ tekst: x.n, mis: 'eigenschap-verwisseld' })), { tekst: 'een remmer van myosine II', mis: 'eigenschap-verwisseld' }], ['Kijk eerst welk polymeer verandert en in welke richting: minder microtubuli (colchicine), méér/stabiele microtubuli maar toch mitoseblok (taxol), minder F-actine (cytochalasine).'], { visual, sectie: 'cb7-eiwitten-geneesmiddelen-die-microtubuli' })
}

// ---------- receptor: welke stof veroorzaakt contractie/relaxatie ----------
function adrenergProef(rng: Rng): Opgave {
  const log = (max: number, ec: number): [number, number][] => Array.from({ length: 71 }, (_, i) => {
    const x = -10 + i / 10
    return [x, (max * 10 ** x) / (10 ** x + 10 ** ec)]
  })
  const g = kies(
    [
      { w: 'een bloedvat (gladde spier met α1-receptoren): contractie', juist: 'De α1-agonist', ander: 'De β2-agonist', u: 'α1 → Gq → PLCβ → Ca²⁺ → contractie. β2 geeft juist relaxatie.' },
      { w: 'een luchtpijpring (β2-receptoren): relaxatie', juist: 'De β2-agonist', ander: 'De α1-agonist', u: 'β2 → Gs → cAMP ↑ → PKA → relaxatie van glad spierweefsel.' },
    ],
    rng,
  )
  const aEerst = kans(0.5, rng)
  const visual: CelVisual = { soort: 'grafiek', xLabel: 'log [stof] (M)', yLabel: 'respons (%)', x: [-10, -3], y: [0, 110], reeksen: [{ naam: 'stof P', punten: log(aEerst ? 95 : 5, -7) }, { naam: 'stof Q', punten: log(aEerst ? 5 : 95, -7), kleur: 1, streep: true }] }
  const p = aEerst ? 'P' : 'Q'
  const q = aEerst ? 'Q' : 'P'
  return mc(`Op ${g.w} worden twee stoffen getest: de ene is een α1-agonist, de andere een β2-agonist. Wat klopt?`, `Stof ${p} is ${g.juist.toLowerCase()}`, [{ tekst: `Stof ${q} is ${g.juist.toLowerCase()}`, mis: 'g-eiwit-effect' }, { tekst: 'Beide stoffen werken op dezelfde receptor', mis: 'eigenschap-verwisseld' }, { tekst: `Stof ${q} is een antagonist van de nicotinereceptor`, mis: 'agonist-antagonist' }], [g.u], { visual, sectie: 'cb5-adrenerge-receptoren' })
}

// ---------- microscopie: ER rood, Golgi groen ----------
function erGolgi(rng: Rng): Opgave {
  const g = kies(
    [
      { v: 'Een cargo-eiwit krijgt eerst de kleur van het ER-merker (rood) en later die van de Golgimerker (groen). Welk transport zie je?', juist: 'Anterograad transport van rood naar groen, met COPII-vesikels', fout: ['Retrograad transport van groen naar rood, met COPI-vesikels', 'Anterograad transport van rood naar groen, met COPI-vesikels', 'Endocytose met clathrinevesikels'], u: 'Van ER naar Golgi = anterograad; vesikels die uit het ER knoppen dragen een COPII-mantel.' },
      { v: 'Een ER-eiwit met KDEL wordt in de Golgi (groen) aangetroffen en keert terug naar het ER (rood). Welke vesikels en richting?', juist: 'COPI-vesikels, retrograad van groen naar rood', fout: ['COPII-vesikels, retrograad van groen naar rood', 'COPI-vesikels, anterograad van rood naar groen', 'Clathrinevesikels, retrograad van groen naar rood'], u: 'De KDEL-receptor in de Golgi bindt ontsnapte ER-eiwitten; COPI brengt ze retrograad terug.' },
    ],
    rng,
  )
  return mc(g.v, g.juist, g.fout.map((t) => ({ tekst: t, mis: 'copi-copii' })), [g.u], { visual: { soort: 'foto', variant: 'er' }, sectie: 'cb6-copii-copi-gtpase-schakelaars' })
}

// ---------- lipidenopbrengst / pompstoichiometrie: ouabaine ----------
function ouabaine(rng: Rng): Opgave {
  const visual: CelVisual = { soort: 'staven', yLabel: '% van controle', reeksen: ['met ouabaïne'], groepen: ([['[Na⁺] in de cel', 400], ['glucose-opname via SGLT', 15], ['glucose-opname via GLUT', 100]] as const).map(([naam, v]) => ({ naam, waarden: [ruis(v, rng)] })) }
  const g = kies(
    [
      { v: 'Ouabaïne (blokker van de Na⁺/K⁺-pomp) wordt aan darmcellen toegevoegd. Waarom daalt de opname via SGLT maar niet via GLUT?', juist: 'SGLT gebruikt de Na⁺-gradiënt die de pomp in stand houdt; GLUT is uniport en heeft die niet nodig', fout: ['SGLT hydrolyseert zelf ATP en ouabaïne blokkeert dat', 'GLUT zit niet in de plasmamembraan', 'Ouabaïne is een competitieve remmer van glucose op SGLT'], u: 'Secundair actief transport valt weg als de drijvende gradiënt verdwijnt.' },
      { v: 'Digitalis/ouabaïne remt de Na⁺/K⁺-pomp van de hartspiercel. Welk gevolg kan je NIET verwachten?', juist: 'De intracellulaire pH stijgt', fout: ['De intracellulaire [Na⁺] stijgt', 'NCX brengt minder Ca²⁺ naar buiten, [Ca²⁺] in de cel stijgt', 'De contractiekracht neemt toe'], u: 'Met minder Na⁺-gradiënt werkt NHE slechter: de pHᵢ daalt eerder dan dat ze stijgt.' },
    ],
    rng,
  )
  return mc(g.v, g.juist, g.fout.map((t) => ({ tekst: t, mis: 'actief-passief' })), [g.u], { visual: g.v.startsWith('Ouabaïne') ? visual : undefined, sectie: 'cb3-secundair-actief-transport' })
}

const gen = (id: string, titel: string, hoofdstuk: Generator['hoofdstuk'], sectie: string, maak: Generator['maak'], klassieker?: string): Generator => ({ id: `cb:gen:${id}`, titel, hoofdstuk, vaardigheid: 'experiment', vormen: ['experiment'], sectie, klassieker, maak })

export const EXPERIMENT_GENERATOREN: Generator[] = [
  gen('mdr1-rhodamine', 'MDR1 en rhodamine', 3, 'cb3-primair-actief-transport-pompen', mdr1, 'mdr1'),
  gen('macrofaag', 'Fagocytose en lysosoom', 6, 'cb6-lysosomen', (r) => vatpase(r), 'vatpase'),
  gen('ldl-opname', 'LDL-opname', 6, 'cb6-ldl-familiale-hypercholesterolemie', ldlOpname, 'dynamine'),
  gen('opname-type', 'Hoe komt de stof binnen?', 3, 'cb3-indeling-membraantransport', transportType, 'adenosine'),
  gen('statine', 'Simvastatine en CYP3A4', 6, 'cb6-cytochroom-p450-geneesmiddelen', (r) => statine(r), 'statine'),
  gen('mdr-cyp', 'Orale beschikbaarheid', 6, 'cb6-cytochroom-p450-geneesmiddelen', (r) => mdrCyp(r), 'mdr1'),
  gen('frap', 'FRAP', 2, 'cb2-mobiliteit-eiwitten-is-beperkt', (r) => frap(r), 'frap'),
  gen('flippase', 'Lipidebeweging en flippasen', 2, 'cb2-asymmetrische-verdeling-lipiden', (r) => flippase(r)),
  gen('volume-stof', 'Stof die volumeherstel remt', 3, 'cb3-volumeregulatie-door-cel-rvd', (r) => duvanal(r), 'duvanal'),
  gen('zenuw-spier', 'Zenuw-spierpreparaat', 4, 'cb4-neuromusculaire-junctie', (r) => spierProef(r), 'ach-contractie'),
  gen('diffusie-long', 'Diffusie in de long', 3, 'cb3-macroscopische-diffusie-eerste-wet', (r) => fibrose(r)),
  gen('pulse-chase', 'Pulse-chase in de secretieweg', 6, 'cb6-secretorische-route', (r) => pulseChase(r)),
  gen('cytoskelet-stof', 'Geneesmiddelen op het cytoskelet', 7, 'cb7-eiwitten-geneesmiddelen-die-microtubuli', (r) => cytoskeletStof(r)),
  gen('adrenerg-proef', 'α- en β-agonisten op weefsel', 5, 'cb5-adrenerge-receptoren', (r) => adrenergProef(r), 'adrenerg'),
  gen('er-golgi', 'ER-Golgi-verkeer onder de microscoop', 6, 'cb6-copii-copi-gtpase-schakelaars', (r) => erGolgi(r), 'copii'),
  gen('ouabaine', 'Na⁺/K⁺-pomp blokkeren', 3, 'cb3-secundair-actief-transport', (r) => ouabaine(r), 'digitalis'),
]
