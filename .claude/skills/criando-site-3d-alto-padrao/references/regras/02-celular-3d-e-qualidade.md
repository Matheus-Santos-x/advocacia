# Regra 02: celular primeiro, 3D leve e o que o cliente aprovou

Movimento, 3D, faixa, formulário e respiro de botões: siga também a **regra 03** (`03-movimento-pc-e-celular.md`).

De 90% a 95% das pessoas vão abrir o site no celular, e o dono apresenta o site no celular dele para fechar o negócio. No site da clínica, a primeira versão foi pensada para o computador e precisou de várias rodadas de correção no celular. Faça o celular primeiro e só depois adapte para tablet e computador.

## Erros reais no celular (não repita)

1. **O botão principal ("Agendar") sumia no celular**, porque o CSS escondia o `.btn-primary` abaixo de 960px. Enquanto isso, os botões de teste ".GLB" e "360°" continuavam aparecendo.
2. **Dois limites diferentes para "celular":** 960px no CSS e 900px no JS. Entre 900 e 960px, o layout era de celular e a câmera 3D, de computador. Crie UMA constante (ex.: `MOBILE_BREAKPOINT = 960` em `src/data/`) e use o mesmo número no CSS (`max-width: 959px`).
3. **O modelo 3D dava um pulo no primeiro movimento do scroll.** A causa é a barra de endereço do celular sumindo, que muda o `window.innerHeight`. Faça o canvas com `height: 100lvh` e meça o tamanho pelo `canvas.clientWidth`/`clientHeight`, nunca pelo `innerHeight`. No topo da página, o 3D já começa exatamente na pose da abertura.
4. **O modelo ficava escondido atrás do cartão de texto** ou cortado na borda da tela. No celular, deixe um espaço livre no topo de cada seção com 3D (cerca de 40svh) para o modelo aparecer inteiro, e mantenha o modelo perto do meio da tela.
5. **O giro 360° no celular girava um modelo invisível**, porque o modelo do capítulo já tinha sumido. O modo 360° mostra sempre o modelo do capítulo atual, ou o último antes dele, com opacidade total.
6. **Aparecia um modelo provisório (feito em código) antes do modelo real carregar.** Enquanto o `.glb` não chega, a área fica vazia. Quando chega, o modelo surge esmaecendo (0,6 s).
7. **A câmera dava um salto ao sair do 360°.** Ao sair, copie a posição atual da câmera para a variável que guarda a posição do scroll e volte suavemente.
8. **O 3D perdia a sincronia quando uma pergunta do FAQ abria.** Calcule o progresso do 3D pela posição real de cada seção, recalculando quando a altura da página muda (ResizeObserver + `ScrollTrigger.refresh()`).
9. **A animação de entrada do título pulava direto para o fim.** Com Lenis ligado ao GSAP (`gsap.ticker.lagSmoothing(0)`), a travada do navegador ao montar o 3D faz a animação pular. Comece a entrada depois de 2 `requestAnimationFrame`, com `gsap.ticker.lagSmoothing(250, 33)` durante a entrada, e volte para `lagSmoothing(0)` no fim (com um `setTimeout` de 3 s por segurança).
10. **Os botões usavam Arial.** Botões e campos não herdam a fonte. Coloque `button, input, select, textarea { font-family: inherit; }`.
11. **Vazamento de memória ao trocar modelo.** Chame `geometry.dispose()`, `material.dispose()` e o `dispose()` das texturas do modelo antigo.

## Regras do celular

- O botão de WhatsApp/agendar fica sempre visível no celular: no topo e num botão fixo no canto. O botão fixo some nas seções que já têm o próprio botão (abertura e agendamento).
- Textos mais curtos no celular: um campo `bodyMobile` em cada seção, resumindo o texto, sem informação nova.
- Campos de formulário com `font-size: 16px` (o iPhone dá zoom abaixo disso). Botões com pelo menos 44px de altura.
- Nada pode rolar para os lados. Use `env(safe-area-inset-*)` no topo e no pé da tela.
- Seções sem 3D param de desenhar o canvas (economiza bateria).
- No celular, limite a densidade de pixels do 3D a 1,5 (`Math.min(devicePixelRatio, 1.5)`).
- `prefers-reduced-motion`: corte só o que anda sozinho (entrada automática, partículas, transições decorativas). O que segue o scroll continua (regra 03).

## Modelos 3D leves (o que fez 70 MB virar 1 MB sem perder qualidade)

O modelo do Tripo vem com milhões de triângulos e texturas de 4096 px. A tela do celular não mostra isso: o detalhe que se vê vem da textura (cor e normal map), não da quantidade de triângulos. Então:

- **Computador:** até 1,5 MB por modelo, com textura de 2048 px. **Celular:** até 0,7 MB, com textura de 1024 px, salvo como `nome-mobile.glb`.
- Comprima com o workflow `/comprimir-modelo-3d` (gltf-transform: malha simplificada, compressão meshopt e texturas em WebP).
- O carregador precisa do decodificador meshopt:
```js
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
loader.setMeshoptDecoder(MeshoptDecoder);
```
- No celular, carregue `nome-mobile.glb`. Se ele não existir, use `nome.glb`.
- Depois de comprimir, compare uma foto de tela de antes e de depois. Se perder detalhe visível, diminua menos a malha.

## Aprovado e reprovado pelo cliente (gosto dele)

Aprovado:
- Paleta clara e limpa (creme, champanhe, branco porcelana), fontes Cormorant Garamond nos títulos e Plus Jakarta Sans no texto.
- Título entrando palavra por palavra, blocos aparecendo saindo do desfoque, brilho dourado na borda do card que segue o dedo, desfoque gradual no pé da tela.
- Faixa com os nomes dos tratamentos deslizando no MEIO da página (na passagem do 3D para as seções sem 3D), não no fim.
- Modelos centralizados no celular, um por capítulo, saindo de lado e voltando para o meio.

Reprovado:
- Nome gigante da empresa no rodapé.
- Brilho/foco de luz forte no fundo, cartões de vidro por toda parte e luzes extras girando no 3D: ficou pesado no celular e ele mandou desfazer.
- Qualquer efeito que deixe o celular lento. **Desempenho vale mais que efeito.**

## Conteúdo

- Nunca invente nome de profissional, CRO, número de pacientes, prêmio ou depoimento. Sem nome de dentista ou médico até o cliente mandar.
- Fotos de antes e depois só com autorização dos pacientes.
- Todo texto editável fica num arquivo só (`src/data/...`), com comentários explicando cada campo.
- Botão de WhatsApp com mensagem pronta (`https://wa.me/55DDDNUMERO?text=...`). O botão "Perguntar pelo WhatsApp" vem depois das perguntas do FAQ.

## Teste antes de entregar

Tire foto de tela (Playwright ou o navegador do Antigravity) nestes tamanhos e olhe cada uma:
- celular: 360x780, 375x667 (iPhone SE), 390x844, 430x932;
- tablet: 768x1024 e 1180x820;
- computador: 1280x800 e 1440x900.

Confira: nenhum erro no console, botão de agendar visível, modelo inteiro e não coberto pelo texto, nada cortado, sem rolagem para os lados, sem pulo no primeiro scroll.
