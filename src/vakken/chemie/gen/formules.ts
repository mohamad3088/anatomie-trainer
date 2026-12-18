// "Welke formule (of aanname) heb je nodig?" uit FORMULES.json (inhoud/formules.json), per hoofdstuk.
// Drie vormen: formule bij een situatie, aanname bij een formule, en wat je op het examen krijgt
// (alleen de bufferformule en de kookpuntsverhoging, plus het periodiek systeem).
// Generiek per hoofdstuk: H1–H5 kunnen later met `formuleGenerator('CH<n>', …)` mee.
import type { Rng } from '../../../lib/questions'
import { FORMULES, type Formule } from '../bank'
import { HOOFDSTUKKEN } from '../inhoud'
import type { ChemHoofdstuk as Hoofdstuk, Opgave } from '../types'
import { kans, kies, metHerkansing, neem, redeneringen, rubriek, tekstOpties, type Generator } from './basis'

const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9à-ÿ]+/g, ' ').trim()

/** Sectie van een formule: de eerste bronkop die als sectietitel of kop4 in de samenvatting staat. */
export function sectieVan(f: Formule): string | undefined {
  const h = HOOFDSTUKKEN.find((x) => x.id === f.hoofdstuk)
  if (!h) return undefined
  for (const deel of f.bron.split('·')) {
    const kop = deel.split('›').pop()!.trim()
    const n = norm(kop)
    for (const s of h.secties) {
      if (norm(s.titel) === n || norm(s.titel).endsWith(n)) return s.id
      if (s.blokken.some((b) => b.t === 'kop4' && norm(b.tekst) === n)) return s.id
    }
    const num = kop.match(/^(\d+)\.(\d+)\b/)
    if (num) {
      const s = h.secties.find((x) => x.id.startsWith(`ch${num[1]}-${num[1]}-${num[2]}-`))
      if (s) return s.id
    }
  }
  return undefined
}

/** Aannames die over het examen of het formularium gaan, zijn geen fysische aanname. */
const echteAannames = (f: Formule) => f.aannames.filter((a) => !/formularium|examen|van buiten|inzicht telt/i.test(a))
const isPSE = 'Het periodiek systeem (met de relatieve atoommassa\'s)'

function situatieOpgave(lijst: Formule[], rng: Rng, hfd: Hoofdstuk, reserve: Formule[] = []): Opgave {
  const f = kies(lijst, rng)
  const woorden = norm(f.naam).split(' ').filter((w) => w.length >= 6)
  if (woorden.some((w) => norm(f.wanneer).includes(w))) throw new Error('situatie verklapt de naam')
  // eerst formules uit dezelfde sectie (geval 1 tegen 2 tegen 3 …), dan de rest van het hoofdstuk
  const zelfde = neem(lijst.filter((x) => x.id !== f.id && sectieVan(x) === sectieVan(f)), 3, rng)
  const rest = [...zelfde, ...neem(lijst.filter((x) => x.id !== f.id && sectieVan(x) !== sectieVan(f)), 3 - zelfde.length, rng)]
  // te weinig formules in het hoofdstuk (H1–H5): afleiders uit de andere structuurhoofdstukken
  const andere = [...rest, ...neem(reserve, 3 - rest.length, rng)]
  return {
    hoofdstuk: hfd, sectie: sectieVan(f)!, vaardigheid: 'concept', moeilijkheid: 1,
    variant: `form|sit|${f.id}|${andere.map((x) => x.id).sort().join(',')}`,
    stam: `Welke formule heb je nodig? Situatie: ${f.wanneer}`,
    opties: tekstOpties({ tekst: f.naam, waarom: `${f.naam}: ${f.wanneer}` }, andere.map((x) => ({ tekst: x.naam, misvatting: 'formule-verwisseld', waarom: `${x.naam} gebruik je voor iets anders: ${x.wanneer}` }))),
    stappen: ['Lees wat er gevraagd wordt en welke grootheden gegeven zijn.', `Gevraagd: ${f.grootheden[0]?.betekenis ?? 'de onbekende'}${f.grootheden.length > 1 ? `; daarbij komen ${f.grootheden.slice(1, 3).map((g) => g.betekenis).join(' en ')}` : ''}.`, `De formule die die grootheden verbindt: ${f.naam}.`, `Controleer de aannames: ${echteAannames(f)[0] ?? 'geen bijzondere'}.`],
    redeneringen: redeneringen(
      `De situatie vraagt naar ${f.grootheden[0]?.betekenis ?? 'deze grootheid'}; ${f.naam} verbindt precies die grootheden${echteAannames(f)[0] ? ` (aanname: ${echteAannames(f)[0]})` : ''}.`,
      { tekst: `${f.naam}, want dat is de bekendste formule van dit hoofdstuk.`, waarom: 'Foute reden: kies de formule op de gevraagde en gegeven grootheden.' },
      { tekst: `Gevraagd is ${f.grootheden[0]?.betekenis ?? 'deze grootheid'}, dus ${andere[0].naam}.`, waarom: 'Juiste analyse van de vraag, maar de verkeerde formule gekozen.' },
      { tekst: 'Elke formule van het hoofdstuk werkt, zolang de eenheden kloppen.', waarom: 'Verwisseld: elke formule hoort bij een eigen situatie en heeft eigen aannames.' },
    ),
    rubriek: rubriek('Gevraagde en gegeven grootheden benoemd', 'Juiste formule', 'Aanname gecontroleerd'),
    modelantwoord: `${f.naam}. ${f.wanneer}`,
    bron: f.bron,
    controle: { soort: 'formule', verwacht: f.naam },
  }
}

function aannameOpgave(lijst: Formule[], rng: Rng, hfd: Hoofdstuk, reserve: Formule[] = []): Opgave {
  const f = kies(lijst.filter((x) => echteAannames(x).length > 0), rng)
  const juist = kies(echteAannames(f), rng)
  const pool = [...lijst, ...reserve].filter((x) => x.id !== f.id).flatMap((x) => echteAannames(x).map((a) => ({ a, x })))
  const uniek = [...new Map(pool.map((p) => [norm(p.a), p])).values()]
  const gekozen = neem(uniek.filter((p) => norm(p.a) !== norm(juist) && !echteAannames(f).some((e) => norm(e) === norm(p.a))), 3, rng)
  if (gekozen.length < 3) throw new Error('te weinig aannames')
  return {
    hoofdstuk: hfd, sectie: sectieVan(f)!, vaardigheid: 'concept', moeilijkheid: 2,
    variant: `form|aan|${f.id}|${norm(juist).slice(0, 40)}|${gekozen.map((p) => p.x.id).sort().join(',')}`,
    stam: `Welke aanname of voorwaarde hoort bij: ${f.naam}?`,
    opties: tekstOpties({ tekst: juist, waarom: `Aanname bij ${f.naam}.` }, gekozen.map((p) => ({ tekst: p.a, misvatting: 'formule-verwisseld', waarom: `Die aanname hoort bij ${p.x.naam}.` }))),
    stappen: [`${f.naam}: ${f.wanneer}`, 'Een formule geldt alleen binnen de aannames waaronder ze afgeleid is.', `Aanname: ${juist}`],
    redeneringen: redeneringen(
      `${f.naam} is afgeleid onder deze voorwaarde: ${juist}`,
      { tekst: `${juist}, want die aanname geldt voor elke formule in de chemie.`, waarom: 'Foute reden: aannames horen bij een bepaalde formule.' },
      { tekst: `De formule wordt gebruikt om ${f.wanneer.charAt(0).toLowerCase() + f.wanneer.slice(1, 80)}…, dus de aanname is: ${gekozen[0].a}`, waarom: 'Gebruik juist beschreven, maar een aanname van een andere formule gekozen.' },
      { tekst: 'Formules gelden altijd; aannames zijn alleen voor de examenvraag.', waarom: 'Verwisseld: buiten de aannames geeft de formule een fout resultaat (bv. pH 8 voor 10⁻⁸ M HCl).' },
    ),
    rubriek: rubriek('Formule en gebruik herkend', 'Juiste aanname'),
    modelantwoord: `${f.naam}: ${juist}`,
    bron: f.bron,
    controle: { soort: 'formule', verwacht: juist },
  }
}

function examenOpgave(lijst: Formule[], alle: Formule[], rng: Rng, hfd: Hoofdstuk): Opgave {
  const op = alle.filter((f) => f.opExamen)
  const juist = kies(op.filter((f) => f.hoofdstuk === hfd), rng)
  const niet = neem(lijst.filter((f) => !f.opExamen), 3, rng)
  const opties = tekstOpties({ tekst: juist.naam, waarom: 'Deze formule krijg je op het examen (samen met het periodiek systeem).' }, [
    ...niet.map((f) => ({ tekst: f.naam, misvatting: 'formule-verwisseld', waarom: 'Die krijg je niet: begrijp de aannames en leid ze zo nodig af.' })),
  ])
  const ander = op.find((f) => f.id !== juist.id)
  return {
    hoofdstuk: hfd, sectie: sectieVan(juist)!, vaardigheid: 'concept', moeilijkheid: 1,
    variant: `form|ex|${juist.id}|${niet.map((f) => f.id).sort().join(',')}`,
    stam: 'Welke van deze formules krijg je op het examen chemie?',
    opties,
    stappen: ['Op het examen krijg je alleen het periodiek systeem en twee formules.', `De twee formules: ${op.map((f) => f.naam).join(' en ')}.`, `Van de opties is dat ${juist.naam}.`],
    redeneringen: redeneringen(
      `Alleen ${op.map((f) => f.naam.toLowerCase()).join(' en ')} (plus ${isPSE.toLowerCase()}) worden gegeven; de rest moet je kunnen afleiden of gebruiken met de aannames.`,
      { tekst: `${juist.naam}, want dat is de moeilijkste formule.`, waarom: 'Foute reden: het examen geeft precies twee formules, los van moeilijkheid.' },
      { tekst: `Je krijgt ${ander ? ander.naam.toLowerCase() : 'één formule'} en het periodiek systeem, dus ${niet[0].naam}.`, waarom: 'De lijst klopt, maar het besluit niet.' },
      { tekst: 'Je krijgt het volledige formularium, dus elke formule.', waarom: 'Verwisseld: het formularium is een leermiddel; op het examen krijg je alleen het periodiek systeem en twee formules.' },
    ),
    rubriek: rubriek('Wat je op het examen krijgt', 'Juiste formule'),
    modelantwoord: `Je krijgt het periodiek systeem, ${op.map((f) => f.naam.toLowerCase()).join(' en ')}.`,
    bron: `${juist.bron}; ${ander?.bron ?? ''}`.replace(/; $/, ''),
    controle: { soort: 'formule', verwacht: juist.naam },
  }
}

/**
 * `reserve`: formules van andere hoofdstukken die alleen als afleider dienen (H1–H5 hebben elk maar 2–5 formules).
 */
export function formuleGenerator(hfd: Hoofdstuk, sectie: string, reserve: Formule[] = []): Generator {
  const lijst = FORMULES.filter((f) => f.hoofdstuk === hfd && sectieVan(f))
  const res = reserve.filter((f) => f.hoofdstuk !== hfd && sectieVan(f))
  const opExamen = lijst.some((f) => f.opExamen)
  return {
    id: `ch:gen:formule-${hfd.toLowerCase()}`,
    titel: `Welke formule of aanname? (H${hfd.slice(2)})`,
    hoofdstuk: hfd, vaardigheid: 'concept', sectie,
    maak: (rng) => metHerkansing(() => {
      if (opExamen && kans(0.15, rng)) return examenOpgave(lijst, FORMULES, rng, hfd)
      return kans(0.55, rng) || !lijst.some((x) => echteAannames(x).length) ? situatieOpgave(lijst, rng, hfd, res) : aannameOpgave(lijst, rng, hfd, res)
    }),
  }
}

const STRUCTUURFORMULES = FORMULES.filter((f) => ['CH1', 'CH2', 'CH3', 'CH4', 'CH5'].includes(f.hoofdstuk))

export const FORMULE_GENERATOREN: Generator[] = [
  formuleGenerator('CH1', 'ch1-licht-golf-deeltje', STRUCTUURFORMULES),
  formuleGenerator('CH2', 'ch2-ionpaar-naar-rooster-roosterenergie', STRUCTUURFORMULES),
  formuleGenerator('CH3', 'ch3-3-5-legeringen-fasediagrammen', STRUCTUURFORMULES),
  formuleGenerator('CH4', 'ch4-4-5-moleculaire-orbitaaltheorie', STRUCTUURFORMULES),
  formuleGenerator('CH5', 'ch5-5-2-gassen', STRUCTUURFORMULES),
  formuleGenerator('CH6', 'ch6-6-6-chemische-evenwichten'),
  formuleGenerator('CH7', 'ch7-7-5-enkelvoudige-zuren'),
  formuleGenerator('CH8', 'ch8-8-4-neerslagvorming'),
]
