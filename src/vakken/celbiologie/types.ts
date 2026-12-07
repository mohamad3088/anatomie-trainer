// Datamodel van het vak Celbiologie. De gedeelde vraagweergave (`Vraag`) blijft het eindformaat.
import type { Rng } from '../../lib/questions'

export type Vaardigheid = 'rekenen' | 'grafiek' | 'experiment' | 'netwerk' | 'topologie' | 'vergelijken' | 'feit' | 'figuur'
export const VAARDIGHEDEN: Vaardigheid[] = ['rekenen', 'grafiek', 'experiment', 'netwerk', 'topologie', 'vergelijken', 'feit', 'figuur']
export const VAARDIGHEID_LABEL: Record<Vaardigheid, string> = {
  rekenen: 'Rekenen',
  grafiek: 'Grafieken',
  experiment: 'Experimenten',
  netwerk: 'Oorzaak-gevolg en mutaties',
  topologie: 'Topologie en sortering',
  vergelijken: 'Vergelijken',
  feit: 'Feiten en begrippen',
  figuur: 'Figuren en foto’s',
}

export type VraagVorm = 'mc' | 'niet' | 'stellingen' | 'aanvul' | 'volgorde' | 'gemeen' | 'tabel' | 'letters' | 'grafiekkeuze' | 'experiment' | 'reken'
export const VORM_LABEL: Record<VraagVorm, string> = {
  mc: 'Gewone meerkeuze',
  niet: 'Wat klopt NIET',
  stellingen: 'Twee stellingen I/II',
  aanvul: 'Aanvulzin',
  volgorde: 'Volgordecode',
  gemeen: 'Gemeenschappelijk',
  tabel: 'Ja/nee-tabel',
  letters: 'Letters op een figuur',
  grafiekkeuze: 'Juiste grafiek kiezen',
  experiment: 'Controle en behandeling',
  reken: 'Rekensom',
}

export type Moeilijkheid = 1 | 2 | 3

export type Optie = {
  tekst: string
  juist?: boolean
  /** benoemde denkfout, zie misvattingen.ts */
  mis?: string
  /** waarom deze optie (fout) is */
  waarom?: string
}

export type Reeks = { naam: string; punten: [number, number][]; streep?: boolean; kleur?: number }
export type GrafiekData = {
  xLabel: string
  yLabel: string
  reeksen: Reeks[]
  /** vaste assen; anders uit de data */
  x?: [number, number]
  y?: [number, number]
  xTicks?: number[]
  yTicks?: number[]
  markeringen?: { x: number; y: number; tekst: string }[]
  zonderLegende?: boolean
}

export type Compartimenten = { icv: number; ecv: number; osm: number }

export type CelVisual =
  | ({ soort: 'grafiek' } & GrafiekData)
  | { soort: 'panelen'; panelen: { label: string; visual: CelVisual }[] }
  | { soort: 'staven'; yLabel: string; groepen: { naam: string; waarden: number[] }[]; reeksen: string[] }
  | { soort: 'darrow'; voor: Compartimenten; na?: Compartimenten }
  | { soort: 'topologie'; segmenten: number; nCyto: boolean; lusLabels?: Record<number, string> }
  | { soort: 'e1e2'; x: string; y: string }
  | { soort: 'dwarsbrug'; letters: string[] }
  | { soort: 'kinesine'; letters: [string, string, string, string] }
  | { soort: 'sarcomeer'; merken: string[] }
  | { soort: 'axoneem'; cellen: { label: string; buiten: boolean; binnen: boolean }[] }
  | { soort: 'foto'; variant: 'golgi' | 'mtoc' | 'er' | 'stressvezels' | 'groeiconus' | 'lamellipodium' }
  | { soort: 'epitheel'; stof: string; plaatsen: [string, string, string, string]; lumen: string; cel: string; bloed: string }
  | { soort: 'tabel'; rijen: string[][] }

export type Opgave = {
  vraag: string
  sub?: string
  vorm: VraagVorm
  opties: Optie[]
  /** oplossing stap voor stap */
  uitleg: string[]
  /** formule zoals op het formularium */
  formule?: string
  visual?: CelVisual
  figuur?: { bestand: string; maskers?: { x: number; y: number; w: number; h: number }[]; markers?: { x: number; y: number; label: string }[] }
  /** optievolgorde niet schudden (oplopende getallen, grafiek A–D, I/II) */
  vast?: boolean
  /** juiste volgorde: in oefenmodus ook te slepen */
  stappen?: string[]
  sectie?: string
  teControleren?: string
}

export type Generator = {
  /** begint met "cb:gen:" */
  id: string
  titel: string
  hoofdstuk: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
  vaardigheid: Vaardigheid
  vormen: VraagVorm[]
  /** sectie in de samenvatting (inhoud/samenvatting.json) */
  sectie: string
  bron?: string
  /** id van de klassieker die deze generator oefent */
  klassieker?: string
  maak: (rng: Rng, moeilijkheid: Moeilijkheid) => Opgave
}

export type ExamenVraag = {
  /** zonder voorvoegsel; de kaart krijgt "cb:ex:<id>" */
  id: string
  /** waar de vraag voorkwam: "jan2024#12" */
  zittingen: string[]
  hoofdstuk: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
  vaardigheid: Vaardigheid
  vorm: VraagVorm
  klassieker?: string
  vraag: string
  sub?: string
  opties: Optie[]
  uitleg: string[]
  visual?: CelVisual
  sectie: string
  vast?: boolean
  /** opties of figuur gereconstrueerd omdat de reconstructie onvolledig is */
  aangevuld?: boolean
  teControleren?: string
}
