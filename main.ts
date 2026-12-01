// Meadowbrook Garden — entry program (Node 22, standard library only).
// Copies game/ and screenshots/ from beside this file into the output
// directory and writes /output/dossier.json with the vendored make.fun
// library. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { lstatSync, openSync, closeSync, readSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the dossier's bytes; the
// rest refuse an entry the scorer would refuse (more than 4 screenshots or
// one over 256 KiB; game/ over 993 files or 48 MiB, or a path over 1000 bytes).
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, 'game', caps, err));
  process.exitCode = 1;
}

// ---- dossier refusals: every refusal buildDossier would make, one line each ----

function refusalReport(dir, root, caps, err) {
  const lines = [`dossier: ${err.message}`];
  const shotDir = join(dir, 'screenshots');
  if (existsSync(shotDir)) {
    for (const name of readdirSync(shotDir)) {
      const file = join(shotDir, name);
      const size = lstatSync(file).size;
      if (size > caps.screenshots.max_bytes) {
        lines.push(`dossier cap: screenshots/${name} is ${size} bytes, over ${caps.screenshots.max_bytes}`);
      }
      const head = Buffer.alloc(8);
      const fd = openSync(file, 'r');
      readSync(fd, head, 0, 8, 0);
      closeSync(fd);
      const isPng = head[0] === 0x89 && head[1] === 0x50;
      const isJpeg = head[0] === 0xff && head[1] === 0xd8;
      if (!isPng && !isJpeg) lines.push(`dossier: screenshots/${name} is not a PNG or JPEG`);
    }
  }
  return lines.join('\n');
}
