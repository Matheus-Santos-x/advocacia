# Takes 3D no scroll: close numa parte do modelo, textos que se escrevem e card que cobre

> **Antes de tudo, leia `regras-pc-e-celular.md`** (o que fazer no PC e no celular) e use os módulos de
> `templates/modulos/`. As seções 9 e seguintes deste arquivo contam como cada problema foi achado; as regras
> e o código final estão lá.

Receita do efeito feito no site da advocacia (balança 3D, commit `3cf16c2` do repositório `advocacia`). Serve para qualquer objeto 3D com "dois lados" ou "partes": balança, dente com implante, carro, tênis, celular, garrafa, máquina.

## 1. Nomes do efeito (use estes nomes ao pedir para uma IA)

| Nome | O que é |
|---|---|
| **Scrollytelling** | Contar uma história em que cada rolada avança uma cena |
| **Pinned section / seção presa (sticky)** | A tela fica parada enquanto a pessoa rola; o scroll vira "controle remoto" da animação |
| **Scroll-driven camera / câmera guiada pelo scroll** | A câmera 3D vai de uma pose para outra conforme a rolagem |
| **Take / shot** | Cada enquadramento da câmera (close, plano aberto) |
| **Word-by-word blur reveal** | O texto se "escreve" palavra por palavra, saindo do desfoque, ligado ao scroll (não por tempo) |
| **Cover sheet / folha que cobre** | A seção seguinte sobe como uma folha opaca por cima do 3D, e o 3D some atrás dela |

## 2. O roteiro dos takes (sempre o mesmo esqueleto)

```text
[ABERTURA] → [SEÇÃO PRESA 250–270svh] → [FOLHA DE CARDS cobre o 3D] → [resto do site sem 3D]
```

| Momento | Scroll | Câmera (pose) | Texto |
|---|---|---|---|
| Saindo da abertura | 12% → 100% da altura da abertura | abertura → **take 1** (close na parte A) | — |
| Take 1 | u 0.03 → 0.34 | parada no close | bloco A se escreve, palavra por palavra |
| Abre o zoom | u 0.36 → 0.50 | take 1 → **take 2** (objeto inteiro) | no celular, o bloco A some (u 0.36 → 0.44) |
| Take 2 | u 0.53 → 0.80 | parada no objeto inteiro | bloco B se escreve |
| Fechamento | u 0.82 → 0.95 | take 2 → **take 3** (ex.: balança se equilibra) | frase final + botão |
| Cobrir | depois do fim da seção | o 3D fica parado | a folha de cards sobe; o canvas some quando o topo da folha vai de 36% a 6% da tela |

`u` vai de 0 a 1 enquanto a seção está presa: `u = (scrollY - topoDaSeção) / (alturaDaSeção - alturaDaTela)`.

**Ideia de texto que funciona:** lado A = problemas (marca "x" discreta), lado B = o que a empresa faz (check dourado), final = frase da marca + botão. Para advogado, médico e dentista: descrever o trabalho, **nunca prometer resultado** ("direitos garantidos", "sucesso garantido" são proibidos pela OAB/CFM/CFO).

## 3. Layout por aparelho

| | PC (≥ 960px) | Celular (< 960px) |
|---|---|---|
| Take 1 | parte A a ~60% da largura; bloco A na coluna esquerda | parte A na metade de cima; bloco A embaixo |
| Take 2 | objeto inteiro no centro, **entre** as colunas; bloco A fica, bloco B escreve na coluna direita | objeto inteiro em cima; bloco A sai, bloco B escreve no mesmo lugar |
| Grade | `280px 1fr 280px`, frase final embaixo, centralizada | 1 coluna; A e B no mesmo `grid-row` (um em cima do outro) |
| Legibilidade | fundo claro já basta | degradê do fundo começando em 44% da altura, atrás dos textos |

O objeto inteiro no take 2 **não pode passar por baixo das colunas de texto**. Meça nas capturas: se encostar, aumente o `radius` da pose (afasta a câmera) ou estreite as colunas.

## 4. Código

### 4.1 Poses da câmera (dados)

Cada pose tem versão PC e celular. O campo novo é `focus`: 0 = câmera mira o centro do modelo, 1 = mira a parte A (um nó do GLB).

```js
export const STAGE_POSES = [
  { id: 'abertura',
    desktop: { azimuthDeg: -16, radius: 6.3, camY: 0.42, modelX: 1.38, modelY: -0.04, scale: 0.98, tiltDeg: -9.5, focus: 0 },
    mobile:  { azimuthDeg: -12, radius: 6.55, camY: 0.34, modelX: 0, modelY: 0.24, scale: 0.86, tiltDeg: -9.5, focus: 0 } },
  { id: 'take-parte-a',
    desktop: { azimuthDeg: -10, radius: 2.35, camY: 0.16, modelX: 0.62, modelY: 0, scale: 1, tiltDeg: -9.5, focus: 1 },
    mobile:  { azimuthDeg: -8, radius: 2.75, camY: 0.1, modelX: 0, modelY: 0.27, scale: 1, tiltDeg: -9.5, focus: 1 } },
  { id: 'take-inteiro',
    desktop: { azimuthDeg: -8, radius: 6.4, camY: 0.32, modelX: 0, modelY: 0.55, scale: 1, tiltDeg: -9.5, focus: 0 },
    mobile:  { azimuthDeg: -6, radius: 5.6, camY: 0.3, modelX: 0, modelY: 0.24, scale: 1, tiltDeg: -9.5, focus: 0 } },
  { id: 'take-final',
    desktop: { azimuthDeg: 0, radius: 6.4, camY: 0.3, modelX: 0, modelY: 0.55, scale: 1, tiltDeg: 0, focus: 0 },
    mobile:  { azimuthDeg: 0, radius: 5.6, camY: 0.28, modelX: 0, modelY: 0.24, scale: 1, tiltDeg: 0, focus: 0 } },
];

export const MOTION = {
  left:  { eyebrow: 'Cálculo e Revisão', title: 'Quando algo ficou para trás.', lines: ['…', '…', '…', '…'] },
  right: { eyebrow: 'O que a nossa equipe faz', title: 'Cada ponto, conferido e corrigido.', lines: ['…', '…', '…', '…'] },
  final: 'Planeje hoje, receba o justo.',
  ctaLabel: 'Solicitar análise documental',
};
```

`modelX/modelY` movem o objeto na tela com `camera.setViewOffset` (PC: `modelX*0.165` da largura; celular: `modelY` direto, positivo = sobe).

### 4.2 Cena: câmera que gira em volta de um alvo que se move

A câmera gira **em volta do alvo** (não da origem). O alvo vai do centro (0,0,0) até o centro da parte A, de forma suave (`damp`).

```js
// no constructor
this.cameraTarget = new THREE.Vector3();
this.focusPoint = new THREE.Vector3();
this.panDrop = 0; // quanto o centro da parte fica abaixo do ponto de origem do nó

// ao carregar o GLB (depois de achar o nó pelo nome)
this.partNode = sceneRoot.getObjectByName('LeftPanAssembly'); // nome do nó no Blender
if (this.partNode) {
  wrapper.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(this.partNode);
  const center = box.getCenter(new THREE.Vector3());
  const origin = this.partNode.getWorldPosition(new THREE.Vector3());
  this.panDrop = (origin.y - center.y) / this.baseModelScale;
}

computeFocusPoint(out) {
  out.set(0, 0, 0);
  if (!this.partNode) return out;            // modelo sem o nó: mira o centro
  this.pivot.updateMatrixWorld(true);
  this.partNode.getWorldPosition(out);
  out.sub(this.pivot.position);              // ignora a "respiração" do pivô
  out.y -= this.panDrop * this.baseModelScale * this.pivot.scale.x;
  return out;
}

applyCameraFrame(now) {
  const { azimuthRad, radius, camY, screenXFrac, screenYFrac, scale, focus } = this.currentState;
  const breathAmp = 1 - focus * 0.75;        // no close, a respiração quase para (senão a parte "nada" na tela)
  this.pivot.position.set(circleX * breathAmp, circleY * breathAmp, 0);
  this.pivot.scale.setScalar(scale);

  this.computeFocusPoint(this.focusPoint);
  this.cameraTarget.copy(this.focusPoint).multiplyScalar(focus);
  this.camera.position.set(
    this.cameraTarget.x + Math.sin(azimuthRad) * radius,
    this.cameraTarget.y + camY,
    this.cameraTarget.z + Math.cos(azimuthRad) * radius
  );
  this.camera.lookAt(this.cameraTarget);
  this.camera.setViewOffset(this.viewW, this.viewH, -screenXFrac * this.viewW, screenYFrac * this.viewH, this.viewW, this.viewH);
}

// no loop (k = 7): todos os campos com damp, inclusive o novo
this.currentState.focus = damp(this.currentState.focus, this.targetState.focus, k, dt);
```

**Calcular o `radius` sem chutar** (FOV vertical 30°): altura visível = `0,536 × distância`.
- Quer a parte A (0,86 de altura) ocupando 80% da tela: `0,86 / (0,536 × d) = 0,8` → `d ≈ 2,0`.
- No celular (tela estreita) a largura manda: largura visível = `0,536 × d × (largura/altura da tela)`.
- Depois ajuste olhando as capturas: no close, a câmera está perto, então a parte da frente parece maior que a conta.

### 4.3 Seção presa com palavras (React)

```jsx
function Words({ text }) {
  const words = text.split(' ');
  return words.map((w, i) => (
    <React.Fragment key={`${w}-${i}`}>
      <span className="take-word" data-w="">{w}</span>{i < words.length - 1 ? ' ' : null}
    </React.Fragment>
  ));
}

<section ref={takesRef} className="takes-section">
  <div ref={stickyRef} className="takes-sticky">
    <div className="container takes-layout">
      <div className="take-block take-left" data-block="left">
        <span className="eyebrow take-eyebrow"><span className="take-dash" data-w="" /> <Words text={MOTION.left.eyebrow} /></span>
        <h2 className="take-title"><Words text={MOTION.left.title} /></h2>
        <ul className="take-lines">{MOTION.left.lines.map((l) => (
          <li key={l}><span className="take-mark is-issue" data-w="" aria-hidden="true" /><span><Words text={l} /></span></li>
        ))}</ul>
      </div>
      {/* take-right igual, com is-fix; e take-final com a frase + botão (o botão também leva data-w) */}
    </div>
  </div>
</section>
```

Tudo que precisa aparecer junto com o texto (tracinho do título, marcas, botão) leva `data-w`. Assim nada fica "solto" antes da hora.

### 4.4 O scroll comanda câmera e texto

```js
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const segment = (u, a, b) => clamp01((u - a) / Math.max(0.0001, b - a));
const T = { leftWrite: [0.03, 0.34], zoomOut: [0.36, 0.5], leftFadeMobile: [0.36, 0.44],
            rightWrite: [0.53, 0.8], balance: [0.82, 0.94], finalWrite: [0.84, 0.95] };

// cada palavra: sai do desfoque, sobe 0,4em e aparece; "overlap" = quantas palavras se revelam ao mesmo tempo
function revealWords({ words, cache }, local, reducedMotion) {
  const n = words.length, overlap = 2.2;
  for (let i = 0; i < n; i++) {
    const r = Math.round(clamp01((local * (n + overlap) - i) / overlap) * 100) / 100;
    if (cache[i] === r) continue;            // só mexe no DOM quando muda
    cache[i] = r;
    const el = words[i];
    el.style.opacity = r;
    if (reducedMotion || r >= 1) { el.style.filter = ''; el.style.transform = ''; }
    else { el.style.filter = `blur(${(1 - r) * 10}px)`; el.style.transform = `translate3d(0, ${(1 - r) * 0.4}em, 0)`; }
  }
}

function sync(immediate = false) {
  const scrollY = window.scrollY;
  const top = takesEl.getBoundingClientRect().top + scrollY;
  const span = Math.max(1, takesEl.offsetHeight - stickyEl.offsetHeight);
  let progress, u = 0;
  if (scrollY < top) progress = segment(scrollY, top * 0.12, top);           // abertura → take 1
  else { u = clamp01((scrollY - top) / span);
         progress = 1 + segment(u, ...T.zoomOut) + segment(u, ...T.balance); } // take 1 → 2 → 3
  stage.setProgress(progress, { immediate });

  revealWords(blocks.left,  segment(u, ...T.leftWrite),  reducedMotion);
  revealWords(blocks.right, segment(u, ...T.rightWrite), reducedMotion);
  revealWords(blocks.final, segment(u, ...T.finalWrite), reducedMotion);
  blocks.left.el.style.opacity = isMobile ? 1 - segment(u, ...T.leftFadeMobile) : 1;

  // o 3D some enquanto a folha de cards sobe por cima
  const coverTop = coverEl.getBoundingClientRect().top;
  stage.setSectionVisibility((coverTop - innerHeight * 0.06) / (innerHeight * 0.3));
}
// chamar sync(true) no carregamento, sync() no scroll do Lenis, sync(true) no resize e no fonts.ready
```

### 4.5 CSS

```css
.takes-section { position: relative; height: 250svh; }          /* celular: 270svh */
.takes-sticky  { position: sticky; top: 0; height: 100svh; overflow: hidden; }
.takes-layout  { height: 100%; display: grid; grid-template-columns: minmax(0,280px) 1fr minmax(0,280px);
                 grid-template-rows: 1fr auto; align-items: center; column-gap: 24px;
                 padding-top: calc(var(--header-h) + 24px); padding-bottom: 6svh; }
.take-left  { grid-column: 1; grid-row: 1; }
.take-right { grid-column: 3; grid-row: 1; }
.take-final { grid-column: 1 / -1; grid-row: 2; text-align: center; }
.take-word, .take-dash, .take-mark, .take-cta { opacity: 0; }   /* começam escondidos; o JS revela */
.take-word { display: inline-block; will-change: opacity, filter, transform; }
.take-eyebrow::before { display: none; }                         /* o tracinho vira .take-dash com data-w */

/* folha que cobre o 3D */
.cover-sheet { position: relative; z-index: 3; background: var(--bg); border-radius: 32px 32px 0 0;
               box-shadow: 0 -28px 60px -40px rgba(20,23,26,.35); padding-block: 72px 88px; }

@media (max-width: 959px) {
  .takes-section { height: 270svh; }
  .takes-sticky::after { content: ''; position: absolute; inset: 44% 0 0; z-index: 1; pointer-events: none;
    background: linear-gradient(180deg, transparent 0%, rgba(247,244,238,.86) 26%, var(--bg) 46%); }
  .takes-layout { grid-template-columns: 1fr; grid-template-rows: 1fr auto auto; align-items: end; row-gap: 18px; }
  .take-left, .take-right { grid-column: 1; grid-row: 2; }      /* um em cima do outro */
  .take-final { grid-row: 3; text-align: left; }
  .cover-sheet { border-radius: 24px 24px 0 0; padding-block: 40px 72px; }
}
```

O canvas é `position: fixed; z-index: 1` e o conteúdo `z-index: 2`. A folha precisa de fundo **opaco**: os cards podem até entrar com fade, mas o fundo da folha não.

## 5. Armadilhas que aconteceram de verdade

| Sintoma | Causa | Correção |
|---|---|---|
| Um tracinho solto aparece antes do título | `.eyebrow::before` não some com as palavras | Esconder o `::before` e usar um `<span data-w>` como tracinho |
| No "movimento reduzido", os textos A e B ficam um em cima do outro | CSS de reduced-motion forçando `opacity: 1 !important` nas palavras | Não forçar opacidade nas palavras; o JS revela só sem blur |
| No PC, a parte B fica embaixo da coluna de texto | Objeto largo demais no take 2 | Colunas de 280px e `radius` maior (6,4) |
| A parte A "nada" na tela durante o close | A respiração do pivô continua no close | `breathAmp = 1 - focus*0.75` |
| A página ficou mais comprida | A seção presa precisa de scroll | 250–270svh basta; tirar da página o conteúdo que foi para dentro do 3D; cards em grade, não 1 por tela |
| Botão flutuante e desfoque do rodapé em cima dos textos | Aparecem em toda a página | Esconder enquanto a seção presa cobre o meio da tela (`IntersectionObserver` com `rootMargin: '-45% 0px -45% 0px'`) |
| O 3D aparece por baixo dos cards | Fundo da folha transparente | Fundo opaco + `z-index` acima do canvas |
| Captura no Playwright mostra a câmera "no meio do caminho" | Swiftshader roda a ~2 fps e a câmera é amortecida | Esperar 4–5 s por captura, ou emular `reducedMotion: 'reduce'` para conferir só o enquadramento |
| Câmera mira o lugar errado | Origem do nó do GLB não é o centro da peça | Medir o `Box3` do nó ao carregar (`panDrop`) e conferir com `?modelos` + `window.__stage` no console |

## 6. Conferência (antes de subir)

1. Capturas no **iPhone 13** e em **1440×900** em: abertura, metade da abertura, u = 0.12, 0.3, 0.42, 0.6, 0.75, 0.97, folha cobrindo (topo da folha a 45% da tela) e cards.
2. Em cada captura: a parte do take está inteira? Algum texto em cima do objeto? Algo aparecendo antes da hora?
3. Console sem erro.
4. Repetir com `reducedMotion: 'reduce'`: textos legíveis, A e B nunca sobrepostos.
5. Medir a altura da página antes e depois (`document.documentElement.scrollHeight / innerHeight`) e dizer o resultado ao cliente.

## 6.1 Versão 2 (a que ficou no site): letras 3D presas aos pratos

Esta é a versão aprovada pelo cliente para portfólio. Ela substitui as listas de texto da tela por **letras 3D de verdade** em cima de cada prato.

**Coreografia:**

| Momento | u | Câmera | O que acontece |
|---|---|---|---|
| Close A | 0.06 → 0.32 | close no prato A (`focus -1, focusWeight 1`) | 4 linhas 3D se escrevem; o prato A desce 8° conforme os itens "pesam" |
| Desliza | 0.34 → 0.46 | desliza **sem tirar o zoom** até o prato B (`focus 1, focusWeight 1`) | título A sai, título B entra |
| Close B | 0.48 → 0.74 | close no prato B | 4 linhas 3D se escrevem (o prato A continua pesado) |
| Abre | 0.76 → 0.90 | abre na balança inteira (`focusWeight 0`) | **só agora** a balança se mexe e fica em equilíbrio (0.80 → 0.94) |
| Final | 0.86 → 0.97 | parada | frase final + botão; as letras ficam nos pratos |

**Alvo da câmera em duas variáveis (damp nas duas):**
- `focus` de -1 a 1: qual prato;
- `focusWeight` de 0 a 1: centro da balança → prato.
- Fórmula: `alvo = lerp(pratoA, pratoB, (focus+1)/2) * focusWeight`. Assim a câmera anda em linha reta de um prato ao outro, com o mesmo zoom.

**Letras 3D (Three.js `TextGeometry`):**
- **Fonte:** gere o JSON só com as letras do português usando `scripts/gerar-fonte-3d.cjs`. Fica em cerca de 94 KB, contra 300 KB ou mais da fonte inteira.
- **Presas ao prato:** cada linha é `Mesh` filha do nó do prato (`LeftPanAssembly`). Quando o prato desce ou balança, as letras vão junto, sempre na mesma distância.
- **Medidas em unidades do próprio prato.** Na balança:
  - bacia em y ≈ -1,0 e com 0,84 de largura;
  - `size 0.085`, `depth 0.022`, `lineGap 0.125`, linha de baixo em `y -0.97`;
  - `z 0.3`, na frente das correntes.
  - Linha mais larga que `maxWidth 0.8` encolhe para caber.
- **Duas cores:** frente escura e legível (`#4a3420`, metalness 0.55) e laterais de bronze brilhante (metalness 0.9). Chanfro pequeno (`bevelSize = size*0.02`); chanfro grande deixa a letra borrada.
- **Efeito de escrita:** um `THREE.Plane` por linha (`renderer.localClippingEnabled = true`). O plano anda da esquerda para a direita no eixo X da própria linha (`setFromNormalAndCoplanarPoint` com o eixo X do `matrixWorld`), e a linha assenta de cima com `easeOutCubic`.
- **Texto curto no 3D** (até ~18 letras): "CNIS incompleto", "Vínculo faltando". O texto completo fica numa lista `sr-only` para leitor de tela e Google.

**Ajustes finais aprovados pelo cliente (legibilidade e ângulo):**
- **Letras:** frente quase preta e fosca (`#17130f`, metalness 0.1, roughness 0.62) e borda dourada (`#c9a465`). O bronze sobre bronze "some".
- **Espessura fina:** `depth 0.012`. Relevo grosso foi reprovado ("profundidade muito alta").
- **Posição:** letras **dentro** da bacia (`z 0.12`, linha de baixo em `y -0.99`), para a sombra cair no bronze.
- **Sombra:**
  - uma luz só para isso, de cima e um pouco de trás (`(-0.9, 7.2, -2.4)`), com `castShadow`;
  - só as letras projetam sombra (`castShadow`, `clipShadows: true`) e só as bacias recebem (`receiveShadow`);
  - mapa de 1024 no celular e 2048 no PC.
- **Câmera:** de cima nos closes (`camY 0.55`) e na abertura (`camY 1.2–1.5`).
- **Saída (pose 4):** quando a seção solta, durante 0,55 tela de scroll:
  - a câmera desce até `camY -0.6/-0.7` (olhando de baixo) e gira 12–14°;
  - a balança sobe na metade da velocidade da página;
  - os textos da seção somem em 0,22 tela;
  - os cards alcançam a balança e ela some atrás deles.

**Desfoque de movimento leve (motion blur):**
- Só liga quando a câmera anda: parada, renderiza direto, com custo zero.
- Mede, a cada quadro, como dois pontos fixos (os pratos) andam na tela. Disso sai o deslocamento e o zoom.
- Renderiza a cena num `WebGLRenderTarget` (MSAA 4) e passa um shader de 9 amostras ao longo do deslocamento por pixel: `shift + (uv - centro) * zoom`.
- Normalizar por `dt*60`. Obturador 0.55, com teto de 0.018 em uv.
- Zerar a medição em saltos (carregamento, resize, canvas escondido) para não dar um borrão de uma vez.
- No shader: premultiplicar o alfa e aplicar `tonemapping_fragment` e `colorspace_fragment` (o render target não recebe tone mapping).

**Página mais leve:**
- Carregar a cena com `import('./scene/...')` dentro do `useEffect`: o texto aparece antes e o Three.js vem em paralelo. No site, o arquivo inicial caiu de 1.041 KB para 395 KB.
- Tirar do link do Google Fonts os pesos e estilos que não são usados.

**Movimento no resto da página (o cliente quer estímulo em todo scroll):**
- **Títulos `.section-title`:** quebrar em palavras e revelar com `scrub` (top 92% → top 58%).
- **Listas:** entram uma a uma (stagger 0.08).
- **Faixa de serviços:** `playbackRate` da animação CSS segue a velocidade do Lenis. Acelera ao descer e anda para trás ao subir.
- **"Como funciona":** cards andando para o lado com o scroll (galeria E38 + seção presa).
  - A altura da seção = tela + o quanto a trilha passa da largura. Prende só o necessário e solta no último card.
  - O card em foco fica inteiro e os vizinhos ficam menores e mais claros (`--d` por card); há contador 01/04 e barra de progresso.
  - No celular, esconder o parágrafo de apoio para o card caber acima do botão flutuante.

## 7. Pedido pronto para colar no Antigravity

```text
Quero uma seção de scrollytelling 3D (pinned section) logo depois da abertura, com câmera guiada pelo scroll.
Objeto: [balança / dente / produto]. Parte A = nó "[NOME DO NÓ NO GLB]". Parte B = o outro lado.

Take 1: ao descer da abertura, a câmera faz close na parte A e a tela fica presa.
  Enquanto a pessoa rola, o texto A se escreve palavra por palavra, saindo do desfoque (blur → nítido),
  ligado ao scroll (rolou, escreveu; voltou, apaga). Nada de animação por tempo.
Take 2: mais scroll, a câmera abre e mostra o objeto inteiro, grande, sem passar por baixo dos textos.
  Continuando a rolar, o texto B se escreve do mesmo jeito.
Take 3: o objeto [se equilibra / gira / encaixa] e aparece a frase final + botão de WhatsApp.
Saída: a próxima seção sobe como uma folha opaca, com cantos arredondados, por cima do 3D,
  e o 3D some atrás dela. Dali para baixo o 3D não aparece mais.

PC: texto A na coluna esquerda, texto B na coluna direita, objeto no meio.
Celular: objeto na metade de cima, textos na metade de baixo; o texto A sai antes do B entrar.
Seção presa com 250svh no PC e 270svh no celular. Canvas fixo único, câmera com damp, alvo da câmera móvel
(gira em volta da parte focada). Respeitar prefers-reduced-motion (sem blur, mas textos nunca sobrepostos).
Esconder botão flutuante enquanto a seção estiver presa.

Textos A (problemas): [4 linhas]
Textos B (o que fazemos): [4 linhas]
Frase final: [frase]   Botão: [texto]

Siga references/takes-3d-no-scroll.md da skill criando-site-3d-alto-padrao.
Antes de entregar: capturas no iPhone 13 e 1440x900 nos pontos da seção 6, console sem erro,
e me diga a altura da página antes e depois.
```

## 9. Celular primeiro: o que deixa o take "duro" e como resolver

No PC tudo roda liso; no celular o mesmo código fica duro. Causas reais encontradas e a correção de cada uma:

| Causa | Sintoma no celular | Correção |
|---|---|---|
| Borrão de movimento em resolução cheia, MSAA 4, HalfFloat | quadros caindo nas trocas de câmera | níveis de qualidade (abaixo); no celular o borrão é desenhado a 0,7 da resolução e sem MSAA |
| Sombra PCFSoft 2048 | GPU cheia o tempo todo | celular: PCF 1024; nível fraco 512; mínimo sem sombra |
| `filter: blur()` nas palavras a cada scroll | texto travando | celular revela só com opacidade + subida (modo `lite`); blur fica só no PC |
| `will-change` em dezenas de spans | memória de GPU estourando | tirar o `will-change` das palavras |
| Ler `getBoundingClientRect` depois de escrever estilos | recálculo forçado de layout por quadro | no handler de scroll: TODAS as leituras primeiro, depois as escritas |
| `resize` da barra do navegador (só altura) chamando sync imediato + `ScrollTrigger.refresh()` | câmera dá tranco no meio da rolagem | se a largura não mudou e é celular: sync normal (com damp), sem refresh |
| Degradê em cima/embaixo da tela presa para ler o texto | apaga a balança, parece erro | não usar; deixar a composição de câmera garantir o espaço do texto |

### Níveis de qualidade com rebaixamento automático
```js
const QUALITY_LEVELS = [
  { dpr: 1.25, blur: false, blurScale: 0,   msaa: 0, shadow: 0 },    // 0 mínimo
  { dpr: 1.35, blur: false, blurScale: 0,   msaa: 0, shadow: 512 },  // 1 celular fraco
  { dpr: 1.5,  blur: true,  blurScale: 0.7, msaa: 0, shadow: 1024 }, // 2 celular (início)
  { dpr: 2,    blur: true,  blurScale: 1,   msaa: 4, shadow: 2048 }, // 3 PC
];
```
- Mede a média dos quadros em janelas de 1,5 s **só enquanto a cena está renderizando**, ignora 2,5 s de aquecimento e quadros > 250 ms.
- Média > 22 ms (< 45 fps): desce um nível. Para o nível 0 só se a média passar de 38 ms (celular em economia de bateria trava em 30 fps, e aí perder a sombra não ajuda).
- Nunca sobe de volta (trocar no meio do scroll aparece).
- Ao ligar/desligar sombra: `material.needsUpdate = true` em todos os materiais.
- Ao mudar DPR, guarde o DPR aplicado e compare no `resize` (não zere `canvas.width`: pisca um quadro em branco).
- HalfFloat no alvo do borrão só se `EXT_color_buffer_half_float` ou `EXT_color_buffer_float` existir; senão UnsignedByte.
- DPR abaixo de 1,25 em tela de celular fica serrilhado demais: o que pesa é borrão e sombra, não a nitidez.

### Diagnóstico no aparelho do cliente
- `?diag` no link mostra FPS, nível de qualidade e se o aparelho pede **reduzir movimento**.
- Se "reduzir movimento" estiver LIGADO (iPhone: Ajustes > Acessibilidade > Movimento; Android: remover animações / economia de bateria), o site corta só o que anda sozinho; os efeitos de scroll continuam (veja "No F12 funciona" abaixo).
- `?q=0..3` força um nível para comparar.
- No Playwright (swiftshader, ~20 fps) a cena desce até o nível 0 sozinha: para capturas use `?q=2` (celular) ou `?q=3` (PC).

### Botão preso no rodapé real do celular
A tela presa usa `100lvh` (igual ao canvas) e o padding de baixo compensa a barra do navegador:
```css
.takes-sticky { height: 100vh; height: 100lvh; }
.takes-layout {
  padding-bottom: max(12px, env(safe-area-inset-bottom, 0px));
  padding-bottom: calc(100lvh - 100dvh + max(12px, env(safe-area-inset-bottom, 0px)));
}
```
O botão aparece quando a tela prende e fica parado; só sobe junto com a seção na saída.

### Efeito de hover no celular
Card com luz que segue o mouse não existe no toque: com `(hover: none)`, ligue a luz pelo scroll (GSAP `--mx/--my` de 12%/0% a 88%/100% com `scrub` e `toggleClass`).

### A causa principal do "duro" no celular: falta de inércia
No PC o Lenis suaviza a roda do mouse, então todo efeito ligado ao scroll desliza. No celular o toque é nativo
(`syncTouch: false`), e os mesmos efeitos seguem o dedo milímetro a milímetro e param seco. FPS alto não resolve isso.
Correção: os efeitos leem um **scroll suavizado** (só para as animações; a rolagem continua nativa):
- um módulo único (`src/lib/smoothScroll.js`) escuta `scroll`, e no celular um rAF persegue o scroll real com
  `current += (alvo - current) * (1 - exp(-8.5 * dt))` até encostar; no PC (ou com reduzir movimento) devolve o real na hora;
- takes da balança e galeria horizontal assinam esse valor (`subscribeSmoothScroll`) em vez de `window.scrollY`;
- posições das seções ficam guardadas (`measureLayout`) e só são medidas de novo em resize de largura, fontes e mudança de altura.
  Progresso = `(scrollSuavizado - topoGuardado) / span`: zero leitura de layout por quadro.

### "No F12 funciona, no Android de verdade fica duro"
Causa mais comum: o Android está com **remover animações** ligado (muitos ligam sozinhos na economia de bateria:
Samsung, Xiaomi) e o navegador manda `prefers-reduced-motion: reduce`. O F12 do PC não simula isso.
Se o site corta tudo nesse caso, a letra 3D aparece inteira de uma vez, a câmera pula e o borrão some.
Regra: com reduzir movimento, corte só o que **se mexe sozinho** (respiração, órbita parada, entrada
automática do título, faixa rodando, desfoque CSS). O que acontece porque a pessoa rolou (câmera, letras
se escrevendo, borrão de movimento, entradas de texto) continua. Teste no Playwright com
`devices['Pixel 7']` + `reducedMotion: 'reduce'`.

### Curvas de movimento
- Câmera e balança: **mola criticamente amortecida** em vez de damp exponencial. O exponencial começa na
  velocidade máxima (tranco no início de cada movimento); a mola acelera e freia suave, sem quicar.
  ```js
  function springStep(cur, vel, target, omega, dt) {
    const x = cur - target, e = Math.exp(-omega * dt), temp = (vel + omega * x) * dt;
    return [target + (x + temp) * e, (vel - omega * temp) * e];
  }
  ```
  ω 8,5 para câmera, 6,5 para a inclinação. Integre em passos de no máx. 1/60 s (estável quando o celular perde quadros).
- Letras 3D: corte com `easeInOutSine`, assentamento com `easeOutQuint`.
- Palavras HTML: `easeOutCubic` por palavra.

### Peteleco no celular: teto de velocidade na linha do tempo
Vídeo real de Android, quadro a quadro: a pessoa rola com petelecos, e um peteleco atravessa centenas de pixels em 0,2 s.
Com a animação presa ao scroll, a linha 3D aparece inteira em 1–2 quadros e a câmera salta. No PC isso não acontece
porque o Lenis espalha cada giro da roda por ~1,2 s. Correção (só no celular, rolagem continua nativa):
- a posição usada pelos takes (`follow.x`) persegue `window.scrollY` com mola criticamente amortecida (ω 6,5)
  **e teto de velocidade** `vmax = pinSpan / 3.4` px/s — a sequência toda nunca roda em menos de ~3,4 s;
- depois da saída (`pinEnd + 0,7 tela`) o alvo trava, para não ficar seguindo a página inteira;
- carregamento/resize de largura: `follow.x = null` (pula direto).
Teste: Playwright no Pixel 7, `scrollTo` direto para 30% da tela presa e prints em 150/500/900/1400 ms — as linhas
têm que aparecer se escrevendo ao longo dos prints.

### Saída sem nada "cortado" pelo cabeçalho
Textos da seção presa somem pelo scroll **real** entre `pinEnd − 0,04 tela` e `pinEnd + 0,1 tela` (antes de subirem);
senão passam meio transparentes por baixo do cabeçalho e parece erro. No celular a balança sobe pouco na saída
(modelY ~0,14) para não encostar no cabeçalho.

### Analisar vídeo de celular do cliente
`ffprobe` para quadros/s; `ffmpeg -vf "fps=6,scale=196:-1,drawtext=text='%{pts\:flt}'...,tile=14x2"` para folhas
com o tempo marcado; diferença média entre quadros (numpy) por segundo mostra os saltos: muitos quadros parados
e poucos com diferença enorme = animação "dura".

### Respiro no fim da sequência (celular)
Com o seguidor de velocidade máxima, a vista final pode nunca aparecer: a pessoa já passou da tela presa e os cards
cobrem a balança antes da frase final. No celular, comprima a linha do tempo para terminar em ~86% da tela presa
(`TAKES_TIMELINE_MOBILE = valores × 0,86`) e aumente a seção (270 → 300svh): os 14% finais seguram a vista
com a frase. Frase e botão (no pé da tela) só somem entre `pinEnd + 0,14` e `pinEnd + 0,24` tela.

### Galeria horizontal no celular
`track.scrollWidth` ignora o padding do fim num flex: o último card para na borda direita e sobra uma tira cortada
do anterior à esquerda. No celular use `overflow = ultimo.offsetLeft − primeiro.offsetLeft`: o último card termina
na mesma margem em que o primeiro começa.

### Letras 3D legíveis sobre bronze
Frente `#070605`, metalness 0,05, roughness 0,55, **envMapIntensity 0,12** (reflexo do ambiente clareia e mistura);
borda `#ecc97c`, metalness 0,85, roughness 0,22, emissive `#6b4c18` × 0,45; `bevelSize = size × 0,03`.

### Margens do celular
`calc(100% − 32px)` (16px de cada lado) fica apertado em 390–412px; use 22px.


## Lições — hero no Brave, faixa sempre viva, select próprio, respiro de cards

- **Hero com canvas em lvh:** se o canvas 3D é `100lvh` e o card do hero é ancorado ao fundo de `100svh`, navegadores com barra diferente (Brave x Chrome) mudam o espaço header→card e o card corta o objeto 3D. Ancore no topo: `align-items: flex-start` + `padding-top: calc(var(--header-h) + safe-area + 38lvh)` (com fallback em svh antes).
- **Faixa (marquee) sempre rodando:** não use animação CSS. Ela para com "remover animações" do Android, e a velocidade do dedo não chega pelo Lenis quando `syncTouch` está desligado. Use um loop rAF no componente (só com a faixa na tela, via IntersectionObserver): `offset += (meiaLargura/34s) * rate * dt`, com o módulo na meia largura. A velocidade vem do delta de `scrollY` por segundo: `alvo = clamp(1 + vy/600, -3, 4)`. O alvo volta a 1 com `1-exp(-3.6dt)` e o rate o persegue com `1-exp(-7.5dt)`. Resultado: igual no PC e no celular.
- **Select nativo é feio:** troque por um combobox próprio (WAI-ARIA select-only: button `role=combobox` + `ul role=listbox`, setas, Home/End, Enter/Espaço, Esc, digitação), com a lista na paleta do site.
  - **Cuidado:** o texto do valor com `nowrap` empurra o grid de `1fr` para além da tela no celular. Use `grid-template-columns: minmax(0,1fr)` no grid do formulário, no `.field` e no próprio select, e `min-width:0` + ellipsis no valor.
- **Card com CTA em `margin-top:auto`:** quando o card enche, o botão cola na lista. Dê um respiro garantido com `padding-top: 40px` no wrapper do CTA.
