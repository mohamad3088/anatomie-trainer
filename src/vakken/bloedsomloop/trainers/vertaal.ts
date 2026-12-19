// Vertaaltabel: de `instelling` van een oude examenvraag (data/oud.json, vrije tekst uit OUD_KOPPELING.json) → de
// sleutel die de trainer in `?instelling=` begrijpt (INSTELLINGEN van ecg, rekenen, hemostase en anatomie,
// generatorenVoor van hartcyclus, instelling() van functiecurves, scenariosVoor van pijltjes).
// Een nieuwe instelling in oud.json zonder regel hier laat `trainers/vertaal.test.ts` falen.
// Alleen data: kaarten.ts gebruikt dit voor de knop "Maak een vergelijkbare vraag" zonder de trainers te laden.

export const VERTAAL: Record<string, Record<string, string>> = {
  ecg: {
    'frequentie bij 25 mm/s': 'frequentie',
    'frequentie bij 50 mm/s': 'frequentie',
    'frequentie onregelmatig ritme': 'frequentie',
    hartas: 'hartas',
    'sinusritme en hartas': 'hartas',
    'intervallen: QRS-duur': 'qrs',
    'intervallen: QT aanduiden': 'qt',
    'intervallen: QT opmeten': 'qt',
    'intervallen: ST-segment aanduiden': 'st',
    'ritmes (gemengd)': 'ritme',
    'ritmes: 3e graads AV-blok': 'av-blok',
    'ritmes: ST-elevatie (transmuraal)': 'ischemie',
    'ritmes: sinustachycardie tegenover ventrikeltachycardie': 'tachycardie',
    'ritmes: voorkamerfibrillatie': 'vkf',
  },
  hartcyclus: {
    'PV-lus tekenen': 'pvlus',
    'PV-lus: aortaklepinsufficiëntie': 'aortaklepinsufficientie',
    'PV-lus: meer preload (lus naar rechts)': 'preload',
    'PV-lus: minder contractiliteit (infarct) en meer preload': 'contractiliteit',
    'PV-lus: mitralisinsufficiëntie': 'mitralisinsufficientie',
    'Wiggers: aortaklepinsufficiëntie': 'aortaklepinsufficientie',
    'Wiggers: mitralisinsufficiëntie': 'mitralisinsufficientie',
    'rekenen: EF, SV, ESV uit de lus': 'rekenen',
  },
  functiecurves: {
    'snijpunt bij HFrEF': 'hfref',
    'snijpunt bij bloeding': 'bloeding',
    'snijpunt bij inspanning': 'inspanning',
    'snijpunt bij koude en inspanning (venoconstrictie + inotropie)': 'inspanning',
    'snijpunt bij minder contractiliteit + meer ECV (HFrEF na maanden)': 'hfref-maanden',
    'snijpunt bij myocardinfarct': 'myocardinfarct',
    'snijpunt bij venodilatatie': 'venodilatatie',
    'tekenmodus HFrEF': 'tekenen',
    'tekenmodus myocardinfarct': 'tekenen',
  },
  rekenen: {
    'Bernoulli en continuïteit': 'bernoulli',
    'Fick-CO': 'fick',
    'Laplace (wandspanning σ = P·r/w)': 'laplace',
    'Poiseuille: weerstanden in parallel': 'serie-parallel',
    coarctatie: 'coarctatie',
    'collateraal naast hoofdvat': 'collateraal',
    'continuïteit (v = Q/A)': 'continuiteit',
    'debiet door een coronair (Poiseuille)': 'coronair',
    'greffe en windketel': 'greffe',
    'hydrostatische druk (0,77 mmHg/cm)': 'hydrostatisch',
    'hydrostatische druk en weerstand (SVR)': 'svr',
    'stenose met turbulentie': 'turbulentie',
  },
  hemostase: {
    'bloedvolume (8% van het gewicht)': 'bloedvolume',
  },
  anatomie: {
    'coronairen: dominantie (r. interventricularis posterior)': 'dominantie',
    'figuur: cuspis/sinus van de aortaklep (coronaire ostia)': 'figuur',
    'figuur: hartfoto (aangeduide structuur)': 'figuur',
    'figuur: kleppen en fibreus skelet': 'kleppen-skelet',
    'katheterroute Swan-Ganz (v. femoralis → RA → RV → a. pulmonalis)': 'swan-ganz',
  },
  pijltjes: {},
}

/** De sleutel voor `?instelling=`: uit de tabel, anders de waarde zelf (de trainers aanvaarden ook hun eigen sleutels). */
export const instellingSleutel = (trainer: string, instelling: string) => VERTAAL[trainer]?.[instelling] ?? instelling
