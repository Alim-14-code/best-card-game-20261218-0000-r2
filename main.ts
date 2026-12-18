// Mycelium Monarchs — entry point (Node 22, TypeScript run as-is).
// Copies game/ and screenshots/ into the output directory and writes a
// dossier.json built by the vendored makefun-game helper, so the judges
// see the title/campaign screen, the Spore-Combo table, the boon draft
// and the defeat screen exactly as rendered from the real game.

import { cpSync, mkdirSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Fail loudly before copying if the hand-in is malformed: the entry needs
// exactly the cover table shot plus title, boon-draft and defeat shots.
const shots = readdirSync(join(root, "screenshots")).filter((f) => f.endsWith(".jpg")).sort();
if (shots.length !== 4) throw new Error(`expected exactly 4 screenshots, found ${shots.length}: ${shots.join(", ")}`);
mkdirSync(outDir, { recursive: true });

for (const part of ["game", "screenshots"]) {
  const from = join(root, part);
  if (!existsSync(from)) throw new Error(`missing ${part}/ next to main.ts`);
  cpSync(from, join(outDir, part), { recursive: true });
}

const dossier = buildDossier(root, {
  text_max_bytes: 1_500_000,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
});
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log(`Mycelium Monarchs: game + screenshots copied to ${outDir}, dossier.json ${dossier.length} bytes`);
