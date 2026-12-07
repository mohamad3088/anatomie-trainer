// Stappenreeksen: de volgorde staat hier één keer; alle vraagvormen volgen eruit.
import type { Rng } from '../../../lib/questions'
import { geheel, husselen, kies, metNamen, neem, opgave } from '../basis'
import type { Generator, Opgave } from '../types'

export type Reeks = {
  id: string
  titel: string
  hoofdstuk: number
  sectie: string
  stappen: string[]
  /** hoe de reeks in een vraag heet */
  over: string
  klassieker?: string
  /** casussen "welke stap werd overgeslagen": [verhaal, index van de stap] */
  vergeten?: [string, number][]
}

export const REEKSEN: Reeks[] = [
  { id: 'piaget', titel: 'Stadia van Piaget', hoofdstuk: 2, sectie: 'ps2-kindertijd-b2-cognitieve-ontwikkeling', over: 'de cognitieve ontwikkeling volgens Piaget', stappen: ['sensorimotorisch stadium', 'preoperationeel stadium', 'concreet-operationeel stadium', 'formeel-operationeel stadium'] },
  {
    id: 'ttm', titel: 'Stadia van verandering', hoofdstuk: 6, sectie: 'ps6-gedrag-verklaren-veranderen', over: 'het transtheoretisch model', klassieker: 'ttm',
    stappen: ['precontemplatie', 'contemplatie', 'voorbereiding', 'actie', 'behoud'],
  },
  {
    id: 'kok', titel: 'Planmatig werken (Kok)', hoofdstuk: 6, sectie: 'ps6-b3-planmatig-werken', over: 'het planmatig ontwikkelen van een gezondheidsinterventie', klassieker: 'kok',
    stappen: ['analyse van het gezondheidsprobleem', 'analyse van gedrag en omgeving', 'analyse van de determinanten', 'ontwikkeling van de interventie', 'implementatie', 'evaluatie'],
    vergeten: [
      ['Een gemeente voert meteen een dure campagne tegen obesitas, zonder na te gaan hoe vaak en bij wie obesitas daar voorkomt.', 0],
      ['Men weet dat longziekten toenemen en start een folderactie, zonder uit te zoeken welke gedragingen en omgevingsfactoren erachter zitten.', 1],
      ['Een anti-alcoholcampagne weet dat jongeren veel drinken, maar onderzocht nooit waarom ze dat doen (attitude, norm, vaardigheden).', 2],
      ['Een school vertaalt een buitenlands programma letterlijk zonder na te gaan wat de eigen leerlingen ertoe drijft te roken.', 2],
      ['Een uitgewerkt programma blijft in de kast liggen omdat niemand regelde wie het uitvoert en hoe.', 4],
      ['Een programma draait al jaren, maar niemand weet of het gedrag of de gezondheid erdoor veranderde.', 5],
    ],
  },
  { id: 'rookfasen', titel: 'Fasen van rookgedrag', hoofdstuk: 7, sectie: 'ps7-b-c-beginnen-met', over: 'de ontwikkeling van rookgedrag (Leventhal & Cleary)', stappen: ['preparatie', 'eerste trekje', 'experimenteren', 'occasioneel roken', 'dagelijks roken'] },
  {
    id: 'terugval', titel: 'Van risicosituatie tot herval', hoofdstuk: 7, sectie: 'ps7-f-terugvalpreventie', over: 'het terugvalmodel van Marlatt en Gordon (zonder goede coping)', klassieker: 'terugval',
    stappen: ['hoogrisicosituatie', 'geen adequate copingrespons', 'lagere zelfeffectiviteit en positieve verwachtingen van het middel', 'lapse', 'abstinentie-overtredingseffect', 'relapse'],
  },
  { id: 'hpa', titel: 'HPA-as', hoofdstuk: 8, sectie: 'ps8-a3-fysiologie-stress', over: 'de HPA-as', klassieker: 'assen', stappen: ['hypothalamus', 'CRF', 'hypofyse', 'ACTH', 'bijnierschors', 'cortisol'] },
  { id: 'sam', titel: 'SAM-as', hoofdstuk: 8, sectie: 'ps8-a3-fysiologie-stress', over: 'de SAM-as', klassieker: 'assen', stappen: ['hypothalamus', 'hersenstam', 'sympathische zenuwen', 'bijniermerg', 'adrenaline in het bloed'] },
  { id: 'gas', titel: 'Algemeen adaptatiesyndroom', hoofdstuk: 8, sectie: 'ps8-b1-stress-gezondheid-algemene', over: 'het General Adaptation Syndrome', stappen: ['alarmfase', 'weerstandsfase', 'uitputtingsfase', 'ziekte door decompensatie'] },
  { id: 'lazarus', titel: 'Transactioneel model', hoofdstuk: 8, sectie: 'ps8-a1-transactioneel-model-stress', over: 'het transactioneel stressmodel', stappen: ['gebeurtenis', 'primaire appraisal', 'secundaire appraisal', 'coping', 'herbeoordeling (reappraisal)'] },
  { id: 'keten', titel: 'Van sensatie tot gedrag', hoofdstuk: 9, sectie: 'ps9-a-interoceptie-symptoomperceptie-ziekterepresentatie', over: 'de weg van lichaamssignaal tot ziektegedrag', klassieker: 'keten', stappen: ['lichamelijke sensatie (input)', 'lichamelijke waarneming', 'betekenisgeving (klacht)', 'ziektegedrag (output)'] },
  {
    id: 'calgary', titel: 'Calgary-Cambridge', hoofdstuk: 10, sectie: 'ps10-modellen-voor-gespreksvoering-twee', over: 'een consultatie volgens Calgary-Cambridge', klassieker: 'calgary',
    stappen: ['consult openen', 'oriëntatie (verhaal van de patiënt)', 'oriëntatie afsluiten (samenvatten en verifiëren)', 'verdere anamnese', 'lichamelijk onderzoek', 'uitleg en planning', 'consult afsluiten'],
    vergeten: [
      ['Dokter {v} begint meteen met klachten bevragen zonder zich voor te stellen of de patiënt te begroeten.', 0],
      ['Dokter {m} stelt direct een reeks gesloten vragen; de patiënt heeft nooit het eigen verhaal kunnen doen.', 1],
      ['Na het verhaal springt dokter {v} over op detailvragen zonder samen te vatten of te vragen of er nog iets is.', 2],
      ['Dokter {m} heeft onderzocht en schrijft een voorschrift, zonder te bespreken wat er aan de hand is en wat de opties zijn.', 5],
    ],
  },
  {
    id: 'slechtnieuws', titel: 'Slechtnieuwsgesprek', hoofdstuk: 10, sectie: 'ps10-arts-patientcommunicatie-specifieke-situaties', over: 'het slechtnieuwsgesprek', klassieker: 'slechtnieuws',
    stappen: ['setting voorbereiden', 'nagaan wat de patiënt al weet en vermoedt', 'nagaan wat en hoeveel de patiënt wil weten', 'het nieuws duidelijk meedelen', 'de emotionele reactie opvangen', 'ingaan op vragen', 'samenvatten en een plan afspreken', 'snel een vervolggesprek'],
    vergeten: [
      ['Arts {v} deelt de diagnose mee op de gang, tussen twee telefoontjes door.', 0],
      ['Arts {m} valt met de uitslag in huis zonder eerst te polsen wat de patiënt zelf al vermoedt.', 1],
      ['Meteen na de mededeling begint arts {v} over chemoschema’s, terwijl de patiënt in tranen zit.', 4],
      ['Na het gesprek gaat de patiënt naar huis zonder afspraak over wat nu volgt of wanneer men elkaar terugziet.', 6],
    ],
  },
  { id: 'vijfg', titel: '5G-feedback', hoofdstuk: 10, sectie: 'ps10-kracht-arts-patientcommunicatie-relatie', over: 'feedback volgens het 5G-model', klassieker: '5g', stappen: ['gedrag benoemen', 'gevolg schetsen', 'gevoel of gedachte delen', 'verifiëren bij de ontvanger', 'gewenst gedrag voorstellen'] },
  { id: 'cyclus', titel: 'Empirische cyclus', hoofdstuk: 10, sectie: 'ps10-inleiding-3-g-s', over: 'de empirische cyclus', stappen: ['observaties', 'theorie of model', 'deductie van hypothesen', 'toetsing', 'evaluatie', 'inductie: model bijsturen'] },
]

const hoofd = (t: string) => `${t[0].toUpperCase()}${t.slice(1)}`
const uitlegReeks = (r: Reeks) => `Volgorde: ${r.stappen.join(' → ')}.`

function reeksOpgave(r: Reeks, rng: Rng): Opgave {
  const n = r.stappen.length
  const vormen = ['na', 'voor', 'gat', ...(n >= 4 ? (['orde', 'orde'] as const) : []), ...(r.vergeten ? (['vergeten', 'vergeten'] as const) : [])] as const
  const vorm = kies(rng, vormen)
  const uitleg = [uitlegReeks(r)]

  if (vorm === 'vergeten') {
    const [verhaal, i] = kies(rng, r.vergeten!)
    const andere = neem(rng, r.stappen.map((_s, j) => j).filter((j) => j !== i), 3)
    return opgave(
      'volgorde',
      `${metNamen(rng, verhaal)}\n\nWelke stap van ${r.over} werd vooral overgeslagen of verwaarloosd?`,
      hoofd(r.stappen[i]),
      uitleg,
      andere.map((j) => [hoofd(r.stappen[j]), 'De casus gaat niet over deze stap.']),
    )
  }

  if (vorm === 'orde') {
    const lengte = Math.min(n, kies(rng, [3, 4]))
    const start = geheel(rng, 0, n - lengte)
    const stuk = r.stappen.slice(start, start + lengte)
    const tekst = (a: string[]) => hoofd(a.join(' → '))
    const fout = new Set<string>()
    while (fout.size < 3) {
      const p = husselen(rng, stuk)
      if (tekst(p) !== tekst(stuk)) fout.add(tekst(p))
    }
    return opgave(
      'volgorde',
      `Welke volgorde klopt in ${r.over}?`,
      tekst(stuk),
      uitleg,
      [...fout].map((t) => [t, 'In deze rij staan stappen op de verkeerde plaats.']),
    )
  }

  const i = vorm === 'na' ? geheel(rng, 0, n - 2) : vorm === 'voor' ? geheel(rng, 1, n - 1) : geheel(rng, 1, n - 2)
  const doel = vorm === 'na' ? i + 1 : vorm === 'voor' ? i - 1 : i
  const kandidaten = r.stappen.map((_s, j) => j).filter((j) => j !== doel && (vorm === 'gat' ? j !== i - 1 && j !== i + 1 : j !== i))
  const eigen = neem(rng, kandidaten, 3).map((j): [string, string] => [hoofd(r.stappen[j]), `Die stap staat elders in de reeks (positie ${j + 1}).`])
  // Korte reeksen: vul aan met stappen uit een andere reeks.
  const extra = husselen(rng, REEKSEN.filter((x) => x.id !== r.id).flatMap((x) => x.stappen)).filter((s) => !r.stappen.includes(s))
  while (eigen.length < 3) eigen.push([hoofd(extra.pop()!), 'Die stap hoort niet bij deze reeks.'])
  const vraag =
    vorm === 'na'
      ? `In ${r.over}: welke stap volgt onmiddellijk na “${r.stappen[i]}”?`
      : vorm === 'voor'
        ? `In ${r.over}: welke stap komt onmiddellijk vóór “${r.stappen[i]}”?`
        : `Vul aan voor ${r.over}: ${r.stappen[i - 1]} → … → ${r.stappen[i + 1]}.`
  return opgave('volgorde', vraag, hoofd(r.stappen[doel]), uitleg, eigen)
}

export const VOLGORDE: Generator[] = REEKSEN.map((r) => ({
  id: `ps:gen:volgorde:${r.id}`,
  titel: r.titel,
  hoofdstuk: r.hoofdstuk,
  type: 'volgorde',
  sectie: r.sectie,
  klassieker: r.klassieker,
  maak: (rng) => reeksOpgave(r, rng),
}))
