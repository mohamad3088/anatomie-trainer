// Toont E_K, P_open, GABA_A, [X]_i … uit de vragen van celbiologie met een echte index. Invulstreepjes (___) blijven staan.
import { Fragment } from 'react'

const PATROON = /([A-Za-zΔβγρλ\]])_([A-Za-z]+[₀-₉]?)/g

export default function Index({ t }: { t: string }) {
  if (!t.includes('_')) return <>{t}</>
  const uit: { voor: string; index: string }[] = []
  let vorige = 0
  for (const m of t.matchAll(PATROON)) {
    uit.push({ voor: t.slice(vorige, m.index) + m[1], index: m[2] })
    vorige = m.index + m[0].length
  }
  return <>{uit.map((d, i) => <Fragment key={i}>{d.voor}<sub>{d.index}</sub></Fragment>)}{t.slice(vorige)}</>
}
