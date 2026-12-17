# Lições do site da clínica odontológica (erros reais e como evitar)

Este arquivo junta as regras usadas no Antigravity. Siga as duas partes em todo site novo.

## Parte 1: estrutura do repositório, dependências e publicação

Você está criando sites de alto padrão (React + Vite, com ou sem 3D) que vão para o GitHub e são publicados na Cloudflare. No site de uma clínica odontológica feito antes, o código chegou ao GitHub sem compilar. Esta regra existe para isso não se repetir. Siga tudo à risca e confira antes de dizer que terminou.

### Erros reais que aconteceram (não repita)

1. **Arquivos soltos na raiz.** O `index.html` carregava `/src/main.jsx` e o `App.jsx` importava `./data/chapters.js` e `./scene/DentalStageScene.js`, mas todos os arquivos estavam na raiz. Resultado: `Failed to resolve /src/main.jsx` e o build falhou.
2. **`package-lock.json` diferente do `package.json`.** O lock tinha vite 8 e three 0.187; o package.json pedia vite 7 e three 0.182. A Cloudflare roda `npm ci`, que recusa instalar: `npm ci can only install packages when your package.json and package-lock.json are in sync`.
3. **`.gitignore` com o nome `download`.** O arquivo foi salvo com o nome errado, então não funcionava.
4. **`README.txt` dos modelos fora da pasta** e a pasta `public/models/` nem existia.
5. **Mistura de Cloudflare Pages com Workers.** O README mandava publicar em Pages, mas o `wrangler.json` estava no formato de Workers. O dono tentou trocar para `.jsonc`, o que não muda nada.
6. **Modelos 3D de 70 a 170 MB.** A Cloudflare recusa qualquer arquivo acima de 25 MiB.

### Estrutura obrigatória (o projeto fica NA RAIZ do repositório)

```
.gitignore              ← exatamente este nome, com ponto
README.md
index.html              ← carrega /src/main.jsx
package.json
package-lock.json       ← sempre gerado pelo npm, nunca à mão
vite.config.js
wrangler.json           ← só se o projeto na Cloudflare for Workers
public/                 ← tudo que é servido como está, na raiz do site
  images/
  models/               ← .glb (computador) e -mobile.glb (celular)
  videos/
src/
  main.jsx
  App.jsx
  styles.css
  data/                 ← todo texto e dado editável do site (um arquivo)
  scene/                ← código do 3D
  components/           ← se houver componentes separados
```

- Um site por repositório, e o projeto começa na raiz. Nunca coloque o projeto dentro de uma subpasta (`site/`, `projeto-final/`, `sorri-master/`) no repositório.
- Arquivos de `public/` são acessados pela raiz do site: `public/models/implante.glb` vira `/models/implante.glb`. Nunca escreva `/public/...` no código.
- Todo `import` precisa bater com a pasta real. Depois de criar ou mover um arquivo, confira os caminhos de todos os imports que apontam para ele.
- Nunca envie `node_modules/` nem `dist/`.

`.gitignore` mínimo:
```
node_modules
dist
.DS_Store
*.local
```

### Dependências

- Quando mudar o `package.json`, rode `npm install` e envie o `package.json` e o `package-lock.json` juntos, no mesmo commit.
- Nunca edite o `package-lock.json` à mão e nunca envie um lock de outro projeto.
- Antes de entregar, rode `npm ci` e depois `npm run build`. Os dois têm que passar sem erro. É exatamente isso que a Cloudflare faz.
- Use versões que existem e combinam: React 19, Vite 7, `@vitejs/plugin-react` 5, three 0.182, gsap 3, lenis 1. Não misture versões principais diferentes.

### Publicação na Cloudflare (escolha UM caminho)

Pergunte ao dono qual tipo de projeto ele criou na Cloudflare. Se não souber: na tela de configuração, o campo **"Deploy command: npx wrangler deploy"** significa Workers.

**Workers (Workers Builds)**, o que usamos no site da clínica:
- `wrangler.json` na raiz:
```json
{
  "name": "nome-do-projeto",
  "compatibility_date": "2026-01-01",
  "assets": { "directory": "./dist" }
}
```
- Build command `npm run build`, deploy command `npx wrangler deploy`.

**Pages**:
- Preset Vite, build `npm run build`, saída `dist`. Não crie `wrangler.json`.

Para os dois:
- **Limite de 25 MiB por arquivo**: modelo, vídeo ou imagem. Confira o tamanho antes de enviar.
- O dono tem limite de builds por mês. Junte as mudanças e envie poucas vezes. Cada push na branch principal e cada branch nova gera um build.
- Quando um build falha, a Cloudflare mantém a última versão boa no ar. Sempre confira se o build passou.
- Sem regra de página única (SPA), a Cloudflare responde 404 para arquivo que não existe. O servidor de desenvolvimento do Vite responde 200 com HTML. Por isso, ao checar se um `.glb` existe, recuse respostas com `content-type` `text/html`.

### Git

- Mensagens de commit em português, curtas, dizendo o que mudou.
- Ferramentas de teste (painel de upload de GLB, depuração) não podem aparecer para visitantes. Mostre só em `npm run dev` ou com `?modelos` no endereço.

### Antes de dizer que terminou

1. Os arquivos estão no lugar da árvore acima.
2. `npm ci` e `npm run build` passaram numa pasta limpa.
3. Nenhum arquivo em `public/` passa de 25 MiB, e os modelos estão nos tamanhos da Regra 02.
4. O `README.md` explica como rodar, onde editar os textos (`src/data/`), como trocar modelos e como publicar.
5. Rode `node scripts/checar-entrega.mjs` se o script estiver no projeto.

## Parte 2: celular primeiro, 3D leve e o gosto do cliente

De 90% a 95% das pessoas vão abrir o site no celular, e o dono apresenta o site no celular dele para fechar o negócio. No site da clínica, a primeira versão foi pensada para o computador e precisou de várias rodadas de correção no celular. Faça o celular primeiro e só depois adapte para tablet e computador.

### Erros reais no celular (não repita)

1. **O botão principal ("Agendar") sumia no celular**, porque o CSS escondia o `.btn-primary` abaixo de 960px. Enquanto isso, os botões de teste ".GLB" e "360°" continuavam aparecendo.
2. **Dois limites diferentes para "celular":** 960px no CSS e 900px no JS. Entre 900 e 960px, o layout era de celular e a câmera 3D, de computador. Crie UMA constante (ex.: `MOBILE_BREAKPOINT = 960` em `src/data/`) e use o mesmo número no CSS (`max-width: 959px`).
3. **O modelo 3D dava um pulo no primeiro movimento do scroll.** A causa é a barra de endereço do celular sumindo, que muda o `window.innerHeight`. Faça o canvas com `height: 100lvh` e meça o tamanho pelo `canvas.clientWidth`/`clientHeight`, nunca pelo `innerHeight`. No topo da página, o 3D já começa exatamente na pose da abertura.
4. **O modelo ficava escondido atrás do cartão de texto** ou cortado na borda da tela. No celular, deixe um espaço livre no topo de cada seção com 3D (cerca de 40svh) para o modelo aparecer inteiro, e mantenha o modelo perto do meio da tela.
5. **O giro 360° no celular girava um modelo invisível**, porque o modelo do capítulo já tinha sumido. O modo 360° mostra sempre o modelo do capítulo atual, ou o último antes dele, com opacidade total.
6. **Aparecia um modelo provisório (feito em código) antes do modelo real carregar.** Enquanto o `.glb` não chega, a área fica vazia. Quando chega, o modelo surge esmaecendo (0,6 s).
7. **A câmera dava um salto ao sair do 360°.** Ao sair, copie a posição atual da câmera para a variável que guarda a posição do scroll e volte suavemente.
8. **O 3D perdia a sincronia quando uma pergunta do FAQ abria.** Calcule o progresso do 3D pela posição real de cada seção, recalculando quando a altura da página muda (ResizeObserver + `ScrollTrigger.refresh()`).
9. **A animação de entrada do título pulava direto para o fim.** Com Lenis ligado ao GSAP (`gsap.ticker.lagSmoothing(0)`), a travada do navegador ao montar o 3D faz a animação pular. Comece a entrada depois de 2 `requestAnimationFrame`, com `gsap.ticker.lagSmoothing(250, 33)` durante a entrada, e volte para `lagSmoothing(0)` no fim (com um `setTimeout` de 3 s por segurança).
10. **Os botões usavam Arial.** Botões e campos não herdam a fonte. Coloque `button, input, select, textarea { font-family: inherit; }`.
11. **Vazamento de memória ao trocar modelo.** Chame `geometry.dispose()`, `material.dispose()` e o `dispose()` das texturas do modelo antigo.

### Regras do celular

- O botão de WhatsApp/agendar fica sempre visível no celular: no topo e num botão fixo no canto. O botão fixo some nas seções que já têm o próprio botão (abertura e agendamento).
- Textos mais curtos no celular: um campo `bodyMobile` em cada seção, resumindo o texto, sem informação nova.
- Campos de formulário com `font-size: 16px` (o iPhone dá zoom abaixo disso). Botões com pelo menos 44px de altura.
- Nada pode rolar para os lados. Use `env(safe-area-inset-*)` no topo e no pé da tela.
- Seções sem 3D param de desenhar o canvas (economiza bateria).
- No celular, limite a densidade de pixels do 3D a 1,5 (`Math.min(devicePixelRatio, 1.5)`).
- `prefers-reduced-motion`: corte só o que anda sozinho (entrada automática, partículas, transições decorativas); o que segue o scroll continua (regra 1 de `regras-pc-e-celular.md`).

### Modelos 3D leves (o que fez 70 MB virar 1 MB sem perder qualidade)

O modelo do Tripo vem com milhões de triângulos e texturas de 4096 px. A tela do celular não mostra isso: o detalhe que se vê vem da textura (cor e normal map), não da quantidade de triângulos. Então:

- **Computador:** até 1,5 MB por modelo, com textura de 2048 px. **Celular:** até 0,7 MB, com textura de 1024 px, salvo como `nome-mobile.glb`.
- Comprima com o workflow `/comprimir-modelo-3d` (gltf-transform: malha simplificada, compressão meshopt e texturas em WebP).
- O carregador precisa do decodificador meshopt:
```js
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
loader.setMeshoptDecoder(MeshoptDecoder);
```
- No celular, carregue `nome-mobile.glb`. Se ele não existir, use `nome.glb`.
- Depois de comprimir, compare uma foto de tela de antes e de depois. Se perder detalhe visível, diminua menos a malha.

### Aprovado e reprovado pelo cliente (gosto dele)

Aprovado:
- Paleta clara e limpa (creme, champanhe, branco porcelana), fontes Cormorant Garamond nos títulos e Plus Jakarta Sans no texto.
- Título entrando palavra por palavra, blocos aparecendo saindo do desfoque, brilho dourado na borda do card que segue o dedo, desfoque gradual no pé da tela.
- Faixa com os nomes dos tratamentos deslizando no MEIO da página (na passagem do 3D para as seções sem 3D), não no fim.
- Modelos centralizados no celular, um por capítulo, saindo de lado e voltando para o meio.

Reprovado:
- Nome gigante da empresa no rodapé.
- Brilho/foco de luz forte no fundo, cartões de vidro por toda parte e luzes extras girando no 3D: ficou pesado no celular e ele mandou desfazer.
- Qualquer efeito que deixe o celular lento. **Desempenho vale mais que efeito.**

### Conteúdo

- Nunca invente nome de profissional, CRO, número de pacientes, prêmio ou depoimento. Sem nome de dentista ou médico até o cliente mandar.
- Fotos de antes e depois só com autorização dos pacientes.
- Todo texto editável fica num arquivo só (`src/data/...`), com comentários explicando cada campo.
- Botão de WhatsApp com mensagem pronta (`https://wa.me/55DDDNUMERO?text=...`). O botão "Perguntar pelo WhatsApp" vem depois das perguntas do FAQ.

### Teste antes de entregar

Tire foto de tela (Playwright ou o navegador do Antigravity) nestes tamanhos e olhe cada uma:
- celular: 360x780, 375x667 (iPhone SE), 390x844, 430x932;
- tablet: 768x1024 e 1180x820;
- computador: 1280x800 e 1440x900.

Confira: nenhum erro no console, botão de agendar visível, modelo inteiro e não coberto pelo texto, nada cortado, sem rolagem para os lados, sem pulo no primeiro scroll.

## Parte 3: comprimir modelos


Use quando receber um `.glb` (normalmente do Tripo, com 20 a 170 MB). O objetivo é chegar a cerca de 1 MB no computador e 0,5 MB no celular.

### Por que funciona

- O modelo original tem de 1 a 5 milhões de triângulos. Na tela, 60 a 180 mil triângulos ficam iguais, porque o relevo fino vem do normal map (a textura de relevo).
- As texturas vêm em 4096 px e em PNG (o normal map sozinho chega a 9 MB). Em WebP com 2048 px (computador) ou 1024 px (celular), a diferença não aparece.
- A compressão meshopt guarda a malha em bem menos bytes.

### Passos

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

### Tirar pedaços de um modelo

Quando o cliente pedir para tirar uma parte (ex.: as "caudas" no fundo de um arco de lentes):
- Os modelos do Tripo costumam ser feitos de várias peças separadas (cada dente é uma peça). Dá para separar as peças, encontrar as que estão na região marcada pelo cliente e apagar só essas.
- Faça isso no original e só depois comprima.
- Se não conseguir com segurança, diga ao dono e peça para fazer no Claude Code. Não apague partes no chute.

### Nunca

- Enviar o original pesado para o GitHub.
- Usar `--texture-compress false` com textura de 4096 px no celular.
- Entregar um modelo sem comparar antes e depois.
