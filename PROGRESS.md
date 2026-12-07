# Voortgang

Zie ook `CLAUDE.md` (architectuur) en `TE_CONTROLEREN.md`.

## Plan
1. Fase 1 — project + extractie + inhoud H8
2. Fase 2 — FSRS, vraaggenerator, antwoordcontrole, dagelijkse sessie
3. Fase 3 — labeleditor + inhoudsoverzicht
4. Fase 4 — examensimulatie + rapport
5. Fase 5 — overige vraagtypes + examenplanning
6. Fase 6 — H1–H7 en histologie

## Status
Alle fasen (1–6) afgerond. Inhoud: H1–H8 anatomie + Hist1, Hist3–Hist9 histologie (±1890 kaarten).
Gecontroleerd: `npm run validate`, `npm test` (41), `tsc`, `lint`, `build` slagen; alle schermen laden in de browser.

### Examenstijl (na vergelijking met oude examens, zie `EXAMENANALYSE.md`)
Nieuwe vraagtypes `serie`, `bespreek`, `stelling`, `beschrijving` (kaarten met `fsrs: false`, alleen in Oefenen/Examen). Examensimulatie met preset “Zoals het echte examen”. Territoriale/interterritoriale matrix toegevoegd (Hist6).

### Bekende beperkingen / nog te doen door jou
- Figuren H1–H7: 11 figuren zijn al (geschat) gelabeld en gemaskeerd (H2 ×4, H3, H6 ×3, H7 ×3; scripts `scripts/seed/figuren_*.py`, `figpatch.py`). De overige gekopieerde figuren zijn nog niet gelabeld: doe dat in `/editor` (alleen `npm run dev`). Labelposities van H8 zijn geschat (`labelsGeschat`) en moeten gecontroleerd worden.
- Histologie heeft geen foto's (de pptx bevat enkel H1/intro): vragen zijn MC/kaart/typ.
- Open antwoorden beoordelen met Claude vereist `ANTHROPIC_API_KEY` in `.env.local` (alleen dev).
- Zie `TE_CONTROLEREN.md` voor feiten die je tegen de bron moet nakijken.

## Beslissingen
- Dubbele structuren tussen hoofdstukken worden bij het seeden overgeslagen (alias in `common.py`); verwijzingen tussen hoofdstukken zijn toegelaten.
- Histologie-hoofdstukken heten `Hist1, Hist3…Hist9` (`vak: "histologie"`).
- Lesuren zijn een benadering via hoofdstukomvang; examenverdeling standaard anatomie 2/3, histologie 1/3.
- HashRouter i.p.v. BrowserRouter: werkt offline/PWA zonder server-fallback.
- Figuren bevatten zelf al tekst/legendes; daarom `maskers` (rechthoeken) die de namen afdekken tot na het antwoord. Labelposities zijn visueel geschat (`labelsGeschat`) en moeten in de editor nagekeken worden.
- Kaart-id's zijn stabiel afgeleid van inhoud (bv. `eig:m-scalenus-anterior:origo`); een hernoemde structuur-id geeft dus een nieuwe kaart.
- Oefenen en examens loggen enkel (rapport), ze wijzigen de FSRS-planning niet.

## GOV + tweestellingen
- `grotevragen` in schema, `scripts/seed/gov.py` (idempotent), types `gov` en `tweestellingen`, examenpreset met 1 GOV; 47 tests, lint, build OK. Site wordt via GitHub Actions opnieuw gepubliceerd bij push.

## Biochemie en moleculaire biologie (6 december 2026)
Tweede vak naast anatomie (wisselaar bovenaan). Nog niet gecommit of gepubliceerd.

Klaar: Lezen (volledige samenvatting, zoeken, begrippen, notities, ‘Check jezelf’), De grote lijn, dagelijkse FSRS-sessie, Oefenen, examensimulatie (giscorrectie), Rekentrainer, Padkaarten, Rapport, planning. 342 gereconstrueerde examenvragen (318 bruikbaar, zie `EXAMENANALYSE_BIOCHEMIE.md`).

Gecontroleerd: lint, 69 tests, build, validate; schermen nagekeken op computer- en gsm-formaat.

Nog niet gebouwd: afgedekte labels op de figuren uit de samenvatting, moleculen met genummerde atomen, ‘leg uit waarom’ met Claude, aparte vergelijkings- en vitaminetekortvragen.

Ook opgelost: de anatomiefiguren werden met een absoluut pad (`/figs/…`) geladen en ontbraken daardoor op GitHub Pages (alleen code, geen inhoud gewijzigd).

## Celbiologie (7 december 2026)
Derde vak (wisselaar "Celbio", routes `/cel`). Gepubliceerd op 7 december 2026.

**Klaar:** Lezen (samenvatting H1–H8, formules, zoeken, notities, "Check jezelf"), De grote lijn, formularium-paneel; 193 generatoren (rekenen, grafieken, experimenten, netwerk, topologie en route, vergelijkingen, stellingen, aanvulzinnen, volgordes, figuren); 181 oude examenvragen; werkzittingen als casussen; membraanrekenaar, signaalnetwerk, topologiebouwer, vergelijkingsmatrix; dagelijkse sessie, Oefenen (met Klassiekers), proefexamen met giscorrectie, rapport met denkfouten, planning.

**Datamodel:** `Generator { id, hoofdstuk, vaardigheid, vormen, sectie, klassieker?, maak(rng, moeilijkheid) → Opgave }` en `ExamenVraag { id, zittingen, vraag, opties, uitleg, sectie, … }` (zie `types.ts`). De lijst met generatoren staat in `bronnen/celbiologie/steekproef.md`.

**Beslissingen**
- Geen goedkeuringsmoment na de analyse (de gebruiker was weg en vroeg alles af te werken).
- Examenduur: niet gevonden, standaard 180 minuten (instelbaar). Aandeel oude vragen 25 %.
- Oude examenvragen in eigen woorden; ontbrekende opties of gegevens aangevuld en als zodanig gemarkeerd.
- Figuren en "foto's" in vragen zijn eigen schematische SVG's, geen figuren uit dia's met maskers en geen examenfoto's.
- Werkzitting 1: de casussen passen de regels van H3/H4 toe (de samenvatting werkt ze niet uit). Werkzitting 4: weinig materiaal.
- Pregnenolonsulfaat en Duvanal staan niet beschreven in de samenvatting.
- Getoonde varianten worden in `localStorage` bewaard, niet in Dexie.

**Niet of maar deels gebouwd**
- Afgedekte labels en genummerde markers op de figuren uit de samenvatting.
- Het signaalnetwerk dekt niet alles uit de opdracht: TGFβ/SMAD, GRK/β-arrestine, de volledige receptortabel en de stoffen op de GABA-receptor zitten alleen in stellingen en vragen, niet als netwerk.
- Feitkaarten komen uit de casussen; begrippen en "Let op"-regels zitten in de stellingengeneratoren, niet als losse kaarten.

**Publicatie:** de gebruiker gaf toestemming om ook `public/figs-cel/` (bijgesneden dia’s) publiek op GitHub Pages te zetten.

## Histologie als apart vak — stand 2026-12-07
Klaar: `src/vakken/histologie/` (route `/histo`, kaarten `hs:*`), 164 preparaten (`public/figs-histo/`), generatoren, oude examenvragen, Atlas, Werkzitting, Kijkwijzer, Lezen, Oefenen, Examen, Rapport, gecombineerd examen. `Hist*` is uit Anatomie gehaald (bestanden bewaard in `bronnen/histologie/oud-anatomievak/`; oude Hist-voortgang wordt genegeerd). lint, test (293), build en validate slagen.

Daarna ook klaar: schermen nagekeken op computer en gsm; alle aangeduide punten en afdekvlakken op zicht gecontroleerd (enkele verbeterd); labeleditor `/histo/editor`; histologie in `npm run validate`, `TE_CONTROLEREN.md` en `EXAMENANALYSE_HISTOLOGIE.md`; documentatie.

Open:
- Niet gecommit of gepusht: vóór publicatie eerst toestemming voor de dia- en werkzittingfoto's (examenfoto's gaan nooit online).
- De punten blijven als "geschat" gemarkeerd tot de gebruiker ze zelf nakijkt in de labeleditor.
- 19 oude vragen hebben zelf aangevulde opties en 4 een twijfelachtig antwoord (zie `TE_CONTROLEREN.md`).
