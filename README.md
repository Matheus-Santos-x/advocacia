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

Todo o conteúdo editável está centralizado em um único arquivo:

- [`src/data/site.js`](src/data/site.js) — textos (desktop e `bodyMobile`), dados do escritório, WhatsApp com DDD, Instagram, Google Maps, perguntas do FAQ, serviços da faixa e poses da câmera/objeto 3D por capítulo (`MOBILE_BREAKPOINT = 960`).

> Campos pendentes do cliente (WhatsApp comercial com DDD, Instagram oficial e números de OAB dos demais integrantes da fachada) estão comentados dentro de `src/data/site.js`. A foto da fachada já está otimizada em `public/images/fachada.webp`.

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
- **Pasta publicada:** `./dist` (definida em `wrangler.json`)

Antes de subir para o GitHub, confira sempre:

```bash
npm ci && npm run build && node scripts/checar-entrega.mjs
```
