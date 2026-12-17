# Biblioteca de efeitos (código + biblioteca + origem)

Cada efeito traz a biblioteca, o site de origem e um código pronto. Os marcados com ✅ estão rodando e testados em `templates/starter/`.

Pré-requisito dos efeitos GSAP: `gsap.registerPlugin(ScrollTrigger)` e Lenis ligado (ver `stack-e-ferramentas.md`).

Todos os efeitos respeitam (regra 1 de `regras-pc-e-celular.md`: muitos Android ligam "reduzir movimento" na economia de bateria):

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
}
```

```js
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
// if (REDUCED): pule só o que anda SOZINHO (entrada automática, partículas, loops).
// Scrub, seção presa, 3D, faixa e textos que seguem o scroll CONTINUAM (sem filter: blur).
```

---

## E1 ✅ Brilho que segue o mouse/dedo na borda do card
**Biblioteca:** CSS + JS puro · **Origem:** Alphractal (versão completa), Swaparoo (versão simples) · **Pedido típico:** "o blur fica mais forte e mais branco onde o dedo passa".

```css
.glow-card {
  position: relative; isolation: isolate; border-radius: var(--r-lg);
  background: rgba(20,24,36,.6); border: 1px solid var(--line);
  backdrop-filter: blur(28px) saturate(160%);
  --mx: 50%; --my: 50%; --o: 0;
}
.glow-card::before {               /* luz interna, larga e suave */
  content: ""; position: absolute; inset: 0; border-radius: inherit; z-index: -1;
  background: radial-gradient(420px circle at var(--mx) var(--my), rgba(255,255,255,.12), transparent 45%);
  opacity: var(--o); transition: opacity .35s var(--ease-out); pointer-events: none;
}
.glow-card::after {                /* borda que acende: anel de 1.5px recortado por máscara */
  content: ""; position: absolute; inset: -1px; border-radius: inherit; padding: 1.5px;
  background: radial-gradient(240px circle at var(--mx) var(--my), #fff, rgba(140,170,255,.55) 30%, transparent 62%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude;
  opacity: var(--o); transition: opacity .35s var(--ease-out); pointer-events: none;
}
```

```js
// um listener só para todos os cards; pointer* cobre mouse, caneta e dedo
let active = null;
addEventListener('pointermove', (e) => {
  const card = e.target.closest?.('.glow-card');
  if (active && active !== card) active.style.setProperty('--o', 0);
  active = card;
  if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty('--mx', `${e.clientX - r.left}px`);
  card.style.setProperty('--my', `${e.clientY - r.top}px`);
  card.style.setProperty('--o', 1);
}, { passive: true });
addEventListener('pointerleave', () => active?.style.setProperty('--o', 0));
```

No celular, o `pointermove` só dispara enquanto o dedo arrasta. Se o card estiver dentro de uma área que rola, o navegador cancela o ponteiro ao começar a rolagem: ele vira um brilho de "toque e arraste", o que é o esperado.

**Versão avançada (Alphractal):** além disso, a borda acende só no **ângulo** do ponteiro. Calcule `--angle = atan2(y - cy, x - cx)` e use `conic-gradient(from var(--angle), #fff 0 30deg, transparent 60deg)` como máscara do anel. Some sombras em camadas (`box-shadow` interna + externa da cor do destaque com `mix-blend-mode: plus-lighter`) e granulado de 5%.

## E2 ✅ Blur gradual no rodapé da tela
**Biblioteca:** CSS · **Origem:** Viaturbo (`.page-gradual-blur`), Pinfer

```html
<div class="gradual-blur" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>
```

```css
.gradual-blur { position: fixed; inset: auto 0 0 0; height: 7rem; pointer-events: none; z-index: 40; }
.gradual-blur span { position: absolute; inset: 0; }
.gradual-blur span:nth-child(1) { backdrop-filter: blur(.17rem); mask: linear-gradient(to bottom, transparent 0%, #000 20%, #000 40%, transparent 60%); }
.gradual-blur span:nth-child(2) { backdrop-filter: blur(.33rem); mask: linear-gradient(to bottom, transparent 20%, #000 40%, #000 60%, transparent 80%); }
.gradual-blur span:nth-child(3) { backdrop-filter: blur(.75rem); mask: linear-gradient(to bottom, transparent 40%, #000 60%, #000 80%, transparent 100%); }
.gradual-blur span:nth-child(4) { backdrop-filter: blur(1.5rem); mask: linear-gradient(to bottom, transparent 60%, #000 80%); }
.gradual-blur span:nth-child(5) { backdrop-filter: blur(2rem);   mask: linear-gradient(to bottom, transparent 80%, #000 100%); }
@media (max-width: 760px) { .gradual-blur { height: 4.5rem; } .gradual-blur span:nth-child(n+4) { display: none; } }
```

## E3 ✅ Botão de vidro líquido
**Biblioteca:** CSS · **Origem:** Viaturbo

```css
.btn-glass {
  position: relative; display: inline-flex; align-items: center; gap: .6em;
  padding: 14px 28px; border-radius: var(--r-pill); color: #fff;
  background: rgba(255,255,255,.08); backdrop-filter: blur(30px) saturate(160%);
  transition: transform var(--t-fast) var(--ease-out), background var(--t-mid);
}
.btn-glass::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none;
  background: linear-gradient(135deg, rgba(255,255,255,.65), rgba(255,255,255,.06) 40%, rgba(255,255,255,.35));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude;
}
.btn-glass:hover { background: rgba(255,255,255,.14); transform: translateY(-1px); }
```

## E4 ✅ Aparecer saindo do blur ao rolar
**Biblioteca:** GSAP (Viaturbo) ou CSS `view()` (Avocado)

```js
gsap.utils.toArray('[data-reveal]').forEach((el) => {
  gsap.from(el, { y: 60, opacity: 0, filter: 'blur(12px)', duration: 1, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
});
```

```css
@supports (animation-timeline: view()) {
  @keyframes reveal { from { opacity: 0; transform: translateY(60px); filter: blur(12px); } }
  [data-reveal-css] { animation: reveal linear both; animation-timeline: view(); animation-range: entry 0% entry 32%; }
}
```

**Título linha por linha (Viaturbo):** cada linha dentro de `<span class="line"><span>texto</span></span>` com `.line { display:block; overflow:hidden }` e `gsap.from('.line > span', { yPercent: 110, stagger: .12, duration: 1, ease: 'expo.out' })`.

## E5 ✅ Texto que pinta palavra por palavra
**Biblioteca:** GSAP · **Origem:** Viaturbo (`paint-text`)

```js
document.querySelectorAll('.paint-text').forEach((p) => {
  p.innerHTML = p.textContent.trim().split(/\s+/).map((w) => `<span>${w}</span>`).join(' ');
  gsap.fromTo(p.children, { color: 'rgba(255,255,255,.15)' }, { color: 'var(--text)', stagger: .1, ease: 'none',
    scrollTrigger: { trigger: p, start: 'top 75%', end: 'bottom 45%', scrub: true } });
});
```

Para leitores de tela, mantenha o texto original num `aria-label` no `<p>` (ou não quebre em spans quando `REDUCED`).

## E6 Cartas em leque
**Biblioteca:** GSAP · **Origem:** Viaturbo (feature cards)

```js
const cards = gsap.utils.toArray('.fan-card');                 // 5 cards absolutos e centralizados
const mid = (cards.length - 1) / 2;
gsap.timeline({ scrollTrigger: { trigger: '.fan', start: 'top top', end: '+=150%', pin: true, scrub: 1 } })
  .from(cards, { y: '60vh', opacity: 0, stagger: .08 })
  .to(cards, { rotate: (i) => (i - mid) * 4, x: (i) => (i - mid) * 190, y: (i) => Math.abs(i - mid) * 18 }, '>-0.1');
// depois do leque: flutuar
cards.forEach((c, i) => gsap.to(c, { y: '+=10', duration: 2 + i * .2, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: i * .15 }));
```

No celular, desligue o pin e empilhe os cards com E4 (`matchMedia` do GSAP: `gsap.matchMedia().add('(min-width: 900px)', () => {...})`).

## E7 Hero em tela cheia vira card
**Biblioteca:** GSAP · **Origem:** Swaparoo

```js
gsap.fromTo('.hero-visual', { clipPath: 'inset(0% 0% 0% 0% round 0px)' },
  { clipPath: 'inset(8% 10% 8% 10% round 28px)', ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=130%', pin: true, scrub: .6 } });
```

Animar `clip-path` é mais barato que animar `width/height`, porque não recalcula o layout.

## E8 Cards empilhados com sticky
**Biblioteca:** CSS · **Origem:** Avocado

```css
.stack { display: grid; gap: 24px; }
.stack > * { position: sticky; top: calc(104px + var(--i) * 24px); }
```

`<article style="--i:0">`, `--i:1`... Para o card de trás encolher, use GSAP: `scale: .94, filter: 'brightness(.7)'` com `scrub` enquanto o próximo sobe.

## E9 Fotos P&B que ganham cor
**Biblioteca:** CSS · **Origem:** Viaturbo (masonry `columns: 4`), Nature (zoom)

```css
.masonry { columns: 4 260px; column-gap: 14px; }
.masonry img { width: 100%; margin-bottom: 14px; border-radius: var(--r-sm); filter: grayscale(1) brightness(.8); transition: filter .5s, transform .5s var(--ease-out); }
.masonry figure { overflow: hidden; border-radius: var(--r-sm); }
.masonry figure:hover img { filter: none; transform: scale(1.06); }
```

## E10 ✅ Faixa infinita
**Biblioteca:** CSS (Avocado, Offy, Podpah) ou GSAP (Viaturbo, que freia no hover)

```css
.marquee { overflow: hidden; mask: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent); }
.marquee__track { display: flex; gap: 24px; width: max-content; animation: marquee 30s linear infinite; }
.marquee:hover .marquee__track { animation-play-state: paused; }
@keyframes marquee { to { transform: translateX(calc(-50% - 12px)); } }   /* 12px = gap/2; conteúdo duplicado */
```

Versão GSAP que **desacelera** no hover em vez de parar seco:

```js
const loop = gsap.to('.marquee__track', { xPercent: -50, duration: 22, ease: 'none', repeat: -1 });
const el = document.querySelector('.marquee');
el.addEventListener('mouseenter', () => gsap.to(loop, { timeScale: 0, duration: .6 }));
el.addEventListener('mouseleave', () => gsap.to(loop, { timeScale: 1, duration: .6 }));
```

## E11 ✅ Bolhas de luz desfocadas
**Biblioteca:** CSS · **Origem:** Swaparoo, Alphractal

```css
.blobs { position: absolute; inset: 0; overflow: hidden; z-index: -1; pointer-events: none; }
.blobs::before, .blobs::after { content: ""; position: absolute; width: 42vw; aspect-ratio: 1; border-radius: 50%; filter: blur(90px); opacity: .45; animation: drift 18s ease-in-out infinite alternate; }
.blobs::before { background: var(--accent); top: -12%; left: -10%; }
.blobs::after  { background: #4b6bff; bottom: -12%; right: -10%; animation-delay: -9s; }
@keyframes drift { to { transform: translate(8vw, 6vh) scale(1.15); } }
```

## E12 Hero preso e a próxima seção sobe por cima
**Biblioteca:** GSAP · **Origem:** Viaturbo

```js
ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: () => '+=' + innerHeight, pin: true, pinSpacing: false });
// .next-section precisa de position: relative; z-index: 2; background sólido
```

## E13 Título com blur + skew que endireita
**Biblioteca:** CSS · **Origem:** Pinfer (`heroDistortSlideIn`)

```css
@keyframes distortIn { from { opacity: 0; filter: blur(12px); transform: translateX(-40px) skewX(-6deg); } }
.hero-title { animation: distortIn 1s var(--ease-out) both .2s; }
```

## E14 Raspadinha
**Biblioteca:** Canvas 2D · **Origem:** Podpah

```js
const c = document.querySelector('.scratch'), ctx = c.getContext('2d');
const fit = () => { c.width = c.clientWidth * devicePixelRatio; c.height = c.clientHeight * devicePixelRatio; ctx.fillStyle = '#c9c9c9'; ctx.fillRect(0, 0, c.width, c.height); };
fit();
let down = false;
c.addEventListener('pointerdown', () => (down = true));
addEventListener('pointerup', () => (down = false));
c.addEventListener('pointermove', (e) => {
  if (!down) return;
  const r = c.getBoundingClientRect();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath(); ctx.arc((e.clientX - r.left) * devicePixelRatio, (e.clientY - r.top) * devicePixelRatio, 26 * devicePixelRatio, 0, Math.PI * 2); ctx.fill();
});
// CSS: .scratch { touch-action: none; } para o dedo raspar sem rolar a página
```

## E15 ✅ Menu some ao descer e volta ao subir
**Biblioteca:** JS puro · **Origem:** Nature (com jQuery; aqui sem)

```js
let last = 0; const header = document.querySelector('.site-header');
addEventListener('scroll', () => {
  const y = scrollY;
  header.classList.toggle('is-hidden', y > last && y > 180);
  header.classList.toggle('is-solid', y > 40);
  last = y;
}, { passive: true });
```
```css
.site-header { position: fixed; inset: 12px 12px auto; transition: transform .35s var(--ease-out), background .35s; }
.site-header.is-hidden { transform: translateY(-140%); }
.site-header.is-solid { background: var(--glass); backdrop-filter: blur(18px) saturate(160%); }
```

## E16 Onda saindo do botão
**Biblioteca:** CSS · **Origem:** Offy (`rippleButton`)

```css
.btn-ripple { position: relative; }
.btn-ripple::after { content: ""; position: absolute; inset: 0; border-radius: inherit; border: 2px solid currentColor; animation: ripple 1.5s ease-in-out infinite; pointer-events: none; }
@keyframes ripple { from { opacity: 1; transform: scale(1.1); } to { opacity: 0; transform: scale(1.75); } }
```

## E17 Grade de fundo que some nas bordas
Ver `direcao-de-arte.md` §5.

## E18 Raios girando
**Biblioteca:** CSS · **Origem:** Avocado (`.rays`)

```css
.rays { position: absolute; inset: -50%; background: repeating-conic-gradient(from 0deg, rgba(255,90,0,.18) 0 6deg, transparent 6deg 18deg); mask: radial-gradient(circle, #000 10%, transparent 60%); animation: spin 60s linear infinite; }
@keyframes spin { to { transform: rotate(1turn); } }
```

## E19 ✅ História presa com troca de cor e frase
Ver `historia-no-scroll.md` (receita completa e testada).

## E20 Sequência de quadros no scroll
Ver `historia-no-scroll.md` §3.

## E21 ✅ Partículas com profundidade
**Biblioteca:** GSAP + imagens/elementos · **Origem:** site do café (grãos)

```js
const box = document.querySelector('.particles');
for (let i = 0; i < 28; i++) {
  const d = Math.random();                       // 0 = longe, 1 = perto
  const p = document.createElement('i');
  p.className = 'particle';
  Object.assign(p.style, { left: Math.random() * 100 + '%', top: Math.random() * 100 + '%',
    width: 10 + d * 34 + 'px', filter: d > .7 ? `blur(${(d - .7) * 20}px)` : 'none', zIndex: d > .6 ? 4 : 1 });
  box.append(p);
  gsap.to(p, { yPercent: -60 - d * 260, rotate: (Math.random() - .5) * 180, ease: 'none',
    scrollTrigger: { trigger: box.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } });
}
```

Troque o `<i>` por `<img src="grao.webp">` quando tiver a imagem. No celular, use de 10 a 14 partículas.

## E22 Parede de logos em perspectiva
**Biblioteca:** CSS · **Origem:** Podpah (drift-wall)

```css
.wall { perspective: 900px; mask: radial-gradient(ellipse 70% 60% at 50% 50%, #000 40%, transparent 75%); }
.wall__grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 16px; transform: rotateX(28deg) rotateZ(-8deg) scale(1.2); animation: wallDrift 40s linear infinite; }
@keyframes wallDrift { to { transform: rotateX(28deg) rotateZ(-8deg) scale(1.2) translateY(-50%); } }
```

## E23 Menu cápsula com distorção SVG (só Chrome)
**Biblioteca:** SVG `feDisplacementMap` + JS · **Origem:** Viaturbo

Um `<filter>` SVG com 3 `feDisplacementMap` (canais R/G/B com escala 0, 8 e 16 px de diferença) aplicado como `backdrop-filter: url(#glass)`. O mapa de deslocamento é um gradiente gerado num canvas a cada `resize`. **Só o Chrome aplica filtro SVG em `backdrop-filter`.** Detecte o suporte e use E3 como fallback. É caro: só no header.

## Extras vistos

| Efeito | Biblioteca | Origem | Ideia |
|---|---|---|---|
| Brilho que desliza | CSS | Offy `glowSlideRight` | `left: 15% → 65%` com fade nas pontas, 3s infinito |
| Celular flutuando | CSS | Offy `floatingPhone` | `translateY(-5%) ↔ (5%)` alternate |
| Holográfico em adesivo | CSS | Podpah | gradiente arco-íris com `background-position` animado + `mix-blend-mode: color-dodge` |
| Adesivo descascando | CSS + SVG | Podpah | `clip-path` animado + filtro SVG `feDiffuseLighting` na dobra |
| Anel com varredura | CSS | Viaturbo (simulador) | `conic-gradient` girando com máscara de anel |
| Contador subindo | GSAP / jQuery | Viaturbo / Nature | `gsap.to(obj, { val: 1200, snap: 'val', onUpdate })` |
| Abas com indicador | GSAP | Viaturbo | `gsap.to('.indicator', { x: btn.offsetLeft, width: btn.offsetWidth })` |
| Tela de abertura | CSS | Pinfer `splashExit` | camada fixa que sobe com `translateY(-100%)` depois do `load` |
| Seta "role para baixo" | jQuery / JS | Nature | some no primeiro scroll |
| Bobina andando na esteira | JS puro + CSS var | Pinfer | JS escreve `--progress` (0 a 1); CSS faz `translateX(calc(var(--progress) * 80vw))` |
