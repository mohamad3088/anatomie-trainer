// Rekenen en interpreteren. Alleen drempels die in de samenvatting staan; elke generator draagt de citaten
// waarop hij steunt (gen.test.ts kijkt na dat ze letterlijk in de sectie staan). Waarden dicht bij een drempel
// worden nooit getrokken, zodat het juiste antwoord nooit van afronding afhangt.
import type { Rng } from '../../../lib/questions'
import { shuffle } from '../../../lib/questions'
import { docentVan } from '../inhoud'
import type { Vaardigheid } from '../types'
import { sectieVan } from './bron'
import { kies, komma, tussen, tussen1, type Element, type GenOptie, type Generator, type Opgave } from './types'

export type Citaat = { sectie: string; tekst: string }
export type RekenGenerator = Generator & { citaten: Citaat[] }

function gen(o: { id: string; naam: string; nr: number; kop: string; vaardigheid: Vaardigheid; concept?: string; fiche?: string; citaten: [number, string, string][]; maak: (rng: Rng, sectie: string) => Omit<Opgave, 'gen' | 'sectie' | 'bron'> }): RekenGenerator {
  const sectie = sectieVan(o.nr, o.kop)
  return {
    id: `reken:${o.id}`, naam: o.naam, nr: o.nr, docent: docentVan(o.nr), vaardigheid: o.vaardigheid, concept: o.concept ?? sectie, fiche: o.fiche ?? '', sectie, beeld: false,
    citaten: o.citaten.map(([h, kop, tekst]) => ({ sectie: sectieVan(h, kop), tekst })),
    maak: (rng) => ({ ...o.maak(rng, sectie), gen: `reken:${o.id}`, sectie, bron: `Samenvatting H${o.nr}, “${o.kop}”` }),
  }
}
const opt = (id: string, tekst: string, juist: boolean, waarom: string): GenOptie => ({ id, tekst, juist, waarom })

// ---------- SAAG × eiwit (H18 Ascites) ----------
export type SaagKwadrant = 'cirrose' | 'posthepatisch' | 'nefrotisch' | 'exsudaat'
export const SAAG_LABEL: Record<SaagKwadrant, string> = {
  cirrose: 'Cirrose (hepatisch of prehepatisch)',
  posthepatisch: 'Rechterhartfalen, Budd-Chiari of pericarditis constrictiva (posthepatisch)',
  nefrotisch: 'Nefrotisch syndroom of eiwitverliezende enteropathie',
  exsudaat: 'Peritoneale carcinomatose, pancreatische ascites of peritoneale tuberculose',
}
/** de tabel uit H18: SAAG ≥ 1,1 g/dL = portale hypertensie; totaal eiwit ascites grens 2,5 g/dL */
export const saagKwadrant = (saag: number, eiwit: number): SaagKwadrant => (saag >= 1.1 ? (eiwit < 2.5 ? 'cirrose' : 'posthepatisch') : eiwit < 2.5 ? 'nefrotisch' : 'exsudaat')

export const saag = gen({
  id: 'saag', naam: 'Ascites: SAAG en eiwit', nr: 18, kop: 'Ascites', vaardigheid: 'getal', fiche: 'ascites-cirrose',
  citaten: [
    [18, 'Ascites', 'SAAG ≥ 1,1 g/dL (= 11 g/L) betekent 100% portale hypertensie'],
    [18, 'Ascites', 'Totaal eiwit ascites < 2,5 g/dL'],
    [18, 'Ascites', 'SAAG = albumine serum − albumine ascites'],
  ],
  maak: (rng) => {
    const hoog = rng() < 0.5
    const veelEiwit = rng() < 0.5
    // in tienden van g/dL rekenen: geen kommafouten
    const serum = tussen(25, 42, rng)
    const gradient = hoog ? tussen(13, Math.min(24, serum - 3), rng) : tussen(2, 9, rng)
    const ascites = serum - gradient
    const eiwit = veelEiwit ? tussen(28, 45, rng) : tussen(8, 22, rng)
    const gL = rng() < 0.3
    const toon = (t: number) => (gL ? `${t} g/L` : `${komma(t / 10)} g/dL`)
    const k = saagKwadrant(gradient / 10, eiwit / 10)
    const elementen: Element[] = [
      { tekst: 'Patiënt met nieuwe ascites; diagnostische paracentese' },
      { tekst: `Albumine serum ${toon(serum)}`, beslissend: true, uitleg: 'eerste term van de SAAG' },
      { tekst: `Albumine ascites ${toon(ascites)}`, beslissend: true, uitleg: `SAAG = ${toon(serum)} − ${toon(ascites)} = ${toon(gradient)}: ${gradient >= 11 ? '≥ 1,1 g/dL, dus portale hypertensie' : '< 1,1 g/dL, dus geen portale hypertensie'}` },
      { tekst: `Totaal eiwit ascites ${toon(eiwit)}`, beslissend: true, uitleg: eiwit < 25 ? 'laag eiwit (< 2,5 g/dL)' : 'hoog eiwit (≥ 2,5 g/dL)' },
    ]
    const waarom = (x: SaagKwadrant) => {
      const s = x === 'cirrose' || x === 'posthepatisch' ? 'SAAG ≥ 1,1' : 'SAAG < 1,1'
      const e = x === 'cirrose' || x === 'nefrotisch' ? 'eiwit < 2,5' : 'eiwit ≥ 2,5'
      return x === k ? `Past: ${s} en ${e} g/dL.` : `Hoort bij ${s} en ${e} g/dL; hier is de SAAG ${toon(gradient)} en het eiwit ${toon(eiwit)}.`
    }
    return {
      titel: 'Rekenen: ascites', elementen, vraag: 'Welke oorzaak past bij deze ascites?',
      opties: shuffle((Object.keys(SAAG_LABEL) as SaagKwadrant[]).map((x) => opt(`saag:${x}`, SAAG_LABEL[x], x === k, waarom(x))), rng),
      uitleg: `SAAG = albumine serum − albumine ascites = ${toon(gradient)}${gL ? ` (= ${komma(gradient / 10)} g/dL)` : ''}. ${gradient >= 11 ? 'Portale hypertensie' : 'Geen portale hypertensie'}; eiwit ${eiwit < 25 ? 'laag' : 'hoog'}. Let op de eenheden: 1,1 g/dL = 11 g/L.`,
    }
  },
})

// ---------- type icterus (H16 Icterus) ----------
export type IcterusType = 'prehepatisch' | 'gilbert' | 'hepatisch-post' | 'posthepatisch'
export const ICTERUS_LABEL: Record<IcterusType, string> = {
  prehepatisch: 'Prehepatisch (premicrosomaal): hemolyse',
  gilbert: 'Hepatisch premicrosomaal: syndroom van Gilbert',
  'hepatisch-post': 'Hepatisch postmicrosomaal (hepatitis of intrahepatische cholestase)',
  posthepatisch: 'Posthepatisch: obstructie van de galwegen',
}
/** dominante component → pre/post; hemolysetekens; gedilateerde galwegen → posthepatisch */
export function icterusType(totaal: number, direct: number, hemolyse: boolean, gedilateerd: boolean): IcterusType {
  const post = direct > totaal - direct
  if (!post) return hemolyse ? 'prehepatisch' : 'gilbert'
  return gedilateerd ? 'posthepatisch' : 'hepatisch-post'
}
export const icterus = gen({
  id: 'icterus', naam: 'Type icterus', nr: 16, kop: 'Differentieel-diagnostische aanpak', vaardigheid: 'getal',
  citaten: [
    [16, 'Begrippen', 'direct bilirubine = geconjugeerd, indirect = ongeconjugeerd'],
    [16, 'Begrippen', 'Neem bij twijfel altijd de dominante component'],
    [16, 'Differentieel-diagnostische aanpak', 'Heldere urine → premicrosomaal'],
    [16, 'Differentieel-diagnostische aanpak', 'met laag Hb, hoog LDH, bleek-gele patiënt → hemolyse'],
    [16, 'Differentieel-diagnostische aanpak', 'enkel bij posthepatische obstructie zie je gedilateerde galwegen'],
  ],
  maak: (rng) => {
    const doel = kies(Object.keys(ICTERUS_LABEL) as IcterusType[], rng)
    const pre = doel === 'prehepatisch' || doel === 'gilbert'
    const totaal = pre ? tussen(20, 50, rng) : tussen(40, 150, rng) // tienden mg/dL
    const direct = pre ? Math.round(totaal * tussen1(0.05, 0.2, rng)) : Math.round(totaal * tussen1(0.65, 0.9, rng))
    const hemolyse = doel === 'prehepatisch'
    const gedilateerd = doel === 'posthepatisch'
    const elementen: Element[] = [
      { tekst: 'Patiënt met icterus' },
      { tekst: `Urine: ${pre ? 'helder, normale kleur' : 'donker (“ice tea”)'}`, beslissend: true, uitleg: pre ? 'heldere urine: premicrosomaal (ongeconjugeerd bilirubine is aan albumine gebonden, niet in de urine)' : 'donkere urine: postmicrosomaal (geconjugeerd bilirubine is wateroplosbaar)' },
      { tekst: `Totaal bilirubine ${komma(totaal / 10)} mg/dL, direct ${komma(direct / 10)} mg/dL`, beslissend: true, uitleg: `indirect = ${komma((totaal - direct) / 10)}: de ${direct > totaal - direct ? 'directe (geconjugeerde)' : 'indirecte (ongeconjugeerde)'} component domineert` },
      { tekst: hemolyse ? 'Hb verlaagd, LDH verhoogd' : 'Hb en LDH normaal', beslissend: pre, uitleg: pre ? (hemolyse ? 'hemolyse: te veel aanbod' : 'geen hemolyse: bij een gezonde patiënt meestal Gilbert') : undefined },
      { tekst: `Echografie: ${gedilateerd ? 'intra- en extrahepatische galwegdilatatie' : 'geen gedilateerde galwegen'}`, beslissend: !pre, uitleg: !pre ? (gedilateerd ? 'gedilateerde galwegen: posthepatische obstructie' : 'geen dilatatie: de oorzaak ligt in de lever') : undefined },
    ]
    const k = icterusType(totaal, direct, hemolyse, gedilateerd)
    return {
      titel: 'Interpreteren: icterus', elementen, vraag: 'Welk type icterus is dit?',
      opties: shuffle((Object.keys(ICTERUS_LABEL) as IcterusType[]).map((x) => opt(`icterus:${x}`, ICTERUS_LABEL[x], x === k, x === k ? 'Past bij urine, dominante component en echo.' : `Past niet: ${x === 'prehepatisch' || x === 'gilbert' ? 'dan domineert het indirecte bilirubine en is de urine helder' : 'dan domineert het directe bilirubine en is de urine donker'}${x === 'posthepatisch' ? ', met gedilateerde galwegen' : x === 'prehepatisch' ? ', met hemolysetekens' : ''}.`)), rng),
      uitleg: 'Stap 1: kleur van urine en stoelgang (helder = premicrosomaal, donker = postmicrosomaal). Stap 2: groepsdiagnose met labo (hemolyse of Gilbert; hepatitis of cholestase). Stap 3: echografie bij iedereen: gedilateerde galwegen enkel bij posthepatische obstructie.',
    }
  },
})

// ---------- HBV-serologie (H16 Hepatitis B, H17 Hepatitis B) ----------
export type HbvScenario = 'naief' | 'gevaccineerd' | 'acuut' | 'genezen' | 'chronisch'
export const HBV_LABEL: Record<HbvScenario, string> = { naief: 'Naïef (nooit contact, niet gevaccineerd)', gevaccineerd: 'Gevaccineerd', acuut: 'Acute hepatitis B', genezen: 'Genezen (immuun na infectie)', chronisch: 'Chronische hepatitis B' }
type Hbv = { hbsag: string; antiHbs: string; igm: string; igg: string; hbeag: string; dna: string; alt: string }
/** de tabel uit H16 (naïef, gevaccineerd, acuut, genezen) en de definitie van chronisch uit H17 */
export const HBV_PROFIEL: Record<HbvScenario, (rng: Rng) => Hbv> = {
  naief: () => ({ hbsag: '−', antiHbs: '−', igm: '−', igg: '−', hbeag: '−', dna: '−', alt: 'normaal' }),
  gevaccineerd: () => ({ hbsag: '−', antiHbs: '+', igm: '−', igg: '−', hbeag: '−', dna: '−', alt: 'normaal' }),
  acuut: () => ({ hbsag: '+', antiHbs: '−', igm: '+', igg: '−', hbeag: '+', dna: 'hoog', alt: '↑' }),
  genezen: () => ({ hbsag: '−', antiHbs: '+', igm: '−', igg: '+', hbeag: '− (anti-HBe +)', dna: '−', alt: 'normaal' }),
  chronisch: (rng) => (rng() < 0.5 ? { hbsag: '+ (al > 6 maanden)', antiHbs: '−', igm: '−', igg: '+', hbeag: '+', dna: 'hoog', alt: '↑' } : { hbsag: '+ (al > 6 maanden)', antiHbs: '−', igm: '−', igg: '+', hbeag: '− (anti-HBe +)', dna: 'laag', alt: 'normaal' }),
}
export function hbvScenario(h: Hbv): HbvScenario {
  if (h.hbsag.startsWith('+')) return h.igm === '+' ? 'acuut' : 'chronisch'
  if (h.antiHbs === '+') return h.igg === '+' ? 'genezen' : 'gevaccineerd'
  return 'naief'
}
export const hbv = gen({
  id: 'hbv', naam: 'HBV-serologie', nr: 16, kop: 'Hepatitis B', vaardigheid: 'getal', fiche: 'hepatitis-b-acuut',
  citaten: [
    [16, 'Hepatitis B', 'Anti-HBs: immuniteit (na genezing of vaccinatie)'],
    [16, 'Hepatitis B', 'Anti-HBc: contact met het hele virus (niet na vaccinatie): IgM = recent, IgG = oud, levenslang'],
    [16, 'Hepatitis B', 'HBsAg: vroegste en sterkste merker van infectie; > 6 maanden = chronisch'],
    [17, 'Hepatitis B', 'chronische HBV = HBsAg+ > 6 maanden, anti-HBc IgG (geen IgM meer)'],
  ],
  maak: (rng) => {
    const doel = kies(Object.keys(HBV_LABEL) as HbvScenario[], rng)
    const h = HBV_PROFIEL[doel](rng)
    const k = hbvScenario(h)
    const sleutel: Record<HbvScenario, (keyof Hbv)[]> = { naief: ['antiHbs', 'igg'], gevaccineerd: ['antiHbs', 'igg'], acuut: ['hbsag', 'igm'], genezen: ['hbsag', 'antiHbs', 'igg'], chronisch: ['hbsag', 'igm'] }
    const uitleg: Record<keyof Hbv, string> = {
      hbsag: h.hbsag.startsWith('+') ? (h.hbsag.includes('6') ? 'HBsAg > 6 maanden: chronisch' : 'HBsAg+: actieve infectie') : 'HBsAg−: geen actieve infectie',
      antiHbs: h.antiHbs === '+' ? 'anti-HBs: immuniteit' : 'geen anti-HBs: niet immuun',
      igm: h.igm === '+' ? 'anti-HBc IgM: recent contact' : 'geen IgM: geen recente infectie',
      igg: h.igg === '+' ? 'anti-HBc IgG: ooit contact met het hele virus' : 'geen anti-HBc: nooit contact met het virus (vaccin geeft geen anti-HBc)',
      hbeag: '', dna: '', alt: '',
    }
    const rij = (k2: keyof Hbv, naam: string): Element => ({ tekst: `${naam}: ${h[k2]}`, beslissend: sleutel[k].includes(k2), uitleg: sleutel[k].includes(k2) ? uitleg[k2] : undefined })
    return {
      titel: 'Interpreteren: HBV-serologie',
      elementen: [rij('hbsag', 'HBsAg'), rij('antiHbs', 'Anti-HBs'), rij('igm', 'Anti-HBc IgM'), rij('igg', 'Anti-HBc IgG'), rij('hbeag', 'HBeAg'), rij('dna', 'HBV-DNA'), rij('alt', 'ALT')],
      vraag: 'Welk scenario past bij deze serologie?',
      opties: shuffle((Object.keys(HBV_LABEL) as HbvScenario[]).map((x) => opt(`hbv:${x}`, HBV_LABEL[x], x === k, x === k ? 'Past bij de doorslaggevende merkers.' : ({ naief: 'Naïef: alles negatief.', gevaccineerd: 'Gevaccineerd: enkel anti-HBs, géén anti-HBc.', acuut: 'Acuut: HBsAg+ met anti-HBc IgM.', genezen: 'Genezen: HBsAg−, anti-HBs+ en anti-HBc IgG+.', chronisch: 'Chronisch: HBsAg+ > 6 maanden, anti-HBc IgG zonder IgM.' } as Record<HbvScenario, string>)[x])), rng),
      uitleg: 'HBsAg = infectie (> 6 maanden = chronisch); anti-HBs = immuniteit; anti-HBc = contact met het hele virus (IgM recent, IgG oud), nooit na vaccinatie.',
    }
  },
})

// ---------- transaminasenpatroon (H16 Definitie en ernst) ----------
export type LeverPatroon = 'toxisch' | 'viraal' | 'alcohol'
export const LEVER_LABEL: Record<LeverPatroon, string> = { toxisch: 'Toxisch, ischemisch of auto-immuun (AIH)', viraal: 'Virale hepatitis', alcohol: 'Alcoholische hepatitis' }
export const leverPatroon = (veelvoud: number): LeverPatroon => (veelvoud >= 50 ? 'toxisch' : veelvoud > 5 ? 'viraal' : 'alcohol')
export const transaminasen = gen({
  id: 'transaminasen', naam: 'Patroon van de transaminasen', nr: 16, kop: 'Definitie en ernst', vaardigheid: 'getal',
  citaten: [[16, 'Definitie en ernst', '50–100×'], [16, 'Definitie en ernst', '2–5× (< 300 U/L)'], [16, 'Definitie en ernst', 'Toxisch, ischemisch, AIH']],
  maak: (rng) => {
    const doel = kies(Object.keys(LEVER_LABEL) as LeverPatroon[], rng)
    // veilige veelvouden, ver van de grenzen 5 en 50
    const veelvoud = doel === 'toxisch' ? tussen(60, 100, rng) : doel === 'viraal' ? tussen(10, 40, rng) : tussen(2, 4, rng)
    const alt = veelvoud * 40
    const k = leverPatroon(veelvoud)
    return {
      titel: 'Interpreteren: levertesten',
      elementen: [
        { tekst: 'Acute hepatitis met icterus' },
        { tekst: `ALT ${alt} U/L (bovengrens 40 U/L)`, beslissend: true, uitleg: `${veelvoud}× de bovengrens` },
      ],
      vraag: 'Bij welk patroon past deze stijging van de transaminasen het best?',
      opties: shuffle((Object.keys(LEVER_LABEL) as LeverPatroon[]).map((x) => opt(`lever:${x}`, LEVER_LABEL[x], x === k, ({ toxisch: '50–100× de bovengrens.', viraal: '5–50× de bovengrens.', alcohol: '2–5× de bovengrens (< 300 U/L).' } as Record<LeverPatroon, string>)[x])), rng),
      uitleg: 'Geen exacte waarden kennen, wel redeneren: toxisch/ischemisch/AIH 50–100×, viraal 5–50×, alcoholisch 2–5× (< 300 U/L).',
    }
  },
})

// ---------- BMI en bariatrie (H12 Indicaties en contra-indicaties) ----------
export type BariUitkomst = 'indicatie' | 'bmi-laag' | 'comorb' | 'contra'
export const BARI_LABEL: Record<BariUitkomst, string> = {
  indicatie: 'Indicatie voor bariatrische heelkunde',
  'bmi-laag': 'Geen indicatie: de BMI is te laag',
  comorb: 'Geen indicatie: deze comorbiditeit telt niet mee',
  contra: 'Geen ingreep: contra-indicatie',
}
const ERKEND = ['aangetoonde type 2-diabetes', 'therapieresistente hypertensie (1 jaar tripeltherapie)', 'aangetoonde slaapapneu (OSAS)']
const NIET_ERKEND = ['kniepijn; wacht op een knieprothese']
export function bariUitkomst(bmi: number, erkend: boolean, contra: boolean): BariUitkomst {
  if (bmi < 35) return 'bmi-laag'
  if (bmi < 40 && !erkend) return 'comorb'
  return contra ? 'contra' : 'indicatie'
}
export const bmi = gen({
  id: 'bmi', naam: 'BMI en indicatie bariatrie', nr: 12, kop: 'Indicaties en contra-indicaties', vaardigheid: 'getal',
  citaten: [
    [12, 'Indicaties en contra-indicaties', 'BMI ≥ 40: zonder comorbiditeit'],
    [12, 'Indicaties en contra-indicaties', 'BMI 35–40 met één van: aangetoonde type 2-diabetes, therapieresistente hypertensie (1 jaar tripeltherapie), aangetoonde slaapapneu (OSAS)'],
    [12, 'Indicaties en contra-indicaties', 'Ik heb kniepijn en moet een knieprothese krijgen'],
    [12, 'Indicaties en contra-indicaties', 'Contra-indicaties: extremen van leeftijd (> 70'],
  ],
  maak: (rng) => {
    const doel = kies(Object.keys(BARI_LABEL) as BariUitkomst[], rng)
    const lengte = tussen(155, 192, rng) / 100
    // BMI ver van 35 en 40 houden
    const doelBmi = doel === 'bmi-laag' ? tussen1(30.5, 34.2, rng) : doel === 'comorb' ? tussen1(35.8, 39.2, rng) : doel === 'contra' ? tussen1(41, 48, rng) : rng() < 0.5 ? tussen1(40.8, 50, rng) : tussen1(35.8, 39.2, rng)
    const gewicht = Math.round(doelBmi * lengte * lengte)
    const echt = gewicht / (lengte * lengte)
    const erkend = doel === 'comorb' ? false : doel === 'indicatie' && echt < 40 ? true : rng() < 0.5
    const comorb = erkend ? kies(ERKEND, rng) : doel === 'comorb' || rng() < 0.5 ? kies(NIET_ERKEND, rng) : 'geen comorbiditeit'
    const contraReden = doel === 'contra' ? kies(['leeftijd', 'cirrose'] as const, rng) : null
    const leeftijd = contraReden === 'leeftijd' ? tussen(72, 79, rng) : tussen(25, 60, rng)
    const k = bariUitkomst(echt, erkend, contraReden !== null)
    const elementen: Element[] = [
      { tekst: `Leeftijd ${leeftijd} jaar`, beslissend: contraReden === 'leeftijd', uitleg: contraReden === 'leeftijd' ? 'ouder dan 70: contra-indicatie' : undefined },
      { tekst: `Lengte ${komma(lengte, 2)} m, gewicht ${gewicht} kg`, beslissend: true, uitleg: `BMI = ${gewicht} / ${komma(lengte, 2)}² = ${komma(echt)} kg/m²` },
      { tekst: `Comorbiditeit: ${comorb}`, beslissend: echt >= 35 && echt < 40, uitleg: echt >= 35 && echt < 40 ? (erkend ? 'erkende comorbiditeit bij BMI 35–40' : 'telt niet mee voor de RIZIV-conventie') : undefined },
      ...(contraReden === 'cirrose' ? [{ tekst: 'Gekende levercirrose met portale hypertensie', beslissend: true, uitleg: 'levercirrose: contra-indicatie' }] : []),
      { tekst: 'Een jaar opgevolgd dieet zonder resultaat; het multidisciplinair consult is rond' },
    ]
    return {
      titel: 'Rekenen: BMI', elementen, vraag: 'Wat is het besluit?',
      opties: shuffle((Object.keys(BARI_LABEL) as BariUitkomst[]).map((x) => opt(`bari:${x}`, BARI_LABEL[x], x === k, ({ indicatie: 'BMI ≥ 40, of 35–40 met type 2-diabetes, therapieresistente hypertensie of OSAS.', 'bmi-laag': 'Onder BMI 35 is er nooit een indicatie.', comorb: 'Bij BMI 35–40 tellen alleen type 2-diabetes, therapieresistente hypertensie en OSAS.', contra: 'Contra-indicaties: leeftijd > 70, levercirrose, gevorderd orgaanfalen, psychiatrische aandoeningen.' } as Record<BariUitkomst, string>)[x])), rng),
      uitleg: `BMI = gewicht / lengte² = ${komma(echt)}.`,
    }
  },
})

// ---------- acute pancreatitis: diagnose en ernst (H22) ----------
export type PancUitkomst = 'geen' | 'mild' | 'ernstig'
export const PANC_LABEL: Record<PancUitkomst, string> = { geen: 'Nog geen diagnose acute pancreatitis (minder dan 2 van de 3 criteria)', mild: 'Acute pancreatitis, mild', ernstig: 'Acute pancreatitis, ernstig' }
export function pancUitkomst(pijn: boolean, lipaseX: number, beeld: boolean, orgaanfalen: boolean, lokaal: boolean): PancUitkomst {
  const n = Number(pijn) + Number(lipaseX > 3) + Number(beeld)
  if (n < 2) return 'geen'
  return orgaanfalen || lokaal ? 'ernstig' : 'mild'
}
export const pancreatitis = gen({
  id: 'pancreatitis', naam: 'Acute pancreatitis: criteria en ernst', nr: 22, kop: 'Acute pancreatitis', vaardigheid: 'getal', fiche: 'acute-pancreatitis',
  citaten: [
    [22, 'Acute pancreatitis', 'Diagnose: 2 van de 3 criteria'],
    [22, 'Acute pancreatitis', 'lipase of amylase > 3× ULN'],
    [22, 'Acute pancreatitis', 'Geen orgaanfalen, geen lokale complicaties'],
  ],
  maak: (rng) => {
    const doel = kies(Object.keys(PANC_LABEL) as PancUitkomst[], rng)
    let pijn = true, beeld = true, lipaseX = tussen(4, 12, rng)
    if (doel === 'geen') {
      const welke = tussen(0, 2, rng) // één criterium dat er wel is
      pijn = welke === 0; beeld = welke === 2; lipaseX = welke === 1 ? tussen(4, 12, rng) : tussen1(1.2, 2.4, rng)
    } else {
      const weg = tussen(0, 3, rng) // 3 = alle drie aanwezig
      if (weg === 0) pijn = false
      if (weg === 1) lipaseX = tussen1(1.2, 2.4, rng)
      if (weg === 2) beeld = false
    }
    const orgaanfalen = doel === 'ernstig' && (rng() < 0.6 || !beeld)
    const lokaal = doel === 'ernstig' && beeld && !orgaanfalen
    const k = pancUitkomst(pijn, lipaseX, beeld, orgaanfalen, lokaal)
    const ernstigUitleg = orgaanfalen ? 'orgaanfalen: ernstig' : lokaal ? 'lokale complicatie: ernstig' : 'geen orgaanfalen, geen lokale complicaties: mild'
    const elementen: Element[] = [
      { tekst: pijn ? 'Hevige, persisterende epigastrische pijn die naar de rug uitstraalt' : 'Vage bovenbuiklast zonder typische pijn', beslissend: true, uitleg: pijn ? 'criterium 1: typische pijn' : 'geen typische pijn' },
      { tekst: `Lipase ${komma(lipaseX)}× de bovengrens`, beslissend: true, uitleg: lipaseX > 3 ? 'criterium 2: > 3× ULN' : 'niet > 3× ULN: telt niet' },
      { tekst: `CT na 72 uur: ${beeld ? (lokaal ? 'pancreatitis met een acute necrotische collectie' : 'oedemateuze pancreatitis') : 'geen afwijkingen aan de pancreas'}`, beslissend: true, uitleg: beeld ? `criterium 3: beeldvorming${lokaal ? '; de collectie is een lokale complicatie' : ''}` : 'beeldvorming negatief' },
      ...(k === 'geen' ? [] : [{ tekst: orgaanfalen ? 'Respiratoir falen dat langer dan 48 uur aanhoudt' : 'Geen orgaanfalen', beslissend: true, uitleg: ernstigUitleg }]),
    ]
    return {
      titel: 'Interpreteren: pancreatitis', elementen, vraag: 'Wat is het besluit?',
      opties: shuffle((Object.keys(PANC_LABEL) as PancUitkomst[]).map((x) => opt(`panc:${x}`, PANC_LABEL[x], x === k, ({ geen: 'Diagnose vraagt 2 van de 3: typische pijn, lipase/amylase > 3× ULN, beeldvorming.', mild: 'Mild: geen orgaanfalen en geen lokale complicaties.', ernstig: 'Ernstig: orgaanfalen en/of lokale complicaties.' } as Record<PancUitkomst, string>)[x])), rng),
      uitleg: 'Diagnose: 2 van de 3 criteria (pijn, lipase of amylase > 3× ULN, beeldvorming). Atlanta: mild = geen orgaanfalen en geen lokale complicaties; ernstig = orgaanfalen (> 48 u = nog erger) en/of lokale complicaties.',
    }
  },
})

// ---------- diverticulitis: abces en Hinchey (H8) ----------
export type HincheyBeleid = 'ab' | 'drain' | 'hartmann'
export const HINCHEY_LABEL: Record<HincheyBeleid, string> = { ab: 'Antibiotica', drain: 'Antibiotica IV en percutane drainage', hartmann: 'Urgente heelkunde: Hartmann' }
export const hincheyBeleid = (abcesCm: number | null, fecaal: boolean): HincheyBeleid => (fecaal ? 'hartmann' : abcesCm !== null && abcesCm > 5 ? 'drain' : 'ab')
export const abces = gen({
  id: 'abces', naam: 'Diverticulitis: abcesgrootte en Hinchey', nr: 8, kop: 'Onverwikkeld versus verwikkeld', vaardigheid: 'getal',
  citaten: [
    [8, 'Onverwikkeld versus verwikkeld', 'percutane drainage bij abces > 5 cm'],
    [8, 'Onverwikkeld versus verwikkeld', 'Kleine pericolische/mesenteriale flegmone of abces'],
    [8, 'Onverwikkeld versus verwikkeld', 'Urgente heelkunde: Hartmann'],
  ],
  maak: (rng) => {
    const doel = kies(Object.keys(HINCHEY_LABEL) as HincheyBeleid[], rng)
    const cm = doel === 'ab' ? tussen(1, 4, rng) : doel === 'drain' ? tussen(6, 9, rng) : null
    const fecaal = doel === 'hartmann'
    const k = hincheyBeleid(cm, fecaal)
    return {
      titel: 'Interpreteren: diverticulitis',
      elementen: [
        { tekst: 'Koorts en pijn links onder; CT: wandverdikking van het sigmoïd met vetinfiltratie' },
        fecaal
          ? { tekst: 'Veralgemeende peritonitis met fecaal materiaal in de buik', beslissend: true, uitleg: 'fecale peritonitis = Hinchey 4' }
          : { tekst: `${cm! > 5 ? 'Pelvisch' : 'Pericolisch'} abces van ${cm} cm`, beslissend: true, uitleg: cm! > 5 ? 'groter abces (> 5 cm): Hinchey 2' : 'klein abces: Hinchey 1' },
      ],
      vraag: 'Wat is het beleid?',
      opties: shuffle((Object.keys(HINCHEY_LABEL) as HincheyBeleid[]).map((x) => opt(`hinchey:${x}`, HINCHEY_LABEL[x], x === k, ({ ab: 'Hinchey 1: kleine flegmone of abces.', drain: 'Hinchey 2: abces > 5 cm.', hartmann: 'Hinchey 4: fecale peritonitis.' } as Record<HincheyBeleid, string>)[x])), rng),
      uitleg: 'Hinchey 1 klein abces: antibiotica. Hinchey 2 groter abces: antibiotica IV + percutane drainage bij abces > 5 cm. Hinchey 4 fecale peritonitis: Hartmann.',
    }
  },
})

export const REKEN: RekenGenerator[] = [saag, icterus, hbv, transaminasen, bmi, pancreatitis, abces]
