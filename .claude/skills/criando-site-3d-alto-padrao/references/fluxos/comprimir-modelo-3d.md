---
description: Deixa um modelo .glb do Tripo leve (computador e celular) sem perder a aparência
---

# Comprimir um modelo 3D (.glb)

Use quando receber um `.glb` (normalmente do Tripo, com 20 a 170 MB). O objetivo é chegar a cerca de 1 MB no computador e 0,5 MB no celular.

## Por que funciona

- O modelo original tem de 1 a 5 milhões de triângulos. Na tela, 60 a 180 mil triângulos ficam iguais, porque o relevo fino vem do normal map (a textura de relevo).
- As texturas vêm em 4096 px e em PNG (o normal map sozinho chega a 9 MB). Em WebP com 2048 px (computador) ou 1024 px (celular), a diferença não aparece.
- A compressão meshopt guarda a malha em bem menos bytes.

## Passos

1. Coloque o original numa pasta FORA do projeto (ex.: `modelos-originais/`), para ele nunca ir para o GitHub.

2. Veja o que tem dentro (triângulos e texturas):
```bash
npx @gltf-transform/cli inspect modelos-originais/lentes.glb
```

3. Versão do computador:
```bash
npx @gltf-transform/cli optimize modelos-originais/lentes.glb public/models/lentes.glb --compress meshopt --texture-compress webp --texture-size 2048 --simplify-ratio 0.08 --simplify-error 0.0004 --join false --instance false --flatten false
```

4. Versão do celular:
```bash
npx @gltf-transform/cli optimize modelos-originais/lentes.glb public/models/lentes-mobile.glb --compress meshopt --texture-compress webp --texture-size 1024 --simplify-ratio 0.04 --simplify-error 0.0006 --join false --instance false --flatten false
```

5. Confira o tamanho. Metas: computador até 1,5 MB, celular até 0,7 MB, e nenhum arquivo acima de 25 MiB.
   - Se ainda estiver grande: diminua o `--simplify-ratio` (0.08 → 0.05).
   - Se perder detalhe na borda do modelo: aumente o `--simplify-ratio` ou diminua o `--simplify-error`.

6. Confira o resultado com `inspect`. Precisa ter `NORMAL` nos atributos. Sem normais o modelo fica facetado.

7. Abra o site e compare foto de tela antes e depois, no computador e no celular, no capítulo desse modelo. Confira também a cor: o modelo não pode ficar cinza ou transparente.

8. Ajuste no site, se precisar:
   - `fitSize` do modelo (tamanho em que ele é encaixado) em `src/data/`;
   - posição no computador e no celular, para não cortar na borda da tela.

## Tirar pedaços de um modelo

Quando o cliente pedir para tirar uma parte (ex.: as "caudas" no fundo de um arco de lentes):
- Os modelos do Tripo costumam ser feitos de várias peças separadas (cada dente é uma peça). Dá para separar as peças, encontrar as que estão na região marcada pelo cliente e apagar só essas.
- Faça isso no original e só depois comprima.
- Se não conseguir com segurança, diga ao dono e peça para fazer no Claude Code. Não apague partes no chute.

## Nunca

- Enviar o original pesado para o GitHub.
- Usar `--texture-compress false` com textura de 4096 px no celular.
- Entregar um modelo sem comparar antes e depois.
