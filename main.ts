// Gobble Dash hand-in (Node 22, standard library only): copy this repository's
// game/ and screenshots/ into the grader's output directory and write the
// dossier.json the judge reads, built from those files with the kit library.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer caps the whole /output tree, so the dossier builder is told the
// same caps the gate enforces: only text_max_bytes shapes the bytes, the rest
// refuse an entry the scorer would refuse.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function emptyDir(path) {
  // Empty the directory's contents, never the directory itself: the grader
  // hands us a writable /output and expects it to stay there.
  mkdirSync(path, { recursive: true });
  for (const entry of ['game', 'screenshots', 'dossier.json']) {
    const target = join(path, entry);
    if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  }
}

function handIn() {
  emptyDir(outDir);
  cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  }
  const dossier = buildDossier(outDir, DOSSIER_CAPS);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`Gobble Dash handed in: game/ + screenshots/ + dossier.json (${dossier.length} bytes) -> ${outDir}`);
}

handIn();
