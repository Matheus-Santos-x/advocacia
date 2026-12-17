# 3D e WebGL: Three.js, modelos GLB, câmera, luz e shaders

## 1. Escolher o tipo de 3D

| Precisa de... | Use | Peso |
|---|---|---|
| Objeto que gira, reflete luz, muda de lado conforme a rolagem | **Three.js + GLB** (D1/D6) | 600 KB de JS + modelos |
| Objeto que só aparece de frente (produto, pacote) | **Imagem recortada** WebP (D5) | leve |
| Fundo animado abstrato (linhas, aurora, ruído) | **Shader** com OGL ou WebGL puro (D2/D3) | 20 a 40 KB |
| Muitas peças iguais (confete, partículas 3D) | Three.js `InstancedMesh` (D4) | 1 draw call |

## 2. Pipeline do modelo (GLB)

1. Modelar/ajustar no **Blender**. Aplicar escala (Ctrl+A), origem no centro (`Set Origin → Geometry`), frente virada para −Z.
2. Exportar **glTF Binary (.glb)** com "Apply Modifiers" e materiais PBR (Principled BSDF).
3. Otimizar:

```bash
npx @gltf-transform/cli optimize entrada.glb saida.glb \
  --compress meshopt --texture-compress webp --texture-size 1024
# modelo muito pesado (escaneado)? simplificar a malha:
npx @gltf-transform/cli simplify saida.glb saida-leve.glb --ratio 0.5 --error 0.001
npx @gltf-transform/cli inspect saida-leve.glb      # conferir tamanho, vértices e texturas
```

Meta: até 3 MB por modelo, até 150 mil triângulos e texturas de 1024 px (2048 só no PC, se precisar mesmo).

4. Carregar com o decodificador:

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
```

## 3. Palco 3D fixo (o padrão da Sorri Master e do starter)

Um `<canvas>` fixo atrás de tudo, que dura a página inteira. A página rola por cima e manda o progresso para a cena.

```css
.stage-canvas { position: fixed; inset: 0; width: 100vw; height: 100lvh; z-index: 0; pointer-events: none; }
main { position: relative; z-index: 1; }
```

```js
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.querySelector('.stage-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;   // reflexos realistas sem arquivo HDR (Viaturbo)

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);   // FOV baixo (28-35) = visual de produto, menos distorção
camera.position.set(0, 0, 6);

const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 4, 5); scene.add(key);
const rim = new THREE.DirectionalLight(0x88aaff, 1.4); rim.position.set(-4, 1, -3); scene.add(rim);   // luz de recorte atrás: separa o objeto do fundo

function size() {   // medir o canvas, não a janela: evita o "pulo" da barra do celular
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width === Math.round(w * renderer.getPixelRatio()) && canvas.height === Math.round(h * renderer.getPixelRatio())) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio, w < 760 ? 1.5 : 2));
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
```

### Posições por capítulo (keyframes de dados, não de código)

```js
// data/chapters.js: o 3D é dirigido por uma tabela
export const CHAPTERS = [
  { id: 'abertura',  model: 'implante', desktop: { pos: [1.4, 0, 0],  rot: [0.2, -0.6, 0], scale: 1 },   mobile: { pos: [0.5, 0.62, 0], scale: .78 } },
  { id: 'estetica',  model: 'lente',    desktop: { pos: [-1.5, 0, 0], rot: [0, 0.8, 0],   scale: 1.1 }, mobile: { pos: [-0.2, 0.85, 0], scale: .8, swingX: -0.6 } },
  { id: 'proteses',  model: 'protese',  desktop: { pos: [1.3, -.1, 0], rot: [0.1, -0.4, 0], scale: 1 }, mobile: { pos: [0.2, 0.9, 0], scale: .82, swingX: 0.6 } },
];
```

A página mede o topo de cada capítulo (âncoras) e converte o `scrollY` num progresso contínuo `p` (0 = capítulo 0, 1 = capítulo 1...). A cena interpola entre `CHAPTERS[floor(p)]` e `CHAPTERS[ceil(p)]` com suavização (`smoothstep`) e um amortecimento por quadro (`lerp` de 0.08 a 0.12). Assim o objeto "flutua" atrás do dedo em vez de travar.

```js
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));   // independe do FPS
```

### Regras do palco (aprendidas na Sorri Master)

| Regra | Implementação |
|---|---|
| Sincronizar no carregamento | Calcular `p` a partir do `scrollY` atual e aplicar **sem** amortecimento (`setProgress(p, { immediate: true })`) |
| Âncora 0 nunca acima de meia tela | `anchors[0] = Math.max(anchors[0], innerHeight / 2)`, senão o 1º scroll já anda 30% |
| Sem modelo provisório piscando | Cada slot tem `ready = false` até o GLB carregar. Só então `appear` vai de 0 a 1 em 0.6 s, multiplicando a opacidade |
| Fade de verdade | Materiais com `transparent = true` só durante o fade; guardar a opacidade original em `material.userData` |
| Saída suave para seções sem 3D | Fade medido no DOM: de quando o topo da próxima seção está a 80% da tela até 35% |
| Celular: nada cortado | X entre −0.6 e 0.6 e `scale` de 0.78 a 0.85; "balanço" (`swingX`) para cruzar de um lado para o outro |
| Inspeção 360° | `OrbitControls` com `enableZoom: false`, `enablePan: false`; liga só num modo "inspecionar" e força o modelo daquela seção a ficar visível |
| Pausar quando não aparece | `document.hidden` ou palco fora da tela → não renderizar |

### Câmera: ângulos que funcionam

| Plano | Câmera | Uso |
|---|---|---|
| Produto herói | FOV 30–35, z 5–7, levemente de cima (`y +0.3`, `lookAt` no centro) | Abertura |
| Detalhe | FOV 24–28, z 2.5–3.5 | Mostrar textura/acabamento |
| Dolly para dentro | Animar `camera.position.z` de 6 → 0.4 + flash branco | Transição de seção (Viaturbo: entra na tela do MacBook) |
| Órbita lenta | `rotation.y += 0.15 * dt` no modelo, não na câmera | Ambiente entre capítulos |

Prefira **mover o modelo** e deixar a câmera fixa. Fica mais fácil de controlar por capítulo e de adaptar ao celular.

## 4. Revelação estilo MacBook (Viaturbo, D6)

Sequência da timeline GSAP (pin de ~3.8 telas, `scrub: 1`):
1. O notebook cai de cima girando (`position.y: 3 → 0`, `rotation.x: -1.2 → 0`, `ease: 'back.out(1.4)'`).
2. A tampa abre (`lid.rotation.x: 0 → -1.9`).
3. 4 ícones 3D saem da tela em arco (`back.out`). Etiquetas HTML seguem cada ícone: projetar `vector.project(camera)` → `x = (v.x + 1) / 2 * w`, `y = (1 - v.y) / 2 * h`.
4. A câmera entra na tela (`camera.position.z → 0.4`, `fov` diminui).
5. Uma camada branca HTML (`opacity 0 → 1`) cobre tudo e dá lugar à seção clara.

Para o GSAP animar o 3D, anime as propriedades do objeto direto: `tl.to(model.rotation, { y: Math.PI * 2 })`.

## 5. Shaders de fundo

**Linhas de luz (Viaturbo, OGL):** um plano em tela cheia, fragment shader com 3 "fios" senoidais (`sin(x * freq + time) * amp`), brilho `glow / distance`, cores `#F97316 #7C3AED #06B6D4`, ponta afinando (`taper`) e máscara que some na base. OGL: `Renderer`, `Program`, `Mesh`, `Triangle`. O código empacotado tem ~3.000 linhas, mas quase tudo é a OGL; o shader tem ~80.

**Aurora (Alphractal, WebGL2):** ruído simplex 2D no eixo X, faixa vertical com `smoothstep`, rampa de cores interpolada em OKLab (fica mais bonita que RGB) e intensidade que segue o mouse (`uniform vec2 uPointer`).

Esqueleto mínimo de shader em tela cheia com Three.js:

```js
const mat = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 }, uA: { value: new THREE.Color('#f97316') }, uB: { value: new THREE.Color('#7c3aed') } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `varying vec2 vUv; uniform float uTime; uniform vec3 uA, uB;
    void main(){
      float y = vUv.y - .5 - .12 * sin(vUv.x * 6. + uTime * .6);
      float line = .012 / abs(y);                     // brilho de uma linha
      vec3 col = mix(uA, uB, vUv.x) * line;
      gl_FragColor = vec4(col, clamp(line, 0., 1.) * smoothstep(0., .35, vUv.y));
    }`,
  transparent: true, depthWrite: false,
});
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);   // ocupa a tela toda (clip space)
quad.frustumCulled = false; scene.add(quad);
```

## 6. Partículas instanciadas (Podpah, confete)

```js
const N = 260, mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(.06, .12), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), N);
const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
const data = Array.from({ length: N }, () => ({ x: (Math.random() - .5) * 6, y: Math.random() * 6 + 2, vy: .6 + Math.random(), r: Math.random() * 6 }));
const colors = ['#f7c600', '#ef1789', '#3c1361', '#ffffff'];
data.forEach((d, i) => mesh.setColorAt(i, new THREE.Color(colors[i % colors.length])));
function tick(dt) {
  data.forEach((d, i) => { d.y -= d.vy * dt; d.r += dt * 3; if (d.y < -3) d.y = 4;
    m.compose(p.set(d.x, d.y, 0), q.setFromEuler(e.set(d.r, d.r * .7, 0)), s); mesh.setMatrixAt(i, m); });
  mesh.instanceMatrix.needsUpdate = true;
}
```

## 7. Orçamento de desempenho (3D)

| Item | Celular | PC |
|---|---|---|
| Pixel ratio | ≤ 1.5 | ≤ 2 |
| Triângulos visíveis | ≤ 300 mil | ≤ 1 milhão |
| Texturas | 1024 px, WebP/KTX2 | até 2048 |
| Luzes com sombra | 0 (use `ContactShadows` falsa ou imagem de sombra) | 1 |
| Pós-processamento (bloom etc.) | evitar | com moderação |
| Modelos carregados de uma vez | só o do capítulo atual + o próximo | todos |
| Antialias | `antialias: true` só se DPR < 2 | sim |
