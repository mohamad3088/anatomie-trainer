// Generatoren voor de metalen van H3 buiten de fasediagrammen: behandeling (sterkte/vervormbaarheid), bolstapelingen,
// karaat, amalgaamfasen en -reacties, NiTi en de regels van Hume-Rothery. Waarheid in data/struct/metalen.ts.
import type { Moeilijkheid } from '../../types'
import { BRON_AMALGAAM, BRON_KARAAT, BRON_NITI, BRON_STAPELING, EFFECTEN, STAPELINGEN, type Effect } from '../../data/struct/metalen'
import { begripOpgave, fmt, getalOpties, kans, kies, metBronId, neem, opgave, opties, redeneringen, type Begrip, type OptieIn, type Rng, type StructGenerator } from './basis'

const S_STRUCT = 'ch3-3-1-structuur-zuivere'
const S_VERV = 'ch3-3-3-vervormbaarheid-zuivere'
const S_INBR = 'ch3-3-4-chemisch-inbrengen'
const S_LEG = 'ch3-3-5-legeringen-fasediagrammen'
const S_AM = 'ch3-3-6-chemie-dentaal'
const S_NITI = 'ch3-3-7-metalen-orthodontische'

// ---------------- 1. behandeling → sterkte en vervormbaarheid ----------------

const effectTekst = (s: 'stijgt' | 'daalt', v: 'stijgt' | 'daalt') =>
  `${s === 'stijgt' ? 'sterker' : 'minder sterk'} en ${v === 'stijgt' ? 'beter vervormbaar' : 'minder vervormbaar (brosser)'}`

function behandelingVraag(rng: Rng, m: Moeilijkheid) {
  const e = kies(EFFECTEN, rng)
  const sectie = e.id === 'legeren' || e.id === 'koolstof' ? S_INBR : e.id === 'eutectisch' ? S_LEG : S_VERV
  if (kans(0.5, rng)) {
    // wat doet ingreep X?
    const juist = effectTekst(e.sterkte, e.vervormbaarheid)
    const fouten: OptieIn[] = [
      { tekst: effectTekst(e.sterkte === 'stijgt' ? 'daalt' : 'stijgt', e.vervormbaarheid === 'stijgt' ? 'daalt' : 'stijgt'), waarom: 'Precies het omgekeerde effect.', mis: e.id === 'gloei' ? 'uitgloeien-sterker' : e.sterkte === 'stijgt' ? 'defecten-zwakker' : undefined },
      { tekst: effectTekst('stijgt', 'stijgt'), waarom: 'Sterkte en vervormbaarheid gaan bij een metaal tegen elkaar in: wat dislocaties blokkeert, maakt ook brosser.', mis: 'sterk-en-vervormbaar' },
      { tekst: effectTekst('daalt', 'daalt'), waarom: 'Sterkte en vervormbaarheid gaan tegen elkaar in; beide dalen tegelijk komt hier niet voor.' },
      { tekst: 'geen effect: de korrels en defecten bepalen de eigenschappen niet', waarom: 'Defecten en korrelgrenzen bepalen net hoe makkelijk dislocaties propageren.' },
    ].filter((f) => f.tekst !== juist)
    return opgave({
      variant: `behand:x:${e.id}`,
      hoofdstuk: 'CH3',
      sectie,
      vaardigheid: 'stellingen',
      moeilijkheid: m,
      klassieker: e.id === 'gloei' || e.id === 'snel',
      stam: `Wat is het effect van ${e.ingreep} op een metaal?`,
      opties: opties({ tekst: juist, waarom: e.waarom }, fouten, rng),
      stappen: ['Een metaal vervormt doordat dislocaties langs slipvlakken propageren.', `${e.kort}: ${e.waarom}.`, `Dus: ${juist}.`],
      redeneringen: redeneringen(
        `${e.kort}: ${e.waarom}; dat ${e.sterkte === 'stijgt' ? 'blokkeert' : 'bevrijdt'} de dislocaties: ${juist}.`,
        [`${juist}, want ${e.sterkte === 'stijgt' ? 'een perfect kristal is het sterkst' : 'grotere atomen bewegen trager'}.`, 'Juist antwoord, foute reden: het gaat om hoeveel defecten en korrelgrenzen de dislocaties tegenhouden.'],
        [`${e.waarom}; meer obstakels voor dislocaties maken het metaal zwakker.`, 'Fout in de laatste stap: obstakels voor dislocaties maken het metaal sterker (en brosser).'],
        ['Sterkte en vervormbaarheid stijgen altijd samen: een sterk metaal is ook goed vervormbaar.', 'Verwisseld: ze gaan tegen elkaar in.'],
      ),
      bron: `Samenvatting ${e.bron}`,
    })
  }
  // welke ingreep geeft dit effect?
  const doel: Pick<Effect, 'sterkte' | 'vervormbaarheid'> = kies([{ sterkte: 'stijgt', vervormbaarheid: 'daalt' }, { sterkte: 'daalt', vervormbaarheid: 'stijgt' }] as const, rng)
  const goed = EFFECTEN.filter((x) => x.sterkte === doel.sterkte)
  const fout = EFFECTEN.filter((x) => x.sterkte !== doel.sterkte)
  const j = kies(goed, rng)
  const nf = Math.min(3, fout.length)
  const fs: OptieIn[] = neem(fout, nf, rng).map((x) => ({ tekst: x.kort, waarom: `${x.kort} maakt het metaal ${effectTekst(x.sterkte, x.vervormbaarheid)}: ${x.waarom}.`, mis: x.id === 'gloei' ? 'uitgloeien-sterker' : x.id === 'traag' ? 'korrel-snel-groot' : x.id === 'snel' ? 'korrel-snel-groot' : undefined }))
  if (doel.sterkte === 'stijgt') fs.push({ tekst: 'het metaal zo zuiver en defectvrij mogelijk maken', waarom: 'Een perfect kristal zonder defecten laat dislocaties vrij lopen: zwak en goed vervormbaar.', mis: 'defecten-zwakker' })
  const doelTekst = doel.sterkte === 'stijgt' ? 'Je wilt een kroon die bij het kauwen niet vervormt (sterker, mag brosser).' : 'Je moet een orthodontische draad trekken uit een koud bewerkt metaal zonder dat het breekt (vervormbaarder).'
  return opgave({
    variant: `behand:doel:${doel.sterkte}:${j.id}:${fs.map((f) => f.tekst).sort().join('|')}`,
    hoofdstuk: 'CH3',
    sectie: S_VERV,
    vaardigheid: 'stellingen',
    moeilijkheid: m,
    klassieker: true,
    stam: `${doelTekst} Welke ingreep helpt?`,
    opties: opties({ tekst: j.kort, waarom: `${j.kort}: ${j.waarom}.` }, fs, rng),
    stappen: [doel.sterkte === 'stijgt' ? 'Sterker = dislocaties blokkeren: kleine korrels, extra dislocaties, vreemde atomen.' : 'Vervormbaarder = defecten wegwerken en grote korrels: herstel, herkristallisatie, korrelgroei (uitgloeien).', `${j.kort}: ${j.waarom}.`],
    redeneringen: redeneringen(
      `${j.kort}: ${j.waarom}; dus ${effectTekst(j.sterkte, j.vervormbaarheid)}.`,
      [`${j.kort}, want dat maakt het metaal zuiverder.`, 'Juist antwoord, foute reden: het gaat om korrelgrenzen en dislocaties.'],
      [`${doel.sterkte === 'stijgt' ? 'Sterker' : 'Vervormbaarder'} = ${doel.sterkte === 'stijgt' ? 'minder' : 'meer'} defecten; dus ${fs[0].tekst}.`, 'Fout in de laatste stap: verkeerde ingreep gekoppeld.'],
      ['Snel afkoelen geeft grote korrels en dus een zachter metaal.', 'Verwisseld: snel afkoelen geeft veel kiemen en dus kleine korrels (sterker).'],
    ),
    bron: `Samenvatting ${j.bron}`,
  })
}

// ---------------- 2. bolstapelingen ----------------

function stapelingVraag(rng: Rng, m: Moeilijkheid) {
  const vorm = kies(['f', 'naam', 'dichtst', 'koolstof', 'atomen'] as const, rng)
  if (vorm === 'f' || vorm === 'naam') {
    const s = kies(STAPELINGEN, rng)
    const juist = vorm === 'f' ? `${Math.round(s.f * 100)} %` : `${s.naam} (${s.afk.toUpperCase()})`
    const fouten = STAPELINGEN.filter((x) => (vorm === 'f' ? x.f !== s.f : x.f !== s.f)).map((x) => ({
      tekst: vorm === 'f' ? `${Math.round(x.f * 100)} %` : `${x.naam} (${x.afk.toUpperCase()})`,
      waarom: `${x.afk.toUpperCase()} bezet ${Math.round(x.f * 100)} % van de ruimte.`,
    }))
    if (vorm === 'f') fouten.push({ tekst: '100 %', waarom: 'Bollen laten altijd holtes open.' }, { tekst: '90 %', waarom: 'Ook de dichtste stapeling haalt maar 74 %.' })
    if (vorm === 'naam' && s.dichtste) fouten.push({ tekst: 'BCC (ruimtelijk gecentreerd kubisch)', waarom: 'BCC is geen dichtste stapeling: 68 %.' })
    return opgave({
      variant: `stap:${vorm}:${s.afk}`,
      hoofdstuk: 'CH3',
      sectie: S_STRUCT,
      vaardigheid: 'structuur',
      moeilijkheid: m,
      stam: vorm === 'f' ? `Welk deel van de ruimte is bezet in een ${s.naam} rooster (${s.afk.toUpperCase()}, ${s.lagen})?` : `Welke stapeling bezet ${Math.round(s.f * 100)} % van de ruimte ${s.dichtste ? 'en heeft de lagen ' + s.lagen : ''}(voorbeeld: ${s.voorbeeld})?`,
      opties: opties({ tekst: juist, waarom: `${s.afk.toUpperCase()}: ${Math.round(s.f * 100)} %, ${s.lagen}.` }, fouten, rng),
      stappen: ['Primitief kubisch 52 % (alleen polonium); BCC 68 % (ijzer); HCP en CCP = FCC 74 % (dichtste stapelingen).', `${s.afk.toUpperCase()}: ${s.lagen}, ${Math.round(s.f * 100)} %.`],
      redeneringen: redeneringen(
        `${s.naam}: ${s.lagen}; bezette ruimte ${Math.round(s.f * 100)} %.`,
        [`${juist}, want hoe meer buren, hoe zwaarder het metaal.`, 'Juist antwoord, foute reden: de bezette ruimte volgt uit de geometrie van de stapeling.'],
        ['HCP en FCC zijn dichtste stapelingen; dus bezet FCC meer ruimte dan HCP.', 'Fout in de laatste stap: HCP en FCC bezetten allebei 74 %.'],
        ['BCC is de dichtste stapeling omdat er een bol in het centrum zit.', 'Verwisseld: BCC is geen dichtste stapeling (68 %).'],
      ),
      bron: BRON_STAPELING,
    })
  }
  const begrippen: Record<string, Begrip> = {
    dichtst: {
      id: 'dichtst', sectie: S_STRUCT,
      stammen: ['Welke stapelingen zijn dichtste bolstapelingen?', 'Welke twee roosters bezetten elk 74 % van de ruimte?'],
      juist: 'HCP (ABAB…) en CCP = FCC (ABCABC…)', jw: 'Beide bezetten 74 %.',
      fouten: [['BCC en FCC', 'BCC bezet maar 68 %.'], ['primitief kubisch en HCP', 'Primitief kubisch bezet maar 52 %.'], ['alleen FCC', 'HCP bezet ook 74 %.'], ['HCP en BCC', 'BCC bezet maar 68 %.']],
      stappen: ['Dichtste stapeling: hexagonale lagen, elke laag in de kuiltjes van de vorige.', 'Derde laag boven de eerste: ABAB = HCP; op de vrije posities: ABCABC = CCP = FCC.', 'Beide 74 %; BCC 68 %, primitief kubisch 52 %.'],
      red: ['HCP en CCP/FCC stapelen hexagonale lagen in de kuiltjes: 74 %.', ['HCP en FCC, want ze komen het meest voor.', 'Juist antwoord, foute reden: het gaat om de bezette ruimte (74 %).'], ['Dichtste stapelingen hebben hexagonale lagen; BCC heeft een bol in het centrum, dus ook BCC.', 'Fout in de laatste stap: BCC is geen dichtste stapeling (68 %).'], ['FCC en CCP zijn twee verschillende stapelingen.', 'Verwisseld: FCC en CCP zijn synoniemen.']],
      bron: BRON_STAPELING,
    },
    koolstof: {
      id: 'koolstof', sectie: S_INBR, klassieker: true,
      stammen: ['Waarom kan je ijzer versterken met koolstof (staal), maar goud niet?', 'Waarom past koolstof als interstitiële onzuiverheid in ijzer?'],
      juist: 'ijzer is BCC (68 %): er is ruimte in de holtes voor het kleine C-atoom; goud is FCC (74 %)', jw: 'De holtes van BCC laten ruimte voor kleine atomen.',
      fouten: [['koolstof vervangt ijzeratomen op roosterplaatsen (substitutioneel)', 'Koolstof is te klein: het zit in de holtes (interstitieel).'], ['goud reageert met koolstof tot een carbide', 'Het gaat om de ruimte in het rooster.'], ['in elk metaal past koolstof: goud wordt er ook sterker van', 'Dicht gestapelde metalen (FCC) hebben geen ruimte.', 'c-in-elk-metaal'], ['ijzer is FCC en heeft dus meer holtes', 'IJzer is BCC; FCC is dichter gestapeld.']],
      stappen: ['Interstitieel = klein atoom in een holte van het rooster.', 'BCC bezet 68 %: er is ruimte voor C (staal).', 'Goud is FCC (74 %, dichtste stapeling): geen plaats.'],
      red: ['BCC laat holtes open waarin C past; FCC is te dicht gestapeld.', ['Omdat ijzer harder is dan goud.', 'Juiste vaststelling, foute reden: het gaat om de ruimte in het rooster.'], ['BCC 68 %, FCC 74 %; dus past C beter in goud.', 'Fout in de laatste stap: meer bezette ruimte = minder holtes.'], ['Koolstof is een substitutionele onzuiverheid die het slipvlak oneffen maakt.', 'Verwisseld: C is interstitieel; substitutioneel zijn atomen van vergelijkbare grootte (legering).']],
      bron: 'Samenvatting H3, 3.4 "Staal: koolstof als interstitiële onzuiverheid"; 3.1 Dichtste bolstapelingen',
    },
    atomen: {
      id: 'atomen', sectie: S_STRUCT,
      stammen: ['Hoeveel atomen bevat één FCC-eenheidscel?', 'Hoeveel koperatomen tellen mee in één eenheidscel van koper (FCC)?'],
      juist: '4', jw: '8 hoeken × 1/8 + 6 vlakken × 1/2 = 1 + 3 = 4.',
      fouten: [['14', 'Alle bollen geteld zonder te delen: hoekatomen tellen voor 1/8, vlakatomen voor 1/2.'], ['2', 'Dat is BCC: 8 × 1/8 + 1 in het centrum.'], ['1', 'Alleen de hoekatomen geteld.'], ['8', 'Hoekatomen elk als 1 geteld.']],
      stappen: ['Een hoekatoom wordt gedeeld door 8 cellen: telt voor 1/8.', 'Een vlakatoom wordt gedeeld door 2 cellen: telt voor 1/2.', '8 · 1/8 + 6 · 1/2 = 4.'],
      red: ['8 hoeken · 1/8 + 6 vlakken · 1/2 = 4 atomen.', ['4, want FCC heeft vier lagen ABCA.', 'Juist getal, foute reden: het volgt uit het delen van hoek- en vlakatomen.'], ['Hoekatomen 1/8, vlakatomen 1/2: 8 · 1/8 + 6 · 1/2 = 7.', 'Fout in de laatste stap: 1 + 3 = 4.'], ['Hoekatomen tellen voor 1/2, vlakatomen voor 1/8.', 'Verwisseld: een hoek wordt door 8 cellen gedeeld, een vlak door 2.']],
      bron: 'Samenvatting H3, 3.1 "De dichtheid berekenen uit de eenheidscel"',
      vaardigheid: 'rekenen',
    },
  }
  return begripOpgave(begrippen[vorm], 'CH3', rng, m, 'stap')
}

// ---------------- 3. karaat ----------------

function karaatVraag(rng: Rng, m: Moeilijkheid) {
  if (kans(0.3, rng)) {
    return begripOpgave(
      {
        id: 'kroon', sectie: S_INBR, klassieker: true,
        stammen: ['Waarom maakt men gouden kronen niet uit 24 karaat goud?', 'Waarom is een tandkroon altijd een goudlegering?'],
        juist: 'puur goud is te zacht; vreemde atomen (Ag, Pt, Pd, Sn) maken het slipvlak oneffen en het goud harder', jw: 'Substitutionele atomen hinderen de dislocaties.',
        fouten: [['24 karaat oxideert in de mond', 'Puur goud oxideert (quasi) niet.'], ['hoe meer karaat, hoe harder: legeren maakt het goedkoper maar zwakker', 'Legeren maakt goud harder; hoger karaat is zachter.', 'karaat-hoger-beter-kroon'], ['legeringen smelten bij een hogere temperatuur dan elk zuiver metaal', 'Het gaat om de hardheid, niet het smeltpunt.', 'legering-tussenin'], ['zilveratomen vullen de holtes van het goud op (interstitieel)', 'Ag is ongeveer even groot: het vervangt goudatomen (substitutioneel).']],
        stappen: ['Puur goud (24 karaat) is te zacht: dislocaties propageren makkelijk.', 'Legeren met Ag, Pt, Pd, Sn: atomen met een andere grootte maken het slipvlak oneffen.', 'De legering is harder: geschikt voor een kroon.'],
        red: ['Vreemde atomen van een andere grootte maken het slipvlak oneffen: de legering is harder dan puur goud.', ['Omdat legeringen goedkoper zijn.', 'Juiste vaststelling, foute reden: het gaat om de hardheid.'], ['Vreemde atomen maken het slipvlak oneffen; dus dislocaties lopen makkelijker en het goud wordt zachter.', 'Fout in de laatste stap: een oneffen slipvlak hindert de dislocaties.'], ['Zilver is een interstitiële onzuiverheid zoals koolstof in staal.', 'Verwisseld: Ag vervangt goudatomen (substitutioneel).']],
        bron: BRON_KARAAT,
      },
      'CH3', rng, m, 'karaat',
    )
  }
  const k = kies([9, 10, 12, 14, 18, 22], rng)
  const g = kies([2, 3, 4, 5, 6, 8, 10, 12, 20], rng)
  const au = (k / 24) * g
  const o = getalOpties(
    au,
    [
      { waarde: (k / 100) * g, waarom: 'Karaat is geen percentage: 24 karaat = 100 %.' },
      { waarde: ((24 - k) / 24) * g, waarom: 'Dat is de massa van de andere metalen.' },
      { waarde: (k / 18) * g, waarom: 'Gedeeld door 18 in plaats van 24.' },
      { waarde: g, waarom: 'Alleen 24 karaat is puur goud.' },
    ],
    (x) => `${fmt(x, 2)} g`,
    Math.max(0.12 * au, 0.2),
    [au * 1.5, au / 2].map((w) => ({ waarde: w, waarom: 'Rekenfout.' })),
  )
  return opgave({
    variant: `karaat:${k}:${g}`,
    hoofdstuk: 'CH3',
    sectie: S_INBR,
    vaardigheid: 'rekenen',
    moeilijkheid: m,
    stam: `Hoeveel gram goud zit er in een sieraad van ${g} g uit ${k} karaat goud?`,
    opties: o,
    stappen: ['24 karaat = puur goud; massa-% Au = karaat/24 · 100 (18 karaat = 75 %, 14 karaat = 58 %).', `${k}/24 = ${fmt(k / 24, 3)}.`, `${fmt(k / 24, 3)} · ${g} g = ${fmt(au, 2)} g.`],
    redeneringen: redeneringen(
      `Massafractie goud = ${k}/24; maal ${g} g = ${fmt(au, 2)} g.`,
      [`${fmt(au, 2)} g, want hoe hoger het karaat, hoe harder het goud.`, 'Juist getal, foute reden: een hoger karaat is net zachter; karaat/24 is de massafractie goud.'],
      [`Massafractie goud = ${k}/24; de rest is goud.`, 'Fout in de laatste stap: (24 − karaat)/24 is de fractie van de andere metalen.'],
      [`Karaat is een massapercentage: ${k} % van ${g} g.`, 'Verwisseld: karaat loopt tot 24, niet tot 100.'],
    ),
    bron: BRON_KARAAT,
  })
}

// ---------------- 4. amalgaam ----------------

const AMALGAAM: Begrip[] = [
  {
    id: 'fasen', sectie: S_AM, klassieker: true,
    stammen: ['Welke fase is de zwakste in een uitgehard (traditioneel) amalgaam?', 'Welke fase in amalgaam wil men zo veel mogelijk vermijden omdat ze het zwakst is?'],
    juist: 'γ₂ (Sn₇₋₆Hg)', jw: 'γ₂ is de zwakste fase (± 10 %).',
    fouten: [['γ (Ag₃Sn)', 'γ is het onveranderde poeder: de sterkste fase.', 'gamma-verwisseld'], ['γ₁ (Ag₄Hg₅)', 'γ₁ heeft een middelmatige sterkte.', 'gamma-verwisseld'], ['β₁ (Ag₅Hg₄)', 'β₁ vormt zich pas na jaren (veroudering); de zwakste fase in het uitgeharde amalgaam is γ₂.'], ['vloeibaar kwik', 'Er wordt met ondermaat Hg gewerkt: alle kwik is gebonden.', 'minimum-zilver']],
    stappen: ['Poeder Ag₃Sn (γ) + Hg → γ₁ (Ag₄Hg₅) + γ₂ (Sn₇₋₆Hg).', 'Uitgehard: γ 30 % (sterkst), γ₁ 60 % (middel), γ₂ 10 % (zwakst).', 'Ezelsbrug: γ = Ag–Sn, γ₁ = eerste metaal + Hg, γ₂ = tweede metaal + Hg.'],
    red: ['γ = poeder (sterkst), γ₁ = Ag–Hg (middel), γ₂ = Sn–Hg (zwakst).', ['γ₂, want het is de fase met het meeste kwik.', 'Juist antwoord, foute reden: γ₁ bevat meer kwik; γ₂ is de tin-kwikfase.'], ['γ₁ is Ag–Hg en γ₂ Sn–Hg; de zilverfase is de zwakste, dus γ₁.', 'Fout in de laatste stap: γ₂ (Sn–Hg) is de zwakste.'], ['γ₁ is Sn–Hg en γ₂ is Ag–Hg.', 'Verwisseld: γ₁ = eerste metaal van Ag₃Sn (Ag) met Hg, γ₂ = tweede (Sn) met Hg.']],
    bron: BRON_AMALGAAM,
  },
  {
    id: 'overmaat', sectie: S_AM, klassieker: true,
    stammen: ['Waarom werkt men bij amalgaam met een overmaat Ag₃Sn-poeder en een ondermaat kwik?', 'Waarom blijft er in een goed amalgaam onveranderd Ag₃Sn over?'],
    juist: 'om geen vloeibaar kwik over te houden en omdat de γ-fase (Ag₃Sn) de sterkste is', jw: 'Restant γ maakt de vulling sterk; geen vrij Hg.',
    fouten: [['omdat Ag₃Sn sneller uithardt dan kwik', 'Het gaat om vrij kwik vermijden en sterkte.'], ['om zo veel mogelijk γ₂ te vormen, de sterkste fase', 'γ₂ is de zwakste fase.', 'gamma-verwisseld'], ['omdat het kwik anders bij lichaamstemperatuur smelt', 'Kwik is al vloeibaar; uitgehard amalgaam smelt niet in de mond.', 'amalgaam-smelten'], ['omdat Ag₃Sn een molecule is dat met precies 5 Hg reageert', 'Ag₃Sn is een intermetallische verbinding (kristal), geen molecule.', 'intermetallisch-molecule']],
    stappen: ['Alle Hg moet gebonden worden (geen vloeibaar kwik).', 'Overmaat Ag₃Sn blijft onveranderd over als γ-fase.', 'γ is de sterkste fase: een flinke fractie maakt de vulling sterk.'],
    red: ['Ondermaat Hg = geen vrij kwik; overschot γ = sterkste fase in de vulling.', ['Omdat zilver goedkoper is dan kwik.', 'Juiste vaststelling, foute reden: het gaat om vrij kwik vermijden en de sterkte van γ.'], ['Ondermaat Hg bindt al het kwik; dus blijft er γ₂ over, de sterkste fase.', 'Fout in de laatste stap: wat overblijft is γ (Ag₃Sn), en γ₂ is de zwakste.'], ['Een overmaat kwik zorgt dat alle zilver reageert.', 'Verwisseld: men werkt met een ONDERmaat kwik.']],
    bron: BRON_AMALGAAM,
  },
  {
    id: 'veroudering', sectie: S_AM,
    stammen: ['Welke reactie verklaart dat een amalgaamvulling na jaren minder goed wordt?', 'Welke reactie in amalgaam verloopt zeer traag (over jaren)?'],
    juist: 'γ + γ₁ → β₁ (Ag₅Hg₄) + Sn', jw: 'Zeer traag: de sterke γ-fase wordt opgesoupeerd ten voordele van β₁ en tin.',
    fouten: [['γ (Ag₃Sn) + Hg → γ₁ + γ₂', 'Dat is de gewone uitharding: snel.'], ['Sn + Hg → γ₂', 'Snel; een "ongeluk" bij overschot Sn in het poeder.'], ['β + Hg → γ₁ + γ₂', 'Snel; bij overmaat Ag in het poeder.'], ['γ₂ → γ + Hg (kwik komt vrij)', 'Die reactie staat niet in de cursus.']],
    stappen: ['Uitharding (snel): γ + Hg → γ₁ + γ₂.', 'Veroudering (jaren): γ + γ₁ → β₁ + Sn.', 'De sterke γ verdwijnt: de vulling wordt zwakker en moet vervangen worden.'],
    red: ['De trage reactie γ + γ₁ → β₁ + Sn haalt zilver uit de sterke γ: veroudering.', ['γ + γ₁ → β₁ + Sn, want kwik verdampt met de jaren.', 'Juist antwoord, foute reden: het gaat om een trage vastestofreactie.'], ['Veroudering: de sterke γ-fase wordt verbruikt; dat gebeurt bij de reactie γ + Hg → γ₁ + γ₂.', 'Fout in de laatste stap: dat is de snelle uitharding.'], ['Bij veroudering ontstaat γ₂ uit γ₁.', 'Verwisseld: bij veroudering ontstaan β₁ en tin.']],
    bron: BRON_AMALGAAM,
  },
  {
    id: 'uitharding', sectie: S_AM,
    stammen: ['Hoe lang duurt het tot een amalgaamvulling haar maximale sterkte heeft?', 'Waarom zegt de tandarts: de eerste 24 uur niet op harde dingen kauwen?'],
    juist: '± 24 uur: pas dan is al het kwik gebonden en is het netwerk volledig', jw: 'Na ± 3 uur ± 30 MPa; maximale sterkte na ± 24 uur.',
    fouten: [['± 30 seconden (de mengtijd)', 'Mengen duurt 30 s; dan is het nog een zachte pasta.'], ['± 3 minuten (de verwerkingstijd)', 'Binnen 3 min moet je vullen; het is dan nog niet hard.'], ['enkele jaren', 'Na jaren treedt juist veroudering op (sterkte daalt).']],
    stappen: ['Mengen ± 30 s, vullen binnen 3 min.', 'Vaste en vloeibare fase wisselen atomen uit; na ± 3 uur ± 30 MPa.', 'Volledige uitharding ± 24 uur.'],
    red: ['Het vloeibaar kwik wordt geleidelijk verbruikt; het verbonden netwerk is pas na ± 24 uur volledig.', ['24 uur, want zo lang duurt het om het kwik te laten verdampen.', 'Juist getal, foute reden: het kwik wordt gebonden, niet verdampt.'], ['Na 3 minuten is de caviteit gevuld; dan is de vulling hard.', 'Fout: dan is het nog een pasta.'], ['De sterkte is maximaal bij het mengen en daalt daarna.', 'Verwisseld: de sterkte stijgt van nul naar maximaal na 24 uur.']],
    bron: BRON_AMALGAAM,
  },
  {
    id: 'ag3sn', sectie: S_AM,
    stammen: ['Ag₃Sn bevat 25 atoom-% Sn. Hoeveel massa-% Sn is dat (zie het Ag–Sn-diagram)?', 'Bij welke samenstelling ligt de γ-fase (Ag₃Sn) in het Ag–Sn-diagram (massa-%)?'],
    juist: '± 27 massa-% Sn', jw: 'Sn is zwaarder dan Ag: 25 atoom-% wordt 27 massa-%.',
    fouten: [['25 massa-% Sn', 'Dat is het atoom-%; de as staat in massa-%.', 'assen-atoom-massa'], ['75 massa-% Sn', 'Dat is het aandeel zilver (atomair).'], ['50 massa-% Sn', 'Ag₃Sn is 3 op 1, niet 1 op 1.']],
    stappen: ['Ag₃Sn: 3 Ag per Sn = 25 atoom-% Sn.', 'Omgerekend met de atoommassa’s: ± 27 massa-% Sn.', 'In het Ag–Sn-diagram een dunne strook γ bij 27 %.'],
    red: ['25 atoom-% Sn wordt in massa-% iets meer omdat Sn zwaarder is: ± 27 %.', ['27 %, want 3 + 24 = 27.', 'Juist getal, foute reden: het komt uit de omrekening atoom-% → massa-%.'], ['25 atoom-% Sn; Sn is zwaarder, dus minder massa-%: ± 23 %.', 'Fout in de laatste stap: een zwaarder atoom krijgt een groter massa-%.'], ['Atoom-% en massa-% zijn hetzelfde.', 'Verwisseld: alleen bij gelijke atoommassa’s.']],
    bron: BRON_AMALGAAM,
  },
]

// ---------------- 5. NiTi ----------------

const NITI: Begrip[] = [
  {
    id: 'geheugen', sectie: S_NITI, klassieker: true,
    stammen: ['Wat gebeurt er als je vervormd martensiet (NiTi) opwarmt?', 'Waarop berust het vormgeheugen van een NiTi-draad?'],
    juist: 'het gaat over naar austeniet, met herstel van de oorspronkelijke vorm', jw: 'Opwarmen van vervormd martensiet → austeniet met vormherstel.',
    fouten: [['het blijft vervormd: vervorming van een metaal is blijvend', 'NiTi verandert van kristalstructuur: geen blijvende vervorming.', 'staal-geheugen'], ['het smelt en stolt opnieuw in de oorspronkelijke vorm', 'Er smelt niets: het is een overgang tussen twee vaste kristalstructuren.'], ['het gaat over naar martensiet', 'Bij opwarmen ontstaat austeniet (hoge-temperatuurfase).']],
    stappen: ['NiTi: austeniet (hogere T) en martensiet (beneden ± −15 °C).', 'Koud vervormen geeft vervormd martensiet; bij lage T geen spontaan herstel.', 'Opwarmen → austeniet met vormherstel: het vormgeheugen.'],
    red: ['Vervormd martensiet is bij hogere T niet stabiel en gaat over naar austeniet, de oorspronkelijke vorm.', ['Vormherstel, want warm metaal is zachter.', 'Juist antwoord, foute reden: het is een overgang van kristalstructuur.'], ['Opwarmen geeft austeniet; austeniet onthoudt de vervormde vorm.', 'Fout in de laatste stap: austeniet herstelt de oorspronkelijke vorm.'], ['Austeniet is de lage-temperatuurfase, martensiet de hoge.', 'Verwisseld: martensiet bij lage T, austeniet bij hogere T.']],
    bron: BRON_NITI,
  },
  {
    id: 'staal', sectie: S_NITI, klassieker: true,
    stammen: ['Waarom gebruikt men eerst een NiTi-draad en later een roestvrijstalen draad in een beugel?', 'Welke rol hebben NiTi- en stalen draden in een beugel?'],
    juist: 'NiTi is superelastisch en verplaatst de tanden; staal is minder elastisch en houdt ze op hun plaats', jw: 'NiTi zet onder spanning en verplaatst; staal fixeert.',
    fouten: [['staal heeft ook een vormgeheugen, maar een zwakker', 'Bij staal verandert de kristalstructuur niet: geen geheugen.', 'staal-geheugen'], ['NiTi is sterker en houdt de tanden op hun plaats; staal verplaatst ze', 'Omgekeerd.'], ['NiTi wordt gebruikt omdat het geen nikkel afgeeft', 'Het gaat om superelasticiteit en vormgeheugen.']],
    stappen: ['NiTi in de mond: vervormd austeniet → vervormd martensiet dat spontaan terugkeert (superelastisch).', 'De elastische kracht verplaatst de tanden.', 'Later: staal (geen fase-overgang, minder elastisch) fixeert.'],
    red: ['NiTi keert spontaan terug naar zijn vorm (superelastisch) en trekt zo de tanden; staal heeft geen geheugen en fixeert.', ['NiTi eerst, want het is goedkoper.', 'Juiste volgorde, foute reden: het gaat om superelasticiteit.'], ['NiTi is superelastisch; dus gebruikt men NiTi om de tanden op hun plaats te houden.', 'Fout in de laatste stap: de elastische kracht verplaatst de tanden.'], ['Staal is superelastisch, NiTi stijf.', 'Verwisseld.']],
    bron: BRON_NITI,
  },
  {
    id: 'soep', sectie: S_NITI,
    stammen: ['Iemand met een NiTi-beugel eet warme soep en voelt de draad sterker trekken. Waarom?', 'Wat doet een hogere temperatuur in de mond met een NiTi-draad?'],
    juist: 'de hogere temperatuur versnelt de overgang naar austeniet en dus het vormherstel', jw: 'Austeniet is stabiel bij hogere T; het herstel gaat sneller.',
    fouten: [['het metaal zet uit door de warmte', 'Gewone uitzetting is verwaarloosbaar; het gaat om de faseovergang.'], ['de draad wordt martensiet en dus stijver', 'Bij hogere T ontstaat austeniet.'], ['de soep lost een deel van het nikkel op', 'Het gaat om de kristalstructuur.']],
    stappen: ['Bij lichaamstemperatuur is austeniet stabiel.', 'Vervormd martensiet keert spontaan terug naar austeniet.', 'Warmer = sneller herstel = sterkere trekkracht.'],
    red: ['Warmte bevordert de overgang naar austeniet (oorspronkelijke vorm): de draad trekt harder.', ['De draad trekt harder, want warm metaal is sterker.', 'Juist besluit, foute reden: het gaat om de faseovergang.'], ['Warmte bevordert de overgang van martensiet; dus vormt zich meer martensiet.', 'Fout in de laatste stap: er vormt zich austeniet.'], ['Warmte maakt het metaal vervormbaarder, dus de draad trekt minder.', 'Verwisseld: bij NiTi geeft warmte vormherstel.']],
    bron: BRON_NITI,
  },
]

// ---------------- 6. Hume-Rothery ----------------

const HUME: Begrip[] = [
  {
    id: 'regels', sectie: S_LEG,
    stammen: ['Welke voorwaarde is GEEN regel van Hume-Rothery voor een vaste oplossing?', 'Welke uitspraak hoort NIET bij de regels van Hume-Rothery?'],
    juist: 'de atoomstralen verschillen minstens 45 %', jw: 'Fout: de stralen mogen minder dan 15 % verschillen; 45 % kleiner is de regel voor interstitiële atomen.',
    fouten: [['de atoomstralen verschillen minder dan 15 %', 'Wel een regel.'], ['de χ-waarden verschillen minder dan 0,4', 'Wel een regel.'], ['de kristalstructuren van de zuivere metalen zijn gelijk', 'Wel een regel.'], ['een vergelijkbaar aantal valentie-elektronen', 'Wel een regel (niet strikt bij transitiemetalen).']],
    stappen: ['Hume-Rothery: (1) stralen < 15 % verschil, (2) Δχ < 0,4, (3) zelfde kristalstructuur, (4) vergelijkbaar aantal valentie-elektronen.', '45 % kleiner hoort bij interstitiële onzuiverheden (C in Fe).'],
    red: ['Vaste oplossing: de atomen moeten uitwisselbaar zijn (straal, χ, structuur, valentie); 45 % verschil past daar niet bij.', ['45 %, want grote verschillen maken het metaal sterker.', 'Juiste keuze, foute reden: het gaat om uitwisselbaarheid in het rooster.'], ['Stralen < 15 %, Δχ < 0,4, zelfde structuur; dus is "zelfde structuur" geen regel.', 'Fout in de laatste stap: zelfde structuur is wel een regel.'], ['Een groot verschil in χ bevordert de vaste oplossing.', 'Verwisseld: een groot verschil geeft intermetallische verbindingen.']],
    bron: 'Samenvatting H3, 3.5 "Vaste oplossingen en de Hume-Rothery-regels"',
  },
  {
    id: 'cuni', sectie: S_LEG, klassieker: true,
    stammen: ['Waarom vormen Cu en Ni een volledige vaste oplossing (r: 0,128 en 0,125 nm; χ: 1,91 en 1,9; beide FCC)?', 'Cu–Ni is volledig mengbaar, Pb–Sn niet. Welke Hume-Rothery-regel schendt Pb–Sn?'],
    juist: 'Cu–Ni voldoet aan alle regels; Pb–Sn schendt de regel van de gelijke kristalstructuur (Sn tetragonaal, Pb kubisch)', jw: 'Cu–Ni: 2,4 % stralenverschil, Δχ 0,01, beide FCC.',
    fouten: [['Pb–Sn schendt de regel van de atoomstralen', 'Volgens de samenvatting voldoet Pb–Sn aan de regels behalve de kristalstructuur.'], ['Cu–Ni mengt volledig omdat Cu en Ni een intermetallische verbinding vormen', 'Een vaste oplossing is geen intermetallische verbinding.', 'intermetallisch-molecule'], ['Pb en Sn hebben een te groot verschil in χ en vormen daarom een eutecticum', 'Het probleem is de kristalstructuur.']],
    stappen: ['Cu–Ni: stralen 2,4 % verschil, Δχ ≈ 0, beide FCC: volledige vaste oplossing.', 'Pb–Sn: Sn tetragonaal, Pb kubisch: beperkte oplosbaarheid, fasescheiding (eutecticum).'],
    red: ['Gelijke structuur, straal en χ: Cu en Ni zijn uitwisselbaar; Pb en Sn verschillen in kristalstructuur.', ['Cu–Ni mengt, want beide zijn transitiemetalen.', 'Juist besluit, foute reden: het gaat om de vier regels (straal, χ, structuur, valentie).'], ['Cu–Ni voldoet aan alle regels; dus vormt het ook een eutecticum.', 'Fout in de laatste stap: volledige mengbaarheid = geen eutecticum.'], ['Regel 4 (valentie-elektronen) is bij transitiemetalen de belangrijkste.', 'Verwisseld: regel 4 is net niet strikt bij transitiemetalen.']],
    bron: 'Samenvatting H3, 3.5 "Vaste oplossingen en de Hume-Rothery-regels" en "Fasescheiding: het eutectisch fasediagram"',
  },
]


export const METAAL_GENERATOREN: StructGenerator[] = metBronId([
  { id: 'ch:gen:metaalbehandeling', titel: 'Metaalbehandeling: sterkte en vervormbaarheid', hoofdstuk: 'CH3', vaardigheid: 'stellingen', sectie: S_VERV, klassieker: true, maak: behandelingVraag },
  { id: 'ch:gen:stapeling', titel: 'Bolstapelingen en eenheidscel', hoofdstuk: 'CH3', vaardigheid: 'structuur', sectie: S_STRUCT, maak: stapelingVraag },
  { id: 'ch:gen:karaat', titel: 'Karaat en goudlegeringen', hoofdstuk: 'CH3', vaardigheid: 'rekenen', sectie: S_INBR, maak: karaatVraag },
  { id: 'ch:gen:amalgaam', titel: 'Amalgaam: fasen en reacties', hoofdstuk: 'CH3', vaardigheid: 'stellingen', sectie: S_AM, klassieker: true, maak: (rng, m) => begripOpgave(kies(AMALGAAM, rng), 'CH3', rng, m, 'amalg') },
  { id: 'ch:gen:niti', titel: 'NiTi: vormgeheugen en superelasticiteit', hoofdstuk: 'CH3', vaardigheid: 'stellingen', sectie: S_NITI, klassieker: true, maak: (rng, m) => begripOpgave(kies(NITI, rng), 'CH3', rng, m, 'niti') },
  { id: 'ch:gen:hume-rothery', titel: 'Hume-Rothery: vaste oplossing of niet?', hoofdstuk: 'CH3', vaardigheid: 'stellingen', sectie: S_LEG, maak: (rng, m) => begripOpgave(kies(HUME, rng), 'CH3', rng, m, 'hume') },
])
