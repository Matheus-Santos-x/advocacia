# Como montar um estilo diferente para cada cliente

Este é o jeito simples de nunca fazer dois sites iguais. São **6 decisões**, sempre na mesma ordem. Cada decisão tem poucas opções, mas juntas dão milhões de combinações (9 pares de fontes × 9 paletas × 91 mil grupos de 4 efeitos = mais de 7 milhões).

O sorteador do `templates/laboratorio-efeitos.html` faz isso com um clique e gera o pedido pronto.

---

## Decisão 1: qual é o clima do cliente?

Pergunte: "se a marca fosse uma pessoa, como ela falaria?". Escolha **um** clima.

| Clima | Como é | Exemplos de negócio |
|---|---|---|
| **Confiança** | calmo, limpo, muito espaço | clínica, advocacia, contabilidade, seguro |
| **Luxo** | escuro ou creme, pouco texto, tipografia fina e grande | estética, joalheria, imobiliária de alto padrão, arquitetura |
| **Energia** | cores fortes, letras condensadas, movimento | academia, evento, festa, esporte, delivery |
| **Artesanal** | papel, textura, cores quentes | café, padaria, cervejaria, marca natural, presente |
| **Tecnologia** | escuro, brilho, números, grade | provedor, SaaS, energia solar, automação |
| **Família** | claro, arredondado, cores suaves | escola, pet shop, pediatria, buffet infantil |

## Decisão 2: fontes (código F)

| Clima | Use | Evite |
|---|---|---|
| Confiança | F3 Manrope, F4 Albert Sans + Inter | fontes condensadas e "gritadas" |
| Luxo | F5 Host Grotesk, ou uma serifada elegante no título (Cormorant, Playfair) com Inter no texto | mais de 2 pesos |
| Energia | F2 Anton, F9 Bebas Neue, F6 Barlow 900 | texto corrido em fonte condensada |
| Artesanal | uma serifada com personalidade (Fraunces, DM Serif) + Manrope | fonte de máquina de escrever no texto todo |
| Tecnologia | F1 Michroma, F4 Albert Sans | serifada |
| Família | Nunito, Quicksand ou F8 Montserrat 800 + Poppins | letras muito finas |

Regra: **título grande e curto, texto simples**. Título de 8 a 12vw no hero; no celular, no mínimo 40px.

## Decisão 3: paleta (código P)

Toda paleta tem 5 papéis. Preencha os 5 e pare.

| Papel | Uso | Exemplo (clínica) |
|---|---|---|
| Fundo | 70% da tela | #f4f5f1 |
| Texto | títulos e parágrafos | #0e1613 |
| Destaque | só no botão de ação e em 1 detalhe por tela | #356e43 |
| Apoio 1 | cards, faixas | #0b2712 |
| Apoio 2 | detalhes, ícones | #5dbc77 |

| Clima | Paletas prontas |
|---|---|
| Confiança | P3, P4 |
| Luxo | P4 invertida (fundo #0b0d14), P5 |
| Energia | P2, P6, P9 |
| Artesanal | P5, P9 com creme |
| Tecnologia | P1, P8 |
| Família | fundo claro + 1 cor alegre (amarelo, coral ou azul) |

Se o cliente já tem cores, use as dele nos papéis "destaque" e "apoio" e escolha um fundo neutro.

## Decisão 4: a ideia da história (1 frase)

O site de alto padrão conta **uma** história com a rolagem. Escreva uma frase antes de qualquer código:

| Negócio | Ideia narrativa |
|---|---|
| Clínica odontológica | "o dente é reconstruído enquanto você rola" |
| Advocacia | "do problema à solução, em 4 passos claros" |
| Café | "do grão à xícara" |
| Academia | "a transformação de 90 dias" |
| Imobiliária | "a câmera entra no apartamento" |
| Energia solar | "a luz do sol vira economia na conta" |
| Pet shop | "o dia perfeito do seu pet" |
| Restaurante | "o prato sendo montado" |

## Decisão 5: efeitos (código E): no máximo 5, um de cada tipo

Escolha **um** de cada linha. Os códigos com receita pronta estão em `receitas-interativas.md` (E14, E24 a E40) e `efeitos.md` (E1 a E23).

| Tipo | Para quê | Opções |
|---|---|---|
| Entrada | o primeiro impacto | E4 título linha por linha, E13 blur com skew, E33 texto embaralhando |
| Leitura | segurar a atenção no meio | E5 texto que pinta, E19 história presa, E20 sequência de quadros |
| Interação | a pessoa brinca e lembra do site | E14 raspadinha, E24 adesivo, E26 papel rasgado, E29 antes e depois, E31 lanterna, E30 cartão holográfico |
| Ritmo | separar seções | E10 faixa infinita, E35 fitas de aviso, E40 selo girando |
| Conversão | levar à ação | E37 perguntas, E38 galeria, E39 contagem regressiva, E36 confete, E32 botão magnético |

Combinações que funcionam por clima:

| Clima | Entrada | Leitura | Interação | Ritmo | Conversão |
|---|---|---|---|---|---|
| Confiança | E4 | E5 | E29 | E10 | E37 |
| Luxo | E4 | E19 | E31 | E40 | E32 |
| Energia | E33 | E20 | E14 | E35 | E39 |
| Artesanal | E4 | E19 | E24 ou E26 | E10 | E36 |
| Tecnologia | E33 | E5 | E30 | E10 | E39 |
| Família | E4 | E8 | E28 | E40 | E38 |

Use **E27 (textura de papel)** por cima de qualquer clima artesanal, e um granulado bem leve (opacity .05) em sites escuros para não parecerem "digitais demais".

## Decisão 6: 3D (código D)

| Situação | Escolha |
|---|---|
| O cliente tem um produto físico (dente, prótese, garrafa, tênis) e o modelo GLB | D1: modelo que anda com a rolagem (comprimido, até 1,5 MB) |
| Não tem modelo, mas tem fotos boas | D5: fotos sem fundo + E21 partículas |
| Tecnologia ou energia | D2 shader de linhas ou D3 aurora |
| Evento, festa | D4 confete 3D |

---

## 12 receitas completas, prontas para pedir

Copie a linha e cole no Antigravity: "Monte a ficha com: ...".

| Negócio | Códigos |
|---|---|
| Clínica odontológica | F3 · P3 · E4 E5 E29 E10 E37 · D1 |
| Clínica de estética | F5 · P5 · E4 E19 E31 E40 E32 · D1 ou D5 |
| Advocacia | F4 · P4 · E4 E5 E28 E10 E37 · D5 |
| Imobiliária de alto padrão | F5 · P4 escura · E4 E20 E38 E40 E32 · D6 |
| Café / padaria | F9 · P9 · E4 E19 E24 E10 E36 · D5 + E21 + E27 |
| Academia | F2 · P6 · E33 E20 E14 E35 E39 · D5 |
| Evento / festa | F2 · P2 · E33 E14 E26 E35 E36 · D4 |
| Energia solar | F1 · P1 · E33 E5 E30 E10 E34 · D2 |
| Pet shop | F8 · claro + amarelo · E4 E8 E28 E40 E38 · D5 |
| Restaurante | F9 · P5 · E4 E20 E25 E10 E37 · D5 + E27 |
| Escola | F8 · claro + azul · E4 E34 E28 E40 E37 · D5 |
| Loja / lançamento de produto | F9 · P9 · E33 E20 E24 E35 E39 · D1 |

## Como pedir variações sem perder o padrão

- **Mesmo cliente, outra versão:** troque só a paleta OU só as fontes. Nunca as duas e os efeitos juntos: vira outro site.
- **Dois clientes do mesmo ramo:** mude o clima (uma clínica "confiança", outra "luxo"). Fonte, paleta e efeitos mudam juntos e ninguém percebe que veio do mesmo modelo.
- **Cliente indeciso:** gere 3 sorteios no laboratório, mostre só o hero de cada um (print do celular) e deixe ele escolher.

## O que nunca muda (em qualquer estilo)

- Celular primeiro: tudo testado em 390px antes do PC.
- No máximo 5 efeitos e 2 fontes.
- Um botão de ação por tela, na cor de destaque.
- Faixa no meio da página sim; nome gigante no rodapé e brilho forte no fundo não (reprovados pelo cliente).
- Modelos 3D comprimidos (`licoes-site-clinica.md`) e `node scripts/checar-entrega.mjs` sem erro antes de subir.
