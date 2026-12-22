/**
 * Gera o site (HTML, CSS, sitemap e robots) a partir de src/.
 *
 *   SITE_EMAIL=<e-mail de contato> npm run build
 *   SITE_EMAIL=<qualquer um> node tool/build.mjs --out <pasta>    prévia fora da raiz
 *
 * O e-mail de contato vem só da variável SITE_EMAIL: ele aparece nas páginas geradas, não em src/.
 */
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { COOKIE, GLOBE } from '../src/templates/parts.mjs';
import { appPage } from '../src/templates/app.mjs';
import { home } from '../src/templates/home.mjs';
import { notFound, privacy } from '../src/templates/privacy.mjs';

export const ROOT = new URL('../', import.meta.url);
export const LANGS = ['en', 'pt'];
export const SITE_URL = 'https://appssphere.com.br';

const read = (path) => readFileSync(new URL(path, ROOT), 'utf8');

const site = {
  url: SITE_URL,
  playDeveloper: 'https://play.google.com/store/apps/developer?id=AppsSphere',
  appleDeveloper: 'https://apps.apple.com/developer/id1843422364',
  terms: 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/',
  googleAds: 'https://policies.google.com/technologies/partner-sites',
  policies: 'https://raw.githubusercontent.com/cesar-ferreira/imc-privacy-policy/refs/heads/main/',
};

/** Catálogo. App publicado traz em `page` os textos da página dele (src/apps/<id>.json). */
export const catalog = JSON.parse(read('src/apps.json'));
for (const app of catalog.apps) if (app.play) app.page = JSON.parse(read(`src/apps/${app.id}.json`));
const published = catalog.apps.filter((app) => app.page);

export const strings = Object.fromEntries(LANGS.map((lang) => [lang, JSON.parse(read(`src/i18n/${lang}.json`))]));

/** Endereço de cada página, por idioma. O sitemap e o teste de layout saem daqui. */
export const urls = {
  home: { en: '/', pt: '/pt/' },
  ...Object.fromEntries(published.map(({ id, page: { slug } }) => [`app-${id}`, { en: `/apps/${slug.en}/`, pt: `/pt/apps/${slug.pt}/` }])),
  privacy: { en: '/privacy/', pt: '/pt/privacidade/' },
};
const anchors = {
  en: { top: 'top', apps: 'apps', health: 'health', routine: 'routine', utilities: 'utilities', how: 'how-it-works', soon: 'coming-soon', faq: 'faq' },
  pt: { top: 'topo', apps: 'apps', health: 'saude', routine: 'rotina', utilities: 'utilidades', how: 'como-funciona', soon: 'em-breve', faq: 'perguntas' },
};

// ---- Cores: só os apps do catálogo e só os papéis que o site usa ----

const siteCss = read('src/site.css');
const themeCss = read('src/theme/apps.css');
const usedRoles = new Set([...siteCss.matchAll(/var\(--([a-z-]+)/g)].map((match) => match[1]));

const blockOf = (selector) => {
  const start = themeCss.indexOf(`\n${selector} {`);
  if (start < 0) throw new Error(`apps.css sem o bloco ${selector}`);
  const body = themeCss.slice(themeCss.indexOf('{', start) + 1, themeCss.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map((match) => [match[1], match[2]]));
};

const appBlock = (id, suffix) => blockOf(`.sc-device[data-app="${id}"]${suffix}, .sc-theme[data-app="${id}"]${suffix}`);

/** Papéis de cor por app: { core: { light, dark }, weight: { light, dark }, … }. */
export const themes = {
  core: {
    light: blockOf('.sc-device, .sc-device[data-app="core"]'),
    dark: blockOf('.sc-device[data-mode="dark"], .sc-device[data-app="core"][data-mode="dark"]'),
  },
  ...Object.fromEntries(catalog.apps.map(({ id }) => [id, { light: appBlock(id, ''), dark: appBlock(id, '[data-mode="dark"]') }])),
};

const modeCss = (mode) => Object.entries(themes).map(([id, modes]) => {
  const roles = Object.entries(modes[mode]).filter(([role]) => usedRoles.has(role)).map(([role, value]) => `--${role}:${value}`);
  return `${id === 'core' ? ':root,' : ''}[data-app="${id}"]{${roles.join(';')}}`;
}).join('\n');

const css = () => `/* Gerado por tool/build.mjs. Edite src/site.css e src/theme/apps.css. */
:root{--font-ui:Figtree,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--font-display:"Bricolage Grotesque",Figtree,system-ui,sans-serif}
${modeCss('light')}
@media (prefers-color-scheme: dark){
${modeCss('dark')}
}
${siteCss}`;

const favicon = () => {
  const { light } = themes.core;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="${light['primary-container']}" d="${COOKIE}"/><g transform="translate(20 18.5) scale(2.5)" fill="none" stroke="${light['on-hero']}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${GLOBE}"/></g></svg>\n`;
};

const sitemap = () => {
  const entry = (page, lang) => `  <url>
    <loc>${SITE_URL}${urls[page][lang]}</loc>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE_URL}${urls[page].en}"/>
    <xhtml:link rel="alternate" hreflang="pt-BR" href="${SITE_URL}${urls[page].pt}"/>
  </url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Object.keys(urls).flatMap((page) => LANGS.map((lang) => entry(page, lang))).join('\n')}
</urlset>
`;
};

/** Todos os arquivos gerados: caminho a partir da raiz → conteúdo. */
export const buildAll = ({ email }) => {
  const context = (lang, page) => ({
    lang,
    page,
    alt: lang === 'en' ? 'pt' : 'en',
    t: strings[lang],
    urls: { ...urls, notFound: urls.home },
    anchors: anchors[lang],
    catalog,
    site: { ...site, email },
    themeColor: (id) => ({ light: themes[id].light.surface, dark: themes[id].dark.surface }),
  });
  const files = new Map();
  for (const lang of LANGS) {
    const add = (page, render) => files.set(`${urls[page][lang].slice(1)}index.html`, render(context(lang, page)));
    add('home', home);
    add('privacy', privacy);
    for (const app of published) add(`app-${app.id}`, (ctx) => appPage(ctx, app));
  }
  files.set('404.html', notFound(context('en', 'notFound'), context('pt', 'notFound')));
  files.set('assets/site.css', css());
  files.set('assets/favicon.svg', favicon());
  files.set('sitemap.xml', sitemap());
  files.set('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  return files;
};

const main = () => {
  const email = process.env.SITE_EMAIL?.trim();
  if (!email || !/^[^\s@"<>]+@[^\s@"<>]+$/.test(email)) {
    console.error('Defina o e-mail de contato: SITE_EMAIL=<e-mail> npm run build');
    process.exit(1);
  }
  const flag = process.argv.indexOf('--out');
  const out = flag > 0 ? pathToFileURL(`${resolve(process.argv[flag + 1])}/`) : ROOT;
  if (flag > 0) cpSync(new URL('assets/', ROOT), new URL('assets/', out), { recursive: true });
  const files = buildAll({ email });
  for (const [path, content] of files) {
    const target = new URL(path, out);
    mkdirSync(new URL('./', target), { recursive: true });
    writeFileSync(target, content);
  }
  console.log(`${files.size} arquivos gerados em ${out.pathname}`);
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
