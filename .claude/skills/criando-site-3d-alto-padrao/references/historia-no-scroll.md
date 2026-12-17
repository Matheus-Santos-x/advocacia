# História no scroll (scrollytelling): cenas presas, troca de cor e sequência de quadros

## 1. O modelo mental

```text
[seção normal] → [ PALCO PRESO: 100vh na tela, 400–600vh de rolagem ] → [seções normais]
                    cena 0 ─ cena 1 ─ cena 2 ─ cena 3
                    (uma timeline GSAP com scrub; cada cena = um rótulo)
```

Em cada cena podem mudar quatro coisas, sempre as mesmas:
1. **Cor do fundo** (crossfade de 0.3 a 0.5 do tempo da cena).
2. **Frase gigante** (a anterior sai para cima com fade; a nova entra de baixo).
3. **Objeto principal** (vai para a próxima etapa: sai, troca, encaixa, enche).
4. **Ambiente** (partículas, brilho, parallax), mais lento.

## 2. O site do café, cena por cena (vídeo do @marsdesigner, não publicado)

A análise foi feita pelo vídeo, quadro a quadro, a 4 quadros por segundo. Não há código publicado.

| Cena | Fundo | Frase (cores) | Objeto | Movimento |
|---|---|---|---|---|
| 0 | vermelho | O CAFÉ / **FORTE** / DO BRASIL (branco + amarelo) | pacote no centro, por cima das letras | grãos voando; os de perto desfocados (parallax) |
| 0→1 | crossfade vermelho → branco | as duas frases se misturam | o pacote sobe e sai pelo topo; o coador aparece | ~0.5s de rolagem |
| 1 | branco | DO GRÃO / **AO COADOR** (marrom + vermelho) | coador de papel | os grãos **caem** e enchem o coador |
| 1→2 | creme | — | o coador desce; a cafeteira sobe de baixo | encaixe |
| 2 | amarelo | A FORÇA / ENTRA POR AQUI (vermelho) | o coador entra na cafeteira | encaixe |
| 3 | marrom escuro | ESSE É O / **NOSSO FORTE** (branco + amarelo) | a cafeteira serve; a xícara enche | **sequência de quadros** |
| saída | — | faixa vermelha "FORTE DO BRASIL · PILÃO ·" | — | o pin solta e a página rola |
| depois | branco | UM FORTE PARA CADA XÍCARA (alinhado à esquerda) | grade de 6 produtos, cada card com a cor do pacote | cards sobem com stagger |
| final | vermelho | ESSE É O NOSSO FORTE | — | CTA |

Leituras técnicas:
- Os objetos **não giram em 3D** (nunca mostram o outro lado). Logo são **imagens recortadas** (render ou foto), não Three.js. Em português claro: dá para fazer sem 3D em tempo real (D5), o que é mais leve e mais bonito no celular.
- "Grãos caindo enchendo o coador" e "café enchendo a xícara" são **ações físicas contínuas**. A forma mais fiel é a **sequência de quadros** (§3).
- Fonte condensada pesada (tipo Anton/Bebas/Druk), `line-height` ~0.9, 3 linhas centralizadas.

## 3. Sequência de quadros controlada pela rolagem (estilo Apple)

Gerar os quadros a partir de um vídeo (renderizado no Blender, gerado por IA ou filmado em fundo liso):

```bash
# 3 segundos a 30fps = 90 quadros; largura 1200; WebP qualidade 70
ffmpeg -i acao.mp4 -vf "fps=30,scale=1200:-1" -c:v libwebp -quality 70 seq/%03d.webp
```

Peso alvo: 90 quadros × ~40 KB ≈ 3.6 MB. No celular, gere uma segunda sequência com `scale=720` e metade dos quadros (`fps=15`).

```js
function frameSequence(canvas, { count, src, timeline, at }) {
  const ctx = canvas.getContext('2d');
  const imgs = Array.from({ length: count }, (_, i) => { const im = new Image(); im.src = src(i); return im; });
  const state = { f: 0 };
  const fit = () => { canvas.width = canvas.clientWidth * Math.min(devicePixelRatio, 2); canvas.height = canvas.clientHeight * Math.min(devicePixelRatio, 2); draw(); };
  function draw() {
    const im = imgs[state.f];
    if (!im?.complete || !im.naturalWidth) return;
    const s = Math.min(canvas.width / im.naturalWidth, canvas.height / im.naturalHeight);   // "contain"
    const w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(im, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  }
  imgs[0].onload = draw;
  addEventListener('resize', fit); fit();
  timeline.to(state, { f: count - 1, snap: 'f', ease: 'none', onUpdate: draw }, at);
}
// uso: frameSequence(document.querySelector('.seq'), { count: 90, src: (i) => `seq/${String(i + 1).padStart(3, '0')}.webp`, timeline: tl, at: 'cena3' });
```

Alternativa com vídeo: `<video muted playsinline preload="auto">` e `video.currentTime = progresso * video.duration` no `onUpdate`. É mais leve para baixar, mas no iPhone o "scrub" de vídeo engasga, a não ser que o vídeo seja codificado com keyframe em todo quadro (`-g 1`). Prefira a sequência de imagens.

## 4. Receita testada: palco com cenas (está em `templates/starter/`)

HTML:

```html
<section class="story" data-scenes="4">
  <div class="story__stage">
    <div class="story__bg"></div>
    <div class="particles" aria-hidden="true"></div>
    <h2 class="story__title" data-scene="0">O CAFÉ<br><em>FORTE</em><br>DO BRASIL</h2>
    <h2 class="story__title" data-scene="1">DO GRÃO<br><em>AO COADOR</em></h2>
    <h2 class="story__title" data-scene="2">A FORÇA<br>ENTRA AQUI</h2>
    <h2 class="story__title" data-scene="3">ESSE É O<br><em>NOSSO FORTE</em></h2>
    <div class="story__obj" data-obj="0"></div>
    <div class="story__obj" data-obj="1"></div>
    <div class="story__obj" data-obj="2"></div>
    <div class="story__obj" data-obj="3"></div>
  </div>
</section>
```

JS (a timeline é gerada a partir de uma lista de cenas, para trocar o conteúdo sem mexer no código):

```js
const SCENES = [
  { bg: '#d50f25', ink: '#ffffff', accent: '#ffd21f' },
  { bg: '#f7f3ec', ink: '#2a1410', accent: '#d50f25' },
  { bg: '#f6c21c', ink: '#9b0f1c', accent: '#9b0f1c' },
  { bg: '#2a1410', ink: '#ffffff', accent: '#f6c21c' },
];
function buildStory(root) {
  const titles = root.querySelectorAll('.story__title');
  const objs = root.querySelectorAll('.story__obj');
  const stage = root.querySelector('.story__stage');
  gsap.set([...titles, ...objs], { autoAlpha: 0 });
  gsap.set([titles[0], objs[0]], { autoAlpha: 1 });
  gsap.set(stage, { '--bg': SCENES[0].bg, '--ink': SCENES[0].ink, '--accent': SCENES[0].accent });
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
    trigger: root, start: 'top top', end: () => '+=' + innerHeight * (SCENES.length - 1) * 1.4, pin: stage, scrub: 1 } });
  for (let i = 1; i < SCENES.length; i++) {
    const at = 'cena' + i;
    tl.addLabel(at, '+=0.4')                                                  // "respiro": a cena fica parada um pouco
      .to(titles[i - 1], { autoAlpha: 0, yPercent: -30, duration: .5 }, at)
      .to(objs[i - 1], { autoAlpha: 0, yPercent: -80, rotate: -10, duration: .6 }, at)
      .to(stage, { '--bg': SCENES[i].bg, '--ink': SCENES[i].ink, '--accent': SCENES[i].accent, duration: .5 }, at)
      .fromTo(titles[i], { autoAlpha: 0, yPercent: 30 }, { autoAlpha: 1, yPercent: 0, duration: .5 }, at + '+=0.2')
      .fromTo(objs[i], { autoAlpha: 0, yPercent: 60, scale: .9 }, { autoAlpha: 1, yPercent: 0, scale: 1, duration: .6 }, at + '+=0.2');
  }
  tl.to({}, { duration: .4 });                                               // respiro final antes de soltar
  return tl;
}
```

CSS essencial:

```css
.story__stage { position: relative; height: 100svh; overflow: hidden; display: grid; place-items: center; background: var(--bg); color: var(--ink); }
.story__title { grid-area: 1 / 1; z-index: 2; margin: 0; text-align: center; text-transform: uppercase;
  font: 400 clamp(3.2rem, 11vw, 10.5rem)/.9 var(--font-display); letter-spacing: -.01em; }
.story__title em { font-style: normal; color: var(--accent); }
.story__obj { grid-area: 1 / 1; z-index: 3; width: min(58vw, 380px); aspect-ratio: 3/4; }
@media (min-width: 900px) { .story__obj { width: min(28vw, 420px); } }
```

**Por que `pin: stage` e não `pin: root`:** o elemento preso é o palco de 100svh. A seção externa ganha o espaçamento do pin. Isso evita que o conteúdo seguinte "pule".

**Por que variáveis CSS para a cor:** o GSAP anima `--bg`. Título, `em` e partículas herdam a cor sem precisar de uma tween para cada um.

## 5. Variações do mesmo padrão nos sites estudados

| Site | Palco | O que muda por cena |
|---|---|---|
| Café | 1 palco, 4 cenas | fundo + frase + objeto |
| Sorri Master | canvas 3D fixo + capítulos normais | posição/rotação/modelo 3D por capítulo (sem pin) |
| Viaturbo (MacBook) | pin de 3.8 telas | notebook cai → ícones saem → câmera entra na tela → flash branco |
| Swaparoo | pin com passo a passo | o texto troca; o visual fica |
| Viaturbo (cartas) | pin de 1.5 tela | cartas abrem em leque |
| Avocado | sem pin (CSS `scroll()`) | anel de prints se desfaz |
| Pinfer | sem pin (JS escreve `--progress`) | bobina anda na esteira |

## 6. No celular

- O palco usa `height: 100svh`. Nunca use `100vh` no iOS: a barra muda de tamanho e o pin pula.
- Frases em 2 ou 3 linhas, `clamp(3.2rem, 13vw, ...)`, objeto com 55 a 65% da largura.
- Total de rolagem presa ≤ 4 telas no celular (`gsap.matchMedia()` com `end` menor).
- Se `REDUCED`: mantenha o pin e o scrub (a pessoa é quem move). Tire só partículas e entradas automáticas. A versão "cenas uma embaixo da outra" é só para quando o GSAP não carregar.
