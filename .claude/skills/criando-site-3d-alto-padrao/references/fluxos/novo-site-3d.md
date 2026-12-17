---
description: Cria um site novo de alto padrão (React + Vite + 3D opcional) já com a estrutura certa, celular primeiro e pronto para a Cloudflare
---

# Novo site de alto padrão

Siga as regras `01-estrutura-e-deploy`, `02-celular-3d-e-qualidade` e `03-movimento-pc-e-celular` o tempo todo. Se a skill `criando-site-3d-alto-padrao` estiver instalada, use-a para escolher fontes, cores e efeitos.

## 1. Ficha do projeto (pergunte ao dono antes de escrever código)

- Nome do negócio, cidade, WhatsApp com DDD, Instagram, endereço e link do Google Maps.
- Serviços principais, em ordem de importância.
- Tem modelos 3D (.glb)? Quais? Sem modelo, o site funciona sem 3D.
- Tem fotos, vídeo, logo? Tem nomes de profissionais que podem aparecer?
- Cloudflare: Workers ou Pages?
- Duas ou três referências de sites que ele gosta.

Não invente o que faltar: deixe um campo vazio comentado em `src/data/` para o dono preencher.

## 2. Esqueleto

1. Crie a árvore exata da Regra 01 na raiz do repositório.
2. `npm create vite@latest . -- --template react`, ou crie à mão, e instale: `npm install three gsap lenis lucide-react`.
3. Crie `src/data/site.js` (ou `chapters.js`) com TODOS os textos, contatos e configurações das seções, incluindo `bodyMobile` e a constante `MOBILE_BREAKPOINT = 960`.
4. Copie os módulos de `templates/modulos/` para `src/lib/` (scroll-suave, mola, revelar-palavras, qualidade-3d, faixa-viva, seletor-proprio + css; `react/SeletorProprio.jsx` para `src/components/`). Use `configurarScrollSuave({ limiteCelular: MOBILE_BREAKPOINT })`.
5. Crie o `.gitignore` (nome com ponto) e o `README.md` (como rodar, onde editar, como trocar modelos e como publicar).

## 3. Roteiro da página (celular primeiro)

Ordem que funcionou no site da clínica:
1. Abertura com o 3D, título forte e botão de WhatsApp.
2. Um capítulo por serviço principal, com o modelo 3D trocando entre eles.
3. Faixa com os nomes dos serviços deslizando (na passagem do 3D para o resto).
4. Quem somos: valores, equipe (sem nomes inventados) e onde estamos.
5. Como funciona: de 3 a 4 passos.
6. Dúvidas frequentes, com o botão do WhatsApp depois das perguntas.
7. Agendamento: formulário que abre o WhatsApp com a mensagem pronta.
8. Rodapé simples, sem o nome gigante da empresa.

## 4. Construção

- Monte primeiro em 390x844 e só depois em tablet e computador.
- Modelos: comprima com o workflow `/comprimir-modelo-3d` antes de colocar em `public/models/`.
- 3D: canvas fixo com `100lvh`, modelo escondido até o `.glb` carregar, uma pose por capítulo para computador e outra para celular, progresso pela posição real das seções e canvas parado nas seções sem 3D.
- Rolagem macia com Lenis (`syncTouch: false`) ligado ao `gsap.ticker`. Animações com GSAP + ScrollTrigger.
- Movimento pela regra 03: no celular os efeitos leem `scroll-suave.js`; câmera e objeto com a mola de `mola.js`; seção presa no celular com `criarSeguidor` (teto de 3,4 s); textos com `revelar-palavras.js`; faixa com `faixa-viva.js`; formulário com o seletor próprio.
- "Reduzir movimento": corte só o que anda sozinho; o que segue o scroll continua.
- Respiro: ≥ 40px entre a informação que decide e o botão; margem lateral de 22px no celular; hero ancorado no topo em `lvh`.
- Painel de teste de modelos só com `?modelos` no endereço.

## 5. Entrega (só diga que terminou depois disto)

1. `npm ci` e `npm run build` sem erro.
2. `node scripts/checar-entrega.mjs` sem erro.
3. Fotos de tela nos 8 tamanhos da Regra 02, olhadas uma por uma, e a conferência da regra 03 (Pixel 7 com `reducedMotion: 'reduce'`, peteleco, nada vazando com a lista aberta, respiro antes dos botões).
4. Console do navegador sem erros.
5. Commit único e organizado, enviado ao GitHub.
6. Escreva para o dono um resumo curto: o que foi feito, o que falta ele mandar (fotos, nomes, vídeo) e que o próximo passo é a revisão no Claude Code.
