// Sessie, Proefexamen en Rapport van chemie. Fase 1: werkende plaatshouders; ze worden in fase 6 gevuld.
// Het rapport toont al wat er is: antwoord en verantwoording apart en "goed gegokt, fout geredeneerd".
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../components/Icoon'
import { PaginaTitel } from '../../../components/Pagina'
import { db } from '../../../lib/db'
import { kort } from '../inhoud'
import { maakRapport, type ChemRapport } from '../rapport'
import { VORM_LABEL, type VerantwoordingsVorm } from '../types'

function Binnenkort({ titel, tekst }: { titel: string; tekst: string }) {
  return (
    <div className="space-y-4">
      <PaginaTitel>{titel}</PaginaTitel>
      <section className="card space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-400">{tekst}</p>
        <div className="flex flex-wrap gap-2">
          <Link className="btn btn-primary" to="/chem/oefenen"><Icoon naam="Target" size={16} />Voorbeeldvragen oefenen</Link>
          <Link className="btn" to="/chem/lezen"><Icoon naam="BookOpen" size={16} />Lezen</Link>
        </div>
      </section>
    </div>
  )
}

export function ChemSessie() {
  return <Binnenkort titel="Dagelijkse sessie" tekst="De dagelijkse sessie (FSRS, afwisselend over vaardigheden en hoofdstukken, met extra vragen over je zwakke punten) komt zodra de vragenbank er is." />
}

export function ChemExamen() {
  return <Binnenkort titel="Proefexamen" tekst="Het proefexamen (8 meerkeuzevragen met verplichte verantwoording, timer van standaard een uur, alleen het periodiek systeem, de bufferformule en de formule voor kookpuntsverhoging als formuleblad) komt zodra de vragenbank er is." />
}

const pct = (x: number) => `${Math.round(x * 100)} %`

export function ChemRapportPagina() {
  const [r, setR] = useState<ChemRapport | null>(null)
  useEffect(() => { void db.logs.where('kaartId').startsWith('ch:').toArray().then((l) => setR(maakRapport(l))) }, [])
  if (!r) return <p className="text-slate-500">Laden…</p>
  return (
    <div className="space-y-4">
      <PaginaTitel>Rapport</PaginaTitel>
      {!r.aantal ? (
        <Binnenkort titel="Nog niets beantwoord" tekst="Beantwoord eerst een paar vragen: dan zie je hier je score op het antwoord en op de verantwoording, apart." />
      ) : (
        <>
          <section className="kerncijfers">
            <div className="card"><p className="text-2xl font-bold">{r.aantal}</p><p className="text-xs text-slate-500">vragen beantwoord</p></div>
            <div className="card"><p className="text-2xl font-bold">{pct(r.antwoord)}</p><p className="text-xs text-slate-500">antwoord juist</p></div>
            <div className="card"><p className="text-2xl font-bold">{pct(r.verantwoording)}</p><p className="text-xs text-slate-500">verantwoording</p></div>
            <div className="card"><p className="text-2xl font-bold text-amber-700 dark:text-amber-300">{r.gegokt}</p><p className="text-xs text-slate-500">goed gegokt, fout geredeneerd</p></div>
          </section>
          <section className="card overflow-x-auto">
            <h2 className="mb-2 text-lg font-semibold">Per hoofdstuk</h2>
            <table className="w-full text-sm">
              <thead><tr className="text-left text-slate-500"><th className="py-1">Hoofdstuk</th><th>Vragen</th><th>Antwoord</th><th>Verantwoording</th><th>Gegokt</th></tr></thead>
              <tbody>{Object.entries(r.perHoofdstuk).sort().map(([h, t]) => (
                <tr key={h} className="border-t border-slate-200 dark:border-slate-700"><td className="py-1">{kort(h)}</td><td>{t.aantal}</td><td>{pct(t.antwoord)}</td><td>{pct(t.verantwoording)}</td><td>{t.gegokt}</td></tr>
              ))}</tbody>
            </table>
          </section>
          <section className="card overflow-x-auto">
            <h2 className="mb-2 text-lg font-semibold">Per vorm van verantwoording</h2>
            <table className="w-full text-sm">
              <tbody>{(Object.keys(r.perVorm) as VerantwoordingsVorm[]).filter((v) => r.perVorm[v].aantal).map((v) => (
                <tr key={v} className="border-t border-slate-200 dark:border-slate-700"><td className="py-1">{VORM_LABEL[v]}</td><td>{r.perVorm[v].aantal}×</td><td>{pct(r.perVorm[v].verantwoording)}</td></tr>
              ))}</tbody>
            </table>
          </section>
          <p className="text-sm text-slate-500">Score per vaardigheid, terugkerende misvattingen en de evolutie van je proefexamens volgen met de vragenbank.</p>
        </>
      )}
    </div>
  )
}
