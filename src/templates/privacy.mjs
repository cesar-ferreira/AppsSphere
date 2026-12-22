import { appIcon, esc, external, fill, icon, layout, shape } from './parts.mjs';

export const privacy = (ctx) => {
  const { t, lang, catalog, site, urls } = ctx;
  const p = t.privacy;
  const block = (key, extra = '') => `      <h2>${esc(p[`${key}Title`])}</h2>
      <p>${esc(p[`${key}Text`])}${extra}</p>`;
  const row = (app) => `<li><a href="${site.policies}${app.policy[lang]}" ${external} aria-label="${esc(fill(p.open, { name: app.name[lang] }))}">${appIcon(app, 48)}<span>${esc(app.name[lang])}</span>${icon('out')}</a></li>`;
  const body = `    <div class="wrap"><article class="doc hero">
      <span class="eyebrow">${esc(p.updated)}</span>
      <h1>${esc(p.title)}</h1>
      <p class="lead muted">${esc(p.text)}</p>
${block('data')}
${block('ads', ` <a class="mail link" href="${site.googleAds}" ${external}>${esc(p.adsLink)}</a>`)}
${block('buy')}
${block('site')}
${block('list')}
      <ul class="rows">
        ${catalog.apps.filter((app) => app.play).map(row).join('\n        ')}
      </ul>
${block('contact', ` <a class="mail link" href="mailto:${site.email}">${site.email}</a>`)}
      <div class="actions"><a class="sc-btn sc-btn-tonal" href="${urls.home[lang]}">${esc(p.back)}</a></div>
    </article></div>`;
  return layout(ctx, { title: p.metaTitle, description: p.metaDescription, body });
};

/** O GitHub Pages mostra esta página em todo endereço que não existe; sem saber o idioma, ela fala os dois. */
export const notFound = (ctx, other) => {
  const block = ({ t, lang, urls }, tag, button) => {
    const attr = lang === ctx.lang ? '' : ' lang="pt-BR"';
    return `<${tag}${attr}>${esc(t.notFound.title)}</${tag}>
      <p class="lead muted"${attr}>${esc(t.notFound.text)}</p>
      <div class="actions"><a class="sc-btn${button}" href="${urls.home[lang]}"${attr}>${esc(t.privacy.back)}</a></div>`;
  };
  return layout(ctx, {
    title: `${ctx.t.notFound.title} · Apps Sphere`,
    description: ctx.t.notFound.text,
    indexed: false,
    body: `    <div class="wrap lost">
      <span class="sc-cookie" aria-hidden="true">${shape}<b>404</b></span>
      ${block(ctx, 'h1', '')}
      ${block(other, 'h2', ' sc-btn-tonal')}
    </div>`,
  });
};
