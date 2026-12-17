# Receitas interativas (E14, E24 a E40): código pronto e testado

Estes efeitos funcionam sem biblioteca (HTML + CSS + JS puro) e foram testados no celular (390px) e no PC (1280px), sem erro no console.
Para ver cada um funcionando antes de usar, abra `templates/laboratorio-efeitos.html` no navegador (dois cliques no arquivo já abre).

## Como colar qualquer receita

1. O bloco **HTML** vai no lugar da página onde o efeito aparece.
2. O bloco **<style>** vai no arquivo de CSS (ou fica no HTML mesmo).
3. O bloco **<script>** vai antes de `</body>`. A última linha liga o efeito em todos os elementos com aquela classe, então pode repetir o HTML várias vezes.
4. Em **React**: cole o HTML no JSX (troque `class` por `className` e `style="--x:50%"` por `style={{'--x':'50%'}}`), o CSS no arquivo de estilo, e chame a função dentro de um `useEffect` com a ref do elemento:

```jsx
const ref = useRef(null);
useEffect(() => { raspadinha(ref.current); }, []);
return <div className="fx-rasp" ref={ref}>...</div>;
```

Regras que todos seguem (mantenha ao adaptar):
- Arrastar na vertical sempre rola a página (`touch-action: pan-y`). Só raspadinha e adesivo usam `touch-action: none`, e numa área menor que a tela.
- Botões com pelo menos 44px de altura e foco visível.
- `prefers-reduced-motion` desliga o movimento **automático e decorativo**, e o conteúdo continua lá. O que segue o scroll ou o dedo continua funcionando. Faixa infinita de serviços: use `templates/modulos/faixa-viva.js`, não `@keyframes` (regra 8 de `regras-pc-e-celular.md`).
- Animações em loop param quando o efeito sai da tela (IntersectionObserver).
- Números, fotos e depoimentos dos exemplos são de mentira: no site do cliente, só dados reais. Antes e depois só com autorização do paciente.

## Índice

| Código | Efeito | Tipo |
|---|---|---|
| E24 | Adesivo que descasca | Papel |
| E25 | Folheto que desdobra | Papel |
| E26 | Papel que rasga ao meio | Papel |
| E27 | Textura de papel | Papel |
| E28 | Carta que vira | Papel |
| E14 | Raspadinha completa | Revelar |
| E29 | Antes e depois arrastável | Revelar |
| E31 | Lanterna que revela | Revelar |
| E4 | Título que sobe linha por linha | Texto |
| E5 | Texto que pinta com a rolagem | Texto |
| E33 | Texto que embaralha | Texto |
| E34 | Números que contam | Texto |
| E30 | Cartão holográfico 3D | Movimento |
| E32 | Botão magnético | Movimento |
| E10 | Faixa infinita que acelera com a rolagem | Movimento |
| E35 | Fitas de aviso cruzadas | Movimento |
| E40 | Selo girando com texto em círculo | Movimento |
| E36 | Confete no clique | Conversão |
| E37 | Perguntas que abrem macio | Conversão |
| E38 | Galeria arrastável com encaixe | Conversão |
| E39 | Contagem regressiva da oferta | Conversão |

---

## E24 Adesivo que descasca

**O que é:** Um adesivo colado por cima de um cupom. A pessoa puxa o canto com o dedo e o adesivo dobra de verdade, com sombra, até sair e mostrar o que estava embaixo.

**Quando usar:** Cupom de desconto, brinde, revelar um preço, gamificar a primeira visita.

**No celular:** Funciona com o dedo. A área do adesivo usa touch-action: none para o dedo puxar sem rolar a página; mantenha o adesivo com no máximo 70% da largura da tela para sobrar espaço de rolagem.

**Visto em:** Podpah Funkbol (adesivos descascando)

**Como variar:**
- Troque o canto: espelhe as contas (x vira W - x) para puxar pela esquerda.
- Mude DESCANSO para deixar a pontinha mais ou menos levantada.
- Troque o conteúdo do selo por uma imagem PNG com fundo transparente.
- Mude o limite de 0.55 para soltar mais cedo ou mais tarde.

```html
<!-- E24 Adesivo que descasca
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-adesivo">
  <div class="fx-adesivo__area">
    <div class="fx-adesivo__cupom"><small>Cupom liberado</small><strong>SORRIA10</strong><span>10% na avaliação</span></div>
    <div class="fx-adesivo__peca">
      <div class="fx-adesivo__selo"><span>Puxe<br>o canto</span></div>
      <div class="fx-adesivo__aba"></div>
    </div>
  </div>
  <button class="fx-adesivo__btn" type="button">Descascar</button>
</div>

<style>
.fx-adesivo{display:grid;justify-items:center;gap:18px;padding:28px 16px 20px}
.fx-adesivo__area{position:relative;width:min(220px,70%);aspect-ratio:1;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}
.fx-adesivo__area:active{cursor:grabbing}
.fx-adesivo__cupom{position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:4px;border:2px dashed #0b5d63;border-radius:14px;background:#fff;color:#14161a;font-family:system-ui,sans-serif}
.fx-adesivo__cupom strong{font-size:30px;letter-spacing:1px;color:#0b5d63}
.fx-adesivo__cupom small,.fx-adesivo__cupom span{font-size:14px;color:#4b5258}
.fx-adesivo__peca{position:absolute;inset:0;filter:drop-shadow(0 6px 10px rgba(0,0,0,.22));transition:opacity .4s;pointer-events:none}
.fx-adesivo__selo{position:absolute;inset:0;border-radius:14px;display:grid;place-items:center;text-align:center;background:radial-gradient(circle at 30% 25%,#ff8a5c,#ff3d6e 55%,#c2185b);color:#fff;font:800 26px/1.05 system-ui,sans-serif}
.fx-adesivo__aba{position:absolute;left:-100%;top:-100%;width:300%;height:300%;pointer-events:none;background:linear-gradient(135deg,#9c9c9c calc(var(--f,100%) - 20%),#eeeeee calc(var(--f,100%) - 3%),#ffffff var(--f,100%));clip-path:polygon(0 0,0 0,0 0)}
.fx-adesivo__btn{min-height:44px;padding:0 20px;border-radius:999px;border:0;background:#14161a;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer}
</style>

<script>
function adesivo(root) {
    const area = root.querySelector('.fx-adesivo__area');      // recebe o dedo (o canto recortado não recebe)
    const peca = root.querySelector('.fx-adesivo__peca');
    const selo = root.querySelector('.fx-adesivo__selo');
    const aba = root.querySelector('.fx-adesivo__aba');
    const btn = root.querySelector('.fx-adesivo__btn');
    const DESCANSO = 40;               // pontinha levantada quando ninguém mexe
    let W = 0, H = 0, S = 0, arrastando = false, ini = null, solto = false, anim = 0;

    // corta o quadrado do adesivo pela linha da dobra (x + y = s)
    function cortar(s, ladoDeDentro) {
      const q = [[0, 0], [W, 0], [W, H], [0, H]], out = [];
      const dentro = (p) => ladoDeDentro ? p[0] + p[1] <= s : p[0] + p[1] >= s;
      for (let i = 0; i < 4; i++) {
        const a = q[i], b = q[(i + 1) % 4], ia = dentro(a), ib = dentro(b);
        if (ia) out.push(a);
        if (ia !== ib) {
          const t = (s - a[0] - a[1]) / ((b[0] + b[1]) - (a[0] + a[1]));
          out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        }
      }
      return out;
    }
    const poligono = (pts, dx, dy) => pts.length < 3 ? 'polygon(0 0,0 0,0 0)'
      : 'polygon(' + pts.map((p) => (p[0] + dx).toFixed(1) + 'px ' + (p[1] + dy).toFixed(1) + 'px').join(',') + ')';

    function desenhar() {
      selo.style.clipPath = poligono(cortar(S, true), 0, 0);
      // a parte levantada é o canto espelhado na linha da dobra
      const dobra = cortar(S, false).map((p) => [S - p[1], S - p[0]]);
      aba.style.clipPath = poligono(dobra, W, H);           // a aba é 3x maior, por isso + W, + H
      aba.style.setProperty('--f', ((S + W + H) / (3 * (W + H)) * 100).toFixed(2) + '%');
    }
    function medir() { W = peca.offsetWidth; H = peca.offsetHeight; if (!solto && !arrastando) S = W + H - DESCANSO; desenhar(); }
    function animar(para, depois) {
      cancelAnimationFrame(anim);
      const de = S, t0 = performance.now(), dur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 520;
      (function passo(t) {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        S = de + (para - de) * e; desenhar();
        if (k < 1) anim = requestAnimationFrame(passo); else if (depois) depois();
      })(t0);
    }
    function descascar() {
      solto = true;
      animar(-(W + H) * 0.15, () => { peca.style.opacity = 0; });
      btn.textContent = 'Colar de novo';
    }
    function colar() {
      solto = false; peca.style.opacity = 1;
      S = 0; animar(W + H - DESCANSO); btn.textContent = 'Descascar';
    }

    area.addEventListener('pointerdown', (e) => {
      if (solto) return;
      arrastando = true; ini = { x: e.clientX, y: e.clientY, S };
      area.setPointerCapture(e.pointerId); cancelAnimationFrame(anim);
    });
    area.addEventListener('pointermove', (e) => {
      if (!arrastando) return;
      const delta = (e.clientX - ini.x) + (e.clientY - ini.y);     // puxar para cima/esquerda diminui S
      S = Math.max(-(W + H) * 0.1, Math.min(W + H - 2, ini.S + delta / 2));
      desenhar();
    });
    const soltar = () => {
      if (!arrastando) return; arrastando = false;
      if (S < (W + H) * 0.55) descascar(); else animar(W + H - DESCANSO);
    };
    area.addEventListener('pointerup', soltar);
    area.addEventListener('pointercancel', soltar);
    btn.addEventListener('click', () => (solto ? colar() : descascar()));
    new ResizeObserver(medir).observe(peca);
  }
document.querySelectorAll('.fx-adesivo').forEach(adesivo);
</script>
```

## E25 Folheto que desdobra

**O que é:** Um folheto de papel em 3 partes, dobrado. Quando aparece na tela (ou com um toque) ele abre painel por painel, em 3D, com a sombra das dobras sumindo.

**Quando usar:** Cardápio, tabela de preços, passo a passo do tratamento, convite.

**No celular:** Leve: só CSS 3D. Abre sozinho quando 60% do folheto aparece. Com movimento reduzido, abre sem animação.

**Visto em:** Técnica de CSS 3D (transform-style: preserve-3d) usada em sites de agência

**Como variar:**
- Mude --h para painéis mais altos.
- Adicione um 4º painel aninhando outro .fx-dobra__p dentro do 3º.
- Troque rotateX por rotateY (e top por left) para abrir para o lado, como uma carta.
- Troque a curva cubic-bezier para abrir mais seco ou mais elástico.

```html
<!-- E25 Folheto que desdobra
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-dobra">
  <div class="fx-dobra__palco">
    <div class="fx-dobra__p p1">
      <div class="fx-dobra__face frente"><small>Folheto</small><strong>Seu tratamento em 3 passos</strong></div>
      <div class="fx-dobra__p p2">
        <div class="fx-dobra__face frente"><b>1</b> Avaliação com raio-x digital</div>
        <div class="fx-dobra__face verso"></div>
        <div class="fx-dobra__p p3">
          <div class="fx-dobra__face frente"><b>2</b> Plano e orçamento no mesmo dia</div>
          <div class="fx-dobra__face verso"></div>
        </div>
      </div>
    </div>
  </div>
  <button class="fx-dobra__btn" type="button" aria-expanded="false">Abrir folheto</button>
</div>

<style>
.fx-dobra{--h:118px;display:grid;justify-items:center;gap:16px;padding:20px 16px}
.fx-dobra__palco{width:min(340px,100%);height:var(--h);perspective:1400px;transition:height 1.5s cubic-bezier(.6,0,.2,1)}
.fx-dobra.is-aberto .fx-dobra__palco{height:calc(var(--h) * 3)}
.fx-dobra__p{position:relative;height:var(--h);transform-style:preserve-3d}
.fx-dobra__p .fx-dobra__p{position:absolute;left:0;right:0;top:100%;transform-origin:50% 0;transition:transform .8s cubic-bezier(.6,0,.2,1)}
.fx-dobra .p2{transform:rotateX(-179deg);transition-delay:.7s}
.fx-dobra .p3{transform:rotateX(178deg);transition-delay:0s}
.fx-dobra.is-aberto .p2{transform:rotateX(0);transition-delay:0s}
.fx-dobra.is-aberto .p3{transform:rotateX(0);transition-delay:.7s}
.fx-dobra__face{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:4px;padding:16px 20px;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:#fbfaf6;color:#14161a;font:16px/1.35 system-ui,sans-serif;border:1px solid #e4e0d6}
.fx-dobra__face.verso{transform:rotateX(180deg);background:#ece7db}
.fx-dobra .p1>.frente{background:#0b5d63;color:#fff;border-color:#0b5d63}
.fx-dobra .p1>.frente strong{font-size:22px;line-height:1.1}
.fx-dobra .p1>.frente small{opacity:.8}
.fx-dobra__face b{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#0b5d63;color:#fff;margin-bottom:4px}
.fx-dobra .p2>.frente::after,.fx-dobra .p3>.frente::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.28),transparent 70%);transition:opacity .8s;pointer-events:none}
.fx-dobra.is-aberto .fx-dobra__face::after{opacity:0}
.fx-dobra__btn{min-height:44px;padding:0 20px;border-radius:999px;border:0;background:#14161a;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer}
@media (prefers-reduced-motion: reduce){.fx-dobra .fx-dobra__p .fx-dobra__p,.fx-dobra__palco{transition:none}}
</style>

<script>
function folheto(root) {
    const btn = root.querySelector('.fx-dobra__btn');
    const mudar = (abrir) => {
      root.classList.toggle('is-aberto', abrir);
      btn.setAttribute('aria-expanded', abrir);
      btn.textContent = abrir ? 'Dobrar de novo' : 'Abrir folheto';
    };
    btn.addEventListener('click', () => mudar(!root.classList.contains('is-aberto')));
    // abre sozinho na primeira vez que aparece bem na tela
    const olho = new IntersectionObserver((itens) => {
      if (itens[0].isIntersecting) { setTimeout(() => mudar(true), 300); olho.disconnect(); }
    }, { threshold: 0.6 });
    olho.observe(root);
  }
document.querySelectorAll('.fx-dobra').forEach(folheto);
</script>
```

## E26 Papel que rasga ao meio

**O que é:** Uma folha cobre um convite. A pessoa arrasta para o lado (ou toca) e o papel rasga ao meio numa borda irregular, de um jeito diferente a cada vez.

**Quando usar:** Convite, lançamento, revelar uma oferta, abertura de evento.

**No celular:** Arrastar na horizontal rasga; arrastar na vertical rola a página normalmente (touch-action: pan-y).

**Visto em:** Podpah Funkbol (papéis e recortes) + técnica de clip-path com borda aleatória

**Como variar:**
- Mude PASSOS e TREMOR para uma borda mais fina ou mais grossa.
- Troque a cor e a textura das metades (veja o E27).
- Rasgue na horizontal trocando x por y nas contas.
- Use a mesma borda irregular como divisor entre seções (clip-path na parte de baixo de uma seção).

```html
<!-- E26 Papel que rasga ao meio
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-rasgo">
  <div class="fx-rasgo__dentro"><small>Você foi convidado</small><strong>Noite do sorriso</strong><span>Sexta, 19h · vagas limitadas</span></div>
  <div class="fx-rasgo__lado esq"><div class="fx-rasgo__folha"><span>Arraste para rasgar</span></div></div>
  <div class="fx-rasgo__lado dir"><div class="fx-rasgo__folha"><span>Arraste para rasgar</span></div></div>
  <button class="fx-rasgo__btn" type="button">Rasgar</button>
</div>

<style>
.fx-rasgo{position:relative;height:280px;margin:8px auto;max-width:420px;border-radius:12px;overflow:hidden;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.fx-rasgo__dentro{position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:6px;background:#14161a;color:#fff;font-family:system-ui,sans-serif}
.fx-rasgo__dentro strong{font-size:32px;line-height:1.05;color:#ffd400}
.fx-rasgo__dentro small,.fx-rasgo__dentro span{color:#c9cdd2}
.fx-rasgo__lado{position:absolute;inset:0;filter:drop-shadow(0 0 1.5px rgba(0,0,0,.45));transition:transform .7s cubic-bezier(.22,1,.36,1),opacity .7s;cursor:grab}
.fx-rasgo__folha{position:absolute;inset:0;background:#f3efe6 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .35 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");display:grid;place-items:center}
.fx-rasgo__folha span{font:800 22px system-ui,sans-serif;color:#6b6457}
.fx-rasgo.is-aberto .esq{transform:translateX(-75%) rotate(-14deg);opacity:0}
.fx-rasgo.is-aberto .dir{transform:translateX(75%) rotate(12deg);opacity:0}
.fx-rasgo.is-aberto .fx-rasgo__lado{pointer-events:none}
.fx-rasgo.is-arrastando .fx-rasgo__lado{transition:none}
.fx-rasgo__btn{position:absolute;right:12px;bottom:12px;z-index:2;min-height:44px;padding:0 18px;border-radius:999px;border:0;background:#14161a;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer}
.fx-rasgo.is-aberto .fx-rasgo__btn{background:#ffd400;color:#14161a}
</style>

<script>
function rasgo(root) {
    const esq = root.querySelector('.esq'), dir = root.querySelector('.dir'), btn = root.querySelector('.fx-rasgo__btn');
    const PASSOS = 22, TREMOR = 5;        // quantos dentes e quanto a borda treme (em %)
    function novaBorda() {
      const pts = [];
      for (let i = 0; i <= PASSOS; i++) {
        const y = (i / PASSOS) * 100;
        const x = 50 + (Math.random() * 2 - 1) * TREMOR + Math.sin(i * 1.7) * 1.5;
        pts.push(x.toFixed(2) + '% ' + y.toFixed(2) + '%');
      }
      esq.style.clipPath = 'polygon(0 0,' + pts.join(',') + ',0 100%)';
      dir.style.clipPath = 'polygon(100% 0,' + pts.join(',') + ',100% 100%)';
    }
    function abrir() { root.classList.add('is-aberto'); esq.style.transform = dir.style.transform = ''; btn.textContent = 'Fechar'; }
    function fechar() { novaBorda(); root.classList.remove('is-aberto'); btn.textContent = 'Rasgar'; }
    novaBorda();

    let ini = null, dx = 0;
    root.addEventListener('pointerdown', (e) => {
      if (root.classList.contains('is-aberto') || e.target === btn) return;
      ini = e.clientX; dx = 0; root.classList.add('is-arrastando');
    });
    root.addEventListener('pointermove', (e) => {
      if (ini === null) return;
      dx = Math.abs(e.clientX - ini);
      esq.style.transform = `translateX(${-dx * 0.6}px) rotate(${-dx * 0.03}deg)`;
      dir.style.transform = `translateX(${dx * 0.6}px) rotate(${dx * 0.025}deg)`;
    });
    const soltar = () => {
      if (ini === null) return;
      ini = null; root.classList.remove('is-arrastando');
      if (dx > 70 || dx < 4) abrir();                 // arrastou bastante ou só tocou: rasga
      else { esq.style.transform = dir.style.transform = ''; }
    };
    root.addEventListener('pointerup', soltar);
    root.addEventListener('pointercancel', () => { ini = null; root.classList.remove('is-arrastando'); esq.style.transform = dir.style.transform = ''; });
    btn.addEventListener('click', () => (root.classList.contains('is-aberto') ? fechar() : abrir()));
  }
document.querySelectorAll('.fx-rasgo').forEach(rasgo);
</script>
```

## E27 Textura de papel

**O que é:** Quatro texturas feitas só com filtro SVG, sem baixar imagem: papel liso, granulado, amassado e kraft. Dá o toque artesanal de papel em qualquer fundo, card ou seção.

**Quando usar:** Marcas artesanais, café, padaria, convite, editorial; ou um granulado leve por cima de tudo para tirar o ar de "digital demais".

**No celular:** A textura é uma imagem SVG pequena repetida: quase não pesa. Evite animar o fundo texturizado.

**Visto em:** Granulado do Alphractal e do Avocado; papel do site do café

**Como variar:**
- baseFrequency maior = grão mais fino; menor = manchas maiores.
- surfaceScale no amassado: 1 é suave, 5 é bem amassado.
- Mude a cor de fundo (#f3efe6) para papel colorido.
- Use o granulado com opacity .06 num ::after fixo da página inteira.

```html
<!-- E27 Textura de papel
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-papel">
  <div class="fx-papel__folha" data-t="amassado">
    <small>Bilhete</small>
    <strong>Obrigado pela visita!</strong>
    <span>Volte em 6 meses para a sua revisão.</span>
  </div>
  <div class="fx-papel__botoes" role="group" aria-label="Tipo de papel">
    <button type="button" data-t="liso">Liso</button>
    <button type="button" data-t="granulado">Granulado</button>
    <button type="button" data-t="amassado" aria-pressed="true">Amassado</button>
    <button type="button" data-t="kraft">Kraft</button>
  </div>
</div>

<style>
.fx-papel{display:grid;justify-items:center;gap:16px;padding:20px 16px}
.fx-papel__folha{width:min(360px,100%);aspect-ratio:4/3;display:grid;align-content:center;gap:6px;padding:28px;border-radius:4px;box-shadow:0 10px 30px rgba(0,0,0,.18);color:#2b2620;font-family:Georgia,serif;transform:rotate(-1.5deg);transition:background .4s}
.fx-papel__folha strong{font-size:28px;line-height:1.1}
.fx-papel__folha small{font:600 13px system-ui,sans-serif;color:#7a7266}
.fx-papel__folha[data-t=liso]{background:#fbf9f4}
.fx-papel__folha[data-t=granulado]{background:#f3efe6 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .45 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.fx-papel__folha[data-t=amassado]{background:#f3efe6 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='420' height='420'%3E%3Cfilter id='a'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.011' numOctaves='5' seed='7'/%3E%3CfeDiffuseLighting lighting-color='%23ffffff' surfaceScale='3'%3E%3CfeDistantLight azimuth='225' elevation='48'/%3E%3C/feDiffuseLighting%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23a)'/%3E%3C/svg%3E");background-blend-mode:multiply}
.fx-papel__folha[data-t=kraft]{background:#c9a777 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='k'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.7 .03' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .25 0 0 0 0 .16 0 0 0 0 .07 0 0 0 .6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23k)'/%3E%3C/svg%3E");color:#2a1a0c}
.fx-papel__botoes{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.fx-papel__botoes button{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid #c8c3b8;background:#fff;color:#14161a;font:600 14px system-ui,sans-serif;cursor:pointer}
.fx-papel__botoes button[aria-pressed=true]{background:#14161a;color:#fff;border-color:#14161a}
</style>

<script>
function texturaPapel(root) {
    const folha = root.querySelector('.fx-papel__folha');
    root.querySelectorAll('.fx-papel__botoes button').forEach((b) => b.addEventListener('click', () => {
      folha.dataset.t = b.dataset.t;
      root.querySelectorAll('.fx-papel__botoes button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    }));
  }
document.querySelectorAll('.fx-papel').forEach(texturaPapel);
</script>
```

## E28 Carta que vira

**O que é:** Um cartão que gira em 3D ao tocar: na frente o nome do serviço, atrás os detalhes e o botão de ação.

**Quando usar:** Serviços, planos, membros da equipe, perguntas e respostas curtas.

**No celular:** No celular é por toque (não por hover). Em listas com mais de 30 cartas, troque o giro 3D por um fade para não travar o iPhone.

**Visto em:** Padrão de cartões de serviço (Viaturbo, Swaparoo)

**Como variar:**
- Troque rotateY por rotateX para virar de cima para baixo.
- Mude a duração .7s para virar mais rápido.
- Coloque uma foto na frente e o texto atrás.
- Em grade: repita o HTML e o JS já liga todas.

```html
<!-- E28 Carta que vira
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-vira">
  <button class="fx-vira__carta" type="button" aria-pressed="false" aria-label="Virar cartão de implante">
    <span class="fx-vira__face frente"><small>Serviço</small><strong>Implante</strong><em>Toque para ver</em></span>
    <span class="fx-vira__face verso"><strong>Dente fixo de novo</strong><span>Avaliação com tomografia, plano por escrito e acompanhamento.</span><em>Toque para voltar</em></span>
  </button>
</div>

<style>
.fx-vira{display:grid;place-items:center;padding:24px 16px;perspective:1000px}
.fx-vira__carta{position:relative;width:min(260px,80%);aspect-ratio:3/4;border:0;padding:0;background:none;cursor:pointer;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.22,1,.36,1);font-family:system-ui,sans-serif;text-align:left}
.fx-vira__carta[aria-pressed=true]{transform:rotateY(180deg)}
.fx-vira__face{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;gap:8px;padding:22px;border-radius:18px;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:0 14px 30px rgba(0,0,0,.2)}
.fx-vira__face.frente{background:linear-gradient(160deg,#1c7c84,#0b3e44);color:#fff}
.fx-vira__face.frente strong{font-size:36px;line-height:1}
.fx-vira__face.verso{transform:rotateY(180deg);background:#fff;color:#14161a;justify-content:center}
.fx-vira__face.verso strong{font-size:22px}
.fx-vira__face em{font-style:normal;font-size:13px;opacity:.7}
.fx-vira__carta:focus-visible{outline:3px solid #0b5d63;outline-offset:6px;border-radius:18px}
@media (prefers-reduced-motion: reduce){.fx-vira__carta{transition:none}}
</style>

<script>
function cartaVira(root) {
    root.querySelectorAll('.fx-vira__carta').forEach((c) => c.addEventListener('click', () => {
      c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') !== 'true');
    }));
  }
document.querySelectorAll('.fx-vira').forEach(cartaVira);
</script>
```

## E14 Raspadinha completa

**O que é:** Raspadinha de verdade: o dedo apaga a tinta prateada, o site mede quanto já foi raspado e, passando de 55%, revela tudo sozinho e solta confete.

**Quando usar:** Prêmio, cupom, sorteio, ação de evento. Converte muito bem quando o prêmio leva ao WhatsApp.

**No celular:** touch-action: none só no cartão, para o dedo raspar sem rolar a página. O cartão ocupa até 360px, então sempre sobra lateral para rolar.

**Visto em:** Podpah Funkbol (canvas com destination-out)

**Como variar:**
- Mude LIMITE (0.55) para revelar mais cedo ou mais tarde.
- Mude a espessura do dedo em lineWidth.
- Troque o gradiente prata por dourado (#b8860b, #ffe27a).
- Use uma imagem como tinta: ctx.drawImage(img, 0, 0, w, h).
- Coloque o link do WhatsApp no prêmio.

```html
<!-- E14 Raspadinha completa
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-rasp">
  <div class="fx-rasp__cartao">
    <div class="fx-rasp__premio"><small>Você ganhou</small><strong>15% OFF</strong><span>na primeira consulta</span></div>
    <canvas class="fx-rasp__tinta" tabindex="0" aria-label="Raspe para revelar o prêmio. Enter revela direto."></canvas>
  </div>
  <p class="fx-rasp__dica" aria-live="polite">Raspe com o dedo ou o mouse</p>
</div>

<style>
.fx-rasp{display:grid;justify-items:center;gap:12px;padding:20px 16px;font-family:system-ui,sans-serif}
.fx-rasp__cartao{position:relative;width:min(360px,100%);aspect-ratio:16/10;border-radius:16px;overflow:hidden;box-shadow:0 12px 30px rgba(0,0,0,.2)}
.fx-rasp__premio{position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:2px;background:linear-gradient(135deg,#ffd400,#ff9f1c);color:#2a1a00}
.fx-rasp__premio strong{font-size:44px;line-height:1}
.fx-rasp__tinta{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}
.fx-rasp__tinta:focus-visible{outline:3px solid #14161a;outline-offset:-3px}
.fx-rasp__dica{margin:0;font-size:15px;color:inherit;opacity:.8;text-align:center}
.fx-rasp__confete{position:absolute;inset:0;pointer-events:none}
</style>

<script>
function raspadinha(root) {
    const cartao = root.querySelector('.fx-rasp__cartao');
    const c = root.querySelector('.fx-rasp__tinta'), ctx = c.getContext('2d', { willReadFrequently: true });
    const dica = root.querySelector('.fx-rasp__dica');
    const LIMITE = 0.55;
    let w = 0, h = 0, pronto = false, revelado = false, raspando = false, ultimo = null, contagem = 0;

    function pintarTinta() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = cartao.clientWidth; h = cartao.clientHeight;
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#a9aeb7'); g.addColorStop(.45, '#eceef1'); g.addColorStop(.55, '#d9dce1'); g.addColorStop(1, '#8f949e');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < w * h / 50; i++) { ctx.fillStyle = `rgba(0,0,0,${Math.random() * .07})`; ctx.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
      ctx.fillStyle = '#5d636e'; ctx.font = '800 20px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('RASPE AQUI', w / 2, h / 2);
      pronto = true;
    }
    function raspar(x, y) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = 46;
      ctx.beginPath();
      if (ultimo) { ctx.moveTo(ultimo.x, ultimo.y); ctx.lineTo(x, y); ctx.stroke(); }
      else { ctx.arc(x, y, 23, 0, Math.PI * 2); ctx.fill(); }
      ultimo = { x, y };
      if (++contagem % 12 === 0) conferir();
    }
    function conferir() {          // olha 1 a cada 24 pixels para medir quanto já sumiu
      const d = ctx.getImageData(0, 0, c.width, c.height).data;
      let vazio = 0, total = 0;
      for (let i = 3; i < d.length; i += 4 * 24) { total++; if (d[i] < 20) vazio++; }
      if (vazio / total > LIMITE) revelar();
    }
    function revelar() {
      if (revelado) return; revelado = true;
      c.style.transition = 'opacity .6s'; c.style.opacity = 0; c.style.pointerEvents = 'none';
      dica.textContent = 'Parabéns! Mostre esta tela no WhatsApp para usar.';
      confete();
    }
    function confete() {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const cv = document.createElement('canvas'); cv.className = 'fx-rasp__confete'; cartao.appendChild(cv);
      const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = w * dpr; cv.height = h * dpr;
      const k = cv.getContext('2d'); k.scale(dpr, dpr);
      const cores = ['#ff3d6e', '#14161a', '#ffffff', '#0b5d63', '#7c4dff'];
      const ps = Array.from({ length: 90 }, () => ({ x: w / 2, y: h / 2, vx: (Math.random() - .5) * 9, vy: -Math.random() * 8 - 2,
        r: Math.random() * Math.PI, vr: (Math.random() - .5) * .3, s: 5 + Math.random() * 5, c: cores[Math.random() * cores.length | 0] }));
      const t0 = performance.now();
      (function quadro(t) {
        k.clearRect(0, 0, w, h);
        ps.forEach((p) => { p.vy += .25; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
          k.save(); k.translate(p.x, p.y); k.rotate(p.r); k.fillStyle = p.c; k.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); k.restore(); });
        if (t - t0 < 2200) requestAnimationFrame(quadro); else cv.remove();
      })(t0);
    }
    const pos = (e) => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    c.addEventListener('pointerdown', (e) => { if (revelado) return; raspando = true; ultimo = null; c.setPointerCapture(e.pointerId); const p = pos(e); raspar(p.x, p.y); });
    c.addEventListener('pointermove', (e) => { if (!raspando) return; const p = pos(e); raspar(p.x, p.y); });
    const fim = () => { if (!raspando) return; raspando = false; ultimo = null; conferir(); };
    c.addEventListener('pointerup', fim); c.addEventListener('pointercancel', fim);
    c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); revelar(); } });
    let largura = 0;
    new ResizeObserver(() => { if (!revelado && cartao.clientWidth !== largura) { largura = cartao.clientWidth; pintarTinta(); } }).observe(cartao);
  }
document.querySelectorAll('.fx-rasp').forEach(raspadinha);
</script>
```

## E29 Antes e depois arrastável

**O que é:** Duas imagens no mesmo quadro, separadas por uma linha que a pessoa arrasta. Mostra a transformação sem precisar explicar.

**Quando usar:** Clínica, estética, reforma, limpeza, design de interiores, fotografia. Só com fotos reais e autorização do cliente.

**No celular:** Arrastar na horizontal move a linha; arrastar na vertical rola a página (touch-action: pan-y). No teclado, as setas movem a linha.

**Visto em:** Padrão de clínicas e reformas; aqui feito sem biblioteca

**Como variar:**
- Troque os dois <svg> por <img src="antes.webp"> e <img src="depois.webp"> do mesmo tamanho.
- Mude o valor inicial (50) para começar mostrando mais o depois.
- Para comparar na vertical, troque inset(0 X 0 0) por inset(0 0 X 0) e use clientY.

```html
<!-- E29 Antes e depois arrastável
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-ad">
  <div class="fx-ad__quadro" style="--x:50%">
    <div class="fx-ad__img depois"><svg viewBox="0 0 320 200" aria-hidden="true"><defs><clipPath id="fxAdD"><path d="M48 92Q160 40 272 92Q160 168 48 92Z"/></clipPath></defs><path d="M24 92Q160 6 296 92Q160 196 24 92Z" fill="#c45568"/><path d="M48 92Q160 40 272 92Q160 168 48 92Z" fill="#3b1019"/><g clip-path="url(#fxAdD)" fill="#fbfaf4"><rect x="70" y="58" width="28" height="40" rx="8"/><rect x="100" y="54" width="28" height="44" rx="8"/><rect x="130" y="52" width="29" height="46" rx="8"/><rect x="161" y="52" width="29" height="46" rx="8"/><rect x="192" y="54" width="28" height="44" rx="8"/><rect x="222" y="58" width="28" height="40" rx="8"/><rect x="92" y="102" width="26" height="30" rx="7"/><rect x="120" y="104" width="26" height="30" rx="7"/><rect x="148" y="104" width="24" height="30" rx="7"/><rect x="174" y="104" width="26" height="30" rx="7"/><rect x="202" y="102" width="26" height="30" rx="7"/></g></svg></div>
    <div class="fx-ad__img antes"><svg viewBox="0 0 320 200" aria-hidden="true"><defs><clipPath id="fxAdA"><path d="M48 92Q160 40 272 92Q160 168 48 92Z"/></clipPath></defs><path d="M24 92Q160 6 296 92Q160 196 24 92Z" fill="#b04c5c"/><path d="M48 92Q160 40 272 92Q160 168 48 92Z" fill="#3b1019"/><g clip-path="url(#fxAdA)" fill="#d8c07a"><rect x="70" y="60" width="26" height="36" rx="8"/><rect x="100" y="56" width="27" height="42" rx="8" transform="rotate(-6 113 77)"/><rect x="131" y="52" width="29" height="44" rx="8" fill="#cbb067"/><rect x="194" y="56" width="27" height="40" rx="8" transform="rotate(7 207 76)"/><rect x="224" y="60" width="26" height="36" rx="8"/><rect x="92" y="102" width="26" height="28" rx="7"/><rect x="121" y="104" width="25" height="30" rx="7" transform="rotate(5 133 119)"/><rect x="150" y="106" width="22" height="28" rx="7" fill="#c3a75c"/><rect x="176" y="104" width="25" height="30" rx="7"/><rect x="204" y="102" width="25" height="28" rx="7"/></g></svg></div>
    <div class="fx-ad__linha" aria-hidden="true"><span></span></div>
    <span class="fx-ad__tag a">Antes</span><span class="fx-ad__tag d">Depois</span>
    <input class="fx-ad__range" type="range" min="0" max="100" value="50" aria-label="Comparar antes e depois">
  </div>
  <p class="fx-ad__nota">Ilustração de exemplo. No site, use fotos reais com autorização.</p>
</div>

<style>
.fx-ad{display:grid;justify-items:center;gap:10px;padding:20px 16px;font-family:system-ui,sans-serif}
.fx-ad__quadro{position:relative;width:min(460px,100%);aspect-ratio:16/10;border-radius:16px;overflow:hidden;touch-action:pan-y;cursor:ew-resize;user-select:none;-webkit-user-select:none;background:#f5e9e4}
.fx-ad__img{position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(circle at 50% 45%,#fff3ee,#ecd5cd)}
.fx-ad__img svg{width:88%;height:auto}
.fx-ad__img.antes{clip-path:inset(0 calc(100% - var(--x)) 0 0);background:radial-gradient(circle at 50% 45%,#efe6dd,#d9c9bc)}
.fx-ad__linha{position:absolute;top:0;bottom:0;left:var(--x);width:3px;margin-left:-1.5px;background:#fff;box-shadow:0 0 8px rgba(0,0,0,.3)}
.fx-ad__linha span{position:absolute;top:50%;left:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:#fff;box-shadow:0 4px 12px rgba(0,0,0,.25)}
.fx-ad__linha span::before{content:"‹ ›";position:absolute;inset:0;display:grid;place-items:center;font:800 20px/1 system-ui,sans-serif;color:#14161a;letter-spacing:2px}
.fx-ad__tag{position:absolute;top:12px;padding:4px 10px;border-radius:999px;background:rgba(20,22,26,.7);color:#fff;font-size:13px;font-weight:600}
.fx-ad__tag.a{left:12px}.fx-ad__tag.d{right:12px}
.fx-ad__range{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
.fx-ad__quadro:has(.fx-ad__range:focus-visible) .fx-ad__linha span{outline:3px solid #0b5d63;outline-offset:2px}
.fx-ad__nota{margin:0;font-size:13px;opacity:.7;text-align:center}
</style>

<script>
function antesDepois(root) {
    const q = root.querySelector('.fx-ad__quadro'), range = root.querySelector('.fx-ad__range');
    const por = (v) => { v = Math.max(0, Math.min(100, v)); q.style.setProperty('--x', v + '%'); range.value = v; };
    let arrastando = false, ini = null;
    const deEvento = (e) => { const r = q.getBoundingClientRect(); por(((e.clientX - r.left) / r.width) * 100); };
    q.addEventListener('pointerdown', (e) => { arrastando = true; ini = { x: e.clientX, y: e.clientY, decidido: false }; });
    q.addEventListener('pointermove', (e) => {
      if (!arrastando) return;
      if (!ini.decidido) {                       // espera o dedo mostrar a direção
        const dx = Math.abs(e.clientX - ini.x), dy = Math.abs(e.clientY - ini.y);
        if (dx + dy < 6) return;
        ini.decidido = true;
        if (dy > dx) { arrastando = false; return; }   // gesto vertical: deixa rolar
        q.setPointerCapture(e.pointerId);
      }
      deEvento(e);
    });
    q.addEventListener('pointerup', (e) => { if (arrastando && ini && !ini.decidido) deEvento(e); arrastando = false; });
    q.addEventListener('pointercancel', () => (arrastando = false));
    range.addEventListener('input', () => por(+range.value));
  }
document.querySelectorAll('.fx-ad').forEach(antesDepois);
</script>
```

## E31 Lanterna que revela

**O que é:** Uma área escura com um círculo de luz que segue o mouse ou o dedo e mostra o que está escondido embaixo. Parado, a luz passeia sozinha.

**Quando usar:** Mistério, lançamento, "descubra", horário noturno, bastidores.

**No celular:** Arrastar o dedo na horizontal move a luz; um toque leva a luz até ali. Pausa sozinha quando sai da tela.

**Visto em:** Brilho que segue o ponteiro do Alphractal levado ao extremo

**Como variar:**
- Mude RAIO para uma luz maior ou menor.
- Troque o conteúdo escondido por uma foto.
- Troque o preto por uma cor da marca com opacity .92.

```html
<!-- E31 Lanterna que revela
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-lant" style="--x:50%;--y:50%">
  <div class="fx-lant__segredo"><small>Atendimento noturno</small><strong>Aberto até 22h</strong><span>Segunda a sexta</span></div>
  <div class="fx-lant__escuro" aria-hidden="true"></div>
  <p class="fx-lant__dica">Passe o dedo ou o mouse</p>
</div>

<style>
.fx-lant{--r:90px;position:relative;height:260px;margin:8px auto;max-width:460px;border-radius:16px;overflow:hidden;touch-action:pan-y;background:#0b5d63;font-family:system-ui,sans-serif}
.fx-lant__segredo{position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:4px;color:#fff;background:radial-gradient(circle at 30% 30%,#2bb3a3,#0b5d63 60%)}
.fx-lant__segredo strong{font-size:40px;line-height:1;color:#ffe27a}
.fx-lant__escuro{position:absolute;inset:0;background:#07090c;-webkit-mask:radial-gradient(circle var(--r) at var(--x) var(--y),transparent 55%,#000 100%);mask:radial-gradient(circle var(--r) at var(--x) var(--y),transparent 55%,#000 100%)}
.fx-lant__dica{position:absolute;left:0;right:0;bottom:10px;margin:0;text-align:center;color:#8a929c;font-size:14px;pointer-events:none}
</style>

<script>
function lanterna(root) {
    let mexeu = false, visivel = true, t = 0, raf = 0;
    const por = (x, y) => { root.style.setProperty('--x', x + 'px'); root.style.setProperty('--y', y + 'px'); };
    root.addEventListener('pointermove', (e) => { const r = root.getBoundingClientRect(); mexeu = true; por(e.clientX - r.left, e.clientY - r.top); });
    root.addEventListener('pointerdown', (e) => { const r = root.getBoundingClientRect(); mexeu = true; por(e.clientX - r.left, e.clientY - r.top); });
    root.addEventListener('pointerleave', () => (mexeu = false));
    function passear() {            // luz andando sozinha em forma de 8
      if (!mexeu && visivel) { t += 0.012; por(root.clientWidth * (0.5 + Math.sin(t) * 0.32), root.clientHeight * (0.5 + Math.sin(t * 2) * 0.22)); }
      raf = visivel ? requestAnimationFrame(passear) : 0;
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { root.style.setProperty('--r', '160px'); return; }
    new IntersectionObserver((it) => { visivel = it[0].isIntersecting; if (visivel && !raf) raf = requestAnimationFrame(passear); }).observe(root);
  }
document.querySelectorAll('.fx-lant').forEach(lanterna);
</script>
```

## E4 Título que sobe linha por linha

**O que é:** Cada linha do título sobe de dentro de uma "janela" invisível e sai do desfoque para o nítido, uma depois da outra, quando o título entra na tela.

**Quando usar:** Abertura do site e título de cada seção. É a entrada mais usada nos sites de alto padrão.

**No celular:** Só transform, opacity e filter: leve. Sem JavaScript, o título aparece normal.

**Visto em:** Viaturbo (linhas), Pinfer (blur), Avocado

**Como variar:**
- Mude o atraso entre linhas (.12s) no calc.
- Tire o blur para ficar mais seco.
- Troque translateY(110%) por translateX(-30px) para entrar de lado.
- Versão GSAP: gsap.from(".l > span", { yPercent: 110, stagger: .12, ease: "expo.out" }).

```html
<!-- E4 Título que sobe linha por linha
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-linhas">
  <h3 class="fx-linhas__titulo">
    <span class="l" style="--i:0"><span>Seu sorriso</span></span>
    <span class="l" style="--i:1"><span>merece um</span></span>
    <span class="l" style="--i:2"><span>cuidado de verdade</span></span>
  </h3>
  <button class="fx-linhas__btn" type="button">Repetir</button>
</div>

<style>
.fx-linhas{display:grid;justify-items:start;gap:16px;padding:24px 20px}
.fx-linhas__titulo{margin:0;font:800 clamp(32px,6vw,48px)/1.02 system-ui,sans-serif;letter-spacing:-.02em}
.fx-linhas .l{display:block;overflow:hidden;padding-bottom:.06em}
.fx-linhas .l>span{display:block}
.fx-linhas.js .l>span{transform:translateY(110%);opacity:0;filter:blur(10px)}
.fx-linhas.js.is-visivel .l>span{transform:none;opacity:1;filter:none;transition:transform .9s cubic-bezier(.22,1,.36,1) calc(var(--i) * .12s),opacity .9s calc(var(--i) * .12s),filter .9s calc(var(--i) * .12s)}
.fx-linhas .l:nth-child(3)>span{color:#0b5d63}
.fx-linhas__btn{min-height:44px;padding:0 18px;border-radius:999px;border:1px solid currentColor;background:none;color:inherit;font:600 14px system-ui,sans-serif;cursor:pointer}
@media (prefers-reduced-motion: reduce){.fx-linhas.js .l>span{transform:none;opacity:1;filter:none}}
</style>

<script>
function linhas(root) {
    root.classList.add('js');                        // sem JS o título fica visível
    const mostrar = () => root.classList.add('is-visivel');
    new IntersectionObserver((it, o) => { if (it[0].isIntersecting) { mostrar(); o.disconnect(); } }, { threshold: 0.5 }).observe(root);
    root.querySelector('.fx-linhas__btn').addEventListener('click', () => {
      root.classList.remove('is-visivel'); void root.offsetWidth; requestAnimationFrame(mostrar);
    });
  }
document.querySelectorAll('.fx-linhas').forEach(linhas);
</script>
```

## E5 Texto que pinta com a rolagem

**O que é:** O parágrafo começa apagado e cada palavra acende conforme a pessoa rola a página. A leitura acompanha o dedo.

**Quando usar:** Frase de manifesto, "quem somos", missão. Uma vez por página, numa frase forte.

**No celular:** Um único listener de scroll com requestAnimationFrame. O texto original fica no aria-label para leitores de tela.

**Visto em:** Viaturbo (paint-text)

**Como variar:**
- Mude o início e o fim da pintura (0.85 e 0.35 da tela).
- Troque a cor apagada por um contorno (-webkit-text-stroke).
- Versão GSAP com scrub: veja references/efeitos.md (E5).

```html
<!-- E5 Texto que pinta com a rolagem
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-pinta">
  <p class="fx-pinta__texto">A gente acredita que um sorriso bonito começa com uma conversa honesta, um plano claro e um cuidado que continua depois da última consulta.</p>
  <small class="fx-pinta__dica">Role a página devagar</small>
</div>

<style>
.fx-pinta{padding:28px 20px}
.fx-pinta__texto{margin:0;font:700 clamp(22px,4vw,32px)/1.25 system-ui,sans-serif;letter-spacing:-.01em}
.fx-pinta__texto span{color:rgba(127,127,127,.28);transition:color .25s}
.fx-pinta__texto span.on{color:inherit}
.fx-pinta__dica{display:block;margin-top:12px;opacity:.6}
</style>

<script>
function pintaTexto(root) {
    const p = root.querySelector('.fx-pinta__texto');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    p.setAttribute('aria-label', p.textContent.trim());
    p.innerHTML = p.textContent.trim().split(/\s+/).map((w) => `<span aria-hidden="true">${w}</span>`).join(' ');
    const palavras = [...p.children];
    let agendado = false;
    function atualizar() {
      agendado = false;
      const r = p.getBoundingClientRect(), vh = innerHeight;
      const progresso = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (r.height + vh * 0.5)));
      const n = Math.round(progresso * palavras.length);
      palavras.forEach((s, i) => s.classList.toggle('on', i < n));
    }
    addEventListener('scroll', () => { if (!agendado) { agendado = true; requestAnimationFrame(atualizar); } }, { passive: true });
    atualizar();
  }
document.querySelectorAll('.fx-pinta').forEach(pintaTexto);
</script>
```

## E33 Texto que embaralha

**O que é:** As letras giram como num painel de aeroporto até formar a palavra certa. Roda quando entra na tela e quando o mouse passa.

**Quando usar:** Tecnologia, números, lançamento, títulos curtos. Melhor com no máximo 30 letras.

**No celular:** Muito leve (só troca texto). O texto final fica no aria-label.

**Visto em:** Padrão de sites de tecnologia e agência (Avocado, Alphractal)

**Como variar:**
- Troque LETRAS por "01" para efeito digital ou "▁▂▃▅▆▇" para barras.
- Mude a velocidade em VELOCIDADE (ms por letra).
- Use uma fonte monoespaçada para as letras não "tremerem".

```html
<!-- E33 Texto que embaralha
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-emb">
  <h3 class="fx-emb__texto">Tecnologia a favor do seu sorriso</h3>
  <button class="fx-emb__btn" type="button">Repetir</button>
</div>

<style>
.fx-emb{display:grid;justify-items:start;gap:16px;padding:24px 20px}
.fx-emb__texto{margin:0;font:800 clamp(26px,5vw,40px)/1.1 ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:-.02em}
.fx-emb__btn{min-height:44px;padding:0 18px;border-radius:999px;border:1px solid currentColor;background:none;color:inherit;font:600 14px system-ui,sans-serif;cursor:pointer}
</style>

<script>
function embaralha(root) {
    const el = root.querySelector('.fx-emb__texto');
    const FINAL = el.textContent, LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=?', VELOCIDADE = 28;
    el.setAttribute('aria-label', FINAL);
    let raf = 0;
    function rodar() {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      cancelAnimationFrame(raf);
      const t0 = performance.now();
      const fim = [...FINAL].map((ch, i) => i * VELOCIDADE + Math.random() * 300);
      (function quadro(t) {
        const dt = t - t0; let pronto = true;
        el.textContent = [...FINAL].map((ch, i) => {
          if (ch === ' ' || dt >= fim[i]) return ch;
          pronto = false; return LETRAS[Math.random() * LETRAS.length | 0];
        }).join('');
        if (!pronto) raf = requestAnimationFrame(quadro);
      })(t0);
    }
    new IntersectionObserver((it, o) => { if (it[0].isIntersecting) { rodar(); o.disconnect(); } }, { threshold: 0.6 }).observe(root);
    el.addEventListener('pointerenter', rodar);
    root.querySelector('.fx-emb__btn').addEventListener('click', rodar);
  }
document.querySelectorAll('.fx-emb').forEach(embaralha);
</script>
```

## E34 Números que contam

**O que é:** Os números sobem do zero até o valor final quando aparecem na tela, com separador de milhar em português.

**Quando usar:** Prova social: pacientes atendidos, anos de experiência, nota no Google, projetos entregues. Só números verdadeiros.

**No celular:** Leve. Os números reais já estão no HTML, então sem JavaScript eles aparecem certos.

**Visto em:** Nature Ambiental, Pinfer, Offy

**Como variar:**
- Mude DURACAO para contar mais rápido.
- Use data-casas="1" para números com vírgula (4,9).
- Coloque prefixo e sufixo em data-antes e data-depois.

```html
<!-- E34 Números que contam
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-conta">
  <div><strong data-alvo="12000" data-antes="+">+12.000</strong><span>sorrisos atendidos</span></div>
  <div><strong data-alvo="4.9" data-casas="1">4,9</strong><span>nota no Google</span></div>
  <div><strong data-alvo="15" data-depois=" anos">15 anos</strong><span>de experiência</span></div>
  <small class="fx-conta__nota">Números de exemplo.</small>
</div>

<style>
.fx-conta{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;padding:24px 16px;font-family:system-ui,sans-serif;text-align:center}
.fx-conta strong{display:block;font-size:clamp(26px,6vw,44px);line-height:1;font-variant-numeric:tabular-nums;color:#0b5d63}
.fx-conta span{display:block;margin-top:6px;font-size:14px;opacity:.75}
.fx-conta__nota{grid-column:1/-1;opacity:.6}
@media (max-width:420px){.fx-conta{grid-template-columns:minmax(0,1fr)}}
</style>

<script>
function contador(root) {
    const DURACAO = 1600;
    const itens = [...root.querySelectorAll('[data-alvo]')];
    function contar() {
      const t0 = performance.now();
      (function quadro(t) {
        const k = Math.min(1, (t - t0) / DURACAO), e = 1 - Math.pow(1 - k, 3);
        itens.forEach((el) => {
          const casas = +(el.dataset.casas || 0);
          const v = (+el.dataset.alvo) * e;
          el.textContent = (el.dataset.antes || '') + v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }) + (el.dataset.depois || '');
        });
        if (k < 1) requestAnimationFrame(quadro);
      })(t0);
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    new IntersectionObserver((it, o) => { if (it[0].isIntersecting) { contar(); o.disconnect(); } }, { threshold: 0.5 }).observe(root);
  }
document.querySelectorAll('.fx-conta').forEach(contador);
</script>
```

## E30 Cartão holográfico 3D

**O que é:** Um cartão que inclina em 3D seguindo o mouse ou o dedo, com reflexo de luz e um brilho arco-íris de cartão colecionável.

**Quando usar:** Cartão fidelidade, plano premium, ingresso, cartão de membro, produto em destaque.

**No celular:** Arraste o dedo sobre o cartão. Quando solta, ele volta macio para o lugar. Com movimento reduzido, não inclina.

**Visto em:** Podpah Funkbol (adesivo holográfico) + inclinação 3D

**Como variar:**
- Mude INCLINACAO (graus máximos).
- Troque o arco-íris por dourado: gradiente entre #f6cf82 e #fff6d8.
- Coloque o logo do cliente no conteúdo.
- Use em vários cartões: o JS liga todos.

```html
<!-- E30 Cartão holográfico 3D
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-holo">
  <div class="fx-holo__cartao" tabindex="0">
    <div class="fx-holo__conteudo"><small>Cartão fidelidade</small><strong>Sorriso<br>Premium</strong><span>Nº 0042 · desde 2026</span></div>
    <div class="fx-holo__arco"></div>
    <div class="fx-holo__brilho"></div>
  </div>
</div>

<style>
.fx-holo{display:grid;place-items:center;padding:28px 16px;perspective:900px}
.fx-holo__cartao{--rx:0deg;--ry:0deg;--gx:50%;--gy:50%;position:relative;width:min(320px,90%);aspect-ratio:1.586;border-radius:18px;overflow:hidden;transform:rotateX(var(--rx)) rotateY(var(--ry));transition:transform .5s cubic-bezier(.22,1,.36,1);background:linear-gradient(135deg,#1b1f2a,#3a2f5c 55%,#14161a);color:#fff;box-shadow:0 20px 40px rgba(0,0,0,.35);touch-action:pan-y;font-family:system-ui,sans-serif}
.fx-holo__cartao.is-ativo{transition:transform .08s linear}
.fx-holo__conteudo{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:20px}
.fx-holo__conteudo strong{font-size:30px;line-height:1}
.fx-holo__conteudo small,.fx-holo__conteudo span{font-size:13px;opacity:.8}
.fx-holo__arco{position:absolute;inset:0;background:repeating-linear-gradient(115deg,#ff6b9a 0%,#ffd36b 8%,#6bffb5 16%,#6bc8ff 24%,#c46bff 32%,#ff6b9a 40%);background-size:300% 300%;background-position:var(--gx) var(--gy);mix-blend-mode:color-dodge;opacity:.35;pointer-events:none}
.fx-holo__brilho{position:absolute;inset:0;background:radial-gradient(circle at var(--gx) var(--gy),rgba(255,255,255,.55),transparent 45%);mix-blend-mode:overlay;pointer-events:none}
.fx-holo__cartao:focus-visible{outline:3px solid #c46bff;outline-offset:4px}
</style>

<script>
function holografico(root) {
    const INCLINACAO = 14;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    root.querySelectorAll('.fx-holo__cartao').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.classList.add('is-ativo');
        c.style.setProperty('--ry', ((x - 0.5) * INCLINACAO * 2).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((0.5 - y) * INCLINACAO * 2).toFixed(2) + 'deg');
        c.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        c.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      });
      const voltar = () => { c.classList.remove('is-ativo'); ['--rx', '--ry'].forEach((v) => c.style.setProperty(v, '0deg')); c.style.setProperty('--gx', '50%'); c.style.setProperty('--gy', '50%'); };
      c.addEventListener('pointerleave', voltar);
      c.addEventListener('pointercancel', voltar);
      c.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') voltar(); });
    });
  }
document.querySelectorAll('.fx-holo').forEach(holografico);
</script>
```

## E32 Botão magnético

**O que é:** O botão é "puxado" na direção do mouse quando ele chega perto, e o texto anda um pouco menos que o fundo. No clique sai uma onda do ponto tocado.

**Quando usar:** CTA principal (Agendar, Comprar, Falar no WhatsApp). Um por tela.

**No celular:** No celular não há mouse: o botão fica parado e só a onda do toque aparece. Sem custo.

**Visto em:** Avocado, sites de agência; onda do Offy

**Como variar:**
- Mude ALCANCE (px) e FORCA (0 a 1).
- Troque a cor da onda em .fx-mag__onda.
- Combine com o E16 (onda contínua) para chamar mais atenção.

```html
<!-- E32 Botão magnético
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-mag">
  <button class="fx-mag__btn" type="button"><span>Agendar avaliação</span></button>
</div>

<style>
.fx-mag{display:grid;place-items:center;padding:48px 16px}
.fx-mag__btn{position:relative;overflow:hidden;min-height:56px;padding:0 30px;border:0;border-radius:999px;background:#14161a;color:#fff;font:700 17px system-ui,sans-serif;cursor:pointer;transition:transform .5s cubic-bezier(.22,1,.36,1)}
.fx-mag__btn span{position:relative;display:inline-block;transition:transform .5s cubic-bezier(.22,1,.36,1)}
.fx-mag__btn:focus-visible{outline:3px solid #0b5d63;outline-offset:4px}
.fx-mag__onda{position:absolute;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;background:rgba(255,255,255,.45);transform:scale(0);animation:fxMagOnda .7s ease-out forwards;pointer-events:none}
@keyframes fxMagOnda{to{transform:scale(18);opacity:0}}
</style>

<script>
function magnetico(root) {
    const ALCANCE = 120, FORCA = 0.35;
    const btn = root.querySelector('.fx-mag__btn'), txt = btn.querySelector('span');
    const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.addEventListener('pointermove', (e) => {
      if (parado || e.pointerType !== 'mouse') return;
      const r = btn.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const perto = Math.hypot(dx, dy) < ALCANCE + r.width / 2;
      btn.style.transform = perto ? `translate(${dx * FORCA}px,${dy * FORCA}px)` : '';
      txt.style.transform = perto ? `translate(${dx * FORCA * 0.4}px,${dy * FORCA * 0.4}px)` : '';
    });
    root.addEventListener('pointerleave', () => { btn.style.transform = txt.style.transform = ''; });
    btn.addEventListener('click', (e) => {
      const r = btn.getBoundingClientRect(), o = document.createElement('i');
      o.className = 'fx-mag__onda';
      o.style.left = (e.clientX ? e.clientX - r.left : r.width / 2) + 'px';
      o.style.top = (e.clientY ? e.clientY - r.top : r.height / 2) + 'px';
      btn.appendChild(o); setTimeout(() => o.remove(), 800);
    });
  }
document.querySelectorAll('.fx-mag').forEach(magnetico);
</script>
```

## E10 Faixa infinita que acelera com a rolagem

**O que é:** Uma faixa de serviços que corre sem parar, acelera quando a pessoa rola a página e freia macio quando o mouse ou o dedo para em cima.

**Quando usar:** No meio da página, entre seções, com os serviços ou as cidades atendidas. (O cliente aprovou a faixa no meio da página.)

**No celular:** Pausa sozinha fora da tela. Só transform, então é leve.

**Visto em:** Viaturbo (acelera e freia), Avocado e Offy (CSS)

**Como variar:**
- Mude VELOCIDADE (px por quadro).
- Inverta a direção com VELOCIDADE negativa.
- Troque os textos por logos <img>.
- Duas faixas em sentidos opostos, uma em cima da outra, ficam ótimas.

```html
<!-- E10 Faixa infinita que acelera com a rolagem
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-faixa" aria-label="Implante, lentes, clareamento, ortodontia, prótese, limpeza">
  <div class="fx-faixa__trilho" aria-hidden="true">
    <span>Implante</span><span>Lentes</span><span>Clareamento</span><span>Ortodontia</span><span>Prótese</span><span>Limpeza</span>
  </div>
</div>

<style>
.fx-faixa{overflow:hidden;padding:22px 0;background:#14161a;color:#fff;-webkit-mask:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.fx-faixa__trilho{display:flex;width:max-content;will-change:transform}
.fx-faixa__trilho span{display:flex;align-items:center;gap:28px;padding-right:28px;font:800 clamp(26px,5vw,42px)/1 system-ui,sans-serif;white-space:nowrap;text-transform:uppercase;letter-spacing:-.01em}
.fx-faixa__trilho span::after{content:"";width:12px;height:12px;border-radius:50%;background:#ffd400}
</style>

<script>
function faixa(root) {
    const trilho = root.querySelector('.fx-faixa__trilho');
    trilho.innerHTML += trilho.innerHTML;            // duplica para emendar sem buraco
    const VELOCIDADE = 0.8;
    let x = 0, vel = VELOCIDADE, alvo = VELOCIDADE, extra = 0, ultimoY = scrollY, visivel = true, raf = 0;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    root.addEventListener('pointerenter', () => (alvo = 0));
    root.addEventListener('pointerleave', () => (alvo = VELOCIDADE));
    addEventListener('scroll', () => { extra = Math.min(12, extra + Math.abs(scrollY - ultimoY) * 0.15); ultimoY = scrollY; }, { passive: true });
    function quadro() {
      vel += (alvo - vel) * 0.06; extra *= 0.92;
      x -= vel + extra;
      const metade = trilho.scrollWidth / 2;
      if (-x >= metade) x += metade;
      trilho.style.transform = `translate3d(${x}px,0,0)`;
      raf = visivel ? requestAnimationFrame(quadro) : 0;
    }
    new IntersectionObserver((it) => { visivel = it[0].isIntersecting; if (visivel && !raf) raf = requestAnimationFrame(quadro); }).observe(root);
  }
document.querySelectorAll('.fx-faixa').forEach(faixa);
</script>
```

## E35 Fitas de aviso cruzadas

**O que é:** Duas fitas listradas de amarelo e preto cruzando a tela em sentidos opostos, como fita de "cuidado". Chama atenção para uma oferta ou evento.

**Quando usar:** Promoção, evento, inauguração, "últimas vagas". Combina com marcas jovens; evite em marcas sóbrias.

**No celular:** Só CSS. As fitas ficam mais finas no celular automaticamente (clamp).

**Visto em:** Podpah Funkbol

**Como variar:**
- Troque o amarelo pela cor da marca.
- Mude o ângulo (-5deg e 4deg).
- Mude a duração (18s) para correr mais rápido.

```html
<!-- E35 Fitas de aviso cruzadas (enfeite curto. Para a faixa de serviços do site, use templates/modulos/faixa-viva.js)
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-fita" aria-label="Avaliação grátis, só este mês">
  <div class="fx-fita__faixa um" aria-hidden="true"><div><span>Avaliação grátis • Só este mês • Avaliação grátis • Só este mês • </span><span>Avaliação grátis • Só este mês • Avaliação grátis • Só este mês • </span></div></div>
  <div class="fx-fita__faixa dois" aria-hidden="true"><div><span>Últimas vagas • Agende hoje • Últimas vagas • Agende hoje • </span><span>Últimas vagas • Agende hoje • Últimas vagas • Agende hoje • </span></div></div>
</div>

<style>
.fx-fita{position:relative;height:230px;overflow:hidden;display:grid;place-items:center}
.fx-fita__faixa{position:absolute;left:-10%;right:-10%;padding:12px 0;background:#ffd400;color:#14161a;border-block:8px solid transparent;border-image:repeating-linear-gradient(45deg,#14161a 0 12px,#ffd400 12px 24px) 8;font:900 clamp(16px,3.4vw,24px)/1 system-ui,sans-serif;text-transform:uppercase;white-space:nowrap;box-shadow:0 8px 20px rgba(0,0,0,.25)}
.fx-fita__faixa>div{display:flex;width:max-content;animation:fxFita 18s linear infinite}
.fx-fita__faixa span{padding-right:.5em}
.fx-fita__faixa.um{transform:rotate(-5deg)}
.fx-fita__faixa.dois{transform:rotate(4deg);background:#14161a;color:#ffd400}
.fx-fita__faixa.dois>div{animation-direction:reverse}
@keyframes fxFita{to{transform:translateX(-50%)}}
@media (prefers-reduced-motion: reduce){.fx-fita__faixa>div{animation:none}}
</style>
```

## E40 Selo girando com texto em círculo

**O que é:** Um selo redondo com o texto escrito em círculo, girando devagar, com uma seta no meio. Vira um botão charmoso de "agendar" ou "role para baixo".

**Quando usar:** Canto do hero, perto do CTA, ou como "role para ver mais". Clássico de site de agência.

**No celular:** Só CSS e SVG. Para no hover e respeita movimento reduzido.

**Visto em:** Avocado e sites de agência

**Como variar:**
- Troque o texto dentro do <textPath>.
- Mude o tamanho em width.
- Troque a seta por um ícone do WhatsApp (SVG).
- Mude 14s para girar mais rápido.

```html
<!-- E40 Selo girando com texto em círculo
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-selo">
  <a class="fx-selo__link" href="#agendar" aria-label="Agendar avaliação">
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <defs><path id="fxSeloCirc" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0"/></defs>
      <g class="fx-selo__giro"><text textLength="458" lengthAdjust="spacing"><textPath href="#fxSeloCirc">AGENDE SUA AVALIAÇÃO • AGENDE SUA AVALIAÇÃO • </textPath></text></g>
      <circle cx="100" cy="100" r="44"/>
      <path class="fx-selo__seta" d="M86 114 L114 86 M94 86 H114 V106"/>
    </svg>
  </a>
</div>

<style>
.fx-selo{display:grid;place-items:center;padding:24px 16px}
.fx-selo__link{display:block;width:min(180px,50vw);border-radius:50%;color:#14161a}
.fx-selo__link svg{display:block;width:100%;height:auto;overflow:visible}
.fx-selo__giro{transform-origin:100px 100px;animation:fxSelo 14s linear infinite}
.fx-selo text{font:800 14px system-ui,sans-serif;letter-spacing:1px;fill:currentColor}
.fx-selo circle{fill:#ffd400;transition:transform .4s cubic-bezier(.22,1,.36,1);transform-origin:100px 100px}
.fx-selo__seta{fill:none;stroke:#14161a;stroke-width:6;stroke-linecap:round;stroke-linejoin:round}
.fx-selo__link:hover .fx-selo__giro{animation-play-state:paused}
.fx-selo__link:hover circle{transform:scale(1.12)}
.fx-selo__link:focus-visible{outline:3px solid #0b5d63;outline-offset:4px}
@keyframes fxSelo{to{transform:rotate(1turn)}}
@media (prefers-reduced-motion: reduce){.fx-selo__giro{animation:none}}
</style>
```

## E36 Confete no clique

**O que é:** Uma explosão de confete saindo do botão quando a pessoa conclui uma ação (agendou, enviou, ganhou).

**Quando usar:** Depois de uma ação feita: formulário enviado, cupom resgatado, raspadinha revelada. Nunca no carregamento.

**No celular:** Um canvas temporário que some depois de 2 segundos. Com movimento reduzido, só mostra a mensagem.

**Visto em:** Offy e Podpah (comemoração)

**Como variar:**
- Mude QUANTOS (pedaços) e CORES.
- Troque fillRect por arc para confete redondo.
- Chame confete(x, y) de qualquer lugar do seu código.

```html
<!-- E36 Confete no clique
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-conf">
  <button class="fx-conf__btn" type="button">Confirmar agendamento</button>
  <p class="fx-conf__msg" aria-live="polite"></p>
</div>

<style>
.fx-conf{position:relative;display:grid;place-items:center;gap:12px;min-height:220px;padding:24px 16px;overflow:hidden;font-family:system-ui,sans-serif}
.fx-conf__btn{min-height:52px;padding:0 26px;border:0;border-radius:999px;background:#0b5d63;color:#fff;font:700 16px system-ui,sans-serif;cursor:pointer}
.fx-conf__btn:focus-visible{outline:3px solid #14161a;outline-offset:4px}
.fx-conf__msg{margin:0;min-height:1.4em;font-weight:600}
.fx-conf canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
</style>

<script>
function confeteBotao(root) {
    const QUANTOS = 140, CORES = ['#ff3d6e', '#ffd400', '#0b5d63', '#7c4dff', '#14161a'];
    const btn = root.querySelector('.fx-conf__btn'), msg = root.querySelector('.fx-conf__msg');
    function confete(x, y) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const cv = document.createElement('canvas'), w = root.clientWidth, h = root.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = w * dpr; cv.height = h * dpr; root.appendChild(cv);
      const k = cv.getContext('2d'); k.scale(dpr, dpr);
      const ps = Array.from({ length: QUANTOS }, () => { const a = -Math.PI / 2 + (Math.random() - .5) * 1.8, v = 6 + Math.random() * 8;
        return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - .5) * .35, s: 6 + Math.random() * 6, c: CORES[Math.random() * CORES.length | 0] }; });
      const t0 = performance.now();
      (function quadro(t) {
        k.clearRect(0, 0, w, h);
        ps.forEach((p) => { p.vy += .28; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
          k.save(); k.translate(p.x, p.y); k.rotate(p.r); k.fillStyle = p.c; k.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); k.restore(); });
        if (t - t0 < 2200) requestAnimationFrame(quadro); else cv.remove();
      })(t0);
    }
    btn.addEventListener('click', () => {
      const r = btn.getBoundingClientRect(), b = root.getBoundingClientRect();
      confete(r.left - b.left + r.width / 2, r.top - b.top + r.height / 2);
      msg.textContent = 'Pronto! Te chamamos no WhatsApp para confirmar.';
    });
  }
document.querySelectorAll('.fx-conf').forEach(confeteBotao);
</script>
```

## E37 Perguntas que abrem macio

**O que é:** Perguntas frequentes que abrem e fecham com altura animada de verdade (sem pulo), uma por vez, com o sinal de + virando ×.

**Quando usar:** FAQ de qualquer site. Coloque o link do WhatsApp na última resposta.

**No celular:** Botões de 44px de altura, acessíveis por teclado (aria-expanded).

**Visto em:** Swaparoo, Offy; técnica grid-template-rows 0fr → 1fr

**Como variar:**
- Tire o "uma por vez" apagando o forEach que fecha as outras.
- Troque o + por uma seta girando 180°.
- Mude a duração .4s.

```html
<!-- E37 Perguntas que abrem macio
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-faq">
  <div class="fx-faq__item"><button type="button" aria-expanded="false">Dói colocar implante?<i></i></button><div class="fx-faq__resp"><div><p>O procedimento é feito com anestesia local. Depois, o desconforto costuma ser leve e passa em poucos dias.</p></div></div></div>
  <div class="fx-faq__item"><button type="button" aria-expanded="false">Quanto tempo dura uma lente?<i></i></button><div class="fx-faq__resp"><div><p>Com cuidado e revisões, as lentes de porcelana duram muitos anos. A avaliação explica o seu caso.</p></div></div></div>
  <div class="fx-faq__item"><button type="button" aria-expanded="false">Ainda tenho dúvidas<i></i></button><div class="fx-faq__resp"><div><p>Chame a nossa equipe no WhatsApp e tire todas as dúvidas.</p></div></div></div>
</div>

<style>
.fx-faq{display:grid;gap:8px;padding:20px 16px;max-width:560px;margin:0 auto;font-family:system-ui,sans-serif}
.fx-faq__item{border-radius:14px;background:rgba(127,127,127,.1)}
.fx-faq__item button{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;min-height:56px;padding:12px 18px;border:0;background:none;color:inherit;font:600 16px system-ui,sans-serif;text-align:left;cursor:pointer;border-radius:14px}
.fx-faq__item button:focus-visible{outline:3px solid #0b5d63}
.fx-faq__item i{position:relative;flex:none;width:16px;height:16px;transition:transform .4s cubic-bezier(.22,1,.36,1)}
.fx-faq__item i::before,.fx-faq__item i::after{content:"";position:absolute;inset:7px 0;background:currentColor;border-radius:2px}
.fx-faq__item i::after{transform:rotate(90deg)}
.fx-faq__item button[aria-expanded=true] i{transform:rotate(45deg)}
.fx-faq__resp{display:grid;grid-template-rows:0fr;transition:grid-template-rows .4s cubic-bezier(.22,1,.36,1)}
.fx-faq__resp>div{overflow:hidden}
.fx-faq__resp p{margin:0;padding:0 18px 16px;opacity:.85;line-height:1.5}
.fx-faq__item.is-aberto .fx-faq__resp{grid-template-rows:1fr}
</style>

<script>
function faq(root) {
    const itens = [...root.querySelectorAll('.fx-faq__item')];
    itens.forEach((it) => it.querySelector('button').addEventListener('click', () => {
      const abrir = !it.classList.contains('is-aberto');
      itens.forEach((o) => { o.classList.remove('is-aberto'); o.querySelector('button').setAttribute('aria-expanded', 'false'); });
      it.classList.toggle('is-aberto', abrir);
      it.querySelector('button').setAttribute('aria-expanded', abrir);
    }));
  }
document.querySelectorAll('.fx-faq').forEach(faq);
</script>
```

## E38 Galeria arrastável com encaixe

**O que é:** Uma fileira de cartões que a pessoa arrasta para o lado e que sempre encaixa certinho num cartão, com setas e bolinhas mostrando onde está.

**Quando usar:** Serviços, depoimentos, fotos do espaço, equipe. Melhor que carrossel automático, que ninguém lê.

**No celular:** Usa a rolagem nativa do celular: é a forma mais leve e macia possível. No PC dá para arrastar com o mouse.

**Visto em:** Swaparoo, Offy; rolagem nativa com scroll-snap

**Como variar:**
- Mude a largura do cartão (78% no celular, 300px no PC).
- Troque os cartões coloridos por fotos.
- Tire as bolinhas se tiver mais de 8 cartões.

```html
<!-- E38 Galeria arrastável com encaixe
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-gal">
  <ul class="fx-gal__trilho" tabindex="0" aria-label="Tratamentos">
    <li style="--c:#0b5d63">Implante</li><li style="--c:#7c4dff">Lentes</li><li style="--c:#ff3d6e">Clareamento</li>
    <li style="--c:#14161a">Ortodontia</li><li style="--c:#ff9f1c">Prótese</li><li style="--c:#2bb3a3">Limpeza</li>
  </ul>
  <div class="fx-gal__nav">
    <button type="button" class="ant" aria-label="Anterior">‹</button>
    <div class="fx-gal__pontos" aria-hidden="true"></div>
    <button type="button" class="prox" aria-label="Próximo">›</button>
  </div>
</div>

<style>
.fx-gal{padding:20px 0;font-family:system-ui,sans-serif}
.fx-gal__trilho{display:flex;gap:12px;margin:0;padding:4px 16px;list-style:none;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:0 16px;scrollbar-width:none;cursor:grab}
.fx-gal__trilho::-webkit-scrollbar{display:none}
.fx-gal__trilho.is-arrastando{scroll-snap-type:none;cursor:grabbing;user-select:none}
.fx-gal__trilho li{flex:0 0 min(78%,300px);aspect-ratio:4/5;scroll-snap-align:start;display:flex;align-items:flex-end;padding:18px;border-radius:18px;background:linear-gradient(160deg,color-mix(in srgb,var(--c) 70%,#fff),var(--c));color:#fff;font:800 26px/1 system-ui,sans-serif}
.fx-gal__trilho:focus-visible{outline:3px solid #0b5d63;outline-offset:-3px}
.fx-gal__nav{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:14px}
.fx-gal__nav button{width:44px;height:44px;border-radius:50%;border:1px solid currentColor;background:none;color:inherit;font-size:24px;line-height:1;cursor:pointer}
.fx-gal__pontos{display:flex;gap:6px}
.fx-gal__pontos i{width:8px;height:8px;border-radius:999px;background:currentColor;opacity:.25;transition:width .3s,opacity .3s}
.fx-gal__pontos i.on{width:22px;opacity:1}
</style>

<script>
function galeria(root) {
    const t = root.querySelector('.fx-gal__trilho'), itens = [...t.children], pontos = root.querySelector('.fx-gal__pontos');
    pontos.innerHTML = itens.map(() => '<i></i>').join('');
    const bolas = [...pontos.children];
    const passo = () => itens[0].offsetWidth + 12;
    const atual = () => Math.round(t.scrollLeft / passo());
    const ir = (i) => t.scrollTo({ left: Math.max(0, Math.min(itens.length - 1, i)) * passo(), behavior: 'smooth' });
    const marcar = () => bolas.forEach((b, i) => b.classList.toggle('on', i === Math.min(itens.length - 1, atual())));
    t.addEventListener('scroll', () => requestAnimationFrame(marcar), { passive: true });
    root.querySelector('.ant').addEventListener('click', () => ir(atual() - 1));
    root.querySelector('.prox').addEventListener('click', () => ir(atual() + 1));
    t.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); ir(atual() + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); ir(atual() - 1); } });
    // arrastar com o mouse no PC (no celular a rolagem nativa já resolve)
    let ini = null;
    t.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; ini = { x: e.clientX, s: t.scrollLeft }; t.classList.add('is-arrastando'); t.setPointerCapture(e.pointerId); });
    t.addEventListener('pointermove', (e) => { if (ini) t.scrollLeft = ini.s - (e.clientX - ini.x); });
    const soltar = () => { if (!ini) return; ini = null; t.classList.remove('is-arrastando'); ir(atual()); };
    t.addEventListener('pointerup', soltar); t.addEventListener('pointercancel', soltar);
    marcar();
  }
document.querySelectorAll('.fx-gal').forEach(galeria);
</script>
```

## E39 Contagem regressiva da oferta

**O que é:** Um relógio que conta as horas, minutos e segundos até a oferta acabar (no exemplo, até a meia-noite de hoje), com os números trocando com um pequeno salto.

**Quando usar:** Condição especial com prazo real, evento com data, inscrição que fecha. Use só com prazo verdadeiro.

**No celular:** Atualiza uma vez por segundo, custo quase zero.

**Visto em:** Offy (leilões com tempo)

**Como variar:**
- Troque o fim: new Date(2026, 11, 31, 23, 59, 59) para uma data fixa (mês começa em 0).
- Adicione dias com Math.floor(resto / 86400000).
- Mude o texto quando acabar.

```html
<!-- E39 Contagem regressiva da oferta
     HTML: cole onde o efeito deve aparecer. CSS: no seu arquivo de estilo. JS: antes de </body>. -->
<div class="fx-tempo">
  <p>A condição especial termina em</p>
  <div class="fx-tempo__caixas" role="timer" aria-live="off">
    <div><strong data-u="h">00</strong><span>horas</span></div>
    <div><strong data-u="m">00</strong><span>min</span></div>
    <div><strong data-u="s">00</strong><span>seg</span></div>
  </div>
</div>

<style>
.fx-tempo{display:grid;justify-items:center;gap:12px;padding:24px 16px;font-family:system-ui,sans-serif;text-align:center}
.fx-tempo p{margin:0;font-weight:600}
.fx-tempo__caixas{display:flex;gap:10px}
.fx-tempo__caixas div{display:grid;gap:4px;min-width:78px;padding:14px 8px;border-radius:14px;background:#14161a;color:#fff}
.fx-tempo__caixas strong{display:block;font:800 36px/1 system-ui,sans-serif;font-variant-numeric:tabular-nums}
.fx-tempo__caixas strong.pula{animation:fxTempo .35s cubic-bezier(.22,1,.36,1)}
.fx-tempo__caixas span{font-size:12px;opacity:.7}
@keyframes fxTempo{from{transform:translateY(-35%);opacity:.2}}
@media (prefers-reduced-motion: reduce){.fx-tempo__caixas strong.pula{animation:none}}
</style>

<script>
function contagem(root) {
    const campos = { h: root.querySelector('[data-u=h]'), m: root.querySelector('[data-u=m]'), s: root.querySelector('[data-u=s]') };
    function fimDeHoje() { const d = new Date(); d.setHours(23, 59, 59, 999); return d; }
    let fim = fimDeHoje();
    function tic() {
      let resto = fim - new Date();
      if (resto <= 0) { fim = fimDeHoje(); if (fim - new Date() <= 0) fim.setDate(fim.getDate() + 1); resto = fim - new Date(); }
      const v = { h: Math.floor(resto / 3600000), m: Math.floor(resto / 60000) % 60, s: Math.floor(resto / 1000) % 60 };
      for (const u in v) {
        const txt = String(v[u]).padStart(2, '0');
        if (campos[u].textContent !== txt) { campos[u].textContent = txt; campos[u].classList.remove('pula'); void campos[u].offsetWidth; campos[u].classList.add('pula'); }
      }
    }
    tic(); setInterval(tic, 1000);
  }
document.querySelectorAll('.fx-tempo').forEach(contagem);
</script>
```
