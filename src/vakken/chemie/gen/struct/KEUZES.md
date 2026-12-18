# Structuurdeel chemie (H1–H5): keuzes en twijfels

Gebouwd op tak `thk-chemie-struct` (worktree `anatomie-trainer-chem2`). Alleen nieuwe bestanden in `gen/struct/`, `data/struct/`, `ui/struct/`, `paginas/struct/`; geen bestaand bestand gewijzigd.

## Wat er is
- `data/struct/`: getypte tabellen uit `bronnen/chemie/vragen/DATA_*.json` en de samenvatting (fasediagrammen, water/CO₂, moleculen, elementen, ionstralen, roosterenergie, kleur, Jablonski, metalen, kookpunten).
- `gen/struct/`: `GEN_STRUCTUUR` (index.ts), id's `ch:gen:<naam>` (nooit hernoemen). Bestanden: `atomen.ts` (CH1–CH2), `fasen.ts` en `metalen.ts` (CH3), `moleculen.ts` en `licht.ts` (CH4), `aggregatie.ts` (CH5). Test: `struct.test.ts` (500 seeds per generator, ≥ 200 unieke varianten per hoofdstuk over 2000 trekkingen, herberekening van MO's en hybridisatie, interpolatie).
- `ui/struct/`: `TEKENAARS_STRUCT` (sleutel = `figuur.soort`: fasediagram, microstructuur, pT, molecuul, mo, jablonski, pse). Test: `tekenaars.test.ts` (elke figuur van elke generator tekent zonder NaN).
- `paginas/struct/`: `Fasediagramtrainer`, `Moleculentrainer`, `MOTrainer` (default exports) + `Oefenblok` (gedeeld). Nog geen routes: die legt de hoofdbouwer in `App.tsx`/`register.ts`.

## Nog te doen door de hoofdbouwer (bij het samenvoegen)
- `GEN_STRUCTUUR` opnemen in `kaarten.ts`; `OpgaveKaart` moet `opgave.figuur` tekenen via `TEKENAARS_STRUCT` (nu doet alleen `Oefenblok` dat).
- Routes voor de drie trainers (bv. `/chem/fasediagram`, `/chem/moleculen`, `/chem/mo`) en registerregels met een `groep`.
- Het `Oefenblok` logt niets (geen FSRS); dat gebeurt pas via de gewone kaarten.

## Inhoudelijke keuzes
- **Ag–Hg**: γ-fase op 69–70 massa-% Hg zoals in de bron; Hg–Sn-diagram niet gebruikt (te onzeker afgelezen).
- **Ni–Cu** is het spiegelbeeld van Cu–Ni (zelfde lijnen, Ni 1453 °C), zoals in het monitoraat.
- **Water/CO₂**: de lijnen tussen de vaste punten zijn schematisch (log-lineair). Vragen gaan alleen over vaste punten en de volgorde van fasen; paden worden gefilterd zodat een kleine verstoring de volgorde niet verandert; geen superkritische paden. In de tekening is de T-as ook schematisch (zo gelabeld).
- **Fasediagramvragen** krijgen geen `teControleren`: opties liggen verder uit elkaar dan de afleesonnauwkeurigheid.
- **Moleculen**: β-caroteen (H's niet getekend) en lidocaïne doen niet mee aan tel- en hybridisatievragen op atoomniveau.
- **MO-diagrammen**: de ionen (O₂⁺, O₂⁻, O₂²⁻, N₂⁺, F₂⁺, H₂⁻, Mg₂⁺ …) zijn met de cursusregels afgeleid; dat gaat iets verder dan de voorbeelden in de samenvatting. De tekening toont standaard géén elektronen (anders verklapt ze het antwoord).
- **Configuratie-uitzonderingen** (Cr, Cu, Ag, Au) alleen als redeneervraag ("waarom"), niet om te reproduceren (zoals de prof zegt). Configuratievragen gebruiken Z 3–36 zonder Cr en Cu.
- **Ionisatie-energie**: rangschikken alleen waar de trend ondubbelzinnig is; dipjes alleen in periode 2 (B < Be, O < N). Elektronenaffiniteit alleen kwalitatief (geen getallen in de bronnen).
- **Atoomstraal**: geen edelgassen en geen Ga/In (d-contractie, niet in de cursus); diagonale vergelijkingen alleen als de trend in beide richtingen dezelfde kant uit wijst.
- **Elektronegativiteit**: twee elementen met |Δχ| < 0,2 worden niet samen gerangschikt.
- **Bindingstype**: de vuistregel uit de les (χ > 2,2); transitiemetalen tellen als metaal. Een paar als C met Li wordt dan "ionisch" (volgens de regel, niet getoetst aan echte verbindingen).
- **Roosterenergie**: rangschikken alleen tussen zouten waarvan U minstens 25 kJ/mol verschilt (afgelezen waarden ± 10 kJ/mol).
- **Kleur**: complementaire paren uit de formularium-kleurencirkel (geel–paars, oranje–blauw, rood–groen). λ = 1240/E.
- **Fluorescentie**: protoporfyrine 406 → 633 nm, HAP groen door roosterdefecten, glow stick = fluorescentie na chemische excitatie, fosforescentie traag (T₁ → S₀). Jablonski-processen 6 en 8 niet als antwoord gevraagd.
- **Begrippools** (`Begrip` in `basis.ts`) zijn met de hand geschreven uit de tekst van de samenvatting; elke afleider heeft een `waarom` en waar mogelijk een misvatting-id uit `MISVATTINGEN*.json`.
- Geen rode-bolletjesdia's, geen ternair diagram.

## Twijfels
- Kookpunt/interactielijst (H5) is geselecteerd (HCl = dipool-dipool enz.); randgevallen weggelaten.
- De MO-volgorde voor Na₂/K₂/Mg₂/Ca₂ ("groep 1 als H, groep 2 als He") is de cursusregel; in de tekening staat dan alleen ns.
- Donkere modus: de tekeningen gebruiken overal `dark:`-klassen maar zijn alleen in licht bekeken.
