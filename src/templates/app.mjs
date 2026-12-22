/** Página de um app. Um modelo só para todos: os textos vêm de src/apps/<id>.json, e o resto, do catálogo. */
import { appCover, appIcon, appShot, esc, external, fill, icon, layout, shape, storeLinks } from './parts.mjs';

const CATEGORY = { health: 'HealthApplication', routine: 'LifestyleApplication', utilities: 'UtilitiesApplication' };

const checks = (items) => `<ul>${items.map((item) => `<li>${icon('check')}<span>${esc(item)}</span></li>`).join('')}</ul>`;

export const appPage = (ctx, app) => {
  const { t, lang, urls, anchors, catalog, site, page } = ctx;
  const text = app.page[lang];
  const name = app.name[lang];
  const shots = text.shots.map((caption, index) => appShot(app, lang, index + 1, fill(t.app.shot, { name, caption }), index > 0));
  const others = catalog.apps.filter((other) => other.page && other !== app);

  const body = `    <section class="hero app-hero">
      <div class="wrap">
      <div>
        <a class="back link" href="${urls.home[lang]}#${anchors.apps}">${icon('back')}${esc(t.app.all)}</a>
        <div class="app-name">${appIcon(app, 88)}<h1>${esc(name)}</h1></div>
        <p class="tagline">${esc(text.tagline)}</p>
        <p class="lead muted">${esc(text.intro)}</p>
        <div class="actions">${storeLinks(app, ctx)}</div>
        <div class="chips">${text.benefits.map((benefit) => `<span class="sc-chip">${icon('check')}${esc(benefit)}</span>`).join('')}</div>
      </div>
      <div class="app-art">${shape}${shots[0]}</div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <h2 class="h2">${esc(t.app.features)}</h2>
        <div class="cards">
          ${text.sections.map(({ title, items }) => `<article class="card"><h3>${esc(title)}</h3>${checks(items)}</article>`).join('\n          ')}
        </div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <h2 class="h2">${esc(t.app.screens)}</h2>
        <div class="shots strip" tabindex="0" role="group" aria-label="${esc(t.app.screens)}">
          ${shots.slice(1).map((shot) => `<figure>${shot}</figure>`).join('\n          ')}
        </div>
      </div>
    </section>

    <section class="sec">
      <div class="wrap">
        <h2 class="h2">${esc(t.app.plans)}</h2>
        <div class="cards">
          <article class="card"><h3>${esc(t.app.free)}</h3><p>${esc(text.free)}</p></article>
          <article class="card card-premium"><h3>Premium</h3>${checks(text.premium)}<p>${esc(t.app.price)}</p></article>
        </div>
        ${text.note ? `<p class="note muted">${esc(text.note)}</p>` : ''}
        <p class="note muted">${esc(t.app.data)} <a class="mail link" href="${site.policies}${app.policy[lang]}" ${external}>${esc(fill(t.privacy.open, { name }))}</a></p>
      </div>
    </section>

    <section class="sec others">
      <div class="wrap">
        <h2 class="h2">${esc(t.app.others)}</h2>
        <ul class="tiles">
          ${others.map((other) => `<li><a href="${urls[`app-${other.id}`][lang]}" data-app="${other.id}">${appIcon(other, 56)}<span><b>${esc(other.name[lang])}</b>${esc(other.pitch[lang])}</span></a></li>`).join('\n          ')}
        </ul>
      </div>
    </section>`;

  return layout(ctx, {
    title: `${name} · ${text.tagline}`,
    description: text.intro,
    body,
    app,
    image: { url: appCover(app, lang), width: 1024, height: 500 },
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'MobileApplication',
      name,
      description: text.intro,
      url: `${site.url}${urls[page][lang]}`,
      image: `${site.url}/assets/icons/${app.id}.png`,
      applicationCategory: CATEGORY[app.area],
      operatingSystem: app.ios ? 'Android, iOS' : 'Android',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: { '@type': 'Organization', name: 'Apps Sphere', url: `${site.url}/` },
    },
  });
};
