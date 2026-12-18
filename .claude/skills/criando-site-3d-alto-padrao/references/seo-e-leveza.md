# SEO estrutural e leveza (site 3D em React + Vite + Cloudflare Workers)

Testado nos sites da clínica odontológica e do escritório de advocacia. Siga na ordem. O código pronto está em `templates/seo/`: copie, não reescreva.

Resultado nos dois sites: SEO 100, boas práticas 100, CLS 0, texto principal na tela em ~150 ms (antes ~390 ms) e JS inicial da clínica de 305 KB para 133 KB (gzip).

## 1. Dados do cliente num arquivo só

- Crie `src/data/cliente.js` (modelo em `templates/seo/src/data/cliente.js`) com nome, telefone, WhatsApp, e-mail, endereço em partes (rua, bairro, cidade, UF, CEP), coordenadas, cidades atendidas, horário (texto e formato do Google), redes e o bloco `seo`.
- O resto do site **lê** daqui (`SITE.phoneDisplay = CLIENTE.telefone.exibir` etc.). Nunca repita telefone ou endereço digitado em outro arquivo.
- Campo sem dado confirmado fica `''`, `null` ou `[]`: some do site e do JSON-LD. Nunca invente coordenada, horário, CRO/OAB, faixa de preço ou nota de avaliação.
- Link opcional (Instagram, e-mail) só aparece se estiver preenchido: `{CLIENTE.instagram.url ? <a ...> : null}`.

## 2. `<head>` gerado no build

- `index.html` tem só `<!-- SEO -->` no `<head>`. O plugin `scripts/seo/plugin-seo.mjs` troca pelo título, descrição, keywords, robots, canonical, theme-color, ícones, Open Graph completo (com `og:image:width/height/alt`), Twitter `summary_large_image`, geo e JSON-LD.
- JSON-LD num `@graph`: o negócio com o subtipo certo de LocalBusiness (`Dentist`, `LegalService`, `Restaurant`, `HairSalon`, `RealEstateAgent`...), `WebSite`, `WebPage` e `FAQPage` montado das perguntas que **aparecem na página**.
- Título até ~60 caracteres: "Serviço principal em Cidade | Nome". Descrição até ~155 com serviços, cidade e endereço.
- Termos do nicho e da cidade. Não use palavras de outro nicho (ex.: "arquitetura" num site de dentista): o Google entende o site como de outro assunto e ele perde posição.
- Advocacia (Provimento 205/2021 da OAB) e saúde (CFO/CFM): sem promessa de resultado e sem superlativo ("o melhor", "garantido").

## 3. Imagem de prévia (WhatsApp, Facebook, X)

- `public/og-image.jpg`, **1200 × 630, JPEG, abaixo de 300 KB** (o WhatsApp ignora imagem grande). Gere com `npm run build && npm run imagem-og` (`scripts/seo/gerar-imagem-og.mjs`): screenshot da própria abertura, mais o `apple-touch-icon.png` 180 × 180 a partir do `favicon.svg`.
- `og:image` **sempre com link completo** (`https://...`). Link relativo não aparece no WhatsApp.
- Domínio ainda não existe: deixe `seo.siteUrl` vazio. O build escreve `__ORIGEM__` e o worker (`worker/index.js`) troca pelo endereço em que o site foi aberto. Domínio no ar: preencha `siteUrl` e o canonical passa a apontar para ele.
- Nunca ponha no canonical ou no sitemap um domínio que ainda não está no ar: o Google ignora as páginas do endereço real.

## 4. Worker do Cloudflare (só onde precisa)

`wrangler.json`:

```json
{
  "main": "worker/index.js",
  "assets": {
    "directory": "./dist",
    "binding": "ASSETS",
    "run_worker_first": ["/", "/index.html", "/robots.txt", "/sitemap.xml"]
  }
}
```

- O worker roda só nessas 4 rotas. Imagens, JS e modelos saem direto do estático (sem custo de worker).
- `robots.txt` e `sitemap.xml` são gerados no build pelo plugin. Não deixe cópia fixa em `public/`.
- Teste local igual à Cloudflare: `npm run build && npx wrangler@4 dev` e abra `http://localhost:8787`.

## 5. Texto no HTML (pré-renderização)

- Build: `vite build && vite build --ssr src/entry-server.jsx --outDir dist-ssr && node scripts/seo/pre-renderizar.mjs`. O script põe o HTML pronto dentro de `<div id="root"><!--app--></div>` e apaga `dist-ssr`. Adicione `dist-ssr` e `.wrangler` ao `.gitignore`.
- `vite.config.js` vira função: `defineConfig(({ isSsrBuild }) => ({ build: { copyPublicDir: !isSsrBuild }, ssr: { noExternal: true } }))`. Sem `noExternal`, o gsap quebra no Node.
- `main.jsx`: `hydrateRoot` quando o `#root` já tem conteúdo, `createRoot` no `npm run dev`.
- O primeiro desenho do React tem que ser **igual** ao HTML do servidor:
  - nada de `window`, `location`, `matchMedia` ou `innerWidth` dentro de `useState(() => ...)` ou no corpo do componente;
  - leia no `useEffect` e mude o estado depois (ex.: painel `?modelos`);
  - texto de PC e de celular: os dois no HTML, um escondido por CSS (`.text-desktop` / `.text-mobile`).
- Espaço real entre linhas que o CSS quebra: título em duas linhas com `<span style="display:block">` precisa de `' '` entre os spans, senão o Google lê "INSS,explicado".
- Texto que vira letra 3D ou canvas também vai em HTML (`<ul className="sr-only">`), para o Google e o leitor de tela.
- Confira: `curl -s URL | sed 's/<[^>]*>/ /g'` mostra o texto do site sem rodar JavaScript.

## 6. Abertura sem piscar (com HTML pronto)

- No `<head>`, antes de tudo:
  ```html
  <script>
    document.documentElement.classList.add('js-anim');
    setTimeout(function () { if (!window.__appReady) document.documentElement.classList.remove('js-anim'); }, 3500);
  </script>
  ```
- No CSS, esconda **só o que tem entrada animada**, e só com movimento liberado:
  ```css
  @media (prefers-reduced-motion: no-preference) {
    html.js-anim .hero-title .word > span { transform: translateY(110%); }
  }
  ```
- No efeito da entrada: `document.documentElement.classList.remove('js-anim'); window.__appReady = true;` **antes** de criar o `gsap.from()`. O `from()` usa o estado atual do CSS como destino: com a classe ainda no `<html>`, o título termina escondido.
- O **parágrafo e o sobretítulo da abertura ficam parados** desde o primeiro quadro. São o maior texto da tela (o LCP do Google). Escondê-los para animar joga o LCP para depois do JavaScript (2,4 s → 8 s no teste). Anime título, botões e números.

## 7. 3D leve: primeiro quadro cedo, o resto depois

- A cena (three.js, ~170 KB gzip) **nunca** no pacote inicial: `import('./scene/Cena.js').then(...)` dentro do efeito, guardando progresso do scroll e fades num objeto `pending` até a cena chegar (`stage?.setProgress(...)`).
- Modelo da abertura e código da cena pedidos no `main.jsx`, **depois do primeiro quadro pintado** (`requestAnimationFrame` + `setTimeout 0`), com `<link rel="preload" as="fetch" crossorigin="anonymous">` criado pelo JS. O GLTFLoader reaproveita o mesmo download (confira na aba Rede: 1 pedido por arquivo).
- **Nunca** `<link rel="preload">` do `.glb` no HTML. Ele disputa a internet com o texto e as fontes no 4G: o LCP simulado foi de 2,4 s para 5,1 s, e com `fetchpriority="low"` continuou ruim.
- Sem `fetch(url, { method: 'HEAD' })` antes do modelo: tente baixar direto e, se falhar, use o próximo arquivo da lista (versão de celular → versão de PC).
- Os outros modelos só depois que o primeiro apareceu, um por vez, quando o navegador estiver livre (`requestIdleCallback` com `timeout: 2000`).

## 8. Fontes, cache, ícones, imagens e vídeo

- Fontes no próprio site: baixe o `.woff2` do subconjunto latin (cobre português) em `public/fonts/web/`, `@font-face` com `font-display: swap` e faixa de peso (`font-weight: 300 700`) num `<style>` no `<head>`, mais `<link rel="preload" as="font" type="font/woff2" crossorigin>` das duas fontes principais. Nunca o CSS do Google Fonts: ele bloqueia a primeira pintura (~800 ms).
- `public/_headers`: `/assets/*` e `/fonts/web/*` com `max-age=31536000, immutable`; `/models/*` e `/images/*` com uma semana; `nosniff` e `Referrer-Policy` em tudo.
- `favicon.svg` + `apple-touch-icon.png` (sem eles o console mostra 404 do `favicon.ico`).
- Imagem: `width` e `height` no HTML, `loading="lazy"` e `decoding="async"` fora da primeira tela.
- Vídeo: `preload="none"`, `poster` (o primeiro quadro em imagem leve) e `aspect-ratio` reservando o espaço. CLS fica 0.

## 9. Contraste do texto pequeno

- Dourado/bege e cinza claros quase sempre ficam abaixo de 4,5:1 em texto de 10 a 13 px. Crie `--accent-text` (mesmo tom, mais escuro, ex.: `#a67c46` → `#86622f`) para sobretítulo, etiqueta e número. Deixe `--accent` para linhas e ícones.
- Rótulo do link igual ao texto visível: não ponha `aria-label` diferente no logo. Use `title` se quiser a dica "voltar ao topo".

## 10. Conferência antes de entregar

1. `npm run build` mostra "Pré-renderização: XX KB de HTML".
2. `npx wrangler@4 dev`. Em `/`, `og:image` e canonical têm `http://localhost:8787/...`; `/robots.txt` e `/sitemap.xml` também.
3. Playwright PC e Pixel 7 (com e sem `reducedMotion: 'reduce'`): sem erro de hidratação no console, CLS 0, nada vazando para o lado, `h1` com espaços certos e o JSON-LD válido (`JSON.parse`).
4. Lighthouse celular: SEO 100 e boas práticas 100. TBT alto dentro de container sem GPU é do WebGL por software; compare o `observedLargestContentfulPaint`.
5. `node scripts/checar-entrega.mjs`.
