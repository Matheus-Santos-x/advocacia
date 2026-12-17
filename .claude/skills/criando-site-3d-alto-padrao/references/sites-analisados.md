# Dossiê dos sites analisados

Fonte: código baixado de cada site (HTML, CSS e JS publicados) e capturas no PC (1440×900) e no celular (iPhone 13). O site do café foi analisado pelo vídeo. Viaturbo, Podpah e Pinfer usam exatamente o mesmo Lenis (`autoRaf: true, duration: 2`), o que reforça que vêm do mesmo portfólio de onde o usuário tirou os links (o mesmo autor do vídeo do café, @marsdesigner).

## Viaturbo (viaturbo.vercel.app): provedor de internet
- **Base:** B1, HTML/CSS/JS puro. `style.css` (1.409 linhas), `main.js` (555), `macbook-scene.js` (219, Three.js), `strands.bundle.js` (2.988, OGL + shader).
- **Bibliotecas:** GSAP 3.12.5 + ScrollTrigger (cdnjs), Lenis 1.3.1, Three.js 0.160 (importmap unpkg) + GLTFLoader + MeshoptDecoder + RoomEnvironment, OGL.
- **Fontes:** Michroma (títulos, eyebrow, botões) + Poppins (texto; subtítulo 300).
- **Tokens:** azul #1E85AE / #A7E4FB / #114F68, laranja #FB5610, amarelo #FFDC21, bg #060a12, hero #0F172A, texto #f4f7fb, apagado #9aa7bd, vidro rgba(20,30,48,.45), borda rgba(255,255,255,.12), container 1180, raio 18, seção 140px (90 no celular). Eyebrow .8rem +.14em; h2 `clamp(1.8rem, 3.2vw, 2.6rem)`/1.15; hero `clamp(1.7rem, 4.4vw, 3.1rem)` peso 400.
- **Sequência:** hero com linhas de luz OGL (#F97316 #7C3AED #06B6D4) + fotos recortadas sobrepostas com máscara + título linha a linha (yPercent 110, stagger .12) + faixa de pílulas (22s, freia no hover) → o hero fica preso e "Usos" sobe por cima → mosaico P&B (`columns: 4`) com blur → nítido → **MacBook 3D** (pin 3.8 telas: cai, ícones saem, câmera entra, flash branco) → "Sobre" claro com grade de 44px, texto que pinta e cartas em leque → planos (fundo escuro → laranja, abas com indicador) → simulador de velocidade (carrossel + anel com varredura + contador) → WhatsApp com pulso.
- **Efeitos fixos:** blur gradual de 5 camadas no rodapé; menu cápsula com `feDisplacementMap` (só Chrome); botão de vidro líquido.

## Podpah Funkbol (podpahfunkbol.vercel.app): evento de futebol/funk
- **Base:** B2 (React 18.3 + Vite + react-router).
- **Bibliotecas:** GSAP 3.15 (Draggable, Flip, Observer, ScrollTrigger), Lenis, Three.js (troféu + 260 confetes instanciados na página /campeao).
- **Fontes:** Anton, Archivo Black, Archivo SemiExpanded, Tablet Gothic, Pixelify Sans + Poppins.
- **Tokens:** amarelo #f7c600 / #f5ba00, roxo #3c1361 / #23083b / #33176d, rosa #ef1789, magenta #e91176, vinho #ae0044, preto #060606; container 1400/1760; raio 20/12. Título `clamp(3rem, 8.5vw, 6.6rem)`.
- **Destaques:** adesivo descascando (`clip-path` + filtros SVG), brilho holográfico, parede de parceiros em perspectiva com máscara elíptica, raspadinha (canvas `destination-out`), fita de "cuidado" passando, header amarelo com escudo central sobreposto, balão de fala do mascote, mini jogo em pixel art.

## Swaparoo (swaparoo-teal.vercel.app): fintech
- **Base:** B2 (React + Vite). **Bibliotecas:** GSAP 3.11 + ScrollTrigger. **Fonte:** Manrope 200–800.
- **Tokens:** floresta #0b2712, fundo #041208, CTA #356e43, verde #4f9d68 / #5dbc77, papel #f4f5f1, tinta #0e1613; escala .75 → 4.5rem; raio 8/12/16/pílula; ease `cubic-bezier(.22,1,.36,1)`; durações .18/.42/.72. h1 `clamp(2rem, 3.6vw, 3.6rem)`.
- **Destaques:** brilho na borda que segue o mouse (`--mx/--my` via `pointermove` + `closest('.hover-glow')`, anel de 1.5px com máscara); 2 bolhas desfocadas de 90px; **visual do hero em tela cheia que vira card arredondado** (pin, scrub .6, 1.3 telas); passo a passo preso; digitação; globo de pontos; barras comparando taxas; FAQ.

## Alphractal (alphractal-eight.vercel.app): dados/cripto
- **Base:** B2 (React com partes carregadas aos poucos). **Bibliotecas:** sem GSAP e sem Lenis; IntersectionObserver + ~80 keyframes CSS; aurora em WebGL2 puro; Three.js na "placa de vidro" (MeshPhysicalMaterial com clearcoat/sheen e texturas desenhadas em canvas).
- **Fontes:** Albert Sans Variable (display) + Inter Variable (UI); título −0.02em, rótulo +.08em, texto 17px/1.55, `tabular-nums`.
- **Tokens:** tinta #0b0d14, papel #fafaf9, azul #4b6bff / #2228ff / #1749ff, marinho #030033, cinza #5b6270; coluna `min(1304px, 100vw - 48px)`; header 54px. Títulos `clamp(30px, 4.4vw, 68px)`, blog `clamp(44px, 6vw, 88px)`, CTA `clamp(36px, 4.4vw, 56px)`.
- **Destaques:** **card com borda que acende no ângulo do ponteiro** (máscara cônica, sombras internas e externas em camadas, `plus-lighter`, vidro blur 28px saturate 160%, granulado 5%), gráfico que se desenha no hero com alertas de IA, horizonte de aurora azul, bento escuro, logo gigante no rodapé.

## Avocado (avocadotech.com.br): agência
- **Base:** B3 (Next.js + Tailwind v4). **Bibliotecas de animação:** nenhuma, só CSS moderno.
- **Fonte:** Host Grotesk. **Tokens:** creme #f6f0e7, tinta #17130f, cinza #6e665c, laranja #ff5a00. h1 `clamp(4rem, 1rem + 5vw, 5.5rem)`.
- **Destaques:** anel de prints no hero (entrada com stagger `--i * 55ms`; saída com `animation-timeline: scroll(root)` de 0 a 720px); `[data-reveal]` com `view()` (entry 0–32%); cards empilhados com sticky (`top: 104px + i*24px`); raios `repeating-conic-gradient`; faixa de 60s com máscara; easing `cubic-bezier(.2,.8,.2,1)`; bloco de CTA em gradiente laranja.

## Pinfer (pinfer.com.br): metalúrgica
- **Base:** B2 (React 19.2 + Vite). **Bibliotecas:** Lenis. Sem GSAP; o resto é CSS e JS puro.
- **Fontes:** Blinker 300–900 + Barlow 800/900. **Tokens:** amarelo #ffe300, preto #030303, grafite #1f1f1f, fundo #f4f4f2, máx. 1180. Títulos `clamp(2rem, 4.5vw, 3.6rem)`, h1 da landing `clamp(32px, 4.1vw, 52px)` −0.05em, h2 `clamp(38px, 4vw, 58px)`.
- **Destaques:** tela de abertura que sobe (`splashExit`); título com blur 12px + skew −6° (`heroDistortSlideIn`); blur gradual no rodapé; bento com cards flutuando; **bobina andando na esteira** (`--coil-progress` escrito pelo scroll); parallax `scrollY * .3`; números grandes; nome "PINFER" gigante; carrossel de Reels; formulário que manda para o WhatsApp.

## Nature Ambiental (natureambiental.com.br): engenharia ambiental
- **Base:** B4 (WordPress 7 + Elementor 4 Pro, tema Hello Elementor; feito pela agência Bulboo).
- **Bibliotecas:** jQuery (incluindo uma 2ª cópia pelo code.jquery.com), animações do Elementor (fadeInUp, slideInLeft, fadeIn com delay 360/720 ms), Motion Effects (parallax `translateY` velocidade 4 no vídeo de fundo do Vimeo), jQuery Numerator (contador), Joinchat (WhatsApp), SmartMenus.
- **Fontes:** Montserrat 600 MAIÚSCULA −2px (70/48/38px) + Manrope 600 + Heebo 300. **Cores:** verde #4E9C2C, verde escuro #0a311c, grafite #1F1F21.
- **Destaques:** vídeo aéreo de floresta no hero; header clonado que aparece ao subir depois de 180px (jQuery); seta "role" que some no 1º scroll; zoom de 1.2 nas fotos da galeria.
- **Lição:** boa estrutura institucional (Sobre → Segmentos → Diferenciais → Serviços → Contato com mapa), visual comum. Serve de exemplo de conteúdo, não de efeito.

## Offy (offy.com.br): plataforma de leilão de menor lance único
- **Base:** B3 (Next.js pages router + Tailwind + Ant Design + Emotion).
- **Bibliotecas:** Ant Design (modal, formulário, animação rc-motion), keyframes CSS + IntersectionObserver. A seção de campanhas carrega da API própria (não analisada).
- **Fontes:** Montserrat + Poppins. **Cores:** roxo #4B0AA8 / #592AE8 / #5A09CE, noite #13003D / #23025B, lilás #DAD0FF / #F4F1FF, rosa neon #FC39FD / #F42AFD, dourado #F6CF82 / #F7E6BA.
- **Destaques:** faixa promocional no topo; hero com mascote/selo 3D renderizado em imagem; brilho deslizando (`glowSlideRight`); onda no botão (`rippleButton`); pontinhos subindo (`raiseUp`); produtos em faixa horizontal (`scrollProductsHorizontal` 30s); celular flutuando; "OFFY" gigante apagado no rodapé; FAQ em sanfona.

## Site do café (vídeo no Reels do @marsdesigner; não publicado)
Ver `historia-no-scroll.md` §2. Resumo: palco preso com 4 cenas (vermelho → branco → amarelo → marrom), frase gigante condensada em cada cena, objeto recortado que passa de etapa (pacote → coador → cafeteira → xícara), grãos com profundidade, sequência de quadros para cair e encher, faixa de saída, grade de produtos com a cor de cada pacote.
**Atenção:** usa uma marca real como conceito. Para clientes, use a mesma técnica com a marca e os produtos do próprio cliente.

## Sorri Master (projeto próprio): clínica odontológica
- **Base:** B2 (React 19 + Vite 7) + Three.js 0.182 + GSAP ScrollTrigger + Lenis; GLB com Meshopt; canvas fixo persistente; quebra para celular em 960px; hospedagem Cloudflare Workers (assets estáticos).
- **Padrões que viraram regra deste guia:** sincronizar a cena no carregamento, canvas em `lvh`, modelo só aparece quando `ready`, fade medido no DOM, posições próprias no celular com balanço, modo 360° que força o modelo visível, seções sem 3D depois do capítulo 5, prévia em HTML único para não gastar deploy.
