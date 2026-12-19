// tekenBeeld van de trainer 'anatomie': `route` → vaatboomschema (de weg licht pas op na het antwoord), `figuur` →
// werkzittingfiguur met afdekvlakken (aanklik: de vlakken zijn de doelen).
import type { BeeldCtx, TekenBeeld } from '../../OefenOpgave'
import type { Beeld } from '../../types'
import Figuur from './Figuur'
import Vaatboom from './Vaatboom'

export const tekenBeeld: TekenBeeld = (beeld: Beeld, ctx: BeeldCtx) => {
  if (beeld.soort === 'route') {
    return (
      <Vaatboom
        paneel={beeld.paneel === 'ven' ? 'ven' : 'art'}
        pad={(beeld.pad as string[]) ?? []}
        toon={ctx.klaar}
        start={beeld.start as string}
        doel={beeld.doel as string}
        lijst={false}
        klein
      />
    )
  }
  if (beeld.soort === 'figuur') {
    const juist = ctx.deel.vorm === 'aanklik' ? ctx.deel.juist : undefined
    return (
      <Figuur
        fig={beeld.fig as string}
        modus={beeld.modus === 'klik' ? 'klik' : 'mc'}
        vraag={(beeld.vraag as string | null) ?? null}
        juist={juist}
        gekozen={ctx.gekozen}
        klaar={ctx.klaar}
        kies={ctx.kies}
      />
    )
  }
  return null
}
