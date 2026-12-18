// Oude examens (/thk/biostat/oud): per academiejaar alle reconstructies uit data/oud.json, per blok in volgorde.
// Bladeren (alles open: vraag, opties, antwoord en waarom, chips) of oefenen als reeks (kaarten tbs:ex:<id>, via Reeks
// en Kaart; onzekere vragen tonen het antwoord met label en tellen niet mee). "Klassiekers": alle vragen die in
// meerdere jaren terugkwamen, per klassiekergroep.
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PaginaTitel } from '../../../components/Pagina'
import { DATA } from '../bank'
import { examenBlokVan, jarenPerGroep, EXAMEN_BLOKKEN } from '../examen'
import type { OudeVraag } from '../schema'
import Md from '../ui/Md'
import Reeks, { type ReeksItem } from '../ui/Reeks'

const JAREN = ['2025-2026', '2024-2025', '2023-2024'] as const
const PER_GROEP = jarenPerGroep(DATA.oud)
const RANG = new Map(EXAMEN_BLOKKEN.map((b, i) => [b.id, i]))
const BLOK_NAAM = Object.fromEntries(EXAMEN_BLOKKEN.map((b) => [b.id, `${b.naam} (${b.docent})`])) as Record<string, string>

/** korte naam per klassiekergroep (EXAMENANALYSE_BIOSTAT_THK.md §6) */
const KLASSIEKER_NAAM: Record<string, string> = {
  'allergie-mcnemar': 'Allergietest: McNemar (gepaard binair, gelijke kansen)',
  'allergie-chi2': 'Allergietest: χ² of Fisher (zelfde tabel, onafhankelijkheid)',
  'bi-formule': 'Formule van het betrouwbaarheidsinterval',
  'regressie-assumptie': 'Welke aanname hoort niet bij regressie?',
  vrijheidsgraden: 'Vrijheidsgraden van een kruistabel',
  'bi-p-dualiteit': '0 in het BI ⇔ p ≥ 0,05',
  roos: 'De roos: bias of imprecisie',
  'pirt-letter': 'Wat betekent een letter van PIRT?',
  impactfactor: 'Impactfactor uit het hoofd',
  'n-se': 'Grotere steekproef, kleinere standaardfout',
  'alfa-correctie': 'α-correctie bij meervoudig toetsen',
  'mannen-vrouwen-toets': 'Mannen en vrouwen vergelijken: welke toets (niet)?',
  'invloedrijk-2x2': 'Invloedrijke observaties in een 2 × 2-tabel',
  'gepaard-ongepaard': 'Gepaard of ongepaard toetsen',
  'hoogste-evidentie': 'Hoogste niveau van evidentie',
  'bias-case-control': 'Bias bij een case-controlstudie',
  'beste-sens-spec': 'Beste sensitiviteit en specificiteit',
  'abstract-design': 'Design van een (Engelse) tekst',
  'abstract-foute-stelling': 'Foute stelling over een abstract',
  'literatuur-beoordelen': 'Literatuur beoordelen',
  'pico-casus': 'De juiste PICO bij een casus',
  'design-bij-vraag': 'Welk design bij welke vraag?',
  'kritisch-punt-df': 'Kritisch punt en vrijheidsgraden',
  'binaire-variabele': 'Wat is een binaire variabele?',
  'spss-uitvoer': 'SPSS-uitvoer lezen (werkzittingen)',
}
const klassiekerNaam = (g: string) => KLASSIEKER_NAAM[g] ?? g

const sorteer = (a: OudeVraag, b: OudeVraag) => RANG.get(examenBlokVan(a.blok))! - RANG.get(examenBlokVan(b.blok))! || a.nr - b.nr
const kaart = (o: OudeVraag): ReeksItem => ({ kaartId: `tbs:ex:${o.id}` })

function Chips({ o }: { o: OudeVraag }) {
  const geel = 'chip !bg-amber-200 !text-amber-950 dark:!bg-amber-700 dark:!text-amber-50'
  const n = o.klassieker ? PER_GROEP.get(o.klassieker) ?? 1 : 0
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      <span className="chip">{o.jaar} · vraag {o.nr}</span>
      <span className="chip">H{o.hoofdstuk}</span>
      {o.taal === 'en' && <span className="chip">Engels</span>}
      {o.antwoordOnzeker && <span className={geel} title="Het antwoord is niet zeker: oefenen mag, telt niet mee.">Antwoord onzeker</span>}
      {!o.opties.length && <span className={geel} title="Er zijn geen bruikbare opties bewaard.">Zonder opties</span>}
      {o.optiesAangevuld && <span className="chip" title="Een deel van de opties is aangevuld met afleiders uit de samenvatting.">Opties aangevuld</span>}
      {o.reconstructieOnvolledig && <span className="chip" title="De reconstructie van de studenten is niet volledig.">Reconstructie onvolledig</span>}
      {o.buitenScope && <span className={geel} title="Dit onderwerp is geen leerstof meer (Z3).">Geen leerstof meer</span>}
      {n >= 2 && <span className="chip" title={klassiekerNaam(o.klassieker!)}>Klassieker ({n} jaren)</span>}
    </div>
  )
}

function Open({ o }: { o: OudeVraag }) {
  return (
    <div className="card space-y-3" data-oud={o.id}>
      <Chips o={o} />
      <div lang={o.taal === 'en' ? 'en' : 'nl'}><Md tekst={o.stam} className="leading-relaxed" /></div>
      {o.opties.length > 0 && (
        <ul className="space-y-2">
          {o.opties.map((x, i) => (
            <li key={i} className={`rounded-lg border px-3 py-2 text-sm ${x.juist ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' : 'border-slate-200 dark:border-slate-700'}`}>
              <div className="flex gap-2"><b>{'ABCD'[i]}.</b><Md tekst={x.tekst} className="min-w-0 flex-1" /></div>
              {x.juist ? <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">{o.antwoordOnzeker ? 'Waarschijnlijk juist (niet zeker)' : 'Juist'}</p> : x.waarom && <div className="mt-1 text-xs text-slate-600 dark:text-slate-300"><Md tekst={`Waarom fout: ${x.waarom}`} /></div>}
            </li>
          ))}
        </ul>
      )}
      <div className="rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-800/60"><Md tekst={`**Uitgewerkt antwoord.** ${o.uitleg}`} /></div>
      {o.opmerking && <p className="text-xs text-slate-500 dark:text-slate-400">{o.opmerking}</p>}
      <p className="text-xs text-slate-500 dark:text-slate-400">Bron: H{o.hoofdstuk}, “{o.kop}” · <Link className="underline" to={`/thk/biostat/lezen/${o.sectie}`}>Lees dit na</Link></p>
    </div>
  )
}

export default function ThkBiostatOud() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('t') ?? JAREN[0]
  const [rij, setRij] = useState<{ tab: string; titel: string; items: ReeksItem[] } | null>(null)
  const perJaar = useMemo(() => Object.fromEntries(JAREN.map((j) => [j, DATA.oud.filter((o) => o.jaar === j).sort(sorteer)])) as Record<string, OudeVraag[]>, [])
  const groepen = useMemo(() => {
    const m = new Map<string, OudeVraag[]>()
    for (const o of DATA.oud) if (o.klassieker && (PER_GROEP.get(o.klassieker) ?? 0) >= 2) m.set(o.klassieker, [...(m.get(o.klassieker) ?? []), o])
    return [...m].map(([g, v]) => ({ g, jaren: [...new Set(v.map((x) => x.jaar))].sort().reverse(), vragen: v.sort((a, b) => b.jaar.localeCompare(a.jaar) || a.nr - b.nr) })).sort((a, b) => b.jaren.length - a.jaren.length || klassiekerNaam(a.g).localeCompare(klassiekerNaam(b.g)))
  }, [])

  if (rij && rij.tab === tab) return (
    <div className="space-y-4">
      <PaginaTitel>{rij.titel}</PaginaTitel>
      <Reeks items={rij.items} titel={rij.titel} onStop={() => setRij(null)} />
    </div>
  )

  const oefen = (titel: string, lijst: OudeVraag[]) => {
    setRij({ tab, titel, items: lijst.filter((o) => !o.buitenScope).map(kaart) })
    window.scrollTo(0, 0)
  }
  const tabKnop = (id: string, label: string) => (
    <button key={id} role="tab" aria-selected={tab === id} data-tab={id} onClick={() => setParams({ t: id })} className={`btn ${tab === id ? 'btn-primary' : ''}`}>{label}</button>
  )
  const lijst = perJaar[tab]

  return (
    <div className="space-y-4">
      <PaginaTitel>Oude examens</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Dit zijn <b>reconstructies door studenten</b> (Apollonia), geen officiële examens. De vragen staan hier in eigen woorden; ontbrekende opties zijn soms aangevuld. De antwoorden zijn <b>beredeneerd uit de leerstof</b>, er is geen officiële verbetersleutel. Twijfel staat er telkens bij.
      </p>
      <div role="tablist" className="flex flex-wrap gap-2">
        {JAREN.map((j) => tabKnop(j, `${j} (${perJaar[j].length})`))}
        {tabKnop('klassiekers', `Klassiekers (${groepen.length})`)}
      </div>

      {tab === 'klassiekers' ? (
        <>
          <div className="card flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm">{groepen.length} onderwerpen kwamen in minstens twee jaren terug ({groepen.reduce((t, g) => t + g.vragen.length, 0)} vragen).</span>
            <button className="btn btn-primary" data-oefen onClick={() => oefen('Klassiekers', groepen.flatMap((g) => g.vragen))}>Oefen alle klassiekers</button>
          </div>
          {groepen.map((g) => (
            <section key={g.g} className="space-y-2" data-groep={g.g}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold">{klassiekerNaam(g.g)} <span className="text-sm font-normal text-slate-500 dark:text-slate-400">({g.jaren.join(', ')})</span></h2>
                <button className="btn" onClick={() => oefen(klassiekerNaam(g.g), g.vragen)}>Oefen ({g.vragen.length})</button>
              </div>
              <details className="card">
                <summary className="cursor-pointer text-sm">Toon de {g.vragen.length} vragen</summary>
                <div className="mt-3 space-y-3">{g.vragen.map((o) => <Open key={o.id} o={o} />)}</div>
              </details>
            </section>
          ))}
        </>
      ) : (
        <>
          <div className="card flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm">{lijst.length} vragen; {lijst.filter((o) => o.antwoordOnzeker || !o.opties.length).length} met een onzeker antwoord of zonder opties tellen niet mee.</span>
            <button className="btn btn-primary" data-oefen onClick={() => oefen(`Oud examen ${tab}`, lijst)}>Oefen dit jaar als reeks</button>
          </div>
          {EXAMEN_BLOKKEN.map((b) => {
            const deel = lijst.filter((o) => examenBlokVan(o.blok) === b.id)
            if (!deel.length) return null
            return (
              <section key={b.id} className="space-y-3">
                <h2 className="text-base font-bold">{BLOK_NAAM[b.id]} <span className="text-sm font-normal text-slate-500 dark:text-slate-400">({deel.length} van {b.vragen} op het examen)</span></h2>
                {deel.map((o) => <Open key={o.id} o={o} />)}
              </section>
            )
          })}
        </>
      )}
    </div>
  )
}
