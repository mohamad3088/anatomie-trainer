// Drempelkaarten. (1) Vaste drempels met een letterlijk citaat uit de samenvatting; de afleiders zijn bewust foute
// getallen in dezelfde eenheid. (2) Uit de ziektefiches: "welk cijfer hoort bij deze ziekte?", met de drempels van
// andere fiches als afleiders (alleen als ze niet ook in de eigen fiche staan).
import type { Rng } from '../../../lib/questions'
import { shuffle } from '../../../lib/questions'
import { docentVan } from '../inhoud'
import { sectieVan } from './bron'
import { plaatsVan, type FicheVol } from './casus'
import type { RekenGenerator } from './reken'
import type { Generator, GenOptie } from './types'

type Drempel = { id: string; nr: number; kop: string; vraag: string; antwoord: string; afleiders: [string, string, string]; citaat: string; uitleg?: string }

export const DREMPELS: Drempel[] = [
  { id: 'caecum', nr: 8, kop: 'Colonobstructie en de caecal blow-out', vraag: 'Bij een colonobstructie: vanaf welke diameter van het caecum moet je dringend ingrijpen?', antwoord: '> 11 cm', afleiders: ['> 6 cm', '> 8 cm', '> 15 cm'], citaat: '> 11 cm = dringend ingrijpen', uitleg: 'Wet van Laplace: het caecum heeft de grootste diameter en scheurt het eerst (caecal blow-out).' },
  { id: 'abces', nr: 8, kop: 'Onverwikkeld versus verwikkeld', vraag: 'Diverticulitis met een abces: vanaf welke grootte draineer je percutaan?', antwoord: '> 5 cm', afleiders: ['> 2 cm', '> 3 cm', '> 10 cm'], citaat: 'percutane drainage bij abces > 5 cm' },
  { id: 'saag', nr: 18, kop: 'Ascites', vraag: 'Welke SAAG betekent portale hypertensie?', antwoord: '≥ 1,1 g/dL (= 11 g/L)', afleiders: ['≥ 2,5 g/dL', '≥ 0,5 g/dL', '≥ 3,5 g/dL'], citaat: 'SAAG ≥ 1,1 g/dL (= 11 g/L) betekent 100% portale hypertensie' },
  { id: 'ascites-eiwit', nr: 18, kop: 'Ascites', vraag: 'Welke grens van het totaal eiwit in ascites scheidt laag van hoog eiwit?', antwoord: '2,5 g/dL', afleiders: ['1,1 g/dL', '0,5 g/dL', '5 g/dL'], citaat: 'Totaal eiwit ascites < 2,5 g/dL' },
  { id: 'ascites-volume', nr: 18, kop: 'Ascites', vraag: 'Vanaf welk volume is ascites klinisch zichtbaar?', antwoord: '± 1,5 L', afleiders: ['± 100 mL', '± 500 mL', '± 5 L'], citaat: 'pas zichtbaar vanaf ± 1,5 L' },
  { id: 'zout', nr: 18, kop: 'Ascites', vraag: 'Hoeveel zout per dag bij de behandeling van ascites?', antwoord: '2 g/dag', afleiders: ['0,5 g/dag', '5 g/dag', '8 g/dag'], citaat: 'Zoutrestrictie 2 g/dag' },
  { id: 'lipase', nr: 22, kop: 'Acute pancreatitis', vraag: 'Welke stijging van lipase of amylase telt als criterium voor acute pancreatitis?', antwoord: '> 3× ULN', afleiders: ['> 2× ULN', '> 5× ULN', '> 10× ULN'], citaat: 'lipase of amylase > 3× ULN' },
  { id: 'crp-panc', nr: 22, kop: 'Acute pancreatitis', vraag: 'Welk CRP bij opname voorspelt een ernstige acute pancreatitis?', antwoord: '> 150 mg/L', afleiders: ['> 10 mg/L', '> 50 mg/L', '> 500 mg/L'], citaat: 'CRP > 150 mg/L' },
  { id: 'hbsag', nr: 16, kop: 'Hepatitis B', vraag: 'Hoelang moet HBsAg positief blijven om van chronische hepatitis B te spreken?', antwoord: '> 6 maanden', afleiders: ['> 4 weken', '> 3 maanden', '> 2 jaar'], citaat: '> 6 maanden = chronisch' },
  { id: 'anti-hbs', nr: 16, kop: 'Hepatitis B', vraag: 'Vanaf welke anti-HBs-titer (ooit gemeten) ben je levenslang beschermd?', antwoord: '> 10', afleiders: ['> 1', '> 100', '> 1000'], citaat: 'ooit een anti-HBs-titer > 10 = levenslang beschermd', uitleg: 'Geen booster nodig (memory B-cellen).' },
  { id: 'bilirubine', nr: 16, kop: 'Begrippen', vraag: 'Vanaf welke waarde spreek je van hyperbilirubinemie?', antwoord: 'bilirubine > 1 mg/dL', afleiders: ['bilirubine > 0,3 mg/dL', 'bilirubine > 3 mg/dL', 'bilirubine > 10 mg/dL'], citaat: 'Hyperbilirubinemie: bilirubine > 1 mg/dL' },
  { id: 'hy', nr: 16, kop: 'Toxisch leverlijden en DILI', vraag: 'Wat is de wet van Hy (> 10% mortaliteit bij DILI)?', antwoord: 'transaminasen > 3× ULN plus bilirubine > 2× ULN', afleiders: ['transaminasen > 10× ULN plus bilirubine > 5× ULN', 'transaminasen > 2× ULN plus bilirubine > 1× ULN', 'transaminasen > 50× ULN met normaal bilirubine'], citaat: 'transaminasen > 3× ULN plus bilirubine > 2× ULN' },
  { id: 'bmi-40', nr: 12, kop: 'Indicaties en contra-indicaties', vraag: 'Vanaf welke BMI is er een indicatie voor bariatrische heelkunde zonder comorbiditeit?', antwoord: 'BMI ≥ 40', afleiders: ['BMI ≥ 30', 'BMI ≥ 35', 'BMI ≥ 50'], citaat: 'BMI ≥ 40: zonder comorbiditeit' },
  { id: 'galsteen', nr: 21, kop: 'Galstenen (cholecystolithiase)', vraag: 'Asymptomatische galstenen behandel je niet, behalve bij een porseleingalblaas of stenen van …', antwoord: '> 2 cm', afleiders: ['> 5 mm', '> 1 cm', '> 4 cm'], citaat: 'behalve stenen > 2 cm en een porseleingalblaas' },
  { id: 'whirl', nr: 15, kop: 'Colon', vraag: 'Hoeveel draaiing moet je minstens zien voor een whirl sign op CT?', antwoord: '360°', afleiders: ['90°', '180°', '720°'], citaat: 'whirl sign, minstens 360° draaiing' },
  { id: 'a-froid', nr: 8, kop: 'Onverwikkeld versus verwikkeld', vraag: 'Na een Hinchey 2-diverticulitis: wanneer volgt de sigmoïdresectie à froid?', antwoord: 'na 6–8 weken', afleiders: ['na 3–4 dagen', 'na 1–2 weken', 'na 6 maanden'], citaat: 'later sigmoïdresectie à froid (6–8 weken)' },
]

export const drempelGeneratoren: RekenGenerator[] = DREMPELS.map((d) => {
  const sectie = sectieVan(d.nr, d.kop)
  return {
    id: `drempel:${d.id}`, naam: `Drempel: ${d.vraag}`, nr: d.nr, docent: docentVan(d.nr), vaardigheid: 'getal', concept: sectie, fiche: '', sectie, beeld: false,
    citaten: [{ sectie, tekst: d.citaat }],
    maak: (rng: Rng) => ({
      gen: `drempel:${d.id}`, titel: 'Drempel', elementen: [], vraag: d.vraag, sectie, bron: `Samenvatting H${d.nr}, “${d.kop}”`,
      opties: shuffle([{ id: 'juist', tekst: d.antwoord, juist: true, waarom: 'Zo staat het in de samenvatting.' }, ...d.afleiders.map((a, i) => ({ id: `fout${i}`, tekst: a, juist: false, waarom: `De drempel is ${d.antwoord}.` }))], rng),
      uitleg: `“${d.citaat}”${d.uitleg ? ` ${d.uitleg}` : ''}`,
    }),
  }
})

const heeftGetal = (t: string) => /\d/.test(t)
const sleutel = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/** per fiche met drempels: welk cijfer hoort bij deze ziekte? */
export function ficheDrempelGeneratoren(fiches: FicheVol[]): Generator[] {
  const alle = fiches.flatMap((f) => (f.drempels ?? []).filter(heeftGetal).map((tekst) => ({ f, tekst })))
  const uit: Generator[] = []
  for (const f of fiches) {
    const eigen = (f.drempels ?? []).filter(heeftGetal)
    if (!eigen.length) continue
    const json = sleutel(JSON.stringify(f))
    const vreemd = alle.filter((x) => x.f.id !== f.id && !json.includes(sleutel(x.tekst)))
    if (vreemd.length < 3) continue
    const { nr, docent, sectie } = plaatsVan(f)
    uit.push({
      id: `fdrempel:${f.id}`, naam: `Cijfers bij ${f.naam}`, nr, docent, vaardigheid: 'getal', concept: f.id, fiche: f.id, sectie, beeld: false,
      maak: (rng) => {
        const doel = eigen[Math.floor(rng() * eigen.length)]
        // afleiders bij voorkeur van buiten de familie: verwante ziekten delen vaak een drempel (koorts, leukocytose)
        const verwant = (x: (typeof vreemd)[number]) => x.f.familie.some((y) => f.familie.includes(y))
        const ver = shuffle(vreemd.filter((x) => !verwant(x)), rng)
        const dicht = shuffle(vreemd.filter(verwant), rng)
        const gekozen: typeof vreemd = []
        for (const x of [...ver, ...dicht]) if (gekozen.length < 3 && !gekozen.some((y) => y.f.id === x.f.id || sleutel(y.tekst) === sleutel(x.tekst))) gekozen.push(x)
        const opties: GenOptie[] = [
          { id: `fd:${f.id}`, tekst: doel, juist: true, waarom: `Staat in de fiche ${f.naam}.` },
          ...gekozen.map((x) => ({ id: `fd:${x.f.id}`, tekst: x.tekst, juist: false, waarom: `Dit hoort bij ${x.f.naam}.` })),
        ]
        return { gen: `fdrempel:${f.id}`, titel: 'Cijfers', elementen: [], vraag: `Welk cijfer hoort bij ${f.naam}?`, opties: shuffle(opties, rng), uitleg: `Cijfers bij ${f.naam}: ${eigen.join(' · ')}`, sectie, bron: `Ziektefiche “${f.naam}” (${f.bron})` }
      },
    })
  }
  return uit
}
