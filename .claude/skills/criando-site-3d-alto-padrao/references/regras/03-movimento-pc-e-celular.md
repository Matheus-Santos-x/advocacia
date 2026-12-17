# Regra 03: movimento, 3D e acabamento que funcionam igual no PC e no celular

Vale para TODO site com animação, 3D, faixa, formulário ou card com botão.
Detalhes e código: `references/regras-pc-e-celular.md`.
Módulos prontos e testados: `templates/modulos/`.
**Copie os módulos, não reescreva.**

O F12 do PC não mostra os problemas do celular. O que fica lindo no PC fica duro, cortado ou parado no
Android de verdade se estas regras não forem seguidas.

## Nunca faça
1. **Desligar os efeitos de scroll com "reduzir movimento".** Muitos Android ligam isso sozinhos na economia
   de bateria, e o site parece quebrado.
   - Corte só a decoração que anda sozinha: entrada automática do título, partículas, transições.
   - Mantenha tudo o que segue o scroll.
   - Acalme o objeto 3D (× 0,4 a 0,6), mas não pare.
2. **Ligar efeito direto em `window.scrollY` no celular.** Fica duro: segue o dedo e para seco.
   Use `scroll-suave.js`. Lenis sempre com `syncTouch: false`.
3. **Usar `lerp`/`damp` na câmera e no objeto 3D.** Dá tranco no início. Use a mola de `mola.js`.
   Toda suavização é por tempo (`1 - exp(-k*dt)`), nunca por quadro.
4. **Usar `filter: blur()` em texto animado no celular**, ou `will-change` em cada palavra.
   Use `revelar-palavras.js` (blur só no PC).
5. **Fazer faixa (marquee) com `@keyframes`.** Ela para no Android e não reage ao dedo.
   Use `faixa-viva.js`: roda sempre, acelera ao descer, volta ao subir.
6. **Usar `<select>` com a lista nativa.** Use `seletor-proprio.js` + `.css` (ou `react/SeletorProprio.jsx`)
   na paleta do site.
7. **Encostar o botão na informação que a pessoa precisa ler para decidir.**
   - Mínimo de **40px** entre o último item ou parágrafo e o botão.
   - Em card com `margin-top: auto`, ponha também `padding-top: 40px` no bloco do botão.
8. **Usar `window.innerHeight` ou ancorar o hero pelo fundo de `100svh`** quando o canvas é `100lvh`.
   Ancore pelo topo, em `lvh` (Chrome e Brave ficam iguais).
9. **Pôr degradê ou fade por cima da cena 3D** para ler o texto. Quem dá espaço ao texto é a câmera.
10. **Usar grid de formulário com `1fr` simples.** Use `minmax(0, 1fr)` (texto longo vaza a tela no celular).

## Sempre faça (PC × celular)
| Assunto | PC | Celular |
|---|---|---|
| Scroll dos efeitos | Lenis (já suave) | `scroll-suave.js` (inércia só para as animações) |
| Seção presa com takes 3D | linha do tempo normal, 250svh | seguidor com **teto de velocidade** (`criarSeguidor`, 3,4 s), linha do tempo × 0,86 + respiro no fim, 300svh |
| Botão da seção presa | junto do texto | preso no pé da tela (`calc(100lvh - 100dvh + 12px)`) |
| Borrão de movimento | resolução cheia, MSAA 4 | 0,7 da resolução, sem MSAA |
| Sombra / DPR | 2048 / 2 | 1024 / 1,5, rebaixando sozinho (`qualidade-3d.js`) |
| Texto que se escreve | blur + subida | só opacidade + subida |
| Brilho que segue o mouse | `pointermove` | pelo scroll em `(hover: none)` |
| Margem lateral | do layout | **22px** de cada lado |
| Hero | layout normal | ancorado no topo: `padding-top: header + 38lvh` |

## Antes de dizer que terminou
- Playwright com `devices['Pixel 7']` + `reducedMotion: 'reduce'` + `?q=2`:
  - a faixa anda com a página parada;
  - os textos da seção presa se escrevem;
  - a câmera não salta (capturas em 150, 500, 900 e 1400 ms depois de um `scrollTo`).
- `scrollWidth === innerWidth` em 360, 390 e 412px, **com a lista do formulário aberta**.
- Respiro de ≥ 40px antes de cada botão de card.
- Hero com o objeto inteiro em Pixel 7, iPhone 13, 360×740 e 412×700.
- PC 1440×900 com `?q=3`. Nenhum erro no console. `node scripts/checar-entrega.mjs` com 0 erro(s).
