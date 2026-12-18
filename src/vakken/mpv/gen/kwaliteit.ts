// Trainers kwaliteit van zorg (H13): de outcome-indicator kiezen met echte getallen, en indicatoren sorteren.
// Scenario's en indeling uit H13 › Een audit: de formule en H13 › Meten: indicatoren.
import type { Generator } from '../types'
import { eenUit, geheel, kies, metHerkansing, neem, nl, Opnieuw, sorteer, type Fout } from './maak'

type Scenario = { doel: string; meting: string; goed: string }
const SCENARIO: Scenario[] = [
  { doel: 'hypertensiepatiënten', meting: 'een bloeddrukmeting in het dossier', goed: 'een bloeddruk < 140 mmHg' },
  { doel: 'diabetespatiënten', meting: 'een HbA1c-meting in het dossier', goed: 'een HbA1c < 7 %' },
  { doel: 'rokende COPD-patiënten', meting: 'het rookgedrag genoteerd in het dossier', goed: 'een rookstop' },
]
const pct = (a: number, b: number) => `${nl((100 * a) / b, 0)} %`

const OUTCOME: Generator = {
  id: 'mp:gen:outcome-indicator',
  naam: 'De outcome-indicator van een audit',
  groep: 'kwaliteit',
  hoofdstuk: 13,
  kop: 'Een audit: de formule',
  vaardigheid: 'indicatoren',
  tags: ['indicatoren'],
  maak: (rng) =>
    metHerkansing(() => {
      const s = kies(SCENARIO, rng)
      const n = 10 * geheel(10, 40, rng)
      const m = Math.round((n * geheel(40, 90, rng)) / 100)
      const k = Math.round((m * geheel(30, 85, rng)) / 100)
      if (k < 5 || m === n || pct(k, n) === pct(k, m) || pct(k, n) === pct(m, n)) throw new Opnieuw()
      const fout: Fout[] = [
        { tekst: `${k} ${s.doel} met ${s.goed}`, waarom: 'Een aantal, geen percentage: een indicator is een percentage van de doelpopulatie.' },
        { tekst: `het percentage ${s.doel} met ${s.meting}: ${m}/${n} = ${pct(m, n)}`, waarom: 'Dat meet wat de zorgverlener deed: een procesindicator.' },
        { tekst: `${k}/${m} = ${pct(k, m)}: de ${s.doel} met ${s.goed}, van wie gemeten werd`, waarom: 'Verkeerde noemer: je deelt door iedereen die in aanmerking komt (de doelpopulatie), niet alleen door wie gemeten werd.' },
        { tekst: `${m} ${s.doel} met ${s.meting}`, waarom: 'Een aantal, en bovendien een procesgegeven.' },
        { tekst: `${n} ${s.doel}`, waarom: 'Het aantal patiënten is geen indicator: het is de noemer (de doelpopulatie).' },
      ]
      return eenUit(OUTCOME, rng, {
        casus: `In een audit van de eigen praktijk zijn er ${n} ${s.doel}. Bij ${m} van hen staat ${s.meting}; ${k} hebben ${s.goed}.`,
        vraag: 'Wat is de outcome-indicator?',
        juist: { tekst: `het percentage ${s.doel} met ${s.goed}: ${k}/${n} = ${pct(k, n)}`, waarom: 'Een uitkomst bij de patiënt, als percentage van alle patiënten die in aanmerking komen.' },
        fout,
        uitleg: `**Indicator = aantal patiënten dat aan de indicator voldoet / aantal patiënten dat in aanmerking komt × 100 %.** Een outcome-indicator meet hoe het met de patiënt gaat (${s.goed}); "met ${s.meting}" meet wat de zorgverlener deed (procesindicator).`,
        bron: 'H13 › Een audit: de formule',
        data: { n, m, k },
      })
    }),
}

const INDICATOREN = [
  { tekst: 'aantal artsen in het ziekenhuis', bak: 0 },
  { tekst: 'een MRI is beschikbaar', bak: 0 },
  { tekst: 'er bestaat een diabetesconsultatie', bak: 0 },
  { tekst: 'het team volgde een opleiding palliatieve zorg', bak: 0 },
  { tekst: 'er is een teamcoördinator', bak: 0 },
  { tekst: 'aantal logistieke medewerkers', bak: 0 },
  { tekst: '% diabetespatiënten met een bloeddruk in het dossier', bak: 1 },
  { tekst: '% vrouwen met een uitstrijkje', bak: 1 },
  { tekst: '% patiënten met een ontslaggesprek', bak: 1 },
  { tekst: 'mondmaskers dragen bij een verplichting', bak: 1 },
  { tekst: '% hypertensiepatiënten met een bloeddrukmeting', bak: 1 },
  { tekst: '% patiënten met HbA1c < 7 %', bak: 2 },
  { tekst: 'ziekenhuismortaliteit', bak: 2 },
  { tekst: 'heropnames na een heupoperatie', bak: 2 },
  { tekst: '% tevreden patiënten', bak: 2 },
  { tekst: 'ziekenhuisopnames tijdens een mondmaskerplicht', bak: 2 },
]
const WAAROM = ['Structuur: wat er aanwezig is (ja/nee of een aantal).', 'Proces: wat de zorgverlener doet, als percentage.', 'Outcome: hoe het met de patiënt gaat, als percentage.']
const TYPE: Generator = {
  id: 'mp:gen:indicator-type',
  naam: 'Structuur, proces of outcome?',
  groep: 'kwaliteit',
  hoofdstuk: 13,
  kop: 'Meten: indicatoren',
  vaardigheid: 'indicatoren',
  tags: ['indicatoren'],
  maak: (rng) =>
    metHerkansing(() => {
      const items = neem(INDICATOREN, 7, rng)
      if (new Set(items.map((x) => x.bak)).size < 3) throw new Opnieuw()
      return sorteer(TYPE, rng, {
        casus: 'Een ziekenhuis en een huisartsenpraktijk kiezen indicatoren om hun kwaliteit te meten.',
        vraag: 'Is elke indicator een structuur-, proces- of outcome-indicator?',
        bakken: ['Structuur', 'Proces', 'Outcome'],
        items: items.map((x) => ({ ...x, waarom: WAAROM[x.bak] })),
        uitleg: 'Donabedian: **structuur** (middelen, ja/nee of aantal), **proces** (wat de zorgverlener doet, %), **outcome** (resultaat bij de patiënt, %). Met structuur- en procesindicatoren speel je korter op de bal.',
        bron: 'H13 › Meten: indicatoren; H13 › Donabedian: zorg is een proces',
      })
    }),
}

export const KWALITEIT: Generator[] = [OUTCOME, TYPE]
