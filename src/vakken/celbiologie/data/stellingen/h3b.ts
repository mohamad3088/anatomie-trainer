import { F, J, type Pool } from './basis'

export const POOLS_H3B: Pool[] = [
  {
    id: 'selectiviteit', titel: 'Selectiviteit van ionkanalen', onderwerp: 'de selectiviteit van ionkanalen', hoofdstuk: 3, sectie: 'cb3-selectiviteit', klassieker: 'porie',
    stellingen: [
      J('In de selectiviteitsfilter van KcsA omringen carbonyl-zuurstofatomen van de hoofdketen het K⁺-ion.'),
      J('Na⁺ is te klein om in de filter alle acht zuurstofatomen te raken en verliest daardoor afscherming.'),
      J('In een anionkanaal is de porie positief bekleed.'),
      J('De K⁺-ionen in de filter zitten op positie 1+3 of 2+4 omdat ze elkaar afstoten.'),
      J('Het K⁺-kanaal is een tetrameer waarvan elke subeenheid een P-lus levert.'),
      F('De zuurstofatomen van de filter komen van de zijketens van de aminozuren.', 'Het zijn de carbonyl-O’s van de hoofdketen (backbone).'),
      F('Het K⁺-kanaal houdt Na⁺ tegen omdat Na⁺ groter is dan K⁺.', 'Na⁺ is juist kleiner.', 'eigenschap-verwisseld'),
      F('Het K⁺-kanaal is absoluut selectief: er passeert nooit Na⁺.', 'K⁺ is ongeveer 100× permeabeler: sterk, maar niet absoluut.'),
      F('In een kationkanaal is de porie positief bekleed.', 'Negatief: kationen worden aangetrokken.', 'teken-z'),
    ],
  },
  {
    id: 'poorten', titel: 'Spanningsgeschakelde kanalen', onderwerp: 'spanningsgeschakelde ionkanalen', hoofdstuk: 3, sectie: 'cb3-schakelsignalen', klassieker: 'sensor',
    stellingen: [
      J('Bij depolarisatie beweegt de positief geladen S4-helix naar buiten.'),
      J('Een geïnactiveerd kanaal moet eerst via repolarisatie terug naar de gesloten toestand.'),
      J('Bij inactivatie blokkeert een “ball” de open porie.'),
      J('Deactivatie is de overgang van open naar gesloten bij repolarisatie.'),
      J('K⁺-lekkanalen staan in rust een beetje open en trekken Vm in de buurt van E_K.'),
      F('De spanningssensor S4 draagt negatief geladen aminozuren.', 'S4 draagt positieve aminozuren (Arg, Lys).', 'aa-lading'),
      F('De ball-blokkade treedt op bij deactivatie.', 'De ball hoort bij inactivatie.', 'eigenschap-verwisseld'),
      F('Een geïnactiveerd kanaal kan rechtstreeks opnieuw openen.', 'Het moet eerst terug naar gesloten.', 'volgorde-omgedraaid'),
      F('Bij een negatieve Vm wordt S4 naar buiten getrokken.', 'Naar binnen: de poort is dan dicht.', 'richting-omgekeerd'),
    ],
  },
  {
    id: 'trp', titel: 'TRP-kanalen en chemesthesis', onderwerp: 'TRP-kanalen', hoofdstuk: 3, sectie: 'cb3-schakelsignalen',
    stellingen: [
      J('TRP-kanalen zijn niet-selectieve kationkanalen.'),
      J('Capsaïcine activeert TRPV1 en geeft een branderig gevoel.'),
      J('Menthol activeert TRPM8 en geeft een koel gevoel.'),
      J('Na veel capsaïcine daalt de lichaamstemperatuur door zweten en vaatverwijding.'),
      J('Een blokker van TRPV1 kan koorts veroorzaken.'),
      J('Piezo-kanalen zijn mechanogevoelige kationkanalen.'),
      F('Capsaïcine verhoogt de Cl⁻-conductantie van sensorische zenuwen.', 'TRPV1 is een kationkanaal: Na⁺ en Ca²⁺ stromen binnen.', 'kanaal-ion'),
      F('Menthol verhoogt de lichaamstemperatuur niet maar verlaagt ze.', 'Het lichaam denkt dat het koud is: de temperatuur stijgt.', 'richting-omgekeerd'),
      F('Openen van TRPV1 hyperpolariseert de zenuw.', 'Influx van kationen depolariseert.', 'richting-omgekeerd'),
      F('TRPM8 is de sensor voor schadelijke hitte.', 'TRPM8 reageert op koel; TRPV1 en TRPM3 op hitte.'),
    ],
  },
  {
    id: 'water-volume', titel: 'Aquaporines en volumeregulatie', onderwerp: 'water en celvolume', hoofdstuk: 3, sectie: 'cb3-volumeregulatie-door-cel-rvd',
    stellingen: [
      J('Meer aquaporines versnellen de volumeverandering maar veranderen het eindvolume niet.'),
      J('Bij RVD verliest de cel K⁺ en Cl⁻ en volgt water naar buiten.'),
      J('LRRC8 is het volumegeregelde anionkanaal.'),
      J('Bij RVI neemt de cel opgeloste stoffen op, bijvoorbeeld via NKCC.'),
      J('Een cel die RVD heeft doorgemaakt, krimpt eerst wanneer ze terug in isotoon medium komt.'),
      F('Meer aquaporines vergroten het eindvolume in een hypotone oplossing.', 'Alleen de snelheid verandert.'),
      F('RVD volgt op krimp in een hypertoon medium.', 'RVD volgt op zwelling.', 'tonic-richting'),
      F('Bij RVD neemt de cel actief water op met een waterpomp.', 'Er bestaat geen waterpomp; water volgt de osmolieten.', 'actief-passief'),
      F('Cellen zonder LRRC8A herstellen hun volume sneller na een hypotone schok.', 'Ze kunnen het volume niet herstellen.', 'richting-omgekeerd'),
    ],
  },
  {
    id: 'ph-regulatie', titel: 'Regulatie van de intracellulaire pH', onderwerp: 'de regulatie van pHi', hoofdstuk: 3, sectie: 'cb3-intracellulaire-ph-regulatie',
    stellingen: [
      J('NHE wordt gestimuleerd door een zure pHi.'),
      J('De Cl⁻/HCO₃⁻-wisselaar wordt gestimuleerd door een alkalische pHi.'),
      J('Bij een lage pHo verloopt het herstel na intracellulaire verzuring trager.'),
      J('Bij een stijging van de P_CO₂ dalen zowel pHi als pHo.'),
      J('HCO₃⁻ naar binnen brengen maakt de cel minder zuur.'),
      F('De Cl⁻/HCO₃⁻-wisselaar brengt HCO₃⁻ naar binnen om een zure cel te herstellen.', 'AE brengt HCO₃⁻ naar buiten en verzuurt de cel.', 'richting-omgekeerd'),
      F('NHE wordt geremd wanneer de cel verzuurt.', 'Een zure pHi activeert NHE.', 'activeren-inhiberen'),
      F('Hyperventilatie verlaagt de pH van de extracellulaire vloeistof.', 'Er verdwijnt CO₂: de pH stijgt.', 'richting-omgekeerd'),
    ],
  },
]
