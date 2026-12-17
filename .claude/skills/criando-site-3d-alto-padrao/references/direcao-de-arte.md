# Direção de arte: tipografia, cor, espaço, camadas e movimento

## 1. Tokens primeiro (copie e ajuste)

Todo site estudado começa assim: as variáveis no `:root` e nada de valor solto no meio do CSS.

```css
:root {
  /* cor: 1 fundo, 1 texto, 1 destaque, 1-2 apoio */
  --bg: #060a12;  --surface: #0f172a;  --text: #f4f7fb;  --muted: #9aa7bd;
  --accent: #fb5610;  --accent-2: #ffdc21;
  --line: rgba(255,255,255,.12);  --glass: rgba(20,30,48,.45);
  --grad-brand: linear-gradient(90deg, var(--accent), var(--accent-2));

  /* tipo */
  --font-display: 'Michroma', sans-serif;
  --font-body: 'Poppins', system-ui, sans-serif;
  --fs-hero: clamp(2.4rem, 1rem + 6vw, 6.5rem);
  --fs-h2:   clamp(1.8rem, 1rem + 3.2vw, 3.6rem);
  --fs-body: clamp(1rem, .95rem + .2vw, 1.0625rem);   /* 16 a 17px */
  --fs-eyebrow: .78rem;

  /* espaço e forma */
  --container: 1180px;  --gutter: clamp(20px, 4vw, 48px);
  --section-y: clamp(90px, 10vw, 140px);
  --r-sm: 12px;  --r-lg: 20px;  --r-pill: 999px;

  /* movimento */
  --ease-out: cubic-bezier(.22, 1, .36, 1);     /* o easing de quase todos */
  --ease-rise: cubic-bezier(.2, .8, .2, 1);     /* Avocado */
  --t-fast: .18s;  --t-mid: .42s;  --t-slow: .72s;
}
```

No GSAP, o equivalente de `--ease-out` é `ease: 'expo.out'` ou `'power3.out'`. Num `scrub`, use `ease: 'none'`: quem dá a suavidade é o scrub.

## 2. Tipografia

Regras tiradas dos 9 sites:

| Elemento | Regra | Valores vistos |
|---|---|---|
| Título hero | Gigante, peso alto ou fonte "display"; tracking negativo | `clamp(3rem, 8.5vw, 6.6rem)` Podpah · `clamp(4rem, 1rem+5vw, 5.5rem)` Avocado · 8 a 12vw no café |
| Tracking do título | Negativo | −0.02em (Alphractal), −0.05em (Pinfer), −2px (Nature) |
| Line-height do título | Apertado | 0.9 a 1.15 |
| Eyebrow (etiqueta acima do título) | Pequena, MAIÚSCULA, tracking positivo, cor de destaque | 0.8rem, +0.08em a +0.14em |
| Texto corrido | 16 a 17px, 1.5 a 1.6, largura máx. 60ch, cor `--muted` | Alphractal 17px/1.55 |
| Números | `font-variant-numeric: tabular-nums` | Alphractal |
| Pares | 1 display + 1 neutra, ou 1 família só em pesos diferentes | ver `cardapio.md` F1 a F9 |

Truques de acabamento:
- **Palavra de destaque** com cor ou gradiente: `background: var(--grad-brand); -webkit-background-clip: text; color: transparent;`
- **Título em cartaz** (café): 3 linhas curtas centralizadas, cada uma com peso visual parecido, alternando 2 cores (`<em>` amarelo).
- **Logo/nome gigante no rodapé**, cortado na base, em cor quase igual ao fundo (Offy, Alphractal, Pinfer).

Carregamento das fontes:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Manrope:wght@400;600;800&display=swap" rel="stylesheet">
```

Carregue só os pesos usados. O Nature carrega 18 pesos × 3 famílias: é o exemplo do que não fazer.

## 3. Cor

- **Escuro premium:** fundo quase preto com um toque de azul (`#060a12`, `#0b0d14`), texto off-white (`#f4f7fb`), 1 destaque saturado. A luz vem de brilhos e gradientes, não de fundo claro.
- **Cartaz / produto:** cor chapada e saturada por cena (vermelho → branco → amarelo → marrom). O produto e o texto fazem o contraste.
- **Claro editorial:** creme/papel (`#f6f0e7`, `#fafaf9`) + tinta quase preta + 1 laranja ou azul forte.
- Contraste do texto: no mínimo 4.5:1 (texto normal) e 3:1 (título grande).
- Passar de seção escura para clara: fazer um **flash branco** (camada branca de opacidade 0 → 1 → some), como o Viaturbo depois do MacBook, ou um **crossfade** da cor de fundo, como o café.

## 4. Espaço

- Seções com `padding-block: var(--section-y)` (90 a 140px).
- Container de 1180 a 1304px e `gutter` lateral de 20 a 48px.
- Bento grid: `display: grid; grid-template-columns: repeat(12, 1fr); gap: 16px;` com cards ocupando 4, 6 ou 8 colunas.
- Em hero com 3D, deixe **40% da largura livre** para o objeto. O texto vai para um lado e o objeto para o outro (PC). No celular: texto embaixo, objeto em cima, ou o objeto atrás do texto com o texto em caixa de vidro.

## 5. Camadas (o "sanduíche" que dá profundidade)

Do fundo para a frente:

```text
z 0  fundo: cor chapada / gradiente / shader (aurora, linhas de luz) / grade 44px com máscara radial
z 1  partículas de longe (pequenas, nítidas, lentas)
z 2  TÍTULO GIGANTE
z 3  objeto / modelo 3D / produto  ← fica POR CIMA do título, cobrindo parte das letras
z 4  partículas de perto (grandes, blur 4-8px, rápidas)
z 5  UI: header de vidro, botão WhatsApp, blur gradual do rodapé
```

O objeto cobrir um pedaço do título é proposital (café: "FO[pacote]TE"). O olho completa a palavra e a cena ganha profundidade.

Grade de fundo (Viaturbo, seção Sobre):

```css
.grid-bg {
  background-image:
    linear-gradient(var(--line) 1px, transparent 1px),
    linear-gradient(90deg, var(--line) 1px, transparent 1px);
  background-size: 44px 44px;
  mask: radial-gradient(ellipse at center, #000 30%, transparent 75%);
}
```

Granulado (Alphractal, ~5%): um SVG `feTurbulence` como `background-image` numa camada com `opacity: .05; mix-blend-mode: overlay; pointer-events: none`.

## 6. Movimento: a linguagem

| Situação | Duração | Easing | Exemplo |
|---|---|---|---|
| Hover, foco | .18 a .3s | `--ease-out` | botão, card |
| Entrada de elemento | .7 a 1s | `expo.out` / `power3.out` | título subindo `yPercent: 110 → 0`, stagger .08 a .12 |
| Revelar com blur | 1s | `power3.out` | `y: 60, filter: blur(12px) → 0` |
| Scroll scrub | depende da rolagem | `none` + `scrub: .6 a 1` | pin, troca de cena |
| Loop ambiente | 6 a 60s | `linear` / `sine.inOut` yoyo | faixa (22 a 60s), flutuar (±5%, 3s) |
| Pulso de CTA | 1.5 a 2s | `ease-in-out` infinito | WhatsApp, ripple |

Princípios:
- **Cada cena tem um movimento principal.** O resto é ambiente, mais lento e mais sutil.
- **Entrar devagar, sair rápido.**
- **Nada se move sem motivo:** o movimento sempre mostra a história (o produto vai para a próxima etapa) ou responde ao usuário (hover, dedo, rolagem).
- **Stagger** entre itens de uma lista: .06 a .12s. Mais que isso parece lento.
