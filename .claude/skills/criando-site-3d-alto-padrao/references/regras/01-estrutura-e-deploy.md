# Regra 01: estrutura do repositório, dependências e publicação

Você está criando sites de alto padrão (React + Vite, com ou sem 3D) que vão para o GitHub e são publicados na Cloudflare. No site de uma clínica odontológica feito antes, o código chegou ao GitHub sem compilar. Esta regra existe para isso não se repetir. Siga tudo à risca e confira antes de dizer que terminou.

## Erros reais que aconteceram (não repita)

1. **Arquivos soltos na raiz.** O `index.html` carregava `/src/main.jsx` e o `App.jsx` importava `./data/chapters.js` e `./scene/DentalStageScene.js`, mas todos os arquivos estavam na raiz. Resultado: `Failed to resolve /src/main.jsx` e o build falhou.
2. **`package-lock.json` diferente do `package.json`.** O lock tinha vite 8 e three 0.187; o package.json pedia vite 7 e three 0.182. A Cloudflare roda `npm ci`, que recusa instalar: `npm ci can only install packages when your package.json and package-lock.json are in sync`.
3. **`.gitignore` com o nome `download`.** O arquivo foi salvo com o nome errado, então não funcionava.
4. **`README.txt` dos modelos fora da pasta** e a pasta `public/models/` nem existia.
5. **Mistura de Cloudflare Pages com Workers.** O README mandava publicar em Pages, mas o `wrangler.json` estava no formato de Workers. O dono tentou trocar para `.jsonc`, o que não muda nada.
6. **Modelos 3D de 70 a 170 MB.** A Cloudflare recusa qualquer arquivo acima de 25 MiB.

## Estrutura obrigatória (o projeto fica NA RAIZ do repositório)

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

## Dependências

- Quando mudar o `package.json`, rode `npm install` e envie o `package.json` e o `package-lock.json` juntos, no mesmo commit.
- Nunca edite o `package-lock.json` à mão e nunca envie um lock de outro projeto.
- Antes de entregar, rode `npm ci` e depois `npm run build`. Os dois têm que passar sem erro. É exatamente isso que a Cloudflare faz.
- Use versões que existem e combinam: React 19, Vite 7, `@vitejs/plugin-react` 5, three 0.182, gsap 3, lenis 1. Não misture versões principais diferentes.

## Publicação na Cloudflare (escolha UM caminho)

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

## Git

- Mensagens de commit em português, curtas, dizendo o que mudou.
- Ferramentas de teste (painel de upload de GLB, depuração) não podem aparecer para visitantes. Mostre só em `npm run dev` ou com `?modelos` no endereço.

## Antes de dizer que terminou

1. Os arquivos estão no lugar da árvore acima.
2. `npm ci` e `npm run build` passaram numa pasta limpa.
3. Nenhum arquivo em `public/` passa de 25 MiB, e os modelos estão nos tamanhos da Regra 02.
4. O `README.md` explica como rodar, onde editar os textos (`src/data/`), como trocar modelos e como publicar.
5. Rode `node scripts/checar-entrega.mjs` se o script estiver no projeto.
