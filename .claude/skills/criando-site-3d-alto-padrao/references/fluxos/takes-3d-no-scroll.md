---
description: Seção 3D presa no scroll - close numa parte do modelo, textos que se escrevem com blur, objeto inteiro e card que cobre o 3D
---

# /takes-3d-no-scroll

**Antes de começar:** siga a regra `03-movimento-pc-e-celular` e use os módulos de
`templates/modulos/`. No celular: seguidor com teto de velocidade
(`mola.js` → `criarSeguidor`, 3,4 s), linha do tempo × 0,86 com respiro no fim, seção com 300svh, textos sem blur,
botão preso no pé da tela, borrão a 0,7 sem MSAA. Com "reduzir movimento", tudo isso continua.

Leia antes: `references/takes-3d-no-scroll.md`.

1. **Perguntar ao usuário (se ainda não disse):**
   - Qual objeto 3D e qual parte é o close (take 1). Abra o GLB e liste os nomes dos nós para ele escolher.
   - Texto A (4 linhas), texto B (4 linhas), frase final e texto do botão.
   - O que o objeto faz no fim (equilibrar, girar, encaixar).
2. **Mostrar o roteiro dos takes** (tabela da seção 2 da referência) com os textos reais e esperar o "ok".
3. **Câmera:** adicionar `focus` nas poses e o alvo móvel na cena (seção 4.2). Medir o nó com `Box3` ao carregar.
4. **Seção presa:** componente com palavras `data-w`, linha do tempo `T`, `revealWords`, `segment` (seções 4.3 e 4.4).
5. **CSS:** sticky 250svh no PC e 270svh no celular, colunas de 280px no PC, A e B no mesmo lugar no celular, degradê atrás do texto, folha opaca que cobre (seção 4.5).
6. **Tirar da página** o conteúdo que foi para dentro do 3D (a página não pode ficar mais longa sem motivo). Cards em grade, não um por tela.
7. **Esconder** botão flutuante e desfoque do rodapé enquanto a seção estiver presa.
8. **Conferir** (seção 6): capturas no iPhone 13 e 1440x900 nos 10 pontos, com e sem `reducedMotion`, console sem erro, altura da página antes e depois.
9. Rodar `node scripts/checar-entrega.mjs`, `npm ci` e `npm run build`. Só então enviar ao GitHub.
