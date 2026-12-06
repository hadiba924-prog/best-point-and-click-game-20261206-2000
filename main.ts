// main.ts — hands this entry in: copies game/ and screenshots/ into the
// output directory and writes dossier.json with buildDossier from the kit's
// vendor/makefun-game.ts. Node 22 standard library only; deterministic:
// two runs over the same repository write byte-identical output.

import { buildDossier } from './vendor/makefun-game.ts';
import {
  cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copy a directory tree in sorted order, files as bytes, no symlinks. */
function copyTreeSorted(fromDir: string, toDir: string): void {
  mkdirSync(toDir, { recursive: true });
  const entries = readdirSync(fromDir).sort();
  for (const name of entries) {
    const from = join(fromDir, name);
    const to = join(toDir, name);
    const stat = statSync(from);
    if (stat.isDirectory()) {
      copyTreeSorted(from, to);
    } else if (stat.isFile()) {
      cpSync(from, to);
    }
  }
}

function handIn(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  // Clear any previous hand-in so stale files can never leak into the dossier.
  for (const name of ['game', 'screenshots', 'dossier.json']) {
    const target = join(OUTPUT_DIR, name);
    if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  }
  copyTreeSorted(join(REPO_ROOT, 'game'), join(OUTPUT_DIR, 'game'));
  copyTreeSorted(join(REPO_ROOT, 'screenshots'), join(OUTPUT_DIR, 'screenshots'));
  const dossier = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);
}

handIn();
