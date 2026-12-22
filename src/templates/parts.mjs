/** Peças comuns às páginas. `ctx` = { lang, alt, page, t, urls, anchors, catalog, site, themeColor }. */

export const COOKIE = 'M50 2L54 3L58 6L61 9L64 11L68 11L72 11L77 11L81 13L83 17L84 21L85 26L86 29L89 32L92 35L95 38L97 42L97 46L95 50L92 54L91 57L91 61L92 65L93 70L92 74L89 77L84 79L80 80L77 82L74 85L72 89L70 93L66 95L62 95L58 94L54 92L50 92L46 92L42 94L38 95L34 95L30 93L28 89L26 85L23 82L20 80L16 79L11 77L8 74L7 70L8 65L9 61L9 57L8 54L5 50L3 46L3 42L5 38L8 35L11 32L14 29L15 26L16 21L17 17L19 13L23 11L28 11L32 11L36 11L39 9L42 6L46 3Z';
export const GLOBE = 'M12 4.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM4.5 12h15M12 4.5c2.6 2.4 2.6 12.6 0 15M12 4.5c-2.6 2.4-2.6 12.6 0 15';

const ICONS = {
  globe: GLOBE,
  check: 'M5 12.5l4.5 4.5L19 7',
  down: 'M12 5v14M6 13l6 6 6-6',
  back: 'M19 12H5M11 6l-6 6 6 6',
  go: 'M5 12h14M13 6l6 6-6 6',
  out: 'M7 17L17 7M9 7h8v8',
  plus: 'M12 5v14M5 12h14',
  menu: 'M4 7h16M4 12h16M4 17h16',
  clock: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2',
  person: 'M12 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20c.8-3.7 3.6-5.5 7-5.5s6.2 1.8 7 5.5',
  offline: 'M3.5 3.5l17 17M8.6 15.6a5 5 0 0 1 6.3-.6M5.2 12.2a9.8 9.8 0 0 1 3.6-2.3M12.6 9.1a9.8 9.8 0 0 1 6.2 3.1M2 8.8a14.5 14.5 0 0 1 3.3-2.4M10.2 5.1A14.5 14.5 0 0 1 22 8.8M12 19.5h.01',
  star: 'M12 4l2.4 5 5.4.7-4 3.7 1 5.4-4.8-2.6-4.8 2.6 1-5.4-4-3.7 5.4-.7z',
  language: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM3.5 12h17M12 3.5c2.5 2.5 2.5 14.5 0 17M12 3.5c-2.5 2.5-2.5 14.5 0 17',
};

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const esc = (value) => String(value).replace(/[&<>"]/g, (char) => ESCAPES[char]);

/** Texto com {variáveis}; faltar uma delas é erro de build, não texto quebrado no site. */
export const fill = (template, values) => template.replace(/\{(\w+)\}/g, (_, key) => {
  if (!(key in values)) throw new Error(`sem valor para {${key}} em "${template}"`);
  return values[key];
});

export const htmlLang = (lang) => (lang === 'pt' ? 'pt-BR' : 'en');
export const icon = (name) => `<svg class="ic" aria-hidden="true"><use href="#i-${name}"/></svg>`;
export const shape = '<svg class="shape" aria-hidden="true"><use href="#cookie"/></svg>';
export const appIcon = (app, size = 64) => `<img class="icon" src="/assets/icons/${app.id}.png" alt="" width="${size}" height="${size}">`;
export const external = 'target="_blank" rel="noopener"';

export const playUrl = (app) => `https://play.google.com/store/apps/details?id=${app.play}`;
export const appleUrl = (app) => `https://apps.apple.com/app/id${app.ios}`;

/** Botões das lojas em que o app está. */
export const storeLinks = (app, { t, lang }, classes = '') => [[playUrl(app), 'Google Play', t.apps.onPlay], app.ios && [appleUrl(app), 'App Store', t.apps.onApple]]
  .filter(Boolean)
  .map(([url, label, title]) => `<a class="sc-btn${classes}" href="${url}" ${external} aria-label="${esc(fill(title, { name: app.name[lang] }))}">${label}${icon('out')}</a>`)
  .join('');

/** Imagens das lojas, copiadas por tool/screens.mjs. */
export const appShot = (app, lang, number, alt, lazy = true) =>
  `<img src="/assets/screens/${lang}/${app.id}/${number}.jpg" alt="${esc(alt)}" width="540" height="960"${lazy ? ' loading="lazy"' : ''} decoding="async">`;
export const appCover = (app, lang) => `/assets/screens/${lang}/${app.id}/cover.jpg`;

const brandInner = `<span class="sc-cookie" data-app="core" aria-hidden="true">${shape}${icon('globe')}</span>Apps Sphere`;

const sprite = (markup) => {
  const used = Object.entries(ICONS).filter(([name]) => markup.includes(`#i-${name}"`));
  return `<svg class="sprite" aria-hidden="true"><symbol id="cookie" viewBox="0 0 100 100"><path d="${COOKIE}"/></symbol>${
    used.map(([name, d]) => `<symbol id="i-${name}" viewBox="0 0 24 24"><path d="${d}"/></symbol>`).join('')}</svg>`;
};

const header = (ctx) => {
  const { t, lang, alt, page, urls, anchors } = ctx;
  const home = page === 'home' ? '' : urls.home[lang];
  const classAttr = (name) => (name ? ` class="${name}"` : '');
  const links = (name) => ['apps', 'how', 'soon', 'faq']
    .map((key) => `<a${classAttr(name)} href="${home}#${anchors[key]}">${esc(t.nav[key])}</a>`).join('\n      ');
  const otherLang = (name) => `<a${classAttr(name)} href="${urls[page][alt]}" hreflang="${htmlLang(alt)}" lang="${htmlLang(alt)}">${t.nav.otherLang}</a>`;
  return `<header class="wrap top" id="${anchors.top}">
    <a class="brand" href="${urls.home[lang]}" aria-label="${esc(t.nav.home)}">${brandInner}</a>
    <nav class="nav" aria-label="${esc(t.nav.sections)}">
      ${links('sc-btn sc-btn-text')}
    </nav>
    ${otherLang('sc-btn sc-btn-text')}
    <a class="sc-btn sc-btn-sm" href="${home}#${anchors.apps}">${esc(t.nav.cta)}</a>
    <details class="menu"><summary>${icon('menu')}${esc(t.nav.menu)}</summary><div>
      ${links('')}
      ${otherLang('')}
    </div></details>
  </header>`;
};

const footer = (ctx) => {
  const { t, lang, page, urls, anchors, site } = ctx;
  const home = page === 'home' ? '' : urls.home[lang];
  const column = (title, links) => `<nav aria-label="${esc(title)}"><span class="eyebrow">${esc(title)}</span>
        ${links.map(([href, label, attrs = '']) => `<a class="link" href="${href}"${attrs}>${esc(label)}</a>`).join('\n        ')}
      </nav>`;
  return `<footer class="foot">
    <div class="wrap foot-grid">
      <div><span class="brand">${brandInner}</span><p class="muted">${esc(t.footer.text)}</p></div>
      ${column(t.footer.apps, ['health', 'routine', 'utilities'].map((area) => [`${home}#${anchors[area]}`, t.apps[area]]))}
      ${column(t.footer.help, [[`${home}#${anchors.faq}`, t.footer.faq], [`mailto:${site.email}`, t.footer.contact]])}
      ${column(t.footer.legal, [[urls.privacy[lang], t.footer.privacy], [site.terms, t.footer.terms, ` ${external}`]])}
    </div>
    <div class="wrap small muted"><span>© 2026 Apps Sphere</span><span>${esc(t.footer.marks)}</span></div>
  </footer>`;
};

/** Página inteira: cabeçalho do documento, sprite de ícones, topo, conteúdo e rodapé. Com `app`, usa as cores dele. */
export const layout = (ctx, { title, description, body, jsonLd, app, image, indexed = true }) => {
  const { lang, urls, page, site } = ctx;
  const themeColor = ctx.themeColor(app?.id ?? 'core');
  const cover = image ?? { url: `/assets/og-${lang}.png`, width: 1200, height: 630 };
  const url = (code) => `${site.url}${urls[page][code]}`;
  const content = `<a class="skip" href="#content">${esc(ctx.t.nav.skip)}</a>
  ${header(ctx)}
  <main id="content">
${body}
  </main>
  ${footer(ctx)}`;
  const seo = indexed ? `
  <link rel="canonical" href="${url(lang)}">
  <link rel="alternate" hreflang="en" href="${url('en')}">
  <link rel="alternate" hreflang="pt-BR" href="${url('pt')}">
  <link rel="alternate" hreflang="x-default" href="${url('en')}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Apps Sphere">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url(lang)}">
  <meta property="og:locale" content="${lang === 'pt' ? 'pt_BR' : 'en_US'}">
  <meta property="og:image" content="${site.url}${cover.url}">
  <meta property="og:image:width" content="${cover.width}">
  <meta property="og:image:height" content="${cover.height}">
  <meta name="twitter:card" content="summary_large_image">` : '\n  <meta name="robots" content="noindex">';
  return `<!DOCTYPE html>
<html lang="${htmlLang(lang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">${seo}
  <meta name="theme-color" media="(prefers-color-scheme: light)" content="${themeColor.light}">
  <meta name="theme-color" media="(prefers-color-scheme: dark)" content="${themeColor.dark}">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
  <link rel="preload" href="/assets/fonts/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/site.css">${jsonLd ? `
  <script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body${app ? ` data-app="${app.id}"` : ''}>
  ${sprite(content)}
  ${content}
</body>
</html>
`;
};
