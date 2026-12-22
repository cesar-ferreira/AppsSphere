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
| `src/apps.json` | Catálogo: nome, frase, benefícios, lojas, política e backup de cada app |
| `src/i18n/en.json`, `src/i18n/pt.json` | Textos do site (inglês em `/`, português em `/pt/`) |
| `src/site.css` | Estilo, com as peças do Sphere Core (`sc-*`) |
| `src/theme/apps.css` | Cores por app, copiadas do design system Sphere Core. Não edite à mão |
| `src/templates/` | Página inicial, privacidade e 404 |
| `assets/` | Fontes, ícones (192 px), telas das lojas (640 px) e imagens de compartilhamento |

## Comandos

```bash
SITE_EMAIL=<e-mail de contato> npm run build   # gera as páginas na raiz
npm test                                       # conteúdo, links internos, contraste e layout no Chrome
npm run links                                  # confere lojas, políticas e termos na internet
npm run images                                 # refaz as imagens de compartilhamento (usa o Chrome)
```

O e-mail de contato vem só da variável `SITE_EMAIL`. Use um que receba mensagens: o domínio não tem MX, então
endereços `@appssphere.com.br` não funcionam.

Para ver antes de publicar, gere numa pasta à parte e abra um servidor nela:

```bash
SITE_EMAIL=<e-mail> node tool/build.mjs --out /tmp/site && python3 -m http.server -d /tmp/site 8000
```

## Mudanças comuns

- **App publicado:** em `src/apps.json`, troque `number` e `unit` por `play` (o applicationId), `ios` (o id da App
  Store, se houver), `backup` (`free`, `premium` ou `none`), `policy` e três `benefits` por idioma. Ele sai de "Em
  breve", e as contagens e as perguntas se ajustam sozinhas. Atualize os números do teste `SITE-04` e rode
  `npm run images`.
- **App novo em breve:** uma entrada sem `play`, com `number` e `unit`, e o ícone em `assets/icons/<id>.png`. O `id` é o
  do design system. `langs` limita o app a um idioma.
- **Política de privacidade de um app:** o texto fica no repositório `imc-privacy-policy`; aqui só o nome do arquivo.
