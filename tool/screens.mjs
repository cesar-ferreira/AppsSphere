/**
 * Copia as imagens das lojas para assets/screens/<idioma>/<id>/, já reduzidas. Uso: npm run screens [id ...]
 * A origem é store-assets/<images>/google-play, ao lado deste repositório (`images` fica em src/apps/<id>.json).
 */
import { execFile } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { catalog, ROOT } from './build.mjs';

const run = promisify(execFile);
const STORE = { en: 'en-US', pt: 'pt-BR' };
const source = new URL('../store-assets/', ROOT);
const only = process.argv.slice(2);

const jobs = [];
for (const app of catalog.apps.filter(({ id, page }) => page && (!only.length || only.includes(id)))) {
  for (const [lang, folder] of Object.entries(STORE)) {
    const from = new URL(`${app.page.images}/google-play/${folder}/`, source);
    const to = new URL(`assets/screens/${lang}/${app.id}/`, ROOT);
    const shots = readdirSync(from).filter((name) => /^\d+.*\.png$/.test(name)).sort();
    if (shots.length !== app.page[lang].shots.length) throw new Error(`${app.id} ${lang}: ${shots.length} imagens e ${app.page[lang].shots.length} legendas`);
    rmSync(to, { recursive: true, force: true });
    mkdirSync(to, { recursive: true });
    shots.forEach((name, index) => jobs.push([new URL(name, from), new URL(`${index + 1}.jpg`, to), 540]));
    jobs.push([new URL('feature-graphic.png', from), new URL('cover.jpg', to), 1024]);
  }
}

const worker = async () => {
  for (let job = jobs.pop(); job; job = jobs.pop()) {
    const [from, to, width] = job;
    await run('sips', ['--resampleWidth', String(width), '-s', 'format', 'jpeg', '-s', 'formatOptions', '72', fileURLToPath(from), '--out', fileURLToPath(to)]);
  }
};
const total = jobs.length;
await Promise.all(Array.from({ length: 4 }, worker));
console.log(`${total} imagens em assets/screens`);
