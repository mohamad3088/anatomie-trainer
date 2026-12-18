// Leerhulpen met schuifjes (Leren): elke wet als iets dat je ziet veranderen. Logica in intuitie.ts (getest).
import { useState, type ReactNode } from 'react'
import { PaginaTitel } from '../../../components/Pagina'
import { getal } from '../getal'
import { decibelSchuif, dipoolSchuif, dopplerSchuif, laplaceSchuif, membraanSchuif, poiseuilleSchuif, rolSchuif, schaatsSchuif, snaarSchuif, vernauwingSchuif } from '../intuitie'
import { wiskunde } from '../tex'
import Figuur, { PlotSvg } from '../ui/Figuur'
import Rijk from '../ui/Rijk'

function Schuif({ label, waarde, min, max, stap, zet, toon }: { label: string; waarde: number; min: number; max: number; stap: number; zet: (x: number) => void; toon: string }) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between"><span><Rijk tekst={label} /></span><b className="tabular-nums">{toon}</b></span>
      <input type="range" className="w-full accent-teal-600" min={min} max={max} step={stap} value={waarde} onChange={(e) => zet(Number(e.target.value))} />
    </label>
  )
}
function Blok({ titel, wet, children, les }: { titel: string; wet: string; children: ReactNode; les: string }) {
  return (
    <section className="card space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-bold">{titel}</h2>
        <span className="text-sm"><Rijk tekst={`$${wet}$`} /></span>
      </div>
      {children}
      <p className="text-sm text-slate-600 dark:text-slate-400"><Rijk tekst={wiskunde(les)} /></p>
    </section>
  )
}
const Staaf = ({ label, w, max, tekst }: { label: string; w: number; max: number; tekst: string }) => (
  <div className="flex items-center gap-2 text-sm">
    <span className="w-28 shrink-0"><Rijk tekst={label} /></span>
    <span className="h-3 flex-1 rounded bg-slate-100 dark:bg-slate-800"><span className="block h-3 rounded bg-teal-600" style={{ width: `${Math.max(0, Math.min(100, (100 * w) / max))}%` }} /></span>
    <span className="w-24 shrink-0 text-right tabular-nums">{tekst}</span>
  </div>
)
const NAAM: Record<string, string> = { blok: 'blok (glijdt)', volleBol: 'volle bol', volleCilinder: 'volle cilinder', holleBol: 'holle bol', ring: 'hoepel' }

export default function BiofysIntuitie() {
  const [r, setR] = useState(1)
  const [h, setH] = useState(1)
  const [I, setI] = useState(3)
  const [d2, setD2] = useState(0.6)
  const [r2, setR2] = useState(100)
  const [vs, setVs] = useState(30)
  const [wie, setWie] = useState<'bron' | 'waarnemer'>('bron')
  const [n, setN] = useState(1)
  const [R, setR_] = useState(1)
  const [bk, setBk] = useState(2)
  const [lSnaar, setLSnaar] = useState(0.6)
  const [th, setTh] = useState(45)
  const [kUit, setKUit] = useState(5)

  const p = poiseuilleSchuif(r)
  const rol = rolSchuif(h)
  const s = schaatsSchuif(I)
  const vn = vernauwingSchuif(d2)
  const lp = laplaceSchuif(50e-6, r2 * 1e-6)
  const fD = dopplerSchuif(440, vs, wie)
  const db = decibelSchuif(n, R)
  const sn = snaarSchuif(bk, lSnaar, 100, 0.01)
  const dp = dipoolSchuif(th)
  const mp = membraanSchuif(kUit, 140)

  return (
    <div className="space-y-5">
      <PaginaTitel>Intuïtie met schuifjes</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Verschuif en kijk wat er gebeurt. Elk blok hoort bij een klassieke examenredenering.</p>
      <div className="grid gap-4 lg:grid-cols-2">
        <Blok titel="Poiseuille: de straal tot de vierde" wet="Q = \frac{\Delta P\,\pi a^4}{8\eta L}" les="Een bloedvat dat 20 % vernauwt, laat maar 41 % van het debiet door: daarom regelt het lichaam de doorbloeding met de straal van de arteriolen.">
          <Schuif label="Straal (t.o.v. start)" waarde={r} min={0.5} max={1.5} stap={0.05} zet={setR} toon={`× ${getal(r)}`} />
          <p className="text-sm">Debiet: <b>× {getal(p.verhouding)}</b></p>
          <PlotSvg plot={{ soort: 'plot', x: { label: 'straal (× start)', min: 0.5, max: 1.5 }, y: { label: 'debiet (× start)', min: 0, max: 5.1 }, lijnen: [{ punten: p.curve }], punten: [{ x: r, y: p.verhouding, label: '' }] }} />
        </Blok>
        <Blok titel="Rollen: wie is eerst beneden?" wet="v = \sqrt{\frac{2gh}{1 + I/mR^2}}" les="Massa en straal vallen weg. Hoe meer massa aan de rand, hoe meer energie in rotatie en hoe trager.">
          <Schuif label="Hoogte h" waarde={h} min={0.2} max={3} stap={0.1} zet={setH} toon={`${getal(h)} m`} />
          {rol.map((x) => <Staaf key={x.voorwerp} label={NAAM[x.voorwerp]} w={x.v} max={rol[0].v} tekst={`${getal(x.v)} m/s`} />)}
          <div className="flex flex-wrap gap-2">{rol.map((x) => <span key={x.voorwerp} className="w-20"><Figuur figuur={{ soort: 'rol', voorwerp: x.voorwerp }} /></span>)}</div>
        </Blok>
        <Blok titel="Schaatser: behoud van impulsmoment" wet="L = I\omega" les="Armen intrekken verkleint I: ω stijgt zodat L gelijk blijft. De kinetische energie stijgt ook: de schaatser levert arbeid met de armen.">
          <Schuif label="Traagheidsmoment I" waarde={I} min={1} max={3} stap={0.1} zet={setI} toon={`${getal(I)} kg m²`} />
          <Staaf label="ω" w={s.omega} max={6} tekst={`${getal(s.omega)} rad/s`} />
          <Staaf label="$K_{\mathrm{rot}}$" w={s.K} max={18} tekst={`${getal(s.K)} J`} />
          <Staaf label="L" w={s.L} max={6} tekst={`${getal(s.L)} kg m²/s`} />
        </Blok>
        <Blok titel="Bernoulli en continuïteit" wet="A_1v_1 = A_2v_2,\; P + \tfrac12\rho v^2 = \text{cte}" les="In een vernauwing stroomt het bloed sneller en daalt de druk (niet-viskeus, horizontaal).">
          <Schuif label="Diameter vernauwing (× normaal)" waarde={d2} min={0.35} max={1} stap={0.05} zet={setD2} toon={`× ${getal(d2)}`} />
          <Figuur figuur={{ soort: 'buis', diameters: [1, d2, 1] }} />
          <p className="text-sm">v₂ = <b>{getal(vn.v2)} m/s</b> (was 0,5) · P₂ = <b>{getal(vn.P2 / 1000)} kPa</b> (was 13)</p>
        </Blok>
        <Blok titel="Laplace: twee alveolen" wet="\Delta P = \frac{2\gamma}{R}" les="Zonder surfactant heeft de kleinste alveole de grootste druk en loopt ze leeg in de grote. Surfactant verlaagt γ vooral in kleine alveolen.">
          <Schuif label="Straal alveole 2 (alveole 1 = 50 µm)" waarde={r2} min={25} max={150} stap={5} zet={setR2} toon={`${r2} µm`} />
          <Staaf label="ΔP alveole 1" w={lp.P1} max={4000} tekst={`${getal(lp.P1)} Pa`} />
          <Staaf label="ΔP alveole 2" w={lp.P2} max={4000} tekst={`${getal(lp.P2)} Pa`} />
          <p className="text-sm">Lucht stroomt {lp.stroomtNaar === 0 ? 'niet: gelijke druk' : `naar alveole ${lp.stroomtNaar}`}.</p>
        </Blok>
        <Blok titel="Doppler" wet="f' = \frac{f}{1 \mp v_b/v}\quad f' = f(1 \pm v_w/v)" les="Naderen: hogere toon; verwijderen: lagere. Een bewegende bron en een bewegende waarnemer geven niet precies hetzelfde.">
          <div className="flex gap-2 text-xs">{(['bron', 'waarnemer'] as const).map((w) => <button key={w} type="button" className={`btn ${wie === w ? 'btn-primary' : ''}`} onClick={() => setWie(w)}>{w === 'bron' ? 'Bewegende bron' : 'Bewegende waarnemer'}</button>)}</div>
          <Schuif label="Snelheid (+ = naderen)" waarde={vs} min={-150} max={150} stap={5} zet={setVs} toon={`${vs} m/s`} />
          <p className="text-sm">440 Hz wordt <b>{getal(fD)} Hz</b></p>
        </Blok>
        <Blok titel="Decibel en 1/R²" wet="I = \frac{nP}{4\pi R^2},\; \beta = 10\log\frac{I}{I_0}" les="Intensiteiten tellen op, decibels niet. Dubbele afstand: −6 dB. Dubbel zoveel bronnen: +3 dB.">
          <Schuif label="Aantal bronnen" waarde={n} min={1} max={20} stap={1} zet={setN} toon={String(n)} />
          <Schuif label="Afstand R" waarde={R} min={0.5} max={8} stap={0.5} zet={setR_} toon={`${getal(R)} m`} />
          <p className="text-sm">β = <b>{getal(db.beta)} dB</b> · I = {getal(db.I)} W/m²</p>
        </Blok>
        <Blok titel="Staande golven" wet="f_n = n\frac{v}{2l},\; \lambda_n = \frac{2l}{n}" les="Meer buiken of een kortere snaar: hogere frequentie. De amplitude speelt geen rol.">
          <Schuif label="Aantal buiken n" waarde={bk} min={1} max={5} stap={1} zet={setBk} toon={String(bk)} />
          <Schuif label="Lengte l" waarde={lSnaar} min={0.3} max={1.2} stap={0.05} zet={setLSnaar} toon={`${getal(lSnaar * 100)} cm`} />
          <Figuur figuur={{ soort: 'snaar', n: bk, lengte: lSnaar, amplitude: 1 }} />
          <p className="text-sm">f = <b>{getal(sn.f)} Hz</b> · λ = {getal(sn.lambda)} m (v = {getal(sn.v)} m/s)</p>
        </Blok>
        <Blok titel="Dipool in een uniform veld" wet="\tau = pE\sin\theta,\; U = -pE\cos\theta" les="Het krachtmoment draait de dipool naar het veld; daar is U minimaal en τ nul (stabiel evenwicht).">
          <Schuif label="Hoek θ met het veld" waarde={th} min={0} max={180} stap={5} zet={setTh} toon={`${th}°`} />
          <PlotSvg plot={{ soort: 'plot', x: { label: 'θ (°)', min: 0, max: 180, ticks: [0, 45, 90, 135, 180] }, y: { label: 'τ en U (× pE)', min: -1.1, max: 1.1 }, lijnen: [{ punten: Array.from({ length: 37 }, (_, i) => [i * 5, Math.sin((i * 5 * Math.PI) / 180)] as [number, number]), label: 'τ' }, { punten: Array.from({ length: 37 }, (_, i) => [i * 5, -Math.cos((i * 5 * Math.PI) / 180)] as [number, number]), label: 'U', stippel: true }], punten: [{ x: th, y: dp.tau / 1e-24, label: '' }] }} />
        </Blok>
        <Blok titel="Membraanpotentiaal (Nernst voor K⁺)" wet="E = \frac{2{,}303\,k_BT}{e}\log\frac{[K^+]_{uit}}{[K^+]_{in}}" les="Meer K⁺ buiten maakt E_K minder negatief: hyperkaliëmie depolariseert de cel. V_m = V_in − V_uit.">
          <Schuif label="[K⁺] buiten ([K⁺] binnen = 140 mM)" waarde={kUit} min={2} max={20} stap={0.5} zet={setKUit} toon={`${getal(kUit)} mM`} />
          <p className="text-sm"><Rijk tekst="$E_K$" /> = <b>{getal(mp.E_K * 1000)} mV</b></p>
        </Blok>
      </div>
    </div>
  )
}
