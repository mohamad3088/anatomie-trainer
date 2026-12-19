// Leermodus: de wetten met schuifjes (Poiseuille, Reynolds, Laplace, Bernoulli). Alle getallen komen uit model.ts.
import { useState, type ReactNode } from 'react'
import { nl } from '../../basis'
import { bernoulli, debietPoiseuille, MMHG, nlb, oppervlak, RE_KRIT, reynolds, RHO, sci, weerstand } from '../model'
import { Tex } from './Formularium'
import { Schema } from './Schema'

function Schuif({ label, waarde, min, max, stap, zet, toon }: { label: string; waarde: number; min: number; max: number; stap: number; zet: (x: number) => void; toon: string }) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between gap-2"><span>{label}</span><b className="tabular-nums">{toon}</b></span>
      <input type="range" className="w-full accent-teal-600" min={min} max={max} step={stap} value={waarde} onChange={(e) => zet(Number(e.target.value))} />
    </label>
  )
}

function Blok({ titel, wet, children, les }: { titel: string; wet: string; children: ReactNode; les: string }) {
  return (
    <section className="card space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-bold">{titel}</h2>
        <span className="text-sm"><Tex tex={wet} /></span>
      </div>
      {children}
      <p className="text-sm text-slate-600 dark:text-slate-400">{les}</p>
    </section>
  )
}

function Uitkomst({ label, waarde, sub }: { label: string; waarde: string; sub?: string }) {
  return (
    <div className="rounded-xl bg-slate-100 px-3 py-2 dark:bg-slate-800">
      <p className="text-xs text-slate-600 dark:text-slate-400">{label}</p>
      <p className="text-lg font-bold tabular-nums">{waarde}</p>
      {sub && <p className="text-xs text-slate-600 dark:text-slate-400">{sub}</p>}
    </div>
  )
}

/** Balk met een merkteken (bv. Re tegenover 2200). */
function Balk({ waarde, max, merk, kleur }: { waarde: number; max: number; merk?: number; kleur: string }) {
  return (
    <div className="relative h-3 rounded bg-slate-100 dark:bg-slate-800">
      <span className={`block h-3 rounded ${kleur}`} style={{ width: `${Math.min(100, (100 * waarde) / max)}%` }} />
      {merk !== undefined && <span className="absolute -top-1 h-5 w-0.5 bg-slate-700 dark:bg-slate-200" style={{ left: `${(100 * merk) / max}%` }} aria-hidden />}
    </div>
  )
}

function PoiseuilleBlok() {
  const [d, setD] = useState(4)
  const [l, setL] = useState(4)
  const [eta, setEta] = useState(3.2)
  const [dP, setDP] = useState(0.5)
  const r = d / 2000
  const Q = debietPoiseuille(dP * MMHG, r, eta / 1000, l / 100)
  const R = weerstand(eta / 1000, l / 100, r)
  const Q0 = debietPoiseuille(0.5 * MMHG, 0.002, 0.0032, 0.04)
  return (
    <Blok titel="Poiseuille" wet="Q = \dfrac{\pi r^4 \Delta P}{8 \eta l}" les="Halveer de diameter en het debiet wordt 16 keer kleiner (r⁴); dubbel zo lang of dubbel zo stroperig geeft maar de helft. Startwaarden: de coronair van het examen 2025–2026 (4 mm, 4 cm, 0,5 mmHg ≈ 200 ml/min).">
      <Schema beeld={{ soort: 'vat', d, l, dP }} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Schuif label="Diameter d" waarde={d} min={1} max={10} stap={0.5} zet={setD} toon={`${nl(d, 1)} mm`} />
        <Schuif label="Lengte l" waarde={l} min={1} max={20} stap={1} zet={setL} toon={`${l} cm`} />
        <Schuif label="Viscositeit η" waarde={eta} min={1.5} max={6} stap={0.1} zet={setEta} toon={`${nl(eta, 1)} cP`} />
        <Schuif label="Drukval ΔP" waarde={dP} min={0.1} max={10} stap={0.1} zet={setDP} toon={`${nl(dP, 1)} mmHg`} />
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <Uitkomst label="Debiet Q" waarde={`${nlb(Q * 6e7)} ml/min`} sub={`${sci(Q)} m³/s`} />
        <Uitkomst label="Weerstand R" waarde={`${sci(R)}`} sub="Pa·s/m³" />
        <Uitkomst label="Tegenover de startwaarden" waarde={`× ${nlb(Q / Q0)}`} />
      </div>
    </Blok>
  )
}

function ReynoldsBlok() {
  const [d, setD] = useState(30)
  const [v, setV] = useState(15)
  const [eta, setEta] = useState(3.5)
  const re = reynolds(d / 2000, v / 100, RHO, eta / 1000)
  const turb = re > RE_KRIT
  return (
    <Blok titel="Reynolds" wet="Re = \dfrac{2 r v \rho}{\eta}" les="Turbulentie in grote vaten, bij een hoge snelheid (inspanning, vernauwing) en een lage viscositeit (anemie). Startwaarden: de aorta in rust uit H10 (3 cm, 15 cm/s, 3,5 cP → Re ≈ 1350). Zet de snelheid op 4 × en de stroming wordt turbulent (Re > 2200).">
      <div className="grid gap-3 sm:grid-cols-3">
        <Schuif label="Diameter" waarde={d} min={1} max={35} stap={1} zet={setD} toon={`${d} mm`} />
        <Schuif label="Snelheid" waarde={v} min={1} max={150} stap={1} zet={setV} toon={`${v} cm/s`} />
        <Schuif label="Viscositeit" waarde={eta} min={1.5} max={6} stap={0.1} zet={setEta} toon={`${nl(eta, 1)} cP`} />
      </div>
      <div className="space-y-1">
        <Balk waarde={re} max={6000} merk={RE_KRIT} kleur={turb ? 'bg-rose-500' : 'bg-teal-600'} />
        <p className="text-xs text-slate-600 dark:text-slate-400">Streep = kritische waarde 2200</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <Uitkomst label="Reynoldsgetal" waarde={nlb(re, 4)} sub={turb ? 'turbulent' : 'laminair'} />
        <Uitkomst label="Debiet bij deze snelheid" waarde={`${nlb((v / 100) * oppervlak(d / 2000) * 6e4)} l/min`} />
      </div>
    </Blok>
  )
}

function LaplaceBlok() {
  const [P, setP] = useState(95)
  const [d, setD] = useState(24)
  const [w, setW] = useState(2)
  const T = P * MMHG * (d / 2000)
  const sigma = T / (w / 1000)
  return (
    <Blok titel="Laplace (vat als cilinder)" wet="T = P\,r \qquad \sigma = \dfrac{P\, r}{w}" les="Bij dezelfde druk heeft een wijder vat een grotere spanningskracht: een aneurysma zet steeds verder uit. Een dikkere wand verdeelt de spanning. Capillairen houden het met één cellaag omdat r zo klein is.">
      <Schema beeld={{ soort: 'laplace', P, w }} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Schuif label="Transmurale druk" waarde={P} min={2} max={200} stap={1} zet={setP} toon={`${P} mmHg`} />
        <Schuif label="Diameter" waarde={d} min={0.02} max={40} stap={0.02} zet={setD} toon={`${nl(d, 2)} mm`} />
        <Schuif label="Wanddikte" waarde={w} min={0.002} max={4} stap={0.002} zet={setW} toon={`${nl(w, 3)} mm`} />
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <Uitkomst label="Spanningskracht T" waarde={`${nlb(T)} N/m`} sub={`${nlb(P * (d / 2))} mmHg·mm`} />
        <Uitkomst label="Wandspanning σ" waarde={`${nlb(sigma / 1000)} kPa`} />
        <Uitkomst label="Bolvorm (formularium)" waarde={`${nlb(sigma / 2000)} kPa`} sub="σ = P·r/(2w)" />
      </div>
    </Blok>
  )
}

function BernoulliBlok() {
  const [d1, setD1] = useState(2)
  const [d2, setD2] = useState(1)
  const [q, setQ] = useState(5)
  const Q = q / 6e4
  const v1 = Q / oppervlak(d1 / 200), v2 = Q / oppervlak(Math.min(d1, d2) / 200)
  const dP = bernoulli(v1, v2)
  return (
    <Blok titel="Continuïteit en Bernoulli" wet="P_1 - P_2 = \tfrac12 \rho\,(v_2^2 - v_1^2)" les="In de vernauwing gaat het bloed sneller (v·A constant) en daalt de druk. De drukval stijgt met het kwadraat van het debiet: verdubbel Q en ΔP wordt 4 keer groter.">
      <Schema beeld={{ soort: 'buis', d: [d1, Math.min(d1, d2), d1], A: [] }} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Schuif label="Diameter vat" waarde={d1} min={0.5} max={3} stap={0.1} zet={setD1} toon={`${nl(d1, 1)} cm`} />
        <Schuif label="Diameter vernauwing" waarde={d2} min={0.2} max={3} stap={0.1} zet={setD2} toon={`${nl(Math.min(d1, d2), 1)} cm`} />
        <Schuif label="Debiet" waarde={q} min={0.5} max={20} stap={0.5} zet={setQ} toon={`${nl(q, 1)} l/min`} />
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <Uitkomst label="v vóór" waarde={`${nlb(v1)} m/s`} />
        <Uitkomst label="v in de vernauwing" waarde={`${nlb(v2)} m/s`} />
        <Uitkomst label="Drukdaling" waarde={`${nlb(dP / MMHG)} mmHg`} sub={`${nlb(dP)} Pa`} />
      </div>
    </Blok>
  )
}

export default function Leren() {
  return (
    <div className="space-y-4">
      <PoiseuilleBlok />
      <ReynoldsBlok />
      <LaplaceBlok />
      <BernoulliBlok />
    </div>
  )
}
