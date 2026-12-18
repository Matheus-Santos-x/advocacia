---
name: criando-site-3d-alto-padrao
description: Use when building, redesigning or reviewing a premium / high-end website or landing page with 3D models, WebGL, scroll-driven animation, smooth scroll, glassmorphism, cinematic storytelling or interactive effects (pt-BR - site 3D, site de alto padrão, landing page premium, animação no scroll, site com GSAP, Three.js, Lenis, efeito vidro, raspadinha, adesivo descascando, papel rasgado, folheto que dobra, antes e depois, cartão holográfico, confete, site que conta história com o produto, takes de câmera no scroll, close numa parte do modelo 3D, texto que se escreve com blur no scroll, seção presa / pinned section, card que cobre o 3D), or when the user picks options from this guide's menu codes (B1, L1, F3, P2, E1, E24, D1...).
---

# Criando site 3D de alto padrão

## Visão geral

Este guia junta o que foi estudado no código de 8 sites de alto padrão (Viaturbo, Podpah Funkbol, Swaparoo, Alphractal, Avocado, Pinfer, Nature Ambiental, Offy), num conceito de site de café analisado pelo vídeo e no projeto Sorri Master (site 3D de clínica, React + Three.js).

**Princípio central:** um site de alto padrão não é um site cheio de efeito. É **uma ideia narrativa só**, contada pela rolagem, com **tipografia gigante**, **profundidade em camadas** e **movimento amarrado ao scroll**. Tudo isso sai de **poucos tokens** (2 fontes, 3 a 5 cores, 1 curva de easing) e precisa **funcionar primeiro no celular**.

## Quando usar

- Pedido de site/landing page "premium", "alto padrão", "3D", "com animação", "igual ao site X".
- Pedido usando os códigos do cardápio (B2, L1, F4, E1...).
- Revisão de um site que "parece genérico", "trava no celular" ou em que "o 3D pisca / pula".

**Não usar** para painel administrativo, sistema interno, blog simples ou e-commerce com catálogo grande. Nesses casos, legibilidade e velocidade valem mais que espetáculo.

## O padrão comum dos 9 sites (o que faz parecer caro)

| # | Padrão | Como aparece | Onde está o detalhe |
|---|---|---|---|
| 1 | **Uma história, não seções soltas** | O produto atravessa a página (pacote → grão → coador → xícara; MacBook que entra na tela; prótese que passa de um lado para o outro) | `references/historia-no-scroll.md` |
| 2 | **Tipografia gigante + objeto sobreposto** | Título de 8 a 12vw, com o objeto entre as letras (camadas: fundo → texto → objeto → partículas desfocadas) | `references/direcao-de-arte.md` |
| 3 | **Movimento ligado à rolagem** | `scrub` do GSAP ScrollTrigger, seção presa (`pin`) e mudança de cor de fundo por cena | `references/historia-no-scroll.md` |
| 4 | **Rolagem macia** | Lenis `duration` entre 1.2 e 2 | `references/stack-e-ferramentas.md` |
| 5 | **Profundidade** | Blur gradual, vidro (`backdrop-filter`), brilho que segue o dedo, granulado, bolhas de luz desfocadas | `references/efeitos.md` |
| 6 | **Restrição** | 2 fontes, 3 a 5 cores, um único easing `cubic-bezier(.22,1,.36,1)`, raio 12/20/999 | `references/direcao-de-arte.md` |
| 7 | **Entrada caprichada** | Título subindo linha por linha, blur → nítido, tela de abertura | `references/efeitos.md` |
| 8 | **Fechamento forte** | Faixa infinita com os serviços no meio da página e CTA de cor chapada. (O nome gigante no rodapé foi reprovado pelo cliente.) | `references/efeitos.md` |

## Fluxo de trabalho

Siga as fases em ordem. Cada fase termina com uma **entrega** concreta. Não comece a programar sem as entregas 1 e 2.

### Atalho: o laboratório de efeitos

Abra `templates/laboratorio-efeitos.html` no navegador (dois cliques já abre). Ele mostra 21 efeitos funcionando (raspadinha, adesivo que descasca, folheto que desdobra, papel rasgado, texturas de papel, antes e depois, lanterna, cartão holográfico, textos animados, faixa, confete, perguntas, galeria, contagem regressiva...), cada um com botão de copiar o código. O mesmo código está em `references/receitas-interativas.md`. No fim da página, o sorteador combina fontes, paletas e efeitos e gera a ficha pronta.

### Atalho: takes 3D no scroll (close → objeto inteiro → card cobre)

Quando o pedido for "a câmera faz close numa parte do 3D, os textos vão se escrevendo com o scroll, depois abre e mostra o objeto inteiro, e o 3D some atrás do card", siga `references/takes-3d-no-scroll.md`. Ele tem o roteiro, o código da câmera com alvo móvel, a seção presa com palavras saindo do desfoque, o CSS do PC e do celular, as armadilhas que já aconteceram e um pedido pronto. É o efeito E41 do cardápio.

Para escolher o estilo de cada cliente em 6 decisões (clima, fontes, paleta, história, efeitos, 3D), siga `references/como-montar-um-estilo.md`. Ele tem 12 receitas prontas por tipo de negócio.

### Fase 1: Ficha do projeto (entrega obrigatória)

Preencha este bloco e mostre ao usuário **antes** de programar. Se o usuário já deu códigos do cardápio, use esses códigos. Nos campos que faltarem, escolha você e marque `(sugestão)`.

```text
FICHA DO PROJETO
Cliente / nicho:            ...
Objetivo da página:         (ex.: levar ao WhatsApp, vender, agendar)
Público e aparelho:         (ex.: 90% celular, Android médio)
Ideia narrativa (1 frase):  (ex.: "o dente é reconstruído enquanto você rola")
Base (B):        B1 | B2 | B3 | B4
Rolagem (L):     L1 | L2
Animação (A):    A1 | A2 | A3
Fontes (F):      F1..F8 ou par próprio
Paleta (P):      P1..P8 ou cores do cliente (3 a 5 hex)
Respiro (S):     S1 | S2 | S3
Efeitos (E):     no máximo 5, um de cada tipo (entrada, leitura, interação, ritmo, conversão)
3D (D):          D1..D5
Hospedagem:      Cloudflare Workers/Pages | Vercel
Materiais que faltam: (modelos GLB, fotos sem fundo, vídeos, textos, logo)
```

O cardápio completo dos códigos fica em `references/cardapio.md`.

### Fase 2: Roteiro de rolagem (entrega obrigatória)

Uma tabela, uma linha por cena, antes de qualquer código:

```text
| Cena | Altura de rolagem | Fundo | Frase (máx. 6 palavras) | Objeto / 3D | Movimento | Celular |
|------|-------------------|-------|-------------------------|-------------|-----------|---------|
| 0 Abertura | 100vh | #d50f25 | O CAFÉ FORTE DO BRASIL | pacote no centro | grãos em parallax | pacote 60% da largura |
| 1 ...      | +150vh (pin) | ... | ... | ... | ... | ... |
```

Regras do roteiro:
- De 4 a 7 cenas. Cada cena tem **uma** frase e **um** movimento principal.
- As cenas com 3D ou seção presa somam no máximo cerca de 600vh de rolagem. Mais que isso cansa.
- A cena final é sempre uma ação (WhatsApp, compra, agenda).
- Depois da parte presa, o conteúdo vem em seções normais (prova social, FAQ, localização, rodapé), sem 3D. Isso deixa a página leve e legível.

### Fase 3: Materiais (assets)

- **3D:** GLB comprimido com meshopt, malha simplificada e texturas em WebP: até 1,5 MB por modelo no computador (2048 px) e 0,7 MB no celular (1024 px, arquivo `-mobile.glb`). O passo a passo está em `references/licoes-site-clinica.md`.
- **Objetos 2D** (pacote, produto): PNG/WebP sem fundo, com 2x o tamanho em que aparecem.
- **Ações físicas** (cair, encher, servir): sequência de 60 a 120 quadros WebP tirados de um vídeo com `ffmpeg`. Detalhes em `references/historia-no-scroll.md`.
- **Fontes:** Google Fonts com `display=swap`, no máximo 2 famílias e só os pesos usados.

### Fase 4: Construção

Comece pelo modelo em `templates/starter/`. É um site HTML/CSS/JS testado, com Lenis + GSAP + Three.js já ligados: palco 3D fixo, cenas presas, cards com brilho, blur gradual e faixa infinita. Para React + Vite, siga a estrutura em `references/stack-e-ferramentas.md`.

Para tudo que se mexe, use os módulos de `templates/modulos/` (copie, não reescreva). Cada um resolve uma diferença entre PC e celular: scroll com inércia no celular, mola na câmera, seguidor com teto de velocidade na seção presa, texto que se escreve (blur só no PC), níveis de qualidade do 3D, faixa que roda sempre e seletor próprio no lugar do `<select>`. As regras estão em `references/regras-pc-e-celular.md`.

- Copie a pasta inteira e rode com um servidor local (`npx serve .` ou `python3 -m http.server`). Módulos ES não funcionam abrindo o arquivo direto (`file://`).
- Onde mexer: cores e fontes em `css/style.css` (`:root`); caminho do 3D em `js/stage.js` (`CHAPTERS`); cenas da história em `js/main.js` (`SCENES`).
- Para testar um GLB sem editar o código, abra `index.html?model=models/produto.glb`.

Ordem de construção:
1. Tokens no `:root`: cores, fontes, espaçamentos, raio, easing.
2. HTML de todas as seções com o texto real, sem animação.
3. Layout no celular (360 a 430 px) e depois no PC.
4. Rolagem (Lenis) + revelações simples.
5. Cena(s) presa(s) e 3D.
6. Efeitos de acabamento, no máximo 5.
7. Ajustes no celular, desempenho e acessibilidade (`references/mobile-desempenho-qa.md`).
8. SEO estrutural e leveza com `templates/seo/` (`references/seo-e-leveza.md`): `src/data/cliente.js`, `<head>` gerado, JSON-LD, texto pré-renderizado no HTML, imagem de prévia do WhatsApp, 3D pedido depois do primeiro quadro, fontes no próprio site.

### Fase 5: Verificação (entrega obrigatória)

Não diga que está pronto sem:
- Capturas reais com Playwright em **iPhone 13** e **1440×900**, rolando a página inteira de 0.9 em 0.9 tela. O script está em `references/mobile-desempenho-qa.md`.
- Nenhum erro no console (`pageerror`).
- O primeiro movimento da rolagem não dá pulo.
- O modelo 3D certo aparece direto, sem modelo provisório piscando antes.
- `npm run build` com pré-renderização e `npx wrangler@4 dev`: `og:image` com link completo, `robots.txt`/`sitemap.xml` respondendo, sem erro de hidratação, CLS 0 e Lighthouse SEO 100 (seção 10 de `references/seo-e-leveza.md`).
- Celular com `reducedMotion: 'reduce'` (Pixel 7): os efeitos de scroll continuam, a faixa anda, nada vaza para o lado (nem com a lista do formulário aberta) e há ≥ 40px antes de cada botão de card. Roteiro completo na seção 14 de `references/regras-pc-e-celular.md`.

## Regras que não se negociam

| Regra | Por quê |
|---|---|
| Celular primeiro: testar em 390×844 antes do PC | Quase todo o público entra pelo celular |
| O conteúdo existe sem JavaScript de animação: título, texto e CTA ficam visíveis se o script falhar | CDN bloqueado ou celular lento não pode deixar a página em branco |
| Um `<canvas>` fixo e persistente para o 3D, nunca um canvas por seção | Evita perda de contexto WebGL e travamento |
| `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))` (1.5 no celular) | Celular com DPR 3 derrete a GPU |
| Altura da tela em `lvh/svh`, não `window.innerHeight` | A barra do navegador do celular faz a cena pular |
| Sincronizar a cena com a rolagem já no carregamento (`immediate`) | Sem isso, o primeiro scroll dá um "pulo" |
| Mostrar o modelo só quando ele estiver carregado (estado `ready` + fade de 0.6 s) | Sem isso, o modelo provisório pisca antes do certo |
| `ScrollTrigger.refresh()` depois que as fontes e imagens carregarem | Os pontos de início e fim do pin ficam errados |
| Em React: `gsap.context()` e `ctx.revert()` no cleanup do `useEffect` | O StrictMode monta duas vezes e duplica os pins |
| No máximo 3 elementos com `backdrop-filter` visíveis ao mesmo tempo | O blur é caro na GPU do celular |
| Com `prefers-reduced-motion`: corte só o que anda sozinho (entrada automática, partículas); scrub, pin, 3D, faixa e textos de scroll continuam | Muitos Android ligam isso na economia de bateria; cortar tudo faz o site parecer quebrado |
| Seguir `references/regras-pc-e-celular.md` e usar os módulos de `templates/modulos/` em todo movimento, 3D, faixa, formulário e botão | É o que faz o site sair certo no PC **e** no Android de verdade, sem rodadas de correção |
| Botão a ≥ 40px da informação que decide o clique | Botão colado na lista parece apertado e barato |
| Texto do site no HTML (pré-renderizado) e `<head>` gerado de `src/data/cliente.js` | O Google lê tudo sem rodar JS; trocar de cliente é editar um arquivo |
| Parágrafo e sobretítulo da abertura parados desde o 1º quadro; 3D (`import()`) pedido só depois dele | São o LCP: escondê-los ou fazer o `.glb` disputar a internet com eles derruba a nota no celular |

## Erros comuns

| Sintoma | Causa | Correção |
|---|---|---|
| A página "pula" no primeiro scroll | Cena só sincroniza no primeiro evento de scroll; canvas medido com `innerHeight` | Sincronizar no carregamento; canvas com `height: 100lvh`; ler `clientWidth/clientHeight` |
| Modelo cortado na lateral do celular | Mesma posição X do PC | Posições próprias para celular (X entre −0.6 e 0.6, modelo menor) |
| O 3D some antes do fim da seção | Fade calculado por progresso global | Medir o topo da próxima seção no DOM e fazer o fade de 80% a 35% da tela |
| Pin "engole" a seção seguinte | `pinSpacing` errado ou refresh antes das imagens | `pinSpacing: true` (padrão) e `ScrollTrigger.refresh()` no `load` |
| Efeito de vidro com distorção não aparece | Filtro SVG `feDisplacementMap` em `backdrop-filter` só funciona no Chrome | Testar suporte e cair para vidro comum |
| Animação CSS de scroll não roda no iPhone antigo | `animation-timeline` não suportado | Elemento visível por padrão; usar `@supports (animation-timeline: view())` |
| Rolagem "de sabão" ou travando no celular | Lenis com `syncTouch: true` | Deixar `syncTouch: false` (padrão): no toque, o celular usa a rolagem nativa e o Lenis só suaviza mouse e trackpad |
| GLB de 30 MB e carregamento lento | Sem compressão | `gltf-transform optimize --compress meshopt --texture-compress webp` |
| Título da abertura some de vez depois da pré-renderização | `gsap.from()` criado com a classe `js-anim` ainda no `<html>` (o destino vira o estado escondido) | Tirar a classe antes de criar o `from()` |
| Prévia do WhatsApp sem imagem | `og:image` relativo ou JPEG grande | Link completo (`__ORIGEM__` + worker) e JPEG 1200 × 630 abaixo de 300 KB |
| Deploy falha ou passa do limite | Arquivos grandes, muitos builds | Cloudflare: arquivo de até 25 MB, até 20 mil arquivos; juntar commits antes de subir |

## Antes de começar qualquer site

Leia `references/regras-pc-e-celular.md` (o que fazer no PC e no celular em movimento, 3D, faixa, hero, formulário e respiro de botões, com os módulos prontos de `templates/modulos/`). Depois leia `references/licoes-site-clinica.md`: são os erros reais do primeiro site (estrutura do repositório, lockfile, Cloudflare, celular, peso dos modelos) e o gosto do cliente. Antes de entregar, rode `node scripts/checar-entrega.mjs` na raiz do projeto.

## Referências (leia só a que a fase pedir)

| Arquivo | Leia quando |
|---|---|
| `references/cardapio.md` | Fase 1: montar a ficha com códigos |
| `references/stack-e-ferramentas.md` | Escolher base/bibliotecas, ou explicar ao usuário o que é React, Vite, Next, GSAP, Lenis, Three.js, Figma, Blender, Vercel, Cloudflare |
| `references/direcao-de-arte.md` | Definir tipografia, cores, espaço, escala, easing e camadas |
| `references/como-montar-um-estilo.md` | Fase 1: escolher clima, fontes, paleta, efeitos e 3D para cada cliente; 12 receitas por negócio |
| `references/receitas-interativas.md` | Implementar E14 e E24 a E40 (raspadinha, papel, antes e depois, holográfico, confete, FAQ, galeria, contagem) com código pronto sem biblioteca |
| `references/efeitos.md` | Implementar os efeitos E1 a E23 (com código e biblioteca) |
| `references/historia-no-scroll.md` | Fase 2 e cenas presas: scrollytelling, sequência de quadros, o site do café |
| `references/takes-3d-no-scroll.md` | E41: close numa parte do 3D, textos que se escrevem no scroll, objeto inteiro, folha de cards que cobre o 3D |
| `references/3d-e-webgl.md` | Qualquer coisa com Three.js, GLB, câmera, luz, shaders, OGL |
| `references/mobile-desempenho-qa.md` | Fase 5, celular, desempenho, acessibilidade, script de capturas |
| `references/sites-analisados.md` | Quando o usuário citar um dos sites ("igual ao Viaturbo") |
| `references/regras-pc-e-celular.md` | SEMPRE, antes de escrever animação, 3D, faixa, formulário ou card com botão |
| `references/licoes-site-clinica.md` | SEMPRE, antes de começar e antes de entregar |
| `references/regras/01-estrutura-e-deploy.md` | Montar o repositório, dependências, Cloudflare (limite de 25 MB) e Git |
| `references/regras/02-celular-3d-e-qualidade.md` | Celular primeiro, peso dos modelos 3D, gosto aprovado/reprovado pelo cliente, tamanhos de teste |
| `references/seo-e-leveza.md` | SEMPRE antes de entregar a cliente: meta tags, JSON-LD, pré-renderização, prévia do WhatsApp, 3D leve, fontes e cache |
| `references/regras/04-seo-e-leveza.md` | Resumo de uma página de `seo-e-leveza.md` |
| `references/regras/03-movimento-pc-e-celular.md` | Resumo de uma página de `regras-pc-e-celular.md` (os "nunca faça") |
| `references/fluxos/novo-site-3d.md` | Pedido de site novo do zero: ficha, esqueleto, roteiro, construção e entrega |
| `references/fluxos/takes-3d-no-scroll.md` | Pedido da seção presa com close no 3D e textos que se escrevem |
| `references/fluxos/comprimir-modelo-3d.md` | Modelo .glb pesado (de 70 MB para cerca de 1 MB) |
| `scripts/checar-entrega.mjs` | Fase 5: confere estrutura, lockfile, imports, tamanhos e celular |
| `templates/starter/` | Fase 4: ponto de partida testado (já segue as regras PC × celular) |
| `templates/seo/` | Fase 4: `cliente.js`, plugin do `<head>`, pré-renderização, worker, `_headers`, gerador da imagem de prévia |
| `templates/modulos/` | Fase 4: scroll suave do celular, mola, seguidor com teto, textos que se escrevem, qualidade 3D, faixa viva, seletor próprio |
| `templates/laboratorio-efeitos.html` | Ver e copiar os efeitos interativos; sorteador de estilo |
