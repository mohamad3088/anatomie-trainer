// Diagnostiek en screening (H12): (a) 2 × 2-rekenaar met PPV en NPV tegen de prevalentie, (b) Fagan-nomogram,
// (c) PIRT, (d) bias herkennen. Rekenlogica in logica/diagnostiek.ts (getest); formules exact zoals in H12.
import { useMemo, useState } from 'react'
import { PaginaTitel } from '../../../components/Pagina'
import { DATA } from '../bank'
import { nl, pct, schudMet, tex } from '../logica/basis'
import { BIAS, BIAS_SCENARIOS, optiesVoor, type BiasScenario, type Familie } from '../logica/biasScenarios'
import { SECTIE, pirtTabel } from '../logica/bron'
import { curve, faganLinks, faganMidden, faganRechts, lrUitleg, maten, nakans, odds, tabelHeel } from '../logica/diagnostiek'
import { sectieTitel } from '../inhoud'
import type { Opgave } from '../types'
import Formule from '../ui/Formule'
import Kaart from '../ui/Kaart'
import { Kader, Keuze, Schuif, TabelMd, Uitleg } from '../ui/interactief/Bouw'
import { logOefening, oefId } from '../ui/interactief/log'
import PicoBouwer from '../ui/interactief/PicoBouwer'

const getal = (x: number) => (Number.isFinite(x) ? nl(x, 0) : '–')
const getalTex = (x: number) => (Number.isFinite(x) ? tex(x, 0) : '–')
const p1 = (x: number) => (Number.isFinite(x) ? pct(x, 1) : '–')
const r2 = (x: number) => (Number.isFinite(x) ? nl(x, 2) : '–')
/** logaritmisch schuifje: positie 0–1000 → waarde tussen van en tot */
const logSchaal = (van: number, tot: number) => ({ naar: (s: number) => van * (tot / van) ** (s / 1000), van: (w: number) => Math.round((1000 * Math.log(w / van)) / Math.log(tot / van)) })

// ---------------------------------------------------------------- (a) 2 × 2-rekenaar
const PREV = logSchaal(0.001, 0.6)

function PpvGrafiek({ sens, spec, prev }: { sens: number; spec: number; prev: number }) {
  const W = 340
  const H = 170
  const L = 34
  const pts = curve(sens, spec, 0.001, 0.6)
  const x = (p: number) => L + ((Math.log10(p) + 3) / (Math.log10(0.6) + 3)) * (W - L - 8)
  const y = (v: number) => 10 + (1 - v) * (H - 40)
  const lijn = (k: 'ppv' | 'npv') => pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.prev).toFixed(1)},${y(p[k]).toFixed(1)}`).join(' ')
  const nu = curve(sens, spec, prev, prev, 1)[0]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-xl" role="img" aria-label="PPV en NPV tegen de prevalentie">
      {[0, 0.25, 0.5, 0.75, 1].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - 8} y1={y(v)} y2={y(v)} stroke="currentColor" opacity={0.12} />
          <text x={L - 4} y={y(v) + 3} fontSize={9} textAnchor="end" fill="currentColor">{v * 100}%</text>
        </g>
      ))}
      {[0.001, 0.01, 0.1, 0.5].map((p) => (
        <text key={p} x={x(p)} y={H - 18} fontSize={9} textAnchor="middle" fill="currentColor">{nl(p * 100, p < 0.01 ? 1 : 0)}%</text>
      ))}
      <text x={(W + L) / 2} y={H - 4} fontSize={10} textAnchor="middle" fill="currentColor">prevalentie (logaritmische as)</text>
      <path d={lijn('npv')} fill="none" stroke="#64748b" strokeWidth={2} strokeDasharray="5 3" />
      <path d={lijn('ppv')} fill="none" stroke="#1d6fb8" strokeWidth={2.5} />
      <line x1={x(prev)} x2={x(prev)} y1={y(1)} y2={y(0)} stroke="currentColor" opacity={0.5} strokeDasharray="2 2" />
      <circle cx={x(prev)} cy={y(nu.ppv)} r={4} fill="#1d6fb8" />
      <circle cx={x(prev)} cy={y(nu.npv)} r={4} fill="#64748b" />
      <line x1={L + 8} x2={L + 26} y1={y(0.88)} y2={y(0.88)} stroke="#1d6fb8" strokeWidth={2.5} />
      <text x={L + 30} y={y(0.88) + 3} fontSize={10} fill="#1d6fb8" fontWeight={700}>PPV = {p1(nu.ppv)}</text>
      <line x1={L + 8} x2={L + 26} y1={y(0.74)} y2={y(0.74)} stroke="#64748b" strokeWidth={2} strokeDasharray="5 3" />
      <text x={L + 30} y={y(0.74) + 3} fontSize={10} fill="#64748b" fontWeight={700}>NPV = {p1(nu.npv)}</text>
    </svg>
  )
}

function Rekenaar({ opLr }: { opLr: (lr: { plus: number; min: number; prev: number }) => void }) {
  const [sens, setSens] = useState(0.95)
  const [spec, setSpec] = useState(0.95)
  const [prevS, setPrevS] = useState(PREV.van(0.01))
  const [N, setN] = useState<'10' | '100' | '1000' | '10000'>('10000')
  const prev = PREV.naar(prevS)
  const t = tabelHeel(sens, spec, prev, Number(N))
  const m = maten(t)
  const zet = (s: number, sp: number, p: number, n: typeof N) => { setSens(s); setSpec(sp); setPrevS(PREV.van(p)); setN(n) }
  const cel = 'border border-slate-300 px-2 py-1 text-right tabular-nums dark:border-slate-600'
  return (
    <Kader titel="De 2 × 2-tabel en de maten" kort="Sensitiviteit en specificiteit horen bij de test; de predictieve waarden hangen af van de prevalentie." secties={[SECTIE.maten, SECTIE.predictief, SECTIE.valsPositief]}>
      <div className="flex flex-wrap gap-2">
        <button className="btn" onClick={() => zet(2 / 3, 4 / 7, 0.3, '10')}>Voorbeeld: tien mannen staan terecht</button>
        <button className="btn" onClick={() => zet(0.95, 0.95, 0.01, '10000')}>Voorbeeld: screening (1 %, 95 % / 95 %)</button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Schuif naam="Sensitiviteit" waarde={sens} min={0.5} max={0.999} stap={0.001} zet={setSens} tekst={p1(sens)} />
        <Schuif naam="Specificiteit" waarde={spec} min={0.5} max={0.999} stap={0.001} zet={setSpec} tekst={p1(spec)} />
        <Schuif naam="Prevalentie (voorkans)" waarde={prevS} min={0} max={1000} zet={setPrevS} tekst={pct(prev, prev < 0.01 ? 2 : 1)} />
        <Keuze label="Aantal personen N" waarde={N} zet={setN} opties={[['10', '10'], ['100', '100'], ['1000', '1.000'], ['10000', '10.000']]} />
      </div>
      <div className="overflow-x-auto">
        <table className="border-collapse text-sm">
          <thead><tr><th /><th className={cel}>Ziekte +</th><th className={cel}>Ziekte −</th><th className={cel}>Totaal</th></tr></thead>
          <tbody>
            <tr><th className={`${cel} text-left`}>Test +</th><td className={cel}>TP = {getal(t.TP)}</td><td className={cel}>FP = {getal(t.FP)}</td><td className={cel}>{getal(t.TP + t.FP)}</td></tr>
            <tr><th className={`${cel} text-left`}>Test −</th><td className={cel}>FN = {getal(t.FN)}</td><td className={cel}>TN = {getal(t.TN)}</td><td className={cel}>{getal(t.FN + t.TN)}</td></tr>
            <tr><th className={`${cel} text-left`}>Totaal</th><td className={cel}>{getal(t.TP + t.FN)}</td><td className={cel}>{getal(t.FP + t.TN)}</td><td className={cel}>{getal(m.totaal)}</td></tr>
          </tbody>
        </table>
      </div>
      <div className="grid gap-2 text-sm sm:grid-cols-2">
        <Uitleg><Formule tex={`\\text{sens} = \\frac{TP}{TP+FN} = \\frac{${getalTex(t.TP)}}{${getalTex(t.TP + t.FN)}}`} /> = <b>{p1(m.sens)}</b></Uitleg>
        <Uitleg><Formule tex={`\\text{spec} = \\frac{TN}{TN+FP} = \\frac{${getalTex(t.TN)}}{${getalTex(t.TN + t.FP)}}`} /> = <b>{p1(m.spec)}</b></Uitleg>
        <Uitleg><Formule tex={`PPV = \\frac{TP}{TP+FP} = \\frac{${getalTex(t.TP)}}{${getalTex(t.TP + t.FP)}}`} /> = <b>{p1(m.ppv)}</b></Uitleg>
        <Uitleg><Formule tex={`NPV = \\frac{TN}{TN+FN} = \\frac{${getalTex(t.TN)}}{${getalTex(t.TN + t.FN)}}`} /> = <b>{p1(m.npv)}</b></Uitleg>
        <Uitleg><Formule tex={'LR^+ = \\frac{\\text{sens}}{1-\\text{spec}}'} /> = <b>{r2(m.lrPlus)}</b></Uitleg>
        <Uitleg><Formule tex={'LR^- = \\frac{1-\\text{sens}}{\\text{spec}}'} /> = <b>{r2(m.lrMin)}</b></Uitleg>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">De tabel telt hele personen; de maten zijn uit die afgeronde tabel berekend. Let op: PPV = TP / (TP + FP), van de testpositieven.</p>
      <PpvGrafiek sens={sens} spec={spec} prev={prev} />
      <p className="text-sm">Schuif de prevalentie naar 1 % of lager en kijk hoe de <b>PPV instort</b>: bij screening in een gezonde bevolking is een positief resultaat meestal vals positief. Sensitiviteit en specificiteit veranderen niet.</p>
      <button className="btn" onClick={() => opLr({ plus: m.lrPlus, min: m.lrMin, prev })}>Gebruik deze voorkans en LR in het Fagan-nomogram</button>
    </Kader>
  )
}

// ---------------------------------------------------------------- (b) Fagan-nomogram
const VOOR = logSchaal(0.001, 0.99)
const LR = logSchaal(0.01, 100)
const KANS_TIK = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.5, 0.7, 0.8, 0.9, 0.95, 0.98, 0.99, 0.995, 0.999]
const LR_TIK = [0.01, 0.1, 0.5, 1, 2, 10, 100]

function Fagan({ start }: { start: { voor: number; lr: number; n: number } }) {
  const [voorS, setVoorS] = useState(VOOR.van(start.voor))
  const [lrS, setLrS] = useState(LR.van(start.lr))
  const [vorige, setVorige] = useState(start.n)
  if (vorige !== start.n) {
    setVorige(start.n)
    setVoorS(VOOR.van(start.voor))
    setLrS(LR.van(Math.min(100, Math.max(0.01, start.lr))))
  }
  const voor = VOOR.naar(voorS)
  const lr = LR.naar(lrS)
  const na = nakans(voor, lr)
  const W = 300
  const H = 360
  const a = 22
  const y0 = H / 2 + 8
  const xs = [40, 150, 260]
  const yL = y0 + faganLinks(voor, a)
  const yM = y0 + faganMidden(lr, a)
  const yR = y0 + faganRechts(na, a)
  const lbl = (p: number) => `${nl(p * 100, p < 0.01 || p > 0.99 ? 1 : 0)}`
  return (
    <Kader titel="Fagan-nomogram: van voorkans naar nakans" kort="Trek een rechte lijn van de voorkans door de likelihood ratio: waar ze de rechteras snijdt, lees je de nakans." secties={[SECTIE.lr]}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Schuif naam="Voorkans" waarde={voorS} min={0} max={1000} zet={setVoorS} tekst={pct(voor, voor < 0.01 ? 2 : 1)} />
        <Schuif naam="Likelihood ratio" waarde={lrS} min={0} max={1000} zet={setLrS} tekst={nl(lr, lr < 1 ? 3 : 2)} />
      </div>
      <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,20rem)_1fr]">
        <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto w-full max-w-xs overflow-hidden" role="img" aria-label="Fagan-nomogram">
          <defs><clipPath id="fagan-clip"><rect x={0} y={24} width={W} height={H - 28} /></clipPath></defs>
          {xs.map((x) => <line key={x} x1={x} x2={x} y1={26} y2={H - 4} stroke="currentColor" opacity={0.6} />)}
          {KANS_TIK.map((p) => (
            <g key={p} fontSize={8} fill="currentColor">
              <line x1={xs[0] - 4} x2={xs[0]} y1={y0 + faganLinks(p, a)} y2={y0 + faganLinks(p, a)} stroke="currentColor" />
              <text x={xs[0] - 6} y={y0 + faganLinks(p, a) + 3} textAnchor="end">{lbl(p)}</text>
              <line x1={xs[2]} x2={xs[2] + 4} y1={y0 + faganRechts(p, a)} y2={y0 + faganRechts(p, a)} stroke="currentColor" />
              <text x={xs[2] + 6} y={y0 + faganRechts(p, a) + 3}>{lbl(p)}</text>
            </g>
          ))}
          {LR_TIK.map((l) => (
            <g key={l} fontSize={8} fill="currentColor">
              <line x1={xs[1] - 4} x2={xs[1] + 4} y1={y0 + faganMidden(l, a)} y2={y0 + faganMidden(l, a)} stroke="currentColor" />
              <text x={xs[1] + 6} y={y0 + faganMidden(l, a) + 3} fontSize={9}>{nl(l, l < 0.1 ? 2 : l < 1 ? 1 : 0)}</text>
            </g>
          ))}
          <text x={xs[0]} y={10} fontSize={9} textAnchor="middle" fill="currentColor">voorkans %</text>
          <text x={xs[1]} y={10} fontSize={9} textAnchor="middle" fill="currentColor">LR</text>
          <text x={xs[2]} y={10} fontSize={9} textAnchor="middle" fill="currentColor">nakans %</text>
          <line x1={xs[0]} x2={xs[2]} y1={yL} y2={yR} stroke="#1d6fb8" strokeWidth={2.5} clipPath="url(#fagan-clip)" />
          <circle cx={xs[0]} cy={yL} r={4} fill="#1d6fb8" />
          <circle cx={xs[1]} cy={yM} r={4} fill="#1d6fb8" />
          {yR > 24 && yR < H - 4 && <circle cx={xs[2]} cy={yR} r={5} fill="#1d6fb8" />}
        </svg>
        <Uitleg>
          <p>Narekenen met odds:</p>
          <p className="mt-1"><Formule tex={`\\text{odds}_{voor} = \\frac{${tex(voor, 3)}}{1-${tex(voor, 3)}} = ${tex(odds(voor), 3)}`} /></p>
          <p className="mt-1"><Formule tex={`\\text{odds}_{na} = ${tex(odds(voor), 3)} \\times ${tex(lr, 2)} = ${tex(odds(voor) * lr, 3)}`} /></p>
          <p className="mt-1"><Formule tex={`\\text{nakans} = \\frac{\\text{odds}_{na}}{1+\\text{odds}_{na}}`} /> = <b>{pct(na, na < 0.01 ? 2 : 1)}</b></p>
          <p className="mt-2">LR {nl(lr, 2)}: {lrUitleg(lr)} (tabel in H12).</p>
        </Uitleg>
      </div>
    </Kader>
  )
}

// ---------------------------------------------------------------- (d) bias herkennen
function biasOpgave(s: BiasScenario): Opgave {
  const opties = optiesVoor(s, Math.random)
  return {
    id: oefId(`bias-${s.id}`),
    variant: opties.join(','),
    hoofdstuk: 12,
    blok: 'verbakel',
    vaardigheid: 'herkennen',
    stam: `${s.tekst}\n\n**Welke bias of welk probleem is dit?**`,
    opties: opties.map((b) => ({ tekst: `${BIAS[b].naam}${BIAS[b].aanvulling ? ' (aanvulling)' : ''}`, juist: b === s.juist, sleutel: b, waarom: b === s.juist ? undefined : `${BIAS[b].naam}: ${BIAS[b].wat}.` })),
    vasteVolgorde: true,
    uitleg: s.uitleg,
    sectie: s.sectie,
    kop: sectieTitel(s.sectie),
    concepten: [],
    label: BIAS[s.juist].familie === 'screening' ? 'Bias bij screening' : 'Bias in een diagnostische studie',
  }
}

function BiasHerkennen() {
  const [fam, setFam] = useState<Familie | 'beide'>('beide')
  const lijst = useMemo(() => schudMet(BIAS_SCENARIOS.filter((s) => fam === 'beide' || BIAS[s.juist].familie === fam), Math.random), [fam])
  const [i, setI] = useState(0)
  const s = lijst[i % lijst.length]
  const o = useMemo(() => biasOpgave(s), [s, i])
  return (
    <Kader titel="Bias herkennen" kort={`${lijst.length} korte scenario's, alleen met wat H12 zegt.`} secties={['tbs12-1-spectrumbias', 'tbs12-2-bias-door-referentiestandaard', 'tbs12-3-observer-bias-blindering', 'tbs12-bias-screening']}>
      <Keuze waarde={fam} zet={(f) => { setFam(f); setI(0) }} opties={[['beide', 'Alles'], ['diagnostisch', 'Diagnostische studie'], ['screening', 'Screening']]} />
      <p className="text-xs text-slate-500 dark:text-slate-400">Scenario {(i % lijst.length) + 1} van {lijst.length}</p>
      <Kaart key={`${fam}-${i}`} opgave={o} onAntwoord={(u) => logOefening(u.kaartId, { juist: u.juist, ms: u.ms, gegeven: u.gegeven, hoofdstuk: 12 })} onVolgende={() => setI((x) => x + 1)} />
    </Kader>
  )
}

export default function ThkBiostatDiagnostiek() {
  const [fagan, setFagan] = useState({ voor: 0.3, lr: 1.56, n: 0 })
  const pirt = useMemo(() => DATA.pico.filter((p) => p.soort === 'pirt'), [])
  return (
    <div className="space-y-4">
      <PaginaTitel>Diagnostiek en screening</PaginaTitel>
      <p className="text-sm text-slate-600 dark:text-slate-400">Reken de maten van een diagnostische test uit, zie wat de prevalentie doet, ga van voorkans naar nakans en herken bias bij diagnostische studies en screening.</p>
      <Rekenaar opLr={({ plus, prev }) => { setFagan((f) => ({ voor: Math.min(0.99, Math.max(0.001, prev)), lr: plus, n: f.n + 1 })); document.getElementById('fagan')?.scrollIntoView({ behavior: 'smooth' }) }} />
      <div id="fagan"><Fagan start={fagan} /></div>
      <Kader titel="PIRT: de PICO van een diagnostische studie" kort="R = reference standard (referentiestandaard), T = target condition." secties={[SECTIE.pirt]}>
        <TabelMd rijen={pirtTabel()} klein />
        <PicoBouwer casussen={pirt} />
      </Kader>
      <BiasHerkennen />
    </div>
  )
}
