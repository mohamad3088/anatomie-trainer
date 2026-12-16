import { PaginaTitel } from '../../../components/Pagina'
// Vier leerhulpen met schuifjes en eigen SVG-tekeningen. Geen examenvragen en geen herhaalkaarten.
import { useState } from 'react'
import Formule from '../../celbiologie/ui/Formule'
import { biBreedte, dichtheid, gepaardOngepaard, kaplanMeierTabel, kmCurve, powerRekening, type Waarneming } from '../intuitie'
import { getal } from '../reken'

const nl = (x: number, d = 2) => getal(x, d)

function Schuif({ naam, waarde, eenheid = '', min, max, stap = 1, zet, tekst }: { naam: string; waarde: number; eenheid?: string; min: number; max: number; stap?: number; zet: (n: number) => void; tekst?: string }) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between gap-2"><span>{naam}</span><b className="tabular-nums">{tekst ?? nl(waarde, stap < 1 ? 2 : 0)} {eenheid}</b></span>
      <input type="range" className="w-full" min={min} max={max} step={stap} value={waarde} onChange={(e) => zet(Number(e.target.value))} />
    </label>
  )
}

const Kader = ({ titel, kort, children }: { titel: string; kort: string; children: React.ReactNode }) => (
  <section className="card space-y-3">
    <div>
      <h2 className="text-lg font-semibold">{titel}</h2>
      <p className="text-sm text-slate-600 dark:text-slate-400">{kort}</p>
    </div>
    {children}
  </section>
)

const Uitleg = ({ children }: { children: React.ReactNode }) => <div className="rounded-lg bg-slate-100 p-3 text-sm dark:bg-slate-800">{children}</div>

// ---------- 1. n-schuif ----------
function NSchuif() {
  const [n, setN] = useState(25)
  const [s, setS] = useState(20)
  const [conf, setConf] = useState(95)
  const b = biBreedte(n, s, conf / 100)
  const vier = biBreedte(4 * n, s, conf / 100)
  const gem = 100
  const as = 60
  const x = (v: number) => 20 + ((v - (gem - as)) / (2 * as)) * 320
  const balk = (y: number, half: number, kleur: string, tekst: string) => (
    <g>
      <line x1={x(gem - half)} x2={x(gem + half)} y1={y} y2={y} stroke={kleur} strokeWidth={6} strokeLinecap="round" />
      <line x1={x(gem - half)} x2={x(gem - half)} y1={y - 8} y2={y + 8} stroke={kleur} strokeWidth={2} />
      <line x1={x(gem + half)} x2={x(gem + half)} y1={y - 8} y2={y + 8} stroke={kleur} strokeWidth={2} />
      <text x={20} y={y - 12} fontSize={11} fill="currentColor">{tekst}</text>
    </g>
  )
  return (
    <Kader titel="1. Het interval krimpt met √n" kort="Vier keer zoveel personen halveert de breedte van het betrouwbaarheidsinterval: het gaat met de wortel van n, niet met n zelf.">
      <svg viewBox="0 0 360 150" className="mx-auto w-full max-w-xl" role="img" aria-label="Betrouwbaarheidsintervallen rond een gemiddelde van 100">
        <line x1={x(gem)} x2={x(gem)} y1={20} y2={120} stroke="currentColor" strokeDasharray="3 3" opacity={0.4} />
        {balk(50, b.half, '#2563eb', `n = ${n}: ${nl(gem - b.half, 1)} tot ${nl(gem + b.half, 1)}`)}
        {balk(100, vier.half, '#64748b', `n = ${4 * n}: ${nl(gem - vier.half, 1)} tot ${nl(gem + vier.half, 1)}`)}
        <line x1={20} x2={340} y1={128} y2={128} stroke="currentColor" opacity={0.5} />
        {[gem - 50, gem, gem + 50].map((v) => (
          <text key={v} x={x(v)} y={144} fontSize={11} textAnchor="middle" fill="currentColor">{v}</text>
        ))}
      </svg>
      <div className="grid gap-3 sm:grid-cols-3">
        <Schuif naam="Steekproefgrootte n" waarde={n} min={4} max={400} zet={setN} />
        <Schuif naam="Standaarddeviatie s" waarde={s} min={5} max={40} zet={setS} />
        <Schuif naam="Betrouwbaarheid" waarde={conf} eenheid="%" min={80} max={99} zet={setConf} />
      </div>
      <Uitleg>
        <Formule tex={`\\bar x \\pm z\\cdot \\frac{s}{\\sqrt n} = 100 \\pm ${nl(b.z)}\\cdot\\frac{${s}}{\\sqrt{${n}}} = 100 \\pm ${nl(b.half)}`} />
        <p className="mt-2">Standaardfout = {nl(b.se)}; halve breedte = {nl(b.half)}. Bij n = {4 * n} is de standaardfout {nl(vier.se)} en de halve breedte {nl(vier.half)}: precies de helft. Een grotere s of een hogere betrouwbaarheid maakt het interval breder.</p>
      </Uitleg>
    </Kader>
  )
}

// ---------- 2. gepaard of ongepaard ----------
function Gepaard() {
  const [rho, setRho] = useState(0.6)
  const [s1, setS1] = useState(10)
  const [s2, setS2] = useState(10)
  const [n, setN] = useState(30)
  const g = gepaardOngepaard(s1, s2, rho, n)
  // spreidingsdiagram: een ellips met de juiste correlatie
  const punten = Array.from({ length: 61 }, (_, i) => {
    const t = (i / 60) * 2 * Math.PI
    const u = Math.cos(t)
    const v = rho * Math.cos(t) + Math.sqrt(1 - rho * rho) * Math.sin(t)
    return [100 + 38 * u, 100 - 38 * v] as const
  })
  const maxSe = Math.max(g.seGepaard, g.seOngepaard, 0.001)
  const w = (se: number) => (se / maxSe) * 190
  const les =
    Math.abs(rho) < 0.05
      ? 'Bij ρ = 0 zijn de twee metingen niet gekoppeld: gepaard heeft dan geen voordeel (en je verliest zelfs een vrijheidsgraad).'
      : rho > 0
        ? 'Bij positieve ρ zijn hoge waarden van de eerste meting meestal ook hoge waarden van de tweede. In het verschil valt dat weg: het verschil schommelt minder, dus gepaard is preciezer.'
        : 'Bij negatieve ρ is het omgekeerde waar: het verschil schommelt méér dan bij onafhankelijke groepen, dus gepaard is hier minder precies.'
  return (
    <Kader titel="2. Gepaard of ongepaard: de rol van de correlatie" kort="Een verschil binnen personen is preciezer als de twee metingen positief samenhangen.">
      <div className="grid gap-3 sm:grid-cols-2">
        <svg viewBox="0 0 200 200" className="mx-auto w-full max-w-[260px]" role="img" aria-label="Spreidingsdiagram met ellips">
          <rect x={10} y={10} width={180} height={180} fill="none" stroke="currentColor" opacity={0.3} />
          <line x1={10} y1={190} x2={190} y2={10} stroke="currentColor" strokeDasharray="3 3" opacity={0.3} />
          <polygon points={punten.map((p) => p.join(',')).join(' ')} fill="#2563eb" fillOpacity={0.2} stroke="#2563eb" strokeWidth={2} />
          <text x={100} y={198} fontSize={10} textAnchor="middle" fill="currentColor">meting 1</text>
          <text x={8} y={100} fontSize={10} textAnchor="middle" fill="currentColor" transform="rotate(-90 8 100)">meting 2</text>
        </svg>
        <div className="space-y-3">
          <Schuif naam="Correlatie ρ" waarde={rho} min={-0.9} max={0.95} stap={0.05} zet={setRho} />
          <Schuif naam="Spreiding meting 1 (σ₁)" waarde={s1} min={5} max={20} zet={setS1} />
          <Schuif naam="Spreiding meting 2 (σ₂)" waarde={s2} min={5} max={20} zet={setS2} />
          <Schuif naam="Aantal paren n" waarde={n} min={5} max={200} zet={setN} />
        </div>
      </div>
      <svg viewBox="0 0 360 80" className="mx-auto w-full max-w-xl" role="img" aria-label="Standaardfout gepaard en ongepaard">
        <text x={4} y={14} fontSize={11} fill="currentColor">Standaardfout van het gemiddelde verschil</text>
        <rect x={4} y={22} width={w(g.seOngepaard)} height={18} rx={3} fill="#64748b" />
        <text x={w(g.seOngepaard) + 10} y={36} fontSize={11} fill="currentColor">ongepaard {nl(g.seOngepaard)}</text>
        <rect x={4} y={48} width={w(g.seGepaard)} height={18} rx={3} fill="#2563eb" />
        <text x={w(g.seGepaard) + 10} y={62} fontSize={11} fill="currentColor">gepaard {nl(g.seGepaard)}</text>
      </svg>
      <Uitleg>
        <Formule tex={`\\mathrm{Var}(X_1-X_2)=\\sigma_1^2+\\sigma_2^2-2\\rho\\sigma_1\\sigma_2=${nl(g.varVerschil, 1)}`} />
        <br />
        <Formule tex={`\\mathrm{Var}(X_1+X_2)=\\sigma_1^2+\\sigma_2^2+2\\rho\\sigma_1\\sigma_2=${nl(g.varSom, 1)}`} />
        <p className="mt-2">Onafhankelijk (ρ = 0) zijn beide gelijk aan {nl(g.varOnafhankelijk, 1)}. De standaardfout van het verschil is nu {nl(g.verhouding * 100, 0)} % van die van twee onafhankelijke groepen. {les}</p>
      </Uitleg>
    </Kader>
  )
}

// ---------- 3. Kaplan-Meier-bouwer ----------
const VOORBEELD: Waarneming[] = [
  { tijd: 2, gebeurtenis: true }, { tijd: 4, gebeurtenis: false }, { tijd: 5, gebeurtenis: true }, { tijd: 7, gebeurtenis: false },
  { tijd: 8, gebeurtenis: true }, { tijd: 10, gebeurtenis: false }, { tijd: 12, gebeurtenis: true }, { tijd: 14, gebeurtenis: false },
]

function KaplanMeier() {
  const [w, setW] = useState<Waarneming[]>(VOORBEELD)
  const [tijd, setTijd] = useState(6)
  const rijen = kaplanMeierTabel(w)
  const eind = Math.max(10, ...w.map((x) => x.tijd)) + 1
  const curve = kmCurve(rijen, eind)
  const X = (t: number) => 34 + (t / eind) * 310
  const Y = (s: number) => 10 + (1 - s) * 120
  const voegToe = (gebeurtenis: boolean) => setW((l) => [...l, { tijd, gebeurtenis }])
  const sorteer = [...w].map((x, i) => ({ ...x, i })).sort((a, b) => a.tijd - b.tijd || Number(b.gebeurtenis) - Number(a.gebeurtenis))
  return (
    <Kader titel="3. Kaplan-Meier bouwen" kort="Voeg gebeurtenissen en censureringen toe en zie hoe de curve en de at-risk-tabel meebewegen.">
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-[10rem] flex-1"><Schuif naam="Tijdstip" waarde={tijd} min={1} max={20} zet={setTijd} /></div>
        <button className="btn btn-primary" onClick={() => voegToe(true)}>+ Gebeurtenis (●)</button>
        <button className="btn" onClick={() => voegToe(false)}>+ Censurering (┼)</button>
        <button className="btn" onClick={() => setW(VOORBEELD)}>Voorbeeld</button>
        <button className="btn" onClick={() => setW([])}>Leegmaken</button>
      </div>
      <div className="flex flex-wrap gap-1 text-sm">
        {sorteer.length === 0 && <span className="text-slate-500">Nog geen waarnemingen.</span>}
        {sorteer.map((x) => (
          <button key={x.i} className="chip" title="Verwijderen" onClick={() => setW((l) => l.filter((_, k) => k !== x.i))}>
            {x.gebeurtenis ? '●' : '┼'} {x.tijd} ✕
          </button>
        ))}
      </div>
      <svg viewBox="0 0 360 160" className="mx-auto w-full max-w-xl" role="img" aria-label="Kaplan-Meier-curve">
        <line x1={34} x2={34} y1={10} y2={130} stroke="currentColor" opacity={0.5} />
        <line x1={34} x2={344} y1={130} y2={130} stroke="currentColor" opacity={0.5} />
        {[0, 0.5, 1].map((s) => (
          <g key={s}>
            <line x1={31} x2={34} y1={Y(s)} y2={Y(s)} stroke="currentColor" />
            <text x={28} y={Y(s) + 4} fontSize={10} textAnchor="end" fill="currentColor">{String(s).replace('.', ',')}</text>
          </g>
        ))}
        {Array.from({ length: Math.floor(eind / 5) + 1 }, (_, k) => k * 5).map((t) => (
          <text key={t} x={X(t)} y={146} fontSize={10} textAnchor="middle" fill="currentColor">{t}</text>
        ))}
        <polyline points={curve.map(([t, s]) => `${X(t)},${Y(s)}`).join(' ')} fill="none" stroke="#2563eb" strokeWidth={2.5} />
        {w.filter((x) => !x.gebeurtenis).map((x, i) => {
          const s = rijen.find((r) => r.tijd === x.tijd)!.s
          return (
            <g key={i} stroke="#0f172a" strokeWidth={1.8}>
              <line x1={X(x.tijd)} x2={X(x.tijd)} y1={Y(s) - 5} y2={Y(s) + 5} />
              <line x1={X(x.tijd) - 5} x2={X(x.tijd) + 5} y1={Y(s)} y2={Y(s)} />
            </g>
          )
        })}
        <text x={190} y={158} fontSize={10} textAnchor="middle" fill="currentColor">tijd</text>
      </svg>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr><th className="text-left">Tijd</th><th title="at risk">N</th><th title="gebeurtenissen">Geb.</th><th title="gecensureerd">Cens.</th><th title="factor 1 − d/n">1 − d/N</th><th>S(t)</th></tr></thead>
          <tbody>
            {rijen.map((r) => (
              <tr key={r.tijd} className="text-center">
                <td className="text-left">{r.tijd}</td><td>{r.atRisk}</td><td>{r.gebeurtenissen}</td><td>{r.gecensureerd}</td>
                <td>{r.gebeurtenissen ? `${r.atRisk - r.gebeurtenissen}/${r.atRisk}` : '1'}</td>
                <td><b>{nl(r.s, 3)}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Uitleg>
        <p className="mb-1 text-xs text-slate-500">N = at risk, Geb. = gebeurtenissen, Cens. = gecensureerd.</p>
        <p><b>Een censurering telt niet in de teller.</b> De curve daalt enkel op een gebeurtenis. Een gecensureerde persoon verdwijnt alleen uit de noemer (de at-risk), vanaf het volgende tijdstip: daardoor wordt elke volgende stap groter. Probeer een censurering vóór een gebeurtenis toe te voegen en kijk hoe de at-risk daalt zonder dat de curve zakt.</p>
        <Formule tex="\hat S(t)=\hat S(t-\Delta)\cdot\left(1-\frac{\#\text{ gebeurtenissen op }t}{N(t)}\right)" blok />
      </Uitleg>
    </Kader>
  )
}

// ---------- 4. α, β en power ----------
function Power() {
  const [effect, setEffect] = useState(8)
  const [sd, setSd] = useState(15)
  const [n, setN] = useState(30)
  const [alfa, setAlfa] = useState(0.05)
  const r = powerRekening(effect, sd, n, alfa)
  const lo = Math.min(-4 * r.se, effect - 4 * r.se)
  const hi = Math.max(4 * r.se, effect + 4 * r.se)
  const X = (v: number) => 10 + ((v - lo) / (hi - lo)) * 340
  const top = dichtheid(0, 0, r.se)
  const Y = (d: number) => 140 - (d / top) * 110
  const pad = (gem: number, a: number, b: number) => {
    const p: string[] = [`${X(a)},${Y(0)}`]
    for (let i = 0; i <= 60; i++) {
      const v = a + ((b - a) * i) / 60
      p.push(`${X(v)},${Y(dichtheid(v, gem, r.se))}`)
    }
    p.push(`${X(b)},${Y(0)}`)
    return p.join(' ')
  }
  const lijn = (gem: number) => Array.from({ length: 121 }, (_, i) => { const v = lo + ((hi - lo) * i) / 120; return `${X(v)},${Y(dichtheid(v, gem, r.se))}` }).join(' ')
  const c = r.kritiek
  return (
    <Kader titel="4. α, β en power" kort="Twee verdelingen van het gemeten verschil: onder H₀ (geen effect) en onder H₁ (het echte effect). De kritieke waarden bepalen α, β en de power.">
      <svg viewBox="0 0 360 175" className="mx-auto w-full max-w-xl" role="img" aria-label="Verdeling onder H0 en H1 met α, β en power">
        <polygon points={pad(effect, Math.max(-c, lo), Math.min(c, hi))} fill="#f59e0b" fillOpacity={0.45} />
        <polygon points={pad(effect, Math.min(c, hi), hi)} fill="#16a34a" fillOpacity={0.4} />
        <polygon points={pad(0, Math.min(c, hi), hi)} fill="#dc2626" fillOpacity={0.55} />
        <polygon points={pad(0, lo, Math.max(-c, lo))} fill="#dc2626" fillOpacity={0.55} />
        <polyline points={lijn(0)} fill="none" stroke="#64748b" strokeWidth={2} />
        <polyline points={lijn(effect)} fill="none" stroke="#2563eb" strokeWidth={2} />
        <line x1={X(c)} x2={X(c)} y1={20} y2={140} stroke="currentColor" strokeDasharray="4 3" />
        <line x1={X(-c)} x2={X(-c)} y1={20} y2={140} stroke="currentColor" strokeDasharray="4 3" />
        <line x1={10} x2={350} y1={140} y2={140} stroke="currentColor" opacity={0.5} />
        <text x={X(0)} y={156} fontSize={10} textAnchor="middle" fill="currentColor">0</text>
        <text x={X(effect)} y={156} fontSize={10} textAnchor="middle" fill="#2563eb">{nl(effect, 0)}</text>
        <text x={X(0)} y={14} fontSize={11} textAnchor="middle" fill="#64748b">H₀</text>
        <text x={X(effect)} y={14} fontSize={11} textAnchor="middle" fill="#2563eb">H₁</text>
        <text x={180} y={171} fontSize={10} textAnchor="middle" fill="currentColor">verschil tussen de groepsgemiddelden</text>
      </svg>
      <div className="flex flex-wrap gap-3 text-xs">
        <span><i className="mr-1 inline-block h-3 w-3 rounded-sm bg-red-600/60 align-middle" />α (type I-fout, onder H₀): {nl(alfa * 100, 0)} %</span>
        <span><i className="mr-1 inline-block h-3 w-3 rounded-sm bg-amber-500/60 align-middle" />β (type II-fout): {nl(r.beta * 100, 0)} %</span>
        <span><i className="mr-1 inline-block h-3 w-3 rounded-sm bg-green-600/60 align-middle" />power = 1 − β: {nl(r.power * 100, 0)} %</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Schuif naam="Echt effect (verschil)" waarde={effect} min={0} max={20} zet={setEffect} />
        <Schuif naam="Standaarddeviatie" waarde={sd} min={5} max={30} zet={setSd} />
        <Schuif naam="Personen per groep n" waarde={n} min={5} max={300} zet={setN} />
        <Schuif naam="Significantieniveau α" waarde={alfa} min={0.01} max={0.2} stap={0.01} zet={setAlfa} tekst={nl(alfa, 2)} />
      </div>
      <Uitleg>
        <p>Standaardfout van het verschil = {nl(sd, 0)}·√(2/{n}) = {nl(r.se)}; kritieke waarde = ±{nl(c)}. De power stijgt als het <b>effect groter</b> wordt, de <b>spreiding kleiner</b>, <b>n groter</b> of <b>α groter</b>. De laatste is een ruil: je krijgt meer power maar ook meer kans op een vals-positief resultaat. Bij effect 0 is de power gelijk aan α.</p>
      </Uitleg>
    </Kader>
  )
}

export default function Intuitie() {
  return (
    <div className="space-y-5">
      <header>
        <PaginaTitel>Intuïtie: schuif en kijk</PaginaTitel>
        <p className="text-slate-600 dark:text-slate-400">Vier leerhulpen om te zien wat een formule doet. Het zijn geen examenvragen en ze tellen niet mee in je herhaalschema of rapport.</p>
      </header>
      <NSchuif />
      <Gepaard />
      <KaplanMeier />
      <Power />
    </div>
  )
}
