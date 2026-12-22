import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { buildAll, catalog, strings, urls, LANGS, ROOT, SITE_URL } from '../tool/build.mjs';
import { falseClaims } from './claims.mjs';

const read = (path) => readFileSync(new URL(path, ROOT), 'utf8');
const sha = (path) => createHash('sha256').update(readFileSync(new URL(path, ROOT))).digest('hex');
// O endereço real entra só no build (variável SITE_EMAIL); os testes usam um fictício.
const EMAIL = 'pessoa@dominio.test';
const pages = buildAll({ email: EMAIL });
const html = [...pages].filter(([path]) => path.endsWith('.html'));
const HOME = { en: 'index.html', pt: 'pt/index.html' };
const PRIVACY = { en: 'privacy/index.html', pt: 'pt/privacidade/index.html' };
const fileOf = (page, lang) => `${urls[page][lang].slice(1)}index.html`;
const published = catalog.apps.filter((app) => app.play);
const section = (page, id) => {
  const match = pages.get(page).match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`));
  assert.ok(match, `${page} sem a seção #${id}`);
  return match[0];
};
const text = (markup) => markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

// ---- AdMob e domínio: o motivo de o site existir ----

test('SITE-01: app-ads.txt e CNAME seguem byte a byte como estavam', () => {
  assert.equal(sha('app-ads.txt'), createHash('sha256').update('google.com, pub-9092554135348301, DIRECT, f08c47fec0942fa0\n').digest('hex'));
  assert.equal(sha('CNAME'), createHash('sha256').update('appssphere.com.br').digest('hex'));
  assert.ok(!pages.has('app-ads.txt') && !pages.has('CNAME'), 'o build não pode gerar esses dois');
});

test('SITE-02: o Pages serve os arquivos como estão, sem Jekyll', () => {
  assert.ok(existsSync(new URL('.nojekyll', ROOT)));
});

// ---- Achados da revisão do design ----

test('SITE-03: app publicado não aparece em "Em breve", e nenhum app se repete', () => {
  for (const lang of LANGS) {
    const apps = section(HOME[lang], 'apps');
    const soon = section(HOME[lang], lang === 'pt' ? 'em-breve' : 'coming-soon');
    for (const app of catalog.apps) {
      const inApps = apps.includes(`data-card="${app.id}"`);
      const inSoon = soon.includes(`data-card="${app.id}"`);
      const visible = !app.langs || app.langs.includes(lang);
      assert.equal(inApps, Boolean(app.play), `${lang}: ${app.id} no catálogo`);
      assert.equal(inSoon, !app.play && visible, `${lang}: ${app.id} em breve`);
    }
  }
});

test('SITE-04: as contagens das lojas saem do catálogo', () => {
  const ios = published.filter((app) => app.ios);
  assert.equal(published.length, 9);
  assert.equal(ios.length, 6);
  for (const lang of LANGS) {
    const apps = text(section(HOME[lang], 'apps'));
    assert.match(apps, new RegExp(`\\b${published.length}\\b[^.]*Google Play`));
    assert.match(apps, new RegExp(`\\b${ios.length}\\b[^.]*App Store`));
  }
});

test('SITE-05: os publicados vêm antes dos que ainda vão sair', () => {
  for (const lang of LANGS) {
    const page = pages.get(HOME[lang]);
    assert.ok(page.indexOf('id="apps"') < page.indexOf(lang === 'pt' ? 'id="em-breve"' : 'id="coming-soon"'));
  }
});

test('SITE-06: sem placeholder, link vazio, e-mail que não recebe nem link genérico de loja', () => {
  for (const [path, page] of html) {
    for (const bad of ['href="#"', '[SEU', '[YOUR', 'exemplo.com', 'example.com', 'support@', 'unsplash', 'undefined', '{{',
      'href="https://play.google.com/"', 'href="https://www.apple.com/app-store/"']) {
      assert.ok(!page.toLowerCase().includes(bad.toLowerCase()), `${path}: ${bad}`);
    }
    assert.ok(!/\{[a-zA-Z]+\}/.test(page.replace(/<style[\s\S]*?<\/style>/g, '')), `${path}: variável sem valor`);
  }
  for (const [path, page] of html) {
    for (const [, address] of page.matchAll(/mailto:([^"]+)/g)) assert.equal(address, EMAIL, path);
  }
  for (const lang of LANGS) assert.ok(pages.get(HOME[lang]).includes(`mailto:${EMAIL}`));
});

test('SITE-07: backup não é promessa geral, e o do Habitype aparece como Premium', () => {
  for (const lang of LANGS) {
    const how = text(section(HOME[lang], lang === 'pt' ? 'como-funciona' : 'how-it-works'));
    assert.doesNotMatch(how, /backup/i);
    const faq = text(section(HOME[lang], lang === 'pt' ? 'perguntas' : 'faq'));
    assert.match(faq, /Habitype[^.]*Premium/);
    assert.doesNotMatch(faq, /nunca são Premium|never Premium/i);
  }
});

test('SITE-08: todo app tem ícone de verdade, e as telas existem no idioma da página', () => {
  for (const app of catalog.apps) assert.ok(existsSync(new URL(`assets/icons/${app.id}.png`, ROOT)), app.id);
  for (const lang of LANGS) {
    for (const id of catalog.screens) {
      assert.ok(pages.get(HOME[lang]).includes(`/assets/screens/${lang}/${id}/1.jpg`), `${lang}/${id}`);
    }
  }
});

test('SITE-09: o celular tem menu com as mesmas seções do computador', () => {
  for (const lang of LANGS) {
    const page = pages.get(HOME[lang]);
    const menu = page.match(/<details class="menu"[\s\S]*?<\/details>/)[0];
    const nav = page.match(/<nav class="nav"[\s\S]*?<\/nav>/)[0];
    const anchors = (markup) => [...markup.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    for (const href of anchors(nav)) assert.ok(anchors(menu).includes(href), `${lang}: ${href}`);
  }
});

test('SITE-10: nenhum script nem recurso de outro domínio (o visitante não é rastreado)', () => {
  for (const [path, page] of html) {
    const scripts = [...page.matchAll(/<script([^>]*)>/g)].map((m) => m[1]);
    assert.ok(scripts.every((attrs) => attrs.includes('application/ld+json')), path);
    assert.doesNotMatch(page, /<(img|link rel="(stylesheet|preload|icon)")[^>]*(src|href)="https?:/, path);
  }
  assert.doesNotMatch(pages.get('assets/site.css'), /url\(["']?https?:/);
});

test('SITE-11: a Minha 5x2 só aparece em português (a ficha dela é só para o Brasil)', () => {
  assert.ok(pages.get(HOME.pt).includes('Minha 5x2'));
  assert.ok(!pages.get(HOME.en).includes('Minha 5x2'));
});

// ---- Páginas dos apps ----

test('SITE-13: nenhum app promete o que a versão publicada não faz', () => {
  for (const lang of LANGS) {
    for (const app of published) {
      const card = pages.get(HOME[lang]).match(new RegExp(`<article class="card"[^>]*data-card="${app.id}"[\\s\\S]*?</article>`))[0];
      const [main] = pages.get(fileOf(`app-${app.id}`, lang)).split('<section class="sec others">');
      assert.deepEqual(falseClaims(app.id, `${text(card)} ${text(main)}`), [], `${lang}: ${app.id}`);
    }
  }
});

test('SITE-14: todo app publicado tem página nos dois idiomas, com o caminho desde o início', () => {
  for (const lang of LANGS) {
    for (const app of published) {
      const url = urls[`app-${app.id}`][lang];
      const page = pages.get(fileOf(`app-${app.id}`, lang));
      assert.match(url, lang === 'pt' ? /^\/pt\/apps\/[a-z-]+\/$/ : /^\/apps\/[a-z-]+\/$/);
      assert.ok(pages.get(HOME[lang]).includes(`<a class="card-head" href="${url}"`), `${lang}: ${app.id} sem link no início`);
      assert.ok(page.includes(`<h1>${app.name[lang]}</h1>`), url);
      assert.ok(page.includes(`details?id=${app.play}"`), url);
      assert.equal(page.includes(`apps.apple.com/app/id${app.ios}"`), Boolean(app.ios), url);
      assert.ok(page.includes(`/main/${app.policy[lang]}"`), `${url} sem a política`);
      assert.ok(page.includes(`<body data-app="${app.id}">`), `${url} sem as cores do app`);
      for (const other of published) if (other !== app) assert.ok(page.includes(`href="${urls[`app-${other.id}`][lang]}"`), `${url} sem ${other.id}`);
    }
  }
  const all = published.flatMap((app) => LANGS.map((lang) => urls[`app-${app.id}`][lang]));
  assert.equal(new Set(all).size, all.length, 'endereço repetido');
});

test('SITE-15: os textos dos apps servem para Android e iPhone, e os de saúde trazem o aviso', () => {
  for (const app of published) {
    for (const lang of LANGS) {
      const data = app.page[lang];
      assert.doesNotMatch(JSON.stringify(data), /iphone|app store|google play/i, `${app.id} ${lang}`);
      assert.ok(data.intro.length <= 175, `${app.id} ${lang}: descrição de ${data.intro.length} letras`);
      assert.equal(Boolean(data.note), app.area === 'health', `${app.id} ${lang}: aviso de saúde`);
    }
    const shape = (value) => (Array.isArray(value) ? value.map(shape) : typeof value === 'object' ? Object.entries(value).map(([key, item]) => [key, shape(item)]) : 'texto');
    assert.deepEqual(shape(app.page.en), shape(app.page.pt), `${app.id}: en e pt com partes diferentes`);
  }
});

// ---- Idiomas, SEO e integridade ----

test('en e pt têm as mesmas chaves, sem texto vazio', () => {
  const keys = (value, prefix = '') => Object.entries(value).flatMap(([key, item]) =>
    typeof item === 'object' ? keys(item, `${prefix}${key}.`) : [[`${prefix}${key}`, item]]);
  const [en, pt] = [keys(strings.en), keys(strings.pt)];
  assert.deepEqual(en.map(([key]) => key), pt.map(([key]) => key));
  for (const [key, value] of [...en, ...pt]) assert.ok(String(value).trim(), key);
  for (const app of catalog.apps) {
    for (const lang of app.langs ?? LANGS) {
      assert.ok(app.name[lang] && app.pitch[lang], `${app.id} ${lang}`);
      if (app.play) assert.equal(app.page[lang].benefits.length, 3, `${app.id} ${lang}`);
    }
  }
});

test('cada página diz o próprio idioma, o canonical e a versão no outro idioma', () => {
  assert.deepEqual([urls.home, urls.privacy], [{ en: '/', pt: '/pt/' }, { en: '/privacy/', pt: '/pt/privacidade/' }]);
  for (const [name, url] of Object.entries(urls)) {
    for (const lang of LANGS) {
      const page = pages.get(fileOf(name, lang));
      assert.match(page, new RegExp(`<html lang="${lang === 'pt' ? 'pt-BR' : 'en'}"`));
      assert.ok(page.includes(`<link rel="canonical" href="${SITE_URL}${url[lang]}">`));
      assert.ok(page.includes(`hreflang="en" href="${SITE_URL}${url.en}"`));
      assert.ok(page.includes(`hreflang="pt-BR" href="${SITE_URL}${url.pt}"`));
      assert.ok(page.includes(`hreflang="x-default" href="${SITE_URL}${url.en}"`));
      assert.ok(pages.get('sitemap.xml').includes(`<loc>${SITE_URL}${url[lang]}</loc>`));
    }
  }
});

test('arquivos e âncoras citados existem', () => {
  for (const [path, page] of html) {
    for (const [, url] of page.matchAll(/(?:src|href)="(\/[^"]*)"/g)) {
      const [file, anchor] = url.split('#');
      const local = file.endsWith('/') ? `${file.slice(1)}index.html` : file.slice(1);
      assert.ok(pages.has(local) || existsSync(new URL(local, ROOT)), `${path}: ${url}`);
      if (anchor) assert.ok(pages.get(local).includes(`id="${anchor}"`), `${path}: ${url}`);
    }
    for (const [, anchor] of page.matchAll(/href="#([^"]+)"/g)) assert.ok(page.includes(`id="${anchor}"`), `${path}: #${anchor}`);
  }
  for (const [path, page] of html) {
    const cover = page.match(/og:image" content="https:\/\/[^/]+\/([^"]+)/)?.[1];
    assert.ok(path === '404.html' || existsSync(new URL(cover, ROOT)), `og:image ${path}`);
  }
  for (const [, url] of pages.get('assets/site.css').matchAll(/url\("?(\/[^")]+)/g)) assert.ok(existsSync(new URL(url.slice(1), ROOT)), url);
});

test('todo app publicado tem a política de privacidade no idioma da página', () => {
  for (const lang of LANGS) {
    for (const app of published) {
      assert.ok(pages.get(PRIVACY[lang]).includes(`/imc-privacy-policy/refs/heads/main/${app.policy[lang]}"`), `${lang}: ${app.id}`);
    }
  }
});

test('acessível: um h1 por página, imagens com alt e tamanho, link de pular para o conteúdo', () => {
  for (const [path, page] of html) {
    assert.equal(page.match(/<h1[ >]/g).length, 1, path);
    for (const [img] of page.matchAll(/<img[^>]*>/g)) assert.match(img, /alt="[^"]*"[\s\S]*width="\d+" height="\d+"|width="\d+" height="\d+"[\s\S]*alt="[^"]*"/, img);
    assert.ok(page.includes('class="skip"'), path);
  }
});

// ---- Cores do Sphere Core ----

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

test('contraste de 4,5:1 nos pares de texto usados, em todos os apps, claro e escuro', async () => {
  const { themes } = await import('../tool/build.mjs');
  const pairs = [['on-surface', 'surface'], ['on-surface-variant', 'surface'], ['on-surface-variant', 'surface-container'],
    ['on-surface-variant', 'surface-container-low'], ['primary', 'surface'], ['on-primary', 'primary'], ['on-soft', 'soft'],
    ['on-hero', 'primary-container'], ['on-primary-container', 'primary-container']];
  const failures = [];
  for (const [id, modes] of Object.entries(themes)) {
    for (const [mode, roles] of Object.entries(modes)) {
      for (const [fg, bg] of pairs) {
        const ratio = contrast(roles[fg], roles[bg]);
        if (ratio < 4.5) failures.push(`${id} ${mode}: ${fg} em ${bg} = ${ratio.toFixed(2)}`);
      }
    }
  }
  assert.deepEqual(failures, []);
});

test('o que está na raiz é o que o build gera, com um e-mail que recebe (rode o build do README)', () => {
  const address = read('index.html').match(/mailto:([^"]+)/)?.[1] ?? '';
  assert.doesNotMatch(address, /^support@|example|\.test$/, 'falta gerar o site com o SITE_EMAIL');
  for (const [path, content] of buildAll({ email: address })) assert.equal(existsSync(new URL(path, ROOT)) ? read(path) : null, content, path);
});
