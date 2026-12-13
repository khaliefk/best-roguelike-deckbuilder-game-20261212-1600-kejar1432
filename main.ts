// SOLUNA hand-in program (Node 22+, standard library only).
//
// The game itself is the static site under game/ (open game/index.html via
// any static server; it loads nothing from the network). This program
// copies game/ and screenshots/ beside this file into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and writes
// dossier.json there with the kit's buildDossier, under the scorer's caps.
// Running it twice writes byte-identical output: it copies fixed files and
// the dossier builder is deterministic.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(output, { recursive: true });
cpSync(join(root, 'game'), join(output, 'game'), { recursive: true });
mkdirSync(join(output, 'screenshots'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), join(output, 'screenshots'), { recursive: true });
}

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(output, caps);
  writeFileSync(join(output, 'dossier.json'), dossier);
  console.log(`SOLUNA: game/, screenshots/ and dossier.json (${dossier.length} bytes) written to ${output}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`SOLUNA: dossier refused: ${err.message}`);
    console.error('Check game/ file count and size, and that screenshots/ holds 3-4 images under 256 KiB.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
