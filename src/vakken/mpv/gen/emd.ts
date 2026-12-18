// Trainers EMD (H10): SOEP sorteren, deelcontacten tellen, status van diagnoses en medicatie.
// De voorbeelden en hun indeling komen uit de tabellen van H10 (SOEP-oefeningen, status van diagnoses en medicatie).
import type { Generator } from '../types'
import { eenUit, geheel, kies, metHerkansing, neem, Opnieuw, sorteer, type Fout } from './maak'

type Soep = { casus: string; S: string[]; O: string[]; E: string[]; P: string[] }
/** H10 › SOEP: Henrik en de Toledo-oefeningen (tabel). */
const SOEP_CASUSSEN: Soep[] = [
  { casus: 'Henrik (12) heeft sinds 12 uur koorts tot 39,5 °C, braakt en heeft diarree. Mama vraagt of het buikgriep is en of hij uitdroogt.', S: ['koorts 39,5 °C, braken en diarree', 'mama denkt aan buikgriep en vreest uitdroging'], O: ['38,8 °C bij meting', 'normale abdominale palpatie', 'capillaire refill normaal'], E: ['gastro-enteritis'], P: ['geruststelling', 'alarmtekens afspreken'] },
  { casus: 'Mr. De Schepper (29) sloeg zijn voet om en voelde iets kraken.', S: ['erg pijnlijke enkel', 'iets voelen kraken'], O: ['pijnlijke palpatie distale tibia', 'zwelling en hematoom'], E: ['enkelfractuur (vermoeden)'], P: ['RX voet'] },
  { casus: 'Mevrouw Goossens (34) heeft lage rugpijn na een verhuis en vraagt een voorschrift voor de pil en iets tegen reisziekte.', S: ['rugpijn na de verhuis', 'vraag naar pil en middel tegen reisziekte'], O: ['anteflexie pijnlijk beperkt', 'Lasègue bilateraal normaal', 'heupen normaal'], E: ['musculaire lumbalgie'], P: ['ontstekingsremmer', 'arbeidsongeschiktheidsattest', 'uitstrijkje binnen 2 weken'] },
  { casus: 'Fien (3) heeft koorts en pijn in het linkeroor.', S: ['koorts en oorpijn', 'sufheid, drinkt minder'], O: ['rood, bomberend trommelvlies links'], E: ['acute otitis media'], P: ['antibiotica', 'antipyretica'] },
  { casus: 'Vicky (30) heeft hoofdpijn als een knellende band sinds haar promotie.', S: ['hoofdpijn, vermoeid, minder eetlust', 'meer werkdruk'], O: ['normale bloeddruk en neurologisch onderzoek', 'pijnlijke nekspieren'], E: ['spanningshoofdpijn'], P: ['geruststelling en ontspanning', 'paracetamol'] },
  { casus: 'Tom (56), bouwvakker, voelt zich grieperig en heeft felle buikpijn, diarree en eenmalig bloed in de stoelgang.', S: ['griepaal, koortsig, spierpijn', 'felle buikpijn, diarree, eenmalig bloed'], O: ['loslaatpijn linker fossa', '38 °C', 'bloed op de vingerling'], E: ['acuut abdomen'], P: ['echografie abdomen'] },
]
const SOEP_UITLEG: Record<'S' | 'O' | 'E' | 'P', string> = {
  S: 'S: wat de patiënt (of de ouder) zelf vertelt: klachten, ICE.',
  O: 'O: wat de arts vaststelt bij onderzoek, meting of test.',
  E: 'E: de meest waarschijnlijke diagnose (titel van de episode), nooit een symptoom of bevinding.',
  P: 'P: wat er nu of later gebeurt: behandeling, onderzoek, afspraken, attesten.',
}
const SOEP: Generator = {
  id: 'mp:gen:soep',
  naam: 'SOEP: wat hoort waar?',
  groep: 'emd',
  hoofdstuk: 10,
  kop: 'SOEP',
  vaardigheid: 'emd',
  tags: ['soep'],
  maak: (rng) => {
    const c = kies(SOEP_CASUSSEN, rng)
    const items = (['S', 'O', 'E', 'P'] as const).flatMap((r, bak) => c[r].map((tekst) => ({ tekst, bak, waarom: SOEP_UITLEG[r] })))
    return sorteer(SOEP, rng, {
      casus: c.casus,
      vraag: 'Zet elk gegeven in de juiste rubriek van de SOEP-registratie.',
      bakken: ['S', 'O', 'E', 'P'],
      items,
      uitleg: 'Wie zegt het? De patiënt → **S**. Wie stelt het vast? De arts → **O**. Wat besluit de arts? → **E** (een diagnose). Wat gebeurt er nu of later? → **P**.',
      bron: 'H10 › SOEP',
    })
  },
}

/** Aparte zorgvragen in dit consult (elk een deelcontact). Naar de voorbeelden in H10 › Deelcontacten. */
const ZORGVRAGEN = [
  'heeft sinds de verhuis lage rugpijn',
  'vraagt een nieuw voorschrift voor de pil',
  'vraagt iets tegen reisziekte voor de vakantie',
  'heeft een pijnlijke schouder',
  'is ongerust over borstkanker omdat haar zus het kreeg',
  'komt voor de controle van de bloeddruk',
  'heeft nog een prikkelhoest na een bronchitis',
  'toont een moedervlek die er verdacht uitziet',
  'komt voor de bloedafname voor de diabetes',
]
const DOOR_ARTS = 'De arts merkt dat het uitstrijkje vervallen is en brengt het ter sprake'
/** Achtergrond zonder vraag of actie vandaag: geen deelcontact. */
const ACHTERGROND = [
  'Vorige winter had ze griep; die is volledig genezen.',
  'Als kind werd haar appendix verwijderd.',
  'Haar vader had een hartinfarct op zijn 70e.',
]
const DEELCONTACTEN: Generator = {
  id: 'mp:gen:deelcontacten',
  naam: 'Deelcontacten tellen',
  groep: 'emd',
  hoofdstuk: 10,
  kop: 'Deelcontacten',
  vaardigheid: 'emd',
  tags: ['deelcontact'],
  maak: (rng) =>
    metHerkansing(() => {
      const k = geheel(1, 3, rng)
      const vragen = neem(ZORGVRAGEN, k, rng)
      const arts = rng() < 0.4
      const achter = neem(ACHTERGROND, geheel(0, 2, rng), rng)
      const n = k + (arts ? 1 : 0)
      const zinnen = [`Mevrouw Peeters (52) ${vragen.join(', en ze ')}.`, ...(arts ? [`${DOOR_ARTS}; ze gaat akkoord.`] : []), ...achter]
      const opt = (x: number) => `${x} ${x === 1 ? 'deelcontact' : 'deelcontacten'}`
      const fout: Fout[] = [1, 2, 3, 4, 5, 6].filter((x) => x !== n).map((x) => ({
        tekst: opt(x),
        waarom: x === n + achter.length && achter.length ? 'De achtergrond uit de voorgeschiedenis (zonder vraag of actie vandaag) is geen deelcontact.' : x === k && arts ? 'Ook een zorgvraag die de arts zelf aanbrengt, telt als deelcontact.' : `Tel elke aparte zorgvraag van vandaag: hier ${n}.`,
      }))
      return eenUit(DEELCONTACTEN, rng, {
        casus: zinnen.join(' '),
        vraag: 'Hoeveel deelcontacten registreer je voor dit consult?',
        juist: { tekst: opt(n), waarom: `${k} zorgvra${k === 1 ? 'ag' : 'gen'} van de patiënt${arts ? ' + 1 die de arts aanbrengt' : ''}${achter.length ? '; de achtergrond telt niet' : ''}.` },
        fout,
        uitleg: 'Een **deelcontact** = de informatie over één zorgvraag in dit consult, elk met een eigen SOEP. Tel elke aparte zorgvraag van vandaag, ook die van de arts; voorgeschiedenis zonder vraag of actie vandaag telt niet.',
        bron: 'H10 › Deelcontacten',
        data: { n, k, arts, achtergrond: achter.length },
      })
    }),
}

const STATUS_DIAGNOSE = [
  { tekst: 'mononucleose tijdens de acute klierkoorts', bak: 0, waarom: 'Actief (probleemlijst): het probleem speelt nu.' },
  { tekst: 'mononucleose die voorbij is, maar belangrijk bij latere vermoeidheid', bak: 1, waarom: 'Passief relevant (antecedentenlijst): voorbij, maar belangrijk om te zien.' },
  { tekst: 'mononucleose van lang geleden, niet meer van belang', bak: 2, waarom: 'Passief irrelevant (archief).' },
  { tekst: 'diabetes bij mevrouw Verheggen', bak: 0, waarom: 'Actief: een chronisch probleem dat opgevolgd wordt.' },
  { tekst: 'verhoogde cholesterol bij mevrouw Verheggen', bak: 0, waarom: 'Actief: wordt nog opgevolgd.' },
  { tekst: 'prikkelhoest die nog aanwezig is', bak: 0, waarom: 'Actief: de klacht speelt nog.' },
  { tekst: 'griep, genezen en zonder blijvende impact', bak: 2, waarom: 'Passief en niet relevant: genezen en zonder blijvende impact.' },
  { tekst: 'appendicitis waarvoor een appendectomie gebeurde', bak: 1, waarom: 'Passief relevant: een buikoperatie kan later problemen geven.' },
]
const STATUS: Generator = {
  id: 'mp:gen:episode-status',
  naam: 'Actief of passief? Status van diagnoses',
  groep: 'emd',
  hoofdstuk: 10,
  kop: 'Episodes',
  vaardigheid: 'emd',
  tags: ['episode'],
  maak: (rng) =>
    metHerkansing(() => {
      const items = neem(STATUS_DIAGNOSE, 6, rng)
      if (new Set(items.map((x) => x.bak)).size < 3) throw new Opnieuw()
      return sorteer(STATUS, rng, {
        casus: 'Je ruimt de episodelijst van een patiënt op.',
        vraag: 'Welke status krijgt elke diagnose?',
        bakken: ['Actief', 'Passief relevant', 'Passief irrelevant'],
        items,
        uitleg: '**Actief** → probleemlijst (speelt nu); **passief relevant** → antecedentenlijst (voorbij maar belangrijk); **passief irrelevant** → archief.',
        bron: 'H10 › Episodes',
      })
    }),
}

const MEDICATIE = [
  { tekst: 'atorvastatine 20 mg', bak: 0, waarom: 'Chronisch: alleen een begindatum.' },
  { tekst: 'bisoprolol', bak: 0, waarom: 'Chronisch: alleen een begindatum.' },
  { tekst: 'amoxicilline 1 g voor 5–7 dagen', bak: 1, waarom: 'Acuut: begin- én einddatum.' },
  { tekst: 'nitrofurantoïne voor 3–5 dagen bij een cystitis', bak: 1, waarom: 'Acuut: begin- én einddatum.' },
  { tekst: 'een Diprophos-infiltratie', bak: 2, waarom: 'Eenmalig: een puntdatum.' },
]
const MED_STATUS: Generator = {
  id: 'mp:gen:medicatie-status',
  naam: 'Status van medicatie: chronisch, acuut of eenmalig',
  groep: 'emd',
  hoofdstuk: 10,
  kop: 'Episodes',
  vaardigheid: 'emd',
  tags: ['episode'],
  maak: (rng) =>
    sorteer(MED_STATUS, rng, {
      casus: 'Je registreert de medicatie in het EMD.',
      vraag: 'Welke status krijgt elk middel?',
      bakken: ['Chronisch', 'Acuut', 'Eenmalig'],
      items: MEDICATIE,
      uitleg: '**Chronisch**: alleen een begindatum. **Acuut**: begin- én einddatum. **Eenmalig**: een puntdatum.',
      bron: 'H10 › Episodes',
    }),
}

export const EMD: Generator[] = [SOEP, DEELCONTACTEN, STATUS, MED_STATUS]
