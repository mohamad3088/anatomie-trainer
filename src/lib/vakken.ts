// Gedeelde laag voor meerdere vakken. Anatomie houdt haar eigen generator;
// andere vakken herkent men aan het id-voorvoegsel.
import { maakVraag, type Ctx, type KaartSpec, type MaakOpties, type Vraag } from "./questions";
import { maakBioVraag } from "../vakken/biochemie/kaarten";
import { maakCelVraag } from "../vakken/celbiologie/kaarten";
import { maakHistoVraag } from "../vakken/histologie/kaarten";
import { maakPsyVraag } from "../vakken/psychologie/kaarten";
import { maakNefroVraag } from "../vakken/nefro/kaarten";
import { maakAdemVraag } from "../vakken/adem/kaarten";
import { maakBiostatVraag } from "../vakken/biostatistiek/kaarten";
import { maakOncoVraag } from "../vakken/oncologie/kaarten";
import { maakBloedVraag } from "../vakken/bloedsomloop/bouwer";
export * from "./vakId";

export function maakVraagVoor(spec: KaartSpec, ctx: Ctx, opt: MaakOpties = {}): Vraag | null {
  // Epidemiologie heeft een eigen vraagvorm en runner (vakken/epidemiologie/ui/Runner.tsx)
  if (spec.type === "epi") return null;
  // Heelkundig zorgtraject heeft eigen trainers en runners (vakken/zorgtraject/ui)
  if (spec.type === "zorg") return null;
  // Ziekteleer spijsvertering heeft een eigen runner (vakken/spijs/ui/Reeks.tsx)
  if (spec.type === "spijs") return null;
  // Tandheelkunde – Biostatistiek krijgt een eigen weergave (vakken/thk-biostatistiek)
  if (spec.type === "thkbs") return null;
  // Ontleedkunde THK heeft een eigen runner (vakken/ontleedkunde-thk/ui/Reeks.tsx)
  if (spec.type === "thk") return null;
  // Chemie heeft een eigen weergave met verantwoording (vakken/chemie/ui/OpgaveKaart.tsx)
  if (spec.type === "chem") return null;
  // Morfologie der tanden heeft een eigen weergave (vakken/morfologie)
  if (spec.type === "morf") return null;
  // Preventieve mondzorg heeft een eigen reeks (vakken/mondzorg/ui/Reeks.tsx)
  if (spec.type === "pmz") return null;
  // Medische praktijkvoering heeft een eigen weergave (vakken/mpv/ui)
  if (spec.type === "mpv") return null;
  // Biofysica heeft een eigen weergave (vakken/biofysica/ui/Vraag.tsx)
  if (spec.type === "biofys") return null;
  // Filosofie heeft een eigen weergave (vakken/filosofie/ui)
  if (spec.type === "filo") return null;
  // MFP bloedsomloop: de kaarten registreren zich bij het laden van vakken/bloedsomloop/kaarten.ts (luie chunk)
  if (spec.type === "bloed") return maakBloedVraag(spec, opt);
  if (spec.type === "onco") return maakOncoVraag(spec, opt);
  if (spec.type === "biostat") return maakBiostatVraag(spec, opt);
  if (spec.type === "adem") return maakAdemVraag(spec, opt);
  if (spec.type === "nefro") return maakNefroVraag(spec, opt);
  if (spec.type === "psy") return maakPsyVraag(spec, opt);
  if (spec.type === "cel") return maakCelVraag(spec, opt);
  if (spec.type === "histo") return maakHistoVraag(spec, opt);
  return spec.type === "bio" ? maakBioVraag(spec, opt) : maakVraag(spec, ctx, opt);
}
