# Regras de movimento e acabamento: PC e celular

Leia este arquivo **antes de escrever qualquer animação, efeito 3D, faixa, formulário ou card com botão**.
Ele não conta como os erros foram corrigidos. Para cada assunto, diz o que **não fazer**, o que fazer no **PC**,
o que fazer no **celular** e qual **módulo pronto** usar. Os módulos ficam em `templates/modulos/`.
São código testado em site publicado: copie, não reescreva.

Por que existe: o mesmo código que fica lindo no PC fica "duro", cortado ou quebrado no Android de verdade.
O F12 do PC **não** mostra esses problemas. Seguindo estas regras, o site já sai certo nos dois.

---

## 1. "Reduzir movimento": corte só o que se mexe sozinho

Muitos Android ligam **remover animações** sozinhos (economia de bateria na Samsung e na Xiaomi), e aí o
navegador manda `prefers-reduced-motion: reduce`. O dono do site nem sabe que está ligado.

- **NÃO:** `if (reduzido) return;` antes de criar os efeitos de scroll. Também não use CSS que zera tudo
  (`animation: none` na faixa, `opacity: 1 !important` nas palavras), nem a "versão estática" da seção presa.
  O resultado é o site parecer quebrado no celular do cliente.
- **FAÇA (PC e celular):**
  - **Corte** o que é só decoração e anda sozinho: entrada automática do título, bolhas e partículas
    flutuando, `transition` decorativa.
  - **Mantenha** o que acontece porque a pessoa rolou: câmera, letras se escrevendo, borrão de movimento,
    entradas de texto, galeria, faixa.
  - **Acalme, sem parar:** a respiração ou o giro do objeto 3D principal continua, mais calmo
    (amplitude × 0,6, giro × 0,4). Objeto 3D parado na abertura parece site quebrado.
- **Teste:** Playwright com `devices['Pixel 7']` + `reducedMotion: 'reduce'`. Coloque `?diag` no link para
  mostrar FPS, nível de qualidade e se o aparelho pede reduzir movimento.

## 2. Scroll com inércia

- **NÃO:** Lenis com `syncTouch: true`: no celular a rolagem fica "de sabão" ou trava. Também não ligue efeitos
  direto em `window.scrollY` no celular: o efeito segue o dedo milímetro a milímetro e para seco. Esse é o
  principal motivo do "duro".
- **PC:** Lenis (`duration` 1,2 a 1,6) ligado ao relógio do GSAP (`gsap.ticker.add`, `lagSmoothing(0)`).
  Os efeitos leem o scroll real, porque o Lenis já suaviza a roda.
- **CELULAR:** rolagem nativa (`syncTouch: false`). Os efeitos leem um **scroll suavizado**, só para as
  animações: **`scroll-suave.js`** (`assinarScrollSuave`).
- **Medidas:** guarde o topo e a altura de cada seção (meça de novo só em resize de **largura**, depois das fontes
  ou quando a altura da página mudar). No quadro, progresso = `(scroll - topoGuardado) / altura`.
  Não chame `getBoundingClientRect` a cada quadro. Se precisar, faça **todas as leituras antes das escritas**.

## 3. Curvas de movimento

- **NÃO:**
  - `lerp`/`damp` exponencial na câmera e no objeto 3D: começa na velocidade máxima e dá tranco no início.
  - Movimento linear.
  - Multiplicador fixo por quadro (`x += (alvo - x) * 0.1`): fica diferente em 60 e 120 Hz.
- **FAÇA:**
  - **Câmera e objeto:** mola criticamente amortecida, **`mola.js`** (`molaEstavel`). Use ω 8,5 na câmera e
    6,5 na inclinação, em passos de no máximo 1/60 s.
  - **Suavizações simples:** `1 - Math.exp(-k * dt)` (por tempo, não por quadro).
  - **Letras 3D:** desenho com `entradaSaidaSeno`, assentamento com `saidaQuinta`.
  - **Palavras HTML:** `saidaCubica` por palavra.
  - **CSS:** uma única curva no site inteiro, `cubic-bezier(.22, 1, .36, 1)`.

## 4. Seção presa com takes 3D (close → objeto inteiro → card cobre)

| | PC | Celular |
|---|---|---|
| Altura da seção | 250svh | 300svh |
| Tela presa | `height: 100vh; height: 100lvh` | igual (mesma altura do canvas) |
| O que move a linha do tempo | scroll suavizado (Lenis) | **seguidor com teto de velocidade** (`mola.js`, `criarSeguidor`, `tempoMinimo: 3.4`) |
| Linha do tempo | valores normais | valores × 0,86: os 14% finais seguram a vista final com a frase |
| Textos | blur + subida (`revelar-palavras.js`, modo `completo`) | só opacidade + subida (modo `leve`) |
| Botão da seção | junto do texto | **preso no pé da tela** (abaixo) |

- **Por que o seguidor:** no celular a pessoa rola com petelecos, e um peteleco atravessa a seção em 0,2 s.
  Sem teto, a letra 3D aparece pronta em 1 ou 2 quadros e a câmera salta. Com teto, a sequência inteira
  leva pelo menos ~3,4 s, por mais rápido que o dedo vá. Depois da saída (`fimDaPresa + 0,7 tela`), o alvo trava.
  No carregamento e em resize de largura, use `pular()`.
- **Saída:** os textos somem pelo scroll **real**, entre `fimDaPresa − 0,04 tela` e `fimDaPresa + 0,1 tela`,
  antes de subirem. Senão eles passam meio transparentes por baixo do cabeçalho e parece erro.
  No celular, a frase final e o botão somem entre `+0,14` e `+0,24` tela. O objeto sobe pouco na saída,
  para não encostar no cabeçalho.
- **Botão preso no pé da tela (celular):**
  ```css
  .takes-layout {
    padding-bottom: max(12px, env(safe-area-inset-bottom, 0px));
    padding-bottom: calc(100lvh - 100dvh + max(12px, env(safe-area-inset-bottom, 0px)));
  }
  ```
  O botão aparece quando a tela prende, fica parado e só sobe junto com a seção na saída.
- **NÃO:** degradê ou fade em cima ou embaixo da tela presa "para ler o texto". Ele apaga o objeto e parece
  erro. Quem garante o espaço do texto é a composição da câmera.

## 5. Borrão de movimento e qualidade do 3D

- **NÃO:** borrão de movimento em resolução cheia com MSAA 4 e sombra 2048 no celular. Isso derruba os
  quadros nas trocas de câmera.
- **PC:** borrão em resolução cheia, MSAA 4, sombra PCFSoft 2048, DPR até 2.
- **CELULAR:** borrão desenhado a **0,7 da resolução**, **sem MSAA**, sombra PCF 1024, DPR 1,5.
  Use HalfFloat no alvo do borrão só se `EXT_color_buffer_half_float` (ou `_float`) existir.
  Sem isso, use UnsignedByte.
- **Rebaixamento automático:** `qualidade-3d.js`.
  - Se a média ficar abaixo de 45 fps, desce um nível. Só desce para o nível 0 abaixo de 26 fps.
  - Nunca sobe de volta.
  - `?q=0..3` força um nível.
  - Não desça o DPR abaixo de 1,25: fica serrilhado, e não é a nitidez que pesa.
- **Sempre:**
  - Um canvas só, fixo (`height: 100lvh`), medido por `clientWidth`/`clientHeight`, nunca por `innerHeight`.
  - Pare de renderizar quando o 3D está invisível.
  - Se o resize mudou **só a altura** (barra do navegador do celular), não chame `ScrollTrigger.refresh()` e
    não pule a câmera: deixe a mola levar.

## 6. Texto que se escreve com o scroll

- **NÃO:** `filter: blur()` nas palavras no celular (trava a cada quadro). `will-change` em dezenas de spans
  (estoura a memória da GPU). Forçar `opacity: 1` nas palavras em "reduzir movimento" (os textos A e B ficam
  um em cima do outro).
- **PC:** opacidade + subida + blur por palavra (`revelar-palavras.js`, modo `completo`).
- **CELULAR e reduzir movimento:** opacidade + subida, sem blur (modo `leve`).
- Texto original no `aria-label` (o módulo já faz).

## 7. Letras e textos 3D legíveis

- **NÃO:** frente clara e metálica com reflexo do ambiente forte: a letra se mistura com o objeto.
- **FAÇA:**
  - **Frente:** `#070605`, metalness 0,05, roughness 0,55, `envMapIntensity` 0,12.
  - **Borda:** cor clara do tema (ex.: `#ecc97c`), metalness 0,85, roughness 0,22, emissive escuro do tema × 0,45.
  - **Bisel:** `bevelSize = size × 0,03`.
  - **Contraste:** palavras curtas, câmera um pouco de cima e sombra leve embaixo.

## 8. Faixa infinita (marquee)

- **NÃO:** `@keyframes` + `animation` no CSS. Ela **para** com "remover animações" e não consegue acelerar
  com o dedo no celular. Também não pause no hover.
- **FAÇA (PC e celular, igual):** `faixa-viva.js`.
  - Roda sempre na velocidade normal (uma volta em 34 s).
  - Acelera ao descer (até 4×), anda para trás ao subir (até −3×) e volta sozinha ao normal quando a pessoa para.
  - Só calcula enquanto está na tela.
  - **HTML:** dois grupos iguais dentro da trilha. O segundo grupo leva `aria-hidden="true"`.
- **Onde:** no meio da página, na passagem do 3D para as seções sem 3D. No fim, não.

## 9. Altura da tela e abertura (hero)

- **NÃO:**
  - `window.innerHeight` para medir a tela.
  - O card do hero ancorado no **fundo** de `100svh` enquanto o canvas é `100lvh`: cada navegador
    (Chrome, Brave, Samsung) tem barra de tamanho diferente, então o espaço entre o cabeçalho e o card muda
    e o card corta o objeto 3D.
- **FAÇA:** ancore o hero **pelo topo**, na mesma unidade do canvas:
  ```css
  @media (max-width: 959px) {
    .hero { align-items: flex-start; min-height: 100svh;
      padding-top: calc(var(--header-h) + env(safe-area-inset-top, 0px) + 38svh);   /* fallback */
      padding-top: calc(var(--header-h) + env(safe-area-inset-top, 0px) + 38lvh);
      padding-bottom: 40px; }
  }
  ```
  O objeto 3D fica inteiro nos ~38% de cima, com pelo menos 20 px livres até o card.
- **Unidades:** `lvh` para o que acompanha o canvas, `svh` para o mínimo garantido e `dvh` só na conta da
  barra (seção 4).

## 10. Toque não tem hover

- **NÃO:** efeito que só existe no `:hover` ou no `pointermove`, como o brilho da borda que segue o mouse.
  No celular ele nunca aparece.
- **PC:** o brilho segue o mouse.
- **CELULAR:** dentro de `@media (hover: none)`, o brilho percorre o card pelo scroll: GSAP anima
  `--mx`/`--my` de 12%/0% até 88%/100%, com `scrub` e `toggleClass`.

## 11. Galeria horizontal presa

- **NÃO:** calcular o quanto andar por `track.scrollWidth - largura`. Num flex, o `scrollWidth` ignora o
  padding do fim, e sobra uma tira cortada do card anterior.
- **FAÇA:** `andar = ultimo.offsetLeft - primeiro.offsetLeft`. Assim o último card termina na mesma margem em
  que o primeiro começou.

## 12. Respiro: espaço entre informação e botão

Regra de ouro: **a informação que ajuda a pessoa a decidir vem antes, depois vem um respiro, e só então o
botão.** O botão nunca encosta no texto ou na lista que a pessoa precisa ler para decidir clicar.

| Onde | Mínimo |
|---|---|
| Último item de lista ou parágrafo → botão (cards, seções) | **40px** (PC e celular) |
| Card com botão no fim (`margin-top: auto`) | **também** `padding-top: 40px` no bloco do botão. Quando o card enche, o `auto` vira zero e o botão cola na lista |
| Título → texto | 16–20px |
| Texto → lista | 20–24px |
| Entre itens de lista | 10–12px |
| Cabeçalho → primeiro card (celular) | o objeto 3D inteiro + ≥ 20px livres (seção 9) |
| Margem lateral do celular | **22px** (`width: calc(100% - 44px)`); 16px fica apertado em 390–412px |
| Padding interno de card | 32–34px no PC, 24–28px no celular |
| Entre seções | 80–120px no PC, 64–80px no celular |
| Botão | altura ≥ 48px (o mínimo do toque é 44px); no celular, largura 100% dentro de card |

Coloque esses valores como variáveis no `:root` (`--respiro-cta: 40px`, `--margem-celular: 22px` e as outras)
e use as variáveis. Não espalhe números soltos pelo CSS.

## 13. Formulários

- **NÃO:**
  - `<select>` com a lista nativa do navegador. Fica feio e destoa do site.
  - Campo com fonte menor que 16px (o iPhone dá zoom).
  - Grid de formulário com `1fr` simples: o texto longo de uma opção (`white-space: nowrap`) empurra o
    formulário para fora da tela no celular.
- **FAÇA:**
  - Use a lista própria `seletor-proprio.js` + `seletor-proprio.css` (versão React em
    `react/SeletorProprio.jsx`). Ela usa a paleta do site e é acessível por teclado e leitor de tela.
  - No grid: `grid-template-columns: minmax(0, 1fr)` no grid do formulário, no `.field` e no grid de contato
    do celular. No texto do valor: `min-width: 0` + reticências.
  - `button, input, select, textarea { font-family: inherit; }`.

## 14. Antes de entregar: conferência obrigatória

Rode o Playwright e olhe cada imagem:
1. **Celular com reduzir movimento:** `devices['Pixel 7']` + `reducedMotion: 'reduce'` + `?q=2`.
   - Com a página parada, a faixa continua andando.
   - Os textos da seção presa aparecem se escrevendo.
   - A câmera não salta.
2. **Peteleco:** `scrollTo` direto para 30% da seção presa, com capturas em 150, 500, 900 e 1400 ms.
   As linhas precisam aparecer se escrevendo ao longo das capturas.
3. **Hero:** Pixel 7, iPhone 13, 360×740 e 412×700. Objeto inteiro e ≥ 20px até o card.
4. **Nada vazando para o lado:** `document.documentElement.scrollWidth === innerWidth` em todas as telas,
   **com a lista do formulário aberta**.
5. **Respiro:** em cada card, a distância entre o último item e o botão é de pelo menos 40px:
   ```js
   [...document.querySelectorAll('.card')].map(c => {
     const li = [...c.querySelectorAll('li, p')].pop().getBoundingClientRect();
     const bt = c.querySelector('.btn').getBoundingClientRect();
     return Math.round(bt.top - li.bottom);
   });
   ```
6. **PC:** 1440×900 com `?q=3`, sem diferença em relação ao que já foi aprovado.
7. Nenhum erro no console. `node scripts/checar-entrega.mjs` com 0 erro(s).

Para capturas no Playwright, use `?q=2` (celular) ou `?q=3` (PC). O Chromium dele roda o 3D a ~20 fps e
desceria a qualidade sozinho.
