// Leermodus van de ECG-trainer: hartas met schuifje of slepen (amplitudes en schema bewegen mee), een strook met
// papiersnelheid, frequentie, PR en QT (met QTc), en een ritmekiezer. Alles getekend uit hetzelfde model als de opgaven.
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Icoon from '../../../../../components/Icoon'
import { mulberry32, nl } from '../../basis'
import { ledenBeeld, S, strookBeeld } from '../generatoren'
import {
  bazett, graden, HOEK, LEDEN, msPerGrootHokje, msPerMm, positieveLeden, projectie, sector, SECTOR_NAAM, slag, type Slag,
} from '../model'
import { KENMERK, maakRitme, RITME_NAAM, RITMES, type Ritme } from '../ritmes'
import Hexaxiaal, { SectorLegende } from './Hexaxiaal'
import Papier from './Papier'

function Schuif({ naam, waarde, tekst, min, max, stap = 1, zet }: { naam: string; waarde: number; tekst: string; min: number; max: number; stap?: number; zet: (n: number) => void }) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between gap-2"><span>{naam}</span><b className="tabular-nums">{tekst}</b></span>
      <input type="range" className="w-full accent-teal-600" min={min} max={max} step={stap} value={waarde} onChange={(e) => zet(Number(e.target.value))} />
    </label>
  )
}

function Lees({ sectie, tekst }: { sectie: string; tekst: string }) {
  return <Link className="inline-flex items-center gap-1 text-sm underline" to={`/bloed/lezen/${sectie}`}><Icoon naam="BookOpen" size={14} />{tekst}</Link>
}

function Hartas() {
  const [as, setAs] = useState(60)
  const pos = positieveLeden(as)
  const iso = [...LEDEN].sort((a, b) => Math.abs(projectie(as, a)) - Math.abs(projectie(as, b)))[0]
  const i = projectie(as, 'I', 15)
  const f = projectie(as, 'aVF', 15)
  return (
    <section className="card space-y-3">
      <h2 className="font-semibold">Hartas: projectie van de hartvector</h2>
      <p className="text-sm text-slate-600 dark:text-slate-400">Sleep de pijl of gebruik het schuifje. De uitslag in elke afleiding is de projectie van de vector (15 mm) op die afleiding.</p>
      <div className="grid gap-4 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:items-start">
        <div className="space-y-2">
          <Hexaxiaal as={as} zet={setAs} kleur />
          <SectorLegende />
          <Schuif naam="Hartas" waarde={as} tekst={graden(as)} min={-180} max={180} stap={5} zet={(a) => setAs(a === -180 ? 180 : a)} />
        </div>
        <div className="min-w-0 space-y-2">
          <div className="overflow-x-auto"><Papier beeld={ledenBeeld(as, LEDEN, true)} /></div>
          <ul className="grid gap-1 text-sm sm:grid-cols-2">
            <li><b>Sector:</b> {SECTOR_NAAM[sector(as)]}</li>
            <li><b>I en aVF:</b> I {nl(i, 1)} mm, aVF {nl(f, 1)} mm</li>
            <li><b>Positief in:</b> {pos.join(', ') || 'geen'}</li>
            <li><b>Bijna iso-elektrisch:</b> {iso} ({graden(HOEK[iso])}, loodrecht op de as)</li>
          </ul>
        </div>
      </div>
      <Lees sectie={S.as} tekst="Stap 3: de elektrische hartas" />
    </section>
  )
}

function Strook() {
  const [snelheid, setSnelheid] = useState<25 | 50>(25)
  const [hf, setHf] = useState(75)
  const [pr, setPr] = useState(160)
  const [qrs, setQrs] = useState(80)
  const [qt, setQt] = useState(400)
  const rr = 60000 / hf
  const duur = snelheid === 25 ? 6000 : 3000
  const slagen: Slag[] = []
  for (let q = 400; q < duur - 150; q += rr) slagen.push(slag({ q, pr, qrs, qt: Math.min(qt, rr - 60) }))
  const s0 = slagen[0]
  const aand = [
    { id: 'pr', van: s0.p!, tot: s0.q!, label: 'PR' },
    { id: 'qrs', van: s0.q!, tot: s0.q! + qrs, label: 'QRS' },
    { id: 'qt', van: s0.q!, tot: s0.te!, label: 'QT' },
  ]
  const k = msPerMm(snelheid)
  const g = msPerGrootHokje(snelheid)
  const qtc = bazett(s0.te! - s0.q!, rr)
  return (
    <section className="card space-y-3">
      <h2 className="font-semibold">Papier, frequentie en intervallen</h2>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span>Papiersnelheid</span>
        {([25, 50] as const).map((v) => <button key={v} type="button" className={`btn !px-3 ${snelheid === v ? 'btn-primary' : ''}`} aria-pressed={snelheid === v} onClick={() => setSnelheid(v)}>{v} mm/s</button>)}
      </div>
      <div className="overflow-x-auto"><Papier beeld={strookBeeld([{ naam: 'II', slagen }], duur, snelheid, 30, aand)} /></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Schuif naam="Hartfrequentie" waarde={hf} tekst={`${hf}/min`} min={40} max={180} zet={setHf} />
        <Schuif naam="PR-interval" waarde={pr} tekst={`${pr} ms`} min={80} max={360} stap={20} zet={setPr} />
        <Schuif naam="QRS-duur" waarde={qrs} tekst={`${qrs} ms`} min={60} max={180} stap={20} zet={setQrs} />
        <Schuif naam="QT-interval" waarde={qt} tekst={`${qt} ms`} min={280} max={560} stap={20} zet={setQt} />
      </div>
      <ul className="grid gap-1 text-sm sm:grid-cols-2">
        <li><b>1 klein hokje</b> = {k} ms, <b>1 groot</b> = {g} ms</li>
        <li><b>RR</b> = {nl(rr, 0)} ms = {nl(rr / k, 1)} kleine of {nl(rr / g, 1)} grote hokjes</li>
        <li><b>Regel</b>: {snelheid === 25 ? '300' : '600'} / {nl(rr / g, 1)} = {nl((snelheid === 25 ? 300 : 600) / (rr / g), 0)}/min</li>
        <li><b>PR</b> {nl(pr / k, 1)} hokjes{pr > 200 ? ' (verlengd: AV-blok 1e graad)' : pr < 120 ? ' (kort)' : ''}; <b>QRS</b> {nl(qrs / k, 1)} hokjes{qrs > 120 ? ' (breed)' : ''}</li>
        <li><b>QT</b> {nl((s0.te! - s0.q!) / k, 1)} hokjes = {s0.te! - s0.q!} ms; <b>QTc</b> (Bazett) = {nl(qtc, 0)} ms{qtc > 450 ? ' (verlengd)' : ''}</li>
      </ul>
      <p className="text-xs text-slate-500">Zet de snelheid op 50 mm/s: alles wordt twee keer zo breed, maar de echte duur verandert niet.</p>
      <div className="flex flex-wrap gap-x-4 gap-y-1"><Lees sectie={S.kalibratie} tekst="Kalibratie" /><Lees sectie={S.freq} tekst="De hartfrequentie" /><Lees sectie={S.qt} tekst="Het QT-interval" /></div>
    </section>
  )
}

function Ritmes() {
  const [ritme, setRitme] = useState<Ritme>('sinus')
  const [zaad, setZaad] = useState(1)
  const strook = useMemo(() => maakRitme(ritme, mulberry32(zaad * 977 + RITMES.indexOf(ritme))), [ritme, zaad])
  return (
    <section className="card space-y-3">
      <h2 className="font-semibold">Ritmes herkennen</h2>
      <div className="flex flex-wrap gap-1.5">
        {RITMES.map((r) => <button key={r} type="button" className={`chip !cursor-pointer ${r === ritme ? '!border-teal-600 !bg-teal-600 !text-white' : ''}`} aria-pressed={r === ritme} onClick={() => setRitme(r)}>{RITME_NAAM[r]}</button>)}
      </div>
      <div className="overflow-x-auto"><Papier beeld={strookBeeld(strook.sporen, strook.duur, 25, 40)} /></div>
      <p className="text-sm"><b>{RITME_NAAM[ritme]}</b>: {KENMERK[ritme]}.</p>
      <button type="button" className="btn" onClick={() => setZaad((z) => z + 1)}><Icoon naam="Shuffle" size={16} />Andere strook</button>
      <div className="flex flex-wrap gap-x-4 gap-y-1"><Lees sectie={S.ritme} tekst="Ritmestoornissen" /><Lees sectie={S.blok} tekst="Vertraging en blok" /><Lees sectie={S.ischemie} tekst="De ischemievector" /></div>
    </section>
  )
}

export default function Leren() {
  const [deel, setDeel] = useState<'as' | 'strook' | 'ritme'>('as')
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1" role="tablist" aria-label="Onderdeel">
        {([['as', 'Hartas'], ['strook', 'Papier en intervallen'], ['ritme', 'Ritmes']] as const).map(([d, t]) => (
          <button key={d} type="button" role="tab" aria-selected={deel === d} className={`btn !px-3 ${deel === d ? 'btn-primary' : ''}`} onClick={() => setDeel(d)}>{t}</button>
        ))}
      </div>
      {deel === 'as' ? <Hartas /> : deel === 'strook' ? <Strook /> : <Ritmes />}
    </div>
  )
}
