# Celular, desempenho, acessibilidade e verificação

## 1. Celular primeiro

| Item | Regra |
|---|---|
| Larguras de teste | 360, 390 (iPhone 13), 430 e 768 |
| Altura de tela | `100svh` em palcos presos; `100lvh` no canvas fixo; nunca `100vh` puro |
| Texto | Versão curta por capítulo (`bodyMobile`): 1 a 2 frases |
| 3D | Menor (`scale` 0.78–0.85), mais no centro (X entre −0.6 e 0.6), atrás do texto; texto em caixa com fundo/blur para ler |
| Pins | No máximo 4 telas de rolagem presa; desligar leque/cartas e empilhar |
| Toque | Alvo mínimo de 44×44 px; `touch-action: none` só em áreas de arrastar (360°, raspadinha) |
| Hover | Todo efeito de hover tem equivalente de toque ou não é essencial (`@media (hover: hover)`) |
| Lenis | `syncTouch: false` (padrão) |
| Botão fixo do WhatsApp | Canto inferior direito, 56 px, acima do blur gradual (`z-index` maior) |

Quebras:

```js
const mm = gsap.matchMedia();
mm.add({ isMobile: '(max-width: 899px)', isDesktop: '(min-width: 900px)', reduce: '(prefers-reduced-motion: reduce)' }, (ctx) => {
  const { isMobile, reduce } = ctx.conditions;
  // reduce: NÃO dê return. Pule só o que anda sozinho; o scrub continua (regras-pc-e-celular.md, regra 1)
  // cria as animações com valores diferentes para celular/PC
  // o GSAP desfaz tudo sozinho quando a condição muda
});
```

## 2. Orçamento de desempenho

| Métrica | Meta |
|---|---|
| LCP (maior elemento visível) | < 2.5 s em 4G |
| CLS (pulo de layout) | < 0.1 (reserve altura de imagens e do 3D) |
| INP (resposta ao toque) | < 200 ms |
| JS inicial | < 300 KB gz sem o Three; o Three e os GLB carregam depois do 1º paint |
| Imagens | WebP/AVIF; `loading="lazy"` abaixo da dobra; `width/height` sempre |
| Fontes | ≤ 2 famílias, só os pesos usados, `display=swap`, `preconnect` |
| Vídeo de fundo | ≤ 2 MB, `muted playsinline loop`, `poster` |

Truques:
- `import('three')` dinâmico depois do `load`: o texto aparece antes do 3D.
- `content-visibility: auto` nas seções longas lá de baixo (FAQ, rodapé).
- `will-change: transform` só durante a animação.
- Animar só `transform`, `opacity`, `filter` e `clip-path`. Nunca `top/left/width/height` em loop.

## 3. Acessibilidade mínima

- Contraste de 4.5:1 no texto e 3:1 em títulos grandes.
- `prefers-reduced-motion`: corte só o que anda sozinho (entrada automática, partículas, transições decorativas); o que segue o scroll continua (regra 1 de `regras-pc-e-celular.md`).
- Canvas 3D decorativo: `aria-hidden="true"`. A informação também está em texto.
- Texto quebrado em spans (paint-text, título linha a linha) tem `aria-label` com a frase inteira no pai.
- Foco visível em botões e links (`:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px }`).
- `alt` descritivo nas fotos de antes/depois e de produtos.

## 4. Verificação com Playwright (rodar antes de dizer "pronto")

Salve fora da pasta do projeto, por exemplo em `qa/shots.cjs`, e rode com `node qa/shots.cjs http://localhost:5173 saida`.

```js
const { chromium, devices } = require('playwright');
const fs = require('fs');
const [url, out = 'shots'] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [name, ctxOpts] of [['desk', { viewport: { width: 1440, height: 900 } }], ['mob', devices['iPhone 13']]]) {
    const ctx = await browser.newContext(ctxOpts), page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForTimeout(2500);
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    const vh = await page.evaluate(() => innerHeight);
    for (let i = 0, y = 0; y < h && i < 40; i++, y += vh * 0.9) {
      await page.mouse.wheel(0, i ? vh * 0.9 : 0);
      await page.waitForTimeout(900);
      await page.screenshot({ path: `${out}/${name}-${String(i).padStart(2, '0')}.png` });
    }
    console.log(name, errors.length ? 'ERROS:\n' + errors.join('\n') : 'sem erros');
    await ctx.close();
  }
  await browser.close();
})();
```

Depois de rodar, **olhe as imagens** (folha de contato) e confira:

| Verificar | Como |
|---|---|
| Sem erros | O script imprime `sem erros` nos dois aparelhos |
| Sem pulo no 1º scroll | Comparar `mob-00` e `mob-01`: o 3D deve ter andado pouco |
| 3D certo desde o início | Atrasar os GLB (`page.route('**/*.glb', r => setTimeout(() => r.continue(), 5000))`) e ver que nada provisório aparece |
| Nada cortado | O modelo e os títulos cabem em 390 px |
| CTA visível | O botão do WhatsApp aparece em todas as capturas do celular |
| Movimento reduzido | Repetir com `reducedMotion: 'reduce'` no `newContext`: tudo legível |

Para mostrar ao cliente sem gastar deploy: gere um HTML único com `vite-plugin-singlefile` (modelos em base64, texturas reduzidas) ou grave um vídeo da rolagem com `recordVideo` no `newContext` do Playwright.

## 5. Checklist final

- [ ] Ficha do projeto e roteiro de rolagem aprovados
- [ ] Tokens no `:root`; nenhum valor de cor solto
- [ ] Celular testado em 360 e 390; PC em 1440
- [ ] Zero erro de console
- [ ] Primeiro scroll sem pulo; 3D sem modelo provisório
- [ ] GLB comprimidos (meshopt), menos de 3 MB cada
- [ ] `prefers-reduced-motion` testado
- [ ] Imagens com `width/height` e `alt`
- [ ] CTA (WhatsApp/compra) em toda tela do celular
- [ ] Meta tags: `title`, `description`, `og:image`, `theme-color`, favicon
- [ ] Lighthouse no celular: desempenho ≥ 80, acessibilidade ≥ 90
