# AppsSphere

Site da Apps Sphere em <https://appssphere.com.br>, servido pelo GitHub Pages a partir da raiz da `main`.
Push na `main` publica na hora.

O domínio está nas fichas das lojas e guarda o `app-ads.txt` do AdMob. **Não mova nem edite o `app-ads.txt` e o
`CNAME`** sem necessidade: sem o primeiro, os anúncios perdem receita; sem o segundo, o domínio cai.

## Como funciona

Páginas estáticas, sem JavaScript, sem framework e sem dependências (só Node 18+). O HTML da raiz é gerado: edite
`src/` e rode o build.

| Onde | O quê |
|---|---|
| `src/apps.json` | Catálogo: nome, frase, lojas, política e backup de cada app |
| `src/apps/<id>.json` | Página de cada app publicado, em inglês e português: endereço, textos, benefícios, planos e legendas das telas |
| `src/i18n/en.json`, `src/i18n/pt.json` | Textos do site (inglês em `/`, português em `/pt/`) |
| `src/site.css` | Estilo, com as peças do Sphere Core (`sc-*`) |
| `src/theme/apps.css` | Cores por app, copiadas do design system Sphere Core. Não edite à mão |
| `src/templates/` | Página inicial, página de app (`app.mjs`, um modelo só para todos), privacidade e 404; as peças comuns ficam em `parts.mjs` |
| `assets/` | Fontes, ícones (192 px), telas das lojas (`screens/<idioma>/<id>/`, 540 px) e imagens de compartilhamento |

## Comandos

```bash
SITE_EMAIL=<e-mail de contato> npm run build   # gera as páginas na raiz
npm test                                       # conteúdo, links internos, contraste e layout no Chrome
npm run links                                  # confere lojas, políticas e termos na internet
npm run screens [id ...]                       # copia e reduz as imagens de ../store-assets
npm run images                                 # refaz as imagens de compartilhamento (usa o Chrome)
```

O e-mail de contato vem só da variável `SITE_EMAIL`. Use um que receba mensagens: o domínio não tem MX, então
endereços `@appssphere.com.br` não funcionam.

Para ver antes de publicar, gere numa pasta à parte e abra um servidor nela:

```bash
SITE_EMAIL=<e-mail> node tool/build.mjs --out /tmp/site && python3 -m http.server -d /tmp/site 8000
```

## Mudanças comuns

- **Texto da página de um app:** edite `src/apps/<id>.json`. Os três `benefits` aparecem na página e no cartão do início.
  Escreva só o que a versão publicada faz, conferido no código ou na ficha da loja; o que ela ainda não faz está em
  `test/claims.mjs`, e o teste `SITE-13` recusa.
- **Imagens novas na loja:** `npm run screens <id>`. São uma legenda em `shots` para cada imagem, na mesma ordem.
- **App publicado:** em `src/apps.json`, troque `number` e `unit` por `play` (o applicationId), `ios` (o id da App
  Store, se houver), `backup` (`free`, `premium` ou `none`) e `policy`. Crie `src/apps/<id>.json` copiando o de outro app,
  com `images` igual à pasta dele em `store-assets`, e rode `npm run screens <id>`. A página, o cartão, o sitemap, os links
  entre os apps, as contagens e as perguntas saem sozinhos. Atualize os números do teste `SITE-04` e rode `npm run images`.
- **App novo em breve:** uma entrada sem `play`, com `number` e `unit`, e o ícone em `assets/icons/<id>.png`. O `id` é o
  do design system. `langs` limita o app a um idioma.
- **Política de privacidade de um app:** o texto fica no repositório `imc-privacy-policy`; aqui só o nome do arquivo.
