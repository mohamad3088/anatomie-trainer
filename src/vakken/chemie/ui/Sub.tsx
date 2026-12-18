// Toont de notatie K_a, C_s, pK_a2, ΔT_e … uit de vragenbank en de generatoren met een echt subscript, en
// $…$-formules (in de oude examenvragen) met KaTeX.
import { Fragment, type ReactNode } from 'react'
import Formule from '../../celbiologie/ui/Formule'

const PATROON = /([A-Za-zΔπ])_(\{[^}]+\}|[A-Za-z0-9]+)/g
const WISKUNDE = /\$([^$]+)\$/g

function Tekst({ t }: { t: string }) {
  const delen: (string | { s: string })[] = []
  let vorige = 0
  for (const m of t.matchAll(PATROON)) {
    delen.push(t.slice(vorige, m.index) + m[1], { s: m[2].replace(/^\{|\}$/g, '') })
    vorige = m.index! + m[0].length
  }
  delen.push(t.slice(vorige))
  return <>{delen.map((d, i) => (typeof d === 'string' ? <Fragment key={i}>{d}</Fragment> : <sub key={i}>{d.s}</sub>))}</>
}

export function Sub({ t }: { t: string }) {
  if (!t.includes('$')) return <Tekst t={t} />
  const uit: ReactNode[] = []
  let vorige = 0
  for (const m of t.matchAll(WISKUNDE)) {
    uit.push(<Tekst key={`t${vorige}`} t={t.slice(vorige, m.index)} />, <Formule key={`f${m.index}`} tex={m[1]} />)
    vorige = m.index! + m[0].length
  }
  uit.push(<Tekst key="eind" t={t.slice(vorige)} />)
  return <>{uit}</>
}
