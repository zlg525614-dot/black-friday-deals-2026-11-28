// DealVerdict hand-in entry point (Node 22+, standard library only).
// Copies app/ and screenshots/ into MAKEFUN_OUTPUT_DIR (or /output) and
// writes dossier.json using the unmodified vendor/makefun-frontend.ts library.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outDir, { recursive: true });

const destApp = join(outDir, 'app');
const destShots = join(outDir, 'screenshots');

// Clean target subdirectories so repeated runs write deterministic output.
rmSync(destApp, { recursive: true, force: true });
rmSync(destShots, { recursive: true, force: true });

cpSync(join(rootDir, 'app'), destApp, { recursive: true });
mkdirSync(destShots, { recursive: true });
const srcShots = join(rootDir, 'screenshots');
if (existsSync(srcShots)) {
  cpSync(srcShots, destShots, { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});

writeFileSync(join(outDir, 'dossier.json'), dossier);
