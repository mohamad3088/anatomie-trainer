// Intuïtie (H5–H6): (a) BI-breedte en standaardfout, (b) 100 herhaalde steekproeven, (c) type I- en type II-fout met
// power (ter illustratie), (d) meervoudig toetsen. Rekenlogica in logica/intuitie.ts (getest). Geen kaarten, geen log.
import { useMemo, useState } from 'react'
import { PaginaTitel } from '../../../components/Pagina'
import { dichtheid, nl, pct, tex } from '../logica/basis'
import { alfaSter, biBreedte, fouten, herhaaldeBIs, minstensEen } from '../logica/intuitie'
import Formule from '../ui/Formule'
import { Kader, Keuze, Schuif, Uitleg } from '../ui/interactief/Bouw'

type Niveau = '90' | '95' | '99'
const NIVEAUS: [Niveau, string][] = [['90', '90 %'], ['95', '95 %'], ['99', '99 %']]

// ---------------------------------------------------------------- (a)
function Breedte() {
  const [n, setN] = useState(15)
  const [s, setS] = useState(8.61)
  const [niv, setNiv] = useState<Niveau>('95')
  const gem = 9.27
  const b = biBreedte(n, s, Number(niv) / 100)
  const x = (v: number) => 20 + ((v + 10) / 40) * 300
  const kl = (v: number) => Math.min(330, Math.max(10, x(v)))
  return (
    <Kader titel="Het betrouwbaarheidsinterval: n, niveau en spreiding" kort="Met de captoprilstudie als vertrekpunt (gemiddelde daling 9,27 mmHg, s = 8,61, n = 15)." secties={['tbs5-betrouwbaarheidsinterval', 'tbs5-getal-1-96', 'tbs5-standaardafwijking-standaardfout-1-96']}>
      <div className="grid gap-3 sm:grid-cols-3">
        <Schuif naam="Steekproefgrootte n" waarde={n} min={4} max={400} zet={setN} tekst={String(n)} />
        <Schuif naam="Standaardafwijking s" waarde={s} min={1} max={20} stap={0.01} zet={setS} tekst={nl(s, 2)} />
        <Keuze label="Betrouwbaarheidsniveau" waarde={niv} zet={setNiv} opties={NIVEAUS} />
      </div>
      <svg viewBox="0 0 340 70" className="w-full max-w-xl" role="img" aria-label="Het betrouwbaarheidsinterval op een as">
        <line x1={20} x2={320} y1={50} y2={50} stroke="currentColor" opacity={0.5} />
        {[-10, 0, 10, 20, 30].map((v) => <text key={v} x={x(v)} y={64} fontSize={9} textAnchor="middle" fill="currentColor">{v}</text>)}
        <line x1={x(0)} x2={x(0)} y1={10} y2={52} stroke="currentColor" strokeDasharray="3 3" opacity={0.5} />
        <line x1={kl(gem - b.half)} x2={kl(gem + b.half)} y1={30} y2={30} stroke="#1d6fb8" strokeWidth={6} strokeLinecap="round" />
        <circle cx={x(gem)} cy={30} r={4} fill="#0f172a" stroke="#fff" />
        <text x={x(gem)} y={18} fontSize={9} textAnchor="middle" fill="currentColor">x̄ = 9,27</text>
      </svg>
      <Uitleg>
        <Formule tex={`SE = \\frac{s}{\\sqrt n} = \\frac{${tex(s, 2)}}{\\sqrt{${n}}} = ${tex(b.se, 3)}`} />
        <p className="mt-1"><Formule tex={`${niv}\\%\\text{-BI} = \\bar x \\pm ${tex(b.z, 3)} \\cdot SE = [${tex(gem - b.half, 2)};\\ ${tex(gem + b.half, 2)}]`} /></p>
        <p className="mt-2">{gem - b.half > 0 ? 'Het interval bevat 0 niet: bij het complementaire α is het resultaat significant.' : 'Het interval bevat 0: niet significant bij het complementaire α.'} Hoger niveau → breder interval; grotere steekproef → smaller interval. Vier keer zoveel personen halveert de breedte (vierkantswortelwet). De standaardafwijking zelf verandert niet met n, de standaardfout wel.</p>
      </Uitleg>
    </Kader>
  )
}

// ---------------------------------------------------------------- (b)
function Herhaald() {
  const [seed, setSeed] = useState(1)
  const [niv, setNiv] = useState<Niveau>('95')
  const mu = 2
  const bis = useMemo(() => herhaaldeBIs(seed, 100, 20, mu, 4, Number(niv) / 100), [seed, niv])
  const mis = bis.filter((b) => b.mist).length
  const W = 340
  const H = 190
  const lo = -2
  const hi = 6
  const y = (v: number) => 10 + ((hi - Math.min(hi, Math.max(lo, v))) / (hi - lo)) * (H - 20)
  const x = (i: number) => 14 + i * ((W - 20) / 100)
  return (
    <Kader titel="100 herhaalde steekproeven" kort={`De werkelijke waarde is μ = ${mu}. Elke streep is het ${niv}%-BI van een nieuwe steekproef van 20 personen.`} secties={['tbs5-hoe-interpreteer-je-95']}>
      <div className="flex flex-wrap items-end gap-3">
        <Keuze label="Betrouwbaarheidsniveau" waarde={niv} zet={setNiv} opties={NIVEAUS} />
        <button className="btn btn-primary" onClick={() => setSeed((s) => s + 1)}>Opnieuw trekken</button>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-2xl" role="img" aria-label={`${mis} van de 100 intervallen missen de werkelijke waarde`}>
        <line x1={10} x2={W - 4} y1={y(mu)} y2={y(mu)} stroke="currentColor" strokeDasharray="4 3" />
        <text x={W - 4} y={y(mu) - 4} fontSize={9} textAnchor="end" fill="currentColor">μ = {mu}</text>
        {bis.map((b, i) => (
          <line key={i} x1={x(i)} x2={x(i)} y1={y(b.boven)} y2={y(b.onder)} stroke={b.mist ? '#e11d48' : '#1d6fb8'} strokeWidth={b.mist ? 2.2 : 1.4} />
        ))}
      </svg>
      <p className="text-sm"><b className="text-rose-600 dark:text-rose-400">{mis}</b> van de 100 intervallen missen μ (verwacht: ongeveer {100 - Number(niv)}, maar niet per se exact). Voor één concreet interval weet je niet of het μ bevat; de <b>procedure</b> vangt μ in ongeveer {niv} van de 100 steekproeven.</p>
    </Kader>
  )
}

// ---------------------------------------------------------------- (c)
type Alfa = '0.01' | '0.05' | '0.1'
function Fouten() {
  const [effect, setEffect] = useState(0.5)
  const [n, setN] = useState(20)
  const [alfaS, setAlfa] = useState<Alfa>('0.05')
  const sigma = 1
  const f = fouten(effect, sigma, n, Number(alfaS))
  const W = 340
  const H = 170
  const lo = -4 * f.se
  const hi = Math.max(effect + 4 * f.se, 4 * f.se)
  const x = (v: number) => 10 + ((v - lo) / (hi - lo)) * (W - 20)
  const top = dichtheid(0, 0, f.se)
  const y = (d: number) => H - 24 - (d / top) * (H - 44)
  const pad = (mu: number, van: number, tot: number, dicht = true) => {
    const st = 60
    const pts = Array.from({ length: st + 1 }, (_, i) => van + ((tot - van) * i) / st).map((v) => `${x(v).toFixed(1)},${y(dichtheid(v, mu, f.se)).toFixed(1)}`)
    return dicht ? `M${x(van)},${y(0)} L${pts.join(' L')} L${x(tot)},${y(0)} Z` : `M${pts.join(' L')}`
  }
  const g = f.grens
  return (
    <Kader titel="Type I-fout, type II-fout en power" label="power: ter illustratie" kort="Links de verdeling van het gemiddelde als H₀ juist is, rechts als er echt een effect is. De kritieke grenzen volgen uit α." secties={['tbs6-twee-soorten-fouten', 'tbs6-eerste-blik-steekproefgrootte']}>
      <div className="grid gap-3 sm:grid-cols-3">
        <Schuif naam="Echt effect (in SD)" waarde={effect} min={0} max={1.5} stap={0.05} zet={setEffect} tekst={nl(effect, 2)} />
        <Schuif naam="Steekproefgrootte n" waarde={n} min={4} max={200} zet={setN} tekst={String(n)} />
        <Keuze label="Significantieniveau α" waarde={alfaS} zet={setAlfa} opties={[['0.01', '0,01'], ['0.05', '0,05'], ['0.1', '0,10']]} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-2xl" role="img" aria-label="Twee normale verdelingen met de gebieden alfa, beta en power">
        <path d={pad(effect, g, hi)} fill="#1d6fb8" fillOpacity={0.35} />
        <path d={pad(effect, Math.max(lo, -g), Math.min(hi, g))} fill="#64748b" fillOpacity={0.35} />
        <path d={pad(0, g, hi)} fill="#e11d48" fillOpacity={0.55} />
        <path d={pad(0, lo, -g)} fill="#e11d48" fillOpacity={0.55} />
        <path d={pad(0, lo, hi, false)} fill="none" stroke="currentColor" strokeWidth={1.5} />
        {effect > 0 && <path d={pad(effect, lo, hi, false)} fill="none" stroke="#1d6fb8" strokeWidth={1.5} />}
        <line x1={10} x2={W - 10} y1={y(0)} y2={y(0)} stroke="currentColor" opacity={0.5} />
        {[-g, g].map((v) => <line key={v} x1={x(v)} x2={x(v)} y1={14} y2={y(0)} stroke="currentColor" strokeDasharray="3 3" />)}
        <text x={x(0)} y={H - 10} fontSize={9} textAnchor="middle" fill="currentColor">H₀: 0</text>
        {effect > 0 && <text x={x(effect)} y={H - 10} fontSize={9} textAnchor="middle" fill="#1d6fb8">effect</text>}
      </svg>
      <div className="flex flex-wrap gap-3 text-sm">
        <span><span className="mr-1 inline-block h-3 w-3 rounded-sm bg-rose-600/60 align-middle" />α (type I) = {pct(f.alfa, 0)}</span>
        <span><span className="mr-1 inline-block h-3 w-3 rounded-sm bg-slate-500/40 align-middle" />β (type II) = {pct(f.beta, 1)}</span>
        <span><span className="mr-1 inline-block h-3 w-3 rounded-sm bg-[#1d6fb8]/40 align-middle" />power = 1 − β = {pct(f.power, 1)}</span>
      </div>
      <Uitleg>
        <p>Type I-fout: H₀ onterecht verwerpen (vals alarm), kans α, die je zelf kiest. Type II-fout: H₀ onterecht aanvaarden (gemist signaal), kans β. Bij een vaste α houd je β alleen klein met een voldoende grote steekproef. Een kleinere α maakt β groter.</p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Ter illustratie: een tweezijdige z-toets met gekende spreiding; de exacte powerberekening hoef je niet te kunnen.</p>
      </Uitleg>
    </Kader>
  )
}

// ---------------------------------------------------------------- (d)
function Meervoudig() {
  const [k, setK] = useState(10)
  const W = 340
  const H = 140
  const x = (v: number) => 30 + ((v - 1) / 99) * (W - 40)
  const y = (p: number) => 10 + (1 - p) * (H - 34)
  const lijn = Array.from({ length: 100 }, (_, i) => `${i ? 'L' : 'M'}${x(i + 1).toFixed(1)},${y(minstensEen(i + 1)).toFixed(1)}`).join(' ')
  return (
    <Kader titel="Meervoudig toetsen" kort="Hoe meer toetsen op α = 0,05, hoe groter de kans dat er minstens één vals-positief is." secties={['tbs6-hoeveel-kans-minstens-fout', 'tbs6-correctie']}>
      <Schuif naam="Aantal onafhankelijke toetsen k" waarde={k} min={1} max={100} zet={setK} tekst={String(k)} />
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-xl" role="img" aria-label="Kans op minstens één fout tegen het aantal toetsen">
        {[0, 0.5, 1].map((p) => (
          <g key={p}>
            <line x1={30} x2={W - 10} y1={y(p)} y2={y(p)} stroke="currentColor" opacity={0.12} />
            <text x={26} y={y(p) + 3} fontSize={9} textAnchor="end" fill="currentColor">{p * 100}%</text>
          </g>
        ))}
        {[1, 25, 50, 75, 100].map((v) => <text key={v} x={x(v)} y={H - 10} fontSize={9} textAnchor="middle" fill="currentColor">{v}</text>)}
        <path d={lijn} fill="none" stroke="#1d6fb8" strokeWidth={2} />
        <circle cx={x(k)} cy={y(minstensEen(k))} r={4} fill="#e11d48" />
      </svg>
      <div className="grid gap-2 text-sm sm:grid-cols-2">
        <Uitleg>
          <Formule tex={`P(\\text{minstens één fout}) = 1 - 0{,}95^{${k}} = ${tex(minstensEen(k), 2)}`} />
        </Uitleg>
        <Uitleg>
          <Formule tex={`\\alpha^* = 1 - 0{,}95^{1/${k}} = ${tex(alfaSter(k), 4)}`} />
          <p className="mt-1 text-xs">Ongeveer α/k = {nl(0.05 / k, 4)} (Bonferroni, aanvulling). Als k groter wordt, gaat α* naar 0.</p>
        </Uitleg>
      </div>
    </Kader>
  )
}

export default function ThkBiostatIntuitie() {
  return (
    <div className="space-y-4">
      <PaginaTitel>Intuïtie</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Schuif en kijk wat er gebeurt: geen vragen, alleen aanvoelen hoe betrouwbaarheidsintervallen, fouten en meervoudig toetsen werken.</p>
      <Breedte />
      <Herhaald />
      <Fouten />
      <Meervoudig />
    </div>
  )
}
