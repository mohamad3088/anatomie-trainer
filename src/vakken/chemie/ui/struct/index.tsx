// Tekenaars voor de structuurvragen (H1–H5). Sleutel = `figuur.soort` van een Opgave; data = `figuur.data`.
// Alles is eigen SVG, schaalt mee met de breedte (gsm) en volgt het lichte/donkere thema.
import type { JSX } from 'react'
import Fasediagram, { type FasediagramData } from './Fasediagram'
import Microstructuur, { type MicroData } from './Microstructuur'
import PT, { type PTData } from './PT'
import Molecuul, { type MolecuulData } from './Molecuul'
import MO, { type MOData } from './MO'
import Jablonski, { type JablonskiData } from './Jablonski'
import PSE, { type PSEData } from './PSE'

export const TEKENAARS_STRUCT: Record<string, (data: unknown) => JSX.Element> = {
  fasediagram: (d) => <Fasediagram data={d as FasediagramData} />,
  microstructuur: (d) => <Microstructuur data={d as MicroData} />,
  pT: (d) => <PT data={d as PTData} />,
  molecuul: (d) => <Molecuul data={d as MolecuulData} />,
  mo: (d) => <MO data={d as MOData} />,
  jablonski: (d) => <Jablonski data={d as JablonskiData} />,
  pse: (d) => <PSE data={d as PSEData} />,
}
