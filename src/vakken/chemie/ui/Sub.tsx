// Toont de notatie K_a, C_s, pK_a2, ΔT_e … uit de vragenbank en de generatoren met een echt subscript.
import { Fragment } from 'react'

const PATROON = /([A-Za-zΔπ])_(\{[^}]+\}|[A-Za-z0-9]+)/g

export function Sub({ t }: { t: string }) {
  const delen: (string | { s: string })[] = []
  let vorige = 0
  for (const m of t.matchAll(PATROON)) {
    delen.push(t.slice(vorige, m.index) + m[1], { s: m[2].replace(/^\{|\}$/g, '') })
    vorige = m.index! + m[0].length
  }
  delen.push(t.slice(vorige))
  return <>{delen.map((d, i) => (typeof d === 'string' ? <Fragment key={i}>{d}</Fragment> : <sub key={i}>{d.s}</sub>))}</>
}
