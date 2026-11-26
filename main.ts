// main.ts — hands in "Korea in Numbers" for make.fun.
// Copies app/ and screenshots/ from this repository into the output
// directory and writes /output/dossier.json with buildDossier.
// Node standard library only; deterministic: two runs write identical bytes.
import { buildDossier } from './vendor/makefun-frontend.ts';
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function handIn() {
  mkdirSync(outDir, { recursive: true });
  for (const name of ['app', 'screenshots']) {
    const src = join(repoRoot, name);
    const dst = join(outDir, name);
    if (!existsSync(src)) throw new Error('missing directory in repository: ' + name);
    rmSync(dst, { recursive: true, force: true });
    cpSync(src, dst, { recursive: true });
  }
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  if (dossier.length === 0) throw new Error('buildDossier wrote an empty dossier');
  writeFileSync(join(outDir, 'dossier.json'), dossier);
}

handIn();
