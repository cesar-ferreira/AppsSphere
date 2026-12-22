/** Confere, em paralelo, se os links externos do site respondem. Uso: npm run links. */
import { buildAll } from './build.mjs';

const pages = [...buildAll({ email: 'pessoa@dominio.test' })].filter(([path]) => path.endsWith('.html'));
const links = new Set(pages.flatMap(([, html]) => [...html.matchAll(/<a [^>]*href="(https:[^"]+)"/g)].map((match) => match[1].replaceAll('&amp;', '&'))));

const check = async (url) => {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
    await response.body?.cancel();
    return [response.status, url];
  } catch (error) {
    return [error.name, url];
  }
};

const results = await Promise.all([...links].map(check));
for (const [status, url] of results) console.log(status, url);
const broken = results.filter(([status]) => status !== 200);
console.log(`${results.length - broken.length} de ${results.length} links respondem`);
process.exitCode = broken.length ? 1 : 0;
