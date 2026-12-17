// Eigen schetsen van radiologische tekens (geen echte beelden): schematisch, zwart-wit op een donker "beeld".
// Geen tekst in de schets die het antwoord verklapt; alleen fasen of modaliteit als dat nodig is.
const ACHTER = '#0f172a'
const WEEFSEL = '#64748b'
const LICHT = '#e2e8f0'
const LUCHT = '#020617'

function Kader({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <svg viewBox="0 0 200 140" className="mx-auto block h-auto w-full max-w-sm rounded-xl" role="img" aria-label={label ?? 'schets van een radiologisch teken'}>
      <rect width="200" height="140" fill={ACHTER} />
      {children}
    </svg>
  )
}

export default function TekenSvg({ id }: { id: string }) {
  switch (id) {
    case 'whirl': {
      // spiraal van mesenteriale vaten rond de draaiingsas
      const spiraal = (fase: number) => Array.from({ length: 60 }, (_, k) => { const t = (k / 59) * 4 * Math.PI; const r = 4 + t * 4.2; return `${k ? 'L' : 'M'}${(100 + r * Math.cos(t + fase)).toFixed(1)} ${(70 + r * 0.8 * Math.sin(t + fase)).toFixed(1)}` }).join(' ')
      return (
        <Kader>
          <ellipse cx="100" cy="70" rx="85" ry="60" fill={WEEFSEL} opacity="0.35" />
          <path d={spiraal(0)} fill="none" stroke={LICHT} strokeWidth="3" />
          <path d={spiraal(Math.PI)} fill="none" stroke={LICHT} strokeWidth="2" opacity="0.6" />
          <circle cx="100" cy="70" r="4" fill={LICHT} />
        </Kader>
      )
    }
    case 'koffieboon':
      return (
        <Kader>
          <path d="M40 130 C20 60 60 10 100 12 C140 10 180 60 160 130 Z" fill={LUCHT} stroke={LICHT} strokeWidth="3" />
          <path d="M100 18 C96 60 100 100 100 130" stroke={LICHT} strokeWidth="5" fill="none" />
          <path d="M20 130 Q60 120 100 130 Q140 120 180 130" stroke={WEEFSEL} strokeWidth="2" fill="none" />
        </Kader>
      )
    case 'target':
      return (
        <Kader>
          {[52, 42, 32, 22, 12].map((r, i) => <circle key={r} cx="100" cy="70" r={r} fill={i % 2 ? WEEFSEL : LICHT} opacity={i % 2 ? 0.9 : 0.85} />)}
        </Kader>
      )
    case 'double-bubble':
      return (
        <Kader>
          <rect x="10" y="10" width="180" height="120" fill={WEEFSEL} opacity="0.5" />
          <circle cx="75" cy="62" r="34" fill={LUCHT} stroke={LICHT} strokeWidth="2" />
          <circle cx="135" cy="78" r="20" fill={LUCHT} stroke={LICHT} strokeWidth="2" />
          <line x1="44" y1="78" x2="106" y2="78" stroke={LICHT} strokeWidth="2" />
          <line x1="117" y1="86" x2="153" y2="86" stroke={LICHT} strokeWidth="2" />
        </Kader>
      )
    case 'vogelbek':
      return (
        <Kader>
          <path d="M70 8 L130 8 C150 50 140 90 104 128 L100 134 L96 128 C60 90 50 50 70 8 Z" fill={LICHT} />
        </Kader>
      )
    case 'lead-pipe':
      return (
        <Kader>
          <rect x="20" y="20" width="160" height="34" rx="6" fill={WEEFSEL} />
          <rect x="20" y="88" width="160" height="22" rx="6" fill={LICHT} />
          <path d="M20 37 q10 -14 20 0 q10 14 20 0 q10 -14 20 0 q10 14 20 0 q10 -14 20 0 q10 14 20 0 q10 -14 20 0 q10 14 20 0" stroke={LICHT} strokeWidth="2" fill="none" opacity="0.6" />
          <text x="100" y="78" fill={WEEFSEL} fontSize="9" textAnchor="middle">normaal (boven) en dit beeld (onder)</text>
        </Kader>
      )
    case 'double-duct':
      return (
        <Kader>
          <rect x="0" y="0" width="200" height="140" fill={WEEFSEL} opacity="0.25" />
          <path d="M70 6 C72 40 78 70 92 96" stroke={LICHT} strokeWidth="13" fill="none" strokeLinecap="round" />
          <path d="M194 92 C160 88 136 96 112 102" stroke={LICHT} strokeWidth="10" fill="none" strokeLinecap="round" />
          <circle cx="102" cy="106" r="15" fill={WEEFSEL} stroke={ACHTER} strokeWidth="2" />
        </Kader>
      )
    case 'litteken':
      return (
        <Kader>
          <path d="M100 22 C130 20 150 40 152 66 C156 96 130 120 100 118 C70 120 46 98 50 68 C50 40 72 20 100 22 Z" fill={LICHT} opacity="0.85" />
          {[0, 50, 110, 170, 230, 300].map((a) => <line key={a} x1="100" y1="70" x2={100 + 30 * Math.cos((a * Math.PI) / 180)} y2={70 + 30 * Math.sin((a * Math.PI) / 180)} stroke={ACHTER} strokeWidth="4" />)}
          <circle cx="100" cy="70" r="7" fill={ACHTER} />
        </Kader>
      )
    case 'randnodulair':
      return (
        <Kader>
          <circle cx="100" cy="70" r="48" fill={WEEFSEL} />
          {Array.from({ length: 9 }, (_, i) => (i * 40 * Math.PI) / 180).map((a, i) => <circle key={i} cx={100 + 40 * Math.cos(a)} cy={70 + 40 * Math.sin(a)} r={7 + (i % 3) * 2} fill={LICHT} />)}
        </Kader>
      )
    case 'wash-out':
      return (
        <Kader>
          <rect x="8" y="16" width="88" height="108" rx="8" fill={WEEFSEL} />
          <rect x="104" y="16" width="88" height="108" rx="8" fill={WEEFSEL} />
          <circle cx="52" cy="70" r="22" fill={LICHT} />
          <circle cx="148" cy="70" r="22" fill={LUCHT} opacity="0.75" />
          <text x="52" y="134" fill={LICHT} fontSize="9" textAnchor="middle">arteriële fase</text>
          <text x="148" y="134" fill={LICHT} fontSize="9" textAnchor="middle">portoveneuze fase</text>
        </Kader>
      )
    case 'vrije-lucht':
      return (
        <Kader>
          <rect x="0" y="0" width="200" height="140" fill={WEEFSEL} opacity="0.45" />
          <path d="M8 70 Q54 24 100 66 Q146 24 192 70 L192 140 L8 140 Z" fill={LICHT} opacity="0.9" />
          <path d="M104 64 Q146 22 190 66 L190 74 Q146 40 104 72 Z" fill={LUCHT} />
          <path d="M104 64 Q146 22 190 66" stroke={LICHT} strokeWidth="2" fill="none" />
        </Kader>
      )
    case 'closed-loop':
      return (
        <Kader>
          <path d="M70 125 C20 90 30 20 100 20 C170 20 180 90 130 125" stroke={LICHT} strokeWidth="22" fill="none" />
          <path d="M70 125 L90 134 M130 125 L110 134" stroke={LICHT} strokeWidth="10" />
          <circle cx="100" cy="128" r="9" fill={WEEFSEL} stroke={LICHT} strokeWidth="2" />
        </Kader>
      )
    case 'beaded':
      return (
        <Kader>
          {[
            'M100 135 L100 90 L60 50 L40 15',
            'M100 90 L140 50 L165 15',
            'M60 50 L85 15',
            'M140 50 L120 15',
          ].map((d) => <path key={d} d={d} stroke={LICHT} strokeWidth="5" fill="none" strokeDasharray="7 3" strokeLinecap="round" />)}
          {[[100, 112], [80, 70], [50, 32], [120, 70], [152, 32], [72, 32], [130, 32]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill={LICHT} />)}
        </Kader>
      )
    default:
      return null
  }
}
