# Cardápio de escolhas (códigos)

O usuário pode pedir assim: "B2, L1, A1, F3, P3, S1, E1+E4+E7, D1". Cada código abaixo diz o que é, quando usar e em que site foi visto. Os detalhes de cada site ficam em `sites-analisados.md`.

## B: Base (framework)

| Código | Opção | Quando usar | Visto em |
|---|---|---|---|
| B1 | HTML + CSS + JS puro (bibliotecas por CDN) | Landing de 1 página; o cliente não edita; máxima velocidade | Viaturbo |
| B2 | React + Vite | Várias seções/componentes, dados em arquivo (`chapters.js`), 3D controlado por estado. **Padrão recomendado.** | Podpah, Swaparoo, Alphractal, Pinfer, Sorri Master |
| B3 | Next.js + Tailwind | SEO forte, blog, muitas páginas, rotas | Avocado, Offy |
| B4 | WordPress + Elementor | O cliente edita sozinho; animação limitada às do painel | Nature |

## L: Rolagem

| Código | Opção |
|---|---|
| L1 | Lenis `{ autoRaf: true, duration: 2 }` (Viaturbo, Podpah, Pinfer) ou `duration: 1.2` (mais firme). No celular, o toque continua nativo. |
| L2 | Rolagem nativa (mais leve, sem dependência) |

## A: Motor de animação

| Código | Opção | Força | Limite |
|---|---|---|---|
| A1 | GSAP 3 + ScrollTrigger (+ Flip, Draggable, Observer se precisar) | Pin, scrub, timeline, stagger. Faz tudo. | ~70 KB |
| A2 | CSS scroll-driven (`animation-timeline: view()/scroll()`) | Zero JS | Safari < 26 e Firefox sem suporte completo: precisa de fallback |
| A3 | IntersectionObserver + `@keyframes` | Simples, leve | Só "entrou na tela" |
| A4 | AOS (biblioteca `data-aos`) | Rápido de montar | Visual comum, sem scrub |
| A5 | Motion Effects do Elementor | No painel | Só WordPress |

## F: Fontes (pares)

| Código | Título | Texto | Clima | Visto em |
|---|---|---|---|---|
| F1 | Michroma | Poppins 300/400 | Tecnologia, velocidade | Viaturbo |
| F2 | Anton / Archivo Black | Poppins | Esporte, show, festa | Podpah |
| F3 | Manrope 700–800 | Manrope 400 | Fintech, saúde, confiança | Swaparoo |
| F4 | Albert Sans | Inter (`tabular-nums` nos números) | SaaS, dados, premium | Alphractal |
| F5 | Host Grotesk | Host Grotesk | Agência, editorial | Avocado |
| F6 | Barlow 800/900 | Blinker | Indústria, força | Pinfer |
| F7 | Montserrat 600 MAIÚSCULA −2px | Manrope / Heebo | Institucional | Nature |
| F8 | Montserrat 800 | Poppins | Promoção, app | Offy |
| F9 | Anton / Bebas Neue (condensada, line-height .9) | Inter / Manrope | Produto de consumo, cartaz | Site do café |

## P: Paletas

| Código | Cores (hex) | Clima | Visto em |
|---|---|---|---|
| P1 | bg #060a12, hero #0F172A, azul #1E85AE, azul claro #A7E4FB, laranja #FB5610 → amarelo #FFDC21, texto #f4f7fb, apagado #9aa7bd | Escuro tecnológico | Viaturbo |
| P2 | amarelo #f7c600, roxo #3c1361 / #23083b, rosa #ef1789, preto #060606 | Festa | Podpah |
| P3 | floresta #0b2712, fundo #041208, CTA #356e43, verde #4f9d68, papel #f4f5f1, tinta #0e1613 | Natural, confiável | Swaparoo |
| P4 | tinta #0b0d14, papel #fafaf9, azul #4b6bff / #2228ff, marinho #030033, cinza #5b6270 | Premium, dados | Alphractal |
| P5 | creme #f6f0e7, tinta #17130f, cinza #6e665c, laranja #ff5a00 | Quente, editorial | Avocado |
| P6 | amarelo #ffe300, preto #030303, grafite #1f1f1f, cinza #f4f4f2 | Industrial | Pinfer |
| P7 | verde #4E9C2C, verde escuro #0a311c, grafite #1F1F21 | Meio ambiente | Nature |
| P8 | roxo #4B0AA8 / #592AE8, noite #13003D / #23025B, lilás #DAD0FF / #F4F1FF, rosa neon #FC39FD, dourado #F6CF82 | App, noite | Offy |
| P9 | vermelho #d50f25, branco #ffffff, amarelo #f6c21c, marrom #2a1410, creme #f3e6cf | Produto, cartaz (uma cor por cena) | Site do café |

Regra: 1 cor de fundo dominante, 1 cor de texto, 1 cor de destaque (CTA), 1 ou 2 de apoio. Gradiente só no destaque ou no brilho.

## S: Respiro

| Código | Valores |
|---|---|
| S1 | seção `padding-block: 140px` (90px no celular), container 1180px, raio 18px |
| S2 | container `min(1304px, 100vw - 48px)`, header 54px, raio 12/20 |
| S3 | container 1400–1760px, denso, cheio de elementos |

## E: Efeitos (escolha no máximo 5, um de cada tipo: entrada, leitura, interação, ritmo, conversão)

| Código | Efeito | Biblioteca | Custo no celular |
|---|---|---|---|
| E1 | Brilho que segue o mouse/dedo na borda do card | CSS + JS puro | baixo |
| E2 | Blur gradual no rodapé da tela | CSS (`backdrop-filter`) | médio |
| E3 | Botão de vidro líquido | CSS | baixo |
| E4 | Aparecer saindo do blur ao rolar | GSAP ou CSS `view()` | baixo |
| E5 | Texto que pinta palavra por palavra | GSAP | baixo |
| E6 | Cartas em leque | GSAP (pin) | médio |
| E7 | Hero em tela cheia vira card | GSAP (pin + scrub) | médio |
| E8 | Cards empilhados com sticky | CSS | baixo |
| E9 | Fotos P&B que ganham cor no hover | CSS | baixo |
| E10 | Faixa infinita | CSS ou GSAP | baixo |
| E11 | Bolhas de luz desfocadas | CSS | baixo |
| E12 | Hero preso e a próxima seção sobe por cima | GSAP | baixo |
| E13 | Título com blur + skew que endireita | CSS | baixo |
| E14 | Raspadinha | Canvas 2D | baixo |
| E15 | Menu some ao descer e volta ao subir | JS puro | baixo |
| E16 | Onda saindo do botão | CSS | baixo |
| E17 | Grade de fundo que some nas bordas | CSS | baixo |
| E18 | Raios girando | CSS `repeating-conic-gradient` | baixo |
| E19 | História presa com troca de cor e frase (estilo café) | GSAP | médio |
| E20 | Sequência de quadros no scroll (estilo Apple) | Canvas + GSAP | médio (peso dos quadros) |
| E21 | Partículas com profundidade (blur nas de perto) | GSAP + imagens | médio |
| E22 | Parede de logos em perspectiva | CSS 3D | baixo |
| E23 | Menu cápsula com distorção SVG | SVG filter + JS (só Chrome) | alto |
| E24 | Adesivo que descasca (puxar o canto) | CSS clip-path + JS | baixo |
| E25 | Folheto de papel que desdobra | CSS 3D | baixo |
| E26 | Papel que rasga ao meio | CSS clip-path + JS | baixo |
| E27 | Textura de papel (liso, granulado, amassado, kraft) | Filtro SVG | baixo |
| E28 | Carta que vira | CSS 3D | baixo |
| E29 | Antes e depois arrastável | CSS + JS | baixo |
| E30 | Cartão holográfico 3D | CSS + JS | baixo |
| E31 | Lanterna que revela | CSS mask + JS | baixo |
| E32 | Botão magnético com onda | JS | baixo |
| E33 | Texto que embaralha | JS | baixo |
| E34 | Números que contam | JS | baixo |
| E35 | Fitas de aviso cruzadas | CSS | baixo |
| E36 | Confete no clique | Canvas 2D | baixo |
| E37 | Perguntas que abrem macio | CSS grid + JS | baixo |
| E38 | Galeria arrastável com encaixe | scroll-snap + JS | baixo |
| E39 | Contagem regressiva | JS | baixo |
| E40 | Selo girando com texto em círculo | SVG + CSS | baixo |
| E41 | Takes 3D no scroll: close numa parte → letras 3D se escrevem presas a ela → câmera desliza até a outra parte → abre com desfoque de movimento → card cobre o 3D | Three.js + sticky + JS (`takes-3d-no-scroll.md`) | médio |

E14 e E24 a E40 têm código completo e testado em `receitas-interativas.md` e funcionando em `templates/laboratorio-efeitos.html`. Para escolher os 5 efeitos por clima do cliente, veja `como-montar-um-estilo.md`.

## D: 3D

| Código | Opção | Biblioteca |
|---|---|---|
| D1 | Modelo GLB que anda pela página com o scroll (palco fixo) | Three.js + GSAP/estado |
| D2 | Fundo de shader com linhas de luz | OGL |
| D3 | Aurora que reage ao mouse | WebGL2 puro |
| D4 | Confete / partículas instanciadas | Three.js InstancedMesh |
| D5 | Sem 3D em tempo real (imagens renderizadas sem fundo) | — |
| D6 | Objeto 3D revelado com câmera que entra na tela (estilo MacBook) | Three.js + GSAP |

## Combinações prontas

| Estilo | Códigos |
|---|---|
| Premium escuro tecnológico | B2 L1 A1 F1/F4 P1/P4 S1 · E1 E2 E4 E5 E11 · D1/D6 |
| Clínica / saúde / advocacia confiável | B2 L1 A1 F3 P3 S1 · E1 E4 E7 E8 · D1 leve |
| Produto de consumo que conta história | B2 L1 A1 F9 P9 S1 · E19 E20 E21 E10 · D5 ou D1 |
| Leve e rápido sem JS | B3 L2 A2 F5 P5 S2 · E2 E8 E9 E10 E18 · D5 |
| Institucional que o cliente edita | B4 L2 A5 F7 P7 · E9 E15 |
| Evento / show | B2 L1 A1 F2 P2 S3 · E10 E14 E16 E22 · D4 |
| Indústria | B2 L1 A3 F6 P6 S1 · E2 E10 E13 · D5 |
| Artesanal (café, padaria) | B2 L1 A1 F9 P9 S1 · E4 E19 E24 E10 E36 + E27 · D5 |
| Estética / luxo | B2 L1 A1 F5 P5 S1 · E4 E19 E31 E40 E32 · D1/D5 |
| Promoção / evento com prazo | B2 L1 A1 F2 P2 S3 · E33 E14 E26 E35 E39 · D4 |

Mais 12 receitas por tipo de negócio em `como-montar-um-estilo.md`.
