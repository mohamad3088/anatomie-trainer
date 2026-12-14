// Eigen schema's die geen grafiek zijn: zones van West, dynamische compressie, long in thorax en de cascade met oorzaken.
import { fmt } from '../../celbiologie/basis'
import { COMPRESSIE, CYCLUS } from '../generatoren'

const ZONES = [
  { naam: 'Zone 1', regel: 'P_A > P_a > P_v', flow: 'dicht: geen flow', links: 3, rechts: 3 },
  { naam: 'Zone 2', regel: 'P_a > P_A > P_v', flow: 'drijvende druk P_a − P_A', links: 18, rechts: 7 },
  { naam: 'Zone 3', regel: 'P_a > P_v > P_A', flow: 'drijvende druk P_a − P_v', links: 22, rechts: 20 },
  { naam: 'Zone 4', regel: 'P_IP minder negatief', flow: 'extra-alveolair nauwer: minder flow', links: 14, rechts: 12 },
]

export function West({ handstand }: { handstand?: boolean }) {
  return (
    <figure className="mx-auto w-full max-w-md">
      <figcaption className="text-center text-sm font-medium">{handstand ? 'Zones van West in handstand (boven = longbasis, onder = longapex)' : 'Zones van West (rechtopstaand, van apex naar basis)'}</figcaption>
      <svg viewBox="0 0 360 372" className="h-auto w-full" role="img" aria-label="Zones van West met per zone het capillair en de rangorde van de drukken" fill="currentColor" fontSize="11">
        {ZONES.map((z, i) => {
          const y = 8 + i * 88
          const c = y + 40
          return (
            <g key={z.naam}>
              <rect x="1" y={y} width="358" height="84" rx="8" fill="none" stroke="currentColor" opacity="0.25" />
              <text x="10" y={y + 18} fontWeight="700">{z.naam}</text>
              <text x="10" y={y + 36}>{z.regel}</text>
              <path d={`M200 ${c - z.links / 2} C 240 ${c - z.links / 2}, 280 ${c - z.rechts / 2}, 330 ${c - z.rechts / 2} L 330 ${c + z.rechts / 2} C 280 ${c + z.rechts / 2}, 240 ${c + z.links / 2}, 200 ${c + z.links / 2} Z`} fill="var(--color-teal-500)" opacity="0.55" stroke="var(--color-teal-700)" />
              <text x="192" y={c + 4} textAnchor="end">a</text>
              <text x="338" y={c + 4}>v</text>
              <text x="265" y={y + 16} textAnchor="middle">alveool</text>
              <text x="180" y={y + 76}>{z.flow}</text>
            </g>
          )
        })}
      </svg>
      <p className="text-xs text-slate-500">Naar beneden stijgen P_a en P_v (zwaartekracht), P_A blijft 0. De flow per volume-eenheid neemt toe van zone 1 tot zone 3 en daalt weer licht in zone 4.</p>
    </figure>
  )
}

// drukken in de luchtweg en transmurale drukken komen uit dezelfde tabel als de generator
const teken = (x: number) => (x > 0 ? '+' : '') + fmt(x)
const paneel = (titel: string, c: (typeof COMPRESSIE)[keyof typeof COMPRESSIE], pa: string, breedte: number[], mond: string) => ({ titel, pip: teken(c.pip), pa, punten: c.lucht.map(teken), tm: c.lucht.map((x) => teken(x - c.pip)), breedte, mond })
export const PANELEN = [
  paneel('Krachtige inademing', COMPRESSIE.inspiratie, '−15', [20, 20, 20], '0'),
  paneel('Krachtige uitademing', COMPRESSIE.expiratie, '+15', [18, 9, 4], '0'),
  paneel('Uitademen met getuite lippen', COMPRESSIE.lippen, '+15', [18, 17, 16], '+10'),
]

export function Compressie() {
  return (
    <figure className="mx-auto w-full max-w-md space-y-2">
      <figcaption className="text-center text-sm font-medium">Dynamische compressie (cmH₂O)</figcaption>
      {PANELEN.map((p) => (
        <svg key={p.titel} viewBox="0 0 360 120" className="h-auto w-full" role="img" aria-label={`${p.titel}: intrapleurale druk ${p.pip}, luchtwegdruk van alveool naar mond ${p.punten.join(', ')}`} fill="currentColor" fontSize="11">
          <rect x="1" y="1" width="358" height="118" rx="8" fill="none" stroke="currentColor" opacity="0.25" />
          <text x="10" y="17" fontWeight="700">{p.titel}</text>
          <text x="350" y="17" textAnchor="end">P_IP = {p.pip}</text>
          <circle cx="52" cy="66" r="30" fill="var(--color-teal-500)" opacity="0.35" stroke="var(--color-teal-700)" />
          <text x="52" y="70" textAnchor="middle">P_A {p.pa}</text>
          <path d={`M82 ${66 - p.breedte[0] / 2} L 140 ${66 - p.breedte[0] / 2} L 210 ${66 - p.breedte[1] / 2} L 280 ${66 - p.breedte[2] / 2} L 320 ${66 - p.breedte[2] / 2} L 320 ${66 + p.breedte[2] / 2} L 280 ${66 + p.breedte[2] / 2} L 210 ${66 + p.breedte[1] / 2} L 140 ${66 + p.breedte[0] / 2} L 82 ${66 + p.breedte[0] / 2}`} fill="var(--color-teal-500)" opacity="0.25" stroke="var(--color-teal-700)" />
          {[125, 205, 285].map((x, i) => (
            <g key={x}>
              <text x={x} y="45" textAnchor="middle">{p.punten[i]}</text>
              <text x={x} y="95" textAnchor="middle" fontWeight="600">TM {p.tm[i]}</text>
            </g>
          ))}
          <text x="340" y="70" textAnchor="middle">{p.mond}</text>
          <text x="340" y="86" textAnchor="middle" opacity="0.7">mond</text>
        </svg>
      ))}
      <p className="text-xs text-slate-500">Transmuraal (TM) = druk in de luchtweg − P_IP. Waar TM 0 wordt (gelijkedrukpunt) begint stroomafwaarts de compressie.</p>
    </figure>
  )
}

/** Long en thoraxwand halfweg de uitademing (moment D van de ademcyclus). */
export function Thorax() {
  const d = CYCLUS[3]
  return (
    <figure className="mx-auto w-full max-w-md">
      <figcaption className="text-center text-sm font-medium">Long in thorax, halfweg de uitademing (cmH₂O)</figcaption>
      <svg viewBox="0 0 360 270" className="h-auto w-full" role="img" aria-label={`Alveool in de thorax: alveolaire druk ${teken(d.pa)}, intrapleurale druk ${fmt(d.pip)}, lucht stroomt naar buiten`} fill="currentColor" fontSize="12">
        <rect x="60" y="62" width="240" height="160" rx="14" fill="none" stroke="currentColor" strokeWidth="5" />
        <text x="180" y="240" textAnchor="middle">thoraxwand</text>
        <circle cx="180" cy="152" r="52" fill="var(--color-teal-500)" opacity="0.3" stroke="var(--color-teal-700)" />
        <path d="M170 101 L170 30 M190 101 L190 30" stroke="var(--color-teal-700)" fill="none" />
        <path d="M180 92 L180 40 M180 30 L172 46 L188 46 Z" stroke="currentColor" strokeWidth="4" fill="currentColor" />
        <text x="198" y="34">mond: P_B = 0</text>
        <text x="198" y="52" fontWeight="600">lucht naar buiten</text>
        <text x="180" y="156" textAnchor="middle" fontWeight="700">P_A = {teken(d.pa)}</text>
        <text x="70" y="156" fontWeight="700">P_IP = {fmt(d.pip)}</text>
        {([[180, 210, 0, -1], [225, 182, -0.83, -0.55], [135, 182, 0.83, -0.55], [225, 122, -0.83, 0.55]] as const).map(([x, y, dx, dy]) => (
          <g key={`${x}-${y}`} stroke="var(--color-teal-700)" strokeWidth="2">
            <line x1={x} y1={y} x2={x + dx * 18} y2={y + dy * 18} />
            <path d="M5 0 L-4 -5 L-4 5 Z" fill="var(--color-teal-700)" stroke="none" transform={`translate(${x + dx * 18} ${y + dy * 18}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`} />
          </g>
        ))}
        <text x="180" y="262" textAnchor="middle" fontSize="11">pijltjes: elastische terugvering van de long</text>
      </svg>
      <p className="text-center text-xs text-slate-500">P_TP = P_A − P_IP = {teken(d.pa - d.pip)} (statisch, volume nog boven FRC) · P_A = {teken(d.pa)} (dynamisch, drijft de flow)</p>
    </figure>
  )
}

const TRAPPEN = [['lucht', 159], ['trachea', 150], ['alveool', 100], ['arterie', 92], ['capillair', 50], ['mitoch.', 30]] as const
const OORZAKEN = [
  { x: 40, po2: 159, tekst: 'lage P_IO₂ (hoogte, lage F_IO₂): A-a normaal' },
  { x: 152, po2: 100, tekst: 'alveolaire hypoventilatie (CO₂ ↑): A-a normaal' },
  { x: 180, po2: 92, tekst: 'diffusiestoornis, V̇/Q̇-mismatch, shunt: A-a ↑' },
]

export function CascadeOorzaken() {
  const Y = (p: number) => 180 - p
  return (
    <figure className="mx-auto w-full max-w-md">
      <figcaption className="text-center text-sm font-medium">Zuurstofcascade met de oorzaken van hypoxemie (PO₂ in mmHg)</figcaption>
      <svg viewBox="0 -18 360 218" className="h-auto w-full" role="img" aria-label={`Zuurstofcascade. ${OORZAKEN.map((o, i) => `${i + 1}: ${o.tekst}`).join('. ')}`} fill="currentColor" fontSize="11">
        <path d={TRAPPEN.map(([, p], i) => `${i ? 'L' : 'M'}${12 + i * 56} ${Y(p)} L${12 + (i + 1) * 56} ${Y(p)}`).join(' ')} fill="none" stroke="var(--color-teal-600)" strokeWidth="2.5" />
        {TRAPPEN.map(([naam, p], i) => (
          <g key={naam}>
            <text x={40 + i * 56} y={Y(p) + 14} textAnchor="middle">{p}</text>
            <text x={40 + i * 56} y="196" textAnchor="middle">{naam}</text>
          </g>
        ))}
        {OORZAKEN.map((o, i) => (
          <g key={o.tekst}>
            <path d={`M${o.x} ${Y(o.po2) - 28} L${o.x} ${Y(o.po2) - 4} M${o.x - 4} ${Y(o.po2) - 10} L${o.x} ${Y(o.po2) - 3} L${o.x + 4} ${Y(o.po2) - 10}`} stroke="#ef4444" strokeWidth="2" fill="none" />
            <text x={o.x + 7} y={Y(o.po2) - 18} fontWeight="700">{i + 1}</text>
          </g>
        ))}
      </svg>
      <ol className="list-decimal pl-5 text-xs">
        {OORZAKEN.map((o) => <li key={o.tekst}>{o.tekst}</li>)}
      </ol>
    </figure>
  )
}
