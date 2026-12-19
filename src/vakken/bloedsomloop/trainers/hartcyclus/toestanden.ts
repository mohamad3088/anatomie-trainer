// De toestanden van de trainer: parameters van het model (model.ts) en de kenmerken uit H5, H6 en H9 die je in de
// curves moet herkennen. Een kenmerk is een meetbare regel op de gesimuleerde cyclus, telkens tegenover de normale
// cyclus. Per weergave (Wiggers of PV-lus) tellen alleen de kenmerken die je op die grafiek kunt zien.
import { NORMAAL, simuleer, type Cyclus, type Params } from './model'

export const TOESTAND_IDS = [
  'normaal', 'aortaklepstenose', 'aortaklepinsufficientie', 'mitralisstenose', 'mitralisinsufficientie',
  'preload', 'afterload', 'contractiliteit-op', 'contractiliteit-neer', 'restrictie', 'bradycardie',
] as const
export type ToestandId = (typeof TOESTAND_IDS)[number]
export type Weergave = 'wiggers' | 'pv'

export type Toestand = {
  id: ToestandId
  naam: string
  /** in een vraagzin: "past bij …" */
  bij: string
  sectie: string
  /** parameters per ernst (0 = matig, 1 = uitgesproken) */
  params: [Params, Params]
  /** wat je ziet, per weergave (uitleg en benoemde fout) */
  ziet: Record<Weergave, string>
  /** in welke weergave deze toestand het juiste antwoord kan zijn */
  vraagIn: Weergave[]
}

const N = NORMAAL
const p = (x: Partial<Params>): Params => ({ ...N, ...x })

export const TOESTANDEN: Record<ToestandId, Toestand> = {
  normaal: {
    id: 'normaal', naam: 'Normaal', bij: 'een normaal hart', sectie: 'bl5-het-wiggers-diagram-fase-per-fase-linkerhart',
    params: [N, N],
    ziet: {
      wiggers: 'een normale cyclus: aorta ± 120/80 mmHg, LV en aorta bijna gelijk tijdens de ejectie, een lage LA-druk en twee echte isovolumetrische fasen',
      pv: 'een normale lus: EDV ± 120 ml, ESV ± 50 ml, verticale isovolumetrische zijden',
    },
    vraagIn: ['wiggers', 'pv'],
  },
  aortaklepstenose: {
    id: 'aortaklepstenose', naam: 'Aortaklepstenose', bij: 'een aortaklepstenose', sectie: 'bl9-aortaklepstenose',
    // concentrische hypertrofie: krachtiger (ees ↑) en stijver (edK ↑), met een iets hogere vullingsdruk; de LV
    // bouwt zo ± 175–200 mmHg op tegenover een aorta van ± 110–120 mmHg (H9: "veel hogere systolische druk")
    params: [p({ rAv: 0.13, edK: 0.04, ees: 6, ppv: 13 }), p({ rAv: 0.15, edK: 0.04, ees: 8, ppv: 13 })],
    ziet: {
      wiggers: 'een drukgradiënt over de aortaklep tijdens de ejectie: de LV-druk ligt veel hoger dan de aortadruk',
      pv: 'een hoge LV-druk tijdens de ejectie en een kleiner EDV (stijve, hypertrofe ventrikel: steilere EDPVR)',
    },
    vraagIn: ['wiggers', 'pv'],
  },
  aortaklepinsufficientie: {
    id: 'aortaklepinsufficientie', naam: 'Aortaklepinsufficiëntie', bij: 'een aortaklepinsufficiëntie', sectie: 'bl9-aortaklepinsufficientie',
    params: [p({ rAr: 0.8, edK: 0.02, v0: 25 }), p({ rAr: 0.5, edK: 0.018, v0: 30 })],
    ziet: {
      wiggers: 'een snel dalende aortadruk in de diastole (lage diastolische druk, grote polsdruk, geen duidelijke dicrotic notch) en een LV-volume dat al stijgt vóór de mitralisklep opengaat',
      pv: 'een brede lus die naar rechts verschoven is (groot EDV), met een schuine linkerzijde: het volume stijgt al tijdens de relaxatie (geen isovolumetrische fasen)',
    },
    vraagIn: ['wiggers', 'pv'],
  },
  mitralisstenose: {
    id: 'mitralisstenose', naam: 'Mitralisstenose', bij: 'een mitralisstenose', sectie: 'bl6-preload',
    params: [p({ rMv: 0.06, ppv: 14 }), p({ rMv: 0.085, ppv: 15 })],
    ziet: {
      wiggers: 'een drukgradiënt tussen LA en LV tijdens de vulling: de LA-druk blijft in de diastole duidelijk boven de LV-druk',
      pv: 'een kleinere lus met een kleiner EDV bij een lage vullingsdruk in de LV (minder preload door de hoge inflowweerstand)',
    },
    vraagIn: ['wiggers', 'pv'],
  },
  mitralisinsufficientie: {
    id: 'mitralisinsufficientie', naam: 'Mitralisinsufficiëntie', bij: 'een mitralisinsufficiëntie', sectie: 'bl9-mitralisklepinsufficientie',
    // excentrische dilatatie (edK ↓, v0 ↑) met een hogere vullingsdruk en reflectoire vasoconstrictie: de aorta
    // blijft zo ± 105–110/70 mmHg, zodat een lage aortadruk niet als kenmerk van MI overkomt
    params: [p({ rMr: 0.2, edK: 0.018, v0: 25, ppv: 15, svr: 1.2 }), p({ rMr: 0.12, edK: 0.018, v0: 30, ppv: 17, svr: 1.4 })],
    ziet: {
      wiggers: 'een hoge v-golf in het LA tijdens de systole en een LV-volume dat al daalt vóór de aortaklep opengaat',
      pv: 'een brede lus (groot EDV, klein ESV) zonder verticale isovolumetrische zijden: het volume daalt al tijdens de "isovolumetrische" contractie en relaxatie',
    },
    vraagIn: ['wiggers', 'pv'],
  },
  preload: {
    id: 'preload', naam: 'Meer preload', bij: 'meer preload', sectie: 'bl6-preload',
    params: [p({ ppv: 15 }), p({ ppv: 17 })],
    ziet: {
      wiggers: 'een groter EDV en een groter slagvolume, zonder klepletsel',
      pv: 'de rechteronderhoek (EDV) schuift naar rechts langs de EDPVR: een bredere lus (groter SV)',
    },
    vraagIn: ['pv'],
  },
  afterload: {
    id: 'afterload', naam: 'Meer afterload', bij: 'meer afterload', sectie: 'bl6-afterload',
    params: [p({ svr: 1.45 }), p({ svr: 1.7 })],
    ziet: {
      wiggers: 'een hogere aortadruk (systolisch en diastolisch), een later openende aortaklep en een groter ESV',
      pv: 'een hogere en smallere lus: de linkerbovenhoek (ESV) schuift naar rechts langs de ESPVR',
    },
    vraagIn: ['wiggers', 'pv'],
  },
  'contractiliteit-op': {
    id: 'contractiliteit-op', naam: 'Meer contractiliteit', bij: 'meer contractiliteit (positief inotroop)', sectie: 'bl6-contractiliteit-inotropie',
    params: [p({ ees: 4.2 }), p({ ees: 4.8 })],
    ziet: {
      wiggers: 'een snellere drukopbouw (hogere +dp/dt), een kleiner ESV en een groter slagvolume',
      pv: 'een steilere ESPVR (naar links en boven): kleiner ESV en groter SV bij hetzelfde EDV',
    },
    vraagIn: ['pv'],
  },
  'contractiliteit-neer': {
    id: 'contractiliteit-neer', naam: 'Minder contractiliteit', bij: 'minder contractiliteit (negatief inotroop)', sectie: 'bl6-contractiliteit-inotropie',
    params: [p({ ees: 1.8 }), p({ ees: 1.4 })],
    ziet: {
      wiggers: 'een tragere drukopbouw, een lagere druk, een groter ESV en een kleiner slagvolume',
      pv: 'een vlakkere ESPVR (naar rechts en onder): groter ESV en kleiner SV, lagere druk',
    },
    vraagIn: ['pv'],
  },
  restrictie: {
    id: 'restrictie', naam: 'Restrictieve vulling (stijve ventrikel)', bij: 'een stijve ventrikel (restrictieve cardiomyopathie, concentrische hypertrofie)', sectie: 'bl6-diastolische-functie',
    params: [p({ edK: 0.055, ppv: 17 }), p({ edK: 0.065, ppv: 18 })],
    ziet: {
      wiggers: 'een hoge diastolische LV- en LA-druk bij een klein EDV en een klein slagvolume',
      pv: 'een steilere EDPVR: een hoge einddiastolische druk bij een kleiner EDV, een smalle lus die naar links verschoven is',
    },
    vraagIn: ['pv'],
  },
  bradycardie: {
    id: 'bradycardie', naam: 'Tragere frequentie (carotismassage)', bij: 'een tragere hartfrequentie na carotismassage', sectie: 'bl5-de-duur-van-de-hartcyclus',
    params: [p({ hr: 55 }), p({ hr: 48 })],
    ziet: {
      wiggers: 'een langere cyclus: vooral de diastole is langer (de systole verandert weinig), met een iets groter EDV',
      pv: 'een iets groter EDV (langere vulling) bij een gelijke ESPVR en EDPVR',
    },
    vraagIn: ['wiggers'],
  },
}

export const cyclusVan = (t: ToestandId, ernst: 0 | 1 = 1): Cyclus => simuleer(TOESTANDEN[t].params[ernst])
export const normaal = () => simuleer(N)

/** Geen echte isovolumetrische fasen: het volume verandert terwijl er "geen klep open" zou mogen zijn. */
const isovolumetrisch = (c: Cyclus) => Math.abs(c.m.dvContractie) < 2 && Math.abs(c.m.dvRelaxatie) < 2

/**
 * Past deze cyclus bij toestand `t`, gezien in weergave `w`? Elke regel is een kenmerk uit H5, H6 of H9, gemeten
 * tegenover de normale cyclus. De juiste grafiek moet het kenmerk tonen, de drie afleiders niet.
 */
export function pastBij(t: ToestandId, c: Cyclus, w: Weergave): boolean {
  const n = normaal().m
  const m = c.m
  const iso = isovolumetrisch(c)
  const gelijkeHr = c.params.hr === N.hr
  if (w === 'wiggers') {
    switch (t) {
      case 'normaal':
        return iso && gelijkeHr && Math.abs(m.aoSys - n.aoSys) < 8 && Math.abs(m.aoDia - n.aoDia) < 8 && m.aortaGradient < 8 && m.mitraalGradient < 3 && Math.abs(m.edv - n.edv) < 8 && Math.abs(m.esv - n.esv) < 6 && m.laSysMax < n.laSysMax + 4
      case 'aortaklepstenose':
        // een duidelijke drukgradiënt LV–aorta tijdens de ejectie bij een LV die veel meer druk opbouwt
        return m.aortaGradient > 40 && m.plvMax > n.plvMax + 45
      case 'aortaklepinsufficientie':
        return m.dvRelaxatie > 3 && m.polsdruk > n.polsdruk + 25 && m.aoDia < n.aoDia - 12
      case 'mitralisstenose':
        // gradiënt LA–LV in de diastole, met gewone isovolumetrische fasen (geen lek zoals bij MI)
        return iso && m.mitraalGradient > 4 && m.laGem > n.laGem + 3
      case 'mitralisinsufficientie':
        return m.laSysMax > n.laSysMax + 6 && m.dvContractie < -3
      case 'afterload':
        return iso && m.aortaGradient < 8 && m.aoSys > n.aoSys + 15 && m.aoDia > n.aoDia + 15 && m.esv > n.esv + 6 && m.sv < n.sv - 3
      case 'bradycardie':
        return c.periode > (60 / N.hr) * 1.25 && m.diastole - n.diastole > 3 * Math.abs(m.systole - n.systole)
      case 'preload':
        return iso && gelijkeHr && m.edv > n.edv + 12 && m.sv > n.sv + 5 && m.mitraalGradient < 3
      case 'contractiliteit-op':
        return iso && m.dpdtMax > n.dpdtMax * 1.2 && m.esv < n.esv - 6
      case 'contractiliteit-neer':
        return iso && m.dpdtMax < n.dpdtMax * 0.8 && m.esv > n.esv + 12
      case 'restrictie':
        return m.edv < n.edv - 20 && m.edp > n.edp + 8
    }
  }
  // PV-lus: alleen LV-druk en LV-volume (en de grenslijnen) zijn zichtbaar.
  switch (t) {
    case 'normaal':
      return iso && Math.abs(m.edv - n.edv) < 6 && Math.abs(m.esv - n.esv) < 5 && Math.abs(m.plvMax - n.plvMax) < 8 && Math.abs(m.edp - n.edp) < 3
    case 'aortaklepstenose':
      // piekdruk LV duidelijk boven die van elke andere toestand (ook "meer afterload"), kleiner EDV
      return iso && m.plvMax > n.plvMax + 45 && m.edv < n.edv - 10
    case 'aortaklepinsufficientie':
      return m.dvRelaxatie > 3 && m.dvContractie > -1 && m.edv > n.edv + 30
    case 'mitralisstenose':
      return iso && m.edv < n.edv - 10 && m.edp < n.edp + 4 && m.plvMax < n.plvMax + 5
    case 'mitralisinsufficientie':
      return m.dvContractie < -3 && m.dvRelaxatie < -3
    case 'preload':
      return iso && m.edv > n.edv + 12 && m.esv > n.esv - 3 && m.sv > n.sv + 5
    case 'afterload':
      return iso && m.plvMax > n.plvMax + 15 && m.esv > n.esv + 6 && m.sv < n.sv - 3 && m.edv < n.edv + 10
    case 'contractiliteit-op':
      return iso && m.esv < n.esv - 7 && m.sv > n.sv + 4 && Math.abs(m.edv - n.edv) < 10 && c.params.ees > N.ees
    case 'contractiliteit-neer':
      return iso && m.esv > n.esv + 12 && m.plvMax < n.plvMax - 15 && c.params.ees < N.ees
    case 'restrictie':
      return m.edv < n.edv - 25 && m.edp > n.edp + 8
    case 'bradycardie':
      return iso && m.edv > n.edv + 4 && m.edp < n.edp + 4 && c.params.ees === N.ees && c.params.edK === N.edK && Math.abs(m.esv - n.esv) < 8
  }
}
