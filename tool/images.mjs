/** Gera as imagens de compartilhamento (og-en, og-pt) e o apple-touch-icon com o Chrome. Uso: npm run images. */
import { execFile } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { buildAll, catalog, LANGS, ROOT, strings } from './build.mjs';
import { COOKIE, GLOBE } from '../src/templates/parts.mjs';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const run = promisify(execFile);
const work = mkdtempSync(join(tmpdir(), 'appssphere-'));
const asset = (path) => new URL(`assets/${path}`, ROOT).href;
const css = buildAll({ email: 'pessoa@dominio.test' }).get('assets/site.css').replaceAll('/assets/', asset(''));

const cookie = (size, turn, inner) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}"><path d="${COOKIE}" fill="${turn.fill}" transform="rotate(${turn.deg} 50 50)"/>${inner}</svg>`;
const globe = (stroke) => `<g transform="translate(20 18.5) scale(2.5)" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"><path d="${GLOBE}"/></g>`;

const card = (lang) => {
  const t = strings[lang];
  const icons = catalog.apps.filter((app) => app.play).map((app) => `<img src="${asset(`icons/${app.id}.png`)}" width="132" height="132" style="border-radius:32px">`).join('');
  return `<body style="width:1200px;height:630px;overflow:hidden;display:grid;grid-template-columns:1fr 452px;gap:56px;align-items:center;padding:64px;background:var(--primary-container);color:var(--on-hero)">
<div><div style="display:flex;align-items:center;gap:16px;font:600 34px/40px var(--font-display)">${cookie(64, { fill: 'var(--on-hero)', deg: -8 }, globe('var(--primary-container)'))}Apps Sphere</div>
<div style="margin-top:36px;font:600 64px/68px var(--font-display);letter-spacing:-2px;text-wrap:balance">${t.hero.title}</div>
<div style="margin-top:28px;font:600 24px/32px var(--font-ui);color:var(--on-primary-container)">${t.chips.account} · ${t.chips.offline}</div></div>
<div style="display:grid;grid-template-columns:repeat(3,132px);gap:28px">${icons}</div></body>`;
};
const touchIcon = `<body style="width:180px;height:180px;overflow:hidden;background:var(--primary-container);display:grid;place-items:center">${cookie(148, { fill: 'var(--on-hero)', deg: -8 }, globe('var(--primary-container)'))}</body>`;

const shoot = async (name, body, width, height) => {
  const page = join(work, `${name}.html`);
  writeFileSync(page, `<!DOCTYPE html><meta charset="utf-8"><style>${css}</style>${body}`);
  await run(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--blink-settings=preferredColorScheme=1',
    `--user-data-dir=${join(work, `perfil-${name}`)}`, `--window-size=${width},${height}`, '--virtual-time-budget=3000',
    `--screenshot=${fileURLToPath(new URL(`assets/${name}.png`, ROOT))}`, `file://${page}`], { timeout: 40000 });
  console.log(`assets/${name}.png`);
};

try {
  await Promise.all([...LANGS.map((lang) => shoot(`og-${lang}`, card(lang), 1200, 630)), shoot('apple-touch-icon', touchIcon, 180, 180)]);
} finally {
  rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
