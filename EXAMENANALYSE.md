# Hoe vragen de examens het? (vergelijking met de trainer)

> Histologie is nu een apart vak met foto’s; zie `EXAMENANALYSE_HISTOLOGIE.md`. Wat hieronder over histologie staat, beschrijft de oudere opzet.

Bronnen: examenreconstructies Ana1 & Histo van jan 2025, aug 2025 (herexamen) en 8 + 15 jan 2026 (gele en groene bundel), de oefenvragen en Q&A uit de gedeelde Drive-mappen. Het zijn reconstructies door studenten: de exacte vragen en antwoorden kunnen afwijken.

## Wat de examens echt vragen
**Anatomie** (3 profs: Moke rug/bekken, Wolthuis thorax/buik, Vander Poorten hoofd/hals)
- **Figuur met genummerde structuren benoemen**: telkens 4–10 nummers per figuur (atlas, lumbale wervel, mandibula, schedel/sutura, lieskanaal, diafragma, hals). Soms met functie of aanhechting erbij. Latijnse namen, uit het hoofd.
- **“Bespreek …”-vragen**: n. gluteus superior/inferior (oorsprong, wat bezenuwt het, symptomen bij verlamming), m. levator ani (delen, functie, bezenuwing). Komen bijna elke zitting terug.
- **Meerkeuze (3–5 opties)**: lichaamsvlakken, hefbomen (1e/2e/3e graad), intercostaalbundel, dak van het lieskanaal (falx inguinalis), sacral slope/pelvic incidence/pelvic tilt, oorsprong n. cutaneus femoris posterior (rr. ventrales S1–S3), functie van spieren (m. longus capitis), welke spieren buigen de nek / strekken de romp, “welke spier verbindt hyoid en mandibula”.
- Dezelfde onderwerpen keren elk jaar terug: wie de reconstructies van meerdere jaren kent, kent het examen.

**Histologie** (±20 meerkeuze, veel fotovragen)
- “Wat is dit?” bij een foto (weefsel, spiertype, epitheel, klier, kraakbeen/bot).
- **“Welke stelling klopt niet?”** en stellingen met combinaties (“alleen 2 en 3”).
- Techniek (HRP/immunohistochemie, xyleen, excisie vs incisie), celjuncties, glia, collageentypes, botopbouw, territoriale matrix.

## Wat de trainer vroeger deed
Sterk in: één structuur per vraag benoemen of aanklikken, eigenschappen (origo/insertie/innervatie/functie) als meerkeuze, omgekeerde vragen, verwarringsparen, casussen.
Miste: (1) genummerde figuren met meerdere structuren tegelijk, (2) uitgeschreven “bespreek”-vragen, (3) “welke stelling klopt niet?”, (4) histologie-meerkeuze die lijkt op de echte (geen foto’s beschikbaar), (5) een examen dat in opbouw lijkt op het echte.

## Wat er nu bij is (in Oefenen en in de Examensimulatie)
| Nieuw vraagtype | Naar het voorbeeld van | Hoe het werkt |
|---|---|---|
| Benoem genummerde structuren | “Benoem 4, 5, 6 en 7” | Figuur met 3–6 genummerde stippen; je typt elke naam; deelpunten per nummer. Elke gelabelde figuur (≥3 labels) wordt automatisch zo’n vraag. |
| Bespreek … | n. gluteus superior, levator ani | Je schrijft/zegt je antwoord en vinkt daarna eerlijk aan welke onderdelen (origo, bezenuwing, symptomen…) je had; punten = aandeel. Zonder Claude-sleutel nodig. |
| Welke stelling klopt NIET? | histologie- en anatomie-MC | Drie echte eigenschappen van de spier en één die bij een andere spier hoort. |
| Herken uit beschrijving | “Wat is dit?” (zonder foto) | Beschrijving van het weefsel/de structuur, kies de naam. In de examensimulatie alleen voor histologie. |
De examensimulatie heeft een knop **“Zoals het echte examen”** (25 MC, 4 genummerde figuren, 2 bespreek, 2 open, 90 min), verdeeld per hoofdstuk-gewicht (anatomie 2/3, histologie 1/3).

## Beperkingen (eerlijk)
- Histologie-fotovragen kan de trainer niet nabootsen: de bronbestanden bevatten die foto’s niet. Voeg ze toe in `public/figs` + de labeleditor om dat te verbeteren.
- Er zijn nu 21 gelabelde figuren (H8 ×10, H2 ×4, H3, H6 ×3, H7 ×3); hoe meer je er labelt in `/editor`, hoe meer genummerde figuurvragen er komen. Labelposities zijn geschat.
- De reconstructies bevatten weinig volledige antwoorden; de trainer gebruikt uitsluitend de eigen inhoud (samenvatting/dia’s). Verschillen met jouw cursus staan in `TE_CONTROLEREN.md`.

## Aanvulling: vierde Drive (oude examens + oefenvragen)
- Het oude curriculum gebruikte MKV/KOV/**GOV** (grote open vraag: "bespreek de anatomie van…") en tekeningvragen. Nieuw: type `gov` (bron: `grotevragen` in H3/H6/H7, 6 stuks, uitsluitend opgebouwd uit bestaande samenvatting-inhoud) met zelfcontrole-checklist; 1 per examen in de standaardpreset.
- Nieuw: `tweestellingen` (histologie/overig): "Stelling 1 / Stelling 2 — enkel 1 juist / enkel 2 juist / beide / geen", zoals in de oude histologie-examens.
- Beperkingen: oude-curriculumexamens behandelen ook ledematen (buiten Anatomie I); histologiefoto's zijn niet beschikbaar; reconstructies zijn onvolledig. Ontbrekende onderwerpen worden niet verzonnen.
