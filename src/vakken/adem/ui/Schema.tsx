// Eigen schema's die geen grafiek zijn: zones van West en dynamische compressie.

const ZONES = [
  { naam: 'Zone 1', regel: 'P_A > P_a > P_v', flow: 'dicht: geen flow', links: 3, rechts: 3 },
  { naam: 'Zone 2', regel: 'P_a > P_A > P_v', flow: 'drijvende druk P_a − P_A', links: 18, rechts: 7 },
  { naam: 'Zone 3', regel: 'P_a > P_v > P_A', flow: 'drijvende druk P_a − P_v', links: 22, rechts: 20 },
  { naam: 'Zone 4', regel: 'P_IP minder negatief', flow: 'extra-alveolair nauwer: minder flow', links: 14, rechts: 12 },
]

export function West() {
  return (
    <figure className="mx-auto w-full max-w-md">
      <figcaption className="text-center text-sm font-medium">Zones van West (rechtopstaand, van apex naar basis)</figcaption>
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

const PANELEN = [
  { titel: 'Krachtige inademing', pip: '−20', pa: '−15', punten: ['−12', '−8', '−4'], tm: ['+8', '+12', '+16'], breedte: [20, 20, 20], mond: '0' },
  { titel: 'Krachtige uitademing', pip: '+10', pa: '+15', punten: ['+12', '+8', '+4'], tm: ['+2', '−2', '−6'], breedte: [18, 9, 4], mond: '0' },
  { titel: 'Uitademen met getuite lippen', pip: '+10', pa: '+15', punten: ['+14', '+13', '+12'], tm: ['+4', '+3', '+2'], breedte: [18, 17, 16], mond: '+10' },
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
