# Twijfels trainer hartcyclus (Wiggers en PV-lus)

1. **Het model is schematisch.** Tijdsafhankelijke elastantie (ESPVR/EDPVR), windketel-aorta, passieve kleppen zonder inertie. Gevolg: de aortaklep sluit precies op de drukkruising, niet "even later door de inertie" zoals H5 beschrijft. De dicrotic notch is een kleine, getekende terugslag na de sluiting (niet uit de stroming berekend); bij aortaklepinsufficiëntie ontbreekt ze (H9).
2. **Mitralisstenose**: de samenvatting zegt alleen "hoge inflowweerstand → minder preload" (H6) en "diastolische souffle" (H5). De verhoogde LA-druk en de LA–LV-gradiënt in de diastole volgen uit de basisprincipes van H5 (bloed stroomt van hoog naar laag), maar staan niet letterlijk in de samenvatting. In het model is de longveneuze druk bij MS verhoogd (14–15 tegenover 11 mmHg) om de vulling deels te behouden.
3. **Aortaklepstenose in de PV-lus**: H9 noemt een hoge systolische LV-druk en een steilere EDPVR (hypertrofie). In het model is ook de ESPVR wat steiler (dikkere wand), zodat het ESV klein blijft; dat staat niet uitdrukkelijk in de samenvatting.
4. **Chronische insufficiënties** (AI, MI): de LV is in het model gedilateerd (vlakkere EDPVR, groter V0, "excentrische hypertrofie" uit H6), zodat het grote EDV bij een normale vullingsdruk past.
5. **Restrictieve vulling**: model = steilere EDPVR + hogere vullingsdruk (Z2-modelantwoord, H6). Hypertrofie en restrictie zijn samen één toestand.
6. **Carotismassage** = alleen een tragere frequentie (55 en 48/min). Geen negatief dromotroop effect, geen andere reflexen.
7. **Souffles van pulmonalis- en tricuspidalisklep** komen uit Z2 (uitwerkingen van oude examenvragen), niet uit H5; ze verschijnen alleen vanaf moeilijkheid 2.
8. **Isovolumetrische contractie** duurt in het model ± 85 ms (in werkelijkheid korter); de systole (mitralis dicht → aorta dicht) ± 290 ms en de diastole ± 510 ms bij 75/min, zoals H5.

**Herstel na de controle van 19/12:**
- Aortaklepstenose: parameters zo gekozen dat de LV ± 175–200 mmHg opbouwt tegenover een aorta van ± 114–119 mmHg (gradiënt 60–80 mmHg). Dat vraagt een hogere contractiliteit (ees 6–8, concentrische hypertrofie) en een iets hogere vullingsdruk (ppv 13); de samenvatting zegt alleen "veel hogere systolische druk" (H9), de getallen zijn modelkeuzes. Het kenmerk in `pastBij` eist nu een piek ruim boven die van elke andere toestand (ook "meer afterload", ± 154 mmHg) en in het Wiggers-diagram een gradiënt > 40 mmHg.
- Mitralisinsufficiëntie: aorta nu ± 105–110/72 mmHg (hogere vullingsdruk en reflectoire vasoconstrictie in het model), zodat een lage aortadruk niet als kenmerk overkomt.
- Mitralisstenose (Wiggers) eist nu ook echte isovolumetrische fasen, anders voldeed een uitgesproken MI (grote diastolische instroom) aan "gradiënt LA–LV".
- Test `elk toestandspaar is onderscheidbaar`: voor elk doel en elke andere toestand (beide ernsten) toont de afleider het kenmerk van het doel niet.
