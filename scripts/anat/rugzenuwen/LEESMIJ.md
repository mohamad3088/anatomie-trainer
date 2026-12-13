# Rugzenuwen: maskerkaarten uit de slides

Maakt `src/vakken/anatomie/inhoud/rugzenuwen.json` en `public/figs-anki/rug-*.webp` uit de slides van
Module 2 De rug, hoofdstuk 6 Zenuwstelsel (`../Toledo/Anatomie I_ theorie/...`, alleen lezen). Nodig: PowerPoint (COM), Python met Pillow.

Werk in een lege tijdelijke map (de scripts lezen en schrijven in de huidige map):

1. `render.ps1` (pas `$out` aan): elke dia als PNG 1920×1080 in `render/`.
2. `dump.ps1 -out dump.json`: alle tekst met alinea's, vet en regelposities.
3. `python kies.py`: kiest wat gemaskeerd wordt (namen, en de tekst na "Oorsprong:", "Innervatio:" enz.) → `gekozen.json`, `segs.json`.
4. `bounds.ps1 -in segs.json -out bounds.json`: exacte posities van elk gemaskeerd stuk per regel.
5. `python bouw.py <rugzenuwen.json> <figs-map>`: één kaart per masker (de andere maskers blijven zwart), plus controlebeelden in `controle/`.

Kaart-id's: `990000000000 + deck·10⁶ + dia·1000 + volgnummer`. Opnieuw draaien geeft dezelfde id's zolang de slides niet veranderen.
