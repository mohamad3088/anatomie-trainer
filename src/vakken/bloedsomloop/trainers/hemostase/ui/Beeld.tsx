// tekenBeeld van de trainer 'hemostase': de cascade (aanklikvragen). Na het antwoord: juist groen, fout rood.
import type { TekenBeeld } from '../../OefenOpgave'
import Cascade from './Cascade'

export const tekenBeeld: TekenBeeld = (beeld, ctx) => {
  if (beeld.soort !== 'cascade') return null
  const licht = Array.isArray(beeld.licht) ? (beeld.licht as string[]) : []
  const juist = ctx.klaar && ctx.deel.vorm === 'aanklik' ? ctx.deel.juist : undefined
  return <Cascade licht={licht} kies={ctx.kies} juist={juist} gekozen={ctx.klaar ? ctx.gekozen : undefined} label="Stollingscascade: klik de juiste stap aan" />
}
