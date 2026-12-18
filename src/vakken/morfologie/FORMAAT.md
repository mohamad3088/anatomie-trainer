# Morfologie der tanden — gegevensformaat

Dit bestand legt vast hoe de inhoud van het vak eruitziet. Alle agents houden zich eraan; de bouwer zet het om naar Zod (`schema.ts`).

Algemeen
- Vak-id `morfologie`, route `/morf`, kaart-id's `mo:…`, `kv`-sleutels `morf:*`. Hoofdstukken `MO0`–`MO6` (= H0–H6 van de samenvatting), `MOZ1` (grote lijn).
- Bron van alle leerstof: `../tandheelkunde/Morfologie der tanden/_bron_samenvatting/` (alleen lezen). Verzin niets. Elk feit heeft een `bron`, bv. `"H4 › 4.5 tabel 44 vs 45"`, `"H6 › 6.2 doorbraaktijden melkgebit"`, `"Z1 › regels"`, `"Z2 A9"`, `"dia H4 p42"`, `"les 4 transcript"`.
- Twijfel → `"teControleren": true` en een korte `twijfel`-tekst.
- Tand-id = het type in kwadrant 1, 4, 5 of 8: `t11`…`t17`, `t18`, `t41`…`t47`, `t48`, `t51`…`t55`, `t81`…`t85`. De tanden in kwadrant 2/3/6/7 zijn het spiegelbeeld (21 = t11 gespiegeld). In tekst mag je wel de echte nummers noemen (bv. "74", zoals de samenvatting).
- Afkortingen zoals de cursus: CBST, LBST, COST, LOST, BHT, OHT, 1ste/2de BPM, 1ste/2de OPM, BMM/OMM (bovenmelkmolaar/ondermelkmolaar), MV, DV, MP, DP, ML, DL, D, V, L, M, O.
- Alle bestanden: UTF-8 JSON, geen commentaar.

## 1. `inhoud/tanden.json` — één record per tandtype (26: de 24 types + t18 en t48 als korte fiche)

```ts
type Tand = {
  id: string;                 // "t11"
  fdi: number;                // 11
  gebit: "definitief" | "melk";
  groep: "snijtand" | "hoektand" | "premolaar" | "molaar" | "melkmolaar";   // melksnij- en melkhoektanden: "snijtand"/"hoektand" + gebit "melk"
  kaak: "boven" | "onder";
  naam: string;               // "centrale bovensnijtand", "eerste bovenmelkmolaar"
  afk: string;                // "CBST", "1ste BPM", "2de BMM", …
  kort?: boolean;             // true = korte fiche (t18, t48): niet in de herkenningstrainer
  kern: string;               // de zin uit Z1 "Elke tand in één zin" (of de korte samenvatting uit H2–H6)
  wortels: number;            // gewoonlijk aantal wortels (14 → 2, 16 → 3, 46 → 2, 54 → 3 …)
  wortelsVariant?: string;    // bv. "soms versmolten" (17, 47)
  cuspides: number | null;    // aantal cuspides (snijtanden: null; hoektand: 1; 45: 3; 46: 5; 17: 4 …)
  cuspidesVariant?: string;   // bv. "soms 2 (dan U- of H-groeve)" voor 45, "DP soms afwezig (3)" voor 17
  kenmerken: {
    aanzicht: "V" | "L" | "M" | "D" | "O" | "wortel" | "algemeen";
    tekst: string;            // één kenmerk, kort, letterlijk uit de samenvatting
    uitzondering?: boolean;   // true = uitzondering op een algemene regel (zie regels.json)
    regel?: string;           // id uit regels.json waarop dit de uitzondering is
    bron: string;
  }[];
  argumenten: string[];       // 3–5 sterkste herkenningsargumenten (zoals de prof ze in de les geeft).
                              // REGEL: elk argument van tand X is FOUT voor elke tand in X.verwar
                              // (de trainer gebruikt de argumenten van de verwarringspartner als foute keuzes).
  verwar: string[];           // tand-id's die er het meest op lijken (11↔12, 41↔42, 13↔43, 14↔15, 14↔44, 44↔45, 16↔17, 46↔47, 53↔13, 54↔14, 55↔16, 85↔46, 84↔85 …)
  vergelijk?: { met: string; verschillen: { kenmerk: string; deze: string; ander: string; bron: string }[] }[];
                              // de vergelijkingstabellen uit H2–H6 (11 vs 12, 41 vs 42, 13 vs 43, 14 vs 15, 44 vs 45, 46 vs 47, 16 vs 17, boven vs onder …), rij per rij
  tekening?: string;          // bestandsnaam in figuren/, bv. "TOL_11.jpg" (alleen 11–17 en 41–47)
  figuren?: string[];         // andere figuren uit figuren/ die bij deze tand horen (bv. "H6_p070.jpg")
  doorbraak: { van: number; tot: number; eenheid: "maand" | "jaar"; bron: string };   // melk: maanden, definitief: jaren (24–30 m → van 24 tot 30)
  opvolger?: string;          // alleen melktanden: "t14" voor t54
  voorganger?: string;        // alleen definitieve: t14 → "t54"; molaren hebben geen voorganger
  afmetingen?: { kroon: number; wortel: number; mdMax: number; mdCerv: number; vlMax: number; vlCerv: number; curvM: number; curvD: number };  // mm, ware grootte, uit de tabel in H1 (alleen 11–17, 41–47)
  teControleren?: boolean;
  twijfel?: string;
};
```

## 2. `inhoud/kenmerken.json` — de kenmerkentabel (één rij per tand, één kolom per vergelijkbaar kenmerk)

```ts
type Kenmerkentabel = {
  kolommen: {
    id: string;               // "cuspidehoek", "aantalCuspides", "aantalWortels", "topVCuspide", "contactMvsD", "marginaleKamM",
                              // "outlineOcclusaal", "groevevorm", "fossae", "carabelli", "schuineKam", "transversaleKam",
                              // "cinguluM", "kantelingLinguaal", "hoogsteCuspide", "grootsteCuspide", "slijtfacet",
                              // "proximaleVorm", "wortelbuiging", "centraleGroeve", "mesialeConcaviteit", "mesialeMarginaleGroeve",
                              // "incisaleHoeken", "twist", "symmetrie", "linguaalReliëf", "cuspidetopTovAs", "breedteVsHoogte", …
    naam: string;             // "cuspidehoek (V-cuspide)"
    zin: string;              // stelling met {w}, bv. "De vestibulaire cuspidehoek is {w}." of "Het mesiaal contactpunt ligt {w} dan het distale."
    vraag: string;            // "Bij welke tand is de vestibulaire cuspidehoek {w}?"
    groepen?: string[];       // voor welke groepen de kolom zin heeft ("premolaar", "molaar", …)
  }[];
  cellen: {
    tand: string;             // "t44"
    kolom: string;            // "contactMvsD"
    waarde: string;           // genormaliseerd en kort: "lager", "hoger", "gelijk", "105°", "2", "ja", "nee", "mesiaal", "distaal", "diamant", "W", "kruis", "Y", …
                              // dezelfde schrijfwijze voor dezelfde waarde in de hele kolom (de generator vergelijkt letterlijk)
    uitzondering?: boolean;   // true = uitzondering op de algemene regel
    bron: string;
    teControleren?: boolean;
  }[];
};
```
Laat een cel weg als de samenvatting er niets over zegt. Geen cel = niet gekend (de generator gebruikt ze dan niet).

## 3. `inhoud/regels.json` — de algemene regels en hun uitzonderingen (Z1)

```ts
type Regel = { id: string; regel: string; uitzonderingen: { tanden: string[]; tekst: string }[]; bron: string; kolom?: string };
```

## 4. `inhoud/vragen.json` — vaste meerkeuzevragen (proefexamen, Z2, extra in dezelfde stijl)

```ts
type Vraag = {
  id: string;                 // "pe-02" (proefexamen dia 2), "z2-c4", "ex-<slug>"
  soort: "herkennen" | "regels" | "doorbraak" | "theorie";
  hoofdstuk: "MO0" | "MO1" | "MO2" | "MO3" | "MO4" | "MO5" | "MO6";
  stam: string;
  beeld?: string;             // pad onder public/figs-morf/, bv. "proef/03.png"
  opties: { tekst: string; juist: boolean; waarom?: string }[];   // 4 of 5; precies 1 juist; waarom bij elke foute optie
  uitleg: string;
  bron: string;
  tanden?: string[];          // tand-id's waarover de vraag gaat
  proefexamen?: { dia: number; volgorde: number };   // volgorde = plaats in het proefexamen
  z2?: string;                // "A2", "C4"
  teControleren?: boolean; twijfel?: string;
};
```

## 5. `inhoud/open.json` — open (teken)vragen met modelantwoord en checklist

```ts
type OpenVraag = {
  id: string;                 // "pe-27", "open-11-12", …
  vraag: string;              // letterlijk zoals op het examen
  tanden: string[];           // ["t11", "t12"]
  teken?: { tand: string; aanzichten: ("V" | "L" | "M" | "O")[] }[];   // wat je moet tekenen
  model: string;              // modelantwoord (Markdown), uit Z2 deel B of uit H2–H6
  checklist: { tekst: string; gewicht: number; aanzicht?: "V" | "L" | "M" | "O" | "algemeen" }[];   // gewichten tellen op tot 4 (= punten op het examen)
  bron: string;
  proefexamen?: { dia: number };
  teControleren?: boolean;
};
```

## 6. `inhoud/tekenen.json` — tekenchecklist per tand en aanzicht

```ts
type TekenFiche = {
  tand: string;               // 11–17, 41–47
  aanzichten: { aanzicht: "V" | "L" | "M" | "O"; checklist: { tekst: string; bron: string; uitzondering?: boolean }[] }[];
  pulpa: string;              // hoe de pulpaholte eruitziet (aantal kanalen, hoorns), met bron
};
```
Checklistpunten volgen H1 § 1.10: maximale contour, contactpunten (M hoger dan D, tenzij uitzondering), cervixlijn, wortelbuiging, cuspidetop/snijrand t.o.v. de as, typische kenmerken, pulpaholte.

## 7. `inhoud/leeftijd.json` — vaste leeftijdsgevallen (de generator maakt er nog veel meer)

```ts
type Leeftijdsgeval = {
  id: string;
  leeftijdVan: number; leeftijdTot: number;   // jaren (mag decimaal: 0.5 = 6 maanden)
  aanwezig: number[];         // FDI-nummers in de mond (beide kaken, alle kwadranten die gekend zijn)
  beeld?: string;             // pad onder public/figs-morf/
  vraag?: string; opties?: { tekst: string; juist: boolean; waarom?: string }[];
  redenering: string;         // laatst doorgebroken → ondergrens, eerste ontbrekende → bovengrens
  bron: string; teControleren?: boolean;
};
```

## 8. `inhoud/beelden.json` — de beeldbank voor de herkenningstrainer

```ts
type Beeld = {
  id: string;                 // "b-h2-031-1"
  bestand: string;            // pad onder public/figs-morf/, bv. "beeld/h2_d31_1.jpg"
  breedte: number; hoogte: number;   // pixels
  tand: string;               // tand-id van het TYPE ("t11"), ook als de foto 21 toont
  fdi: number;                // het echte nummer op het beeld (21 als het een 21 is)
  aanzichten: ("V" | "L" | "M" | "D" | "O")[];
  panelen: { aanzicht: "V" | "L" | "M" | "D" | "O"; x: number; y: number; w: number; h: number; mesiaal?: "links" | "rechts" | "boven" | "onder" }[];
                              // relatieve coördinaten 0–1; mesiaal = waar de mesiale kant van de tand in dat paneel ligt (alleen bij V, L, O)
  soort: "foto" | "tekening" | "model" | "schema";
  maskers?: { x: number; y: number; w: number; h: number }[];   // relatief 0–1: dekt letters V/L/M/D, tandnummers en verklappende tekst af
  spiegelbaar: boolean;       // true alleen als er geen tekst/letters overblijven die gespiegeld raar zouden staan
  antwoordBron: "les" | "dia" | "proefexamen" | "zelf";
  uitleg?: string;            // bij "zelf": je redenering (3 argumenten)
  bron: string;               // "dia H2 p31 (DEFINITIEVE SNIJTANDEN)", "Toledo Sketches 68", …
  moeilijkheid: 1 | 2 | 3;    // 1 = tekening/schema of meerdere aanzichten; 2 = foto met meerdere aanzichten; 3 = één foto-aanzicht
  teControleren?: boolean;
};
```

## 9. `inhoud/tekeningen.json` — de tekeningen van de prof (TOL_xx) voor de tekentrainer

```ts
type Tekening = {
  tand: string; bestand: string;      // "t11", "TOL_11.jpg" (in public/figs-morf/fig/)
  breedte: number; hoogte: number;
  kaders: { aanzicht: "V" | "L" | "M" | "O"; x: number; y: number; w: number; h: number }[];   // relatief 0–1: de RECHTHOEK van het kader zoals de prof het tekende
  grens?: { aanzicht: "V" | "L" | "M"; y: number }[];   // relatief 0–1: hoogte van de stippellijn kroon-wortel in dat kader
  punten: { id: string; label: string; aanzicht: "V" | "L" | "M" | "O"; x: number; y: number; straal?: number; bron: string }[];
                              // klikpunten (relatief 0–1 t.o.v. de hele afbeelding): "mesiaal contactpunt", "distaal contactpunt",
                              // "cuspidetop", "cingulum", "knobbel van Carabelli", "schuine kam", "centrale fossa", "mesiale marginale groeve", …
};
```

## Kaart-id's (bouwer; nooit hernoemen)
`mo:v:<vraag-id>` vaste vraag · `mo:open:<id>` open vraag · `mo:herk:<tand>` herkennen · `mo:stel:<tand>` stellingen/uitzonderingen per tand ·
`mo:door:<tand>` doorbraak · `mo:fdi:<soort>` FDI-drill · `mo:teken:<tand>:<aanzicht>` tekenen · `mo:gen:<generator>` overige generatoren.
