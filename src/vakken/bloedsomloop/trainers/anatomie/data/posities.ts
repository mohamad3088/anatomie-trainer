// Plaats van de hoofdvaten in het eigen vaatboomschema (ui/Vaatboom.tsx): vooraanzicht, de rechterkant van de patiënt
// links op het scherm. viewBox 0 0 300 420 per paneel. Schematisch: alleen de hoofdstammen staan erin; een kleinere tak
// licht op via het dichtstbijzijnde vat dat wel getekend is (ouder bij arteries, afvoer bij venen).
import { afvoer, knoop, ouder } from './graaf'

export type Paneel = 'art' | 'ven'
type Punt = [number, number]

export const POS_ART: Record<string, Punt> = {
  'h-auricula-sinistra': [190, 134], 'h-la': [176, 140], 'h-lv': [166, 160],
  'a-aorta-asc': [150, 124], 'a-rca': [136, 140], 'a-lca': [172, 126],
  'a-arcus': [162, 100], 'a-tbc': [136, 90], 'a-cc-d': [124, 55], 'a-cc-s': [178, 55],
  'a-ci-d': [112, 22], 'a-ce-d': [134, 28], 'a-ci-s': [188, 22], 'a-ce-s': [166, 28],
  'a-ophth-d': [106, 6], 'a-ophth-s': [194, 6], 'a-maxillaris-d': [140, 10], 'a-maxillaris-s': [160, 10],
  'a-subcl-d': [96, 90], 'a-subcl-s': [204, 90], 'a-vertebralis-d': [102, 58], 'a-vertebralis-s': [198, 58],
  'a-thoracica-int-d': [118, 145], 'a-thoracica-int-s': [182, 145],
  'a-axillaris-d': [70, 106], 'a-axillaris-s': [230, 106], 'a-brachialis-d': [50, 160], 'a-brachialis-s': [250, 160],
  'a-aorta-thor': [157, 192], 'a-coeliacus': [176, 204], 'a-gastrica-sin': [186, 190], 'a-lienalis': [210, 204], 'a-hepatica-comm': [128, 208],
  'a-ams': [176, 222], 'a-renalis-d': [124, 230], 'a-renalis-s': [188, 230], 'a-ami': [172, 252],
  'a-aorta-abd': [155, 268], 'a-iliaca-comm-d': [134, 288], 'a-iliaca-comm-s': [176, 288],
  'a-iliaca-int-d': [142, 316], 'a-iliaca-ext-d': [118, 314], 'a-iliaca-int-s': [168, 316], 'a-iliaca-ext-s': [192, 314],
  'a-femoralis-d': [110, 390], 'a-femoralis-s': [200, 390],
}

export const POS_VEN: Record<string, Punt> = {
  'h-ra': [136, 142], 'h-rv': [150, 164], 'a-truncus-pulm': [162, 124], 'a-pulm-d': [118, 116], 'a-pulm-s': [200, 116],
  'v-vcs': [134, 106], 'v-brachioceph-d': [120, 84], 'v-brachioceph-s': [168, 84],
  'v-jug-int-d': [114, 26], 'v-jug-int-s': [186, 26], 'v-subcl-d': [92, 88], 'v-subcl-s': [208, 88],
  'v-axillaris-d': [70, 106], 'v-axillaris-s': [230, 106], 'v-cephalica-d': [52, 150], 'v-cephalica-s': [248, 150],
  'v-azygos': [146, 178], 'v-hemiazygos': [166, 196],
  'v-hepaticae': [128, 182], 'o-lever': [104, 200], 'v-vci': [142, 256],
  'v-portae': [122, 222], 'v-lienalis': [188, 214], 'v-mes-sup': [152, 242], 'v-mes-inf': [178, 254], 'v-gastrica-sin': [168, 196],
  'v-renalis-d': [120, 236], 'v-renalis-s': [184, 232],
  'v-iliaca-comm-d': [130, 286], 'v-iliaca-comm-s': [170, 286],
  'v-iliaca-ext-d': [114, 312], 'v-iliaca-int-d': [138, 314], 'v-iliaca-ext-s': [186, 312], 'v-iliaca-int-s': [162, 314],
  'v-femoralis-d': [108, 372], 'v-femoralis-s': [192, 372], 'v-poplitea-d': [112, 408], 'v-poplitea-s': [188, 408],
}

export const POS: Record<Paneel, Record<string, Punt>> = { art: POS_ART, ven: POS_VEN }

/** Het getekende vat dat voor `id` oplicht (zichzelf, anders het dichtstbijzijnde getekende vat op de weg naar het hart). */
export function getekend(id: string, p: Paneel): string | undefined {
  const pos = POS[p]
  let x: string | undefined = id
  for (let i = 0; x && i < 20; i++) {
    if (pos[x]) return x
    const k = knoop(x)
    x = k.soort === 'arterie' ? ouder(x) : afvoer(x)
  }
  return undefined
}

/** Lijnstukken van het schema: van elk getekend vat naar het getekende vat ervoor (stroomopwaarts bij arteries). */
export function lijnen(p: Paneel): [string, string][] {
  const pos = POS[p]
  const uit: [string, string][] = []
  for (const id of Object.keys(pos)) {
    const k = knoop(id)
    let v: string | undefined
    if (p === 'art') v = k.soort === 'arterie' ? ouder(id) : id === 'h-la' ? 'h-auricula-sinistra' : id === 'h-lv' ? 'h-la' : undefined
    else if (k.soort === 'vene' || k.soort === 'orgaan') v = afvoer(id)
    else v = id === 'h-rv' ? 'h-ra' : id === 'a-truncus-pulm' ? 'h-rv' : id.startsWith('a-pulm') ? 'a-truncus-pulm' : undefined
    const g = v ? getekend(v, p) : undefined
    if (g && g !== id) uit.push(p === 'art' && k.soort !== 'arterie' ? [id, g] : [g, id])
  }
  // de lever (een orgaan, geen vene) ligt tussen v. portae en vv. hepaticae
  if (p === 'ven') uit.push(['o-lever', 'v-hepaticae'])
  return uit
}
