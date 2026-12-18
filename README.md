# André Takashi Ono Advocacia — Site 3D de Alto Padrão

*(Razão Social: Ono e Bianchi Sociedade de Advogados · CNPJ 26.176.986/0001-49)*

Site institucional e de conversão em **React 19 + Vite 7 + Three.js + GSAP + Lenis**, desenvolvido com foco **celular primeiro (`390×844`)**, paleta claro editorial e palco 3D fixo otimizado para **Cloudflare Workers**.

---

## Como rodar localmente

```bash
npm ci
npm run dev
```

Para validar o build de produção (exatamente como a Cloudflare executa):

```bash
npm ci
npm run build
node scripts/checar-entrega.mjs
```

---

## Onde editar textos, contatos e poses 3D

- [`src/data/cliente.js`](src/data/cliente.js) — **dados do cliente**: nome, telefone, WhatsApp, e-mail, endereço, coordenadas do mapa, cidades atendidas, horário, redes sociais e os textos de SEO (título e descrição do Google, prévia do WhatsApp/Facebook/X, domínio oficial). Para adaptar o site a outro cliente, comece por aqui.
- [`src/data/site.js`](src/data/site.js) — textos das seções (desktop e `bodyMobile`), perguntas do FAQ, serviços da faixa e poses da câmera/objeto 3D (`MOBILE_BREAKPOINT = 960`).

- [`src/components/LiveBackground.jsx`](src/components/LiveBackground.jsx) — **fundo vivo**: as duas cordas desfocadas com brilho, a textura de linho e a grade com cruzes. As cores ficam no objeto `COR` no topo do arquivo.
- Letras 3D dos pratos (prata clara com sombra prata escura): objeto `silver` em [`src/scene/LegalStageScene.js`](src/scene/LegalStageScene.js).
- Botões que seguem o cursor no PC: [`src/lib/magnetico.js`](src/lib/magnetico.js). Fio de leitura no pé do cabeçalho: [`src/components/Header.jsx`](src/components/Header.jsx).

> Campos pendentes do cliente (WhatsApp comercial, Instagram oficial, coordenadas do mapa, domínio oficial e números de OAB dos demais integrantes) estão vazios em `src/data/cliente.js` / `src/data/site.js`. Campo vazio simplesmente não aparece.

---

## SEO estrutural (como funciona)

- **`<head>` gerado no build** por [`scripts/seo/plugin-seo.mjs`](scripts/seo/plugin-seo.mjs) a partir de `cliente.js`: título, descrição, canonical, Open Graph (WhatsApp/Facebook), Twitter/X, geo e **JSON-LD** (`LegalService` — tipo de LocalBusiness — + `WebSite` + `WebPage` + `FAQPage` montado das perguntas do FAQ).
- **HTML pré-renderizado**: o build gera o texto completo da página dentro do `index.html` ([`scripts/seo/pre-renderizar.mjs`](scripts/seo/pre-renderizar.mjs)). O Google lê tudo sem rodar JavaScript e o visitante vê o texto antes do 3D carregar; o React só "acorda" a página (`hydrateRoot`).
- **`robots.txt` e `sitemap.xml`** são gerados no build.
- **Domínio**: enquanto `seo.siteUrl` estiver vazio, o worker ([`worker/index.js`](worker/index.js)) troca `__ORIGEM__` pelo endereço em que o site foi aberto — a imagem da prévia do WhatsApp sempre tem link completo. Quando o domínio oficial estiver no ar, preencha `seo.siteUrl`.
- **Imagem da prévia** (`public/og-image.jpg`, 1200×630) e ícone (`public/apple-touch-icon.png`): `npm run build && npm run imagem-og` gera os dois a partir do próprio site.
- **Leveza**: fontes no próprio site (sem Google Fonts), modelo 3D da abertura pré-carregado com prioridade baixa, cache longo em `public/_headers`.

---

## Como trocar e comprimir modelos 3D (`.glb`)

1. Guarde o arquivo original pesado **fora** deste repositório (ex.: `../modelos-originais/`).
2. Comprima em duas versões com `gltf-transform` (meshopt + WebP):
   - **Computador** (`public/models/balanca.glb`, até `1,5 MB`, textura `2048px`):
     ```bash
     npx @gltf-transform/cli optimize ../modelos-originais/balanca.glb public/models/balanca.glb --compress meshopt --texture-compress webp --texture-size 2048 --simplify-ratio 0.08 --simplify-error 0.0004 --join false --instance false --flatten false
     ```
   - **Celular** (`public/models/balanca-mobile.glb`, até `0,7 MB`, textura `1024px`):
     ```bash
     npx @gltf-transform/cli optimize ../modelos-originais/balanca.glb public/models/balanca-mobile.glb --compress meshopt --texture-compress webp --texture-size 1024 --simplify-ratio 0.04 --simplify-error 0.0006 --join false --instance false --flatten false
     ```
3. Para testar um `.glb` ao vivo e inspecionar em 360°, abra o site com **`?modelos`** na URL (ex.: `http://localhost:5173/?modelos`). O painel de testes nunca aparece para visitantes comuns.

---

## Como publicar na Cloudflare Workers

Este projeto está configurado para **Cloudflare Workers (Workers Builds)** via `wrangler.json` na raiz:

- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy`
- **Pasta publicada:** `./dist` (definida em `wrangler.json`), com o worker `worker/index.js` na frente só de `/`, `/robots.txt` e `/sitemap.xml`

Para testar localmente exatamente como na Cloudflare (com o worker): `npm run build && npm run preview:worker` e abra `http://localhost:8787`.

Antes de subir para o GitHub, confira sempre:

```bash
npm ci && npm run build && node scripts/checar-entrega.mjs
```
