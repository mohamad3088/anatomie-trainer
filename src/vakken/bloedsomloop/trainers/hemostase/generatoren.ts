// Generatoren van de trainer 'hemostase'. Elke generator: (rng, moeilijkheid) => Opgave, kaart-id bl:gen:<naam>.
// Contract en regels: ../LEESMIJ.md. De waarheid staat in ./data/ (cascade, middelen, stoornissen, bloed):
// geen antwoord wordt hier met de hand ingetypt dat niet uit die tabellen volgt, behalve de korte feitvragen
// (telkens met hun sectie) bij plasma/serum, hematopoëse, fibrinolyse en natuurlijke antistolling.
import { geheel, getal, kies, mc, mcVast, metHerkansing, nl, rondAf, schud, type Rng } from '../basis'
import { kaartId, type Antwoord, type Beeld, type Generator, type Moeilijkheid, type Opgave, type Stap, type Vaardigheid } from '../types'
import {
  ABO_GROEPEN, antigenen, antistoffen, BG_SECTIE, BLOED, BLOEDGROEPEN, bloedvolume, erysAboVan, erysOk, GROEIFACTOREN, HEMATOPOESE_PLAATS,
  kort, lijstTekst, naam as bgNaam, plasmaAboVan, rhTekst, type ABO, type Bloedgroep,
} from './data/bloed'
import { KNOOP, KNOPEN } from './data/cascade'
import { MIDDEL, MIDDELEN, SITUATIES, VKA_OMKEREN, type Middel } from './data/middelen'
import { FACTOR_TEKORTEN, STOORNIS, STOORNISSEN, testVoorKnoop, testVoorStoornis, type Test } from './data/stoornissen'

type Deel = Antwoord & { vraag: string; uitleg: string; sectie?: string; vaardigheid?: Vaardigheid; beeld?: Beeld; stappen?: Stap[] }

function gen(naam: string, concept: string, titel: string, sectie: string, vaardigheid: Vaardigheid, maak: (rng: Rng, m: Moeilijkheid) => Deel): Generator {
  return {
    naam, trainer: 'hemostase', concept, titel, sectie,
    maak: (rng, m) => {
      const d = metHerkansing(() => maak(rng, m))
      const { sectie: s, vaardigheid: v, ...rest } = d
      return { ...rest, id: kaartId(naam), trainer: 'hemostase', concept, sectie: s ?? sectie, vaardigheid: v ?? vaardigheid, moeilijkheid: m } as Opgave
    },
  }
}

/** Naam midden in een zin: kleine beginletter, behalve afkortingen (rt-PA, GPIIb/IIIa, UFH). */
const kleinVooraan = (naam: string) => (/^[A-Z][a-zë]/.test(naam) ? naam[0].toLowerCase() + naam.slice(1) : naam)
/** Middelnaam midden in een zin; een klasse (…-antagonist, …-remmer) krijgt het lidwoord "een". */
export const inZin = (naam: string) => `${/(antagonist|remmer)\b/i.test(naam.split(' (')[0]) ? 'een ' : ''}${kleinVooraan(naam)}`

/** Beeld van de cascade; `licht` = knopen die al oplichten (hint). */
const cascade = (licht: string[] = []): Beeld => ({ soort: 'cascade', licht })

/** Alle knopen als doelen; de foute dragen hun rol als benoemde fout (met een eigen tekst waar opgegeven). */
function doelen(juist: string, eigen: Record<string, string> = {}) {
  return KNOPEN.map((k) => (k.id === juist ? { id: k.id, label: k.label } : { id: k.id, label: k.label, fout: eigen[k.id] ?? `Hier zit ${k.rol}.` }))
}

// ------------------------------------------------------------------------------------------- cascade

const MIDDELEN_M1 = ['aspirine', 'clopidogrel', 'ufh', 'xa-remmer', 'dabigatran', 'rtpa']

const cascadeMiddel = gen('hemo-cascade-middel', 'hemo-cascade', 'Cascade: waar grijpt het middel in?', 'bl16-antitrombotica', 'redeneren', (rng, m) => {
  const md = MIDDEL[kies(m === 1 ? MIDDELEN_M1 : MIDDELEN.map((x) => x.id), rng)]
  const eigen: Record<string, string> = {}
  for (const k of md.treft) if (k !== md.knoop) eigen[k] = `Daar zie je het gevolg, maar ${md.naam} grijpt aan op ${KNOOP[md.knoop].label}: het ${md.mechanisme}.`
  return {
    vorm: 'aanklik', doelen: doelen(md.knoop, eigen), juist: md.knoop, beeld: cascade(),
    vraag: `Waar grijpt ${inZin(md.naam)} in? Klik de plaats aan in de cascade.${m === 1 ? `\n\nHint: het is een ${md.groep === 'antiaggregans' ? 'plaatjesremmer' : md.groep === 'anticoagulans' ? 'anticoagulans' : 'fibrinolyticum'}.` : ''}`,
    uitleg: `${md.naam}: ${md.mechanisme}.${md.treft.length > 1 ? `\n\nIn de leermodus lichten ook de stappen op die daardoor geremd worden.` : ''}`,
    sectie: md.sectie,
  }
})

const TEKORT_M: Record<string, Moeilijkheid> = { 'hemofilie-a': 1, 'hemofilie-b': 1, trombocytopenie: 1, 'von-willebrand': 1, 'hemofilie-c': 2, antitrombine: 2, 'proteine-c': 2, 'proteine-s': 3, 'factor-v-leiden': 3 }

const IN_ZIN: Record<string, string> = {
  'hemofilie-a': 'hemofilie A', 'hemofilie-b': 'hemofilie B', 'hemofilie-c': 'hemofilie C', 'von-willebrand': 'de ziekte van von Willebrand',
  'factor-v-leiden': 'factor V Leiden', 'proteine-c': 'een proteïne C-tekort', 'proteine-s': 'een proteïne S-tekort', antitrombine: 'een antitrombinetekort', trombocytopenie: 'een trombocytopenie',
}

const cascadeTekort = gen('hemo-cascade-tekort', 'hemo-cascade', 'Cascade: waar zit het tekort?', 'bl16-de-natuurlijke-antistolling', 'redeneren', (rng, m) => {
  const st = STOORNIS[kies(Object.keys(TEKORT_M).filter((id) => TEKORT_M[id] <= m), rng)]
  const knoop = st.knoop as string
  return {
    vorm: 'aanklik', doelen: doelen(knoop), juist: knoop, beeld: cascade(),
    vraag: `Een patiënt heeft ${IN_ZIN[st.id]}. ${st.id === 'factor-v-leiden' ? 'Welke speler is gemuteerd?' : st.id === 'trombocytopenie' ? 'Wat is er te weinig?' : 'Welke factor ontbreekt?'} Klik hem aan in de cascade.`,
    uitleg: `${st.naam}: ${st.wat}. ${st.reden}`,
    sectie: st.sectie,
  }
})

type Speler = { vraag: string; knoop: string; m: Moeilijkheid; uitleg: string; sectie: string }
const SPELERS: Speler[] = [
  { vraag: 'Welke factor is het sleutelenzym en de krachtigste activator van de bloedplaatjes?', knoop: 'ii', m: 1, sectie: 'bl16-de-link-met-de-primaire-hemostase', uitleg: 'Trombine (IIa) zet fibrinogeen om in fibrine en is de krachtigste plaatjesactivator: de link tussen primaire en secundaire hemostase.' },
  { vraag: 'Welke factor verknoopt (crosslinking) de fibrinedraden?', knoop: 'xiii', m: 1, sectie: 'bl16-factor-xiii-crosslinking', uitleg: 'Factor XIII verknoopt de fibrinedraden: het netwerk wordt steviger.' },
  { vraag: 'Waar binden fibrinogeenmoleculen om bruggen tussen de plaatjes te slaan?', knoop: 'gp2b3a', m: 1, sectie: 'bl16-4-aggregatie-gpiib-iiia-en-fibrinogeen', uitleg: 'GPIIb/IIIa is de fibrinogeenreceptor: de finale gemeenschappelijke weg van de aggregatie.' },
  { vraag: 'Wat kleeft het plaatje (via GPIb-V-IX) aan het beschadigde subendotheel?', knoop: 'vwf', m: 1, sectie: 'bl16-2-adhesie-von-willebrandfactor', uitleg: 'De von Willebrandfactor bindt aan de beschadigde vaatwand en via GPIb-V-IX aan het plaatje (adhesie).' },
  { vraag: 'Welk enzym knipt fibrine in stukken?', knoop: 'plasmine', m: 1, sectie: 'bl16-fibrinolyse', uitleg: 'Plasmine (uit plasminogeen) knipt fibrine en lost de klonter op.' },
  { vraag: 'Welke factor zet protrombine om in trombine?', knoop: 'x', m: 1, sectie: 'bl16-de-gemeenschappelijke-pathway-common-pathway', uitleg: 'Factor Xa zet protrombine (II) om in trombine (IIa): de gemeenschappelijke pathway.' },
  { vraag: 'Wat voeg je toe bij de PT (protrombinetijd) om de stolling te starten?', knoop: 'tf', m: 2, sectie: 'bl16-de-stolling-meten', uitleg: 'De PT voegt tissue factor toe: ze meet de extrinsieke + gemeenschappelijke pathway.' },
  { vraag: 'Welke factor activeert het reagens van de aPTT?', knoop: 'xii', m: 2, sectie: 'bl16-de-stolling-meten', uitleg: 'De aPTT activeert factor XII (contactactivatie): ze meet de intrinsieke + gemeenschappelijke pathway.' },
  { vraag: 'Een katheter of kunstklep komt in contact met het bloed. Welke factor wordt daardoor geactiveerd?', knoop: 'xii', m: 2, sectie: 'bl16-de-intrinsieke-pathway', uitleg: 'Contact met vreemde materialen activeert factor XII: de start van de intrinsieke pathway (een link tussen stolling en inflammatie).' },
  { vraag: 'Welke natuurlijke rem wordt pas echt actief na binding op glycosaminoglycanen, en wordt door heparine versterkt?', knoop: 'at', m: 2, sectie: 'bl16-de-natuurlijke-antistolling', uitleg: 'Antitrombine neutraliseert vooral Xa en trombine; heparine bootst de glycosaminoglycanen van het endotheel na.' },
  { vraag: 'Welke stof wordt gebruikt om een veneuze trombo-embolie uit te sluiten?', knoop: 'ddimeer', m: 2, sectie: 'bl16-de-stolling-meten', uitleg: 'D-dimeren (fragmenten van gecrosslinkt fibrine) hebben een hoge negatief predictieve waarde.' },
  { vraag: 'Welke natuurlijke rem vormt een quaternair complex met TF, VIIa en Xa?', knoop: 'tfpi', m: 3, sectie: 'bl16-de-natuurlijke-antistolling', uitleg: 'TFPI neutraliseert het complex TF/VIIa/Xa, pas nadat er al wat Xa gevormd is.' },
  { vraag: 'Trombine bindt op trombomoduline en schakelt om naar antistollend. Welk systeem activeert het dan?', knoop: 'pc', m: 3, sectie: 'bl16-de-natuurlijke-antistolling', uitleg: 'Trombine op trombomoduline activeert proteïne C; aPC inactiveert met proteïne S de factoren Va en VIIIa.' },
  { vraag: 'Welke stap γ-carboxyleert de GLA-domeinen, zodat de factoren calcium kunnen binden?', knoop: 'vitk', m: 3, sectie: 'bl16-vitamine-k-antagonisten-vka-coumarines', uitleg: 'Vitamine K is de cofactor van de γ-carboxylatie van II, VII, IX en X (en proteïne C en S).' },
  { vraag: 'Welke cofactor van IXa ontbreekt bij de "koninklijke ziekte"?', knoop: 'viii', m: 3, sectie: 'bl16-amplificatie', uitleg: 'Hemofilie A (de koninklijke ziekte) is een tekort aan factor VIII, de cofactor van IXa.' },
]

const cascadeSpeler = gen('hemo-cascade-speler', 'hemo-cascade', 'Cascade: wie doet wat?', 'bl16-secundaire-hemostase-de-stollingscascade', 'feit', (rng, m) => {
  const s = kies(SPELERS.filter((x) => x.m <= m), rng)
  return { vorm: 'aanklik', doelen: doelen(s.knoop), juist: s.knoop, beeld: cascade(), vraag: `${s.vraag} Klik aan in de cascade.`, uitleg: s.uitleg, sectie: s.sectie }
})

// ------------------------------------------------------------------------------------------- middelen

type Eigenschap = 'doelwit' | 'toediening' | 'snelheid' | 'monitoring' | 'antidotum' | 'groep'
const GROEP_TEKST = { antiaggregans: 'antiaggregans (plaatjesremmer)', anticoagulans: 'anticoagulans', fibrinolyticum: 'fibrinolyticum' } as const
const SNEL_LIJST = ['meteen (minuten)', 'snel (uren)', 'pas na dagen']
const snelTekst = (md: Middel) => (md.snelheid === 'minuten' ? SNEL_LIJST[0] : md.snelheid === 'uren' ? SNEL_LIJST[1] : SNEL_LIJST[2])
const MON_LIJST = ['aPTT', 'PT/INR', 'geen monitoring nodig']
const monTekst = (md: Middel) => (md.monitoring === 'aPTT' ? 'aPTT' : md.monitoring === 'PT/INR' ? 'PT/INR' : 'geen monitoring nodig')

const middelEigenschap = gen('hemo-middel-eigenschap', 'hemo-middel', 'Middel: mechanisme, snelheid, toediening, monitoring', 'bl16-overzicht-van-de-anticoagulantia', 'feit', (rng, m) => {
  const kan: Eigenschap[] = m === 1 ? ['doelwit', 'groep', 'snelheid'] : m === 2 ? ['doelwit', 'toediening', 'snelheid', 'monitoring'] : ['doelwit', 'toediening', 'snelheid', 'monitoring', 'antidotum']
  const e = kies(kan, rng)
  const kandidaten = MIDDELEN.filter((md) => {
    if (e === 'monitoring') return md.monitoring !== null
    if (e === 'antidotum') return md.antidotum !== null
    if (e === 'toediening') return md.toediening !== 'oraal of IV'
    return true
  })
  const md = kies(kandidaten, rng)
  const slot = `\n\n${md.naam}: ${md.mechanisme}; ${md.toediening === 'IV' ? 'intraveneus' : md.toediening === 'SC' ? 'subcutaan' : md.toediening}; ${md.snelheidTekst}${md.monitoring ? `; monitoring: ${monTekst(md)}` : ''}${md.antidotum ? `; antidotum: ${md.antidotum}` : ''}.`
  if (e === 'snelheid') {
    return { ...mcVast(SNEL_LIJST, snelTekst(md), {
      [SNEL_LIJST[0]]: 'Alleen UFH, GPIIb/IIIa-remmers en rt-PA werken binnen minuten.',
      [SNEL_LIJST[1]]: md.snelheid === 'dagen' ? 'Een VKA werkt pas na dagen: eerst moeten de al aanwezige functionele factoren opgebruikt worden.' : 'Dit middel werkt al binnen minuten.',
      [SNEL_LIJST[2]]: 'Alleen een VKA werkt pas na dagen (halfwaardetijd van de aanwezige factoren).',
    }), vraag: `Hoe snel werkt ${inZin(md.naam)}?`, uitleg: slot.trim(), sectie: md.sectie }
  }
  if (e === 'monitoring') {
    const fout: Record<string, string> = {
      aPTT: 'De aPTT volgt ongefractioneerde heparine op.',
      'PT/INR': 'De PT/INR volgt een vitamine K-antagonist op.',
      'geen monitoring nodig': md.monitoring === 'aPTT' ? 'UFH heeft een onvoorspelbaar effect: opvolgen met de aPTT (1,5–2,5 × normaal).' : 'Een VKA heeft een onvoorspelbaar effect: opvolgen met de PT/INR (doel meestal 2–3).',
    }
    return { ...mcVast(MON_LIJST, monTekst(md), fout), vraag: `Hoe volg je ${inZin(md.naam)} op?`, uitleg: `${monTekst(md) === 'geen monitoring nodig' ? `${md.naam} heeft een voorspelbaar effect: geen monitoring nodig.` : `${md.naam} volg je op met de ${monTekst(md)}.`}${slot}`, sectie: md.sectie }
  }
  if (e === 'groep') {
    const lijst = Object.values(GROEP_TEKST)
    return { ...mcVast(lijst, GROEP_TEKST[md.groep], {
      [GROEP_TEKST.antiaggregans]: 'Antiaggregantia remmen de bloedplaatjes (aspirine, P2Y12-remmers, GPIIb/IIIa-remmers).',
      [GROEP_TEKST.anticoagulans]: 'Anticoagulantia gaan de fibrinevorming tegen (heparines, VKA, DOAC).',
      [GROEP_TEKST.fibrinolyticum]: 'Fibrinolytica lossen fibrine op (rt-PA, streptokinase, urokinase).',
    }), vraag: `Tot welke groep antitrombotica hoort ${inZin(md.naam)}?`, uitleg: `${md.naam} is een ${GROEP_TEKST[md.groep]}.${slot}`, sectie: 'bl16-antitrombotica' }
  }
  // doelwit, toediening, antidotum: afleiders uit de andere middelen
  const waarde = (x: Middel): string => (e === 'doelwit' ? x.doelwit : e === 'toediening' ? TOED[x.toediening] : (x.antidotum as string))
  const juist = waarde(md)
  const fouten = schud(MIDDELEN.filter((x) => x.id !== md.id && (e !== 'antidotum' || x.antidotum) && (e !== 'toediening' || x.toediening !== 'oraal of IV')), rng)
    .filter((x) => !(e === 'doelwit' && x.knoop === md.knoop) && !(e === 'antidotum' && /protamine/.test(juist) && /protamine/.test(waarde(x))))
    .map((x) => ({ tekst: waarde(x), fout: `Dat hoort bij ${x.naam}.` }))
  const vraag = e === 'doelwit' ? `Waarop werkt ${inZin(md.naam)}?` : e === 'toediening' ? `Hoe dien je ${inZin(md.naam)} toe?` : `Wat is het antidotum van ${inZin(md.naam)}? (ter info in de samenvatting)`
  return { ...mc(juist, fouten, rng, 4, e === 'toediening' ? 3 : 4), vraag, uitleg: `${md.naam}: ${e === 'doelwit' ? md.mechanisme : e === 'toediening' ? TOED[md.toediening] : `antidotum ${md.antidotum}`}.${slot}`, sectie: md.sectie }
})
const TOED: Record<Middel['toediening'], string> = { IV: 'intraveneus', SC: 'subcutaan', oraal: 'oraal', 'oraal of IV': 'oraal of intraveneus', parenteraal: 'parenteraal' }

const situatie = gen('hemo-situatie', 'hemo-middel', 'Welk middel bij welke situatie?', 'bl16-antitrombotica', 'redeneren', (rng, m) => {
  if (m >= 2 && rng() < 0.15) {
    const fouten = VKA_OMKEREN.snel.slice(0, 3).map((t) => ({ tekst: t, fout: `${t[0].toUpperCase() + t.slice(1)} werkt meteen.` }))
    return { ...mc(VKA_OMKEREN.traag, fouten, rng), vraag: 'Een patiënt onder VKA bloedt. Wat helpt niet onmiddellijk om de stolling te bevorderen?', uitleg: 'Vitamine K werkt pas na 1–2 dagen: de lever moet eerst nieuwe functionele factoren II, VII, IX en X maken. Plasma, fibrinogeen, bloedplaatjes en een stollingsfactorconcentraat werken meteen.', sectie: VKA_OMKEREN.sectie }
  }
  const s = kies(SITUATIES.filter((x) => x.moeilijkheid <= m), rng)
  const fouten = Object.entries(s.afleiders).map(([id, f]) => ({ tekst: MIDDEL[id].naam, fout: f }))
  return { ...mc(MIDDEL[s.juist].naam, schud(fouten, rng), rng), vraag: s.tekst, uitleg: s.reden, sectie: s.sectie }
})

// ------------------------------------------------------------------------------------------- testen

const TEST_LIJST: Test[] = ['PT/INR', 'aPTT', 'beide', 'geen van beide']
const TEST_FOUT = (naam: string, juist: Test): Record<string, string> => {
  const pt = 'De PT meet de extrinsieke + gemeenschappelijke pathway (VII, X, V, II, fibrinogeen).'
  const ap = 'De aPTT meet de intrinsieke + gemeenschappelijke pathway (XII, XI, IX, VIII, X, V, II, fibrinogeen).'
  const zin = juist === 'aPTT' ? `${naam} zit alleen in de intrinsieke pathway: de PT blijft normaal.` : juist === 'PT/INR' ? `${naam} zit alleen in de extrinsieke pathway: de aPTT blijft normaal.` : `${naam} zit in de gemeenschappelijke pathway: beide testen verlengen.`
  return { 'PT/INR': `${pt} ${zin}`, aPTT: `${ap} ${zin}`, beide: zin, 'geen van beide': `${zin} Een stollingsfactor ontbreekt, dus minstens één test verlengt.` }
}

const test = gen('hemo-test', 'hemo-test', 'Welke test verlengt of volgt op?', 'bl16-de-stolling-meten', 'redeneren', (rng, m) => {
  const soort = kies(m === 1 ? ['hemofilie', 'opvolgen'] : m === 2 ? ['hemofilie', 'opvolgen', 'factor', 'cirrose'] : ['factor', 'opvolgen', 'cirrose', 'pathway'], rng)
  if (soort === 'opvolgen') {
    const md = MIDDEL[kies(['ufh', 'vka', 'lmwh', 'xa-remmer', 'dabigatran', 'fondaparinux'], rng)]
    const lijst = ['aPTT', 'PT/INR', 'D-dimeren', 'geen monitoring nodig']
    return { ...mcVast(lijst, monTekst(md), {
      aPTT: 'De aPTT volgt ongefractioneerde heparine op (therapeutisch 1,5–2,5 × normaal).',
      'PT/INR': 'De PT/INR volgt een VKA op (doel meestal 2–3).',
      'D-dimeren': 'D-dimeren meten stollingsactivatie en fibrinolyse (trombose uitsluiten), niet het effect van een anticoagulans.',
      'geen monitoring nodig': `${md.naam} heeft een onvoorspelbaar effect en moet opgevolgd worden.`,
    }), vraag: `Met welke test volg je ${inZin(md.naam)} op?`, uitleg: `${md.naam}: ${md.monitoring === 'geen' ? 'voorspelbaar effect, vaste dosis: geen monitoring nodig.' : `opvolgen met de ${md.monitoring}.`} UFH → aPTT, VKA → PT/INR, LMWH en DOAC → geen monitoring.`, sectie: md.sectie }
  }
  if (soort === 'hemofilie' || soort === 'factor') {
    const opties = soort === 'hemofilie'
      ? STOORNISSEN.filter((s) => s.testVragen && !s.testVast).map((s) => ({ naam: `${s.naam} (${s.wat})`, knoop: s.knoop as string, kort: s.naam }))
      : FACTOR_TEKORTEN.map((f) => ({ naam: `een (geïsoleerd) tekort aan ${f.naam}`, knoop: f.knoop, kort: f.naam }))
    const k = kies(opties, rng)
    const juist = testVoorKnoop(k.knoop)
    return { ...mcVast(TEST_LIJST, juist, TEST_FOUT(k.kort, juist)), vraag: `Welke test is verlengd bij ${inZin(k.naam)}?`, uitleg: `${k.kort}: ${juist === 'beide' ? 'gemeenschappelijke pathway, dus zowel PT als aPTT verlengd' : juist === 'aPTT' ? 'intrinsieke pathway, dus alleen de aPTT verlengd (PT normaal)' : 'extrinsieke pathway, dus alleen de PT verlengd (aPTT normaal)'}.\n\nPT = TF toevoegen: extrinsiek + gemeenschappelijk. aPTT = factor XII activeren: intrinsiek + gemeenschappelijk.`, sectie: soort === 'hemofilie' ? 'bl16-amplificatie' : 'bl16-de-stolling-meten' }
  }
  if (soort === 'cirrose') {
    const c = STOORNIS.cirrose
    const juist = testVoorStoornis(c)
    return { ...mc(juist, [
      { tekst: 'aPTT', fout: 'De aPTT gebruik je om ongefractioneerde heparine op te volgen.' },
      { tekst: 'D-dimeren', fout: 'D-dimeren gebruik je om trombose uit te sluiten.' },
      { tekst: 'bloedingstijd', fout: 'De bloedingstijd is een oude test van de primaire hemostase.' },
    ], rng), vraag: 'Welke labotest gebruik je om de ernst van een levercirrose (de synthesecapaciteit van de lever) te meten?', uitleg: c.reden, sectie: c.sectie }
  }
  const welke = kies(['PT', 'aPTT'] as const, rng)
  const lijst = ['extrinsiek + gemeenschappelijk', 'intrinsiek + gemeenschappelijk', 'alleen de gemeenschappelijke pathway', 'de primaire hemostase']
  const juist = welke === 'PT' ? lijst[0] : lijst[1]
  return { ...mcVast(lijst, juist, {
    [lijst[0]]: 'Dat meet de PT (TF toevoegen).', [lijst[1]]: 'Dat meet de aPTT (factor XII activeren).',
    [lijst[2]]: 'Beide testen meten de gemeenschappelijke pathway mee, maar elk ook een startroute.', [lijst[3]]: 'De primaire hemostase meet je met het plaatjesaantal, plaatjesfunctietesten of de bloedingstijd.',
  }), vraag: `Welke pathways meet de ${welke === 'PT' ? 'PT (protrombinetijd)' : 'aPTT'}?`, uitleg: 'PT: tissue factor toevoegen → extrinsieke + gemeenschappelijke pathway (VII, X, V, II, fibrinogeen); gebruikt voor VKA en cirrose. aPTT: factor XII activeren → intrinsieke + gemeenschappelijke pathway; gebruikt voor UFH.', sectie: 'bl16-de-stolling-meten' }
})

// ------------------------------------------------------------------------------------------- neiging

const NEIGING = ['tromboseneiging', 'bloedingsneiging']
const neiging = gen('hemo-neiging', 'hemo-stoornis', 'Trombose- of bloedingsneiging?', 'bl16-de-natuurlijke-antistolling', 'redeneren', (rng, m) => {
  if (m === 3 && rng() < 0.4) {
    const tromb = STOORNISSEN.filter((s) => s.erfelijk && s.neiging === 'trombose')
    const fouten = schud(tromb, rng).map((s) => ({ tekst: s.naam, fout: `${s.naam} geeft net een verhoogde tromboseneiging: ${s.reden}` }))
    return { ...mc('Hemofilie A', fouten, rng), vraag: 'Welke genetische aandoening verhoogt het tromboserisico zeker niet?', uitleg: STOORNIS['hemofilie-a'].reden + ' Een tekort aan proteïne C, proteïne S of antitrombine en factor V Leiden geven wel trombose.', sectie: 'bl16-de-natuurlijke-antistolling' }
  }
  const pool = STOORNISSEN.filter((s) => s.neiging && (m > 1 || ['hemofilie-a', 'hemofilie-b', 'von-willebrand', 'factor-v-leiden', 'trombocytopenie', 'antitrombine'].includes(s.id)))
  const s = kies(pool, rng)
  const juist = s.neiging === 'trombose' ? NEIGING[0] : NEIGING[1]
  return { ...mcVast(NEIGING, juist, { [NEIGING[0]]: s.reden, [NEIGING[1]]: s.reden }), vraag: `${s.naam} (${s.wat}): geeft dat een tromboseneiging of een bloedingsneiging?`, uitleg: s.reden, sectie: s.sectie }
})

// ------------------------------------------------------------------------------------------- plasma en serum

const PS_SECTIE = 'bl15-serum-of-plasma'
const PS_LIJST = ['in plasma en in serum', 'alleen in plasma', 'alleen in serum', 'in geen van beide']
const PS_ITEMS: { naam: string; juist: string; waarom: string }[] = [
  { naam: 'fibrinogeen', juist: PS_LIJST[1], waarom: 'Fibrinogeen is een stollingseiwit: het wordt opgebruikt in het stolsel.' },
  { naam: 'protrombine en de andere stollingsfactoren', juist: PS_LIJST[1], waarom: 'Stollingseiwitten worden opgebruikt in het stolsel: serum bevat ze niet meer.' },
  { naam: 'albumine', juist: PS_LIJST[0], waarom: 'Albumine is geen stollingseiwit: het zit evenveel in serum als in plasma.' },
  { naam: 'glucose', juist: PS_LIJST[0], waarom: 'Glucose is geen stollingseiwit en blijft in het serum.' },
  { naam: 'Na⁺ en K⁺', juist: PS_LIJST[0], waarom: 'Elektrolyten worden niet opgebruikt bij de stolling.' },
  { naam: 'immunoglobulinen', juist: PS_LIJST[0], waarom: 'Immunoglobulinen zijn geen stollingseiwitten.' },
  { naam: 'rode bloedcellen', juist: PS_LIJST[3], waarom: 'Plasma en serum bevatten allebei geen bloedcellen (die zijn weggecentrifugeerd).' },
]

const plasmaSerum = gen('hemo-plasma-serum', 'hemo-plasma-serum', 'Plasma of serum?', PS_SECTIE, 'redeneren', (rng, m) => {
  const soort = kies(m === 1 ? ['geven', 'item', 'wat'] : ['geven', 'item', 'item', 'buis'], rng)
  if (soort === 'geven') {
    const casus = kies(['Een patiënt heeft na een zware operatie een verminderde stollingsneiging.', 'Een patiënt met een stollingsfactortekort bloedt.', 'Een patiënt verliest veel bloed en de stolling moet hersteld worden.'], rng)
    return { ...mc('plasma', [
      { tekst: 'serum', fout: 'Serum bevat geen stollingseiwitten meer: die zijn opgebruikt in het stolsel.' },
      { tekst: 'rode bloedcellen', fout: 'Rode bloedcellen brengen geen stollingsfactoren aan.' },
      { tekst: 'heparine', fout: 'Heparine remt de stolling (via antitrombine).' },
    ], rng), vraag: `${casus} Wat dien je toe om de stollingsfactoren aan te vullen?`, uitleg: 'Plasma bevat de stollingsfactoren; serum = plasma − stollingseiwitten. Wil je stollingsfactoren geven, dan geef je plasma, geen serum.', sectie: PS_SECTIE }
  }
  if (soort === 'item') {
    const it = kies(m === 1 ? PS_ITEMS.filter((x) => x.naam !== 'immunoglobulinen' && x.naam !== 'Na⁺ en K⁺') : PS_ITEMS, rng)
    return { ...mcVast(PS_LIJST, it.juist, {
      [PS_LIJST[0]]: it.waarom, [PS_LIJST[1]]: it.waarom, [PS_LIJST[3]]: it.waarom,
      [PS_LIJST[2]]: 'Serum = plasma − stollingseiwitten: serum bevat niets wat plasma niet heeft.',
    }), vraag: `Waar vind je ${it.naam}?`, uitleg: `${it.waarom}\n\nPlasma = het vocht na centrifugeren (zonder cellen); serum = het vocht na stolling + centrifugeren (zonder cellen en zonder stollingseiwitten).`, sectie: PS_SECTIE }
  }
  if (soort === 'buis') {
    return { ...mc('ze binden (chelateren) calcium, dat nodig is voor de stolling', [
      { tekst: 'ze versterken antitrombine', fout: 'Zo werkt een heparinebuis, niet EDTA of citraat.' },
      { tekst: 'ze remmen de vitamine K-cyclus', fout: 'Zo werkt een VKA, en dat duurt dagen.' },
      { tekst: 'ze activeren plasminogeen tot plasmine', fout: 'Dat is fibrinolyse (t-PA), niet het werk van EDTA of citraat.' },
    ], rng), vraag: 'Waarom stolt bloed niet in een buis met EDTA of citraat?', uitleg: 'EDTA en citraat binden calcium. Zonder Ca²⁺ kunnen de stollingsfactoren niet via hun GLA-domeinen op de fosfolipiden binden.', sectie: 'bl15-plasma-en-bloedcellen-de-hematocriet' }
  }
  return { ...mc('het vocht na stolling + centrifugeren: zonder cellen en zonder stollingseiwitten', [
    { tekst: 'het vocht na centrifugeren van niet-gestold bloed: zonder cellen', fout: 'Dat is plasma.' },
    { tekst: 'het vocht na stolling, met de stollingsfactoren', fout: 'De stollingsfactoren zijn net opgebruikt in het stolsel.' },
    { tekst: 'de buffy coat met witte bloedcellen en plaatjes', fout: 'De buffy coat is het dunne celrijke laagje tussen plasma en rode bloedcellen.' },
  ], rng), vraag: 'Wat is serum?', uitleg: 'Serum = plasma − stollingseiwitten: het vocht dat overblijft na stolling en centrifugeren.', sectie: PS_SECTIE }
})

// ------------------------------------------------------------------------------------------- bloedgroepen

/** Tekst van een set ABO-groepen (+ rhesus indien gevraagd). */
const setTekst = (abo: ABO[], rh?: boolean) => (rh === undefined ? lijstTekst(abo) : `${lijstTekst(abo)}, ${rhTekst(rh)}`)

const bloedgroepOntvangen = gen('hemo-bloedgroep-ontvangen', 'hemo-bloedgroep', 'Bloedgroep: van wie mag je ontvangen?', BG_SECTIE, 'redeneren', (rng, m) => {
  const g = kies(BLOEDGROEPEN, rng)
  const plasma = m === 3 && rng() < 0.25
  if (plasma) {
    const juist = plasmaAboVan(g.abo)
    const fouten = [
      { tekst: lijstTekst(erysAboVan(g.abo)), fout: 'Dat geldt voor rode bloedcellen. Bij plasma kijk je naar de antistoffen in het donorplasma: die mogen de antigenen van de ontvanger niet aanvallen.' },
      { tekst: lijstTekst([g.abo]), fout: 'Ook andere groepen hebben geen antistoffen tegen de antigenen van de ontvanger.' },
      { tekst: lijstTekst(['A', 'B', 'AB', 'O']), fout: 'O-plasma bevat anti-A en anti-B: dat mag niet naar iemand met A- of B-antigenen.' },
      { tekst: lijstTekst(['O']), fout: 'O is de universele donor van rode bloedcellen, maar O-plasma bevat anti-A en anti-B.' },
    ]
    return { ...mc(lijstTekst(juist), fouten, rng), vraag: `Van welke ABO-bloedgroepen mag iemand met bloedgroep ${g.abo} plasma ontvangen?`, uitleg: `Plasma brengt de antistoffen van de donor mee. ${g.abo} draagt ${antigenen(g.abo).length ? 'antigeen ' + antigenen(g.abo).join(' en ') : 'geen A- of B-antigeen'}: het donorplasma mag geen antistof daartegen bevatten → ${lijstTekst(juist)}. (Afgeleid uit het principe van antigenen en antistoffen; de samenvatting geeft alleen de tabel voor rode bloedcellen.)`, sectie: BG_SECTIE }
  }
  const metRh = m >= 2
  const juistAbo = erysAboVan(g.abo)
  const omgekeerd = VOLGORDE.filter((d) => erysOk({ abo: g.abo, rh: false }, { abo: d, rh: true }))
  const sleutel = (x: ABO[]) => [...x].sort().join(',')
  /** Benoemde fout van een verkeerde set ABO-groepen, afgeleid uit antigenen en antistoffen. */
  const setFout = (set: ABO[]): string => {
    const teVeel = set.filter((d) => !juistAbo.includes(d))
    const teWeinig = juistAbo.filter((d) => !set.includes(d))
    const pre = sleutel(set) === sleutel(omgekeerd) ? `Omgekeerd gedacht: dat zijn de groepen die van ${g.abo} mogen ontvangen. ` : ''
    if (teVeel.length) {
      const d = teVeel[0]
      const ag = antigenen(d).find((x) => antistoffen(g.abo).includes(x))
      return `${pre}${d} draagt antigeen ${ag}, en ${g.abo} heeft anti-${ag} in het plasma.`
    }
    return `${pre}Te weinig: ook ${lijstTekst(teWeinig).replace(/^alleen /, '')} mag, want ${g.abo} heeft geen antistoffen tegen die antigenen.`
  }
  const sets: ABO[][] = [omgekeerd, [g.abo], ['A', 'B', 'AB', 'O'], ['O'], ['A', 'O'], ['B', 'O']]
  const fouteSets = schud(sets.filter((x) => sleutel(x) !== sleutel(juistAbo)).filter((x, i, a) => a.findIndex((y) => sleutel(y) === sleutel(x)) === i), rng)
  const rhFout = g.rh ? 'Rhesus positief heeft geen anti-D: mag ook rhesus negatief ontvangen.' : 'Rhesus negatief mag alleen rhesus negatief ontvangen (anti-D na blootstelling).'
  const ff: { tekst: string; fout: string }[] = []
  if (metRh) {
    ff.push({ tekst: setTekst(juistAbo, !g.rh), fout: rhFout })
    ff.push({ tekst: setTekst(fouteSets[0], g.rh), fout: setFout(fouteSets[0]) })
    ff.push({ tekst: setTekst(fouteSets[1] ?? fouteSets[0], !g.rh), fout: `${setFout(fouteSets[1] ?? fouteSets[0])} En: ${rhFout.charAt(0).toLowerCase()}${rhFout.slice(1)}` })
    for (const x of fouteSets.slice(2)) ff.push({ tekst: setTekst(x, g.rh), fout: setFout(x) })
  } else {
    for (const x of fouteSets) ff.push({ tekst: setTekst(x), fout: setFout(x) })
  }
  const juist = setTekst(juistAbo, metRh ? g.rh : undefined)
  return {
    ...mc(juist, ff, rng),
    vraag: `Van welke bloedgroepen mag iemand met bloedgroep ${metRh ? bgNaam(g) : g.abo} rode bloedcellen ontvangen?`,
    uitleg: `${g.abo} draagt ${antigenen(g.abo).length ? 'antigeen ' + antigenen(g.abo).join(' en ') : 'geen A- of B-antigeen'} en heeft ${antistoffen(g.abo).length ? antistoffen(g.abo).map((x) => 'anti-' + x).join(' en ') : 'geen antistoffen'} in het plasma. De ontvanger mag geen antistoffen hebben tegen de antigenen op de donorcellen → ${lijstTekst(juistAbo)}.${metRh ? ` Rhesus ${g.rh ? 'positief: positief en negatief' : 'negatief: alleen negatief'}.` : ''}`,
    sectie: BG_SECTIE,
  }
})
const VOLGORDE: ABO[] = ['A', 'B', 'AB', 'O']

const COMPAT = ['ja', 'nee, door het ABO-systeem', 'nee, door het rhesussysteem', 'nee, door ABO én rhesus']
const bloedgroepCompatibel = gen('hemo-bloedgroep-compatibel', 'hemo-bloedgroep', 'Bloedgroep: mag dit? Universele donor en ontvanger', BG_SECTIE, 'redeneren', (rng, m) => {
  const soort = kies(m === 1 ? ['antistof', 'universeel', 'mag'] : m === 2 ? ['mag', 'mag', 'universeel', 'antistof'] : ['mag', 'mag', 'universeel', 'plasma-univ'], rng)
  if (soort === 'antistof') {
    const abo = kies(ABO_GROEPEN, rng)
    const lijst = ['anti-A', 'anti-B', 'anti-A en anti-B', 'geen anti-A of anti-B']
    const ab = antistoffen(abo)
    const juist = ab.length === 2 ? lijst[2] : ab.length === 0 ? lijst[3] : `anti-${ab[0]}`
    return { ...mcVast(lijst, juist, Object.fromEntries(lijst.map((t) => [t, `Je hebt antistoffen tegen de antigenen die je zelf niet hebt; ${abo} draagt ${antigenen(abo).length ? antigenen(abo).join(' en ') : 'geen A of B'}.`]))), vraag: `Welke natuurlijke antistoffen heeft iemand met bloedgroep ${abo} in het plasma?`, uitleg: 'A heeft anti-B, B heeft anti-A, O heeft anti-A en anti-B, AB heeft geen.', sectie: BG_SECTIE }
  }
  if (soort === 'universeel' || soort === 'plasma-univ') {
    const donor = rng() < 0.5
    const opties: Bloedgroep[] = [{ abo: 'O', rh: false }, { abo: 'O', rh: true }, { abo: 'AB', rh: false }, { abo: 'AB', rh: true }]
    if (soort === 'plasma-univ') {
      const juist = donor ? 'AB' : 'O'
      return { ...mcVast(['O', 'A', 'B', 'AB'], juist, { O: 'O-plasma bevat anti-A en anti-B.', A: 'A-plasma bevat anti-B.', B: 'B-plasma bevat anti-A.', AB: 'AB-plasma heeft geen antistoffen, maar AB-ontvangers hebben A- en B-antigenen die andere plasma\'s aanvallen.' }), vraag: `Welke ABO-groep is de universele ${donor ? 'donor' : 'ontvanger'} van plasma?`, uitleg: `Bij plasma is het omgekeerd: AB-plasma bevat geen anti-A of anti-B (universele plasmadonor), en O heeft geen A- of B-antigenen (universele plasma-ontvanger). (Afgeleid; de samenvatting geeft alleen rode bloedcellen.)`, sectie: BG_SECTIE }
    }
    const juist = donor ? 'O rhesus negatief' : 'AB rhesus positief'
    const fouten = opties.map(bgNaam).filter((t) => t !== juist).map((t) => ({ tekst: t, fout: t.startsWith('AB') === donor ? (donor ? 'AB draagt A en B: die worden door de anti-A/anti-B van andere groepen aangevallen.' : 'O heeft anti-A en anti-B: mag alleen O ontvangen.') : donor ? 'Rhesus positieve cellen mag een rhesus negatieve ontvanger niet krijgen.' : 'Rhesus negatief mag alleen rhesus negatief ontvangen.' }))
    return { ...mc(juist, fouten, rng), vraag: `Wie is de universele ${donor ? 'donor' : 'ontvanger'} van rode bloedcellen?`, uitleg: donor ? 'O draagt geen A- of B-antigeen en rhesus negatief geen D: die cellen mag iedereen krijgen.' : 'AB heeft geen anti-A of anti-B en rhesus positief maakt geen anti-D: AB rhesus positief mag alles ontvangen.', sectie: BG_SECTIE }
  }
  const d = kies(BLOEDGROEPEN, rng)
  const o = kies(BLOEDGROEPEN, rng)
  const aboOk = erysOk({ abo: d.abo, rh: false }, { abo: o.abo, rh: true })
  const rhOk = !d.rh || o.rh
  const juist = aboOk && rhOk ? COMPAT[0] : !aboOk && !rhOk ? COMPAT[3] : !aboOk ? COMPAT[1] : COMPAT[2]
  const r = `${kort(d)} → ${kort(o)}: ABO ${aboOk ? 'past' : `past niet (${o.abo} heeft ${antistoffen(o.abo).map((x) => 'anti-' + x).join(' en ')} tegen ${antigenen(d.abo).join(' en ')})`}; rhesus ${rhOk ? 'past' : 'past niet (D-positieve cellen naar een rhesus negatieve ontvanger)'}.`
  return { ...mcVast(COMPAT, juist, Object.fromEntries(COMPAT.map((t) => [t, r]))), vraag: `Mag iemand met ${bgNaam(d)} rode bloedcellen geven aan iemand met ${bgNaam(o)}?`, uitleg: `${r}\n\nRegel: de ontvanger mag geen antistoffen hebben tegen de antigenen op de donorcellen; rhesus negatief krijgt alleen rhesus negatief.`, sectie: BG_SECTIE }
})

// ------------------------------------------------------------------------------------------- rekenen

const bloedvolumeGen = gen('hemo-bloedvolume', 'hemo-bloedvolume', 'Bloedvolume uit het lichaamsgewicht', BLOED.sectieWat, 'rekenen', (rng, m) => {
  const kg = m === 1 ? 10 * geheel(5, 11, rng) : geheel(45, 125, rng)
  const v = bloedvolume(kg)
  const lengte = m === 3 ? `, ${nl(geheel(155, 200, rng) / 100)} m groot,` : ''
  return {
    ...getal(rondAf(v, 2), { eenheid: 'l', marge: 0.05, decimalen: 1, fouten: [
      { waarde: kg * 0.8, fout: 'Komma verschoven: 8 % = 0,08, niet 0,8.' },
      { waarde: kg * 0.008, fout: 'Komma verschoven: 8 % = 0,08, niet 0,008.' },
      { waarde: v * 0.55, fout: 'Dat is alleen het plasmavolume (± 55 %).' },
      { waarde: v * 0.45, fout: 'Dat is alleen het volume rode bloedcellen (hematocriet ± 45 %).' },
    ] }),
    vraag: `Iemand${lengte} weegt ${kg} kg. Schat zijn totaal circulerend bloedvolume (in liter).`,
    uitleg: `Bloed is ± 8 % van het lichaamsgewicht: 0,08 × ${kg} kg ≈ ${nl(v, 1)} kg ≈ ${nl(v, 1)} l.${m === 3 ? ' De lengte heb je niet nodig.' : ''} Bij een volwassene van 70 kg is dat ± 5,6 l (H15).`,
  }
})

const hematocriet = gen('hemo-hematocriet', 'hemo-hematocriet', 'Hematocriet en volumes', BLOED.sectieHct, 'rekenen', (rng, m) => {
  if (m === 1) {
    const totaal = kies([5, 10, 20], rng)
    const h = geheel(36, 50, rng)
    const rbc = rondAf((totaal * h) / 100, 2)
    return {
      ...getal(h, { eenheid: '%', marge: 0, margeAbs: 0.6, decimalen: 0, fouten: [
        { waarde: 100 - h, fout: 'Dat is het plasma-aandeel, niet de hematocriet.' },
        { waarde: rondAf((100 * h) / (100 - h), 1), fout: 'Rode bloedcellen gedeeld door plasma in plaats van door het totale volume.' },
      ] }),
      vraag: `Je centrifugeert ${totaal} ml bloed (met een antistollingsmiddel). Onderaan liggen ${nl(rbc)} ml rode bloedcellen. Wat is de hematocriet?`,
      uitleg: `Hematocriet = volume rode bloedcellen / totaal bloedvolume = ${nl(rbc)} / ${totaal} = ${h} %. Normaal ± 45 % (plasma ± 55 %, buffy coat < 1 %).`,
    }
  }
  if (m === 3 && rng() < 0.3) {
    const meteen = rng() < 0.5
    const lijst = ['stijgt', 'daalt', 'blijft (nog) gelijk']
    return { ...mcVast(lijst, meteen ? lijst[2] : lijst[1], { stijgt: 'Een bloeding maakt geen extra rode bloedcellen aan.', daalt: 'Meteen na de bloeding verlies je plasma en cellen in dezelfde verhouding: de daling komt pas na enkele uren.', 'blijft (nog) gelijk': 'Na enkele uren verdunt de transcapillary refill het bloed (hemodilutie): de hematocriet daalt.' }), vraag: `Wat gebeurt er met de hematocriet ${meteen ? 'meteen na' : 'enkele uren na'} een grote acute bloeding?`, uitleg: 'Bij een acute bloeding verlies je volbloed: de hematocriet daalt pas echt na enkele uren, door de hemodilutie van de transcapillary refill (H9). Bij veel bloedverlies kan hij zo dalen tot bv. ± 35 %.', sectie: BLOED.sectieHct, vaardigheid: 'redeneren' }
  }
  const kg = geheel(50, 110, rng)
  const h = geheel(35, 50, rng)
  const v = bloedvolume(kg)
  const plasma = m === 3
  const doel = plasma ? v * (1 - h / 100) : (v * h) / 100
  const stap: Stap = { ...getal(rondAf(v, 2), { eenheid: 'l', marge: 0.05, decimalen: 1, fouten: [{ waarde: kg * 0.8, fout: 'Komma verschoven: 8 % = 0,08.' }] }), vraag: `Iemand weegt ${kg} kg. Hoeveel liter bloed heeft hij (± 8 % van het gewicht)?`, uitleg: `0,08 × ${kg} ≈ ${nl(v, 1)} l.`, punten: 1 }
  return {
    ...getal(rondAf(doel, 2), { eenheid: 'l', marge: 0.05, decimalen: 1, fouten: [
      { waarde: plasma ? (v * h) / 100 : v * (1 - h / 100), fout: plasma ? 'Dat is het volume rode bloedcellen (Hct × V), niet het plasma.' : 'Dat is het plasmavolume ((1 − Hct) × V).' },
      { waarde: kg * 0.8 * (plasma ? 1 - h / 100 : h / 100), fout: 'Bloedvolume met de komma verschoven (0,8 in plaats van 0,08).' },
    ] }),
    stappen: [stap], punten: 2,
    vraag: `Zijn hematocriet is ${h} %. Hoeveel liter ${plasma ? 'plasma' : 'rode bloedcellen'} heeft hij (cellen anders dan rode bloedcellen verwaarloosd)?`,
    uitleg: `${plasma ? `Plasma = (1 − Hct) × bloedvolume = ${nl(1 - h / 100)} × ${nl(v, 2)}` : `Rode bloedcellen = Hct × bloedvolume = ${nl(h / 100)} × ${nl(v, 2)}`} ≈ ${nl(doel, 1)} l.`,
  }
})

// ------------------------------------------------------------------------------------------- hematopoëse

const HP_SECTIE = 'bl15-hematopoese-hoe-ontstaan-bloedcellen'
const RETI_SECTIE = 'bl15-erytropoese'
const RETI = [
  { tekst: 'na een bloeding', juist: 'reticulocytose' },
  { tekst: 'onder behandeling met EPO', juist: 'reticulocytose' },
  { tekst: 'bij een anemie door een chronische gastro-intestinale bloeding (beenmerg werkt goed)', juist: 'reticulocytose' },
  { tekst: 'bij een acute leukemie', juist: 'blastose' },
  { tekst: 'bij een beenmerginfiltratie door een maligniteit', juist: 'blastose' },
]

const hematopoese = gen('hemo-hematopoese', 'hemo-bloedcellen', 'Hematopoëse, reticulocyten en groeifactoren', HP_SECTIE, 'feit', (rng, m) => {
  const soort = kies(m === 1 ? ['plaats', 'groei', 'reti', 'levensduur'] : m === 2 ? ['plaats', 'groei', 'reti', 'reti-mc', 'extra'] : ['plaats', 'reti-mc', 'extra', 'groei', 'blast'], rng)
  if (soort === 'plaats') {
    const p = kies(HEMATOPOESE_PLAATS, rng)
    const fouten = HEMATOPOESE_PLAATS.filter((x) => x !== p).map((x) => ({ tekst: x.plaats, fout: `Dat is de plaats ${x.periode}.` }))
    return { ...mc(p.plaats, fouten, rng), vraag: `Waar gebeurt de hematopoëse ${p.periode}?`, uitleg: 'Prenataal eerst de dooierzak, dan lever en milt; vanaf de geboorte het rode beenmerg (bij de pasgeborene al het beenmerg); bij kinderen wordt steeds meer merg geel; bij volwassenen alleen nog sternum, wervels, ribben, clavicula, schedel, bekken, proximale humerus en femur.', sectie: 'bl15-waar-gebeurt-de-hematopoese' }
  }
  if (soort === 'extra') {
    return { ...mc('pathologisch: extramedullaire hematopoëse (bv. als het beenmerg niet volstaat)', [
      { tekst: 'normaal: lever en milt blijven levenslang bloedcellen maken', fout: 'Lever en milt maken alleen prenataal bloedcellen.' },
      { tekst: 'normaal: het gele beenmerg neemt die taak over', fout: 'Geel merg is vetrijk en heeft weinig of geen hematopoëse; en het is geen lever of milt.' },
      { tekst: 'onmogelijk na de geboorte', fout: 'Het kan wel, maar is dan pathologisch.' },
    ], rng), vraag: 'Bij een volwassene worden bloedcellen aangemaakt in lever en milt. Dat is…', uitleg: 'Extramedullaire hematopoëse (in lever en milt na de geboorte) is pathologisch, bv. als het beenmerg niet meer volstaat.', sectie: 'bl15-waar-gebeurt-de-hematopoese' }
  }
  if (soort === 'groei') {
    const g = kies(GROEIFACTOREN, rng)
    const ander = GROEIFACTOREN.find((x) => x !== g)!
    return { ...mc(g.naam, [
      { tekst: ander.naam, fout: `${ander.naam} stimuleert ${ander.lijn}.` },
      { tekst: 't-PA', fout: 't-PA is een plasminogeenactivator (fibrinolyse).' },
      { tekst: 'endotheline-1', fout: 'Endotheline-1 is een vasoconstrictor (hemostase), geen groeifactor van bloedcellen.' },
    ], rng), vraag: `Welke groeifactor stimuleert ${g.lijn}?`, uitleg: g.uitleg, sectie: g.sectie }
  }
  if (soort === 'reti') {
    const r = kies(RETI, rng)
    const lijst = ['reticulocytose', 'blastose']
    return { ...mcVast(lijst, r.juist, { reticulocytose: 'Reticulocytose wijst op een verhoogde aanmaak van rode bloedcellen, niet op beenmergpathologie.', blastose: 'Blasten in het bloed wijzen op beenmergpathologie (maligniteit); hier draait een gezond beenmerg op volle toeren.' }), vraag: `Wat verwacht je in het perifere bloed ${r.tekst}?`, uitleg: 'Reticulocytose (meer jonge, net ontkernde rode bloedcellen) wijst op een verhoogde aanmaak: na een bloeding, onder EPO. Blastose (blasten in het bloed) wijst op beenmergpathologie: een maligniteit (vooral acute leukemie) of zeer ernstige inflammatie.', sectie: RETI_SECTIE, vaardigheid: 'redeneren' }
  }
  if (soort === 'reti-mc') {
    return { ...mc('verhoogde reticulocyten (reticulocytose)', [
      { tekst: 'erytroblasten (gekernde voorlopers) in het bloed', fout: 'Erytroblasten blijven in het beenmerg; alleen de reticulocyt komt in het bloed.' },
      { tekst: 'blasten in het bloed', fout: 'Blasten wijzen op beenmergpathologie, niet op een gezonde reactie op bloedverlies.' },
      { tekst: 'een gestegen hematocriet', fout: 'Bloedverlies verlaagt de hematocriet.' },
    ], rng), vraag: 'Wat verwacht je in het bloed bij een anemie door een gastro-intestinale bloeding, met een goed werkend beenmerg?', uitleg: 'Het beenmerg draait op volle toeren: meer reticulocyten in het bloed. Erytroblasten blijven in het beenmerg; de reticulocyt rijpt in ± 1 dag in het bloed tot erytrocyt.', sectie: RETI_SECTIE, vaardigheid: 'redeneren' }
  }
  if (soort === 'blast') {
    return { ...mc('een teken van pathologie (bv. acute leukemie)', [
      { tekst: 'normaal: elke dag komen er nieuwe blasten in het bloed', fout: 'In het normale perifere bloed komen geen blasten of voorlopercellen voor.' },
      { tekst: 'een teken van een verhoogde aanmaak na een bloeding', fout: 'Een gezonde reactie op bloedverlies geeft reticulocytose, geen blasten.' },
      { tekst: 'een teken van ijzertekort', fout: 'IJzertekort geeft een anemie, geen blasten in het bloed.' },
    ], rng), vraag: 'Je ziet blasten in het perifere bloed. Dat is…', uitleg: 'Normaal perifeer bloed bevat geen blasten of voorlopercellen. Blasten wijzen op pathologie: een sterk verhoogde aanmaak, beenmerginfiltratie door een maligniteit of een myeloproliferatieve aandoening, vooral acute leukemie.', sectie: 'bl15-terminologie' }
  }
  const rbc = rng() < 0.5
  const lijst = ['± 10 dagen', '± 120 dagen', '± 1 dag', '± 1 jaar']
  return { ...mcVast(lijst, rbc ? lijst[1] : lijst[0], { '± 10 dagen': 'Dat is de levensduur van een bloedplaatje.', '± 120 dagen': 'Dat is de levensduur van een rode bloedcel.', '± 1 dag': 'Zo lang rijpt een reticulocyt in het bloed tot erytrocyt.', '± 1 jaar': 'Zo lang leeft geen enkele bloedcel van H15.' }), vraag: `Hoe lang leeft een ${rbc ? 'rode bloedcel' : 'bloedplaatje'} gemiddeld?`, uitleg: 'Een rode bloedcel circuleert gemiddeld 120 dagen; een bloedplaatje leeft ± 10 dagen.', sectie: rbc ? RETI_SECTIE : 'bl15-trombopoese' }
})

// ------------------------------------------------------------------------------------------- fibrinolyse

type Feit = { vraag: string; juist: string; fouten: [string, string][]; uitleg: string; sectie: string; m: Moeilijkheid }
const FIB = 'bl16-fibrinolyse'
const METEN = 'bl16-de-stolling-meten'
const FIBRINOLYSE: Feit[] = [
  { m: 1, sectie: FIB, vraag: 'Welk enzym lost de klonter op door fibrine te knippen?', juist: 'plasmine', fouten: [['trombine', 'Trombine maakt net fibrine.'], ['t-PA', 't-PA activeert plasminogeen, het knipt zelf geen fibrine.'], ['factor XIIIa', 'Factor XIII verknoopt fibrine.']], uitleg: 'Plasmine knipt fibrine; het ontstaat uit plasminogeen, geactiveerd door t-PA (of u-PA).' },
  { m: 1, sectie: FIB, vraag: 'Wat activeert plasminogeen tot plasmine?', juist: 'tissue-type plasminogeenactivator (t-PA)', fouten: [['trombine', 'Trombine activeert fibrinogeen, de plaatjes en de cofactoren.'], ['antitrombine', 'Antitrombine remt Xa en trombine.'], ['factor XIIIa', 'Factor XIII verknoopt fibrine.']], uitleg: 't-PA (en u-PA) activeren plasminogeen. Plasminogeenactivatoren worden gebruikt voor trombolyse.' },
  { m: 1, sectie: FIB, vraag: 'Wat zijn D-dimeren?', juist: 'fragmenten van gecrosslinkt fibrine, vrijgekomen bij de fibrinolyse', fouten: [['een vorm van geactiveerd fibrinogeen', 'D-dimeren zijn afbraakfragmenten, geen actieve stollingsfactor.'], ['dimeren van factor D uit de cascade', 'Er is geen factor D in de stollingscascade.'], ['plaatjesaggregaten in het bloed', 'D-dimeren zijn fibrinefragmenten, geen plaatjes.']], uitleg: 'D-dimeren zijn fragmenten van gecrosslinkt fibrine: een teken van stollingsactivatie, gebruikt in de diagnostiek van trombose.' },
  { m: 2, sectie: METEN, vraag: 'Bij een vermoeden van diepe veneuze trombose zijn de D-dimeren normaal (< 500). Wat besluit je?', juist: 'een veneuze trombo-embolie is onwaarschijnlijk', fouten: [['de trombose is bewezen', 'Normale D-dimeren pleiten net tegen trombose.'], ['de test zegt niets: D-dimeren zijn niet specifiek', 'De lage specificiteit (lage PPW) geldt voor verhoogde D-dimeren; normale D-dimeren hebben een hoge NPW.'], ['de patiënt heeft een bloedingsneiging', 'D-dimeren zeggen niets over een bloedingsneiging.']], uitleg: 'D-dimeren hebben een hoge negatief predictieve waarde: laag = trombose onwaarschijnlijk (to rule out).' },
  { m: 2, sectie: METEN, vraag: 'Twee dagen na een heupoperatie zijn de D-dimeren verhoogd. Wat besluit je?', juist: 'niets: na heelkunde stijgen ze ook zonder trombose', fouten: [['er is zeker een trombose', 'Verhoogde D-dimeren hebben een lage positief predictieve waarde.'], ['er is zeker geen trombose', 'Verhoogde D-dimeren sluiten niets uit.'], ['de patiënt heeft een plasminetekort', 'Verhoogde D-dimeren wijzen net op fibrinolyse.']], uitleg: 'D-dimeren stijgen ook na heelkunde, trauma, kanker, zwangerschap, infectie en inflammatie: de test is nutteloos als er al een gekende oorzaak is.' },
  { m: 2, sectie: 'bl16-antitrombotica', vraag: 'Wat is het verschil tussen een anticoagulans en een fibrinolyticum?', juist: 'een anticoagulans remt de aanmaak van nieuwe fibrine; een fibrinolyticum lost een bestaande trombose snel op', fouten: [['een anticoagulans lost de klonter op; een fibrinolyticum voorkomt nieuwe klonters', 'Net omgekeerd.'], ['beide lossen een bestaande klonter even snel op', 'Een anticoagulans lost niets op: het lichaam breekt de bestaande fibrine zelf traag af.'], ['een fibrinolyticum remt de bloedplaatjes', 'Dat doen antiaggregantia.']], uitleg: 'Anticoagulatie remt nieuwe trombusvorming; fibrinolyse (rt-PA) lost een bestaande trombose snel op.' },
  { m: 3, sectie: 'bl16-trombolytica', vraag: 'Waarin verschilt streptokinase van rt-PA?', juist: 'het is immunogeen (bacterieel), minder effectief en goedkoper', fouten: [['het is fibrinespecifiek met een halfwaardetijd van 3–4 minuten', 'Dat is rt-PA.'], ['het is een anticoagulans dat antitrombine versterkt', 'Dat is heparine.'], ['het werkt pas na dagen', 'Dat is een VKA.']], uitleg: 'Streptokinase komt van bacteriën: immunogeen, minder effectief, goedkoper. rt-PA is fibrinespecifiek en de gouden standaard bij ischemisch CVA en ernstige longembolie.' },
  { m: 3, sectie: FIB, vraag: 'Waarom maken bacteriën (streptokinase, stafylokinase) plasminogeenactivatoren?', juist: 'om de fibrinedam die de stolling rond hen bouwt op te lossen en zich te verspreiden', fouten: [['om zelf te stollen', 'Plasminogeenactivatoren lossen fibrine net op.'], ['om de bloedplaatjes te activeren', 'Plasmine knipt fibrine, het activeert geen plaatjes.'], ['om antitrombine te remmen', 'Plasminogeenactivatoren werken op plasminogeen, niet op antitrombine.']], uitleg: 'Stolling vormt ook een fibrinedam tegen indringers; bacteriën lossen die op om zich te verspreiden.' },
  { m: 3, sectie: 'bl16-trombolytica', vraag: 'Waarom geef je rt-PA als een IV-bolus gevolgd door een infuus van twee uur?', juist: 'de halfwaardetijd is zeer kort (3–4 minuten)', fouten: [['het werkt pas na dagen', 'rt-PA werkt net zeer snel.'], ['het moet eerst in de lever geactiveerd worden', 'rt-PA is een directe plasminogeenactivator.'], ['het wordt met de aPTT gedoseerd', 'De aPTT volgt UFH op.']], uitleg: 'rt-PA is fibrinespecifiek met een halfwaardetijd van 3–4 minuten: bolus + infuus.' },
]

const ANTISTOLLING: Feit[] = [
  { m: 1, sectie: 'bl16-de-natuurlijke-antistolling', vraag: 'Wat is geen natuurlijk anticoagulans?', juist: 'factor VII', fouten: [['proteïne C', 'Proteïne C is een natuurlijke rem (inactiveert Va en VIIIa).'], ['proteïne S', 'Proteïne S is de cofactor van geactiveerd proteïne C.'], ['antitrombine', 'Antitrombine neutraliseert Xa en trombine.']], uitleg: 'Factor VII is een stollingsfactor (extrinsieke pathway, met TF). Proteïne C, S en antitrombine zijn natuurlijke anticoagulantia.' },
  { m: 1, sectie: 'bl16-heparines', vraag: 'Hoe helpt heparine de anticoagulatie?', juist: 'het versnelt de binding van antitrombine aan trombine (en Xa)', fouten: [['het is zelf een trombineantagonist', 'Heparine is een indirecte remmer: het werkt via antitrombine.'], ['het remt de vitamine K-cyclus', 'Dat doet een VKA.'], ['het activeert plasminogeen', 'Dat doet t-PA.']], uitleg: 'Heparine versterkt antitrombine (bootst de glycosaminoglycanen van het endotheel na): een indirecte remmer.' },
  { m: 2, sectie: 'bl16-de-natuurlijke-antistolling', vraag: 'Welke factoren neutraliseert antitrombine vooral?', juist: 'factor Xa en trombine (IIa)', fouten: [['factor Va en VIIIa', 'Dat doet geactiveerd proteïne C (met proteïne S).'], ['het complex TF/VIIa/Xa', 'Dat doet TFPI.'], ['plasmine', 'Plasmine wordt door andere remmers (o.a. α₂-antiplasmine) geremd.']], uitleg: 'Antitrombine neutraliseert vooral Xa en trombine (ook IXa, XIa, XIIa), na binding op glycosaminoglycanen.' },
  { m: 2, sectie: 'bl16-de-natuurlijke-antistolling', vraag: 'Welke factoren inactiveert geactiveerd proteïne C (met proteïne S)?', juist: 'factor Va en VIIIa', fouten: [['factor Xa en trombine', 'Dat doet antitrombine.'], ['het complex TF/VIIa/Xa', 'Dat doet TFPI.'], ['fibrine', 'Fibrine wordt door plasmine afgebroken.']], uitleg: 'aPC inactiveert met proteïne S als cofactor de factoren Va en VIIIa.' },
  { m: 2, sectie: 'bl16-vitamine-k-antagonisten-vka-coumarines', vraag: 'Welke stollingsfactoren zijn vitamine K-afhankelijk?', juist: 'II, VII, IX en X', fouten: [['V, VIII, XI en XII', 'Die zijn niet vitamine K-afhankelijk.'], ['I, II, V en XIII', 'Fibrinogeen, V en XIII zijn niet vitamine K-afhankelijk.'], ['VIII en IX', 'Dat zijn de factoren van hemofilie A en B.']], uitleg: '"1972": factor 10, 9, 7, 2. Ook proteïne C en S zijn vitamine K-afhankelijk.' },
  { m: 3, sectie: 'bl16-de-natuurlijke-antistolling', vraag: 'Waarom bestaan er geen erfelijke ziekten door defecten in TF of TFPI?', juist: 'zulke defecten zijn letaal', fouten: [['ze geven geen enkel symptoom', 'Ze zijn net te ernstig.'], ['TF en TFPI worden niet erfelijk doorgegeven', 'Alle eiwitten zijn genetisch gecodeerd.'], ['ze worden door factor VIII gecompenseerd', 'Factor VIII compenseert geen TF of TFPI.']], uitleg: 'Defecten in TF of TFPI zijn letaal; mildere defecten (bv. factor VIII) zijn wel compatibel met het leven en geven ziekten.' },
  { m: 3, sectie: 'bl16-de-natuurlijke-antistolling', vraag: 'Factor V Leiden verhoogt het tromboserisico omdat…', juist: 'de gemuteerde factor V niet door geactiveerd proteïne C afgebroken kan worden', fouten: [['er te weinig factor V is', 'Een tekort aan factor V zou eerder bloedingen geven.'], ['antitrombine niet meer bindt op heparansulfaat', 'Dat is een antitrombinedefect.'], ['de plaatjes geen tromboxaan meer maken', 'Dat doet aspirine en geeft net minder trombose.']], uitleg: 'Factor V Leiden is aPC-resistent: de rem van het proteïne C-systeem werkt niet. Het is de frequentste erfelijke risicofactor voor trombose (± 4–5 %).' },
]

const feitGen = (lijst: Feit[]) => (rng: Rng, m: Moeilijkheid): Deel => {
  const f = kies(lijst.filter((x) => x.m <= m), rng)
  return { ...mc(f.juist, f.fouten.map(([tekst, fout]) => ({ tekst, fout })), rng), vraag: f.vraag, uitleg: f.uitleg, sectie: f.sectie }
}
const fibrinolyse = gen('hemo-fibrinolyse', 'hemo-fibrinolyse', 'Fibrinolyse, D-dimeren en trombolyse', FIB, 'feit', feitGen(FIBRINOLYSE))
const antistolling = gen('hemo-antistolling', 'hemo-antistolling', 'Natuurlijke antistolling en heparine', 'bl16-de-natuurlijke-antistolling', 'feit', feitGen(ANTISTOLLING))

// ------------------------------------------------------------------------------------------- volgorde

type Reeks = { titel: string; items: string[]; sectie: string; m: Moeilijkheid; uitleg: string }
const REEKSEN: Reeks[] = [
  { m: 1, titel: 'de primaire hemostase', sectie: 'bl16-primaire-hemostase-de-bloedplaatjesaggregatie', items: ['adhesie: vWF bindt collageen en GPIb', 'activatie: vormverandering, TXA₂ en ADP', 'aggregatie: fibrinogeen tussen GPIIb/IIIa-receptoren', 'plaatjesplug'], uitleg: 'Adhesie, activatie, aggregatie: plakken, versterking roepen, vasthaken.' },
  { m: 1, titel: 'de gemeenschappelijke pathway', sectie: 'bl16-de-gemeenschappelijke-pathway-common-pathway', items: ['factor Xa', 'protrombine → trombine', 'fibrinogeen → fibrine', 'factor XIIIa verknoopt de fibrinedraden'], uitleg: 'Xa zet protrombine om in trombine; trombine zet fibrinogeen om in fibrine; factor XIII verknoopt.' },
  { m: 2, titel: 'de intrinsieke pathway', sectie: 'bl16-de-intrinsieke-pathway', items: ['contactactivatie van factor XII', 'factor XIa', 'factor IXa (met cofactor VIIIa)', 'factor Xa'], uitleg: 'XII → XI → IX (met VIII) → X.' },
  { m: 2, titel: 'de erytropoëse', sectie: 'bl15-erytropoese', items: ['proerytroblast', 'erytroblasten (gekernd, in het beenmerg)', 'reticulocyt (in het bloed)', 'erytrocyt'], uitleg: 'Proerytroblast → erytroblasten → reticulocyt → erytrocyt: de kern verdwijnt, het hemoglobine neemt toe, de cel wordt kleiner.' },
  { m: 2, titel: 'de fibrinolyse', sectie: 'bl16-fibrinolyse', items: ['t-PA komt vrij', 'plasminogeen → plasmine', 'plasmine knipt fibrine', 'D-dimeren komen vrij'], uitleg: 't-PA activeert plasminogeen; plasmine knipt het gecrosslinkte fibrine; D-dimeren zijn de fragmenten.' },
  { m: 3, titel: 'de plaats van de hematopoëse in de tijd', sectie: 'bl15-waar-gebeurt-de-hematopoese', items: ['dooierzak', 'lever en milt', 'al het beenmerg (pasgeborene)', 'alleen het rode merg van de platte beenderen en proximale pijpbeenderen (volwassene)'], uitleg: 'Dooierzak → lever en milt → beenmerg (bij de pasgeborene alles) → bij volwassenen alleen nog sternum, wervels, ribben, clavicula, schedel, bekken, proximale humerus en femur.' },
  { m: 3, titel: 'de trombopoëse', sectie: 'bl15-trombopoese', items: ['megakaryoblast', 'megakaryocyt (endomitose, onder TPO)', 'fragmentatie van het cytoplasma', 'duizenden bloedplaatjes'], uitleg: 'Megakaryoblast → megakaryocyt (endomitose: DNA verdubbelt zonder celdeling) → het cytoplasma fragmenteert in duizenden plaatjes.' },
]

const volgorde = gen('hemo-volgorde', 'hemo-volgorde', 'Zet in de juiste volgorde', 'bl16-hemostase-tegenover-trombose', 'redeneren', (rng, m) => {
  const r = kies(REEKSEN.filter((x) => x.m <= m), rng)
  const items = r.items.map((tekst, i) => ({ id: `s${i + 1}`, tekst }))
  let geschud = schud(items, rng)
  if (geschud.every((x, i) => x.id === items[i].id)) geschud = [...geschud.slice(1), geschud[0]]
  return { vorm: 'volgorde', items: geschud, juist: items.map((x) => x.id), vraag: `Zet de stappen van ${r.titel} in de juiste volgorde.`, uitleg: r.uitleg, sectie: r.sectie }
})

export const GENERATOREN: Generator[] = [
  cascadeMiddel, cascadeTekort, cascadeSpeler, middelEigenschap, situatie, test, neiging, plasmaSerum,
  bloedgroepOntvangen, bloedgroepCompatibel, bloedvolumeGen, hematocriet, hematopoese, fibrinolyse, antistolling, volgorde,
]

/**
 * `?instelling=<waarde>` (vanuit "maak een vergelijkbare vraag" bij oude examens) → welke generatoren.
 * Ook elke generatornaam (met of zonder `hemo-`) werkt.
 */
export const INSTELLINGEN: Record<string, string[]> = {
  cascade: ['hemo-cascade-middel', 'hemo-cascade-tekort', 'hemo-cascade-speler'],
  middel: ['hemo-middel-eigenschap', 'hemo-situatie', 'hemo-cascade-middel'],
  antitrombotica: ['hemo-middel-eigenschap', 'hemo-situatie', 'hemo-cascade-middel'],
  heparine: ['hemo-situatie', 'hemo-middel-eigenschap', 'hemo-antistolling'],
  aspirine: ['hemo-cascade-middel', 'hemo-middel-eigenschap', 'hemo-situatie'],
  situatie: ['hemo-situatie'],
  test: ['hemo-test'],
  stollingstest: ['hemo-test'],
  hemofilie: ['hemo-cascade-tekort', 'hemo-neiging', 'hemo-test'],
  trombose: ['hemo-neiging', 'hemo-antistolling'],
  neiging: ['hemo-neiging'],
  antistolling: ['hemo-antistolling', 'hemo-neiging'],
  bloedgroep: ['hemo-bloedgroep-ontvangen', 'hemo-bloedgroep-compatibel'],
  bloedgroepen: ['hemo-bloedgroep-ontvangen', 'hemo-bloedgroep-compatibel'],
  bloedcellen: ['hemo-bloedvolume', 'hemo-hematocriet', 'hemo-hematopoese', 'hemo-plasma-serum'],
  bloedvolume: ['hemo-bloedvolume'],
  hematocriet: ['hemo-hematocriet'],
  hematopoese: ['hemo-hematopoese'],
  reticulocytose: ['hemo-hematopoese'],
  plasma: ['hemo-plasma-serum'],
  serum: ['hemo-plasma-serum'],
  fibrinolyse: ['hemo-fibrinolyse'],
  'd-dimeren': ['hemo-fibrinolyse'],
  volgorde: ['hemo-volgorde'],
}

/** Generatoren voor een instelling (leeg of onbekend = alle). */
export function generatorenVoor(instelling: string | null | undefined): Generator[] {
  const w = (instelling ?? '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  if (!w) return GENERATOREN
  const namen = INSTELLINGEN[w] ?? [w, `hemo-${w}`]
  const lijst = GENERATOREN.filter((g) => namen.includes(g.naam))
  return lijst.length ? lijst : GENERATOREN
}
