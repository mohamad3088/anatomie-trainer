// Tekst met inline LaTeX tussen $…$ (zoals in de vragenbank). Witregels blijven staan.
import { Fragment } from 'react'
import Formule from './Formule'

export default function Rijk({ tekst, tex, className }: { tekst: string; tex?: boolean; className?: string }) {
  if (tex) return <Formule tex={tekst} />
  const delen = tekst.split(/(\$[^$]+\$)/g)
  return (
    <span className={`whitespace-pre-line ${className ?? ''}`}>
      {delen.map((d, i) => (d.startsWith('$') && d.endsWith('$') && d.length > 2 ? <Formule key={i} tex={d.slice(1, -1)} /> : <Fragment key={i}>{d}</Fragment>))}
    </span>
  )
}
