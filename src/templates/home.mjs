import { appIcon, appleUrl, esc, external, fill, htmlLang, icon, layout, playUrl, shape } from './parts.mjs';

const AREAS = ['health', 'routine', 'utilities'];
const QUESTIONS = ['account', 'offline', 'iphone', 'premium', 'backup', 'language'];
const PROMISES = [['person', 'account'], ['offline', 'offline'], ['star', 'free'], ['language', 'language']];
const CLOSING_ICONS = ['weight', 'habitype', 'contagem', 'led', 'sleep'];

const heroArt = (t) => {
  const cookie = (id, style, number, label) =>
    `<span class="sc-cookie" data-app="${id}" style="${style}">${shape}<b>${esc(number)}</b><small>${esc(label)}</small></span>`;
  const dot = (id, style) => `<span class="sc-cookie sc-cookie-soft" data-app="${id}" style="${style}">${shape}</span>`;
  return `<div class="art" role="img" aria-label="${esc(t.hero.art)}">
        ${cookie('bmr', 'left:2%;top:5cqi;--size:46cqi;--num:12cqi;--turn:-10deg', t.hero.kcalNumber, t.hero.kcal)}
        ${cookie('habitype', 'right:0;top:0;--size:38cqi;--num:15cqi;--turn:12deg', '21', t.hero.streak)}
        ${cookie('contagem', 'left:12%;top:54cqi;--size:34cqi;--num:15cqi;--turn:8deg', '5', t.hero.days)}
        ${cookie('sleep', 'right:6%;top:41cqi;--size:40cqi;--num:16cqi;--turn:-6deg', '8', t.hero.sleep)}
        ${dot('led', 'left:50%;top:4cqi;--size:10cqi')}
        ${dot('weight', 'left:0;top:64cqi;--size:10cqi')}
      </div>`;
};

const publishedCard = (app, { t, lang }) => {
  const name = app.name[lang];
  const store = (url, label, title) =>
    `<a class="sc-btn sc-btn-sm sc-btn-tonal" href="${url}" ${external} aria-label="${esc(fill(title, { name }))}">${label}${icon('out')}</a>`;
  return `<article class="card" data-app="${app.id}" data-card="${app.id}">
          <div class="card-head">${appIcon(app)}<div><h4>${esc(name)}</h4><p>${esc(app.pitch[lang])}</p></div></div>
          <ul>${app.benefits[lang].map((benefit) => `<li>${icon('check')}${esc(benefit)}</li>`).join('')}</ul>
          <div class="stores">${store(playUrl(app), 'Google Play', t.apps.onPlay)}${app.ios ? store(appleUrl(app), 'App Store', t.apps.onApple) : ''}</div>
        </article>`;
};

const soonCard = (app, { t, lang }) => `<article class="soon" data-app="${app.id}" data-card="${app.id}">
          <div class="soon-art"><span class="sc-cookie sc-cookie-soft" aria-hidden="true">${shape}<b>${esc(app.number)}</b><small>${esc(app.unit[lang])}</small></span>${appIcon(app)}</div>
          <div class="soon-text"><h3>${esc(app.name[lang])}</h3><p>${esc(app.pitch[lang])}</p><p class="when">${icon('clock')}${esc(t.soon.store)}</p></div>
        </article>`;

export const home = (ctx) => {
  const { t, lang, anchors, catalog, site, urls } = ctx;
  const published = catalog.apps.filter((app) => app.play);
  const ios = published.filter((app) => app.ios);
  const soon = catalog.apps.filter((app) => !app.play && (!app.langs || app.langs.includes(lang)));
  const byId = (id) => catalog.apps.find((app) => app.id === id);
  const list = new Intl.ListFormat(htmlLang(lang), { type: 'conjunction' });
  const names = (apps) => list.format(apps.map((app) => app.name[lang]));
  const values = {
    play: published.length,
    ios: ios.length,
    iosApps: names(ios),
    backupFree: names(published.filter((app) => app.backup === 'free')),
    backupPremium: names(published.filter((app) => app.backup === 'premium')),
  };

  const heading = (key) => `<div class="head"><div><span class="eyebrow">${esc(t[key].eyebrow)}</span><h2 class="h2">${esc(t[key].title)}</h2></div>
        <p class="lead muted">${esc(fill(t[key].text, values))}</p></div>`;
  const chip = (key) => `<span class="sc-chip">${icon('check')}${esc(t.chips[key])}</span>`;
  const area = (key) => `        <h3 class="area" id="${anchors[key]}">${esc(t.apps[key])}</h3>
        <div class="cards">
        ${published.filter((app) => app.area === key).map((app) => publishedCard(app, ctx)).join('\n        ')}
        </div>`;
  const shot = (app) => `<figure><img src="/assets/screens/${lang}/${app.id}.jpg" alt="${esc(fill(t.screens.alt, { name: app.name[lang] }))}" width="640" height="1138" loading="lazy" decoding="async"><figcaption>${esc(app.name[lang])}</figcaption></figure>`;
  const promise = ([name, key]) => `<li><span class="sc-cookie sc-cookie-soft" aria-hidden="true">${shape}${icon(name)}</span><div><h3>${esc(t.how[`${key}Title`])}</h3><p>${esc(t.how[`${key}Text`])}</p></div></li>`;
  const question = (key, index) => `<details${index === 0 ? ' open' : ''}><summary>${esc(t.faq[`${key}Q`])}${icon('plus')}</summary><p>${esc(fill(t.faq[`${key}A`], values))}</p></details>`;

  const body = `    <section class="hero">
      <div class="wrap">
      <div>
        <span class="eyebrow">${esc(t.hero.eyebrow)}</span>
        <h1>${esc(t.hero.title)}</h1>
        <p class="lead muted">${esc(t.hero.text)}</p>
        <div class="actions">
          <a class="sc-btn" href="#${anchors.apps}">${esc(t.nav.cta)}${icon('down')}</a>
          <a class="sc-btn sc-btn-outline" href="${site.playDeveloper}" ${external}>Google Play</a>
          <a class="sc-btn sc-btn-outline" href="${site.appleDeveloper}" ${external}>App Store</a>
        </div>
        <div class="chips">${chip('free')}${chip('account')}${chip('offline')}</div>
      </div>
      ${heroArt(t)}
      </div>
    </section>

    <section class="sec" id="${anchors.apps}">
      <div class="wrap">
        ${heading('apps')}
${AREAS.map(area).join('\n')}
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        ${heading('screens')}
        <div class="shots" tabindex="0" role="group" aria-label="${esc(t.screens.text)}">
          ${catalog.screens.map(byId).map(shot).join('\n          ')}
        </div>
      </div>
    </section>

    <section class="sec" id="${anchors.how}">
      <div class="wrap"><div class="promise">
        <div>
          <span class="eyebrow">${esc(t.how.eyebrow)}</span>
          <h2 class="h2">${esc(t.how.title)}</h2>
          <p class="lead">${esc(t.how.text)}</p>
          <div class="actions"><a class="sc-btn sc-btn-on-hero" href="${urls.privacy[lang]}">${esc(t.how.cta)}</a></div>
        </div>
        <ul>
          ${PROMISES.map(promise).join('\n          ')}
        </ul>
      </div></div>
    </section>

    <section class="sec" id="${anchors.soon}">
      <div class="wrap">
        ${heading('soon')}
        <div class="cards">
        ${soon.map((app) => soonCard(app, ctx)).join('\n        ')}
        </div>
      </div>
    </section>

    <section class="sec faq" id="${anchors.faq}">
      <div class="wrap">
        <div><h2 class="h2">${esc(t.faq.title)}</h2>
        <p class="lead muted">${esc(t.faq.text)} <a class="mail link" href="mailto:${site.email}">${site.email}</a></p></div>
        <div>
          ${QUESTIONS.map(question).join('\n          ')}
        </div>
      </div>
    </section>

    <section class="sec closing">
      <div class="wrap">
        <div class="row">${CLOSING_ICONS.map((id) => appIcon(byId(id), 56)).join('')}</div>
        <h2 class="h2">${esc(t.closing.title)}</h2>
        <p class="lead muted">${esc(t.closing.text)}</p>
        <div class="actions">
          <a class="sc-btn" href="${site.playDeveloper}" ${external}>Google Play</a>
          <a class="sc-btn sc-btn-tonal" href="${site.appleDeveloper}" ${external}>App Store</a>
        </div>
      </div>
    </section>`;

  return layout(ctx, {
    title: t.meta.title,
    description: t.meta.description,
    body,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Apps Sphere',
      url: `${site.url}/`,
      logo: `${site.url}/assets/apple-touch-icon.png`,
      sameAs: [site.playDeveloper, site.appleDeveloper],
    },
  });
};
