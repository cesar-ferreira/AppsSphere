/** Layout de verdade, no Chrome: cada página em 11 larguras, um idioma por vez em paralelo. Sem o Chrome, é pulado. */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { buildAll, LANGS, ROOT, urls } from '../tool/build.mjs';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PAGES = Object.fromEntries(LANGS.map((lang) => [lang, [...Object.values(urls).map((url) => url[lang]), ...(lang === 'en' ? ['/404.html'] : [])]]));
const WIDTHS = [320, 360, 390, 640, 641, 768, 960, 1000, 1001, 1100, 1440];
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2' };

/** Roda no navegador: abre cada página num iframe da largura pedida e anota os defeitos. */
const measureAll = async (pages, widths) => {
  const measure = (url, width) => new Promise((resolve) => {
    const frame = document.createElement('iframe');
    frame.style.cssText = `width:${width}px;height:900px;border:0;position:absolute;left:0;top:0`;
    frame.src = url;
    frame.onload = async () => {
      const doc = frame.contentDocument;
      await doc.fonts.ready;
      doc.querySelectorAll('details').forEach((details) => { details.open = true; });
      const found = [];
      if (doc.documentElement.scrollWidth > width) found.push(`rolagem lateral de ${doc.documentElement.scrollWidth}px`);
      for (const element of doc.querySelectorAll('body *')) {
        const box = element.getBoundingClientRect();
        // Fora da conta: sprite e link de pular (escondidos), desenho girado do biscoito e o interior do carrossel.
        if (!box.width || element.closest('.sprite, .skip, svg') || element.matches('.sc-cookie, .art, .shots *')) continue;
        const name = `${element.tagName.toLowerCase()}.${element.className} "${element.textContent.trim().slice(0, 24)}"`;
        if (box.right > width + 0.5 || box.left < -0.5) found.push(`fora da tela: ${name}`);
        const inline = frame.contentWindow.getComputedStyle(element).display === 'inline';
        if (!inline && !element.matches('.shots') && element.scrollWidth > element.clientWidth + 1) found.push(`conteúdo vaza: ${name}`);
        if (element.matches('a, summary') && !element.matches('p a') && box.height < 44) found.push(`toque de ${Math.round(box.height)}px: ${name}`);
      }
      frame.remove();
      resolve(found.map((defect) => `${url} em ${width}px: ${defect}`));
    };
    document.body.append(frame);
  });
  const defects = await Promise.all(pages.flatMap((page) => widths.map((width) => measure(page, width))));
  document.getElementById('out').textContent = `INICIO${JSON.stringify(defects.flat())}FIM`;
};

const check = async (pages) => {
  const files = buildAll({ email: 'pessoa@dominio.test' });
  const server = createServer((request, response) => {
    const path = decodeURIComponent(new URL(request.url, 'http://local').pathname).slice(1);
    const file = path === '' || path.endsWith('/') ? `${path}index.html` : path;
    response.setHeader('content-type', TYPES[file.split('.').pop()] ?? 'text/plain');
    if (file === 'medir.html') return response.end(`<!DOCTYPE html><body><pre id="out"></pre><script>(${measureAll})(${JSON.stringify(pages)}, ${JSON.stringify(WIDTHS)})</script>`);
    if (files.has(file)) return response.end(files.get(file));
    const local = new URL(file, ROOT);
    if (file.startsWith('assets/') && !file.includes('..') && existsSync(local)) return response.end(readFileSync(local));
    response.statusCode = 404;
    return response.end();
  });
  await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
  const profile = mkdtempSync(join(tmpdir(), 'appssphere-'));
  try {
    const { stdout } = await promisify(execFile)(CHROME, ['--headless=new', '--disable-gpu', `--user-data-dir=${profile}`, '--window-size=1500,1000',
      '--virtual-time-budget=20000', '--dump-dom', `http://127.0.0.1:${server.address().port}/medir.html`], { timeout: 50000, maxBuffer: 1 << 24 });
    const json = stdout.match(/<pre id="out">INICIO(.*?)FIM<\/pre>/s)?.[1];
    assert.ok(json, 'a medição não terminou');
    assert.deepEqual(JSON.parse(json.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')), []);
  } finally {
    server.close();
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
};

describe('SITE-12: sem rolagem lateral, texto vazando nem alvo de toque menor que 44 px, de 320 a 1440 px', { concurrency: true, skip: !existsSync(CHROME) && 'sem o Chrome' }, () => {
  for (const lang of LANGS) it(`páginas em ${lang}`, { timeout: 60000 }, () => check(PAGES[lang]));
});
