# Regra 04: SEO estrutural e site leve (texto no HTML, prévia do WhatsApp, 3D depois do texto)

Vale para TODO site entregue a cliente.
Detalhes: `references/seo-e-leveza.md`.
Código pronto e testado: `templates/seo/`.
**Copie os arquivos, não reescreva.**

## Sempre faça
1. **Dados do cliente num arquivo só:** `src/data/cliente.js` (nome, telefone, WhatsApp, endereço em partes,
   coordenadas, horário, redes, textos de SEO). O resto do site lê de lá. Campo sem dado confirmado fica vazio e some.
2. **`<head>` gerado no build** pelo `scripts/seo/plugin-seo.mjs` (o `index.html` só tem `<!-- SEO -->`): título até
   60 caracteres, descrição até 155, Open Graph e Twitter completos e JSON-LD com o subtipo de LocalBusiness
   (`Dentist`, `LegalService`...) + `WebSite` + `WebPage` + `FAQPage` das perguntas que estão na página.
3. **Imagem de prévia** `public/og-image.jpg` 1200 × 630 JPEG < 300 KB (`npm run imagem-og`), com link completo
   `https://`. Domínio ainda não existe: `seo.siteUrl` vazio e o `worker/index.js` troca `__ORIGEM__` pelo endereço real.
4. **Texto no HTML:** build com pré-renderização (`entry-server.jsx` + `pre-renderizar.mjs`) e `hydrateRoot`.
   Primeiro desenho do React igual ao do servidor: `window`, `location` e `innerWidth` só dentro de `useEffect`.
5. **3D depois do texto:** a cena com `import()` dinâmico; o 1º modelo e o código da cena pedidos no `main.jsx`
   depois do primeiro quadro pintado; os outros modelos só quando o navegador estiver livre.
6. **Fontes no próprio site** (`.woff2` latin em `public/fonts/web/`, `font-display: swap`, preload das duas principais).
7. **`public/_headers`** com cache de 1 ano em `/assets/*` e `/fonts/web/*`; **favicon.svg** e **apple-touch-icon.png**.
8. Imagens com `width`/`height` + `loading="lazy"` + `decoding="async"`; vídeo com `preload="none"`, `poster` e `aspect-ratio`.

## Nunca faça
1. **Esconder o parágrafo ou o sobretítulo da abertura para animar.** Eles são o maior texto da tela (LCP): ficam
   parados desde o primeiro quadro. Anime título, botões e números.
2. **Deixar a classe que esconde o título (`js-anim`) no `<html>` ao criar o `gsap.from()`.** Tire a classe antes:
   o `from()` usa o CSS atual como destino e o título termina escondido.
3. **`<link rel="preload">` de `.glb` no HTML.** Ele disputa a internet com o texto no 4G (LCP de 2,4 s para 5,1 s).
4. **`fetch(url, { method: 'HEAD' })` antes de baixar o modelo.** Baixe direto e, se falhar, tente o próximo arquivo.
5. **Google Fonts por CSS externo.** Bloqueia a primeira pintura em ~800 ms.
6. **`og:image` relativo** ou canonical/sitemap com domínio que ainda não está no ar.
7. **Palavra de outro nicho no título/descrição** (ex.: "arquitetura" em site de dentista) ou promessa de resultado
   (advocacia: Provimento 205/2021; saúde: CFO/CFM).
8. **Texto pequeno em dourado ou cinza claro abaixo de 4,5:1.** Use `--accent-text` mais escuro para texto.

## Conferência
`npm run build` → `npx wrangler@4 dev` → em `http://localhost:8787` o `og:image` tem link completo, `/robots.txt` e
`/sitemap.xml` respondem → Playwright PC e Pixel 7 sem erro de hidratação e CLS 0 → Lighthouse SEO 100.
