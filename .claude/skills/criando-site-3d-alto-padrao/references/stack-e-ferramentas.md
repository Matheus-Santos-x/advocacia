# Stack e ferramentas: o que é cada coisa e como ligar

## Glossário (para explicar ao usuário em linguagem simples)

| Nome | O que é | Para que serve num site 3D | Usado em |
|---|---|---|---|
| **HTML** | A estrutura da página (textos, seções, botões) | O esqueleto. No `index.html` também ficam os `<script>` que carregam as bibliotecas. | Todos |
| **CSS** | O visual (cores, fontes, espaços, efeitos sem JS) | Tokens, layout, vidro, blur, hover, animações simples | Todos |
| **JavaScript (JS)** | A linguagem que faz a página reagir | Rolagem, animação, 3D, formulários | Todos |
| **TypeScript** | JavaScript com tipos (avisa erro antes de rodar) | Projetos grandes; opcional | — |
| **Node.js + npm** | Programa que roda JS fora do navegador + loja de bibliotecas | Instalar bibliotecas (`npm install gsap`) e gerar o site final (`npm run build`) | B2, B3 |
| **React** | Biblioteca para montar a página em **componentes** reaproveitáveis (`<Hero/>`, `<Card/>`) | Organizar seções, dados e estado (ex.: em que capítulo o 3D está) | Podpah, Swaparoo, Alphractal, Pinfer, Sorri Master |
| **Vite** | Ferramenta que roda o projeto React em modo de desenvolvimento e gera os arquivos finais (`dist/`) | Desenvolvimento rápido e build leve | Podpah, Swaparoo, Pinfer, Sorri Master |
| **Next.js** | "React completo": rotas, várias páginas, SEO | Sites com muitas páginas ou blog | Avocado, Offy |
| **Tailwind CSS** | CSS escrito por classes direto no HTML (`text-[14px] font-bold`) | Velocidade de montar layout | Avocado, Offy |
| **GSAP** | A biblioteca de animação mais usada em sites premium. Grátis, inclusive os plugins (desde 2025). | Timeline, stagger, easing | Viaturbo, Podpah, Swaparoo |
| **ScrollTrigger** | Plugin do GSAP que liga a animação à rolagem | `pin` (prender seção), `scrub` (animação segue o dedo) | Viaturbo, Podpah, Swaparoo, Sorri Master |
| **Lenis** | Biblioteca de rolagem macia | A sensação de rolagem "cara", com inércia | Viaturbo, Podpah, Pinfer, Sorri Master |
| **Three.js** | Biblioteca de 3D no navegador (WebGL) | Mostrar e animar modelos 3D (GLB), luz, câmera | Viaturbo, Podpah, Alphractal, Sorri Master |
| **React Three Fiber (R3F) + drei** | Three.js escrito como componentes React | Alternativa ao Three.js puro em React | — (opção) |
| **OGL** | Mini biblioteca WebGL, bem menor que o Three.js | Fundos de shader (linhas de luz, aurora) | Viaturbo |
| **WebGL / shader** | O "motor gráfico" do navegador; shader é um programinha que pinta cada pixel na GPU | Fundos animados, brilhos, distorções | Viaturbo, Alphractal |
| **GLB / glTF** | Formato de arquivo de modelo 3D para web (o "JPG do 3D") | Prótese, MacBook, troféu | Sorri Master, Viaturbo, Podpah |
| **Meshopt / Draco** | Compressão de modelos 3D | Deixar o GLB 5 a 10x menor | Viaturbo, Sorri Master |
| **gltf-transform** | Ferramenta de linha de comando para otimizar GLB | Comprimir, reduzir texturas, simplificar | Sorri Master |
| **Blender** | Programa grátis de modelagem 3D | Criar, ajustar e exportar o GLB; renderizar imagens sem fundo | — |
| **Spline** | Editor 3D no navegador, fácil, que exporta para web | Protótipos 3D rápidos (cuidado com o peso) | — (opção) |
| **Figma** | Programa de **design** no navegador. **Não é linguagem de código.** Você desenha as telas e liga uma na outra (**protótipo clicável**) para o cliente ver e aprovar antes de programar. O programador tira dali as cores, fontes e tamanhos exatos. | Aprovar o visual antes do código; guia de estilo | — (etapa antes do código) |
| **Framer Motion / Motion** | Biblioteca de animação para React | Animações de componente (abrir, fechar, hover) | — (opção) |
| **Ant Design** | Kit de componentes prontos (modal, formulário) | Sistemas e formulários | Offy |
| **Elementor** | Construtor visual do WordPress | O cliente edita arrastando blocos | Nature |
| **jQuery** | Biblioteca antiga de JS | Ainda aparece em WordPress | Nature |
| **ffmpeg** | Ferramenta de vídeo por linha de comando | Tirar quadros de vídeo para a sequência no scroll; comprimir vídeo | Site do café (técnica) |
| **Playwright** | Robô que abre o navegador e tira capturas / testa | Verificar o site no celular e no PC | Verificação |
| **Git + GitHub** | Controle de versão + onde o código fica guardado | Histórico, branch, deploy automático | Todos |
| **Vercel** | Hospedagem que publica a cada `git push` | Hospedar React/Next | Viaturbo, Podpah, Swaparoo, Alphractal |
| **Cloudflare Workers / Pages** | Hospedagem da Cloudflare (estático grátis e ilimitado em requisições) | Hospedar o `dist/` | Sorri Master |
| **CDN** | Servidor que entrega bibliotecas (cdnjs, unpkg, jsdelivr) | Usar GSAP/Three sem instalar (B1) | Viaturbo |

## Versões de referência (testadas com o starter)

```text
gsap 3.15.1   (ScrollTrigger, Flip, Draggable, Observer inclusos)
lenis 1.3.31
three 0.182.0
react 19 · vite 7 · tailwind 4 (se usar)
```

CDN para B1 (jsdelivr serve qualquer pacote do npm):

```html
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/lenis@1.3.31/dist/lenis.min.js"></script>
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.182.0/build/three.module.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.182.0/examples/jsm/" } }
</script>
```

## Ligar Lenis + GSAP ScrollTrigger (sempre assim)

```js
gsap.registerPlugin(ScrollTrigger);
const lenis = new Lenis({ duration: 1.6, smoothWheel: true });   // sem autoRaf: o GSAP comanda o relógio
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
// quando fontes e imagens terminarem de carregar, recalcular os pins
window.addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
```

`autoRaf: true` (o que Viaturbo, Podpah e Pinfer usam) também funciona, mas então o Lenis e o GSAP rodam em relógios separados. Com o código acima os dois andam no mesmo quadro e o scrub fica mais liso.

Âncoras (`<a href="#contato">`): use `lenis.scrollTo('#contato', { offset: -80 })`.

## Estrutura recomendada para B2 (React + Vite)

```text
src/
  main.jsx            # monta <App/>
  App.jsx             # seções em ordem + mede as âncoras + liga a rolagem ao 3D
  data/chapters.js    # textos, posições do 3D por capítulo (PC e celular), cores
  scene/Stage.js      # classe Three.js pura: renderer, câmera, modelos, setProgress(p)
  hooks/useLenis.js   # Lenis + ticker do GSAP
  components/         # Hero, Chapter, GlowCard, Marquee, Faq, Footer...
  styles.css          # tokens no :root + componentes
public/
  models/*.glb        # comprimidos (meshopt)
  images/*.webp
```

Por que o 3D fica numa **classe pura** e não em componente React: o canvas é um só e persiste a página inteira. O React só chama `stage.setProgress(p)` e `stage.setMobile(bool)`. Assim nada remonta e o WebGL não perde contexto.

Padrão de `useEffect` com GSAP em React:

```jsx
useEffect(() => {
  const ctx = gsap.context(() => {
    gsap.from('.reveal', { y: 60, opacity: 0, filter: 'blur(12px)', stagger: .08,
      scrollTrigger: { trigger: '.reveal', start: 'top 85%' } });
  }, rootRef);           // escopo: só os elementos deste componente
  return () => ctx.revert();   // obrigatório: StrictMode monta 2x
}, []);
```

## Hospedagem

| | Cloudflare (Workers com assets estáticos ou Pages) | Vercel |
|---|---|---|
| Grátis | Requisições estáticas ilimitadas | Hobby: só uso não comercial |
| Limites que importam | Arquivo até 25 MiB; até 20 mil arquivos; Pages: 500 builds/mês; Workers Builds: 3.000 min/mês | 100 deploys/dia no Hobby |
| Config | `wrangler.json` com `"assets": { "directory": "./dist" }` | Automático para Vite/Next |
| Dica | Juntar alterações num commit só antes de subir; prévias em arquivo HTML único (`vite-plugin-singlefile`) para mostrar ao cliente sem gastar deploy | — |

Verifique os limites atuais na documentação oficial antes de prometer algo ao cliente: eles mudam.
